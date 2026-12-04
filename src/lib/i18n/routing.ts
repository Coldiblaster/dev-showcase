import { defineRouting } from "next-intl/routing";

import {
  COOKIE_NAME,
  DEFAULT_LOCALE,
  type Locale,
  SUPPORTED_LOCALES,
} from "./config";

/** Um ano: a escolha de idioma vale entre visitas. */
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Roteamento por idioma (next-intl).
 *
 * - `as-needed`: pt-BR, o padrão, fica na raiz (`/dicas`), sem prefixo, e as
 *   URLs que o Google já indexou não mudam. Os outros idiomas ganham prefixo
 *   (`/en/dicas`), e `/pt-BR/dicas` redireciona para `/dicas`.
 * - O cookie mantém o nome antigo (`devshowcase_locale`): quem já escolheu um
 *   idioma continua nele. Sem cookie, vale o `Accept-Language`; o Googlebot
 *   não manda nenhum dos dois e recebe pt-BR na raiz.
 * - `alternateLinks: false`: o hreflang sai no `<head>` pelo metadata, com o
 *   domínio canônico, em vez do header `Link` montado com o host do request.
 */
export const routing = defineRouting({
  locales: SUPPORTED_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "as-needed",
  localeCookie: {
    name: COOKIE_NAME,
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  },
  alternateLinks: false,
});

export type { Locale };
