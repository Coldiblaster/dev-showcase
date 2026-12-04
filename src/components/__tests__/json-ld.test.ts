import { describe, expect, it } from "vitest";

import {
  type ArticleInput,
  buildArticleSchema,
  buildBreadcrumbSchema,
} from "@/components/json-ld";
import { SITE_URL } from "@/lib/seo";

describe("buildBreadcrumbSchema", () => {
  const trail = [
    { name: "Home", path: "/" },
    { name: "Dicas & Guias", path: "/dicas" },
    { name: "SEO", path: "/dicas/seo" },
  ];

  it("numera os itens a partir de 1, na ordem do caminho", () => {
    const schema = buildBreadcrumbSchema(trail);

    expect(schema.itemListElement.map((item) => item.position)).toEqual([
      1, 2, 3,
    ]);
    expect(schema.itemListElement.map((item) => item.name)).toEqual([
      "Home",
      "Dicas & Guias",
      "SEO",
    ]);
  });

  it("usa URLs absolutas, que é o que o Google exige no item", () => {
    const schema = buildBreadcrumbSchema(trail);

    expect(schema.itemListElement.map((item) => item.item)).toEqual([
      SITE_URL,
      `${SITE_URL}/dicas`,
      `${SITE_URL}/dicas/seo`,
    ]);
  });

  it("declara o tipo e o contexto do schema.org para ser publicado sozinho", () => {
    const schema = buildBreadcrumbSchema(trail);

    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("BreadcrumbList");
  });
});

describe("buildArticleSchema", () => {
  const article: ArticleInput = {
    title: "Dicas de IA para Desenvolvedores",
    description: "Prompts e ferramentas de IA",
    path: "/dicas/ai-tips",
    image: "/og/ai-tips",
    locale: "pt-BR",
    publishedAt: "2026-02-16",
    updatedAt: "2026-12-04",
  };

  it("leva as datas de publicação e de atualização da página", () => {
    const schema = buildArticleSchema(article);

    expect(schema).toMatchObject({
      "@type": "TechArticle",
      headline: article.title,
      datePublished: "2026-02-16",
      dateModified: "2026-12-04",
      inLanguage: "pt-BR",
    });
  });

  it("usa URL e imagem absolutas", () => {
    const schema = buildArticleSchema(article);

    expect(schema.url).toBe(`${SITE_URL}/dicas/ai-tips`);
    expect(schema.mainEntityOfPage).toBe(schema.url);
    expect(schema.image).toBe(`${SITE_URL}/og/ai-tips`);
  });

  it("traz o autor inline, sem depender de @id de outro bloco", () => {
    const schema = buildArticleSchema(article);

    expect(schema.author).toEqual({
      "@type": "Person",
      name: expect.any(String),
      url: SITE_URL,
    });
  });
});

describe("JSON-LD em outro idioma", () => {
  it("prefixa o idioma nas URLs do breadcrumb", () => {
    const schema = buildBreadcrumbSchema(
      [
        { name: "Home", path: "/" },
        { name: "Tips & Guides", path: "/dicas" },
      ],
      "en",
    );

    expect(schema.itemListElement.map((item) => item.item)).toEqual([
      `${SITE_URL}/en`,
      `${SITE_URL}/en/dicas`,
    ]);
  });

  it("usa a URL do artigo no idioma dele", () => {
    const schema = buildArticleSchema({
      title: "AI Tips",
      description: "Prompts and tools",
      path: "/dicas/ai-tips",
      image: "/og/en/ai-tips",
      locale: "en",
      publishedAt: "2026-02-16",
      updatedAt: "2026-12-04",
    });

    expect(schema.url).toBe(`${SITE_URL}/en/dicas/ai-tips`);
    expect(schema.inLanguage).toBe("en");
  });
});
