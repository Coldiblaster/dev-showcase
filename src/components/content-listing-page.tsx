import type { LucideIcon } from "lucide-react";
import { ArrowRight, Flame, TrendingUp } from "lucide-react";
import { getMessages, getTranslations } from "next-intl/server";

import { HeroReveal } from "@/components/hero-reveal";
import { ReadingTime } from "@/components/reading-time";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { type ContentCategory, getContentByCategory } from "@/data/content";
import { getCategoryBadgePaths } from "@/lib/get-popular-slugs";
import { Link } from "@/lib/i18n/navigation";

interface ContentListingPageProps {
  category: ContentCategory;
  titleKey: string;
  descriptionKey: string;
  countKey: string;
  basePath: string;
  iconMap: Record<string, LucideIcon>;
  defaultIcon: LucideIcon;
}

/** Atraso máximo da entrada dos cards, para a lista longa não demorar a aparecer. */
const MAX_CARD_DELAY = 0.6;

/**
 * Listagem de uma categoria de conteúdo (/dicas, /implementacoes, /ferramentas).
 *
 * Cada card tem o título como `h2`, com o link nele esticado sobre o card
 * inteiro: o card todo é clicável, mas o leitor de tela anuncia só o título
 * como nome do link (e não o card inteiro), e a navegação por headings funciona.
 * A entrada é animação CSS (HeroReveal) para o título e os primeiros cards não
 * dependerem da hidratação para aparecer.
 */
export async function ContentListingPage({
  category,
  titleKey,
  descriptionKey,
  countKey,
  basePath,
  iconMap,
  defaultIcon: DefaultIcon,
}: ContentListingPageProps) {
  const [tNav, messages, badgePaths] = await Promise.all([
    getTranslations("nav"),
    getMessages(),
    getCategoryBadgePaths(basePath, 5),
  ]);
  const t = tNav as unknown as {
    (key: string, values?: Record<string, unknown>): string;
  };
  const searchItems = (
    messages.search as {
      items: Record<string, { title: string; description: string }>;
    }
  ).items;
  const items = getContentByCategory(category);

  return (
    <div className="relative min-h-[calc(100dvh-4rem)]">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--color-border)_15%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--color-border)_15%,transparent)_1px,transparent_1px)] bg-size-[60px_60px]" />
        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[400px] translate-x-1/4 rounded-full bg-primary/3 blur-[100px]" />
      </div>

      <div className="relative px-6 py-12 pt-24 md:py-24 md:pt-32">
        <div className="mx-auto max-w-6xl">
          {/* Header */}
          <HeroReveal className="mb-10 text-center md:mb-16">
            <Badge
              variant="outline"
              className="mb-5 gap-1.5 border-primary/30 px-3 py-1 text-primary"
            >
              <DefaultIcon className="h-3 w-3" aria-hidden />
              {t(countKey, { count: items.length })}
            </Badge>
            <h1 className="mb-4 text-balance text-3xl font-bold tracking-tight md:text-5xl">
              <span className="bg-linear-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent">
                {t(titleKey)}
              </span>
            </h1>
            <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
              {t(descriptionKey)}
            </p>
          </HeroReveal>

          {/* Cards grid */}
          <ul className="grid gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {items.map((item, index) => {
              const Icon = iconMap[item.slug] || DefaultIcon;
              const badge = badgePaths.get(`${basePath}/${item.slug}`);
              return (
                <li key={item.slug} className="h-full">
                  <HeroReveal
                    delay={Math.min(0.1 + index * 0.05, MAX_CARD_DELAY)}
                    className="h-full"
                  >
                    <Card className="group relative flex h-full flex-col border-border/50 bg-card/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary">
                      <CardHeader>
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <div
                            className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-all duration-300 group-hover:bg-primary/20 group-hover:shadow-md group-hover:shadow-primary/10"
                            aria-hidden
                          >
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                          {badge === "trending" && (
                            <span className="flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-400">
                              <TrendingUp className="h-3 w-3" aria-hidden />
                              {tNav("badgeTrending")}
                            </span>
                          )}
                          {badge === "popular" && (
                            <span className="flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-400">
                              <Flame className="h-3 w-3" aria-hidden />
                              {tNav("badgePopular")}
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl font-semibold leading-snug tracking-tight md:text-2xl">
                          <Link
                            href={`${basePath}/${item.slug}`}
                            className="outline-none transition-colors after:absolute after:inset-0 after:rounded-lg group-hover:text-primary"
                          >
                            {searchItems[item.slug]?.title ?? item.title}
                          </Link>
                        </h2>
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {searchItems[item.slug]?.description ??
                            item.description}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-4">
                          {item.readingMinutes ? (
                            <ReadingTime minutes={item.readingMinutes} />
                          ) : (
                            <span />
                          )}
                          <ArrowRight
                            className="h-4 w-4 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
                            aria-hidden
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </HeroReveal>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
