import fs from "fs/promises";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const LOCALES: string[] = ["pt-BR", "en", "es", "de"];
const NAMESPACE_FILE = "sample.json";

type SampleMessages = {
  hello: string;
  nested: { a: string };
  stack: string;
  items: Array<{ company: string; role: string; techs: string[] }>;
};

const SOURCE: SampleMessages = {
  hello: "Olá",
  nested: { a: "Valor {name}" },
  stack: "Next.js",
  items: [{ company: "Acme Ltda", role: "Dev", techs: ["Zustand", "Leaflet"] }],
};

const EMPTY_TARGET: SampleMessages = {
  hello: "",
  nested: { a: "" },
  stack: "",
  items: [{ company: "", role: "", techs: ["", ""] }],
};

async function writeJson(file: string, data: unknown): Promise<void> {
  await fs.writeFile(file, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

describe("translate orchestrator (integration, mocked providers)", () => {
  let messagesDir: string;
  const translatedInputs: string[] = [];
  const originalMessagesDir: string | undefined = process.env.I18N_MESSAGES_DIR;

  beforeEach(async () => {
    messagesDir = await fs.mkdtemp(path.join(os.tmpdir(), "translate-test-"));
    for (const locale of LOCALES) {
      await fs.mkdir(path.join(messagesDir, locale), { recursive: true });
      const data: SampleMessages = locale === "pt-BR" ? SOURCE : EMPTY_TARGET;
      await writeJson(path.join(messagesDir, locale, NAMESPACE_FILE), data);
    }
    await fs.writeFile(
      path.join(messagesDir, "pt-BR", "index.ts"),
      "",
      "utf-8",
    );

    process.env.I18N_MESSAGES_DIR = messagesDir;
    translatedInputs.length = 0;

    vi.resetModules();
    vi.doMock("../translators/deepl.translator", () => ({
      default: class {
        async translate(
          text: string,
          _sourceLang: string,
          _targetLang: string,
        ): Promise<string> {
          translatedInputs.push(text);
          return text + "::EN";
        }
      },
    }));
  });

  afterEach(async () => {
    if (originalMessagesDir === undefined) {
      delete process.env.I18N_MESSAGES_DIR;
    } else {
      process.env.I18N_MESSAGES_DIR = originalMessagesDir;
    }
    vi.doUnmock("../translators/deepl.translator");
    await fs.rm(messagesDir, { recursive: true, force: true });
  });

  async function runAndReadEnglish(): Promise<SampleMessages> {
    const mod = await import("../translate");
    await mod.run();
    const raw: string = await fs.readFile(
      path.join(messagesDir, "en", NAMESPACE_FILE),
      "utf-8",
    );
    return JSON.parse(raw) as SampleMessages;
  }

  it("traduz textos e preserva placeholders ICU", async () => {
    const en: SampleMessages = await runAndReadEnglish();

    expect(en.hello).toBe("Olá::EN");
    expect(en.nested.a).toBe("Valor {name}::EN");
    expect(en.items[0].role).toBe("Dev::EN");
  });

  it("copia nomes de tecnologia e empresa sem enviar ao tradutor", async () => {
    const en: SampleMessages = await runAndReadEnglish();

    expect(en.items[0].techs).toEqual(["Zustand", "Leaflet"]);
    expect(en.items[0].company).toBe("Acme Ltda");
    expect(translatedInputs.join(" ")).not.toMatch(/Zustand|Leaflet|Acme/);
  });

  it("não envia ao tradutor texto que é só um termo protegido", async () => {
    const en: SampleMessages = await runAndReadEnglish();

    expect(en.stack).toBe("Next.js");
    expect(translatedInputs.some((input) => input.includes("TERM"))).toBe(
      false,
    );
  });
});
