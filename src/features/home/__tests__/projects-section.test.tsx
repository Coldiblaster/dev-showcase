import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import messages from "../../../../messages/pt-BR/projects.json";
import { ProjectsSection } from "../projects-section";

function renderSection(): string {
  return renderToString(
    <NextIntlClientProvider locale="pt-BR" messages={{ projects: messages }}>
      <ProjectsSection />
    </NextIntlClientProvider>,
  );
}

describe("ProjectsSection", () => {
  it("abre com 6 projetos e um botão para ver todos", () => {
    const html: string = renderSection();
    const cardCount: number = html.match(/<h3/g)?.length ?? 0;

    expect(cardCount).toBe(6);
    expect(html).toContain(`Ver todos os ${messages.items.length} projetos`);
    expect(html).toContain('aria-expanded="false"');
  });

  it("deixa os projetos de fora da primeira leva fora do HTML inicial", () => {
    const html: string = renderSection();
    const [firstHidden] = messages.items.slice(6);

    expect(html).toContain(messages.items[0].title);
    expect(html).not.toContain(firstHidden.title);
  });
});
