"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useSectionInView } from "@/hooks/use-section-in-view";
import { Link } from "@/lib/i18n/navigation";

/**
 * Seção CTA final do i18n showcase.
 */
export function CTASection() {
  const t = useTranslations("i18nPage");
  const { ref, isInView } = useSectionInView();

  return (
    <section ref={ref} className="px-4 py-12 md:px-6 md:py-24 bg-secondary/20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="mx-auto max-w-2xl text-center"
      >
        <h2 className="mb-4 text-2xl font-bold text-foreground md:text-4xl">
          {t("cta.title")}
        </h2>
        <p className="mb-8 text-sm md:text-base leading-relaxed text-muted-foreground">
          {t("cta.description")}
        </p>
        <Button size="lg" asChild className="gap-2">
          <Link href="/implementacoes">
            {t("cta.button")} <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </motion.div>
    </section>
  );
}
