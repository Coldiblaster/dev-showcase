import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/chat/route";
import { MAX_USER_MESSAGES } from "@/lib/chat/limits";

import { buildChatPayload, type ChatPayload } from "../chat-payload";
import type { ChatMessage } from "../types";

const { createCompletion } = vi.hoisted(() => ({ createCompletion: vi.fn() }));

vi.mock("openai", () => ({
  default: class {
    chat = { completions: { create: createCompletion } };
  },
}));

const ERROR_TEXT = "Ops, algo deu errado. Tente de novo.";

function message(role: ChatMessage["role"], content: string): ChatMessage {
  return { role, content, timestamp: new Date("2026-12-04T10:00:00Z") };
}

/** Conversa no momento em que o visitante manda a última pergunta permitida. */
function conversationAtWidgetLimit(): ChatMessage[] {
  return Array.from({ length: MAX_USER_MESSAGES }, (_, i) => [
    message("user", `pergunta ${i + 1}`),
    message("assistant", `resposta ${i + 1}`),
  ])
    .flat()
    .slice(0, -1);
}

function chatRequest(payload: ChatPayload): Request {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.250",
    },
    body: JSON.stringify(payload),
  });
}

async function* streamOf(text: string): AsyncGenerator<{
  choices: Array<{ delta: { content: string } }>;
}> {
  yield { choices: [{ delta: { content: text } }] };
}

describe("buildChatPayload", () => {
  const originalKey: string | undefined = process.env.OPENAI_API_KEY;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = "sk-test";
    createCompletion.mockReset();
    createCompletion.mockImplementation(async () => streamOf("ok"));
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
  });

  it("a última pergunta permitida pelo widget ainda é aceita pela rota", async () => {
    const payload: ChatPayload = buildChatPayload(
      conversationAtWidgetLimit(),
      "/",
      ERROR_TEXT,
    );

    const response: Response = await POST(chatRequest(payload));

    expect(response.status).toBe(200);
  });

  it("manda as mensagens mais recentes, terminando na pergunta atual", () => {
    const payload: ChatPayload = buildChatPayload(
      conversationAtWidgetLimit(),
      "/",
      ERROR_TEXT,
    );

    expect(payload.messages.at(-1)).toEqual({
      role: "user",
      content: `pergunta ${MAX_USER_MESSAGES}`,
    });
    expect(payload.messages.map((m) => m.content)).not.toContain("pergunta 1");
  });

  it("não reenvia a mensagem de erro como se fosse fala da IA", () => {
    const payload: ChatPayload = buildChatPayload(
      [
        message("user", "oi"),
        message("assistant", ERROR_TEXT),
        message("user", "oi de novo"),
      ],
      "/",
      ERROR_TEXT,
    );

    expect(payload.messages).toEqual([
      { role: "user", content: "oi" },
      { role: "user", content: "oi de novo" },
    ]);
  });

  it.each([
    ["/dicas/seo", "/dicas/seo"],
    ["/en/dicas/seo", "/dicas/seo"],
    ["/pt-BR", "/"],
  ])(
    "envia a página %s como %s, sem prefixo de idioma",
    (pathname: string, expected: string) => {
      const payload: ChatPayload = buildChatPayload(
        [message("user", "oi")],
        pathname,
        ERROR_TEXT,
      );

      expect(payload.currentPage).toBe(expected);
    },
  );
});
