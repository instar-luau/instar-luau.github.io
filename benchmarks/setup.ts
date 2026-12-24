import { spawn } from "node:child_process";
import { once } from "node:events";
import { access, copyFile, cp, mkdir, readdir, rm, utimes, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { text } from "node:stream/consumers";

export interface Project {
  name: string;
  repository: string;
  revision: string;
  folders: string[];
  rojo: string;
  mode: string;
}

const WEBSITE = resolve(import.meta.dirname, "..");
const ROOT = join(WEBSITE, "node_modules", ".cache", "benchmarks");

export const SETTINGS = join(ROOT, "settings");
export const REPORT = join(WEBSITE, "src", "benchmarks.json");

const TOOLS = [
  {
    name: "luau-lsp",
    version: "1.71.0",
    archive: "JohnnyMorganz/luau-lsp/releases/download/1.71.0/luau-lsp-linux-x86_64.zip",
  },
  {
    name: "Larvae",
    version: "0.11.0",
    archive: "larvae-luau/larvae/releases/download/v0.11.0/larvae-linux-x86_64.zip",
  },
  {
    name: "Selene",
    version: "0.33.0",
    archive: "Kampfkarren/selene/releases/download/0.33.0/selene-0.33.0-linux.zip",
  },
  {
    name: "StyLua",
    version: "2.7.0",
    archive: "JohnnyMorganz/StyLua/releases/download/v2.7.0/stylua-linux-x86_64.zip",
  },
  {
    name: "Rojo",
    version: "7.8.1",
    archive: "rojo-rbx/rojo/releases/download/v7.8.1/rojo-7.8.1-linux-x86_64.zip",
  },
];

export const VERSIONS = Object.fromEntries(TOOLS.map(({ name, version }) => [name, version]));

async function execute([program = "", ...rest]: string[], folder: string, limit = 0) {
  const child = spawn(program, rest, {
    cwd: folder,
    env: process.env,
    stdio: ["ignore", "ignore", "pipe"],
  });

  const [errors, [code]] = await Promise.all([text(child.stderr), once(child, "exit")]);

  if (code === null || code > limit) {
    throw new Error(`${program} ${rest.join(" ")} exited with ${code}.\n${errors}`);
  }
}

async function download(address: string, path: string): Promise<void> {
  const response = await fetch(address);

  if (!response.ok) {
    throw new Error(`${address} answered with ${response.status}.`);
  }

  await writeFile(path, await response.bytes());
}

async function create(folder: string, fill: () => Promise<void>): Promise<void> {
  const done = join(folder, ".done");

  try {
    await access(done);
  } catch {
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    await fill();
    await writeFile(done, "");
  }
}

export async function install(instar: string): Promise<void> {
  const folders = await Promise.all(
    TOOLS.map(async ({ name, version, archive }) => {
      const folder = join(ROOT, `${name}-${version}`);

      await create(folder, async () => {
        await download(`https://github.com/${archive}`, join(folder, "archive.zip"));
        await execute(["unzip", "-qo", "archive.zip"], folder);
        await execute(["chmod", "+x", name.toLowerCase()], folder);
      });

      return folder;
    }),
  );

  process.env.PATH = [...folders, process.env.PATH].join(":");
  process.env.NO_COLOR = "1";

  await declare(instar);

  await create(SETTINGS, async () => {
    await download(
      "https://raw.githubusercontent.com/JohnnyMorganz/luau-lsp/1.71.0/scripts/globalTypes.PluginSecurity.d.luau",
      join(SETTINGS, "roblox.d.luau"),
    );

    await download("https://luau-lsp.pages.dev/api-docs/en-us.json", join(SETTINGS, "roblox.json"));

    await execute(["selene", "generate-roblox-std"], SETTINGS);
  });

  await Promise.all(
    ["instar.toml", "larvae.toml", "selene.toml"].map((name) =>
      copyFile(join(import.meta.dirname, name), join(SETTINGS, name)),
    ),
  );
}

async function declare(instar: string): Promise<void> {
  const cache = join(process.env.XDG_CACHE_HOME ?? join(homedir(), ".cache"), "instar");
  await mkdir(cache, { recursive: true });
  await execute([instar, "assets", "--generate", "environments", "--output", cache], cache);
  const now = new Date();
  const paths = await readdir(cache, { recursive: true });
  await Promise.all(paths.map((path) => utimes(join(cache, path), now, now)));
}

export async function clone(project: Project): Promise<string> {
  const folder = join(ROOT, project.name);

  await create(folder, async () => {
    await execute(["git", "init", "--quiet"], folder);
    await execute(["git", "fetch", "--depth", "1", project.repository, project.revision], folder);
    await execute(["git", "checkout", "--detach", "FETCH_HEAD"], folder);

    await Promise.all(
      [".editorconfig", ".gitignore", "selene.toml"].map((name) =>
        rm(join(folder, name), { force: true }),
      ),
    );

    await writeFile(
      join(folder, ".luaurc"),
      JSON.stringify({ languageMode: project.mode, lint: { "*": false } }),
    );
  });

  return folder;
}

export async function format(folder: string, tool: string, command: string[]): Promise<string> {
  const copy = `${folder}-${tool}`;

  const limit = tool === "Larvae" ? 1 : 0;

  await create(copy, async () => {
    await cp(folder, copy, { recursive: true });
    await rm(join(copy, ".done"));
    await execute(command, copy, limit);
    await execute(command, copy, limit);
  });

  return copy;
}
