import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { NotFoundContent } from "@/features/not-found/not-found-content";
import { SITE_NAME } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notFound");

  return {
    title: t("meta.title"),
    description: t("meta.description"),
    // Página noindex não declara canonical nem hreflang; `null` anula os do layout.
    alternates: null,
    robots: { index: false, follow: true },
    openGraph: {
      title: `${t("meta.title")} | ${SITE_NAME}`,
      description: t("meta.ogDescription"),
      siteName: SITE_NAME,
    },
  };
}

export default function NotFound() {
  return <NotFoundContent />;
}
