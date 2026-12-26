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
/* One eased tween drives the morph: no spring overshoot, so it reads as smooth and even. */
const MORPH = { type: "tween" as const, duration: 0.6, ease: EASE };
/* The list card's own tilt, as it was: the frame pops flat when shown. */
const FRAME_SPRING = { type: "spring" as const, stiffness: 115, damping: 24, mass: 1 };
const TILT_TWEEN = { type: "tween" as const, duration: 1.05, ease: [0.16, 1, 0.3, 1] as const };
const HOVER_SPRING = { type: "spring" as const, stiffness: 260, damping: 22 };
const TAP_SPRING = { type: "spring" as const, stiffness: 400, damping: 25 };

export const cardLayoutId = (name: string) => `pj-card-${name}`;
const imageLayoutId = (name: string) => `pj-image-${name}`;
const titleLayoutId = (name: string) => `pj-title-${name}`;

function techLogoSrc(tech: { logo: string; logoLight?: string }, isDark: boolean) {
  return !isDark && tech.logoLight ? tech.logoLight : tech.logo;
}

export const GithubIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);
/* Full-screen icon: four corner arrows. */
const ExpandIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

/* The list card. Closed, it shows the tilted image, the name, and two square icon buttons:
   GitHub and full screen. Clicking it grows it into the open card, from the same place. */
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
              <a href={proj.github} target="_blank" rel="noreferrer" className="pc-btn" aria-label={`${proj.name} on GitHub`} title="GitHub">
                <GithubIcon size={16} />
              </a>
              <button type="button" className="pc-btn" aria-label="Open project" title="Full screen" onClick={open}>
                <ExpandIcon />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* The open card: the same element, seen larger. On a phone the image and the GitHub link stay
   fixed at the top, and only the rest of the content scrolls. Closing morphs it back. */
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

  const chips = (
    <>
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
    </>
  );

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
            <div className="pj-stack pj-stack-desk">
              <span className="pj-label">Stack</span>
              <div className="pj-tags">{chips}</div>
            </div>
            <a href={proj.github} target="_blank" rel="noreferrer" className="pj-gh">
              <GithubIcon size={16} />
              <span>View on GitHub</span>
            </a>
          </div>

          <div className="pj-right">
            <div className="pj-head">
              <motion.h2 layoutId={titleLayoutId(proj.name)} className="pj-title" transition={MORPH}>
                {proj.name}
              </motion.h2>
              <div className="pj-head-actions">
                <a href={proj.github} target="_blank" rel="noreferrer" className="pj-icon-btn" aria-label="GitHub" title="GitHub">
                  <GithubIcon size={16} />
                </a>
                <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="pj-icon-btn">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="pj-scroll">
            <motion.p
              className="pj-desc"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.3 } }}
            >
              {proj.description}
            </motion.p>

            <motion.div
              className="pj-body"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.35, ease: EASE } }}
            >
              <span className="pj-meta">Created: {proj.year}</span>
              <div className="pj-stack pj-stack-mob">
                <span className="pj-label">Stack</span>
                <div className="pj-tags">{chips}</div>
              </div>
              {proj.features?.length > 0 && (
                <div className="pj-stack">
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
          </div>
        </motion.div>
      </div>
    </>,
    document.body,
  );
}

