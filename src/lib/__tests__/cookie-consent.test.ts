import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COOKIE_CONSENT_NAME,
  hasAnalyticsConsent,
  setConsent,
  subscribeToConsent,
} from "../cookie-consent";

function clearConsentCookie(): void {
  document.cookie = `${COOKIE_CONSENT_NAME}=; Path=/; Max-Age=0`;
}

describe("consentimento de analytics", () => {
  afterEach(clearConsentCookie);

  it("sem escolha registrada, analytics fica desligado", () => {
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("recusar mantém analytics desligado", () => {
    setConsent("rejected");

    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("avisa quem assina quando o usuário aceita, já com o cookie gravado", () => {
    const seenOnChange: boolean[] = [];
    const unsubscribe = subscribeToConsent(() =>
      seenOnChange.push(hasAnalyticsConsent()),
    );

    setConsent("accepted");
    unsubscribe();

    expect(seenOnChange).toEqual([true]);
  });

  it("para de avisar depois de cancelar a assinatura", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToConsent(onChange);
    unsubscribe();

    setConsent("accepted");

    expect(onChange).not.toHaveBeenCalled();
  });
});
