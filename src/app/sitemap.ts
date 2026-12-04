import type { MetadataRoute } from "next";

import { CHANGELOG } from "@/data/changelog";
import { CONTENT_ITEMS } from "@/data/content";
import { getCategoryPath } from "@/lib/content-paths";
import { SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { getLanguageAlternates, localizePath } from "@/lib/i18n/paths";
import { toAbsoluteUrl, toAbsoluteUrls } from "@/lib/seo";

type SitemapEntry = MetadataRoute.Sitemap[number];

/** Página do site antes de virar uma entrada por idioma. */
type SitemapPage = Omit<SitemapEntry, "url" | "alternates"> & {
  /** Caminho sem idioma (ex.: `/dicas`). */
  path: string;
};

/** Data (YYYY-MM-DD) da entrada mais recente do changelog. */
function getLatestChangelogDate(): string {
  return CHANGELOG.map((entry) => entry.date)
    .sort()
    .at(-1)!;
}

/** Uma entrada da página em cada idioma, todas com o mesmo mapa hreflang. */
function toLocalizedEntries({ path, ...entry }: SitemapPage): SitemapEntry[] {
  const languages = toAbsoluteUrls(getLanguageAlternates(path));
  return SUPPORTED_LOCALES.map((locale) => ({
    ...entry,
    url: toAbsoluteUrl(localizePath(path, locale)),
    alternates: { languages },
  }));
}

/**
 * Sitemap com as páginas fixas e todo conteúdo de `CONTENT_ITEMS`, cada uma
 * em todos os idiomas (`/dicas`, `/en/dicas`…). Cada entrada traz as versões
 * dos outros idiomas (`xhtml:link hreflang`), que é como o Google liga as
 * traduções da mesma página.
 *
 * `lastModified` só aparece onde a data é real: /novidades, pelo changelog, e
 * cada conteúdo, pelo `updatedAt`. Usar o horário do build diria ao Google que
 * tudo muda a cada deploy, e ele passa a ignorar o campo no site inteiro; sem
 * a data, ele decide sozinho quando recrawlear.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: SitemapPage[] = [
    {
      path: "/",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      path: "/implementacoes",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      path: "/ferramentas",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      path: "/dicas",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      path: "/contribua",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      path: "/contribua/tutorial",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/contribua/arquitetura",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/contribua/tech-stack",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/contribua/design-system",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/contribua/api",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/contribua/acessibilidade",
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      path: "/novidades",
      lastModified: getLatestChangelogDate(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      path: "/privacidade",
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      path: "/stats",
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      path: "/performance",
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const dynamicPages: SitemapPage[] = CONTENT_ITEMS.map((item) => ({
    path: `/${getCategoryPath(item.category)}/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...dynamicPages].flatMap(toLocalizedEntries);
}
