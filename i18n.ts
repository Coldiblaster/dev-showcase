import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { loadMessages } from "@/lib/i18n/load-messages";
import { formats } from "@/lib/i18n/request";
import { routing } from "@/lib/i18n/routing";

/**
 * O idioma vem do segmento `[locale]` da URL, resolvido pelo `src/proxy.ts`.
 * Fora dele (API, `/og`, feed), cai no padrão.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale),
    formats,
  };
});
