import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getMessages, getTranslations } from "next-intl/server";

import { ArticleJsonLd, BreadcrumbJsonLd } from "@/components/json-ld";
import {
  CONTENT_ITEMS,
  type ContentItem,
  getContentBySlug,
} from "@/data/content";
import {
  CATEGORY_NAV_KEY,
  getCategoryPath,
  getContentOgImagePath,
} from "@/lib/content-paths";
import { buildPageMetadata } from "@/lib/seo";

import { COMPONENT_MAP } from "./component-map";
import { ContentPageLayout } from "./content-page-layout";

type SearchItems = Record<string, { title: string; description: string }>;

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
    image: { url: getContentOgImagePath(content.slug, locale), alt: title },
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

  const [tNav, messages, locale] = await Promise.all([
    getTranslations("nav"),
    getMessages(),
    getLocale(),
  ]);
  const searchItems = (messages.search as { items: SearchItems }).items;
  const title: string = searchItems[slug]?.title ?? content.title;
  const description: string =
    searchItems[slug]?.description ?? content.description;
  const categoryPath = `/${getCategoryPath(content.category)}`;
  const path = `${categoryPath}/${content.slug}`;
  const breadcrumb = [
    { name: tNav("home"), path: "/" },
    { name: tNav(CATEGORY_NAV_KEY[content.category]), path: categoryPath },
    { name: title, path },
  ];

  return (
    <ContentPageLayout content={content} breadcrumb={breadcrumb}>
      <BreadcrumbJsonLd trail={breadcrumb} locale={locale} />
      {/* Ferramentas são apps interativos, não artigos: ficam sem TechArticle. */}
      {content.category !== "tool" && (
        <ArticleJsonLd
          title={title}
          description={description}
          path={path}
          image={getContentOgImagePath(content.slug, locale)}
          locale={locale}
          publishedAt={content.publishedAt}
          updatedAt={content.updatedAt}
        />
      )}
      <Component />
    </ContentPageLayout>
  );
}
