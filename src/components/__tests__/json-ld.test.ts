import { describe, expect, it } from "vitest";

import { buildBreadcrumbSchema } from "@/components/json-ld";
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
