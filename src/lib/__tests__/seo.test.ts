import type { Metadata } from "next";
import { describe, expect, it } from "vitest";

import { buildPageMetadata, SITE_URL } from "../seo";

const PAGE = {
  title: "Dicas de IA",
  description: "Prompts e ferramentas de IA",
  path: "/dicas/ai-tips",
  locale: "pt-BR",
} as const;

type OpenGraphImage = { url: string | URL; width?: number; height?: number };

function getImages(images: unknown): OpenGraphImage[] {
  return Array.isArray(images) ? (images as OpenGraphImage[]) : [];
}

describe("buildPageMetadata", () => {
  it("leva a imagem de compartilhamento para Open Graph e Twitter", () => {
    const metadata: Metadata = buildPageMetadata(PAGE);

    expect(getImages(metadata.openGraph?.images)).toEqual([
      expect.objectContaining({
        url: "/opengraph-image",
        width: 1200,
        height: 630,
      }),
    ]);
    expect(getImages(metadata.twitter?.images)).toEqual([
      expect.objectContaining({ url: "/twitter-image" }),
    ]);
  });

  it("usa a imagem da própria página em Open Graph e Twitter", () => {
    const metadata: Metadata = buildPageMetadata({
      ...PAGE,
      image: { url: "/og/ai-tips", alt: "Dicas de IA" },
    });

    const expected = expect.objectContaining({
      url: "/og/ai-tips",
      alt: "Dicas de IA",
      width: 1200,
      height: 630,
    });
    expect(getImages(metadata.openGraph?.images)).toEqual([expected]);
    expect(getImages(metadata.twitter?.images)).toEqual([expected]);
  });

  it("marca página de conteúdo como article", () => {
    const metadata: Metadata = buildPageMetadata({ ...PAGE, type: "article" });

    expect(metadata.openGraph).toMatchObject({ type: "article" });
  });

  it("usa website quando o tipo não é informado", () => {
    const metadata: Metadata = buildPageMetadata(PAGE);

    expect(metadata.openGraph).toMatchObject({ type: "website" });
  });

  it("monta canonical e og:url absolutos a partir do path", () => {
    const metadata: Metadata = buildPageMetadata(PAGE);

    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/dicas/ai-tips`);
    expect(metadata.openGraph).toMatchObject({
      url: `${SITE_URL}/dicas/ai-tips`,
      locale: "pt_BR",
    });
  });

  it("em outro idioma, o canonical e o og:url levam o prefixo", () => {
    const metadata: Metadata = buildPageMetadata({ ...PAGE, locale: "en" });

    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/en/dicas/ai-tips`);
    expect(metadata.openGraph).toMatchObject({
      url: `${SITE_URL}/en/dicas/ai-tips`,
      locale: "en_US",
    });
  });

  it("declara hreflang da mesma página em todos os idiomas", () => {
    const metadata: Metadata = buildPageMetadata({ ...PAGE, locale: "es" });

    expect(metadata.alternates?.languages).toEqual({
      "pt-BR": `${SITE_URL}/dicas/ai-tips`,
      en: `${SITE_URL}/en/dicas/ai-tips`,
      es: `${SITE_URL}/es/dicas/ai-tips`,
      de: `${SITE_URL}/de/dicas/ai-tips`,
      "x-default": `${SITE_URL}/dicas/ai-tips`,
    });
  });

  it("idioma desconhecido cai em pt-BR, sem inventar prefixo", () => {
    const metadata: Metadata = buildPageMetadata({ ...PAGE, locale: "fr" });

    expect(metadata.alternates?.canonical).toBe(`${SITE_URL}/dicas/ai-tips`);
    expect(metadata.openGraph).toMatchObject({ locale: "pt_BR" });
  });

  it("a home fica sem barra final no canonical", () => {
    const metadata: Metadata = buildPageMetadata({
      ...PAGE,
      path: "/",
      locale: "pt-BR",
    });

    expect(metadata.alternates?.canonical).toBe(SITE_URL);
  });
});
