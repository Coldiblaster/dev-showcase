"use client";

import { ArrowRight, Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { HeroReveal } from "@/components/hero-reveal";
import { HeroSection } from "@/components/hero-section";
import { Button } from "@/components/ui/button";

/**
 * Hero da página. A entrada animada vem do `HeroSection` (CSS): framer-motion
 * aqui escondia o texto no HTML do servidor até a hidratação e atrasava o LCP.
 */
export function SeoHero() {
  const t = useTranslations("seoPage");

  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden pb-10 md:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <HeroSection
            badge={t("hero.badge")}
            badgeIcon={Search}
            title={t("hero.title")}
            description={t("hero.description")}
            backHref="/implementacoes"
            badgeSlot={
              <div>
                <span className="mb-6 inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-1 text-primary">
                  <Search className="mr-1.5 h-3 w-3" />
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
                <p className="mb-8 max-w-2xl text-sm text-pretty leading-relaxed text-muted-foreground md:text-base">
                  {t("hero.description")}
                </p>
              </>
            }
            ctaSlot={
              <HeroReveal delay={0.25} className="flex flex-wrap gap-3">
                <Button asChild className="gap-2">
                  <a
                    href="/opengraph-image"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("hero.ctaInspect")} <ArrowRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button variant="outline" className="gap-2" asChild>
                  <a
                    href="https://nextjs.org/docs/app/api-reference/file-conventions/metadata"
                    target="_blank"
                    rel="noopener noreferrer"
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
