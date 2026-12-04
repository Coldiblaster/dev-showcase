import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import type { BreadcrumbCrumb } from "@/components/json-ld";
import { Link } from "@/lib/i18n/navigation";

interface BreadcrumbsProps {
  /** Mesmo caminho passado ao `BreadcrumbJsonLd`, da home até a página atual. */
  trail: BreadcrumbCrumb[];
  className?: string;
}

/**
 * Trilha visível da página de conteúdo. Recebe o mesmo `trail` do
 * `BreadcrumbJsonLd`, então o que o Google lê e o que a pessoa vê batem.
 * O último item é a página atual: texto com `aria-current`, sem link.
 */
export function Breadcrumbs({ trail, className }: BreadcrumbsProps) {
  const t = useTranslations("nav");
  const ancestors: BreadcrumbCrumb[] = trail.slice(0, -1);
  const current: BreadcrumbCrumb | undefined = trail.at(-1);

  return (
    <nav aria-label={t("breadcrumb")} className={className}>
      <ol className="flex flex-wrap items-center justify-center gap-x-1.5 text-xs text-muted-foreground sm:text-sm">
        {ancestors.map((crumb) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            <Link
              href={crumb.path}
              className="inline-block rounded-sm py-1 transition-colors hover:text-foreground"
            >
              {crumb.name}
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
          </li>
        ))}
        {current && (
          <li className="min-w-0">
            <span
              aria-current="page"
              className="block max-w-[60vw] truncate text-foreground/90"
            >
              {current.name}
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
}
