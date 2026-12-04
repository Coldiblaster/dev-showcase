import type { MetadataRoute } from "next";

import { CHANGELOG } from "@/data/changelog";
import { CONTENT_ITEMS } from "@/data/content";
import { getCategoryPath } from "@/lib/content-paths";
import { SITE_URL } from "@/lib/seo";

/** Data (YYYY-MM-DD) da entrada mais recente do changelog. */
function getLatestChangelogDate(): string {
  return CHANGELOG.map((entry) => entry.date)
    .sort()
    .at(-1)!;
}

/**
 * Sitemap com as páginas fixas e todo conteúdo de `CONTENT_ITEMS`.
 *
 * `lastModified` só aparece onde a data é real: /novidades, pelo changelog, e
 * cada conteúdo, pelo `updatedAt`. Usar o horário do build diria ao Google que
 * tudo muda a cada deploy, e ele passa a ignorar o campo no site inteiro; sem
 * a data, ele decide sozinho quando recrawlear.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/implementacoes`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/ferramentas`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/dicas`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contribua`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contribua/tutorial`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contribua/arquitetura`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contribua/tech-stack`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contribua/design-system`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contribua/api`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/contribua/acessibilidade`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/novidades`,
      lastModified: getLatestChangelogDate(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacidade`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/stats`,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/performance`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const dynamicPages: MetadataRoute.Sitemap = CONTENT_ITEMS.map((item) => {
    return {
      url: `${SITE_URL}/${getCategoryPath(item.category)}/${item.slug}`,
      lastModified: item.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    };
  });

  return [...staticPages, ...dynamicPages];
}
