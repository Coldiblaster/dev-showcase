import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFailingRedis } from "@/test/failing-redis";

type SearchRoute = typeof import("../route");

let ipSeq = 0;

/** IP novo por request evita que o rate limit de um teste vaze para outro. */
function nextIp(): string {
  ipSeq += 1;
  return `198.51.100.${200 + ipSeq}`;
}

async function loadRoute(redis: unknown): Promise<SearchRoute> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis }));
  return import("../route");
}

function trackRequest(
  body: unknown,
  {
    ip = nextIp(),
    contentType = "application/json",
  }: { ip?: string; contentType?: string } = {},
): Request {
  return new Request("http://localhost/api/search", {
    method: "POST",
    headers: { "Content-Type": contentType, "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("/api/search", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    // O rate limiter avisa quando cai para a memória; não é o foco aqui.
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.restoreAllMocks();
  });

  describe("recusas", () => {
    it("responde 400 quando o corpo não é JSON", async () => {
      const { POST } = await loadRoute(createFailingRedis());

      const response: Response = await POST(
        trackRequest({ term: "react" }, { contentType: "text/plain" }),
      );

      expect(response.status).toBe(400);
    });

    it("responde 429 a partir do 31º registro do mesmo IP no minuto", async () => {
      const { POST } = await loadRoute(createFailingRedis());
      const ip: string = nextIp();
      for (let i = 0; i < 30; i++) {
        await POST(trackRequest({ term: "x" }, { ip }));
      }

      expect((await POST(trackRequest({ term: "react" }, { ip }))).status).toBe(
        429,
      );
    });

    it.each([
      ["curto demais", "a"],
      ["acima de 60 caracteres", "a".repeat(61)],
    ])(
      "descarta termo %s sem gravar no ranking",
      async (_label: string, term: string) => {
        const { POST } = await loadRoute(createFailingRedis());

        const response: Response = await POST(trackRequest({ term }));

        expect(await response.json()).toEqual({ ok: true });
        expect(console.error).not.toHaveBeenCalled();
      },
    );
  });

  describe("Redis indisponível", () => {
    it("GET devolve lista vazia e registra a falha", async () => {
      const { GET } = await loadRoute(createFailingRedis());

      const response: Response = await GET();

      expect(await response.json()).toEqual({ terms: [] });
      expect(console.error).toHaveBeenCalled();
    });

    it("POST não quebra a busca do usuário e registra a falha", async () => {
      const { POST } = await loadRoute(createFailingRedis());

      const response: Response = await POST(trackRequest({ term: "react" }));

      expect(await response.json()).toEqual({ ok: true });
      expect(console.error).toHaveBeenCalled();
    });
  });
});
