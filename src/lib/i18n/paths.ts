import { DEFAULT_LOCALE, type Locale, SUPPORTED_LOCALES } from "./config";

/**
 * Caminho de uma página no idioma pedido, seguindo o `localePrefix: "as-needed"`
 * do roteamento: pt-BR sem prefixo, os outros com (`/en/dicas`).
 *
 * Existe à parte do `getPathname` do next-intl porque também roda fora do
 * React (sitemap, metadata, JSON-LD).
 */
export function localizePath(path: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Mapa `hreflang` → caminho da mesma página em cada idioma, mais `x-default`
 * (a versão sem prefixo, para quem não tem idioma suportado).
 */
export function getLanguageAlternates(path: string): Record<string, string> {
  const alternates: Record<string, string> = Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [locale, localizePath(path, locale)]),
  );
  return { ...alternates, "x-default": localizePath(path, DEFAULT_LOCALE) };
}
