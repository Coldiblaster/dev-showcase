"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

/** Quanto o bloco precisa entrar na tela antes de aparecer. */
const REVEAL_MARGIN = "0px 0px -80px 0px";

/**
 * Seção com animação de entrada: fade + subida de 30 px.
 *
 * O HTML do servidor sai visível, com a animação CSS do `HeroReveal`
 * começando no primeiro paint. Com framer-motion o estado inicial era
 * `opacity: 0` no HTML, e o que estava acima da dobra só aparecia depois da
 * hidratação, o que segurava o LCP das páginas de conteúdo em ~5,5 s.
 *
 * Depois da hidratação, o que estiver abaixo da dobra volta a ficar escondido
 * (fora da vista, sem piscar) e anima quando entra na tela, uma vez só.
 * Com `prefers-reduced-motion`, nada anima nem se esconde.
 *
 * @param children - Conteúdo a ser animado
 * @param delay - Atraso da animação em segundos (padrão: 0)
 *
 * @example
 * ```tsx
 * <AnimatedSection delay={0.2}>
 *   <h2>Título animado</h2>
 * </AnimatedSection>
 * ```
 */
export function AnimatedSection({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isWaitingForView, setIsWaitingForView] = useState<boolean>(false);

  // Layout effect: decide antes do paint, para o bloco abaixo da dobra não
  // aparecer e sumir numa navegação client-side.
  useLayoutEffect(() => {
    const element: HTMLDivElement | null = ref.current;
    if (!element || element.getBoundingClientRect().top < window.innerHeight) {
      return;
    }

    setIsWaitingForView(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsWaitingForView(false);
        observer.disconnect();
      },
      { rootMargin: REVEAL_MARGIN },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "hero-reveal min-w-0",
        isWaitingForView && "reveal-pending",
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}
