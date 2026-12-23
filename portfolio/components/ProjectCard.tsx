"use client";
import { useRef, useEffect, useState, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useInView, useMotionValue, type MotionStyle } from "motion/react";
import Image from "next/image";
import type { Project } from "@/lib/projects-data";
import { TECH_MAP } from "@/lib/projects-data";
import { useTheme } from "./ThemeProvider";

type Rect = { left: number; top: number; width: number; height: number };
/* Where the card sat on screen when it was clicked (and the scroll position then). */
export type OriginRect = Rect & { scrollY: number; el: HTMLElement | null };

function captureOrigin(el: HTMLElement | null): OriginRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height, scrollY: window.scrollY, el };
}

const ZOOM_S = 0.46;
const CLOSE_S = 0.5;
const OPEN_EASE = [0.22, 1, 0.36, 1] as const;

const SF   = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";

function techLogoSrc(tech: { logo: string; logoLight?: string }, isDark: boolean) {
  return !isDark && tech.logoLight ? tech.logoLight : tech.logo;
}

const SPRING = { type: "spring" as const, stiffness: 280, damping: 30, mass: 0.8 };
const HOVER_SPRING = { type: "spring" as const, stiffness: 300, damping: 28, mass: 0.6 };
const TAP_SPRING = { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.5 };


export const GithubIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
  </svg>
);
export const ExternalIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
    <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);
const ExpandIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/>
    <line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
);

function ProjectLinks({ proj, size }: { proj: Project; size: number }) {
  return (
    <>
      <a
        href={proj.live} target="_blank" rel="noreferrer" title="Live Demo"
        onClick={e => e.stopPropagation()}
        className="proj-icon-link"
        style={{ display: "flex", cursor: "pointer" }}
      >
        <ExternalIcon size={size} />
      </a>
      <a
        href={proj.github} target="_blank" rel="noreferrer" title="GitHub"
        onClick={e => e.stopPropagation()}
        className="proj-icon-link"
        style={{ display: "flex", cursor: "pointer" }}
      >
        <GithubIcon size={size} />
      </a>
    </>
  );
}



