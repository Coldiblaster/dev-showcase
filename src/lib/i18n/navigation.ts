import { createNavigation } from "next-intl/navigation";

import { routing } from "./routing";

/**
 * `Link`, `useRouter`, `usePathname`, `redirect` e `getPathname` que já sabem o
 * idioma atual: `href="/dicas"` vira `/en/dicas` em inglês. Use estes no lugar
 * dos de `next/link` e `next/navigation` em qualquer link interno.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
