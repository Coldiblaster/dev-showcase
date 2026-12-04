import { describe, expect, it } from "vitest";

import { CONTENT_ITEMS, type ContentItem } from "../content";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  return (
    ISO_DATE.test(value) &&
    new Date(`${value}T00:00:00Z`).toISOString().startsWith(value)
  );
}

describe("datas do conteúdo", () => {
  it.each(CONTENT_ITEMS.map((item: ContentItem) => [item.slug, item] as const))(
    "%s tem publicação e atualização válidas, nessa ordem",
    (_slug: string, item: ContentItem) => {
      expect(isRealDate(item.publishedAt)).toBe(true);
      expect(isRealDate(item.updatedAt)).toBe(true);
      expect(item.updatedAt >= item.publishedAt).toBe(true);
    },
  );

  it("recusa data que não existe no calendário", () => {
    expect(isRealDate("2026-02-30")).toBe(false);
    expect(isRealDate("2026-2-3")).toBe(false);
  });
});
