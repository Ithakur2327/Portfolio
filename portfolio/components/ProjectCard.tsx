"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { motion, useInView, type MotionStyle } from "motion/react";
import Image from "next/image";
import type { Project } from "@/lib/projects-data";
import { TECH_MAP } from "@/lib/projects-data";
import { useTheme } from "./ThemeProvider";

/* Kept for older imports. The shared-layout morph does not need an origin rectangle. */
export type OriginRect = { left: number; top: number; width: number; height: number; scrollY: number; el: HTMLElement | null };

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";
const EASE = [0.22, 1, 0.36, 1] as const;
/* The shared morph: the list card and the open card move as one. */
const MORPH = { type: "spring" as const, stiffness: 330, damping: 40, mass: 0.8 };
/* The list card's own motion, as it was before: the frame pops flat when shown. */
const FRAME_SPRING = { type: "spring" as const, stiffness: 115, damping: 24, mass: 1 };
const TILT_TWEEN = { type: "tween" as const, duration: 1.05, ease: [0.16, 1, 0.3, 1] as const };
const HOVER_SPRING = { type: "spring" as const, stiffness: 260, damping: 22 };
const TAP_SPRING = { type: "spring" as const, stiffness: 400, damping: 25 };

export const cardLayoutId = (name: string) => `pj-card-${name}`;
const imageLayoutId = (name: string) => `pj-image-${name}`;
const titleLayoutId = (name: string) => `pj-title-${name}`;
const descLayoutId = (name: string) => `pj-desc-${name}`;

function techLogoSrc(tech: { logo: string; logoLight?: string }, isDark: boolean) {
  return !isDark && tech.logoLight ? tech.logoLight : tech.logo;
}

export const GithubIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);
export const ExternalIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
/* Full-screen icon: four corner arrows. */
const ExpandIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

function ProjectLinks({ proj, size }: { proj: Project; size: number }) {
  return (
    <>
      <a href={proj.live} target="_blank" rel="noreferrer" title="Live Demo" onClick={e => e.stopPropagation()} className="proj-icon-link" style={{ display: "flex", cursor: "pointer" }}>
        <ExternalIcon size={size} />
      </a>
      <a href={proj.github} target="_blank" rel="noreferrer" title="GitHub" onClick={e => e.stopPropagation()} className="proj-icon-link" style={{ display: "flex", cursor: "pointer" }}>
        <GithubIcon size={size} />
      </a>
    </>
  );
}

/* The list card, as it was before: a 16:9 frame that is tilted and small, and pops
   flat and full size when it is shown (hover on a mouse, the middle of the screen on touch).
   Its name, description, stack and icons sit below it. Only the morph is new. */
