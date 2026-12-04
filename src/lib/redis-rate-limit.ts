/**
 * Rate limiter distribuído via Upstash Redis.
 *
 * Usa fixed window por IP com dois comandos atômicos (INCR + EXPIRE).
 * Funciona corretamente entre múltiplas instâncias serverless — diferente do
 * in-memory que reseta a cada cold start.
 *
 * Fallback: se Redis não estiver disponível, delega ao rate limiter in-memory.
 */

import {
  rateLimit as inMemoryRateLimit,
  type RateLimitConfig,
  type RateLimitResult,
} from "@/lib/rate-limit";
import { redis } from "@/lib/redis";

/**
 * Verifica o rate limit via Redis. Se o Redis não estiver configurado ou
 * falhar, cai para o limiter em memória (com warning no log), garantindo que a
 * rota continue respondendo e limitada.
 */
export async function rateLimitAsync(
  identifier: string,
  config: RateLimitConfig,
): Promise<RateLimitResult> {
  if (!redis) {
    return inMemoryRateLimit(identifier, config);
  }

  if (identifier === "unknown") {
    return {
      success: true,
      limit: config.limit,
      remaining: config.limit,
      resetAt: Date.now() + config.windowSeconds * 1000,
    };
  }

  try {
    const window = Math.floor(Date.now() / (config.windowSeconds * 1000));
    const key = `rl:${config.prefix}:${identifier}:${window}`;

    const pipeline = redis.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, config.windowSeconds);
    const results = await pipeline.exec();

    const count = (results[0] as number) ?? 1;
    const resetAt = (window + 1) * config.windowSeconds * 1000;

    if (count > config.limit) {
      return { success: false, limit: config.limit, remaining: 0, resetAt };
    }

    return {
      success: true,
      limit: config.limit,
      remaining: Math.max(0, config.limit - count),
      resetAt,
    };
  } catch (error) {
    // Falha temporária do Redis não pode derrubar a rota: segue limitando em
    // memória e deixa rastro no log. O IP não é logado (dado pessoal).
    console.warn(
      `[rate-limit] Redis indisponível para "${config.prefix}", usando limite em memória:`,
      error instanceof Error ? error.message : error,
    );
    return inMemoryRateLimit(identifier, config);
  }
}
