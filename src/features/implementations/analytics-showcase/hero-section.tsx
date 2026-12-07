"use client";

import { ArrowRight, BarChart3, Eye, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { HeroReveal } from "@/components/hero-reveal";
import { HeroSection } from "@/components/hero-section";
import { Button } from "@/components/ui/button";
import { useSiteStats } from "@/hooks/use-site-stats";

/**
 * Hero da página. A entrada animada vem do `HeroSection` (CSS): framer-motion
 * aqui escondia o texto no HTML do servidor até a hidratação e atrasava o LCP.
 */
export function AnalyticsHero() {
  const t = useTranslations("analyticsPage");
  const tMetrics = useTranslations("analyticsPage.liveMetrics");
  const locale = useLocale();
  const { stats, loading } = useSiteStats();
  const hasStats = !loading && (stats.visitors > 0 || stats.views > 0);

  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden pb-10 md:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <HeroSection
            badge={t("hero.badge")}
            badgeIcon={BarChart3}
            title={t("hero.title")}
            description={t("hero.description")}
            backHref="/implementacoes"
            badgeSlot={
              <div>
                <span className="mb-6 inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-primary">
                  <BarChart3 className="mr-1.5 h-3 w-3" aria-hidden="true" />
                  {t("hero.badge")}
                </span>
              </div>
            }
            titleSlot={
              <h1 className="mb-4 text-balance font-sans text-4xl font-bold tracking-tight text-foreground md:text-6xl">
                {t("hero.title")}
              </h1>
            }
            descriptionSlot={
              <>
                <p className="mb-4 text-base font-medium text-primary md:text-lg">
                  {t("hero.subtitle")}
                </p>
                <p className="mb-4 max-w-2xl text-sm text-pretty leading-relaxed text-muted-foreground md:text-base">
                  {t("hero.description")}
                </p>
                {hasStats && (
                  <div
                    role="region"
                    aria-label={tMetrics("badge")}
                    className="mb-8 flex flex-wrap items-center gap-4 gap-y-2 text-sm text-muted-foreground"
                  >
                    <span className="flex items-center gap-1.5">
                      <Users
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <span className="font-medium tabular-nums text-foreground">
                        {stats.visitors.toLocaleString(locale)}
                      </span>
                      {tMetrics("visitors")}
                    </span>
                    <span className="text-border" aria-hidden="true">
                      ·
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Eye
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <span className="font-medium tabular-nums text-foreground">
                        {stats.views.toLocaleString(locale)}
                      </span>
                      {tMetrics("pageViews")}
                    </span>
                  </div>
                )}
                {!hasStats && loading && (
                  <div
                    className="mb-8 h-5 w-24 animate-pulse rounded bg-muted"
                    aria-hidden="true"
                  />
                )}
                {!hasStats && !loading && <div className="mb-8" />}
              </>
            }
            ctaSlot={
              <HeroReveal delay={0.25} className="flex flex-wrap gap-3">
                <Button asChild className="gap-2">
                  <a
                    href="#live-metrics"
                    aria-label={t("hero.ctaMetricsAriaLabel")}
                  >
                    {t("hero.ctaMetrics")}{" "}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
                <Button variant="outline" className="gap-2" asChild>
                  <a
                    href="https://upstash.com/docs/redis/overall/getstarted"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("hero.ctaDocsAriaLabel")}
                  >
                    {t("hero.ctaDocs")}
                  </a>
                </Button>
              </HeroReveal>
            }
          />
        </div>
      </div>
    </section>
  );
}
