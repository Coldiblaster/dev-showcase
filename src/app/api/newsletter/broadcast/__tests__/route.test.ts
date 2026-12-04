import { afterEach, describe, expect, it, vi } from "vitest";

type BroadcastRoute = typeof import("../route");

const TOKEN = "broadcast-token-for-tests";

/** Sem Redis: quem passa da autenticação para no 503, antes de mandar email. */
async function loadRoute(): Promise<BroadcastRoute> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis: null }));
  return import("../route");
}

function broadcastRequest(authorization?: string): Request {
  return new Request("http://localhost/api/newsletter/broadcast", {
    method: "POST",
    headers: authorization ? { authorization } : {},
  });
}

describe("POST /api/newsletter/broadcast", () => {
  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.unstubAllEnvs();
  });

  it.each([
    ["sem header Authorization", undefined],
    ["com token errado", "Bearer outro-token"],
    ["com o token fora do esquema Bearer", TOKEN],
    ["com Bearer vazio", "Bearer "],
  ])("recusa %s com 401", async (_case: string, authorization?: string) => {
    vi.stubEnv("NEWSLETTER_BROADCAST_TOKEN", TOKEN);
    const { POST } = await loadRoute();

    const response: Response = await POST(broadcastRequest(authorization));

    expect(response.status).toBe(401);
  });

  it("recusa tudo quando o servidor não tem token configurado", async () => {
    vi.stubEnv("NEWSLETTER_BROADCAST_TOKEN", "");
    const { POST } = await loadRoute();

    const response: Response = await POST(broadcastRequest("Bearer "));

    expect(response.status).toBe(401);
  });

  it("deixa passar o token certo", async () => {
    vi.stubEnv("NEWSLETTER_BROADCAST_TOKEN", TOKEN);
    const { POST } = await loadRoute();

    const response: Response = await POST(broadcastRequest(`Bearer ${TOKEN}`));

    expect(response.status).toBe(503);
  });
});
