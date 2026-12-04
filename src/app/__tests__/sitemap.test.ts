import type { MetadataRoute } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CHANGELOG } from "@/data/changelog";
import { CONTENT_ITEMS } from "@/data/content";
import { getContentUrl } from "@/lib/content-paths";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/seo";

import robots from "../robots";
import sitemap from "../sitemap";

describe("sitemap", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("lista todo conteúdo publicado", () => {
    const urls: string[] = sitemap().map((entry) => entry.url);

    for (const item of CONTENT_ITEMS) {
      expect(urls).toContain(
        `${SITE_URL}${getContentUrl(item.category, item.slug)}`,
      );
    }
  });

  it("lista cada página em todos os idiomas", () => {
    const urls: string[] = sitemap().map((entry) => entry.url);

    expect(urls).toContain(`${SITE_URL}/dicas`);
    expect(urls).toContain(`${SITE_URL}/en/dicas`);
    expect(urls).toContain(`${SITE_URL}/es`);
    expect(urls.length % SUPPORTED_LOCALES.length).toBe(0);
  });

  it("cada entrada traz o hreflang das versões da mesma página", () => {
    const entry = sitemap().find((item) => item.url === `${SITE_URL}/de/dicas`);

    expect(entry?.alternates?.languages).toEqual({
      "pt-BR": `${SITE_URL}/dicas`,
      en: `${SITE_URL}/en/dicas`,
      es: `${SITE_URL}/es/dicas`,
      de: `${SITE_URL}/de/dicas`,
      "x-default": `${SITE_URL}/dicas`,
    });
  });

  it("não repete URL", () => {
    const urls: string[] = sitemap().map((entry) => entry.url);

    expect(new Set(urls).size).toBe(urls.length);
  });

  // lastmod igual ao horário do build diz ao Google que tudo mudou a cada
  // deploy, e ele passa a ignorar o campo para o site inteiro.
  it("não declara como modificada no momento do build uma página que não mudou", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));

    const lastModified: string[] = sitemap()
      .map((entry) => entry.lastModified)
      .filter((value): value is NonNullable<typeof value> => Boolean(value))
      .map((value) => new Date(value).toISOString());

    expect(lastModified.some((iso) => iso.startsWith("2031"))).toBe(false);
  });

  it("data cada conteúdo pela última atualização registrada", () => {
    const entries: MetadataRoute.Sitemap = sitemap();

    for (const item of CONTENT_ITEMS) {
      const entry = entries.find(
        (candidate) =>
          candidate.url ===
          `${SITE_URL}${getContentUrl(item.category, item.slug)}`,
      );
      expect(entry?.lastModified).toBe(item.updatedAt);
    }
  });

  it("data /novidades pela entrada mais recente do changelog", () => {
    const latest: string = CHANGELOG.map((entry) => entry.date)
      .sort()
      .at(-1)!;

    const novidades: MetadataRoute.Sitemap[number] | undefined = sitemap().find(
      (entry) => entry.url === `${SITE_URL}/novidades`,
    );

    expect(novidades?.lastModified).toBe(latest);
  });
});

describe("robots", () => {
  it("libera o site e bloqueia as rotas de API", () => {
    const rules = robots().rules;
    const rule = Array.isArray(rules) ? rules[0] : rules;

    expect(rule.allow).toBe("/");
    expect(rule.disallow).toBe("/api/");
  });

  it("aponta para o sitemap", () => {
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });
});
