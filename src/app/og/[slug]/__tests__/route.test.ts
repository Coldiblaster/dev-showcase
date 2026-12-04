import { describe, expect, it } from "vitest";

import { CONTENT_ITEMS } from "@/data/content";

import { generateStaticParams, GET } from "../route";

function requestFor(
  slug: string,
): [Request, { params: Promise<{ slug: string }> }] {
  return [
    new Request(`http://localhost/og/${slug}`),
    { params: Promise.resolve({ slug }) },
  ];
}

describe("/og/[slug]", () => {
  it("gera uma imagem para cada conteúdo publicado", () => {
    const slugs: string[] = generateStaticParams().map(({ slug }) => slug);

    expect(slugs).toEqual(CONTENT_ITEMS.map((item) => item.slug));
  });

  it("responde 404 para slug que não existe", async () => {
    const response: Response = await GET(...requestFor("nao-existe"));

    expect(response.status).toBe(404);
  });
});
