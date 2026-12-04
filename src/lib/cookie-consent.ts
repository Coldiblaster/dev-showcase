/**
 * Cookie de consentimento para analytics (LGPD/GDPR).
 * Valores: "accepted" = analytics ativados, "rejected" = apenas essenciais.
 * Ausência do cookie = banner deve ser exibido (não rastrear até escolha).
 */

export const COOKIE_CONSENT_NAME = "devshowcase_cookie_consent";
export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

export type ConsentStatus = "accepted" | "rejected" | null;

/** Evento disparado na janela quando o usuário muda o consentimento. */
const CONSENT_CHANGE_EVENT = "devshowcase:consent-change";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith(`${name}=`));
    if (!match) return null;
    return decodeURIComponent(match.split("=")[1] ?? "");
  } catch {
    return null;
  }
}

function setCookie(name: string, value: string, maxAge: number): void {
  if (typeof document === "undefined") return;
  const secure =
    typeof location !== "undefined" && location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

/**
 * Interpreta o valor bruto do cookie de consentimento. Qualquer coisa fora de
 * "accepted" ou "rejected" conta como sem escolha, e o banner volta a aparecer.
 * Serve ao servidor (via `cookies()`) e ao cliente (via `document.cookie`).
 */
export function parseConsent(raw: string | null | undefined): ConsentStatus {
  if (raw === "accepted" || raw === "rejected") return raw;
  return null;
}

/**
 * Retorna o status atual de consentimento (apenas no client).
 */
export function getConsent(): ConsentStatus {
  return parseConsent(getCookie(COOKIE_CONSENT_NAME));
}

/**
 * Define o consentimento, persiste no cookie e avisa quem assina
 * `subscribeToConsent`.
 */
export function setConsent(status: "accepted" | "rejected"): void {
  setCookie(COOKIE_CONSENT_NAME, status, COOKIE_CONSENT_MAX_AGE);
  window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
}

/**
 * Chama `onChange` sempre que o consentimento muda nesta aba. Retorna a
 * função que cancela a assinatura, no formato de `useSyncExternalStore`.
 */
export function subscribeToConsent(onChange: () => void): () => void {
  window.addEventListener(CONSENT_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange);
}

/**
 * Indica se analytics (Vercel + tracking próprio) podem ser executados.
 */
export function hasAnalyticsConsent(): boolean {
  return getConsent() === "accepted";
}
