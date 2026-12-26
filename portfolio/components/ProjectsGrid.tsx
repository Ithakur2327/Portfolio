"use client";
import { useState, useCallback } from "react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import type { Project } from "@/lib/projects-data";
import { ProjectCard, ProjectModal, ProjectStyles } from "./ProjectCard";
import { BP, mq } from "@/lib/breakpoints";

export function ProjectsGrid({ projects, visible = true, mobileMax, wide, scope = "grid" }: {
  projects: Project[];
  visible?: boolean;
  mobileMax?: number;
  wide?: boolean;
  scope?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const openProject = useCallback((i: number) => setActiveIndex(i), []);
  const closeProject = useCallback(() => setActiveIndex(null), []);
  const active = activeIndex === null ? null : projects[activeIndex] ?? null;

  const imageSizes = wide
    ? "(max-width: 599px) 94vw, (max-width: 1299px) min(48vw, 438px), min(32vw, 284px)"
    : "(max-width: 599px) 94vw, min(48vw, 438px)";

  return (
    <>
      <ProjectStyles />
      <style suppressHydrationWarning>{`
        .proj-grid2 { display: grid; grid-template-columns: 1fr; gap: 14px; contain: layout; }
        @media (min-width: ${BP.tabletMin}px) { .proj-grid2 { grid-template-columns: repeat(2, 1fr); } }
        ${wide ? `${mq.wideGridUp} { .proj-grid2 { grid-template-columns: repeat(3, 1fr); gap: 18px; } }` : ""}
        ${mobileMax ? `${mq.mobile} { .proj-grid2 > *:nth-child(n + ${mobileMax + 1}) { display: none; } }` : ""}
      `}</style>

      {/* One layout group for the whole grid and the open card: the list card and the
          expanded card share a layout root, so the morph between them can run. */}
      <LayoutGroup id={`project-${scope}`}>
        <div className="proj-grid2">
          {projects.map((proj, i) => (
            <ProjectCard key={proj.name} proj={proj} index={i} visible={visible} onOpen={openProject} imageSizes={imageSizes} />
          ))}
        </div>

        <AnimatePresence>
          {active && activeIndex !== null && (
            <ProjectModal key={`open-${active.name}`} proj={active} onClose={closeProject} />
          )}
        </AnimatePresence>
      </LayoutGroup>
    </>
  );
}