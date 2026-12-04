import type { ContentCategory } from "@/data/content";

/**
 * Mapeamento canônico de categoria → prefixo de rota.
 * Fonte única de verdade: usada em lib/content, sitemap, search-data e terminal.
 */
export const CATEGORY_PATH_MAP: Record<ContentCategory, string> = {
  implementation: "implementacoes",
  guide: "dicas",
  tool: "ferramentas",
};

/** Retorna o prefixo de rota para uma categoria (sem barra inicial). */
export function getCategoryPath(category: ContentCategory): string {
  return CATEGORY_PATH_MAP[category] ?? "dicas";
}

/** Retorna a URL completa de um item de conteúdo (com barra inicial). */
export function getContentUrl(category: ContentCategory, slug: string): string {
  return `/${getCategoryPath(category)}/${slug}`;
}

/** Chave em `nav` com o nome da listagem de cada categoria (2º nível do breadcrumb). */
export const CATEGORY_NAV_KEY = {
  implementation: "implementations",
  guide: "tips",
  tool: "tools",
} as const satisfies Record<ContentCategory, string>;

/**
 * Imagem de compartilhamento do conteúdo no idioma da página, gerada por
 * `src/app/og/[locale]/[slug]/route.tsx`.
 */
export function getContentOgImagePath(slug: string, locale: string): string {
  return `/og/${locale}/${slug}`;
}
