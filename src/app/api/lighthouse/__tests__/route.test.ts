import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { LighthouseResponse } from "@/types/lighthouse";

type LighthouseRoute = typeof import("../route");

const VISITOR_IP = "203.0.113.10";

/** Resposta mínima do PageSpeed com as quatro categorias. */
const PAGE_SPEED_BODY = {
  lighthouseResult: {
    categories: {
      performance: { score: 0.91 },
      accessibility: { score: 1 },
      "best-practices": { score: 0.96 },
      seo: { score: 1 },
    },
  },
};

async function loadRoute(): Promise<LighthouseRoute> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis: null }));
  return import("../route");
}

function lighthouseRequest(query: string, ip: string = VISITOR_IP): Request {
  return new Request(`http://localhost/api/lighthouse?${query}`, {
    headers: { "x-forwarded-for": ip },
  });
}

async function getSource(
  route: LighthouseRoute,
  request: Request,
): Promise<LighthouseResponse["source"]> {
  const body = (await (await route.GET(request)).json()) as LighthouseResponse;
  return body.source;
}

describe("GET /api/lighthouse", () => {
  const pageSpeed = vi.fn(
    async (): Promise<Response> => Response.json(PAGE_SPEED_BODY),
  );

  beforeEach(() => {
    vi.stubEnv("PAGESPEED_INSIGHTS_API_KEY", "test-key");
    vi.stubGlobal("fetch", pageSpeed);
    pageSpeed.mockClear();
  });

  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("refresh vai ao PageSpeed até o limite e depois responde do cache", async () => {
    const route: LighthouseRoute = await loadRoute();

    const sources: LighthouseResponse["source"][] = [];
    for (let i = 0; i < 4; i++) {
      sources.push(await getSource(route, lighthouseRequest("refresh=1")));
    }

    expect(sources).toEqual(["api", "api", "api", "memory"]);
    expect(pageSpeed).toHaveBeenCalledTimes(3);
  });

  it("o limite do refresh é por IP: outro visitante ainda consegue atualizar", async () => {
    const route: LighthouseRoute = await loadRoute();
    for (let i = 0; i < 4; i++) {
      await route.GET(lighthouseRequest("refresh=1"));
    }

    const source = await getSource(
      route,
      lighthouseRequest("refresh=1", "198.51.100.20"),
    );

    expect(source).toBe("api");
  });

  it("sem refresh, a segunda chamada não vai ao PageSpeed", async () => {
    const route: LighthouseRoute = await loadRoute();

    await route.GET(lighthouseRequest("path=/dicas"));
    const source = await getSource(route, lighthouseRequest("path=/dicas"));

    expect(source).toBe("memory");
    expect(pageSpeed).toHaveBeenCalledTimes(1);
  });

  it("quando o PageSpeed falha, não devolve o erro interno ao cliente", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    pageSpeed.mockRejectedValueOnce(
      new Error("connect ECONNREFUSED 10.0.0.12:443 key=test-key"),
    );
    const route: LighthouseRoute = await loadRoute();

    const body = (await (
      await route.GET(lighthouseRequest("path=/stats"))
    ).json()) as LighthouseResponse;

    expect(body.source).toBe("fallback");
    expect(JSON.stringify(body)).not.toContain("ECONNREFUSED");
    expect(JSON.stringify(body)).not.toContain("test-key");
    expect(console.error).toHaveBeenCalled();
  });
});
