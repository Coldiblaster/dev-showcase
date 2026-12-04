import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Libera o site inteiro menos `/api/`: as rotas de API não têm conteúdo para
 * indexar e várias custam chamada paga (OpenAI, PageSpeed) quando acessadas.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
