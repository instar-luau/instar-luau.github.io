import type { APIRoute } from "astro";

import { guides } from "../guides";

export const GET: APIRoute = ({ site }) =>
  new Response(`# Instar

> Instar is a Luau language server, type checker, formatter, and linter for Roblox and standalone Luau.

## Guides

${guides.map(({ title, description, path }) => `- [${title}](${new URL(path, site)}): ${description}`).join("\n")}

## Reference

- [Instar source](https://github.com/instar-luau/instar)
- [Editor settings](${new URL("/docs/configuration/#editor-settings", site)})
- [Import settings](${new URL("/docs/configuration/#imports", site)})
- [Rule options](${new URL("/docs/configuration/#rule-options", site)})
`);
