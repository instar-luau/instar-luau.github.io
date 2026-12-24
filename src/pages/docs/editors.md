---
layout: ../../layouts/Guide.astro
description: Set up Instar for Luau in VS Code, Neovim, Zed, Helix, or Mitos.
---

## VS Code

Install **Instar** from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=Instar.instar) or [Open VSX](https://open-vsx.org/extension/Instar/instar). Open a `.luau` file in a trusted workspace to start the bundled language server.

For a `.lua` file, choose **Luau** as its language mode. If the workspace uses Luau for every `.lua` file, put this association in `.vscode/settings.json`:

```json
{
  "files.associations": {
    "*.lua": "luau"
  }
}
```

### Server and folder preferences

Use [instar.toml](/docs/configuration/) for settings shared with the CLI. In VS Code settings, search for **Instar** to change editor preferences by folder. To override the bundled server, set `instar.executable` to an absolute path in **user settings**, then reload the window.

| VS Code setting           | Values and default                                                              |
| ------------------------- | ------------------------------------------------------------------------------- |
| `instar.executable`       | Absolute path to the server; leave blank for the bundled version.               |
| `instar.diagnostics`      | `open` (default) or `project`.                                                  |
| `instar.imports`          | `all` (default), `modules`, or `off`.                                           |
| `instar.snippets`         | `true` by default. Place the cursor between parentheses when completing a call. |
| `instar.hints.types`      | `true` by default. Show inferred types of variables and parameters.             |
| `instar.hints.parameters` | `true` by default. Show parameter names at call sites.                          |
| `instar.hints.returns`    | `true` by default. Show inferred return types.                                  |

See [editor settings](/docs/configuration/#editor-settings) for the same settings in other editors. For Roblox, open the [root folder of your game](/docs/roblox/).

### Command Palette

- **Instar: Show Output** opens the extension logs.
- **Instar: Restart Language Server** restarts Instar in the workspace.
- **Instar: Stop Language Server** stops the running server.

The [VS Code extension](https://github.com/instar-luau/instar/tree/main/editors/vscode) uses the [MIT license](https://github.com/instar-luau/instar/blob/main/editors/vscode/LICENSE).

## Neovim

For Neovim 0.11 or newer, [install the CLI](/docs/) on `PATH` and configure the [native LSP client](https://neovim.io/doc/user/lsp.html) in `init.lua`:

```lua
vim.lsp.config("instar", {
    cmd = { "instar", "server" },
    filetypes = { "luau" },
    root_markers = { "instar.toml", ".git", "default.project.json" },
})

vim.lsp.enable("instar")
```

Open a Luau file and run `:checkhealth vim.lsp` to inspect the connection. For highlighting, see the [Neovim Tree-sitter setup](https://github.com/0hirume/tree-sitter-luau#neovim).

## Zed

1. Install Rust through [rustup](https://rustup.rs/) and clone the [Instar repository](https://github.com/instar-luau/instar).
2. Run **zed: install dev extension** from the Command Palette.
3. Select `editors/zed` in your clone and open a Luau file.

Zed uses `instar` from `PATH` or downloads it automatically. The [development extension](https://github.com/instar-luau/instar/tree/main/editors/zed) includes the Luau Tree-sitter grammar. See [developing Zed extensions](https://zed.dev/docs/extensions/developing-extensions) for build prerequisites.

## Helix and Mitos

[Install Instar](/docs/) on `PATH`. In `languages.toml`, override the built-in Luau server:

```toml
[language-server.luau]
command = "instar"
args = ["server"]
```

See the [Helix languages reference](https://docs.helix-editor.com/languages.html) or [Mitos configuration reference](https://mitos.computer/docs/configuration#languagestoml-reference) for where to place the file. For Luau highlighting, indentation, and text objects, follow the [Tree-sitter setup instructions](https://github.com/0hirume/tree-sitter-luau#editor-setup).

## Other editors

Set the executable to `instar` and the argument list to `["server"]`. Start it at the workspace root over stdio. See the [language server guide](/docs/server/) for client configuration and feature settings.
