import { notFound } from "next/navigation";

/**
 * Qualquer caminho sem página dentro de um idioma cai aqui, para o 404 sair
 * pelo `[locale]/not-found.tsx`, com navbar, footer e textos no idioma certo.
 */
export default function CatchAllNotFound(): never {
  notFound();
}
