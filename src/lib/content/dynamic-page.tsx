import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getMessages, getTranslations } from "next-intl/server";

import { BreadcrumbJsonLd } from "@/components/json-ld";
import {
  CONTENT_ITEMS,
  type ContentCategory,
  type ContentItem,
  getContentBySlug,
} from "@/data/content";
import { getCategoryPath } from "@/lib/content-paths";
import { buildPageMetadata } from "@/lib/seo";

import { COMPONENT_MAP } from "./component-map";
import { ContentPageLayout } from "./content-page-layout";

type SearchItems = Record<string, { title: string; description: string }>;

/** Chave em `nav` com o nome da listagem de cada categoria (2º nível do breadcrumb). */
const CATEGORY_NAV_KEY = {
  implementation: "implementations",
  guide: "tips",
  tool: "tools",
} as const satisfies Record<ContentCategory, string>;

/**
 * Props padrão para páginas dinâmicas do Next.js.
 */
export type DynamicPageProps = {
  params: Promise<{ slug: string }>;
};

/** Props do layout do segmento `[slug]` das páginas de conteúdo. */
export type ContentSlugLayoutProps = DynamicPageProps & {
  children: React.ReactNode;
};

/**
 * Responde 404 quando o slug não existe ou pertence a outra categoria
 * (ex.: `/dicas/seo`, que é implementação).
 *
 * Precisa rodar no layout do segmento `[slug]`, não na página: a página fica
 * dentro do Suspense do `loading.tsx`, e quando o `notFound()` acontece ali o
 * status 200 já foi enviado (soft 404, até para o Googlebot). No layout, o
 * erro vem antes do primeiro byte e o status sai 404.
 */
export async function ensureContentInCategory(
  params: Promise<{ slug: string }>,
  category: ContentItem["category"],
): Promise<void> {
  const { slug } = await params;
  const content = getContentBySlug(slug);

  if (!content || content.category !== category) {
    notFound();
  }
}

/**
 * Gera parâmetros estáticos para páginas de uma categoria específica.
 *
 * @param category - Categoria do conteúdo ("guide", "implementation" ou "tool")
 * @returns Array de objetos com slugs para geração estática
 *
 * @example
 * ```ts
 * export async function generateStaticParams() {
 *   return generateStaticParamsForCategory("guide");
 * }
 * ```
 */
export function generateStaticParamsForCategory(
  category: ContentItem["category"],
) {
  return CONTENT_ITEMS.filter((item) => item.category === category).map(
    (item) => ({
      slug: item.slug,
    }),
  );
}

/**
 * Gera metadata completa para uma página dinâmica baseada no slug.
 * Inclui título, descrição, Open Graph e canonical URL.
 *
 * @param params - Parâmetros da rota contendo o slug
 * @returns Metadata do Next.js
 */
export async function generateMetadataForSlug(
  params: Promise<{ slug: string }>,
): Promise<Metadata> {
  const { slug } = await params;
  const content = getContentBySlug(slug);

  if (!content) return { title: "Not Found" };

  const messages = await getMessages();
  const searchItems = (messages.search as { items: SearchItems }).items;
  const title = searchItems[slug]?.title ?? content.title;
  const description = searchItems[slug]?.description ?? content.description;
  const prefix = getCategoryPath(content.category);
  const locale = await getLocale();

  return buildPageMetadata({
    title,
    description,
    path: `/${prefix}/${content.slug}`,
    locale,
    type: "article",
  });
}

/**
 * Renderiza um componente dinâmico baseado no slug e categoria.
 *
 * @param params - Parâmetros da rota contendo o slug
 * @param category - Categoria esperada do conteúdo
 * @returns Componente React renderizado ou notFound()
 *
 * @example
 * ```tsx
 * export default async function DicaPage({ params }: DynamicPageProps) {
 *   return renderDynamicContent(params, "guide");
 * }
 * ```
 */
export async function renderDynamicContent(
  params: Promise<{ slug: string }>,
  category: ContentItem["category"],
) {
  const { slug } = await params;
  const content = getContentBySlug(slug);

  if (!content || content.category !== category) {
    notFound();
  }

  const Component = COMPONENT_MAP[content.component];

  if (!Component) {
    notFound();
  }

  const [tNav, messages] = await Promise.all([
    getTranslations("nav"),
    getMessages(),
  ]);
  const searchItems = (messages.search as { items: SearchItems }).items;
  const categoryPath = `/${getCategoryPath(content.category)}`;
  const breadcrumb = [
    { name: tNav("home"), path: "/" },
    { name: tNav(CATEGORY_NAV_KEY[content.category]), path: categoryPath },
    {
      name: searchItems[slug]?.title ?? content.title,
      path: `${categoryPath}/${content.slug}`,
    },
  ];

  return (
    <ContentPageLayout content={content}>
      <BreadcrumbJsonLd trail={breadcrumb} />
      <Component />
    </ContentPageLayout>
  );
}
