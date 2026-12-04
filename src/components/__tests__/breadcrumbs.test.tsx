import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import nav from "../../../messages/pt-BR/nav.json";
import { BackLink } from "../back-link";
import { BreadcrumbProvider } from "../breadcrumb-context";
import { Breadcrumbs } from "../breadcrumbs";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Dicas & Guias", path: "/dicas" },
  { name: "Dicas de IA", path: "/dicas/ai-tips" },
];

function renderTrail(): string {
  return renderToString(
    <NextIntlClientProvider locale="pt-BR" messages={{ nav }}>
      <Breadcrumbs trail={TRAIL} />
    </NextIntlClientProvider>,
  );
}

describe("Breadcrumbs", () => {
  it("é uma navegação nomeada", () => {
    expect(renderTrail()).toContain(`aria-label="${nav.breadcrumb}"`);
  });

  it("liga cada nível acima da página atual", () => {
    const html: string = renderTrail();

    expect(html).toContain('href="/"');
    expect(html).toContain('href="/dicas"');
  });

  it("marca a página atual sem link para ela mesma", () => {
    const html: string = renderTrail();

    expect(html).toMatch(/aria-current="page"[^>]*>Dicas de IA</);
    expect(html).not.toContain('href="/dicas/ai-tips"');
  });
});

function renderBackLink(withTrail: boolean): string {
  const link = <BackLink href="/dicas" label="Voltar" />;
  return renderToString(
    <NextIntlClientProvider locale="pt-BR" messages={{ nav }}>
      {withTrail ? (
        <BreadcrumbProvider trail={TRAIL}>{link}</BreadcrumbProvider>
      ) : (
        link
      )}
    </NextIntlClientProvider>,
  );
}

describe("BackLink", () => {
  it("vira a trilha dentro de uma página de conteúdo", () => {
    const html: string = renderBackLink(true);

    expect(html).toContain(`aria-label="${nav.breadcrumb}"`);
    expect(html).not.toContain(">Voltar<");
  });

  it("fora de página de conteúdo continua sendo o link de voltar", () => {
    const html: string = renderBackLink(false);

    expect(html).toContain('href="/dicas"');
    expect(html).toContain("Voltar");
    expect(html).not.toContain(nav.breadcrumb);
  });
});
