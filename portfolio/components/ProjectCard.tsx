"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, type MotionStyle } from "motion/react";
import Image from "next/image";
import type { Project } from "@/lib/projects-data";
import { TECH_MAP } from "@/lib/projects-data";
import { BP } from "@/lib/breakpoints";
import { useTheme } from "./ThemeProvider";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";
const PANEL_MAX_W = 960;
const FRAME_SPRING = { type: "spring" as const, stiffness: 115, damping: 24, mass: 1 };
const TILT_TWEEN = { type: "tween" as const, duration: 1.05, ease: [0.16, 1, 0.3, 1] as const };
const OPEN_MS = 520;
const CLOSE_MS = 380;
const OPEN_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const CLOSE_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

export type Rect = { left: number; top: number; width: number; height: number };

export function useMorphTier(): "phone" | "morph" {
  const [tier, setTier] = useState<"phone" | "morph">("morph");
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setTier(query.matches ? "morph" : "phone");
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  return tier;
}

function rectOf(el: HTMLElement): Rect {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function cardRectByName(name: string): Rect | null {
  const card = Array.from(document.querySelectorAll<HTMLElement>("[data-pj-card]")).find(el => el.dataset.pjCard === name);
  if (!card) return null;
  const rect = rectOf(card);
  return rect.width > 0 ? rect : null;
}

function isOnScreen(rect: Rect) {
  return rect.top + rect.height > 0 && rect.top < window.innerHeight;
}

/**
 * Locks the page while a project is open. The scrollbar stays where it is and
 * the page does not re-layout: wheel, touch and keyboard scrolling of the page
 * are stopped, while the project panel still scrolls on its own.
 */
export function lockPage() {
  const body = document.body;
  const cat = document.getElementById("oneko");
  const previousCat = cat?.style.display ?? "";
  const insidePanel = (target: EventTarget | null) => target instanceof Element && target.closest(".pj-wrap") !== null;
  const onWheel = (e: WheelEvent) => {
    if (!insidePanel(e.target)) e.preventDefault();
  };
  const onTouchMove = (e: TouchEvent) => {
    if (!insidePanel(e.target)) e.preventDefault();
  };
  const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  const onKey = (e: KeyboardEvent) => {
    if (scrollKeys.has(e.key) && !insidePanel(document.activeElement)) e.preventDefault();
  };
  body.classList.add("modal-open");
  if (cat) cat.style.display = "none";
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKey);
  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("keydown", onKey);
    body.classList.remove("modal-open");
    if (cat) cat.style.display = previousCat;
  };
}

function ProjectChips({ tags, isDark }: { tags: string[]; isDark: boolean }) {
  return (
    <div className="pj-tags">
      {tags.map(tag => {
        const tech = TECH_MAP[tag];
        return (
          <span key={tag} className="pj-tag">
            {tech && <img src={techLogoSrc(tech, isDark)} alt="" width={14} height={14} decoding="async" />}
            {tag}
          </span>
        );
      })}
    </div>
  );
}

