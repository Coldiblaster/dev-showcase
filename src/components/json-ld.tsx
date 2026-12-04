import { getTranslations } from "next-intl/server";

import { PERSONAL } from "@/lib/constants";
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  type Locale,
} from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/paths";
import { SITE_AUTHOR, SITE_NAME, SITE_URL, toAbsoluteUrl } from "@/lib/seo";

export type BreadcrumbCrumb = { name: string; path: string };

type BreadcrumbSchema = {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: Array<{
    "@type": "ListItem";
    position: number;
    name: string;
    item: string;
  }>;
};

/**
 * Serializa para `<script type="application/ld+json">` escapando `<`: sem isso,
 * um `</script>` dentro de qualquer string fecharia a tag antes da hora.
 */
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * BreadcrumbList do schema.org com o caminho até a página atual.
 *
 * `path` é o caminho sem idioma; aqui ganha o prefixo de `locale` (`/en/...`)
 * e vira URL absoluta, que é o que o Google exige em `item`. "/" fica sem
 * barra final, igual ao canonical.
 */
export function buildBreadcrumbSchema(
  trail: BreadcrumbCrumb[],
  locale: string = DEFAULT_LOCALE,
): BreadcrumbSchema {
  const pageLocale: Locale = isSupportedLocale(locale)
    ? locale
    : DEFAULT_LOCALE;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: toAbsoluteUrl(localizePath(crumb.path, pageLocale)),
    })),
  };
}

/** Breadcrumb estruturado da página atual: cada página de conteúdo emite o seu. */
export function BreadcrumbJsonLd({
  trail,
  locale,
}: {
  trail: BreadcrumbCrumb[];
  locale: string;
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(buildBreadcrumbSchema(trail, locale)),
      }}
    />
  );
}

/** O que a página de conteúdo informa para virar `TechArticle`. */
export type ArticleInput = {
  title: string;
  description: string;
  /** Caminho da página sem idioma (ex.: `/dicas/ai-tips`). */
  path: string;
  /** Caminho da imagem de compartilhamento (ex.: `/og/en/ai-tips`). */
  image: string;
  locale: string;
  /** YYYY-MM-DD */
  publishedAt: string;
  /** YYYY-MM-DD */
  updatedAt: string;
};

/**
 * `TechArticle` do schema.org para guias e implementações: dá ao Google as
 * datas de publicação e atualização e o autor da página.
 *
 * O autor vai inline, e não por `@id` apontando para o `Person` do layout: o
 * Google não garante ligar referências entre blocos JSON-LD diferentes.
 */
export function buildArticleSchema(article: ArticleInput) {
  const locale: Locale = isSupportedLocale(article.locale)
    ? article.locale
    : DEFAULT_LOCALE;
  const url: string = toAbsoluteUrl(localizePath(article.path, locale));
  const author = { "@type": "Person", name: SITE_AUTHOR, url: SITE_URL };

  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}${article.image}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    inLanguage: article.locale,
    author,
    publisher: author,
  };
}

/** JSON-LD de artigo da página de conteúdo atual. */
export function ArticleJsonLd(article: ArticleInput) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(buildArticleSchema(article)),
      }}
    />
  );
}

/**
 * JSON-LD global do site (Person, WebSite e ProfilePage ligados por `@id`),
 * renderizado no layout raiz. O breadcrumb é por página: ver `BreadcrumbJsonLd`.
 */
export async function JsonLd() {
  const tHero = await getTranslations("hero");

  const personSchema = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: SITE_AUTHOR,
    url: SITE_URL,
    jobTitle: PERSONAL.role,
    worksFor: { "@type": "Organization", name: "BRQ Digital Solutions" },
    description: tHero("meta.personDescription"),
    sameAs: [PERSONAL.github, PERSONAL.linkedin],
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "React Native",
      "Tailwind CSS",
      "Node.js",
      "GraphQL",
      "RESTful APIs",
      "Design Systems",
      "Clean Architecture",
      "TDD",
      "Framer Motion",
      "React Query",
      "Zustand",
      "Expo",
      "Docker",
      "CI/CD",
      "NestJS",
      "Playwright",
      "Core Web Vitals",
      "Headless CMS",
    ],
    knowsLanguage: [
      { "@type": "Language", name: "Portuguese", alternateName: "pt-BR" },
      { "@type": "Language", name: "English", alternateName: "en" },
    ],
    image: `${SITE_URL}${PERSONAL.avatar}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Presidente Prudente",
      addressRegion: "SP",
      addressCountry: "BR",
    },
  };

  const websiteSchema = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    description: tHero("meta.websiteDescription"),
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    inLanguage: ["pt-BR", "en", "es", "de"],
  };

  const profilePageSchema = {
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/#profilepage`,
    url: SITE_URL,
    name: `${PERSONAL.name} — ${PERSONAL.role}`,
    description: tHero("meta.profileDescription"),
    mainEntity: { "@id": `${SITE_URL}/#person` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [personSchema, websiteSchema, profilePageSchema],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
