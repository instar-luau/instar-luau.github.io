import { defineCollection } from "astro:content";

const ADDRESS = "https://raw.githubusercontent.com/instar-luau/instar/main/CHANGELOG.md";

function quote(text: string): string {
  return text.replaceAll(/`[^`]*`|(?<=\s)--[\w#-]+/gu, (match) =>
    match.startsWith("`") ? match : `\`${match}\``,
  );
}

const changelog = defineCollection({
  loader: {
    name: "changelog",

    load: async (context) => {
      const response = await fetch(ADDRESS);

      if (!response.ok) {
        throw new Error(`${ADDRESS} answered with ${response.status}.`);
      }

      const text = await response.text();
      const body = quote(text.replace(/^# .*\n/u, ""));

      const rendered = await context.renderMarkdown(body);
      context.store.set({ id: "changelog", data: {}, body, rendered });
    },
  },
});

export const collections = { changelog };
