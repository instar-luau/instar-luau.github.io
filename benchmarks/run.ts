import { spawn } from "node:child_process";
import { once } from "node:events";
import { access, constants, glob, rm, writeFile } from "node:fs/promises";
import { cpus, totalmem } from "node:os";
import { join, resolve } from "node:path";

import { type Server, peak, session } from "./editor.ts";
import { type Project, REPORT, SETTINGS, VERSIONS, clone, format, install } from "./setup.ts";

type Results = Record<string, Record<string, number>>;

interface Contender {
  tool: string;
  folder: string;
  steps: string[][];
}

if (process.platform !== "linux") {
  throw new Error("The benchmarks only run on Linux.");
}

const [, , binary] = process.argv;

if (binary === undefined) {
  throw new Error("Give the path to an Instar binary.");
}

const INSTAR = resolve(binary);
await access(INSTAR, constants.X_OK);

const WARMUPS = 3;
const RUNS = 20;
const SESSIONS = 5;
const SOURCEMAP = "sourcemap.json";
const THREADS = String(cpus().length);

const PROJECTS = [
  {
    name: "Fusion",
    repository: "https://github.com/dphfox/Fusion",
    revision: "2790f7b6272bdf7cd0bbfee259a2f9d79ea20810",
    folders: ["src", "test"],
    rojo: "test-runner.project.json",
    mode: "strict",

    target: {
      file: "test/TestEZ/TestSession.luau",
      insertion: "local TestResults = require(script.Parent.TestResults)\n",
      receiver: "TestResults",
      member: "createNode",
      type: "planNode",
    },
  },
  {
    name: "Adonis",
    repository: "https://github.com/Epix-Incorporated/Adonis",
    revision: "a19a75724eb0046015fc95260c5cbd9869f4e6e5",
    folders: ["Loader", "MainModule"],
    rojo: "default.project.json",
    mode: "nonstrict",

    target: {
      file: "MainModule/Server/Dependencies/DataStoreService/MockDataStoreService/MockDataStoreManager.lua",
      insertion: "local Constants = require(script.Parent.MockDataStoreConstants)\n",
      receiver: "Constants",
      member: "BUDGETING_ENABLED",
      type: "boolean",
    },
  },
];

function sourcemap({ rojo }: Project): string[] {
  return ["rojo", "sourcemap", rojo, "--include-non-scripts", "--output", SOURCEMAP];
}

function checkers(project: Project, folder: string): Contender[] {
  return [
    {
      tool: "Instar",
      folder,
      steps: [[INSTAR, "check", "--set", 'roblox="plugin"', ...project.folders]],
    },
    {
      tool: "luau-lsp",
      folder,

      steps: [
        sourcemap(project),
        [
          "luau-lsp",
          "analyze",
          "--flag:LuauSolverV2=true",
          `--definitions=@roblox=${join(SETTINGS, "roblox.d.luau")}`,
          `--sourcemap=${SOURCEMAP}`,
          ...project.folders,
        ],
      ],
    },
  ];
}

function linters({ folders }: Project, folder: string): Contender[] {
  const commands = {
    Instar: [INSTAR, "lint", "--configuration", join(SETTINGS, "instar.toml")],
    Larvae: ["larvae", "lint", "--config", join(SETTINGS, "larvae.toml")],
    Selene: ["selene", "--config", join(SETTINGS, "selene.toml"), "--num-threads", THREADS],
  };

  return Object.entries(commands).map(([tool, command]) => ({
    tool,
    folder,
    steps: [[...command, ...folders]],
  }));
}

async function formatters({ folders }: Project, folder: string): Promise<Contender[]> {
  const commands = {
    Instar: [INSTAR, "format"],
    Larvae: ["larvae", "fmt", "--config", join(SETTINGS, "larvae.toml")],
    StyLua: ["stylua", "--syntax", "Luau", "--num-threads", THREADS],
  };

  return Promise.all(
    Object.entries(commands).map(async ([tool, command]) => ({
      tool,
      folder: await format(folder, tool, [...command, ...folders]),
      steps: [[...command, "--check", ...folders]],
    })),
  );
}

