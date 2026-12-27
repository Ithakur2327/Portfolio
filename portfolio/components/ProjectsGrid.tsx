"use client";

import { useCallback, useState } from "react";
import type { Project } from "@/lib/projects-data";
import { ProjectCard, ProjectModal, ProjectStyles, useDesktopPointer, type Origin } from "./ProjectCard";
import { BP, mq } from "@/lib/breakpoints";

type Opened = { index: number; origin: Origin | null };

export function ProjectsGrid({ projects, visible = true, mobileMax, wide }: {
  projects: Project[];
  visible?: boolean;
  mobileMax?: number;
  wide?: boolean;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const desktop = useDesktopPointer();
  const openProject = useCallback((index: number, origin: Origin | null) => setOpened({ index, origin }), []);
  const closeProject = useCallback(() => setOpened(null), []);
  const imageSizes = wide
    ? "(max-width: 599px) 94vw, (max-width: 1299px) min(48vw, 438px), min(32vw, 284px)"
    : "(max-width: 599px) 94vw, min(48vw, 438px)";
  const active = opened ? projects[opened.index] : undefined;

  return (
    <>
      <ProjectStyles />
      <style suppressHydrationWarning>{`
        .proj-grid2 { display: grid; grid-template-columns: 1fr; gap: 14px; contain: layout; }
        @media (min-width: ${BP.tabletMin}px) { .proj-grid2 { grid-template-columns: repeat(2, 1fr); } }
        ${wide ? `${mq.wideGridUp} { .proj-grid2 { grid-template-columns: repeat(3, 1fr); gap: 18px; } }` : ""}
        ${mobileMax ? `${mq.mobile} { .proj-grid2 > *:nth-child(n + ${mobileMax + 1}) { display: none; } }` : ""}
      `}</style>
      <div className="proj-grid2">
        {projects.map((proj, index) => (
          <ProjectCard key={proj.name} proj={proj} index={index} visible={visible} onOpen={openProject} imageSizes={imageSizes} />
        ))}
      </div>
      {active && opened && (
        <ProjectModal key={`open-${active.name}`} proj={active} origin={opened.origin} desktop={desktop} onClose={closeProject} />
      )}
    </>
  );
}