import type { Formats } from "next-intl";

import {
  COOKIE_NAME,
  DEFAULT_LOCALE,
  isSupportedLocale,
  type Locale,
  SUPPORTED_LOCALES,
} from "./config";

export {
  COOKIE_NAME,
  DEFAULT_LOCALE,
  isSupportedLocale,
  SUPPORTED_LOCALES,
  type Locale,
};

/**
 * Formatos globais para next-intl.
 * Define formatos reutilizáveis para datas, números e listas.
 */
export const formats = {
  dateTime: {
    short: {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
    long: {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
    },
    time: {
      hour: "numeric",
      minute: "numeric",
    },
  },
  number: {
    precise: {
      maximumFractionDigits: 5,
    },
    currency: {
      style: "currency",
      currency: "BRL",
    },
  },
  list: {
    enumeration: {
      style: "long",
      type: "conjunction",
    },
  },
} satisfies Formats;
