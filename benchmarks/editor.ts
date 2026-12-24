import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync, watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

export interface Server {
  command: string[];
  settings: Record<string, unknown>;
  generator?: string[];
}

interface Target {
  file: string;
  insertion: string;
  receiver: string;
  member: string;
  type: string;
}

interface Session {
  opening: number;
  completion: number[];
  error: number[];
  memory: number;
}

interface Message {
  id?: number | string;
  method?: string;

  params?: {
    uri?: string;
    items?: { section?: string }[];
    diagnostics?: { message: string; range: { start: { line: number } } }[];
    registrations?: { method: string }[];
  };

  result?: unknown;
  error?: { message: string };
}

const TIMEOUT = 60_000;
const PAUSE = 50;

function peakNow(identifier = 0): number {
  try {
    const status = readFileSync(`/proc/${identifier}/status`, "utf8");

    return Number(/^VmHWM:\s+(\d+) kB$/mu.exec(status)?.[1] ?? 0) * 1024;
  } catch {
    return 0;
  }
}

export function peak(identifier?: number): number {
  let memory = 0;

  for (let current = peakNow(identifier); current > 0; current = peakNow(identifier)) {
    memory = current;
  }

  return memory;
}

function connect(
  { command, settings }: Server,
  folder: string,
  listen: (message: Message) => void,
): {
  child: ChildProcess;
  notify: (method: string, params: unknown) => void;
  request: (method: string, params: unknown) => Promise<unknown>;
} {
  const [program = "", ...rest] = command;

  const child = spawn(program, rest, {
    cwd: folder,
    env: process.env,
    stdio: ["pipe", "pipe", "ignore"],
  });

  const pending = new Map<number, PromiseWithResolvers<unknown>>();

  const send = (message: Record<string, unknown>): void => {
    const body = JSON.stringify({ jsonrpc: "2.0", ...message });
    child.stdin.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
  };

  const receive = (message: Message): void => {
    const { id, method, params, result, error } = message;

    if (method !== undefined) {
      listen(message);

      if (id !== undefined) {
        const answer = params?.items?.map(({ section }) =>
          section === "luau-lsp" ? settings : null,
        );

        send({ id, result: answer ?? null });
      }
    } else if (error === undefined) {
      pending.get(Number(id))?.resolve(result);
    } else {
      pending.get(Number(id))?.reject(new Error(error.message));
    }
  };

  const read = async (): Promise<void> => {
    let buffer = Buffer.alloc(0);

    for await (const chunk of child.stdout) {
      buffer = Buffer.concat([buffer, chunk]);

      for (let end = buffer.indexOf("\r\n\r\n"); end !== -1; end = buffer.indexOf("\r\n\r\n")) {
        const start = end + 4;

        const length = Number(/Content-Length: (\d+)/iu.exec(buffer.toString("utf8", 0, end))?.[1]);

        if (buffer.length < start + length) {
          break;
        }

        receive(JSON.parse(buffer.toString("utf8", start, start + length)));
        buffer = buffer.subarray(start + length);
      }
    }
  };

  void read();

  return {
    child,

    notify: (method, params) => {
      send({ method, params });
    },

    request: (method, params) => {
      const id = pending.size + 1;
      const answer = Promise.withResolvers<unknown>();
      pending.set(id, answer);
      send({ id, method, params });

      return answer.promise;
    },
  };
}

