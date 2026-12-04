import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RateLimitConfig, RateLimitResult } from "../rate-limit";

type RedisStub = {
  pipeline: () => {
    incr: (key: string) => void;
    expire: (key: string, seconds: number) => void;
    exec: () => Promise<unknown[]>;
  };
};

/** Redis em memória com a mesma superfície usada pelo rate limiter (pipeline INCR + EXPIRE). */
function createInMemoryRedis(): RedisStub {
  const counters = new Map<string, number>();
  return {
    pipeline: () => {
      const ops: Array<() => unknown> = [];
      return {
        incr: (key: string): void => {
          ops.push(() => {
            const next: number = (counters.get(key) ?? 0) + 1;
            counters.set(key, next);
            return next;
          });
        },
        expire: (): void => {
          ops.push(() => 1);
        },
        exec: async (): Promise<unknown[]> => ops.map((op) => op()),
      };
    },
  };
}

function createFailingRedis(): RedisStub {
  return {
    pipeline: () => ({
      incr: (): void => undefined,
      expire: (): void => undefined,
      exec: async (): Promise<unknown[]> => {
        throw new Error("ECONNRESET");
      },
    }),
  };
}

async function loadRateLimitAsync(
  redis: RedisStub | null,
): Promise<(id: string, config: RateLimitConfig) => Promise<RateLimitResult>> {
  vi.resetModules();
  vi.doMock("@/lib/redis", () => ({ redis }));
  const mod = await import("../redis-rate-limit");
  return mod.rateLimitAsync;
}

let prefixSeq = 0;
function uniqueConfig(limit: number): RateLimitConfig {
  prefixSeq += 1;
  return { prefix: `redis-test-${prefixSeq}`, limit, windowSeconds: 60 };
}

async function hit(
  times: number,
  limiter: (id: string, config: RateLimitConfig) => Promise<RateLimitResult>,
  config: RateLimitConfig,
): Promise<boolean[]> {
  const results: boolean[] = [];
  for (let i = 0; i < times; i++) {
    results.push((await limiter("1.1.1.1", config)).success);
  }
  return results;
}

describe("rateLimitAsync", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.doUnmock("@/lib/redis");
    vi.restoreAllMocks();
  });

  it("conta no Redis e recusa acima do limite", async () => {
    const limiter = await loadRateLimitAsync(createInMemoryRedis());

    expect(await hit(3, limiter, uniqueConfig(2))).toEqual([true, true, false]);
  });

  it("usa o limiter em memória quando o Redis não está configurado", async () => {
    const limiter = await loadRateLimitAsync(null);

    expect(await hit(3, limiter, uniqueConfig(2))).toEqual([true, true, false]);
  });

  it("continua limitando pela memória quando o Redis falha, e registra a falha", async () => {
    const limiter = await loadRateLimitAsync(createFailingRedis());

    expect(await hit(3, limiter, uniqueConfig(2))).toEqual([true, true, false]);
    expect(console.warn).toHaveBeenCalled();
  });

  it("não bloqueia IP desconhecido", async () => {
    const limiter = await loadRateLimitAsync(createInMemoryRedis());
    const config: RateLimitConfig = uniqueConfig(1);

    const results: RateLimitResult[] = await Promise.all(
      [1, 2, 3].map(() => limiter("unknown", config)),
    );

    expect(results.every((r) => r.success)).toBe(true);
  });
});