export function ProjectCard({ proj, index, visible, onOpen, imageSizes }: {
  proj: Project;
  index: number;
  visible: boolean;
  onOpen: (index: number) => void;
  imageSizes?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.6 });
  const [hovered, setHovered] = useState(false);
  const [fine, setFine] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const shown = fine ? hovered : inView;
  const open = () => onOpen(index);

  return (
    <motion.div
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
      transition={{ delay: visible ? 0.055 * index : 0, type: "spring", stiffness: 190, damping: 30, mass: 0.9 }}
      style={{ position: "relative", width: "100%", ["--acc" as string]: proj.accent } as MotionStyle}
    >
      <motion.div
        layoutId={cardLayoutId(proj.name)}
        transition={MORPH}
        className="pc-card"
        role="button"
        tabIndex={0}
        aria-label={`Open ${proj.name}`}
        onClick={open}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        whileHover={fine ? { scale: 1.02, transition: HOVER_SPRING } : undefined}
        whileTap={{ scale: 0.98, transition: TAP_SPRING }}
      >
        <motion.div layoutId={imageLayoutId(proj.name)} transition={MORPH} ref={frameRef} className="pc-frame">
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
            <motion.span layoutId={titleLayoutId(proj.name)} transition={MORPH} className="pc-title">
              {proj.name}
            </motion.span>
            <div className="pc-actions" onClick={e => e.stopPropagation()}>
              <button type="button" className="card-expand-btn" aria-label="Expand" title="Click to view" onClick={open}>
                <ExpandIcon />
              </button>
              <ProjectLinks proj={proj} size={20} />
            </div>
          </div>

          <motion.p layoutId={descLayoutId(proj.name)} transition={MORPH} className="pc-desc">
            {proj.description}
          </motion.p>

          <div className="pc-stack">
            <span className="pc-stack-label">Stack</span>
            <div className="pc-stack-row">
              {proj.tags.slice(0, 3).map(tag => {
                const tech = TECH_MAP[tag];
                if (!tech) return null;
                return (
                  <span key={tag} title={tag} className="pc-tech">
                    {/* eslint-disable-next-line @next/next/no-img-element -- tiny external SVG icon */}
                    <img src={techLogoSrc(tech, isDark)} alt={tag} width={24} height={24} decoding="async" />
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* The open card. It is the same element as the list card, seen larger. Closing
   (Escape, the close button, or a click outside) morphs it back into the list card. */
export function ProjectModal({ proj, onClose }: { proj: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.classList.add("modal-open");
    const cat = document.getElementById("oneko");
    if (cat) cat.style.display = "none";

    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);

    return () => {
      html.style.overflow = "";
      body.style.overflow = "";
      body.classList.remove("modal-open");
      if (cat) cat.style.display = "";
      window.removeEventListener("keydown", esc);
      window.clearTimeout(focusTimer);
    };
  }, [onClose]);

  return createPortal(
    <>
      <motion.div
        className="pj-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <div className="pj-wrap">
        <motion.div
          layoutId={cardLayoutId(proj.name)}
          role="dialog"
          aria-modal="true"
          aria-label={`${proj.name} project details`}
          className="pj-card"
          style={{ ["--acc" as string]: proj.accent } as CSSProperties}
          transition={MORPH}
        >
          <div className="pj-left">
            <motion.div layoutId={imageLayoutId(proj.name)} className="pj-media" transition={MORPH}>
              <Image
                src={proj.img}
                alt={proj.name}
                fill
                sizes="(max-width: 767px) 100vw, 44vw"
                unoptimized={proj.img.endsWith(".svg")}
                className="pj-img"
              />
            </motion.div>

            <motion.div
              className="pj-left-meta"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.16, duration: 0.35, ease: EASE } }}
            >
              <div className="pj-section">
                <span className="pj-label">Stack</span>
                <div className="pj-tags">
                  {proj.tags.map(tag => {
                    const tech = TECH_MAP[tag];
                    return (
                      <span key={tag} className="pj-tag">
                        {/* eslint-disable-next-line @next/next/no-img-element -- tiny external icon */}
                        {tech && <img src={techLogoSrc(tech, isDark)} alt="" width={14} height={14} decoding="async" />}
                        {tag}
                      </span>
                    );
                  })}
                </div>
              </div>
              <a href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
                <GithubIcon size={16} />
                <span>View on GitHub</span>
              </a>
            </motion.div>
          </div>

          <div className="pj-right">
            <div className="pj-head">
              <motion.h2 layoutId={titleLayoutId(proj.name)} className="pj-title" transition={MORPH}>
                {proj.name}
              </motion.h2>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="pj-close">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <motion.p
              layoutId={descLayoutId(proj.name)}
              className="pj-desc"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.3 } }}
              transition={MORPH}
            >
              {proj.description}
            </motion.p>

            <motion.div
              className="pj-body"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.35, ease: EASE } }}
            >
              <span className="pj-meta">Created: {proj.year}</span>
              {proj.features?.length > 0 && (
                <div className="pj-section">
                  <span className="pj-label">Features</span>
                  <ul className="pj-features">
                    {proj.features.map((feature, i) => (
                      <li key={i}>
                        <span style={{ color: proj.accent }}>•</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </>,
    document.body,
  );
}

/* Styles for the list card and the open card. Transforms and opacity only; no backdrop blur. */
export function ProjectStyles() {
  return (
    <style suppressHydrationWarning>{`
      .pc-card {
        display: flex; flex-direction: column; width: 100%; box-sizing: border-box; padding: 10px;
        border-radius: 16px; cursor: pointer; overflow: hidden; outline: none; -webkit-tap-highlight-color: transparent;
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 16%, #0c1016) 0%, #090c12 75%);
        border: 1px solid color-mix(in srgb, var(--acc) 35%, transparent);
      }
      .pc-card:focus-visible { border-color: var(--acc); }
      html.light .pc-card {
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 14%, #ffffff) 0%, #f5f7fb 80%);
        border-color: color-mix(in srgb, var(--acc) 45%, transparent);
      }
      .pc-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; border: 1px solid var(--border); background: #121212; }
      html.light .pc-frame { background: rgba(0,0,0,0.05); }
      .pc-frame-zoom { position: absolute; inset: 0; transform-origin: 50% 100%; will-change: transform; }
      .pc-frame-tilt { position: absolute; inset: 0; overflow: hidden; border-radius: 10px; box-shadow: 0 16px 30px -12px rgba(0,0,0,0.4); will-change: transform; }
      .pc-img { object-fit: cover; }
      .pc-body { width: 100%; padding: 12px 3px 4px; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; }
      .pc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .pc-title { font-family: ${SF}; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; color: var(--text-primary); }
      .pc-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
      .card-expand-btn { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; padding: 0; background: none; border: none; color: var(--text-muted); cursor: pointer; }
      .pc-desc { margin: 0; font-family: ${SF}; font-size: 16px; line-height: 1.5; color: var(--text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .pc-stack { width: 100%; display: flex; flex-direction: column; gap: 8px; }
      .pc-stack-label { font-family: ${SF}; font-size: 14px; font-weight: 600; color: var(--text-primary); }
      .pc-stack-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .pc-tech { display: flex; }
      .pc-tech img { display: block; width: 24px; height: 24px; object-fit: contain; }

      .pc-card {
        position: relative; display: flex; flex-direction: column; width: 100%; box-sizing: border-box;
        padding: 12px; border-radius: 18px; cursor: pointer; outline: none; overflow: hidden;
        -webkit-tap-highlight-color: transparent;
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 26%, #0b0e15) 0%, #07090e 72%);
        border: 1px solid color-mix(in srgb, var(--acc) 42%, transparent);
        box-shadow: 0 18px 36px -24px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.08);
        transition: border-color 0.25s ease;
      }
      .pc-card:focus-visible { border-color: var(--acc); }
      .pc-stage { position: relative; width: 100%; aspect-ratio: 16 / 10; perspective: 900px; }
      .pc-tilt { position: absolute; inset: 0; border-radius: 12px; overflow: hidden; box-shadow: 0 16px 30px -14px rgba(0,0,0,0.9); will-change: transform; }
      .pc-img { object-fit: cover; }
      .pc-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 4px 2px; }
      .pc-title { font-family: ${SF}; font-size: 17px; font-weight: 650; letter-spacing: -0.01em; color: #ffffff; }
      .pc-actions { display: flex; gap: 8px; }
      .pc-btn {
        width: 36px; height: 36px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
        color: #ffffff; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); cursor: pointer;
        text-decoration: none; transition: background 0.2s ease, border-color 0.2s ease;
      }
      .pc-btn:hover { background: color-mix(in srgb, var(--acc) 30%, transparent); border-color: var(--acc); }
      html.light .pc-card {
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 22%, #ffffff) 0%, #f4f6fa 80%);
        border-color: color-mix(in srgb, var(--acc) 55%, transparent);
        box-shadow: 0 14px 30px -22px rgba(30,41,59,0.4), inset 0 1px 0 #ffffff;
      }
      html.light .pc-title { color: #0f172a; }
      html.light .pc-btn { color: #0f172a; background: rgba(255,255,255,0.8); border-color: rgba(15,23,42,0.14); }

      .pj-overlay { position: fixed; inset: 0; z-index: 9000; background: rgba(0,0,0,0.6); }
      .pj-wrap { position: fixed; inset: 0; z-index: 9001; display: grid; place-items: center; padding: 16px; pointer-events: none; }
      .pj-card {
        pointer-events: auto; position: relative; display: grid; grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr);
        width: min(980px, 100%); max-height: min(88vh, 760px); border-radius: 20px; overflow: hidden;
        background: #07090e; border: 1px solid color-mix(in srgb, var(--acc) 40%, transparent);
        box-shadow: 0 30px 60px -28px rgba(0,0,0,0.9);
      }
      .pj-left { display: flex; flex-direction: column; gap: 16px; padding: 16px; min-width: 0; overflow-y: auto; }
      .pj-media { position: relative; width: 100%; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden; flex-shrink: 0; }
      .pj-img { object-fit: cover; }
      .pj-left-meta { display: flex; flex-direction: column; gap: 14px; }
      .pj-section { display: flex; flex-direction: column; gap: 8px; }
      .pj-label { font-family: ${SF}; font-size: 14px; font-weight: 600; color: #ffffff; }
      .pj-tags { display: flex; flex-wrap: wrap; gap: 8px; }
      .pj-tag { display: inline-flex; align-items: center; gap: 6px; font-family: ${SF}; font-size: 13px; padding: 4px 10px; border-radius: 999px; color: var(--tag-text); background: var(--tag-bg); border: 1px solid var(--tag-border); }
      .pj-gh {
        display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; padding: 9px 14px; border-radius: 12px;
        border: 1px solid color-mix(in srgb, var(--acc) 50%, transparent); background: color-mix(in srgb, var(--acc) 18%, transparent);
        color: #ffffff; font-family: ${SF}; font-size: 14px; font-weight: 600; text-decoration: none;
      }
      .pj-right { display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; min-width: 0; overflow-y: auto; overscroll-behavior: contain; }
      .pj-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .pj-title { margin: 0; font-family: ${SF}; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; color: #ffffff; }
      .pj-close { flex-shrink: 0; width: 32px; height: 32px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.06); color: #ffffff; display: flex; align-items: center; justify-content: center; cursor: pointer; }
      .pj-desc { margin: 0; font-family: ${SF}; font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.82); }
      .pj-body { display: flex; flex-direction: column; gap: 16px; }
      .pj-meta { font-family: ${SF}; font-size: 14px; color: rgba(255,255,255,0.55); }
      .pj-features { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
      .pj-features li { display: flex; gap: 8px; font-family: ${SF}; font-size: 14px; line-height: 1.55; color: rgba(255,255,255,0.8); }
      html.light .pj-card { background: #ffffff; }
      html.light .pj-title, html.light .pj-label { color: #0f172a; }
      html.light .pj-desc, html.light .pj-features li { color: #334155; }
      html.light .pj-meta { color: #64748b; }
      html.light .pj-close { color: #0f172a; background: rgba(15,23,42,0.05); border-color: rgba(15,23,42,0.14); }

      @media (max-width: 767px) {
        .pj-wrap { padding: 0; }
        .pj-card { grid-template-columns: minmax(0, 1fr); width: 100%; height: 100%; max-height: none; border-radius: 0; border: none; overflow-y: auto; }
        .pj-left, .pj-right { overflow: visible; }
        .pj-media { aspect-ratio: 16 / 11; }
      }
    `}</style>
  );
}