---
layout: ../../layouts/Guide.astro
description: Preview Luau formatting changes with Instar, format files in place, and check formatting in CI.
---

Run `instar format --preview` to see a diff. For example, the formatter removes the extra spaces in `print(double( 10 ))`:

```luau
print(double(10))
```

## Write changes

Pass a file or folder to apply formatting in place:

```sh
instar format score.luau
instar format src
```

With no path, `instar format` writes changes throughout the current project. Use `instar format -` to read standard input and send formatted code to standard output.

## Check formatting in CI

```sh
instar format --check
```

The command exits with a failure when a file needs formatting and leaves the files unchanged.

## Set the line width

Try a width of 100 columns for a single preview:

```sh
instar format --set format.width=100 --preview
```

To keep the setting, add it to [instar.toml](/docs/configuration/#formatting). The reference covers indentation, line endings, quotes, and [the order of imports](/docs/configuration/#imports).

## Formatting directives

Use `-- instar-format ignore` before a single statement to keep its layout. Use `off` and `on` around a block:

```luau
-- instar-format ignore
local origin = { x = 0,  y = 0 }

-- instar-format off
local points = {
    {  0,  1 },
    { 10, 20 },
}
-- instar-format on
```

`ignore start` and `ignore end` also delimit a block. Formatting regions cannot nest. `-- instar-format ignore all` preserves the whole file. Instar also recognizes the `format:` and `stylua:` directive prefixes.

## Order imports

To sort modules alphabetically by path, use this in `instar.toml`:

```toml
[imports]
order = "alphabetical"
```

Services, modules, and members stay in separate blocks. For custom groups such as packages before relative imports, see [import settings](/docs/configuration/#imports).