function servers(project: Project): (Server & { tool: string })[] {
  return [
    { tool: "Instar", command: [INSTAR, "server"], settings: {} },
    {
      tool: "luau-lsp",

      command: [
        "luau-lsp",
        "lsp",
        "--flag:LuauSolverV2=true",
        `--definitions=@roblox=${join(SETTINGS, "roblox.d.luau")}`,
        `--docs=${join(SETTINGS, "roblox.json")}`,
      ],

      settings: {
        platform: { type: "roblox" },
        sourcemap: { enabled: true, sourcemapFile: SOURCEMAP },
        diagnostics: { includeDependents: false, strictDatamodelTypes: true },
        ignoreGlobs: [],
      },

      generator: [...sourcemap(project), "--watch"],
    },
  ];
}

async function measure({ folder, steps }: Contender, isMemory: boolean): Promise<number> {
  await rm(join(folder, SOURCEMAP), { force: true });
  const start = performance.now();

  const peaks = await Array.fromAsync(steps, async ([program = "", ...rest]) => {
    const child = spawn(program, rest, { cwd: folder, env: process.env, stdio: "ignore" });
    const exit = once(child, "exit");
    const memory = isMemory ? peak(child.pid) : 0;
    const [code] = await exit;

    if (code !== 0 && code !== 1) {
      throw new Error(`${program} ${rest.join(" ")} exited with ${code}.`);
    }

    return memory;
  });

  return isMemory ? Math.max(...peaks) : performance.now() - start;
}

function median(values: number[]): number {
  const sorted = values.toSorted((left, right) => left - right);
  const middle = (sorted.length - 1) / 2;

  return ((sorted[Math.floor(middle)] ?? 0) + (sorted[Math.ceil(middle)] ?? 0)) / 2;
}

function repeat<Item, Value>(
  count: number,
  items: Item[],
  action: (item: Item) => Promise<Value>,
): Promise<Value[][]> {
  return Array.fromAsync({ length: count }, () => Array.fromAsync(items, action));
}

async function race(contenders: Contender[]): Promise<Results> {
  const rounds = await repeat(WARMUPS + RUNS, contenders, (entry) => measure(entry, false));
  const memory = await Array.fromAsync(contenders, (entry) => measure(entry, true));

  return Object.fromEntries(
    contenders.map(({ tool }, index) => [
      tool,
      {
        time: median(rounds.slice(WARMUPS).map((times) => times[index] ?? 0)),
        memory: memory[index] ?? 0,
      },
    ]),
  );
}

async function edit(project: (typeof PROJECTS)[number], folder: string): Promise<Results> {
  const entries = servers(project);

  const rounds = await repeat(SESSIONS, entries, async (server) => {
    await rm(join(folder, SOURCEMAP), { force: true });

    return session(server, folder, SOURCEMAP, project.target, RUNS);
  });

  return Object.fromEntries(
    entries.map(({ tool }, index) => {
      const sessions = rounds.flatMap((round) => round[index] ?? []);

      return [
        tool,
        {
          opening: median(sessions.map(({ opening }) => opening)),
          completion: median(sessions.flatMap(({ completion }) => completion)),
          error: median(sessions.flatMap(({ error }) => error)),
          memory: Math.max(...sessions.map(({ memory }) => memory)),
        },
      ];
    }),
  );
}

function show(name: string, results: Record<string, Results>): void {
  for (const [category, tools] of Object.entries(results)) {
    for (const [tool, { memory = 0, ...times }] of Object.entries(tools)) {
      const text = Object.entries(times)
        .map(([key, value]) => `${key} ${value.toFixed(1)} ms`)
        .join(", ");

      console.log(`${name} ${category} ${tool}: ${text}, ${Math.round(memory / 1e6)} MB`);
    }
  }
}

await install(INSTAR);

const projects = await Array.fromAsync(PROJECTS, async (project) => {
  const { name, repository, revision, folders } = project;
  const folder = await clone(project);
  const pattern = `{${folders.join()}}/**/*.{lua,luau}`;
  const entries = await Array.fromAsync(glob(pattern, { cwd: folder, withFileTypes: true }));
  const files = entries.filter((entry) => entry.isFile()).length;

  const results = {
    check: await race(checkers(project, folder)),
    lint: await race(linters(project, folder)),
    format: await race(await formatters(project, folder)),
    editor: await edit(project, folder),
  };

  show(name, results);

  return { name, repository, revision, files, results };
});

const report = {
  date: new Date().toISOString().slice(0, 10),
  processor: cpus()[0]?.model.trim(),
  threads: cpus().length,
  memory: totalmem(),
  tools: VERSIONS,
  projects,
};

await writeFile(REPORT, `${JSON.stringify(report, undefined, 2)}\n`);
