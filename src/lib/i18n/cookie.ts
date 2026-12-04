export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Grava o locale escolhido no cookie que o servidor lê para escolher as
 * mensagens. Só roda no navegador (`document.cookie`).
 */
export function setLocaleCookie(name: string, locale: string): void {
  // Em HTTPS o cookie só trafega cifrado; em http://localhost, `Secure`
  // faria o navegador descartar o cookie.
  const secure: string = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(locale)}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

/** Lê o cookie de locale no navegador; `null` se não existe ou fora do browser. */
export function getLocaleCookie(name: string): string | null {
  try {
    const match = document.cookie
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${name}=`));
    if (!match) return null;
    return decodeURIComponent(match.split("=")[1] || "");
  } catch {
    return null;
  }
}
