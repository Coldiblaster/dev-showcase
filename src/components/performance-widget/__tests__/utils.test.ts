import { describe, expect, it } from "vitest";

import type { PerfMetric } from "../types";
import {
  getScoreBadgeClass,
  getScoreColor,
  getVitalProgressPct,
} from "../utils";

const GOOD = "hsl(166 76% 58%)";
const NEEDS_IMPROVEMENT = "hsl(43 74% 66%)";
const POOR = "hsl(0 84% 60%)";
const MUTED = "var(--color-muted-foreground)";

/** Limiares oficiais do web.dev: em todas estas métricas, menor é melhor. */
const LCP = { good: 2500, needs: 4000 };
const CLS = { good: 0.1, needs: 0.25 };

function vital(
  value: number | null,
  thresholds: { good: number; needs: number },
  higherIsBetter = false,
): PerfMetric {
  return {
    label: "",
    shortLabel: "X",
    value,
    unit: "ms",
    description: "",
    thresholds,
    higherIsBetter,
  };
}

describe("getScoreColor", () => {
  it.each([
    ["LCP rápido", 1200, LCP, GOOD],
    ["LCP no limite do bom", 2500, LCP, GOOD],
    ["LCP mediano", 3000, LCP, NEEDS_IMPROVEMENT],
    ["LCP lento", 5000, LCP, POOR],
    ["CLS estável", 0.02, CLS, GOOD],
    ["CLS mediano", 0.2, CLS, NEEDS_IMPROVEMENT],
    ["CLS instável", 0.3, CLS, POOR],
  ])(
    "pinta %s pela faixa do web.dev",
    (
      _label: string,
      value: number,
      thresholds: { good: number; needs: number },
      expected: string,
    ) => {
      expect(getScoreColor(value, thresholds, false)).toBe(expected);
    },
  );

  it("inverte as faixas quando maior é melhor", () => {
    const score = { good: 90, needs: 50 };

    expect(getScoreColor(95, score, true)).toBe(GOOD);
    expect(getScoreColor(70, score, true)).toBe(NEEDS_IMPROVEMENT);
    expect(getScoreColor(30, score, true)).toBe(POOR);
  });

  it("usa cor neutra quando a métrica ainda não foi medida", () => {
    expect(getScoreColor(null, LCP, false)).toBe(MUTED);
  });
});

describe("getScoreBadgeClass", () => {
  it.each([
    [100, "text-primary"],
    [90, "text-primary"],
    [89, "text-amber-500 dark:text-amber-400"],
    [50, "text-amber-500 dark:text-amber-400"],
    [49, "text-destructive"],
    [null, "text-muted-foreground"],
  ])(
    "score %s usa as faixas do Lighthouse",
    (score: number | null, expected: string) => {
      expect(getScoreBadgeClass(score)).toBe(expected);
    },
  );
});

describe("getVitalProgressPct", () => {
  it("barra curta é bom: cresce conforme a métrica se aproxima do ruim", () => {
    const fast: number = getVitalProgressPct(vital(1200, LCP));
    const slow: number = getVitalProgressPct(vital(4500, LCP));

    expect(fast).toBeLessThan(slow);
    expect(getVitalProgressPct(vital(0.02, CLS))).toBeLessThan(
      getVitalProgressPct(vital(0.3, CLS)),
    );
  });

  it("satura em 100% bem acima do limite ruim", () => {
    expect(getVitalProgressPct(vital(60_000, LCP))).toBe(100);
  });

  it("mantém a mesma leitura quando maior é melhor", () => {
    const score = { good: 90, needs: 50 };

    expect(getVitalProgressPct(vital(95, score, true))).toBeLessThan(
      getVitalProgressPct(vital(10, score, true)),
    );
  });

  it("fica vazia quando a métrica ainda não foi medida", () => {
    expect(getVitalProgressPct(vital(null, LCP))).toBe(0);
  });
});
