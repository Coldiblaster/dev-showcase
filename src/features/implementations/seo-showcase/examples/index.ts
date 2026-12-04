export const JSON_LD_CODE = `const personSchema = {
  "@type": "Person",
  "@id": \`\${SITE_URL}/#person\`,
  name: SITE_AUTHOR,
  url: SITE_URL,
  jobTitle: PERSONAL.role,
  worksFor: { "@type": "Organization", name: "BRQ Digital Solutions" },
  sameAs: [PERSONAL.github, PERSONAL.linkedin],
  knowsAbout: [
    "React", "Next.js", "TypeScript",
    "React Native", "Tailwind CSS", "Node.js",
  ],
  knowsLanguage: [
    { "@type": "Language", name: "Portuguese", alternateName: "pt-BR" },
    { "@type": "Language", name: "English", alternateName: "en" },
  ],
  image: \`\${SITE_URL}\${PERSONAL.avatar}\`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Presidente Prudente",
    addressRegion: "SP",
    addressCountry: "BR",
  },
};

const websiteSchema = {
  "@type": "WebSite",
  "@id": \`\${SITE_URL}/#website\`,
  name: SITE_NAME,
  url: SITE_URL,
  author: { "@id": \`\${SITE_URL}/#person\` },
  publisher: { "@id": \`\${SITE_URL}/#person\` },
  inLanguage: ["pt-BR", "en", "es", "de"],
};

const profilePageSchema = {
  "@type": "ProfilePage",
  "@id": \`\${SITE_URL}/#profilepage\`,
  url: SITE_URL,
  mainEntity: { "@id": \`\${SITE_URL}/#person\` },
  isPartOf: { "@id": \`\${SITE_URL}/#website\` },
};

// Escapa "<" para um "</script>" em qualquer string não fechar a tag
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\\\u003c");
}

// Global, no layout.tsx: quem é o autor e o que é o site
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: serializeJsonLd({
      "@context": "https://schema.org",
      "@graph": [personSchema, websiteSchema, profilePageSchema],
    }),
  }}
/>

// Por página de conteúdo: o caminho real até ela
<BreadcrumbJsonLd
  trail={[
    { name: "Home", path: "/" },
    { name: "Dicas & Guias", path: "/dicas" },
    { name: "SEO", path: "/dicas/seo" },
  ]}
/>`;

export const SITEMAP_CODE = `import { CONTENT_ITEMS } from "@/data/content";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: SITE_URL, priority: 1 },
    { url: \`\${SITE_URL}/implementacoes\`, priority: 0.8 },
    { url: \`\${SITE_URL}/dicas\`, priority: 0.8 },
  ];

  const dynamicPages = CONTENT_ITEMS.map((item) => ({
    url: \`\${SITE_URL}/\${prefix}/\${item.slug}\`,
    priority: 0.7,
  }));

  return [...staticPages, ...dynamicPages];
}`;

export const ROBOTS_CODE = `export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: \`\${SITE_URL}/sitemap.xml\`,
  };
}`;

export const LAYOUT_CODE = `export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: \`\${SITE_NAME} | \${PERSONAL.role}\`,
    template: \`%s | \${SITE_NAME}\`,
  },
  description: \`Portfolio de \${PERSONAL.fullName}...\`,
  keywords: [
    "portfolio frontend", "React", "Next.js",
    "TypeScript", "React Native", "Tailwind CSS",
  ],
  authors: [{ name: SITE_AUTHOR, url: SITE_URL }],
  robots: { index: true, follow: true },
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: \`\${SITE_NAME} — \${PERSONAL.role}\`,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "pt_BR",
    alternateLocale: ["en_US", "es_ES", "de_DE"],
  },
  twitter: { card: "summary_large_image" },
  verification: { google: PERSONAL.googleVerification },
};`;

export const HELPER_CODE = `export function buildPageMetadata(page: {
  title: string;
  description: string;
  path?: string;
}): Metadata {
  const url = \`\${SITE_URL}\${page.path ?? ""}\`;

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
    },
  };
}`;

export const OG_CODE = `import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OGImage() {
  const avatar = await readFile(
    join(process.cwd(), "public", "avatar-desk.png"),
  );
  const src = \`data:image/png;base64,\${avatar.toString("base64")}\`;

  return new ImageResponse(
    <div style={{ /* dark bg, avatar, name, skills */ }}>
      <img src={src} width={280} height={280} />
      <h1>Vinicius Bastazin</h1>
      <p>Desenvolvedor Frontend Senior</p>
      {skills.map(s => <span>{s}</span>)}
    </div>,
    { ...size },
  );
}`;
