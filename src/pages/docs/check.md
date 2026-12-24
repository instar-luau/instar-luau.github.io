---
layout: ../../layouts/Guide.astro
description: Type check Luau files with Instar, choose strict mode, and rerun diagnostics when files change.
---

Run `instar check` in the project folder. Pass a file or folder to narrow the check, or add `--watch` to keep checking as you work.

```sh
instar check score.luau
instar check src --watch
```

## Strict mode

To try strict checking for one run, use:

```sh
instar check --mode strict
```

To share strict checking with the [language server](/docs/server/), put this in `instar.toml`:

```toml
[check]
mode = "strict"
```

A file directive such as `--!strict` takes precedence over the project setting. Strict mode checks how you use inferred types, including values without explicit annotations.

## Choose a mode

Use `--!strict`, `--!nonstrict`, or `--!nocheck` at the start of a file to control that file. The `--mode` command-line option sets the fallback for files without a directive. See [checking modes](/docs/configuration/#type-checking) for the default and how each mode treats unannotated values.

Instar skips [ignored files](/docs/configuration/#your-code-and-ignored-code). To leave out more for one run, use:

```sh
instar check src --exclude "src/generated/**"
```

If the editor and terminal report different diagnostics, run `instar settings` on the file and compare the [editor settings](/docs/configuration/#editor-settings).

## Machine-readable diagnostics

```sh
instar check --json
```

Read one JSON finding per line from standard output. Use `-` as the input path to check code from standard input.
