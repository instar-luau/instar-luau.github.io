---
layout: ../../layouts/Guide.astro
description: Install the Instar CLI on macOS, Linux, or Windows, then check, lint, and format your first Luau file.
---

Instar checks types, lints, and formats [Luau](https://luau.org/) files. Choose one installation method for the command line. For VS Code, the [Instar extension](/docs/editors/#vs-code) includes the language server.

## mise

From your project folder, run:

```sh
mise use github:instar-luau/instar
```

## macOS and Linux

```sh
curl -LsSf 'https://instar-luau.github.io/install.sh' | sh
```

## Windows

Run in PowerShell:

```powershell
irm 'https://instar-luau.github.io/install.ps1' | iex
```

## Download an archive

[GitHub Releases](https://github.com/instar-luau/instar/releases) provides archives for macOS, Linux with glibc, and Windows on x86-64 and ARM64. Extract the archive for your platform and add the folder containing `instar` to your `PATH`.

## Check your first file

Open a terminal in your project and confirm the installation:

```sh
instar --version
```

Save this as `score.luau`:

```luau
local function double(points: number): number
    return points * 2
end

double("10")
```

Run `instar check --mode strict score.luau`. The argument `"10"` is a string. Change the call to `double(10)` and run the same check again.

To check the entire project, run these commands from its root. Each reports problems without rewriting files.

```sh
instar check
instar lint
instar format --check
```

## Set up your workspace

- **Command line:** Run `instar check src --watch` while you work. The [CLI reference](/docs/cli/) covers input paths, JSON output, CI, and exit codes.
- **Configuration:** Put shared options in [instar.toml](/docs/configuration/). Instar also reads `.luaurc` or `.config.luau` for native Luau settings.
- **Editors:** Follow the [setup instructions](/docs/editors/) for VS Code, Neovim, Zed, Helix, or Mitos. Other LSP clients can run [instar server](/docs/server/).
- **Roblox:** Open the root folder of your game. Instar finds the [Rojo](/docs/roblox/) `*.project.json` of every place in it and loads Roblox types automatically.

Watch the [command line and editor demos](/#demos).

## Project and license

Instar is [MIT licensed](https://github.com/instar-luau/instar/blob/main/LICENSE). Its Luau tooling builds on ideas from [luau-lsp](https://github.com/JohnnyMorganz/luau-lsp), [StyLua](https://github.com/JohnnyMorganz/StyLua), [Selene](https://github.com/Kampfkarren/selene) and [Larvae](https://github.com/larvae-luau/larvae).