export function ProjectCard({ proj, index, visible, isDesktop, isHidden, onOpen, imageSizes }: {
  proj: Project;
  index: number;
  visible: boolean;
  isDesktop: boolean;
  isHidden?: boolean;
  onOpen: (origin: OriginRect | null) => void;
  imageSizes?: string;
  scope?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.6 });
  const [hovered, setHovered] = useState(false);
  const wasHiddenRef = useRef(isHidden);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const cardRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const handleOpen = () => onOpen(captureOrigin(wrapRef.current));

  useEffect(() => {
    if (wasHiddenRef.current && !isHidden) {
      // This card is being revealed again — the parent only clears
      // isHidden once the modal that was covering it has fully finished
      // closing (see ProjectsGrid's onExitComplete), so by this point the
      // close animation is genuinely done. hovered may be stale (frozen
      // from whatever it was before the modal opened, since pointer
      // events were off the whole time it was hidden), so sync it to
      // where the mouse actually is right now rather than relying on a
      // mouseleave that may never fire.
      setHovered(cardRef.current?.matches(":hover") ?? false);
    }
    wasHiddenRef.current = isHidden;
  }, [isHidden]);

  const shown = isDesktop ? hovered : inView;


  return (
    <motion.div
      ref={wrapRef}
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 20 }}
      transition={{ delay: visible ? 0.055 * index : 0, type: "spring", stiffness: 190, damping: 30, mass: 0.9 }}
      style={{
        position: "relative",
        width: "100%",
        visibility: isHidden ? "hidden" : "visible",
        pointerEvents: isHidden ? "none" : undefined,
        ["--acc" as string]: proj.accent,
      } as MotionStyle}
    >
      <motion.div
        ref={cardRef}
        onClick={handleOpen}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        whileHover={isDesktop ? { scale: 1.02, transition: HOVER_SPRING } : undefined}
        whileTap={{ scale: 0.98, transition: TAP_SPRING }}
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          cursor: "pointer",
          overflow: "hidden",
          borderRadius: 14,
          willChange: "transform",
          WebkitTapHighlightColor: "transparent",
          touchAction: "manipulation",
        }}
      >
      <div style={{ width: "100%" }}>
        <motion.div
          ref={frameRef}
          transition={SPRING}
          style={{
            width: "100%", aspectRatio: "16 / 9", borderRadius: 16,
            position: "relative", overflow: "hidden",
            background: isDark ? "#121212" : "rgba(0,0,0,0.05)",
            border: "1px solid var(--border)",
          }}
        >
          <motion.div
            initial={false}
            animate={shown ? { scale: 1, y: 0 } : { scale: 0.8, y: "10%" }}
            transition={isDesktop
              ? { type: "spring", stiffness: 115, damping: 24, mass: 1 }
              : { type: "tween", duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", willChange: "transform" }}
          >
            <motion.div
              initial={false}
              animate={shown ? { rotate: 0 } : { rotate: -7 }}
              transition={isDesktop
                ? { type: "spring", stiffness: 115, damping: 24, mass: 1 }
                : { type: "tween", duration: 1.1, delay: shown ? 0.08 : 0, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: "absolute", inset: 0, overflow: "hidden",
                borderRadius: 10,
                boxShadow: "0 16px 30px -12px rgba(0,0,0,0.4)",
                willChange: "transform",
              }}
            >
              <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
                <Image
                  src={proj.img}
                  alt={proj.name}
                  fill
                  quality={88}
                  sizes={imageSizes ?? "(max-width: 599px) 94vw, min(48vw, 438px)"}
                  unoptimized={proj.img.endsWith(".svg")}
                  style={{ objectFit: "cover" }}
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div style={{ width: "100%", padding: "12px 3px", display: "flex", flexDirection: "column", gap: 16, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span
            style={{ fontSize: 20, fontWeight: 600, color: "var(--text-primary)", letterSpacing: "-0.01em", fontFamily: SF, lineHeight: 1.3 }}
          >
            {proj.name}
          </span>
          <div
            style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={handleOpen}
              className="card-expand-btn"
              aria-label="Expand"
              title="Click to view"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, padding: 0, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
            >
              <ExpandIcon />
            </button>
            <ProjectLinks proj={proj} size={20} />
          </div>
        </div>

        <p
          style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.5, margin: 0, fontFamily: SF, textAlign: "left", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
        >
          {proj.description}
        </p>

        <div
          style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}
        >
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", fontFamily: SF }}>
            Stack
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            {proj.tags.slice(0, 3).map(tag => {
              const tech = TECH_MAP[tag];
              if (!tech) return null;
              return (
                <div key={tag} title={tag} style={{ display: "flex" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny external SVG icon */}
                  <img
                    src={techLogoSrc(tech, isDark)}
                    alt={tag}
                    width={24}
                    height={24}
                    decoding="async"
                    style={{ objectFit: "contain", display: "block" }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
      </motion.div>

    </motion.div>
  );
}

export function ProjectModal({ proj, index, onClose, isDesktop, origin, onCloseStart }: { proj: Project; index: number; onClose: () => void; isDesktop: boolean; origin?: OriginRect | null; onCloseStart?: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const dashColor = index % 2 === 0
    ? `rgba(10,186,181,${isDark ? 0.35 : 0.65})`
    : `rgba(212,175,55,${isDark ? 0.35 : 0.65})`;
  const sheet = !isDesktop;
  const sheetTransition = { type: "spring" as const, stiffness: 280, damping: 30, mass: 0.85 };

  /* Open and close are one motion. The modal frame travels between the card's
     rectangle and its full size, its content fades out as it closes, and the card
     sits underneath, so the closing frame lands exactly on the card. */
  const mo = useMotionValue(0);
  const mf = useMotionValue(sheet ? 1 : 0);
  const mc = useMotionValue(sheet ? 1 : 0);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const msx = useMotionValue(1);
  const msy = useMotionValue(1);
  const originRef = useRef<OriginRect | null>(origin ?? null);
  const closingRef = useRef(false);

  useEffect(() => {
    const fade = animate(mo, 1, { duration: 0.2 });
    return () => fade.stop();
  }, [mo]);

  useLayoutEffect(() => {
    if (sheet) return;
    const modal = modalRef.current;
    const from = originRef.current;
    if (!modal || !from) { mf.set(1); mc.set(1); return; }
    const base = modal.getBoundingClientRect();
    if (!base.width || !base.height) { mf.set(1); mc.set(1); return; }
    mx.set(from.left - base.left);
    my.set(from.top - base.top);
    msx.set(from.width / base.width);
    msy.set(from.height / base.height);
    mf.set(1);
    mc.set(0);
    const controls = [
      animate(mx, 0, { duration: ZOOM_S, ease: OPEN_EASE }),
      animate(my, 0, { duration: ZOOM_S, ease: OPEN_EASE }),
      animate(msx, 1, { duration: ZOOM_S, ease: OPEN_EASE }),
      animate(msy, 1, { duration: ZOOM_S, ease: OPEN_EASE }),
      animate(mc, 1, { duration: 0.3, delay: ZOOM_S * 0.45, ease: "easeOut" }),
    ];
    return () => controls.forEach(c => c.stop());
  }, [sheet, mf, mc, mx, my, msx, msy]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    const modal = modalRef.current;
    const from = originRef.current;
    if (sheet || !modal || !from) {
      animate(mo, 0, { duration: 0.2 });
      window.setTimeout(onClose, 220);
      return;
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.classList.remove("modal-open");

    // The frame's un-transformed box (its transform origin is the top-left corner).
    const rect = modal.getBoundingClientRect();
    const sx = msx.get() || 1;
    const sy = msy.get() || 1;
    const baseLeft = rect.left - mx.get();
    const baseTop = rect.top - my.get();
    const baseWidth = rect.width / sx;
    const baseHeight = rect.height / sy;

    // The card's place right now.
    const live = from.el && from.el.isConnected ? from.el.getBoundingClientRect() : null;
    const cardLeft = live ? live.left : from.left;
    const cardTop = live ? live.top : from.top - (window.scrollY - from.scrollY);
    const cardWidth = live ? live.width : from.width;
    const cardHeight = live ? live.height : from.height;

    // 1. The content fades, and the frame shrinks onto the card's exact rectangle.
    animate(mc, 0, { duration: CLOSE_S * 0.3, ease: "easeIn" });
    animate(mx, cardLeft - baseLeft, { duration: CLOSE_S, ease: OPEN_EASE });
    animate(my, cardTop - baseTop, { duration: CLOSE_S, ease: OPEN_EASE });
    animate(msx, cardWidth / baseWidth, { duration: CLOSE_S, ease: OPEN_EASE });
    animate(msy, cardHeight / baseHeight, { duration: CLOSE_S, ease: OPEN_EASE });
    // 2. The card, already in place underneath, takes over as the frame fades out.
    window.setTimeout(() => onCloseStart?.(), CLOSE_S * 600);
    animate(mf, 0, { duration: CLOSE_S * 0.4, delay: CLOSE_S * 0.6, ease: "easeInOut" });
    animate(mo, 0, { duration: CLOSE_S });
    window.setTimeout(onClose, CLOSE_S * 1000 + 30);
  }, [sheet, onClose, onCloseStart, mo, mf, mc, mx, my, msx, msy]);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.classList.add("modal-open");
    const cat = document.getElementById("oneko");
    if (cat) cat.style.display = "none";

    const previouslyFocused = document.activeElement as HTMLElement | null;

    let focusTimer: ReturnType<typeof setTimeout>;
    const raf = requestAnimationFrame(() => {
      focusTimer = setTimeout(() => closeBtnRef.current?.focus(), 50);
    });

    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") requestClose(); };

    const trapFocus = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !modalRef.current) return;
      const focusables = modalRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };

    window.addEventListener("keydown", esc);
    window.addEventListener("keydown", trapFocus);
    const handler = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) requestClose();
    };
    const t = setTimeout(() => {
      document.addEventListener("mousedown", handler);
    }, 80);
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.classList.remove("modal-open");
      const cat = document.getElementById("oneko");
      if (cat) cat.style.display = "";
      window.removeEventListener("keydown", esc);
      window.removeEventListener("keydown", trapFocus);
      document.removeEventListener("mousedown", handler);
      cancelAnimationFrame(raf);
      clearTimeout(t);
      clearTimeout(focusTimer);
      previouslyFocused?.focus?.();
    };
  }, [requestClose]);

  const contentFade = sheet
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0, transition: { delay: 0.14, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
        exit: { opacity: 0, transition: { duration: 0.14 } },
      };

  const imageBlock = (
    <div className="pm-image-border" style={sheet ? { position: "sticky", top: 0, zIndex: 2 } : undefined}>
      <motion.div
        transition={SPRING}
        className="pm-image-frame"
        style={{ position: "relative" }}
      >
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Image
            src={proj.img}
            alt={proj.name}
            fill
            quality={88}
            sizes="(max-width: 767px) 100vw, min(45vw, 432px)"
            unoptimized={proj.img.endsWith(".svg")}
            style={{ objectFit: "cover" }}
          />
        </div>
      </motion.div>
    </div>
  );

  const linksAndStackBlock = (
    <motion.div className="pm-media-links" {...contentFade}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <ProjectLinks proj={proj} size={22} />
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", fontFamily: SF }}>
          Stack
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {proj.tags.map(tag => {
            const tech = TECH_MAP[tag];
            return (
              <span
                key={tag}
                className="pm-tag"
                style={{ color: "var(--tag-text)", background: "var(--tag-bg)", border: "1px solid var(--tag-border)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny external SVG icon */}
                {tech && <img src={techLogoSrc(tech, isDark)} alt={tag} width={15} height={15} decoding="async" style={{ objectFit: "contain", flexShrink: 0 }} />}
                {tag}
              </span>
            );
          })}
        </div>
      </div>
    </motion.div>
  );

  const infoBlock = (
    <motion.div className="pm-info-col" {...contentFade} style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2
            style={{ fontSize: 24, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em", fontFamily: SF, margin: 0, lineHeight: 1.25 }}
          >
            {proj.name}
          </h2>
          <span style={{ fontSize: 14, color: "var(--text-muted)", fontFamily: SF }}>
            Created: {proj.year}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          onClick={requestClose}
          aria-label="Close"
          style={{
            flexShrink: 0,
            width: 30, height: 30, borderRadius: "50%",
            background: "var(--bg-secondary)", border: "1px solid var(--border)",
            color: "var(--text-secondary)", display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <p
        style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.625, margin: 0, fontFamily: SF }}
      >
        {proj.description}
      </p>

      {proj.features?.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", fontFamily: SF }}>
            Features
          </span>
          <ul style={{ display: "flex", flexDirection: "column", gap: 8, margin: 0, padding: 0, listStyle: "none" }}>
            {proj.features.map((feature, i) => (
              <li
                key={i}
                style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55, fontFamily: SF }}
              >
                <span style={{ color: proj.accent, marginTop: 1 }}>•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );

  const content = (
    <>
      <motion.div
        onClick={requestClose}
        className="pm-overlay"
        style={{
          position: "fixed", inset: 0, zIndex: 9000, opacity: mo,
          background: "rgba(0,0,0,0.55)",
          willChange: "opacity",
        }}
      />

      <div style={{ position: "fixed", inset: 0, zIndex: 9001, display: "grid", alignItems: sheet ? "end" : "center", justifyItems: sheet ? "stretch" : "center", padding: sheet ? 0 : 16, pointerEvents: "none" }}>
        <motion.div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${proj.name} project details`}
          initial={sheet ? { opacity: 0, y: "100%", scale: 0.97 } : false}
          animate={sheet ? { opacity: 1, y: "0%", scale: 1 } : undefined}
          exit={sheet ? { opacity: 0, y: "100%", scale: 0.97 } : undefined}
          transition={sheet ? sheetTransition : undefined}
          className="pm-shell"
          style={{
            pointerEvents: "auto",
            width: "100%", maxWidth: 960,
            cursor: "default",
            borderRadius: sheet ? "16px 16px 0 0" : 16,
            boxShadow: "0 12px 28px -8px rgba(0,0,0,0.45)",
            overflow: "hidden",
            willChange: "transform, opacity",
            ...(sheet ? {} : { x: mx, y: my, scaleX: msx, scaleY: msy, opacity: mf, transformOrigin: "0 0" }),
            ["--pm-dash" as string]: dashColor,
          } as MotionStyle}
        >
          <motion.div style={{ opacity: mc, display: "block" }}>
          <div className="pm-body">
          {sheet ? (
            <>
              {imageBlock}
              <div className="pm-sheet-scroll">
                {linksAndStackBlock}
                {infoBlock}
              </div>
            </>
          ) : (
            <>
              <div className="pm-media-col">
                {imageBlock}
                {linksAndStackBlock}
              </div>
              {infoBlock}
            </>
          )}
          </div>
          </motion.div>
        </motion.div>
      </div>
    </>
  );

  return createPortal(content, document.body);
}