/* Styles. Transforms and opacity only; no backdrop blur; nothing scrolls on the phone except the content. */
export function ProjectStyles() {
  return (
    <style suppressHydrationWarning>{`
      .pc-card {
        display: flex; flex-direction: column; width: 100%; box-sizing: border-box; padding: 10px;
        border-radius: 16px; cursor: pointer; overflow: hidden; outline: none; -webkit-tap-highlight-color: transparent;
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 8%, #0c1016) 0%, #080a0f 80%);
        border: 1px solid color-mix(in srgb, var(--acc) 18%, transparent);
      }
      .pc-card:focus-visible { border-color: var(--acc); }
      html.light .pc-card {
        background: linear-gradient(155deg, color-mix(in srgb, var(--acc) 6%, #ffffff) 0%, #f7f8fb 85%);
        border-color: color-mix(in srgb, var(--acc) 22%, transparent);
      }
      .pc-frame { position: relative; width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden; border: 1px solid var(--border); background: #121212; }
      html.light .pc-frame { background: rgba(0,0,0,0.05); }
      .pc-frame-zoom { position: absolute; inset: 0; transform-origin: 50% 100%; will-change: transform; }
      .pc-frame-tilt { position: absolute; inset: 0; overflow: hidden; border-radius: 10px; box-shadow: 0 16px 30px -12px rgba(0,0,0,0.4); will-change: transform; }
      .pc-img { object-fit: cover; }
      .pc-body { width: 100%; padding: 12px 3px 4px; box-sizing: border-box; }
      .pc-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .pc-title { font-family: ${SF}; font-size: 20px; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; color: var(--text-primary); }
      .pc-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .pc-btn {
        width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
        color: var(--text-primary); background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
        cursor: pointer; text-decoration: none; transition: background 0.2s ease, border-color 0.2s ease;
      }
      .pc-btn:hover { background: color-mix(in srgb, var(--acc) 16%, transparent); border-color: color-mix(in srgb, var(--acc) 50%, transparent); }
      html.light .pc-btn { background: rgba(255,255,255,0.75); border-color: rgba(15,23,42,0.12); }

      .pj-overlay { position: fixed; inset: 0; z-index: 9000; background: rgba(0,0,0,0.6); }
      .pj-wrap { position: fixed; inset: 0; z-index: 9001; display: grid; place-items: center; padding: 16px; pointer-events: none; }
      .pj-card {
        pointer-events: auto; position: relative; display: grid; grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr);
        width: min(980px, 100%); max-height: min(88vh, 760px); border-radius: 20px; overflow: hidden;
        background: #07090e; border: 1px solid color-mix(in srgb, var(--acc) 40%, transparent);
        box-shadow: 0 30px 60px -28px rgba(0,0,0,0.9);
      }
      .pj-left { display: flex; flex-direction: column; gap: 14px; padding: 16px; min-width: 0; min-height: 0; }
      .pj-media { position: relative; width: 100%; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden; flex-shrink: 0; background: #121212; }
      .pj-img { object-fit: cover; }
      .pj-stack { display: flex; flex-direction: column; gap: 8px; }
      .pj-stack-mob { display: none; }
      .pj-label { font-family: ${SF}; font-size: 14px; font-weight: 600; color: #ffffff; }
      .pj-tags { display: flex; flex-wrap: wrap; gap: 8px; }
      .pj-tag { display: inline-flex; align-items: center; gap: 6px; font-family: ${SF}; font-size: 13px; padding: 4px 10px; border-radius: 999px; color: var(--tag-text); background: var(--tag-bg); border: 1px solid var(--tag-border); }
      .pj-gh {
        display: inline-flex; align-items: center; gap: 8px; align-self: flex-start; padding: 9px 14px; border-radius: 12px;
        border: 1px solid color-mix(in srgb, var(--acc) 50%, transparent); background: color-mix(in srgb, var(--acc) 18%, transparent);
        color: #ffffff; font-family: ${SF}; font-size: 14px; font-weight: 600; text-decoration: none;
      }
      .pj-right { display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
      .pj-scroll { display: flex; flex-direction: column; gap: 14px; min-height: 0; }
      .pj-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .pj-head-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .pj-title { margin: 0; font-family: ${SF}; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; color: #ffffff; }
      .pj-icon-btn {
        width: 32px; height: 32px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
        border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.06); color: #ffffff; cursor: pointer; text-decoration: none;
      }
      .pj-desc { margin: 0; font-family: ${SF}; font-size: 16px; line-height: 1.6; color: rgba(255,255,255,0.82); }
      .pj-body { display: flex; flex-direction: column; gap: 16px; }
      .pj-meta { font-family: ${SF}; font-size: 14px; color: rgba(255,255,255,0.55); }
      .pj-features { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
      .pj-features li { display: flex; gap: 8px; font-family: ${SF}; font-size: 14px; line-height: 1.55; color: rgba(255,255,255,0.8); }
      html.light .pj-card { background: #ffffff; }
      html.light .pj-title, html.light .pj-label { color: #0f172a; }
      html.light .pj-desc, html.light .pj-features li { color: #334155; }
      html.light .pj-meta { color: #64748b; }
      html.light .pj-icon-btn { color: #0f172a; background: rgba(15,23,42,0.05); border-color: rgba(15,23,42,0.14); }
      html.light .pj-gh { color: #0f172a; }

      @media (min-width: 768px) {
        .pj-stack-mob { display: none; }
      }
      @media (max-width: 767px) {
        .pj-wrap { padding: 0; }
        .pj-card { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); width: 100%; height: 100%; max-height: none; border-radius: 0; border: none; }
        .pj-left { padding: 12px 12px 10px; gap: 10px; }
        .pj-media { aspect-ratio: 16 / 9; max-height: 38vh; }
        .pj-stack-desk { display: none; }
        .pj-stack-mob { display: flex; }
        .pj-right { padding: 14px 16px 0; overflow: hidden; }
        .pj-scroll { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
      }
    `}</style>
  );
}