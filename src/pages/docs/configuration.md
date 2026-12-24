---
layout: ../../layouts/Guide.astro
description: Complete instar.toml and LSP reference for Luau. Find defaults, valid values, and examples for checking, formatting, lint rules, imports, Roblox, and editor settings.
---

Instar works without a settings file. Add `instar.toml` to the project root for choices that Instar cannot work out from your code, and the CLI and the language server both follow it:

```toml
[check]
mode = "strict"

[format]
indent = 4
```

Instar already leaves [ignored files](#your-code-and-ignored-code) alone, finds [Roblox projects](#roblox) through Rojo, and adds imports [the way your code writes them](#imports). Unknown fields are errors.

| Location                                                   | What belongs there                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| `instar.toml`                                              | Everything that a project shares.                                      |
| `.luaurc` or `.config.luau`                                | Luau's own settings: checking mode, globals, and aliases.              |
| [Command-line options](/docs/cli/#configuration-overrides) | Overrides for one run, such as a stricter CI check.                    |
| [Editor settings](#editor-settings)                        | What you see while editing: diagnostics, suggestions, and inlay hints. |

## Every setting

Copy the lines you need. Fields at the top belong above the first `[table]`.

```toml
exclude = ["scripts"]
roblox = "plugin"
globals = ["describe", "it"]
definitions = ["types/host.d.luau", "types/host.json"]
sourcemaps = ["build/sourcemap.json"]

[check]
mode = "strict"
exclude = ["src/legacy"]

[lint]
preset = "all"
exclude = ["src/legacy"]
mixed_table = "off"
unused_variable = { level = "error", parameters = true }

[format]
width = 100
indent = 4
quotes = "single"
line_ending = "lf"
exclude = ["src/tables"]

[imports]
binding = "const"
require = "string"
order = "grouped"
groups = ["alias", "relative", "other"]
blank_lines = "between_groups"
exclude = ["src/internal"]

[flags]
LuauSubtypingIterationLimit = 40000
```

## See what applies

`instar settings` lists the settings of a file or folder with the source of each one. It also names the pattern that leaves a file out:

```sh
instar settings src/main.luau
```

```txt
Not checked, linted, or formatted because of `scripts` in instar.toml

check.mode          = "strict"          .luaurc
format.indent       = 4                 instar.toml
format.width        = 120               default
imports.binding     = "const"           matches the code
```

## Your code and ignored code

| Code         | Checked, linted, and formatted | Used for types and imports |
| ------------ | ------------------------------ | -------------------------- |
| Yours        | Yes                            | Yes                        |
| Ignored code | No                             | Yes                        |

Code is ignored when `.gitignore`, `.ignore`, or Git's own exclusions cover it, so installed packages and build output need no settings. An ignored folder counts as a dependency: names in it that start with `.` or `_` stay private, and a folder with `init.luau` only offers that file.

`exclude` adds to the ignored code, in the syntax of `.gitignore`. A pattern that starts with `!` makes ignored code yours again:

```toml
exclude = ["scripts", "!generated"]
```

`[check]`, `[lint]`, and `[format]` take an `exclude` of their own for a single command. In `[imports]`, it hides modules from suggestions:

```toml
[format]
exclude = ["src/tables"]

[imports]
exclude = ["src/internal"]
```

A file that you name on the command line is never left out. Folder symlinks are skipped.

## Precedence

Later settings win:

1. Defaults, and what Instar works out from the code.
2. `.luaurc` or `.config.luau`. Use only one per folder.
3. `instar.toml` files, outermost first.
4. Command-line options.

A nested `instar.toml` only needs what differs. Its `exclude` and `globals` add to those of the folders around it, `definitions` load after theirs, and every other field replaces the outer one. Paths and patterns start at the folder of the file they are in.

Mistakes in `instar.toml` stop the CLI. The language server reports them in that file and keeps its last valid settings.

### Command-line overrides

- `--set FIELD=JSON` overrides one field. Repeat it for more.
- `--configuration PATH` replaces every `instar.toml`. Repeat it to layer files.
- `--exclude`, `check --mode`, and `lint --rule` apply last. `--rule` runs only the named rules.

```sh
instar format --set format.width=100 --preview
instar check --set 'check.mode="strict"'
```

Strings need JSON double quotes. Paths start at the project root, which `--root` sets.

## Type checking

`[check]`

| Field  | Type   | Default       | Meaning                                         |
| ------ | ------ | ------------- | ----------------------------------------------- |
| `mode` | String | `"nonstrict"` | Mode of files without one, such as `--!strict`. |

| Mode          | Behavior                             |
| ------------- | ------------------------------------ |
| `"nonstrict"` | Allows `any` for unannotated values. |
| `"strict"`    | Checks uses against inferred types.  |
| `"nocheck"`   | Reports syntax errors only.          |

## Linting

`[lint]`

| Field       | Type            | Default     | Meaning                                                    |
| ----------- | --------------- | ----------- | ---------------------------------------------------------- |
| `preset`    | String          | `"default"` | Rules to start with.                                       |
| _rule name_ | String or table | Preset      | Level of a [rule](/docs/rules/), whatever the preset says. |

| Preset      | Rules                             |
| ----------- | --------------------------------- |
| `"default"` | Those that find likely mistakes.  |
| `"all"`     | Every rule.                       |
| `"none"`    | Only those that you give a level. |

| Level     | Effect                           |
| --------- | -------------------------------- |
| `"off"`   | Reports nothing.                 |
| `"hint"`  | Subtle suggestion in editors.    |
| `"info"`  | Informs without counting.        |
| `"warn"`  | Counts toward `--warning-limit`. |
| `"error"` | Fails the command.               |

```toml
[lint]
preset = "all"
global_usage = "off"
unused_variable = "error"
```

### Rule options

Some rules take a table. It turns the rule on, with the level `"warn"` unless `level` says otherwise:

```toml
[lint]
prefer_const = { mutated_tables_stay_local = true }
unused_variable = { level = "error", parameters = true, ignore_pattern = "^(_|ignored)" }

[lint.restricted_globals.names]
print = "Use the project logger."

[lint.restricted_module_paths.paths]
"../internal" = "Use the public module."
```

| Rule                      | Field                       | Type    | Default | Meaning                                               |
| ------------------------- | --------------------------- | ------- | ------- | ----------------------------------------------------- |
| `unused_variable`         | `parameters`                | Boolean | `false` | Report unused function parameters.                    |
| `unused_variable`         | `loop_variables`            | Boolean | `false` | Report unused loop variables.                         |
| `unused_variable`         | `global_functions`          | Boolean | `false` | Report global functions that their file does not use. |
| `unused_variable`         | `ignore_pattern`            | String  | `"^_"`  | Regular expression for names to skip.                 |
| `prefer_const`            | `mutated_tables_stay_local` | Boolean | `false` | Keep tables whose contents change `local`.            |
| `restricted_globals`      | `names`                     | Table   | `{}`    | Global names with the reasons for avoiding them.      |
| `restricted_module_paths` | `paths`                     | Table   | `{}`    | Import paths with the reasons for avoiding them.      |

To try a few rules once, use `instar lint --rule unused_variable prefer_const`.

## Formatting

`[format]`

| Field         | Type                | Default    | Meaning                            |
| ------------- | ------------------- | ---------- | ---------------------------------- |
| `width`       | Positive integer    | `120`      | Columns that a line should fit in. |
| `indent`      | Integer or `"tabs"` | `"tabs"`   | Spaces per level, or tabs.         |
| `quotes`      | String              | `"double"` | Quotes to prefer.                  |
| `line_ending` | String              | `"lf"`     | `"lf"` or `"crlf"`.                |

| Quotes       | Behavior                                           |
| ------------ | -------------------------------------------------- |
| `"double"`   | Double quotes, unless single quotes avoid escapes. |
| `"single"`   | Single quotes, unless double quotes avoid escapes. |
| `"preserve"` | Whatever each string already uses.                 |

A token that is too long to break, such as a string, can exceed `width`. For single statements and blocks, see [formatting directives](/docs/format/#formatting-directives).

## Imports

`[imports]`

| Field         | Type                       | Default                          | Meaning                                                     |
| ------------- | -------------------------- | -------------------------------- | ----------------------------------------------------------- |
| `binding`     | String                     | Like your code                   | `"local"` or `"const"`, for imports that the editor adds.   |
| `require`     | String                     | Like your code                   | `"string"` for paths, or `"instance"` for Roblox instances. |
| `order`       | String                     | `"preserve"`                     | `"preserve"`, `"alphabetical"`, or `"grouped"`.             |
| `groups`      | Array of strings or tables | `["alias", "relative", "other"]` | Groups in order. The first match wins.                      |
| `blank_lines` | String                     | `"between_groups"`               | `"between_groups"` or `"none"`.                             |

For `binding` and `require`, the editor copies the imports of the file, then those of the project. Without any, it uses `"local"` and `"string"`.

The formatter puts services, modules, and members into separate blocks. Within each, `"alphabetical"` sorts by path and `"grouped"` sorts by group, then path.

| Group        | Matches                            |
| ------------ | ---------------------------------- |
| `"alias"`    | Paths starting with `@`.           |
| `"relative"` | Paths starting with `./` or `../`. |
| `"other"`    | All remaining paths.               |

A table defines a group of your own. Put specific patterns first:

```toml
[imports]
order = "grouped"
groups = [{ name = "packages", patterns = ["@packages/**"] }, "alias", "relative", "other"]
```

Aliases such as `@packages` belong in `.luaurc` or `.config.luau`, where Luau itself reads them:

```json
{
  "aliases": { "packages": "./packages" }
}
```

## Roblox

| Field        | Type              | Default             | Meaning                                                     |
| ------------ | ----------------- | ------------------- | ----------------------------------------------------------- |
| `roblox`     | Boolean or string | Follows the project | Support for Roblox, or the APIs that scripts may use.       |
| `sourcemaps` | Path array        | Omitted             | Sourcemaps to use instead of Rojo projects. `[]` uses none. |

Code uses Roblox when it is in the folder of a Rojo `*.project.json` or a `sourcemap.json`, or in an instance tree that one of them describes. Instar skips ignored project files. See the [Roblox guide](/docs/roblox/).

| `roblox`   | API access                            |
| ---------- | ------------------------------------- |
| `false`    | None. The code is plain Luau.         |
| `true`     | Scripts, even without a Rojo project. |
| `"local"`  | Local scripts.                        |
| `"plugin"` | Studio plugins.                       |
| `"roblox"` | Everything, including internal APIs.  |

Paths inside the `sourcemaps` that you list start at the project root. The server and `--watch` follow changes to them.

## Globals and definitions

`globals` lists names that count as declared. `definitions` lists Luau declaration files, which also give them types, in the order they load:

```toml
globals = ["describe", "it"]
definitions = ["types/host.d.luau", "types/host.json"]
```

A `.json` file documents declarations. Use `@project/global/` for values and `@project/globaltype/` for types:

```json
{
  "@project/global/log": "Writes a message to the project log.",
  "@project/globaltype/Level": { "documentation": "Lowest severity to log." }
}
```

## Luau flags

`[flags]` overrides Luau's internal flags, without the `FFlag` or `FInt` prefix. Values are booleans or integers. Every project that one server has open must agree on them.

## Completion in `instar.toml`

Run `instar assets --associate tombi` or `instar assets --associate taplo` in the project root to associate `**/instar.toml` with the published schema.

To validate against the installed version, generate `assets/schema.json` and point your TOML editor to it in the same command:

```sh
instar assets --generate schema --output assets --associate tombi
```

For Taplo, replace `tombi` with `taplo`. Leave off `--associate` to generate the file without changing TOML editor settings. See [asset management](/docs/cli/#assets) for generation targets and cache refresh.

## Editor settings

These only change what you see, so each person sets them in their own editor. All of them are optional:

| Field              | Type    | Default  | Meaning                                                          |
| ------------------ | ------- | -------- | ---------------------------------------------------------------- |
| `diagnostics`      | String  | `"open"` | `"open"` files only, or every file in the `"project"`.           |
| `imports`          | String  | `"all"`  | Suggest `"all"` imports, only `"modules"`, or turn them `"off"`. |
| `snippets`         | Boolean | `true`   | Place the cursor between parentheses when completing a call.     |
| `hints.types`      | Boolean | `true`   | Show inferred types of variables and parameters.                 |
| `hints.parameters` | Boolean | `true`   | Show parameter names at call sites.                              |
| `hints.returns`    | Boolean | `true`   | Show inferred return types of functions.                         |

Hints that repeat what the code says are never shown, such as the type of a number or the name of an argument that matches its parameter.

In the [VS Code extension](/docs/editors/#vs-code), the same names follow `instar.`:

```json
{
  "instar.diagnostics": "project",
  "instar.hints.parameters": false
}
```

In Helix and Mitos, they go in `languages.toml`:

```toml
[language-server.instar.config]
diagnostics = "project"
hints = { parameters = false }
```

Other clients send the object, alone or under an `instar` key, in `initializationOptions` or `workspace/didChangeConfiguration`. If the client supports `workspace/configuration`, Instar asks for the `instar` section of each folder. An update replaces all earlier settings. Instar reports a setting that is wrong and applies the rest.

## Troubleshooting

- **A file is skipped, or a setting has no effect.** Run `instar settings` on the file. It shows the pattern that leaves the file out and where each value comes from.
- **A package is missing from import suggestions.** Its folder may be excluded in `[imports]`, or the file may be private to the package.
- **The editor and CLI disagree.** Fix the mistakes in `instar.toml` first, since the server keeps its last valid settings while the CLI stops.
