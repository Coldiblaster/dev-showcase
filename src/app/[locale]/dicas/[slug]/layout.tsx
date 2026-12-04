import {
  type ContentSlugLayoutProps,
  ensureContentInCategory,
} from "@/lib/content";

/** Valida o slug fora do Suspense do loading.tsx, para o 404 sair com status 404. */
export default async function DicaLayout({
  children,
  params,
}: ContentSlugLayoutProps) {
  await ensureContentInCategory(params, "guide");
  return children;
}
