---
layout: ../../layouts/Guide.astro
description: Run Instar's Luau linter, select rules, preview automatic fixes, and set a warning limit for CI.
---

Use `instar lint` to look for problems such as unused variables. To run just one rule on a folder, put the path before `--rule`:

```sh
instar lint src --rule unused_variable
```

In this example, the program computes a score and never reads it:

```luau
local score = 10 * 2
```

If the value should appear in the output, add `print(score)`. If the calculation serves no purpose, remove the assignment.

## Preview fixes

The [lint rule reference](/docs/rules/) marks rules with automatic fixes. Preview the diff first:

```sh
instar lint --fix --preview
```

Run `instar lint --fix` to write safe fixes to disk.

## Choose rules and levels

Instar starts with the rules that find likely mistakes. Turn on `prefer_const` as well, and fail on unused variables, with this `instar.toml`:

```toml
[lint]
prefer_const = "warn"
unused_variable = "error"
```

Use [lint settings](/docs/configuration/#linting) to change the preset, or the level or [options](/docs/configuration/#rule-options) of a rule. For a deliberate exception in source, use a [suppression directive](/docs/rules/#suppressing-diagnostics).

## Continuous integration

```sh
instar lint --json --warning-limit 0
```

This prints one finding per line as JSON and fails if there are any warnings.
