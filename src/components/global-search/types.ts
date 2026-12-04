import type { Messages } from "@/lib/i18n/types";

/** Slug de um item em `search.items` nas mensagens (ex.: "about", "i18n"). */
export type SearchItemSlug = keyof Messages["search"]["items"];

export type SearchResultType =
  | "page"
  | "section"
  | "implementation"
  | "guide"
  | "tool";

export type SearchResult = {
  id: string;
  /** Chave no namespace `search`: o tsc recusa chave que não existe nas mensagens. */
  titleKey: `items.${SearchItemSlug}.title`;
  descriptionKey: `items.${SearchItemSlug}.description`;
  type: SearchResultType;
  url: string;
  tags: string[];
};

/** SearchResult com título e descrição já traduzidos. */
export type ResolvedSearchResult = SearchResult & {
  title: string;
  description: string;
};
