import type { APIRoute } from "astro";

import { guides } from "../guides";

export const GET: APIRoute = ({ site }) =>
  new Response(`# Instar

> Instar is a Luau language server, type checker, formatter, and linter for Roblox and standalone Luau.

## Guides

${guides.map(({ title, path }) => `- [${title}](${new URL(path, site)})`).join("\n")}

## Reference

- [Instar source](https://github.com/instar-luau/instar)
- [Language server settings](${new URL("/docs/configuration/#lsp-settings", site)})
- [Module resolution](${new URL("/docs/configuration/#module-resolution", site)})
- [Rule parameters](${new URL("/docs/configuration/#rule-parameters", site)})
`);
