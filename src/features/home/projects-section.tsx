"use client";

import { motion, useInView } from "framer-motion";
import { ChevronDown, Code, ExternalLink, Github } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

import type projectsPage from "@/../messages/pt-BR/projects.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Project = (typeof projectsPage)["items"][number];

/** Projetos visíveis antes do "ver todos": duas linhas no desktop. */
const INITIAL_VISIBLE = 6;

const GRID_ID = "projects-grid";

/** Seção de projetos em destaque. */
export function ProjectsSection() {
  const t = useTranslations("projects");
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const items = t.raw("items") as Project[];
  const visibleItems: Project[] = isExpanded
    ? items
    : items.slice(0, INITIAL_VISIBLE);
  const hasHiddenItems: boolean = items.length > INITIAL_VISIBLE;

  return (
    <section id="projects" className="relative px-6 py-16 md:py-32" ref={ref}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--color-primary)_4%,transparent),transparent_70%)]" />

      <div className="relative mx-auto max-w-6xl">
        <motion.span
          initial={{ opacity: 0, x: -20 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="mb-2 inline-block font-mono text-sm text-primary"
        >
          {"// "}
          {t("subtitle")}
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 text-balance text-4xl font-bold tracking-tight text-foreground md:mb-16 md:text-5xl"
        >
          {t("title")}
        </motion.h2>

        <div id={GRID_ID} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((project, i) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.5,
                delay: 0.2 + (i % INITIAL_VISIBLE) * 0.08,
              }}
            >
              <ProjectCard
                project={project}
                viewSiteLabel={t("viewSite")}
                viewCodeLabel={t("viewCode")}
              />
            </motion.div>
          ))}
        </div>

        {hasHiddenItems && (
          <div className="mt-10 flex justify-center md:mt-12">
            <Button
              variant="outline"
              className="gap-2"
              aria-expanded={isExpanded}
              aria-controls={GRID_ID}
              onClick={() => setIsExpanded((prev) => !prev)}
            >
              {isExpanded
                ? t("showLess")
                : t("showAll", { count: items.length })}
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  isExpanded && "rotate-180",
                )}
                aria-hidden
              />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Card de projeto: screenshot, descrição curta, tags e links.
 *
 * O card é coluna flex para que tags e botões fiquem no rodapé, alinhados entre
 * os cards da mesma linha, seja qual for o tamanho da descrição.
 */
function ProjectCard({
  project,
  viewSiteLabel,
  viewCodeLabel,
}: {
  project: Project;
  viewSiteLabel: string;
  viewCodeLabel: string;
}) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative aspect-video overflow-hidden border-b border-border bg-secondary/50">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover object-left-top transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center gap-2 font-mono text-sm text-muted-foreground">
            <Code className="h-5 w-5 text-primary" aria-hidden />
            <span>{project.title}</span>
          </div>
        )}
      </div>

      <CardHeader className="pb-2 md:pb-3">
        <h3 className="text-base font-semibold text-foreground md:text-lg">
          {project.title}
        </h3>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <div className="mt-auto flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="border-border font-mono text-xs"
            >
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex gap-2 pt-1">
          {project.link && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 text-xs hover:border-primary/50 hover:text-primary"
            >
              <a href={project.link} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                {viewSiteLabel}
              </a>
            </Button>
          )}
          {project.github && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="flex-1 gap-1.5 text-xs hover:border-primary/50 hover:text-primary"
            >
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="h-3.5 w-3.5" aria-hidden />
                {viewCodeLabel}
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
