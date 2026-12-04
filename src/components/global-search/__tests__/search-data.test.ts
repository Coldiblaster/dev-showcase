import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CONTENT_ITEMS } from "@/data/content";

import { SEARCH_ITEMS } from "../search-data";

const LOCALES = ["pt-BR", "en", "es", "de"] as const;

function loadSearchMessages(locale: string): Record<string, unknown> {
  const file: string = path.join(
    process.cwd(),
    "messages",
    locale,
    "search.json",
  );
  return JSON.parse(readFileSync(file, "utf-8")) as Record<string, unknown>;
}

function resolveKey(messages: Record<string, unknown>, key: string): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages,
    );
}

describe("SEARCH_ITEMS", () => {
  it("inclui todo item de conteúdo publicado", () => {
    const urls: string[] = SEARCH_ITEMS.map((item) => item.url);

    for (const content of CONTENT_ITEMS) {
      expect(urls.some((url) => url.endsWith(`/${content.slug}`))).toBe(true);
    }
  });

  it("não repete ids", () => {
    const ids: string[] = SEARCH_ITEMS.map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  // As chaves dos itens de conteúdo são montadas a partir do slug em runtime,
  // então o tipo não consegue provar que existem: este teste prova.
  it.each(LOCALES)(
    "todo item tem título e descrição traduzidos em %s",
    (locale: string) => {
      const messages: Record<string, unknown> = loadSearchMessages(locale);

      const missing: string[] = SEARCH_ITEMS.flatMap((item) =>
        [item.titleKey, item.descriptionKey].filter((key) => {
          const value: unknown = resolveKey(messages, key);
          return typeof value !== "string" || value.trim() === "";
        }),
      );

      expect(missing).toEqual([]);
    },
  );
});
