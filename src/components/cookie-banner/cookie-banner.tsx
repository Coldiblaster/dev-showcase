"use client";

import { Cookie } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { type ConsentStatus, setConsent } from "@/lib/cookie-consent";
import { Link } from "@/lib/i18n/navigation";

/**
 * Banner de consentimento de cookies, exibido até o visitante aceitar ou
 * recusar; a escolha persiste em cookie.
 *
 * O servidor lê esse cookie e passa `initialConsent`, então o banner já vem no
 * HTML para quem ainda não escolheu. Esperar a hidratação para decidir fazia
 * ele surgir segundos depois, e como é o maior texto da tela no mobile, era ele
 * que definia o LCP da primeira visita.
 */
export function CookieBanner({
  initialConsent,
}: {
  initialConsent: ConsentStatus;
}) {
  const t = useTranslations("cookieBanner");
  const [consent, setConsentState] = useState<ConsentStatus>(initialConsent);

  const handleAccept = useCallback(() => {
    setConsent("accepted");
    setConsentState("accepted");
  }, []);

  const handleReject = useCallback(() => {
    setConsent("rejected");
    setConsentState("rejected");
  }, []);

  if (consent !== null) return null;

  return (
    <aside
      role="region"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-desc"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 p-4 shadow-lg backdrop-blur-sm md:bottom-4 md:left-4 md:right-auto md:max-w-md md:rounded-xl md:border"
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10"
            aria-hidden
          >
            <Cookie className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2
              id="cookie-banner-title"
              className="text-sm font-semibold text-foreground"
            >
              {t("title")}
            </h2>
            <p
              id="cookie-banner-desc"
              className="mt-1 text-xs leading-relaxed text-muted-foreground"
            >
              {t("description")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={handleAccept} aria-label={t("accept")}>
            {t("accept")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReject}
            aria-label={t("reject")}
          >
            {t("reject")}
          </Button>
          <Link
            href="/privacidade"
            className="rounded text-xs text-muted-foreground underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label={t("learnMoreAriaLabel")}
          >
            {t("learnMore")}
          </Link>
        </div>
      </div>
    </aside>
  );
}
