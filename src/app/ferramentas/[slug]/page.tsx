import { Metadata } from "next";

import {
  type DynamicPageProps,
  generateMetadataForSlug,
  generateStaticParamsForCategory,
  renderDynamicContent,
} from "@/lib/content";

/**
 * Página dinâmica para exibir ferramentas interativas.
 *
 * Renderiza componentes baseados no slug da URL.
 * Exemplos: /ferramentas/code-review
 */

/**
 * Todo slug válido sai de `generateStaticParams` no build. Desligar params
 * dinâmicos faz slug desconhecido (ou de outra categoria) responder 404 de
 * verdade, em vez de 200 com a tela de não encontrado (soft 404).
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  return generateStaticParamsForCategory("tool");
}

export async function generateMetadata({
  params,
}: DynamicPageProps): Promise<Metadata> {
  return generateMetadataForSlug(params);
}

export default async function FerramentaPage({ params }: DynamicPageProps) {
  return renderDynamicContent(params, "tool");
}
