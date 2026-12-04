import { describe, expect, it } from "vitest";

import {
  hasTranslatableText,
  protectPlaceholders,
  restorePlaceholders,
} from "../translate";

const TERMS: string[] = ["React", "React Native", "Next.js", "CI&T"];

type Mangle = (text: string) => string;

/** Formas reais de mutilação de token vistas na saída do DeepL/Google. */
const MANGLES: Record<string, Mangle> = {
  "sem underscores": (text: string): string => text.replace(/_/g, ""),
  "caixa baixa": (text: string): string => text.replace(/_/g, "").toLowerCase(),
  "espaço antes do número": (text: string): string =>
    text.replace(/_/g, "").replace(/([A-Za-z])(\d)/g, "$1 $2"),
};

describe("protectPlaceholders / restorePlaceholders", () => {
  it("devolve o texto original quando o tradutor não mexe nos tokens", () => {
    const { text, map } = protectPlaceholders(
      "Usei Next.js e React na CI&T",
      TERMS,
    );

    expect(restorePlaceholders(text, map)).toBe("Usei Next.js e React na CI&T");
  });

  it.each(Object.entries(MANGLES))(
    "restaura os termos quando o token volta mutilado (%s)",
    (_label: string, mangle: Mangle) => {
      const { text, map } = protectPlaceholders("Usei Next.js e React", TERMS);
      const restored: string = restorePlaceholders(mangle(text), map);

      expect(restored).toContain("Next.js");
      expect(restored).toContain("React");
      expect(restored).not.toMatch(/term/i);
    },
  );

  it("protege o termo composto inteiro em vez do prefixo mais curto", () => {
    const { text, map } = protectPlaceholders("App em React Native", TERMS);

    expect(text).not.toContain("Native");
    expect(restorePlaceholders(text, map)).toBe("App em React Native");
  });

  it("trata caracteres especiais do termo de forma literal", () => {
    const { text } = protectPlaceholders("Nextxjs e CI&T", TERMS);

    expect(text).toContain("Nextxjs");
    expect(text).not.toContain("CI&T");
  });

  it("não protege o termo quando ele é só parte de outra palavra", () => {
    const { text } = protectPlaceholders("Reactivo", TERMS);

    expect(text).toBe("Reactivo");
  });

  it("preserva placeholders ICU mesmo com token mutilado", () => {
    const { text, map } = protectPlaceholders("Olá {name}", []);

    expect(text).not.toContain("{name}");
    expect(restorePlaceholders(MANGLES["caixa baixa"](text), map)).toBe(
      "olá {name}",
    );
  });
});

describe("hasTranslatableText", () => {
  it("é falso quando só sobram termos protegidos e pontuação", () => {
    const { text } = protectPlaceholders("Next.js / React", TERMS);

    expect(hasTranslatableText(text)).toBe(false);
  });

  it("é verdadeiro quando sobra alguma palavra para traduzir", () => {
    const { text } = protectPlaceholders("Projetos com Next.js", TERMS);

    expect(hasTranslatableText(text)).toBe(true);
  });
});
