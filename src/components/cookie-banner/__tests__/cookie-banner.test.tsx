import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { type ConsentStatus, parseConsent } from "@/lib/cookie-consent";

import messages from "../../../../messages/pt-BR/cookieBanner.json";
import { CookieBanner } from "../cookie-banner";

/** HTML que o servidor manda, antes de qualquer JavaScript rodar no browser. */
function serverHtml(initialConsent: ConsentStatus): string {
  return renderToString(
    <NextIntlClientProvider
      locale="pt-BR"
      messages={{ cookieBanner: messages }}
    >
      <CookieBanner initialConsent={initialConsent} />
    </NextIntlClientProvider>,
  );
}

describe("CookieBanner", () => {
  it("vem no HTML do servidor para quem ainda não escolheu", () => {
    const html: string = serverHtml(null);

    expect(html).toContain('id="cookie-banner-desc"');
    expect(html).toContain(messages.title);
  });

  it.each(["accepted", "rejected"] as const)(
    "não aparece para quem já escolheu (%s)",
    (consent: "accepted" | "rejected") => {
      expect(serverHtml(consent)).toBe("");
    },
  );
});

describe("parseConsent", () => {
  it.each([
    ["accepted", "accepted"],
    ["rejected", "rejected"],
  ] as const)("aceita %s", (raw: string, expected: ConsentStatus) => {
    expect(parseConsent(raw)).toBe(expected);
  });

  it.each([
    ["ausente", undefined],
    ["vazio", ""],
    ["valor desconhecido", "yes"],
    ["maiúsculas", "ACCEPTED"],
  ])(
    "trata cookie %s como sem escolha, e o banner volta a aparecer",
    (_label: string, raw: string | undefined) => {
      expect(parseConsent(raw)).toBeNull();
    },
  );
});
