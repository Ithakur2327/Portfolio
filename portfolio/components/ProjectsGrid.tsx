"use client";

import { useCallback, useState } from "react";
import { AnimatePresence } from "motion/react";
import type { Project } from "@/lib/projects-data";
import { DesktopProjectModal, MobileProjectModal, ProjectCard, ProjectStyles, useDesktopPointer, type Rect } from "./ProjectCard";
import { BP, mq } from "@/lib/breakpoints";

type Opened = { index: number; source: Rect | null };

export function ProjectsGrid({ projects, visible = true, mobileMax, wide }: {
  projects: Project[];
  visible?: boolean;
  mobileMax?: number;
  wide?: boolean;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [cardOpen, setCardOpen] = useState<string | null>(null);
  const desktop = useDesktopPointer();
  const openProject = useCallback((index: number, source: Rect | null) => {
    const slab = document.querySelector<HTMLElement>(".s3d__body");
    if (slab) slab.style.transform = "none";
    document.body.classList.add("modal-open");
    setCardOpen(projects[index].name);
    setOpened({ index, source });
  }, [projects]);
  const closeProject = useCallback(() => setOpened(null), []);
  const finishClose = useCallback(() => setCardOpen(null), []);
  const active = opened ? projects[opened.index] : undefined;
  const imageSizes = wide
    ? "(max-width: 599px) 94vw, (max-width: 1299px) min(48vw, 438px), min(32vw, 284px)"
    : "(max-width: 599px) 94vw, min(48vw, 438px)";

  return (
    <>
      <ProjectStyles />
      <style suppressHydrationWarning>{`
        .proj-grid2 { display: grid; grid-template-columns: 1fr; gap: 14px; }
        @media (min-width: ${BP.tabletMin}px) { .proj-grid2 { grid-template-columns: repeat(2, 1fr); } }
        ${wide ? `${mq.wideGridUp} { .proj-grid2 { grid-template-columns: repeat(3, 1fr); gap: 18px; } }` : ""}
        ${mobileMax ? `${mq.mobile} { .proj-grid2 > *:nth-child(n + ${mobileMax + 1}) { display: none; } }` : ""}
      `}</style>
      <div className="proj-grid2">
        {projects.map((proj, index) => (
          <ProjectCard key={proj.name} proj={proj} index={index} visible={visible} openName={cardOpen} onOpen={openProject} imageSizes={imageSizes} />
        ))}
      </div>
      <AnimatePresence onExitComplete={finishClose}>
        {active && desktop && <DesktopProjectModal key={active.name} proj={active} onClose={closeProject} onExited={finishClose} />}
      </AnimatePresence>
      {active && !desktop && opened && (
        <MobileProjectModal key={active.name} proj={active} source={opened.source} onClose={closeProject} onExited={finishClose} />
      )}
    </>
  );
}