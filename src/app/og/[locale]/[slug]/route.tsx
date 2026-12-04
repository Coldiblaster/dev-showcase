import { ImageResponse } from "next/og";

import {
  CONTENT_ITEMS,
  type ContentItem,
  getContentBySlug,
} from "@/data/content";
import { PERSONAL } from "@/lib/constants";
import { CATEGORY_NAV_KEY } from "@/lib/content-paths";
import { isSupportedLocale, SUPPORTED_LOCALES } from "@/lib/i18n/config";
import { loadMessages } from "@/lib/i18n/load-messages";
import { SHARE_IMAGE_SIZE } from "@/lib/seo";

/** Uma imagem por conteúdo e idioma, gerada no build; fora da lista é 404. */
export const dynamic = "force-static";
export const dynamicParams = false;

/** Descrição mais longa que isso quebra em linhas demais no card. */
const MAX_DESCRIPTION_LENGTH = 150;

type OgParams = { locale: string; slug: string };

type OgMessages = {
  nav: Record<string, string>;
  search: { items: Record<string, { title: string; description: string }> };
};

export function generateStaticParams(): OgParams[] {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    CONTENT_ITEMS.map((item) => ({ locale, slug: item.slug })),
  );
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/**
 * Imagem de compartilhamento (Open Graph e Twitter) de uma página de conteúdo,
 * com o título dela, no idioma da página, no lugar do card genérico do site.
 * Título e descrição são os mesmos do `<title>` e da description da página.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<OgParams> },
): Promise<Response> {
  const { locale, slug } = await params;
  const content: ContentItem | undefined = getContentBySlug(slug);

  if (!content || !isSupportedLocale(locale)) {
    return new Response("Not found", { status: 404 });
  }

  const messages = (await loadMessages(locale)) as OgMessages;
  const title: string = messages.search.items[slug]?.title ?? content.title;
  const description: string =
    messages.search.items[slug]?.description ?? content.description;
  const categoryLabel: string =
    messages.nav[CATEGORY_NAV_KEY[content.category]];
  const isLongTitle: boolean = title.length > 48;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 80px",
        background: "#0a0f1a",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -160,
          right: -120,
          width: 560,
          height: 560,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(76,206,172,0.16) 0%, transparent 70%)",
          display: "flex",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: "#4cceac",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: 800,
            color: "#0a0f1a",
          }}
        >
          VB
        </div>
        <span
          style={{ fontSize: 22, color: "#4cceac", fontFamily: "monospace" }}
        >
          {`// ${categoryLabel}`}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: isLongTitle ? 56 : 68,
            fontWeight: 800,
            color: "#f1f5f9",
            lineHeight: 1.1,
            letterSpacing: -1,
            maxWidth: 1040,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 26,
            color: "#94a3b8",
            lineHeight: 1.45,
            maxWidth: 1000,
          }}
        >
          {truncate(description, MAX_DESCRIPTION_LENGTH)}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 20,
          color: "#64748b",
          fontFamily: "monospace",
        }}
      >
        <span>{PERSONAL.name}</span>
        <span>{PERSONAL.siteUrl.replace("https://", "")}</span>
      </div>
    </div>,
    { ...SHARE_IMAGE_SIZE },
  );
}
