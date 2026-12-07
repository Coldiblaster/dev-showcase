import { beforeEach, describe, expect, it, vi } from "vitest";

import feedMessages from "../../../../messages/pt-BR/feed.json";

const visitor = vi.hoisted(() => ({
  cookie: "en",
  acceptLanguage: "de-DE,de;q=0.9",
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "devshowcase_locale" ? { value: visitor.cookie } : undefined,
  }),
  headers: async () =>
    new Headers({ "accept-language": visitor.acceptLanguage }),
}));

import { GET } from "../route";

async function readFeed(): Promise<{ body: string; response: Response }> {
  const response: Response = await GET();
  return { body: await response.text(), response };
}

beforeEach(() => {
  visitor.cookie = "en";
  visitor.acceptLanguage = "de-DE,de;q=0.9";
});

describe("GET /feed.xml", () => {
  it("sai em pt-BR, a língua em que o changelog é escrito", async () => {
    const { body } = await readFeed();

    expect(body).toContain("<language>pt-BR</language>");
    expect(body).toContain(feedMessages.channelTitle);
  });

  it("ignora o idioma do visitante, porque a resposta fica em cache na CDN", async () => {
    const withEnglishVisitor: string = (await readFeed()).body;

    visitor.cookie = "es";
    visitor.acceptLanguage = "es-ES";
    const withSpanishVisitor: string = (await readFeed()).body;

    const withoutBuildDate = (xml: string): string =>
      xml.replace(/<lastBuildDate>.*<\/lastBuildDate>/, "");
    expect(withoutBuildDate(withSpanishVisitor)).toBe(
      withoutBuildDate(withEnglishVisitor),
    );
  });

  it("é RSS cacheável publicamente", async () => {
    const { response } = await readFeed();

    expect(response.headers.get("content-type")).toContain(
      "application/rss+xml",
    );
    expect(response.headers.get("cache-control")).toContain("s-maxage");
  });
});
