import type { Metadata } from "next";

import { PERSONAL } from "@/lib/constants";

export const SITE_URL = PERSONAL.siteUrl;
export const SITE_NAME = PERSONAL.siteName;
export const SITE_AUTHOR = PERSONAL.fullName;

/** Tamanho das imagens de compartilhamento (proporção do `summary_large_image`). */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** Imagem de compartilhamento padrão, gerada por `src/app/opengraph-image.tsx`. */
export const SHARE_IMAGE = {
  url: "/opengraph-image",
  ...SHARE_IMAGE_SIZE,
  alt: `${PERSONAL.name} — ${PERSONAL.role}`,
} as const;

/** Mesma imagem, pela rota `src/app/twitter-image.tsx`. */
export const TWITTER_SHARE_IMAGE = {
  ...SHARE_IMAGE,
  url: "/twitter-image",
} as const;

/**
 * Converte locale da app (ex: pt-BR) para formato Open Graph (ex: pt_BR).
 */
function toOpenGraphLocale(locale: string): string {
  return locale.replace("-", "_");
}

/**
 * Gera metadata completa para uma página, herdando as configurações base do site.
 * Inclui Open Graph, canonical URL e herda o title template do layout.
 * @param page.title - Título da página
 * @param page.description - Descrição da página
 * @param page.path - Caminho relativo da página (ex: /dicas/ai-tips)
 * @param page.locale - Locale atual para Open Graph (ex: pt-BR, en). Se omitido, usa pt_BR.
 * @param page.type - `article` para páginas de conteúdo; padrão `website`.
 * @param page.image - Imagem própria da página (ex.: `/og/ai-tips`), usada em
 * Open Graph e Twitter. Sem ela, vale a imagem padrão do site.
 *
 * A imagem padrão aponta explicitamente para as rotas `opengraph-image` e
 * `twitter-image` da raiz: quando a página declara o próprio `openGraph`, o
 * Next substitui o objeto inteiro do layout e a imagem herdada some, e o link
 * compartilhado sai sem preview.
 */
export function buildPageMetadata(page: {
  title: string;
  description: string;
  path?: string;
  locale?: string;
  type?: "website" | "article";
  image?: { url: string; alt: string };
}): Metadata {
  const url = `${SITE_URL}${page.path ?? ""}`;
  const ogLocale = page.locale ? toOpenGraphLocale(page.locale) : "pt_BR";
  const ogImage = page.image
    ? { ...page.image, ...SHARE_IMAGE_SIZE }
    : SHARE_IMAGE;
  const twitterImage = page.image
    ? ogImage
    : { ...SHARE_IMAGE, url: "/twitter-image" };

  return {
    title: page.title,
    description: page.description.trim() || undefined,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: SITE_NAME,
      type: page.type ?? "website",
      locale: ogLocale,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [twitterImage],
    },
  };
}
