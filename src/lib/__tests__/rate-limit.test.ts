import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getClientIp,
  rateLimit,
  type RateLimitConfig,
  rateLimitResponse,
  type RateLimitResult,
} from "../rate-limit";

let prefixSeq = 0;

/** Cada teste usa um prefixo próprio: o store do rate limiter é global ao módulo. */
function uniqueConfig(limit: number, windowSeconds = 60): RateLimitConfig {
  prefixSeq += 1;
  return { prefix: `test-${prefixSeq}`, limit, windowSeconds };
}

function hit(
  times: number,
  identifier: string,
  config: RateLimitConfig,
): RateLimitResult[] {
  return Array.from({ length: times }, () => rateLimit(identifier, config));
}

describe("getClientIp", () => {
  it("usa o primeiro IP de x-forwarded-for", () => {
    const request = new Request("http://localhost", {
      headers: { "x-forwarded-for": "203.0.113.1, 10.0.0.1" },
    });

    expect(getClientIp(request)).toBe("203.0.113.1");
  });

  it("cai para x-real-ip e depois cf-connecting-ip", () => {
    const realIp = new Request("http://localhost", {
      headers: { "x-real-ip": "198.51.100.2" },
    });
    const cloudflare = new Request("http://localhost", {
      headers: { "cf-connecting-ip": "198.51.100.3" },
    });

    expect(getClientIp(realIp)).toBe("198.51.100.2");
    expect(getClientIp(cloudflare)).toBe("198.51.100.3");
  });

  it("devolve unknown quando nenhum header de IP existe", () => {
    expect(getClientIp(new Request("http://localhost"))).toBe("unknown");
  });
});

describe("rateLimit (in-memory)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("libera até o limite e recusa a requisição seguinte", () => {
    const config: RateLimitConfig = uniqueConfig(3);

    const results: RateLimitResult[] = hit(4, "1.1.1.1", config);

    expect(results.map((r) => r.success)).toEqual([true, true, true, false]);
    expect(results.map((r) => r.remaining)).toEqual([2, 1, 0, 0]);
  });

  it("conta cada IP separadamente", () => {
    const config: RateLimitConfig = uniqueConfig(1);

    expect(rateLimit("1.1.1.1", config).success).toBe(true);
    expect(rateLimit("2.2.2.2", config).success).toBe(true);
    expect(rateLimit("1.1.1.1", config).success).toBe(false);
  });

  it("conta cada prefixo separadamente para o mesmo IP", () => {
    const chat: RateLimitConfig = uniqueConfig(1);
    const contact: RateLimitConfig = uniqueConfig(1);

    expect(rateLimit("1.1.1.1", chat).success).toBe(true);
    expect(rateLimit("1.1.1.1", contact).success).toBe(true);
    expect(rateLimit("1.1.1.1", chat).success).toBe(false);
  });

  it("volta a liberar depois que a janela expira", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const config: RateLimitConfig = uniqueConfig(1, 60);

    expect(rateLimit("1.1.1.1", config).success).toBe(true);
    expect(rateLimit("1.1.1.1", config).success).toBe(false);

    vi.setSystemTime(new Date("2026-01-01T00:01:01Z"));
    expect(rateLimit("1.1.1.1", config).success).toBe(true);
  });

  it("nunca bloqueia IP desconhecido, para não punir usuários atrás do mesmo proxy", () => {
    const config: RateLimitConfig = uniqueConfig(1);

    const results: RateLimitResult[] = hit(5, "unknown", config);

    expect(results.every((r) => r.success)).toBe(true);
  });
});

describe("rateLimitResponse", () => {
  it("responde 429 com Retry-After e headers de limite", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const resetAt: number = Date.now() + 30_000;

    const response: Response = rateLimitResponse({
      success: false,
      limit: 5,
      remaining: 0,
      resetAt,
    });

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("30");
    expect(response.headers.get("X-RateLimit-Limit")).toBe("5");
    expect(response.headers.get("X-RateLimit-Remaining")).toBe("0");
    expect(await response.json()).toHaveProperty("error");
    vi.useRealTimers();
  });
});
