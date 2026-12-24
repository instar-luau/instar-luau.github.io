---
layout: ../../layouts/Guide.astro
---

For VS Code, Neovim, Zed, Helix, and Mitos, follow the [editor setup](/docs/editors/). This page covers other editors and the server's features.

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

For code you pasted, use the quick fix on a missing name to import it. **Add missing imports** adds every import that has one best match. To run it when you save, add `source.addMissingImports` to your editor's save actions.

Where Roblox expects an enum, such as after `part.Material =`, the server suggests full values like `Enum.Material.Plastic`. In the goals of `TweenService:Create`, it suggests the properties of the instance that can be tweened.

## Quick fixes

- **Misspelled names:** correct a property, method, variable, type, class, or service, such as `part.Transparancy` or `Instance.new("Partt")`.
- **Deprecated calls:** replace a call such as `wait()` with the function that its deprecation recommends.

## Refactoring

Open the code actions menu on these:

| Selection                | Action                                                            |
| ------------------------ | ----------------------------------------------------------------- |
| An expression            | **Extract to variable** or **Extract to function**                |
| Whole statements         | **Extract to function**, with the parameters and results it needs |
| A variable, no selection | **Inline** its value and remove the declaration                   |

An action is missing when it could change what the code does, such as extracting a `return` from the middle of a function.

## Inlay hints

Instar can display inferred types for variables, parameters, and return values, and label arguments at call sites. To keep type hints but hide argument names, set `hints.parameters` to `false` in the [editor settings](/docs/configuration/#editor-settings).

## Syntax highlighting

For editors that load a separate grammar, use [tree-sitter-luau](https://github.com/0hirume/tree-sitter-luau) for Tree-sitter parsing and highlight queries or [textmate-luau](https://github.com/instar-luau/textmate-luau) for TextMate highlighting.
