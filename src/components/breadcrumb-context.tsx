"use client";

import { createContext, useContext } from "react";

import type { BreadcrumbCrumb } from "@/components/json-ld";

const BreadcrumbContext = createContext<BreadcrumbCrumb[] | null>(null);

/**
 * Disponibiliza a trilha da página de conteúdo para o hero, que é renderizado
 * pelo componente de cada página e não recebe a trilha por props.
 */
export function BreadcrumbProvider({
  trail,
  children,
}: {
  trail: BreadcrumbCrumb[];
  children: React.ReactNode;
}) {
  return (
    <BreadcrumbContext.Provider value={trail}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

/** Trilha da página atual, ou `null` fora de uma página de conteúdo. */
export function useBreadcrumbTrail(): BreadcrumbCrumb[] | null {
  return useContext(BreadcrumbContext);
}
