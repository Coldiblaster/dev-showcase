import { afterEach, describe, expect, it, vi } from "vitest";

import { getLocaleCookie, setLocaleCookie } from "../cookie";

const COOKIE_NAME = "test_locale";

/** Captura a string que o código manda ao navegador ao gravar o cookie. */
function captureWrittenCookie(protocol: "http:" | "https:"): string {
  vi.stubGlobal("location", { protocol });
  const setter = vi.spyOn(document, "cookie", "set");

  setLocaleCookie(COOKIE_NAME, "pt-BR");

  return String(setter.mock.calls.at(-1)?.[0]);
}

describe("setLocaleCookie", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0`;
  });

  it("grava o locale e o lê de volta", () => {
    setLocaleCookie(COOKIE_NAME, "pt-BR");

    expect(getLocaleCookie(COOKIE_NAME)).toBe("pt-BR");
  });

  it("marca o cookie como Secure em HTTPS", () => {
    expect(captureWrittenCookie("https:")).toMatch(/; Secure$/);
  });

  it("não marca Secure em HTTP, senão o navegador descarta o cookie no localhost", () => {
    expect(captureWrittenCookie("http:")).not.toContain("Secure");
  });
});
