---
layout: ../../layouts/Guide.astro
description: Connect a Luau editor to the Instar language server over LSP for completion, diagnostics, navigation, and formatting.
---

Instar provides diagnostics, completion, navigation, rename, and formatting while you edit Luau. Start with the [editor instructions](/docs/editors/) for VS Code, Neovim, Zed, Helix, or Mitos.

## Other LSP clients

Set the server command to `instar`, pass `server` as its argument, and use standard input and output for the connection:

```sh
instar server
```

Choose the project root as the working directory and `luau` as the language identifier. Open a `.luau` file and try **Go to Definition** on a function call.

## Shared settings

The server reads the same [project configuration](/docs/configuration/) as the CLI. It checks open files by default. To check the whole project, pass this object as the client's `initializationOptions`:

```json
{
  "diagnostics": "project"
}
```

For settings sent through `workspace/configuration` and `workspace/didChangeConfiguration`, see [editor settings](/docs/configuration/#editor-settings).

## Completions and automatic imports

When a name is missing, the server can suggest a matching module or exported member and insert its import. That includes modules in ignored folders such as `packages`, without the files a package keeps private.

New imports look like the ones in your code: `local` or `const`, and quoted paths or Roblox instances. To settle it for the project, or to hide some modules, use [`[imports]`](/docs/configuration/#imports) in `instar.toml`.

## Inlay hints

Instar can display inferred types for variables, parameters, and return values, and label arguments at call sites. To keep type hints but hide argument names, set `hints.parameters` to `false` in the [editor settings](/docs/configuration/#editor-settings).

## Syntax highlighting

For editors that load a separate grammar, use [tree-sitter-luau](https://github.com/0hirume/tree-sitter-luau) for Tree-sitter parsing and highlight queries or [textmate-luau](https://github.com/instar-luau/textmate-luau) for TextMate highlighting.
