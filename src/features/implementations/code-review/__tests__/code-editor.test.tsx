import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import codeReviewPage from "../../../../../messages/pt-BR/codeReviewPage.json";
import { CodeEditor } from "../code-editor";

function renderTrigger(language: string): string {
  const html: string = renderToString(
    <NextIntlClientProvider locale="pt-BR" messages={{ codeReviewPage }}>
      <CodeEditor
        code=""
        language={language}
        loading={false}
        error=""
        onCodeChange={() => undefined}
        onLanguageChange={() => undefined}
        onReview={() => undefined}
        onClear={() => undefined}
      />
    </NextIntlClientProvider>,
  );
  const trigger: RegExpMatchArray | null = html.match(
    /<button[^>]*role="combobox"[^>]*>([\s\S]*?)<\/button>/,
  );
  if (!trigger) throw new Error("seletor de linguagem não renderizado");
  return trigger[1];
}

describe("CodeEditor", () => {
  it("mostra a linguagem escolhida já no HTML do servidor", () => {
    expect(renderTrigger("typescript")).toContain("TypeScript");
  });

  it("mostra a detecção automática quando nenhuma linguagem foi escolhida", () => {
    expect(renderTrigger("auto")).toContain(codeReviewPage.editor.autoDetect);
  });
});
