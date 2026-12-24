---
layout: ../../layouts/Guide.astro
description: Use Instar with Rojo project files, Roblox types, and sourcemaps in a Luau workspace.
---

Instar reads [Rojo](https://rojo.space/) project files to connect files on disk to instances in the Roblox data model. That lets the language server follow project paths and offer completions for child instances.

## Open a Rojo project

1. Open the root folder of your game.
2. Run `instar check` there, or open a Luau script in your [editor](/docs/editors/).

Instar finds every `*.project.json` in that folder and the folders below it, and loads Roblox types automatically.

### Games with several places

Open the folder that contains all of your places. Each project file gets its own instances, so the same path can lead to a different module in each place. Code that several places share is checked for each of them.

## Use an existing sourcemap

Without a project file, Instar looks for the nearest `sourcemap.json` in the folder or its ancestors. Paths in that map are relative to the map's folder. If a module resolves in one tool but not the other, check that the CLI and editor opened the same project root.

To point Instar at a specific map instead, add this to `instar.toml`:

```toml
sourcemaps = ["build/sourcemap.json"]
```

Paths inside that map start at the project root.

## Types and permissions

Everything in the folder of a project file or sourcemap can use Roblox. Elsewhere, set `roblox = true` in `instar.toml`. If the code may use more than standard scripts can, name its kind instead, such as `roblox = "plugin"` for a Studio plugin. The [settings reference](/docs/configuration/#roblox) lists every kind.

## Instance imports

New imports use Roblox instances or quoted paths, whichever your code already uses. To choose for the project, add this to `instar.toml`:

```toml
[imports]
require = "instance"
```
