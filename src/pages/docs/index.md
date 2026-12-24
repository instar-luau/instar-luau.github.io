---
layout: ../../layouts/Guide.astro
description: Install the Instar CLI on macOS, Linux, or Windows, then check, lint, and format your first Luau file.
---

Instar checks types, lints, and formats [Luau](https://luau.org/) files. Choose one installation method for the command line. For VS Code, the [Instar extension](/docs/editors/#vs-code) includes the language server.

## Windows

Run in PowerShell:

```powershell
irm https://instar-luau.github.io/install.ps1 | iex
```

## macOS and Linux

```sh
curl -LsSf https://instar-luau.github.io/install.sh | sh
```

## mise

From your project folder, run:

```sh
mise use github:instar-luau/instar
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

Run `instar check --mode strict score.luau`. It reports an error because `"10"` is a string. Change the call to `double(10)` and the error goes away.

These commands check the whole project without changing any files:

```sh
instar check
instar lint
instar format --check
```

## Next steps

- [Set up your editor](/docs/editors/).
- [Change the settings](/docs/configuration/) with an `instar.toml`.
- [Use Instar with Roblox and Rojo](/docs/roblox/).
- [Run it in CI](/docs/cli/#continuous-integration-and-exit-codes).

## Project and license

Instar is [MIT licensed](https://github.com/instar-luau/instar/blob/main/LICENSE). Its Luau tooling builds on ideas from [luau-lsp](https://github.com/JohnnyMorganz/luau-lsp), [StyLua](https://github.com/JohnnyMorganz/StyLua), [Selene](https://github.com/Kampfkarren/selene), and [Larvae](https://github.com/larvae-luau/larvae).
