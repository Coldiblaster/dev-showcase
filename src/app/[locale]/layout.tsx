import "../globals.css";

import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";

import { ClientOverlays } from "@/components/client-overlays";
import { AnalyticsGate } from "@/components/cookie-banner";
import { CookieBanner } from "@/components/cookie-banner";
import { CopyFeedbackProvider } from "@/components/copy-feedback";
import { Footer } from "@/components/footer";
import { JsonLd } from "@/components/json-ld";
import { Navbar } from "@/components/navbar";
import { RecaptchaProvider } from "@/components/recaptcha-provider";
import { SkipLink } from "@/components/skip-link";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ViewTracker } from "@/components/view-tracker";
import { PERSONAL } from "@/lib/constants";
import { COOKIE_CONSENT_NAME, parseConsent } from "@/lib/cookie-consent";
import { getLanguageAlternates, localizePath } from "@/lib/i18n/paths";
import { routing } from "@/lib/i18n/routing";
import {
  SHARE_IMAGE,
  SITE_AUTHOR,
  SITE_NAME,
  SITE_URL,
  toAbsoluteUrl,
  toAbsoluteUrls,
  toOpenGraphLocale,
  TWITTER_SHARE_IMAGE,
} from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

/** Um caminho por idioma: `/` em pt-BR, `/en`, `/es` e `/de` nos outros. */
export function generateStaticParams(): { locale: string }[] {
  return routing.locales.map((locale) => ({ locale }));
}

/**
 * Metadata base do site no idioma da URL. Canonical e hreflang aqui valem para
 * a home; as outras páginas declaram os seus via `buildPageMetadata`.
 *
 * As imagens vão explícitas: o `openGraph` deste segmento substitui o da raiz,
 * e a imagem gerada por `src/app/opengraph-image.tsx` sumiria da home.
 */
export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "hero" });
  const homeUrl: string = toAbsoluteUrl(
    localizePath(
      "/",
      hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    ),
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${SITE_NAME} | ${PERSONAL.role} — React, Next.js, React Native`,
      template: `%s | ${SITE_NAME}`,
    },
    description: t("meta.description"),
    authors: [{ name: SITE_AUTHOR, url: SITE_URL }],
    creator: SITE_AUTHOR,
    applicationName: SITE_NAME,
    robots: { index: true, follow: true },
    alternates: {
      canonical: homeUrl,
      languages: toAbsoluteUrls(getLanguageAlternates("/")),
    },
    openGraph: {
      title: `${SITE_NAME} — ${PERSONAL.role}`,
      description: t("meta.ogDescription"),
      url: homeUrl,
      siteName: SITE_NAME,
      type: "website",
      locale: toOpenGraphLocale(locale),
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} — ${PERSONAL.role}`,
      description: t("meta.twitterDescription"),
      images: [TWITTER_SHARE_IMAGE],
    },
    keywords: [
      "Vinicius Bastazin",
      "portfolio frontend",
      "React developer",
      "Next.js developer",
      "React Native",
      "TypeScript",
      "frontend senior",
      "design systems",
      "frontend architecture",
      "Tailwind CSS",
      "i18n",
      "SEO Next.js",
      "AI chatbot",
    ],
    verification: {
      google: PERSONAL.googleVerification,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0f1a",
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  maximumScale: 5,
};

/**
 * Layout raiz de cada idioma: `<html lang>`, mensagens e o chrome do site
 * (navbar, footer, overlays). Idioma fora da lista vira 404.
 */
export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const cookieStore = await cookies();
  const consent = parseConsent(cookieStore.get(COOKIE_CONSENT_NAME)?.value);
  // Os scripts da Vercel são servidos em `/_vercel/*`, que só existe no deploy
  // da Vercel; fora dela (build local, outro host) dariam 404 no console.
  const isOnVercel: boolean = process.env.VERCEL === "1";

  return (
    <html lang={locale} className="dark">
      <head>
        <JsonLd />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <TooltipProvider delayDuration={300}>
            <RecaptchaProvider>
              <CopyFeedbackProvider>
                <SkipLink />
                <Navbar />
                <main id="main" tabIndex={-1} className="outline-none">
                  {children}
                </main>
                <ClientOverlays />
                <Footer />
                <CookieBanner initialConsent={consent} />
              </CopyFeedbackProvider>
            </RecaptchaProvider>
          </TooltipProvider>
        </NextIntlClientProvider>
        <ViewTracker />
        {isOnVercel && <AnalyticsGate />}
        {isOnVercel && <SpeedInsights />}
      </body>
    </html>
  );
}
