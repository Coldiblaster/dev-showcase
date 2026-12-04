import { describe, expect, it } from "vitest";

import { CONTENT_ITEMS } from "@/data/content";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";

import { generateStaticParams, GET } from "../route";

function requestFor(
  locale: string,
  slug: string,
): [Request, { params: Promise<{ locale: string; slug: string }> }] {
  return [
    new Request(`http://localhost/og/${locale}/${slug}`),
    { params: Promise.resolve({ locale, slug }) },
  ];
}

describe("/og/[locale]/[slug]", () => {
  it("gera uma imagem para cada conteúdo em cada idioma", () => {
    const paths: string[] = generateStaticParams().map(
      ({ locale, slug }) => `${locale}/${slug}`,
    );

    expect(paths).toHaveLength(SUPPORTED_LOCALES.length * CONTENT_ITEMS.length);
    expect(paths).toContain("en/ai-tips");
    expect(paths).toContain("pt-BR/ai-tips");
  });

  it("responde 404 para slug que não existe", async () => {
    const response: Response = await GET(...requestFor("en", "nao-existe"));

    expect(response.status).toBe(404);
  });

  it("responde 404 para idioma que não existe", async () => {
    const response: Response = await GET(...requestFor("fr", "ai-tips"));

    expect(response.status).toBe(404);
  });
});
