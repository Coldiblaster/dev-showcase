import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFailingRedis } from "@/test/failing-redis";

type OnlineRoute = typeof import("../route");

const VISITOR_IP = "203.0.113.77";

async function loadRoute(redis: unknown): Promise<OnlineRoute> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis }));
  return import("../route");
}

function presenceRequest(ip?: string): Request {
  return new Request("http://localhost/api/online", {
    method: "POST",
    headers: ip ? { "x-forwarded-for": ip } : {},
  });
}

function loggedErrors(): string {
  return JSON.stringify(vi.mocked(console.error).mock.calls);
}

describe("/api/online", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.restoreAllMocks();
  });

  it("sem Redis configurado, conta zero e aceita presença sem erro", async () => {
    const { GET, POST } = await loadRoute(null);

    expect(await (await GET()).json()).toEqual({ count: 0 });
    expect(await (await POST(presenceRequest(VISITOR_IP))).json()).toEqual({
      ok: true,
    });
  });

  it("ignora presença sem IP identificável, sem tocar no Redis", async () => {
    const { POST } = await loadRoute(createFailingRedis());

    const response: Response = await POST(presenceRequest());

    expect(await response.json()).toEqual({ ok: true });
    expect(console.error).not.toHaveBeenCalled();
  });

  it("GET responde zero e registra a falha quando o Redis cai", async () => {
    const { GET } = await loadRoute(createFailingRedis());

    const response: Response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ count: 0 });
    expect(console.error).toHaveBeenCalled();
  });

  it("POST responde zero e registra a falha sem logar o IP do visitante", async () => {
    const { POST } = await loadRoute(createFailingRedis());

    const response: Response = await POST(presenceRequest(VISITOR_IP));

    expect(await response.json()).toEqual({ count: 0 });
    expect(console.error).toHaveBeenCalled();
    expect(loggedErrors()).not.toContain(VISITOR_IP);
  });
});
