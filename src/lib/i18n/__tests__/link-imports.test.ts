import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");

/**
 * Arquivos que podem usar `next/link` ou os hooks de `next/navigation` direto,
 * e por quê. Fora daqui, link interno sem o wrapper de i18n perde o prefixo
 * do idioma e leva a pessoa de volta para pt-BR.
 */
const ALLOWED: Record<string, string> = {
  "app/not-found.tsx": "404 fora do roteamento por idioma",
  "components/view-tracker.tsx": "precisa do caminho real (remove o prefixo)",
  "components/performance-widget/use-lighthouse-metrics.ts":
    "mede a URL real, com prefixo",
  "features/performance/lighthouse-section.tsx": "mede a URL real, com prefixo",
  "features/implementations/seo-showcase/source-snippets.ts":
    "código de exemplo em string",
  "features/implementations/analytics-showcase/examples/index.ts":
    "código de exemplo em string",
};

const RAW_NAVIGATION =
  /from "next\/link"|import \{[^}]*\b(useRouter|usePathname)\b[^}]*\} from "next\/navigation"/;

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return name === "__tests__" ? [] : listSourceFiles(path);
    }
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe("links internos", () => {
  it("usam o Link e o router de @/lib/i18n/navigation", () => {
    const offenders: string[] = listSourceFiles(SRC)
      .map((file) => relative(SRC, file))
      .filter((file) => !(file in ALLOWED))
      .filter((file) =>
        RAW_NAVIGATION.test(readFileSync(join(SRC, file), "utf8")),
      );

    expect(offenders).toEqual([]);
  });
});
