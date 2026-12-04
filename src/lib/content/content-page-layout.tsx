import { BreadcrumbProvider } from "@/components/breadcrumb-context";
import { ContentFooter } from "@/components/content-footer";
import type { BreadcrumbCrumb } from "@/components/json-ld";
import { ReadingProgress } from "@/components/reading-progress";
import { ReadingTime } from "@/components/reading-time";
import { RelatedContent } from "@/components/related-content";
import { ShareButtons } from "@/components/share-buttons";
import type { ContentItem } from "@/data/content";
import { getCategoryPath } from "@/lib/content-paths";

type ContentPageLayoutProps = {
  /** Conteúdo principal da página (componente dinâmico). */
  children: React.ReactNode;
  /** Dados do item de conteúdo para footer, related e share. */
  content: ContentItem;
  /** Caminho da home até a página, o mesmo do JSON-LD de breadcrumb. */
  breadcrumb: BreadcrumbCrumb[];
};

/**
 * Layout padrão para páginas de conteúdo dinâmico.
 * Inclui barra de progresso, breadcrumb, conteúdo, related content, tempo de
 * leitura e share.
 *
 * O breadcrumb aparece no hero, no lugar do link "Voltar" (ver `BackLink`):
 * o provider leva a trilha até lá sem mexer no componente de cada página.
 *
 * @param children - Componente da página (ex: AiTips, SeoShowcase)
 * @param content - Metadados do conteúdo (slug, category, title, readingMinutes)
 */
export function ContentPageLayout({
  children,
  content,
  breadcrumb,
}: ContentPageLayoutProps) {
  const path = `/${getCategoryPath(content.category)}/${content.slug}`;

  return (
    <>
      <ReadingProgress />

      <BreadcrumbProvider trail={breadcrumb}>{children}</BreadcrumbProvider>

      {/* Mesmo recuo e largura do SectionWrapper, para alinhar com as seções acima. */}
      <div className="px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div data-hide-focus>
            <RelatedContent
              currentSlug={content.slug}
              currentCategory={content.category}
            />
          </div>

          <div
            data-hide-focus
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
          >
            {content.readingMinutes ? (
              <ReadingTime minutes={content.readingMinutes} />
            ) : (
              <span />
            )}
            <ShareButtons title={content.title} />
          </div>

          {/* key={path} força remount ao navegar — evita state stale no ContentFooter */}
          <div data-hide-focus>
            <ContentFooter key={path} path={path} />
          </div>
        </div>
      </div>
    </>
  );
}
