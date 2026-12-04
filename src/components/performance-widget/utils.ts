import type { PerfMetric } from "./types";

/**
 * Cor da métrica pela faixa em que o valor cai: bom, precisa melhorar ou ruim.
 *
 * `thresholds.good` e `thresholds.needs` são os limites de cada faixa. Para
 * métricas em que menor é melhor (LCP, CLS, TBT…), `value <= good` é bom e
 * `value <= needs` precisa melhorar; com `higherIsBetter` a comparação inverte.
 * Valor `null` (ainda não medido) usa a cor neutra.
 */
export function getScoreColor(
  value: number | null,
  thresholds: { good: number; needs: number },
  higherIsBetter: boolean,
): string {
  if (value === null) return "var(--color-muted-foreground)";
  const isGood = higherIsBetter
    ? value >= thresholds.good
    : value <= thresholds.good;
  const isNeeds = higherIsBetter
    ? value >= thresholds.needs
    : value <= thresholds.needs;
  if (isGood) return "hsl(166 76% 58%)";
  if (isNeeds) return "hsl(43 74% 66%)";
  return "hsl(0 84% 60%)";
}

/** Classe de cor do score 0–100 nas faixas do Lighthouse: ≥ 90 bom, ≥ 50 médio. */
export function getScoreBadgeClass(score: number | null): string {
  if (score === null) return "text-muted-foreground";
  if (score >= 90) return "text-primary";
  if (score >= 50) return "text-amber-500 dark:text-amber-400";
  return "text-destructive";
}

/**
 * Preenchimento da barra (0–100) de uma Web Vital: quanto a métrica já
 * avançou rumo à faixa ruim. Barra curta é bom.
 *
 * A escala vai até 120% do limite `needs`, para que um valor um pouco acima
 * do ruim ainda mostre diferença antes de saturar em 100.
 */
export function getVitalProgressPct(metric: PerfMetric): number {
  if (metric.value === null) return 0;
  const cap = metric.thresholds.needs * 1.2;
  const raw = (metric.value / cap) * 100;
  if (metric.higherIsBetter) return Math.max(0, 100 - raw);
  return Math.min(100, raw);
}
