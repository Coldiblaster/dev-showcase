import { describe, expect, it } from "vitest";

import { getLanguageAlternates, localizePath } from "../paths";

describe("localizePath", () => {
  it("deixa pt-BR, o idioma padrão, sem prefixo", () => {
    expect(localizePath("/dicas/ai-tips", "pt-BR")).toBe("/dicas/ai-tips");
    expect(localizePath("/", "pt-BR")).toBe("/");
  });

  it("prefixa os outros idiomas", () => {
    expect(localizePath("/dicas/ai-tips", "en")).toBe("/en/dicas/ai-tips");
    expect(localizePath("/novidades", "de")).toBe("/de/novidades");
  });

  it("a home de outro idioma é só o prefixo, sem barra final", () => {
    expect(localizePath("/", "es")).toBe("/es");
  });
});

describe("getLanguageAlternates", () => {
  it("aponta a mesma página em cada idioma e o x-default para pt-BR", () => {
    expect(getLanguageAlternates("/dicas")).toEqual({
      "pt-BR": "/dicas",
      en: "/en/dicas",
      es: "/es/dicas",
      de: "/de/dicas",
      "x-default": "/dicas",
    });
  });
});
