import { AlertTriangle, LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

import { BackLink } from "@/components/back-link";
import { HeroReveal } from "@/components/hero-reveal";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Hero de sessão extensível com badge, título, descrição, warning e slots customizáveis.
 * Permite children para customizações (ex: CTAs, stats, social links).
 *
 * @param fullHeight Ocupa a tela inteira; só a home usa. Nas páginas de conteúdo
 * o hero tem a altura do próprio conteúdo, para o texto começar acima da dobra.
 */
export function HeroSection({
  badge,
  badgeIcon: BadgeIcon,
  title,
  subtitle,
  description,
  warning,
  backHref = "/",
  showBackLink = true,
  fullHeight = false,
  children,
  badgeSlot,
  titleSlot,
  descriptionSlot,
  ctaSlot,
  cvSlot,
  statsSlot,
  socialSlot,
}: {
  badge: string;
  badgeIcon: LucideIcon;
  title: string;
  subtitle?: string;
  description: string;
  warning?: string;
  backHref?: string;
  showBackLink?: boolean;
  fullHeight?: boolean;
  children?: ReactNode;
  badgeSlot?: ReactNode;
  titleSlot?: ReactNode;
  descriptionSlot?: ReactNode;
  ctaSlot?: ReactNode;
  cvSlot?: ReactNode;
  statsSlot?: ReactNode;
  socialSlot?: ReactNode;
}) {
  const t = useTranslations("global.pageHero");
  return (
    <>
      {/* Grade em gradiente, não `url()`: imagem de fundo conta como candidata
          a LCP, e quando o hero fica dentro de outra seção essa grade quase
          invisível virava o "maior elemento" da página. */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#fff_0.5px,transparent_0.5px),linear-gradient(to_bottom,#fff_0.5px,transparent_0.5px)] bg-[size:40px_40px] opacity-[0.03]" />
      <section
        className={cn(
          "relative flex flex-col justify-center overflow-hidden px-4 md:px-6",
          fullHeight
            ? "min-h-[90dvh] pb-16 pt-24 md:min-h-screen md:py-32"
            : "pb-10 pt-28 md:pb-16 md:pt-36",
        )}
      >
        {/* Animated grid background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-border)_30%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-border)_30%,transparent)_1px,transparent_1px)] bg-[size:60px_60px]" />
          <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          {showBackLink && (
            <HeroReveal>
              <BackLink href={backHref} label={t("back")} />
            </HeroReveal>
          )}
          <HeroReveal delay={0.1}>
            {badgeSlot ?? (
              <Badge
                variant="outline"
                className="mb-6 gap-1.5 border-primary/30 px-3 py-1 text-primary"
              >
                <BadgeIcon className="h-3 w-3" />
                {badge}
              </Badge>
            )}
          </HeroReveal>
          <HeroReveal delay={0.15}>
            {titleSlot ?? (
              <h1 className="mb-4 text-balance text-4xl font-bold tracking-tight text-foreground md:text-6xl">
                {title}
              </h1>
            )}
          </HeroReveal>
          <HeroReveal delay={0.2}>
            {subtitle && (
              <p className="mb-2 font-mono text-xs text-primary md:mb-4 md:text-base">
                {subtitle}
              </p>
            )}
            {descriptionSlot ?? (
              <p className="mx-auto mb-8 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </HeroReveal>
          {ctaSlot}
          {cvSlot}
          {statsSlot}
          {socialSlot}
          {children}
          {warning && (
            <HeroReveal delay={0.25}>
              <div className="mx-auto max-w-2xl rounded-xl border border-amber-500/20 bg-amber-500/5 px-5 py-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  <p className="text-left text-sm leading-relaxed text-amber-200/80">
                    {warning}
                  </p>
                </div>
              </div>
            </HeroReveal>
          )}
        </div>
      </section>
    </>
  );
}
