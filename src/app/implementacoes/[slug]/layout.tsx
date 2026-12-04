import {
  type ContentSlugLayoutProps,
  ensureContentInCategory,
} from "@/lib/content";

/** Valida o slug fora do Suspense do loading.tsx, para o 404 sair com status 404. */
export default async function ImplementacaoLayout({
  children,
  params,
}: ContentSlugLayoutProps) {
  await ensureContentInCategory(params, "implementation");
  return children;
}
