---
layout: ../../layouts/Guide.astro
description: Instar CLI reference for check, lint, format, settings, server, and assets. Select inputs, run watch mode, override project settings, and interpret exit codes in CI.
---

Run `instar` from the root of your Luau project. Use `instar --help` to list commands and `instar lint --help` to see the options for a specific command.

| Command                        | What it does                                                      |
| ------------------------------ | ----------------------------------------------------------------- |
| [instar check](/docs/check/)   | Report syntax and type errors.                                    |
| [instar lint](/docs/lint/)     | Report lint diagnostics and optionally apply safe fixes.          |
| [instar format](/docs/format/) | Rewrite selected files, or print formatted standard input.        |
| [instar server](/docs/server/) | Start the language server over standard input and output.         |
| [instar settings](#settings)   | Show the settings of a file and where they come from.             |
| [instar assets](#assets)       | Manage the configuration schema, declarations, and documentation. |

Run each command separately. The second keeps watching `src` until you press `Ctrl+C`. The third prints one JSON finding per line, and the last checks formatting without changing files.

```sh
instar check
instar check src --watch
instar lint --json
instar format --check
```

## Inputs and paths

`check`, `lint`, and `format` accept files, folders, quoted globs, and `-` for standard input. Without a path they start at the project root, which defaults to the current folder. Quote globs so Instar receives the pattern itself.

```sh
instar check src tests
instar lint "src/**/*.luau"
instar format src/main.luau --preview
```

| Option                  | Effect                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `--root PATH`           | Set the base folder for inputs and command-line settings. The folder must exist.                                    |
| `--exclude PATTERN...`  | Leave out more files for this run, or bring back ignored ones with `!`.                                             |
| `--stdin-filepath PATH` | Resolve imports and configuration as if standard input came from this file. Requires `-`. Defaults to `stdin.luau`. |

Put the inputs before options that accept multiple values. [Ignored files](/docs/configuration/#your-code-and-ignored-code) are left out unless you name them.

### Standard input

Use `-` once. For example, a shell pipeline can format a snippet without writing a file:

```sh
printf 'print( 10 )\n' | instar format -
```

To check the same imports an editor sees, supply the intended file path. This example uses a POSIX shell:

```sh
instar check - --stdin-filepath src/main.luau < src/main.luau
```

## Configuration overrides

Repeat `--configuration PATH` to load project settings in a specific order instead of discovering `instar.toml` files. Later files take precedence. Native Luau settings still apply.

```sh
instar check --configuration instar.toml --configuration ci.toml
```

Use `--set FIELD=JSON` for one run. The left side is a dotted path in the [configuration reference](/docs/configuration/). The right side is JSON, so strings need double quotes. These examples use shell quoting that preserves the JSON quotes:

```sh
instar format --set format.width=100 --set format.indent=4 --preview
instar lint --set 'lint.preset="all"'
```

Instar applies repeated `--set` values in order. Command-specific flags such as `--mode` and `--rule` apply after them.

## Watch mode

Add `--watch` to a file command to rerun it on changes. Use `--debounce MILLISECONDS` with `--watch` to change the 75 ms delay. A value of `0` runs immediately. Watch mode requires filesystem inputs and cannot read `-`.

```sh
instar check src --watch --debounce 150
instar lint src --watch
instar format src --check --watch
```

The last command checks formatting after each change. Without `--check` or `--preview`, the formatter writes to the watched files.

## Type checking

| Option        | Effect                                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `--mode MODE` | Choose `strict`, `nonstrict`, or `nocheck` for files without a mode directive. See [checking modes](/docs/configuration/#type-checking). |
| `--json`      | Emit one JSON finding per line on standard output.                                                                                       |

## Linting

| Option                  | Effect                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `--rule RULE...`        | Run only the named [rules](/docs/rules/). Names are case-sensitive.                |
| `--warning-limit COUNT` | Fail when warnings exceed this count. Use `0` to fail if there are any warnings.   |
| `--fix`                 | Apply safe corrections to files or print corrected standard input.                 |
| `--preview`             | Show a unified diff without writing. Requires `--fix`.                             |
| `--json`                | Emit one JSON finding per line on standard output.                                 |
| `--jobs COUNT`          | Limit worker parallelism to a positive integer. Defaults to available parallelism. |

```sh
instar lint src --rule unused_variable local_shadow
instar lint src --fix --preview
```

## Formatting

| Option         | Effect                                                                             |
| -------------- | ---------------------------------------------------------------------------------- |
| `--check`      | Leave files unchanged and fail if any need formatting.                             |
| `--preview`    | Print a unified diff without writing. Choose either `--preview` or `--check`.      |
| `--jobs COUNT` | Limit worker parallelism to a positive integer. Defaults to available parallelism. |

## Settings

`instar settings` lists every setting that applies to a file or folder with the file it comes from. If the file is left out, it names the pattern responsible. It accepts `--root`, `--configuration`, and `--set`.

```sh
instar settings
instar settings src/main.luau
```

## Assets

Use `instar assets` to connect a TOML editor to the published schema, generate local files, or refresh cached documentation. Choose the command that matches your TOML tool:

```sh
instar assets --associate tombi
```

```sh
instar assets --associate taplo
```

To generate a schema that matches the installed CLI:

```sh
instar assets --generate schema --output assets
```

| Option             | Effect                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `--generate`       | Generate `schema`, `environments`, or both if no target is supplied. Requires `--output`.                                |
| `--output FOLDER`  | Write generated files to this folder. Requires `--generate`.                                                             |
| `--associate TOOL` | Configure `tombi` or `taplo` to validate `instar.toml`.                                                                  |
| `--root PATH`      | Set the base folder for generated output and TOML tool settings.                                                         |
| `--refresh`        | Redownload published declarations and documentation. Run this separately from generation, association, and path options. |

## Terminal output

| Global option  | Effect                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| `--verbose`    | Show the project root, workers, and files.                                |
| `--debug`      | Include verbose output and debug logs.                                    |
| `--quiet`      | Hide progress and summaries. Incompatible with `--verbose` and `--debug`. |
| `--color WHEN` | Choose `auto`, `always`, or `never`.                                      |
| `--version`    | Print the installed version.                                              |
| `--help`       | Show help for the selected command.                                       |

## Continuous integration and exit codes

A read-only CI run can use these three steps. Have the runner check each command's exit status:

```sh
instar check --mode strict
instar lint --warning-limit 0
instar format --check
```

| Exit code | Meaning                                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `0`       | Completed successfully, including a normal interruption of watch mode. Warnings alone do not fail lint unless they exceed a supplied limit. |
| `1`       | Reported errors, exceeded the warning limit, or found unformatted files with `format --check`.                                              |
| `2`       | Invalid arguments, configuration errors, or failures processing the requested inputs.                                                       |
| `130`     | Interrupted outside watch mode.                                                                                                             |
