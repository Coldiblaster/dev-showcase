import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n.ts");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  images: {
    qualities: [100, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async rewrites() {
    return [{ source: "/feed.xml", destination: "/feed" }];
  },
  // Imagens de compartilhamento de antes do idioma na URL (`/og/ai-tips`):
  // previews já publicados continuam com imagem.
  async redirects() {
    return [
      {
        source: "/og/:slug",
        destination: "/og/pt-BR/:slug",
        permanent: true,
      },
      // Currículo antigo, ainda indexado por buscadores: leva ao atual.
      {
        source: "/documents/curriculum-vinicius-bastazin.pdf",
        destination: "/curriculo_VINICIUS_BASTAZIN_ARAUJO.pdf",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