export async function session(
  server: Server,
  folder: string,
  sourcemap: string,
  target: Target,
  runs: number,
): Promise<Session> {
  const uri = pathToFileURL(join(folder, target.file)).href;
  const text = await readFile(join(folder, target.file), "utf8");
  const reports = new Set<(message: Message) => void>();
  let isWatching = false;

  const timer = setTimeout(() => {
    throw new Error(`${server.command[0]} stopped answering in ${target.file}.`);
  }, TIMEOUT);

  const start = performance.now();

  const { child, notify, request } = connect(server, folder, (message) => {
    isWatching ||=
      message.params?.registrations?.some(
        ({ method }) => method === "workspace/didChangeWatchedFiles",
      ) ?? false;

    for (const report of reports) {
      report(message);
    }
  });

  const refresh = (): void => {
    if (isWatching) {
      notify("workspace/didChangeWatchedFiles", {
        changes: [{ uri: pathToFileURL(join(folder, sourcemap)).href, type: 2 }],
      });
    }
  };

  const watcher = watch(folder, (_, name) => {
    if (name === sourcemap) {
      refresh();
    }
  });

  const [program, ...rest] = server.generator ?? [];

  const generator =
    program === undefined
      ? undefined
      : spawn(program, rest, { cwd: folder, env: process.env, stdio: "ignore" });

  await request("initialize", {
    processId: process.pid,
    rootUri: pathToFileURL(folder).href,
    workspaceFolders: [{ uri: pathToFileURL(folder).href, name: "benchmark" }],

    capabilities: {
      workspace: {
        configuration: true,
        workspaceFolders: true,
        didChangeWatchedFiles: { dynamicRegistration: true },
      },

      textDocument: {
        publishDiagnostics: { versionSupport: true },
        hover: { contentFormat: ["markdown"] },
        completion: { completionItem: { snippetSupport: true } },
      },
    },
  });

  notify("initialized", {});
  notify("textDocument/didOpen", { textDocument: { uri, languageId: "luau", version: 1, text } });

  const place = (offset: number): { line: number; character: number } => {
    const lines = text.slice(0, offset).split("\n");

    return { line: lines.length - 1, character: lines.at(-1)?.length ?? 0 };
  };

  const member = text.indexOf(`${target.receiver}.${target.member}`) + target.receiver.length + 1;
  const position = place(member);

  const show = async (): Promise<void> => {
    const hover = await request("textDocument/hover", { textDocument: { uri }, position });

    if (!JSON.stringify(hover).includes(target.type)) {
      await show();
    }
  };

  await show();
  const opening = performance.now() - start;
  const inserted = place(text.indexOf(target.insertion) + target.insertion.length);
  let version = 1;

  const replace = (line: string, previous: string): void => {
    version += 1;

    notify("textDocument/didChange", {
      textDocument: { uri, version },

      contentChanges: [
        {
          range: { start: inserted, end: { ...inserted, character: previous.length } },
          text: line,
        },
      ],
    });
  };

  replace("\n", "");

  const edits = await Array.fromAsync({ length: runs }, async (_, run) => {
    const access = `local benchmark = ${target.receiver}`;
    replace(access, "");
    await sleep(PAUSE);
    const typed = performance.now();
    replace(`${access}.`, access);

    const items = await request("textDocument/completion", {
      textDocument: { uri },
      position: { ...inserted, character: access.length + 1 },
      context: { triggerKind: 2, triggerCharacter: "." },
    });

    const completion = performance.now() - typed;

    if (!JSON.stringify(items).includes(`"${target.member}"`)) {
      throw new Error(`${server.command[0]} does not complete ${target.member}.`);
    }

    const [value, words] = run % 2 === 0 ? ['"text"', "string"] : ["true", "boolean"];
    const mistake = `local benchmark = math.abs(${value}) `;
    replace("", `${access}.`);
    await sleep(PAUSE);
    const found = Promise.withResolvers<void>();

    const report = ({ params }: Message): void => {
      const isFound = params?.diagnostics?.some(
        ({ message, range }) => range.start.line === inserted.line && message.includes(words ?? ""),
      );

      if (isFound === true) {
        found.resolve();
      }
    };

    reports.add(report);
    const broken = performance.now();
    replace(mistake, "");
    await found.promise;
    const error = performance.now() - broken;
    reports.delete(report);
    replace("", mistake);

    return { completion, error };
  });

  clearTimeout(timer);
  watcher.close();
  const memory = peakNow(child.pid) + peakNow(generator?.pid);

  await Promise.all(
    [child, generator].map(async (running) => {
      if (running !== undefined) {
        running.kill();
        await once(running, "exit");
      }
    }),
  );

  return {
    opening,
    completion: edits.map(({ completion }) => completion),
    error: edits.map(({ error }) => error),
    memory,
  };
}
