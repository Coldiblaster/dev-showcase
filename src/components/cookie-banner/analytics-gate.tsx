"use client";

import { Analytics } from "@vercel/analytics/next";
import { useSyncExternalStore } from "react";

import { hasAnalyticsConsent, subscribeToConsent } from "@/lib/cookie-consent";

/** No servidor não há cookie do navegador: analytics nunca vem no HTML. */
function getServerSnapshot(): boolean {
  return false;
}

/**
 * Renderiza Vercel Analytics apenas quando o usuário aceitou cookies.
 * Evita carregar script de terceiros antes do consentimento (LGPD/GDPR).
 * Lê o cookie ao hidratar e de novo quando o banner avisa que a escolha mudou.
 */
export function AnalyticsGate() {
  const canLoad: boolean = useSyncExternalStore(
    subscribeToConsent,
    hasAnalyticsConsent,
    getServerSnapshot,
  );

  if (!canLoad) return null;
  return <Analytics />;
}
