"use client";

import { memo, useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { motion, useInView, type MotionStyle } from "motion/react";
import Image from "next/image";
import type { Project } from "@/lib/projects-data";
import { TECH_MAP } from "@/lib/projects-data";
import { useTheme } from "./ThemeProvider";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";
const PANEL_MAX_W = 960;
const CLOSE_FALLBACK_MS = 420;
const FRAME_SPRING = { type: "spring" as const, stiffness: 115, damping: 24, mass: 1 };
const TILT_TWEEN = { type: "tween" as const, duration: 1.05, ease: [0.16, 1, 0.3, 1] as const };
const HOVER_SPRING = { type: "spring" as const, stiffness: 260, damping: 22 };
const TAP_SPRING = { type: "spring" as const, stiffness: 400, damping: 25 };

export type Origin = { x: number; y: number; scale: number };

function originOf(rect: DOMRect): Origin {
  const panelW = Math.min(PANEL_MAX_W, window.innerWidth - 48);
  return {
    x: rect.left + rect.width / 2 - window.innerWidth / 2,
    y: rect.top + rect.height / 2 - window.innerHeight / 2,
    scale: Math.min(1, Math.max(0.2, rect.width / panelW)),
  };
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

export const ProjectCard = memo(function ProjectCard({ proj, index, visible, onOpen, imageSizes }: {
  proj: Project;
  index: number;
  visible: boolean;
  onOpen: (index: number, origin: Origin | null) => void;
  imageSizes?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.6 });
  const [hovered, setHovered] = useState(false);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const shown = fine ? hovered : inView;

  const open = () => {
    const rect = cardRef.current?.getBoundingClientRect();
    onOpen(index, rect ? originOf(rect) : null);
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
      transition={{ delay: visible ? 0.055 * index : 0, type: "spring", stiffness: 190, damping: 30, mass: 0.9 }}
      style={{ position: "relative", width: "100%" } as MotionStyle}
    >
      <motion.div
        ref={cardRef}
        data-pj-card={proj.name}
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
        onHoverEnd={() => setHovered(false)}
        whileHover={fine ? { scale: 1.02, transition: HOVER_SPRING } : undefined}
        whileTap={{ scale: 0.98, transition: TAP_SPRING }}
      >
        <div ref={frameRef} className="pc-frame">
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
        </div>

        <div className="pc-body">
          <div className="pc-head">
            <span className="pc-title">{proj.name}</span>
            <div className="pc-actions" onClick={event => event.stopPropagation()}>
              <a href={proj.github} target="_blank" rel="noreferrer" className="pc-btn" aria-label={`${proj.name} on GitHub`} title="GitHub">
                <GithubIcon size={16} />
              </a>
              <button type="button" className="pc-btn" aria-label="Open project" title="Full screen" onClick={open}>
                <ExpandIcon />
              </button>
            </div>
          </div>
          <p className="pc-desc">{proj.description}</p>
        </div>
      </motion.div>
    </motion.div>
  );
});

export function ProjectModal({ proj, origin, onClose }: { proj: Project; origin: Origin | null; onClose: () => void }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [mobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const requestClose = useCallback(() => setClosing(true), []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const previousOverflow = html.style.overflow;
    const cat = document.getElementById("oneko");
    const previousCat = cat?.style.display ?? "";
    html.style.overflow = "hidden";
    body.classList.add("modal-open");
    if (cat) cat.style.display = "none";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    return () => {
      html.style.overflow = previousOverflow;
      body.classList.remove("modal-open");
      if (cat) cat.style.display = previousCat;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [requestClose]);

  useEffect(() => {
    if (!closing) return;
    const fallback = window.setTimeout(onClose, CLOSE_FALLBACK_MS);
    return () => window.clearTimeout(fallback);
  }, [closing, onClose]);

  const state = closing ? "closing" : "open";
  const vars = (origin
    ? { "--ox": `${origin.x}px`, "--oy": `${origin.y}px`, "--os": `${origin.scale}` }
    : { "--ox": "0px", "--oy": "18px", "--os": "0.94" }) as CSSProperties;

  const chips = proj.tags.map(tag => {
    const tech = TECH_MAP[tag];
    return (
      <span key={tag} className="pj-tag">
        {tech && <img src={techLogoSrc(tech, isDark)} alt="" width={14} height={14} decoding="async" />}
        {tag}
      </span>
    );
  });

  return createPortal(
    <>
      <div className="pj-overlay" data-state={state} onClick={requestClose} />
      <div className="pj-wrap">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${proj.name} project details`}
          className={mobile ? "pj-panel pj-panel--sheet" : "pj-panel pj-panel--zoom"}
          data-state={state}
          style={vars}
          onAnimationEnd={(event: AnimationEvent<HTMLDivElement>) => {
            if (closing && event.target === event.currentTarget) onClose();
          }}
        >
          <div className="pj-left">
            <div className="pj-media">
              <Image src={proj.img} alt={proj.name} fill sizes="(max-width: 767px) 100vw, 440px" unoptimized={proj.img.endsWith(".svg")} className="pj-img" />
            </div>
            <a href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
              <GithubIcon size={16} />
              <span>View on GitHub</span>
            </a>
          </div>

          <div className="pj-right">
            <div className="pj-head">
              <h2 className="pj-title">{proj.name}</h2>
              <button ref={closeRef} type="button" onClick={requestClose} aria-label="Close" className="pj-icon-btn">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="pj-scroll">
              <p className="pj-desc">{proj.description}</p>
              <span className="pj-meta">Created: {proj.year}</span>
              <div className="pj-stack">
                <span className="pj-label">Stack</span>
                <div className="pj-tags">{chips}</div>
              </div>
              {proj.features.length > 0 && (
                <div className="pj-stack">
                  <span className="pj-label">Features</span>
                  <ul className="pj-features">
                    {proj.features.map((feature, i) => (
                      <li key={i}>
                        <span className="pj-bullet" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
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
        background: #0e0f12; border: 1px solid #1d1f24;
      }
      .pc-card:focus-visible { border-color: var(--text-muted); }
      html.light .pc-card { background: #e9eaee; border-color: #d4d6dc; }
      .pc-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; border: 1px solid var(--border); background: #121212; }
      html.light .pc-frame { background: rgba(0,0,0,0.05); }
      .pc-frame-zoom { position: absolute; inset: 0; transform-origin: 50% 100%; will-change: transform; }
      .pc-frame-tilt { position: absolute; inset: 0; overflow: hidden; border-radius: 10px; box-shadow: 0 16px 30px -12px rgba(0,0,0,0.4); will-change: transform; }
      .pc-img { object-fit: cover; }
      .pc-body { width: 100%; padding: 12px 3px 4px; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; }
      .pc-desc { margin: 0; font-family: ${SF}; font-size: 15px; line-height: 1.5; color: var(--text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .pc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .pc-title { font-family: ${SF}; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; color: var(--text-primary); }
      .pc-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .pc-btn {
        width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
        color: var(--text-primary); background: transparent; border: 1px solid var(--border);
        cursor: pointer; text-decoration: none; transition: background 0.2s ease, border-color 0.2s ease;
      }
      .pc-btn:hover { background: color-mix(in srgb, var(--text-primary) 8%, transparent); border-color: var(--text-muted); }

      .pj-overlay { position: fixed; inset: 0; z-index: 9000; background: rgba(0,0,0,0.62); animation: pj-fade-in 0.3s ease both; }
      html.light .pj-overlay { background: rgba(15,23,42,0.32); }
      .pj-overlay[data-state="closing"] { animation: pj-fade-out 0.3s ease both; }
      .pj-wrap { position: fixed; inset: 0; z-index: 9001; display: grid; place-items: center; padding: 16px; pointer-events: none; }
      .pj-panel {
        pointer-events: auto; position: relative; display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
        width: min(${PANEL_MAX_W}px, 100%); max-height: min(88vh, 740px); border-radius: 20px; overflow: hidden;
        background: var(--bg-card); border: 1px solid var(--border); box-shadow: 0 24px 48px -28px rgba(0,0,0,0.55);
        backface-visibility: hidden;
      }
      .pj-panel--zoom { animation: pj-zoom-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .pj-panel--zoom[data-state="closing"] { animation: pj-zoom-out 0.32s cubic-bezier(0.4, 0, 1, 1) both; }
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

      @keyframes pj-fade-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes pj-fade-out { from { opacity: 1; } to { opacity: 0; } }
      @keyframes pj-zoom-in {
        from { opacity: 0.4; transform: translate3d(var(--ox), var(--oy), 0) scale(var(--os)); }
        to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes pj-zoom-out {
        from { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        to { opacity: 0; transform: translate3d(var(--ox), var(--oy), 0) scale(var(--os)); }
      }
      @keyframes pj-sheet-in { from { transform: translate3d(0, 100%, 0); } to { transform: translate3d(0, 0, 0); } }
      @keyframes pj-sheet-out { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(0, 100%, 0); } }

      @media (max-width: 767px) {
        .pj-wrap { place-items: end stretch; padding: 0; }
        .pj-panel {
          display: flex; flex-direction: column; width: 100%; height: 92vh; height: 92dvh; max-height: 92vh; max-height: 92dvh;
          border-radius: 20px 20px 0 0; border-left: none; border-right: none; border-bottom: none; box-shadow: none;
        }
        .pj-panel--sheet { animation: pj-sheet-in 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .pj-panel--sheet[data-state="closing"] { animation: pj-sheet-out 0.3s cubic-bezier(0.4, 0, 1, 1) both; }
        .pj-left { flex: 0 0 auto; padding: 12px 12px 10px; gap: 10px; }
        .pj-media { aspect-ratio: 16 / 9; max-height: 36vh; }
        .pj-right { flex: 1 1 auto; min-height: 0; padding: 12px 16px 0; overflow: hidden; }
        .pj-scroll { padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
      }
    `}</style>
  );
}