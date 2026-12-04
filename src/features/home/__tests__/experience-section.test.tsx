import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import messages from "../../../../messages/pt-BR/experience.json";
import { ExperienceSection } from "../experience-section";

const RECENT_COUNT = 4;

function renderSection(): string {
  return renderToString(
    <NextIntlClientProvider locale="pt-BR" messages={{ experience: messages }}>
      <ExperienceSection />
    </NextIntlClientProvider>,
  );
}

describe("ExperienceSection", () => {
  it("mostra as experiências recentes em card completo", () => {
    const html: string = renderSection();
    const roleHeadings: number = html.match(/<h3/g)?.length ?? 0;

    expect(roleHeadings).toBe(RECENT_COUNT);
    for (const item of messages.items.slice(0, RECENT_COUNT)) {
      expect(html).toContain(item.description);
    }
  });

  it("mantém as anteriores no HTML, recolhidas, só as que têm detalhe", () => {
    const html: string = renderSection();
    const earlier = messages.items.slice(RECENT_COUNT);
    const withDetails = earlier.filter(
      (item) => item.description || item.techs.length > 0,
    );

    for (const item of earlier) {
      expect(html).toContain(item.company);
      expect(html).toContain(item.period);
    }
    expect(html.match(/<details/g)?.length ?? 0).toBe(withDetails.length);
    expect(html).not.toMatch(/<details[^>]*\sopen/);
  });
});
