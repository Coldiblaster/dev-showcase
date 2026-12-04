import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFailingRedis } from "@/test/failing-redis";

type ReactionsRoute = typeof import("../route");

const VISITOR_IP = "203.0.113.88";
const NO_REACTIONS = { heart: 0, fire: 0, bulb: 0, userVote: null };

async function loadRoute(redis: unknown): Promise<ReactionsRoute> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis }));
  return import("../route");
}

function countsRequest(path: string): Request {
  const url = new URL("http://localhost/api/reactions");
  url.searchParams.set("path", path);
  return new Request(url, { headers: { "x-forwarded-for": VISITOR_IP } });
}

function voteRequest(
  body: unknown,
  contentType: string = "application/json",
): Request {
  return new Request("http://localhost/api/reactions", {
    method: "POST",
    headers: { "Content-Type": contentType, "x-forwarded-for": VISITOR_IP },
    body: JSON.stringify(body),
  });
}

function loggedErrors(): string {
  return JSON.stringify(vi.mocked(console.error).mock.calls);
}

describe("/api/reactions", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.restoreAllMocks();
  });

  describe("recusas", () => {
    it.each([
      ["vazio", ""],
      ["relativo", "dicas/seo"],
      ["com path traversal", "/dicas/../admin"],
      ["com query string", "/dicas?x=1"],
    ])(
      "GET com path %s devolve zero sem consultar o Redis",
      async (_label: string, path: string) => {
        const { GET } = await loadRoute(createFailingRedis());

        const response: Response = await GET(countsRequest(path));

        expect(await response.json()).toEqual(NO_REACTIONS);
        expect(console.error).not.toHaveBeenCalled();
      },
    );

    it("POST responde 400 quando o corpo não é JSON", async () => {
      const { POST } = await loadRoute(createFailingRedis());

      const response: Response = await POST(
        voteRequest({ path: "/dicas/seo", type: "heart" }, "text/plain"),
      );

      expect(response.status).toBe(400);
    });

    it.each([
      ["tipo de reação desconhecido", { path: "/dicas/seo", type: "thumbs" }],
      ["path inválido", { path: "/dicas/../admin", type: "heart" }],
    ])("POST responde 400 com %s", async (_label: string, body: unknown) => {
      const { POST } = await loadRoute(createFailingRedis());

      expect((await POST(voteRequest(body))).status).toBe(400);
    });
  });

  describe("Redis indisponível", () => {
    it("GET devolve zero e registra a falha sem logar o IP", async () => {
      const { GET } = await loadRoute(createFailingRedis());

      const response: Response = await GET(countsRequest("/dicas/seo"));

      expect(await response.json()).toEqual(NO_REACTIONS);
      expect(console.error).toHaveBeenCalled();
      expect(loggedErrors()).not.toContain(VISITOR_IP);
    });
  });
});
