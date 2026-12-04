import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import proxy, { config } from "@/proxy";

const ORIGIN = "http://localhost:3000";

function request(path: string, headers: Record<string, string> = {}) {
  return proxy(new NextRequest(`${ORIGIN}${path}`, { headers }));
}

/** Destino de um redirect, só o caminho. */
function redirectedTo(response: Response): string | null {
  const location = response.headers.get("location");
  return location ? new URL(location, ORIGIN).pathname : null;
}

/** Rota interna que o Next vai renderizar depois de um rewrite. */
function rewrittenTo(response: Response): string | null {
  const rewrite = response.headers.get("x-middleware-rewrite");
  return rewrite ? new URL(rewrite).pathname : null;
}

describe("proxy de idioma", () => {
  it("sem cookie nem idioma do navegador, serve pt-BR na raiz", async () => {
    const response = await request("/dicas");

    expect(redirectedTo(response)).toBeNull();
    expect(rewrittenTo(response)).toBe("/pt-BR/dicas");
  });

  it("serve inglês em /en, sem redirecionar", async () => {
    const response = await request("/en/dicas");

    expect(redirectedTo(response)).toBeNull();
  });

  it("leva /pt-BR/... para a URL sem prefixo", async () => {
    const response = await request("/pt-BR/dicas");

    expect(redirectedTo(response)).toBe("/dicas");
  });

  it("quem escolheu inglês (cookie) vai para /en", async () => {
    const response = await request("/dicas", {
      cookie: "devshowcase_locale=en",
    });

    expect(redirectedTo(response)).toBe("/en/dicas");
  });

  it("sem cookie, segue o idioma do navegador", async () => {
    const response = await request("/", {
      "accept-language": "de-DE,de;q=0.9",
    });

    expect(redirectedTo(response)).toBe("/de");
  });

  it("ignora cookie com idioma que o site não tem", async () => {
    const response = await request("/dicas", {
      cookie: "devshowcase_locale=fr",
    });

    expect(redirectedTo(response)).toBeNull();
    expect(rewrittenTo(response)).toBe("/pt-BR/dicas");
  });
});

describe("matcher do proxy", () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`);

  it.each(["/", "/dicas", "/en/dicas/ai-tips", "/pt-BR/novidades"])(
    "passa as páginas pelo roteamento por idioma (%s)",
    (path: string) => {
      expect(matcher.test(path)).toBe(true);
    },
  );

  it.each([
    "/api/online",
    "/og/en/ai-tips",
    "/feed",
    "/icon",
    "/apple-icon",
    "/opengraph-image",
    "/twitter-image",
    "/sitemap.xml",
    "/_next/static/chunk.js",
  ])("deixa de fora rotas que não têm idioma (%s)", (path: string) => {
    expect(matcher.test(path)).toBe(false);
  });
});
