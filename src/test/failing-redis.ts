/**
 * Redis que cai em toda operação, como numa queda do Upstash: comandos
 * diretos rejeitam e pipelines aceitam os comandos mas rejeitam no `exec()`.
 *
 * Serve para provar que uma rota degrada com resposta segura e deixa rastro
 * no log, em vez de responder 500 ou engolir o erro.
 */
export function createFailingRedis(
  error: Error = new Error("ECONNRESET"),
): Record<string, unknown> {
  const reject = async (): Promise<never> => {
    throw error;
  };

  // `then` e símbolos ficam undefined para o objeto não parecer uma Promise
  // nem quebrar inspeção do Vitest.
  const isCommand = (prop: string | symbol): prop is string =>
    typeof prop === "string" && prop !== "then";

  const pipeline = (): Record<string, unknown> =>
    new Proxy(
      {},
      {
        get: (_target, prop) => {
          if (!isCommand(prop)) return undefined;
          return prop === "exec" ? reject : (): undefined => undefined;
        },
      },
    );

  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (!isCommand(prop)) return undefined;
        return prop === "pipeline" ? pipeline : reject;
      },
    },
  );
}
