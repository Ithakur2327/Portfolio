"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import type { Project } from "@/lib/projects-data";
import { DesktopProjectPanel, ProjectCard, ProjectStyles, SimpleProjectModal, lockPage, useMorphTier, type Rect } from "./ProjectCard";
import { BP, mq } from "@/lib/breakpoints";

type Opened = { index: number; source: Rect | null; wasShown: boolean };
type Remount = { name: string; n: number; shown: boolean };

const CLOSE_CONTENT_MS = 120;
const CLOSE_FALLBACK_MS = 1800;
const CARD_REVEAL_MS = 180;

export function ProjectsGrid({ projects, visible = true, mobileMax, wide }: {
  projects: Project[];
  visible?: boolean;
  mobileMax?: number;
  wide?: boolean;
}) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [overlayOn, setOverlayOn] = useState(false);
  const [closing, setClosing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [lastName, setLastName] = useState<string | null>(null);
  const [remount, setRemount] = useState<Remount | null>(null);
  const [mounted, setMounted] = useState(false);
  const closingRef = useRef(false);
  const openedRef = useRef<Opened | null>(null);
  const tier = useMorphTier();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!opened) return;
    return lockPage();
  }, [opened]);

  const openProject = useCallback((index: number, source: Rect | null, wasShown: boolean) => {
    const slab = document.querySelector<HTMLElement>(".s3d__body");
    if (slab) slab.style.transform = "none";
    document.body.classList.add("modal-open");
    closingRef.current = false;
    setClosing(false);
    setCollapsed(false);
    setOverlayOn(true);
    setLastName(projects[index].name);
    const next = { index, source, wasShown };
    openedRef.current = next;
    setOpened(next);
  }, [projects]);

  const finishDesktopClose = useCallback(() => {
    if (!closingRef.current) return;
    closingRef.current = false;
    const current = openedRef.current;
    openedRef.current = null;
    setOpened(null);
    setOverlayOn(false);
    setCollapsed(false);
    if (current) {
      const name = projects[current.index].name;
      setRemount(prev => ({ name, n: (prev && prev.name === name ? prev.n : 0) + 1, shown: current.wasShown }));
    }
    window.setTimeout(() => {
      setClosing(false);
      setLastName(null);
    }, CARD_REVEAL_MS);
  }, [projects]);

  const closeDesktop = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    window.setTimeout(() => setCollapsed(true), CLOSE_CONTENT_MS);
    window.setTimeout(finishDesktopClose, CLOSE_FALLBACK_MS);
  }, [finishDesktopClose]);

  const closeSimple = useCallback(() => {
    openedRef.current = null;
    setOpened(null);
    setOverlayOn(false);
    setClosing(false);
    setCollapsed(false);
    setLastName(null);
  }, []);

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
        {projects.map((proj, index) => {
          const remounted = remount !== null && remount.name === proj.name;
          return (
            <ProjectCard
              key={remounted && remount ? `${proj.name}#${remount.n}` : proj.name}
              proj={proj}
              index={index}
              visible={visible}
              openName={lastName}
              hidden={tier === "morph" && opened !== null && opened.index === index}
              closing={closing && lastName === proj.name}
              initialShown={remounted && remount ? remount.shown : undefined}
              onOpen={openProject}
              imageSizes={imageSizes}
            />
          );
        })}
      </div>
      {mounted &&
        tier === "morph" &&
        overlayOn &&
        createPortal(
          <motion.div
            key="pj-overlay"
            className="pj-overlay pj-overlay--blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: closing ? 0 : 1 }}
            transition={{ duration: closing ? 0.4 : 0.3, ease: "easeOut" }}
            onClick={closeDesktop}
          />,
          document.body,
        )}
      {active && opened && tier === "morph" && (
        <DesktopProjectPanel
          key={active.name}
          proj={active}
          closing={closing}
          collapsed={collapsed}
          source={opened.source}
          onClose={closeDesktop}
          onExited={finishDesktopClose}
        />
      )}
      <AnimatePresence>
        {active && opened && tier === "phone" && <SimpleProjectModal key={active.name} proj={active} onClose={closeSimple} />}
      </AnimatePresence>
    </>
  );
}