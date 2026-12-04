"use client";

import { ArrowLeft } from "lucide-react";

import { useBreadcrumbTrail } from "@/components/breadcrumb-context";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Link } from "@/lib/i18n/navigation";

/**
 * Caminho de volta no topo do hero.
 *
 * Em página de conteúdo (dentro do `BreadcrumbProvider`) vira a trilha
 * Home › categoria › página, que leva ao mesmo lugar e ainda mostra onde a
 * pessoa está. Fora dela, é um link "Voltar" para `href`.
 */
export function BackLink({ href, label }: { href: string; label: string }) {
  const trail = useBreadcrumbTrail();

  if (trail) {
    return <Breadcrumbs trail={trail} className="mb-8 py-1.5" />;
  }

  return (
    <Link
      href={href}
      className="mb-8 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      {label}
    </Link>
  );
}