function ProjectFeatures({ features }: { features: string[] }) {
  return (
    <ul className="pj-features">
      {features.map((feature, i) => (
        <li key={i}>
          <span className="pj-bullet" aria-hidden="true" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

function CloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function techLogoSrc(tech: { logo: string; logoLight?: string }, isDark: boolean) {
  return !isDark && tech.logoLight ? tech.logoLight : tech.logo;
}

export const GithubIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);
const ExpandIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

export const ProjectCard = memo(function ProjectCard({ proj, index, visible, openName, hidden, closing, initialShown, onOpen, imageSizes }: {
  proj: Project;
  index: number;
  visible: boolean;
  openName: string | null;
  hidden: boolean;
  closing: boolean;
  initialShown?: boolean;
  onOpen: (index: number, source: Rect | null, wasShown: boolean) => void;
  imageSizes?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(initialShown ?? false);
  const [hovered, setHovered] = useState(initialShown ?? false);
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const shown = fine ? hovered : inView;
  const open = () => {
    const slab = document.querySelector<HTMLElement>(".s3d__body");
    if (slab) slab.style.transform = "none";
    const el = cardRef.current;
    onOpen(index, el ? rectOf(el) : null, shown);
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: visible && !hidden ? 1 : 0, y: visible ? 0 : 20 }}
      transition={{
        opacity: { duration: hidden || closing ? 0 : 0.15 },
        y: { delay: visible ? 0.055 * index : 0, type: "spring", stiffness: 190, damping: 30, mass: 0.9 },
      }}
      style={{ position: "relative", width: "100%" } as MotionStyle}
    >
      <motion.div
        ref={cardRef}
        layoutId={`card-${proj.name}`}
        data-pj-card={proj.name}
        aria-expanded={openName === proj.name}
        className="pc-card"
        role="button"
        tabIndex={0}
        aria-label={`Open ${proj.name}`}
        onClick={open}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
          }
        }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => {
          if (openName === null) setHovered(false);
        }}
      >
        <motion.div ref={frameRef} layoutId={`image-${proj.name}`} className="pc-frame">
          <motion.div
            initial={false}
            animate={shown ? { scale: 1, y: 0 } : { scale: 0.8, y: "10%" }}
            transition={fine ? FRAME_SPRING : TILT_TWEEN}
            className="pc-frame-zoom"
          >
            <motion.div
              initial={false}
              animate={shown ? { rotate: 0 } : { rotate: -7 }}
              transition={fine ? FRAME_SPRING : { type: "tween", duration: 1.1, delay: shown ? 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
              className="pc-frame-tilt"
            >
              <Image
                src={proj.img}
                alt={proj.name}
                fill
                sizes={imageSizes ?? "(max-width: 599px) 94vw, min(48vw, 438px)"}
                unoptimized={proj.img.endsWith(".svg")}
                className="pc-img"
              />
            </motion.div>
          </motion.div>
        </motion.div>

        <div className="pc-body">
          <div className="pc-head">
            <motion.span layoutId={`title-${proj.name}`} className="pc-title">
              {proj.name}
            </motion.span>
            <div className="pc-actions" style={{ opacity: closing ? 0 : 1, transition: "opacity 0.2s ease" }} onClick={event => event.stopPropagation()}>
              <a href={proj.github} target="_blank" rel="noreferrer" className="pc-btn" aria-label={`${proj.name} on GitHub`} title="GitHub">
                <GithubIcon size={16} />
              </a>
              <button type="button" className="pc-btn" aria-label="Open project" title="Full screen" onClick={open}>
                <ExpandIcon />
              </button>
            </div>
          </div>
          <motion.p layoutId={`description-${proj.name}`} className="pc-desc">
            {proj.description}
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
});

export function DesktopProjectPanel({ proj, closing, collapsed, source, lite = false, onClose, onExited }: {
  proj: Project;
  closing: boolean;
  collapsed: boolean;
  source: Rect | null;
  lite?: boolean;
  onClose: () => void;
  onExited: () => void;
}) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const onExitedRef = useRef(onExited);

  useEffect(() => {
    onCloseRef.current = onClose;
    onExitedRef.current = onExited;
  }, [onClose, onExited]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, []);

  const contentFade = {
    initial: { opacity: 0 },
    animate: { opacity: closing ? 0 : 1 },
    transition: { duration: closing ? 0.12 : 0.25, delay: closing ? 0 : 0.12 },
  };
  const panelClass = ["pj-panel", "pj-panel--morph", lite ? "pj-panel--lite" : "", closing ? "pj-panel--closing" : "", collapsed ? "pj-panel--collapsed" : ""]
    .filter(Boolean)
    .join(" ");
  const panelStyle =
    collapsed && source
      ? { position: "fixed" as const, left: source.left, top: source.top, width: source.width, height: source.height, margin: 0 }
      : undefined;

  return createPortal(
    <div className="pj-wrap">
      <motion.div
        layoutId={`card-${proj.name}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${proj.name} project details`}
        className={panelClass}
        style={panelStyle}
        onLayoutAnimationComplete={() => {
          if (collapsed) onExitedRef.current();
        }}
      >
        {lite ? (
          <>
            <div className="pj-left">
              <div className="pj-media">
                <Image src={proj.img} alt={proj.name} fill sizes="100vw" unoptimized={proj.img.endsWith(".svg")} className="pj-img" />
              </div>
              <div className="pj-actions">
                <motion.a {...contentFade} href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
                  <GithubIcon size={16} />
                  <span>View on GitHub</span>
                </motion.a>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label="Close"
                  className="pj-icon-btn"
                  style={{ opacity: closing ? 0 : 1, transition: "opacity 0.12s ease" }}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            <div className="pj-right">
              <div className="pj-head">
                <h2 className="pj-title">{proj.name}</h2>
              </div>
              <div className="pj-scroll">
                <p className="pj-desc">{proj.description}</p>
                <motion.span {...contentFade} className="pj-meta">Created: {proj.year}</motion.span>
                {proj.features.length > 0 && (
                  <motion.div {...contentFade} className="pj-stack">
                    <span className="pj-label">Features</span>
                    <ProjectFeatures features={proj.features} />
                  </motion.div>
                )}
                <motion.div {...contentFade} className="pj-stack">
                  <span className="pj-label">Stack</span>
                  <ProjectChips tags={proj.tags} isDark={isDark} />
                </motion.div>
              </div>
            </div>
          </>
        ) : (
          <>
        <div className="pj-left">
          <motion.div layoutId={`image-${proj.name}`} className="pj-media">
            <Image src={proj.img} alt={proj.name} fill sizes="440px" unoptimized={proj.img.endsWith(".svg")} className="pj-img" />
          </motion.div>
          <motion.div layout={!lite} {...contentFade} className="pj-stack">
            <span className="pj-label">Stack</span>
            <ProjectChips tags={proj.tags} isDark={isDark} />
          </motion.div>
          <motion.a layout={!lite} {...contentFade} href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
            <GithubIcon size={16} />
            <span>View on GitHub</span>
          </motion.a>
        </div>
        <div className="pj-right">
          <div className="pj-head">
            <motion.h2 layoutId={`title-${proj.name}`} className="pj-title">
              {proj.name}
            </motion.h2>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label="Close"
              className="pj-icon-btn"
              style={{ opacity: closing ? 0 : 1, transition: "opacity 0.12s ease" }}
            >
              <CloseIcon />
            </button>
          </div>
          <motion.p layoutId={`description-${proj.name}`} className="pj-desc">
            {proj.description}
          </motion.p>
          <motion.span layout={!lite} {...contentFade} className="pj-meta">
            Created: {proj.year}
          </motion.span>
          {proj.features.length > 0 && (
            <motion.div layout={!lite} {...contentFade} className="pj-stack">
              <span className="pj-label">Features</span>
              <ProjectFeatures features={proj.features} />
            </motion.div>
          )}
        </div>
          </>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

export function SimpleProjectModal({ proj, onClose }: { proj: Project; onClose: () => void }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [onClose]);

  return createPortal(
    <>
      <motion.div
        className="pj-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <div className="pj-wrap">
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${proj.name} project details`}
          className="pj-panel pj-panel--sheet"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <div className="pj-left">
            <div className="pj-media">
              <Image src={proj.img} alt={proj.name} fill sizes="100vw" unoptimized={proj.img.endsWith(".svg")} className="pj-img" />
            </div>
            <a href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
              <GithubIcon size={16} />
              <span>View on GitHub</span>
            </a>
          </div>
          <div className="pj-right">
            <div className="pj-head">
              <h2 className="pj-title">{proj.name}</h2>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="pj-icon-btn">
                <CloseIcon />
              </button>
            </div>
            <div className="pj-scroll">
              <p className="pj-desc">{proj.description}</p>
              <span className="pj-meta">Created: {proj.year}</span>
              <div className="pj-stack">
                <span className="pj-label">Stack</span>
                <ProjectChips tags={proj.tags} isDark={isDark} />
              </div>
              {proj.features.length > 0 && (
                <div className="pj-stack">
                  <span className="pj-label">Features</span>
                  <ProjectFeatures features={proj.features} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </>,
    document.body,
  );
}

export function ProjectStyles() {
  return (
    <style suppressHydrationWarning>{`
      .pc-card {
        display: flex; flex-direction: column; width: 100%; box-sizing: border-box; padding: 10px;
        border-radius: 16px; cursor: pointer; overflow: hidden; outline: none; -webkit-tap-highlight-color: transparent;
        background: #060708; border: 1px solid #121419;
      }
      .pc-card:focus-visible { border-color: var(--accent-line); }
      .pc-card:hover { box-shadow: 0 18px 34px -22px rgba(0, 0, 0, 0.55); }
      html.light .pc-card { background: #e9eaee; border-color: #d4d6dc; }
      .pc-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; border: 1px solid var(--border); background: #121212; }
      html.light .pc-frame { background: rgba(0,0,0,0.05); }
      .pc-frame-zoom { position: absolute; inset: 0; transform-origin: 50% 100%; will-change: transform; }
      .pc-frame-tilt { position: absolute; inset: 0; overflow: hidden; border-radius: 10px; box-shadow: 0 16px 30px -12px rgba(0,0,0,0.4); will-change: transform; }
      .pc-img { object-fit: cover; }
      .pc-body { width: 100%; padding: 12px 3px 4px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; }
      .pc-desc { margin: 0; font-family: ${SF}; font-size: 15px; line-height: 1.5; color: var(--text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .pc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .pc-title { display: inline-block; font-family: ${SF}; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; color: var(--text-primary); }
      .pc-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .pc-btn {
        width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
        color: var(--text-primary); background: transparent; border: 1px solid var(--border);
        cursor: pointer; text-decoration: none; transition: background 0.2s ease, border-color 0.2s ease;
      }
      .pc-btn:hover { background: color-mix(in srgb, var(--text-primary) 8%, transparent); border-color: var(--text-muted); }

      .pj-overlay { position: fixed; inset: 0; z-index: 9000; background: rgba(0,0,0,0.62); touch-action: none; }
      html.light .pj-overlay { background: rgba(15,23,42,0.32); }
      .pj-wrap { position: fixed; inset: 0; z-index: 9001; display: grid; place-items: center; padding: 16px; pointer-events: none; }
      .pj-panel {
        pointer-events: auto; position: relative; display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
        width: min(${PANEL_MAX_W}px, 100%); max-height: min(88vh, 740px); border-radius: 20px; overflow: hidden;
        background: var(--bg-card); border: 1px solid var(--border); box-shadow: 0 24px 48px -28px rgba(0,0,0,0.55);
      }
      .pj-panel--morph .pj-left, .pj-panel--morph .pj-right { overflow-y: auto; min-height: 0; }
      .pj-left { display: flex; flex-direction: column; gap: 14px; padding: 16px; min-width: 0; min-height: 0; }
      .pj-media { position: relative; width: 100%; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden; flex-shrink: 0; background: #121212; border: 1px solid var(--border); }
      html.light .pj-media { background: rgba(0,0,0,0.05); }
      .pj-img { object-fit: cover; }
      .pj-gh {
        display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; height: 40px; padding: 0 14px; border-radius: 12px;
        border: 1px solid var(--border); background: var(--bg-base); color: var(--text-primary);
        font-family: ${SF}; font-size: 14px; font-weight: 600; text-decoration: none;
      }
      .pj-right { display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; min-width: 0; min-height: 0; }
      .pj-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-shrink: 0; }
      .pj-title { margin: 0; font-family: ${SF}; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; color: var(--text-primary); }
      .pj-icon-btn {
        width: 32px; height: 32px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
        border: 1px solid var(--border); background: transparent; color: var(--text-primary); cursor: pointer;
      }
      .pj-scroll { display: flex; flex-direction: column; gap: 14px; min-height: 0; flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; }
      .pj-desc { margin: 0; font-family: ${SF}; font-size: 16px; line-height: 1.6; color: var(--text-secondary); }
      .pj-meta { font-family: ${SF}; font-size: 14px; color: var(--text-muted); }
      .pj-stack { display: flex; flex-direction: column; gap: 8px; }
      .pj-label { font-family: ${SF}; font-size: 14px; font-weight: 600; color: var(--text-primary); }
      .pj-tags { display: flex; flex-wrap: wrap; gap: 8px; }
      .pj-tag { display: inline-flex; align-items: center; gap: 6px; font-family: ${SF}; font-size: 13px; padding: 4px 10px; border-radius: 999px; color: var(--tag-text); background: var(--tag-bg); border: 1px solid var(--tag-border); }
      .pj-features { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
      .pj-features li { display: flex; gap: 10px; align-items: baseline; font-family: ${SF}; font-size: 14px; line-height: 1.55; color: var(--text-secondary); }
      .pj-bullet { width: 5px; height: 5px; border-radius: 50%; background: var(--text-muted); flex-shrink: 0; transform: translateY(-2px); }

      @media (max-width: 767px) {
        .pj-wrap { padding: 12px; }
        .pj-panel { display: flex; flex-direction: column; width: 100%; max-height: 88dvh; }
        .pj-left { flex: 0 0 auto; padding: 12px 12px 10px; gap: 10px; }
        .pj-media { aspect-ratio: 16 / 9; max-height: 36vh; }
        .pj-right { flex: 1 1 auto; min-height: 0; padding: 12px 16px 0; overflow: hidden; }
        .pj-scroll { padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
      }
      .pj-panel--closing { background: #060708; border-color: #121419; border-radius: 16px; transition: background 0.12s ease, border-color 0.12s ease, border-radius 0.12s ease; }
      html.light .pj-panel--closing { background: #e9eaee; border-color: #d4d6dc; }
      .pj-panel * { scrollbar-width: none; -ms-overflow-style: none; }
      .pj-panel *::-webkit-scrollbar { width: 0; height: 0; display: none; }
      .pj-panel--collapsed { display: flex !important; flex-direction: column; gap: 10px; padding: 10px; border-radius: 16px; background: #060708; border-color: #121419; }
      html.light .pj-panel--collapsed { background: #e9eaee; border-color: #d4d6dc; }
      .pj-panel--collapsed .pj-left, .pj-panel--collapsed .pj-right { display: contents; }
      .pj-panel--collapsed .pj-stack, .pj-panel--collapsed .pj-gh, .pj-panel--collapsed .pj-meta, .pj-panel--collapsed .pj-icon-btn { display: none !important; }
      .pj-panel--collapsed .pj-media { width: 100%; aspect-ratio: 16 / 9; max-height: none; border-radius: 16px; flex: none; }
      .pj-panel--collapsed .pj-head { padding: 0 3px; }
      .pj-panel--collapsed .pj-title { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; }
      .pj-panel--collapsed .pj-desc { padding: 0 3px 4px; font-size: 15px; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      html:not(.light) .pj-panel { background: #060708; border-color: #121419; }
      .pj-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; }
      .pj-panel--lite .pj-left, .pj-panel--lite .pj-right { overflow: hidden; }
      .pj-panel--lite .pj-scroll { scrollbar-width: thin; scrollbar-color: var(--text-muted) transparent; }
      .pj-panel--lite .pj-scroll::-webkit-scrollbar { display: block; width: 2px; height: 0; }
      .pj-panel--lite .pj-scroll::-webkit-scrollbar-track { background: transparent; }
      .pj-panel--lite .pj-scroll::-webkit-scrollbar-thumb { background: var(--text-muted); border-radius: 2px; }
      .pj-left, .pj-right { overscroll-behavior: contain; }
      .pj-overlay--blur { backdrop-filter: blur(10px) saturate(115%); -webkit-backdrop-filter: blur(10px) saturate(115%); }
    `}</style>
  );
}