import type { Metadata } from "next";

import { PERSONAL } from "@/lib/constants";
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  type Locale,
} from "@/lib/i18n/config";
import { getLanguageAlternates, localizePath } from "@/lib/i18n/paths";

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

/** `og:locale` de cada idioma: o Open Graph pede idioma_REGIÃO. */
const OPEN_GRAPH_LOCALE: Record<Locale, string> = {
  "pt-BR": "pt_BR",
  en: "en_US",
  es: "es_ES",
  de: "de_DE",
};

/** Mesma imagem, pela rota `src/app/twitter-image.tsx`. */
export const TWITTER_SHARE_IMAGE = {
  ...SHARE_IMAGE,
  url: "/twitter-image",
} as const;

/** Converte o locale da app (ex.: `en`) para o formato Open Graph (`en_US`). */
export function toOpenGraphLocale(locale: string): string {
  return isSupportedLocale(locale)
    ? OPEN_GRAPH_LOCALE[locale]
    : OPEN_GRAPH_LOCALE[DEFAULT_LOCALE];
}

/** URL absoluta de um caminho do site; a raiz fica sem barra final, como o canonical. */
export function toAbsoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Aplica `toAbsoluteUrl` a cada caminho de um mapa `hreflang` → caminho. */
export function toAbsoluteUrls(
  paths: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(paths).map(([key, path]) => [key, toAbsoluteUrl(path)]),
  );
}

/**
 * Gera metadata completa para uma página, herdando as configurações base do site.
 * Inclui Open Graph, canonical URL e herda o title template do layout.
 * @param page.title - Título da página
 * @param page.description - Descrição da página
 * @param page.path - Caminho da página sem idioma (ex: /dicas/ai-tips)
 * @param page.locale - Idioma da página (ex: pt-BR, en). Se omitido, pt-BR.
 * Define o canonical (`/en/dicas/ai-tips` em inglês), o `og:locale` e o
 * hreflang apontando para a mesma página nos outros idiomas.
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
  const locale: Locale = isSupportedLocale(page.locale)
    ? page.locale
    : DEFAULT_LOCALE;
  const path: string = page.path ?? "/";
  const url: string = toAbsoluteUrl(localizePath(path, locale));
  const ogImage = page.image
    ? { ...page.image, ...SHARE_IMAGE_SIZE }
    : SHARE_IMAGE;
  const twitterImage = page.image ? ogImage : TWITTER_SHARE_IMAGE;

  return {
    title: page.title,
    description: page.description.trim() || undefined,
    robots: { index: true, follow: true },
    alternates: {
      canonical: url,
      languages: toAbsoluteUrls(getLanguageAlternates(path)),
    },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: SITE_NAME,
      type: page.type ?? "website",
      locale: toOpenGraphLocale(locale),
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
