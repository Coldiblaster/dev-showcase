import { Metadata } from "next";

import {
  type DynamicPageProps,
  generateMetadataForSlug,
  generateStaticParamsForCategory,
  renderDynamicContent,
} from "@/lib/content";

/**
 * Página dinâmica para exibir implementações técnicas.
 *
 * Renderiza componentes baseados no slug da URL.
 * Exemplos: /implementacoes/i18n
 */

/**
 * Todo slug válido sai de `generateStaticParams` no build. Desligar params
 * dinâmicos faz slug desconhecido (ou de outra categoria) responder 404 de
 * verdade, em vez de 200 com a tela de não encontrado (soft 404).
 */
export const dynamicParams = false;

export async function generateStaticParams() {
  return generateStaticParamsForCategory("implementation");
}

export async function generateMetadata({
  params,
}: DynamicPageProps): Promise<Metadata> {
  return generateMetadataForSlug(params);
}

export default async function ImplementacaoPage({ params }: DynamicPageProps) {
  return renderDynamicContent(params, "implementation");
}
