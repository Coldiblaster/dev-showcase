import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Entrada animada do que aparece acima da dobra (hero): fade + subida de 30 px,
 * ou só fade com `slide={false}`.
 *
 * É animação CSS de propósito, não framer-motion: o framer escreve o estado
 * inicial (`opacity: 0`) no HTML do servidor e só anima depois da hidratação,
 * e isso segurava o LCP em ~5 s no mobile. A animação CSS começa no primeiro
 * paint, com o mesmo efeito, e some com `prefers-reduced-motion`.
 *
 * @param delay Atraso da entrada em segundos, para escalonar os itens.
 */
export function HeroReveal({
  children,
  delay = 0,
  slide = true,
  className,
}: {
  children: ReactNode;
  delay?: number;
  slide?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        slide ? "hero-reveal" : "hero-reveal-fade",
        "min-w-0",
        className,
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}
