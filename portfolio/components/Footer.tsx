"use client";
import React from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, animate, useScroll } from "motion/react";
import { useTheme } from "./ThemeProvider";
import { SOCIAL_LINKS } from "./ui/SocialRow";
import { useReveal } from "./useReveal";
import { mq } from "@/lib/breakpoints";
import { NameSignature } from "./Signature";

const MONO = "'Geist Mono', monospace";

const VW = 3840, VH = 600, FONT_SIZE = 386;

function FluidGradientText({ text }: { text: string }) {
  const mouseXRaw = useMotionValue(VW / 2);
  const mouseX    = useSpring(mouseXRaw, { stiffness: 200, damping: 30, mass: 0.35 });

  const hollowOpacity = useMotionValue(1);
  const fillOpacity   = useMotionValue(0);
  const sweepOpacity  = useMotionValue(0);

  const { theme } = useTheme();
  const isDark = theme === "dark";

  const triggerFill = (relX: number) => {
    mouseXRaw.jump(relX * VW);
    animate(hollowOpacity, 0, { duration: 0.22, ease: "easeOut" });
    animate(fillOpacity,   1, { duration: 0.22, ease: "easeOut" });
    animate(sweepOpacity,  1, { duration: 0.22, ease: "easeOut" });
  };
  const triggerDrain = () => {
    animate(sweepOpacity,  0, { duration: 0.30, ease: [0.4, 0, 1, 1] });
    animate(fillOpacity,   0, { duration: 0.60, ease: [0.4, 0, 1, 1] });
    animate(hollowOpacity, 1, { duration: 0.60, ease: "easeIn", delay: 0.12 });
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    triggerFill((e.clientX - r.left) / r.width);
  };
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseXRaw.set(((e.clientX - r.left) / r.width) * VW);
  };
  const handleMouseLeave = () => triggerDrain();

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const t = e.touches[0];
    triggerFill((t.clientX - r.left) / r.width);
  };
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = e.touches[0];
    mouseXRaw.set(((t.clientX - r.left) / r.width) * VW);
  };
  const handleTouchEnd = () => triggerDrain();

  const strokeColor  = isDark ? "#00ffe0" : "#6d28d9";

  const baseStops = isDark
    ? [{ o: "0%", c: "#00463c" }, { o: "45%", c: "#00b89c" }, { o: "100%", c: "#00ffda" }]
    : [{ o: "0%", c: "#2e1065" }, { o: "45%", c: "#7c3aed" }, { o: "100%", c: "#c084fc" }];

  const brightColor  = isDark ? "#00ffda" : "#e879f9";
  const crystalEdge  = isDark ? "#ccfff7" : "#fae8ff";
  const midColor     = isDark ? "#00b89c" : "#7c3aed";
  const dimColor     = isDark ? "#001a14" : "#1e0345";

  const spread = VW * 0.26;
  const gx1 = useTransform(mouseX, v => v - spread);
  const gx2 = useTransform(mouseX, v => v + spread);

  // The glyphs sit low in their viewBox; this shifts the window so the ink is centred
  // both ways, and nudges it left so it sits on the panel's centre line.
  const LOGO_VIEW_X = 15;
  const LOGO_VIEW_Y = 156;
  const tl = VW; // the logotype spans the whole viewBox, edge to edge


  return (
    <div
      className="fgt-outer"
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div className="fgt-svg-wrap">
      <svg
        className="fgt-svg"
        viewBox={`${LOGO_VIEW_X} ${LOGO_VIEW_Y} ${VW} ${VH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fgt_base" x1="0" y1={VH} x2="0" y2="0" gradientUnits="userSpaceOnUse">
            {baseStops.map((s, i) => <stop key={i} offset={s.o} stopColor={s.c} />)}
          </linearGradient>

          <linearGradient id="fgt_crystal" x1="0" y1="0" x2={VW * 0.18} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor={crystalEdge} stopOpacity="0.55" />
            <stop offset="18%"  stopColor={brightColor}  stopOpacity="0.28" />
            <stop offset="55%"  stopColor={midColor}     stopOpacity="0.08" />
            <stop offset="100%" stopColor={dimColor}      stopOpacity="0" />
          </linearGradient>

          <motion.linearGradient
            id="fgt_sweep"
            x1={gx1} y1="0"
            x2={gx2} y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%"   stopColor={dimColor}     stopOpacity="0" />
            <stop offset="30%"  stopColor={midColor}     stopOpacity="0.3" />
            <stop offset="48%"  stopColor={brightColor}  stopOpacity="0.55" />
            <stop offset="50%"  stopColor={crystalEdge}  stopOpacity="0.65" />
            <stop offset="52%"  stopColor={brightColor}  stopOpacity="0.55" />
            <stop offset="70%"  stopColor={midColor}     stopOpacity="0.3" />
            <stop offset="100%" stopColor={dimColor}      stopOpacity="0" />
          </motion.linearGradient>
        </defs>

        <motion.text
          x="50%" y={VH}
          textAnchor="middle" dominantBaseline="auto"
          fill="none"
          stroke={strokeColor}
          strokeWidth="6"
          opacity={hollowOpacity}
          textLength={tl}
          lengthAdjust="spacingAndGlyphs"
          className="fgt-text"
        >
          {text}
        </motion.text>

        <motion.text
          x="50%" y={VH}
          textAnchor="middle" dominantBaseline="auto"
          fill="url(#fgt_base)"
          stroke="none"
          opacity={fillOpacity}
          textLength={tl}
          lengthAdjust="spacingAndGlyphs"
          className="fgt-text"
        >
          {text}
        </motion.text>

        <motion.text
          x="50%" y={VH}
          textAnchor="middle" dominantBaseline="auto"
          fill="url(#fgt_crystal)"
          stroke="none"
          opacity={sweepOpacity}
          textLength={tl}
          lengthAdjust="spacingAndGlyphs"
          className="fgt-text"
        >
          {text}
        </motion.text>

        <motion.text
          x="50%" y={VH}
          textAnchor="middle" dominantBaseline="auto"
          fill="url(#fgt_sweep)"
          stroke="none"
          opacity={sweepOpacity}
          textLength={tl}
          lengthAdjust="spacingAndGlyphs"
          className="fgt-text"
        >
          {text}
        </motion.text>
      </svg>
      </div>

    </div>
  );
}

// Footer — inside the 3D sections panel. Two columns (links | signature) divided
// by one hairline that runs the full height of the content, a hairline above and
// below, and nothing else. Layout inspired by ncdai/chanhdai.com (MIT).
export function Footer() {
  const { ref, revealClass } = useReveal<HTMLElementTagNameMap["footer"]>();
  const links = SOCIAL_LINKS.filter(link => link.href && link.key !== "mail");

  return (
    <>
      <style suppressHydrationWarning>{`
        .footer-root {
          position: relative;
          z-index: 1;
          width: 100%;
          padding-top: clamp(28px, 4vw, 56px);
        }
        .ft-frame { padding: 0; }
        .ft-box { position: relative; }
        .ft-top-line,
        .ft-bottom-line {
          width: 100%;
          height: 0.5px;
          background: var(--border);
        }

        .ft-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          align-items: stretch;
        }
        .ft-cell {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: clamp(14px, 2vw, 22px) clamp(18px, 3vw, 30px);
        }
        /* The one hairline between the two columns: the full height of the content. */
        .ft-cell + .ft-cell { border-left: 1px solid var(--border); }

        .ft-label {
          margin: 0;
          font-family: ${MONO};
          font-size: 10.5px;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-muted);
        }
        .ft-arrow {
          flex-shrink: 0;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* Links: one per row, with a little space between them. */
        .ft-social { display: flex; flex-direction: column; }
        .ft-social-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 9px 0;
          border-bottom: 1px solid var(--line);
          color: var(--text-primary);
          font-family: ${MONO};
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .ft-social-link:last-child { border-bottom: 0; }
        .ft-social-name { display: inline-flex; align-items: center; gap: 10px; }
        .ft-social-name svg { width: 15px; height: 15px; flex-shrink: 0; color: var(--text-muted); }
        .ft-social-link .ft-arrow { opacity: 0.4; }
        .ft-social-link:hover .ft-arrow { opacity: 1; transform: translateX(4px); }
        .ft-social-link:focus-visible, .ft-cta:focus-visible { outline: 2px solid #0abab5; outline-offset: 3px; }

        /* Get in touch: a solid block button, white on black and black on white. */
        .ft-cta {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 34px;
          padding: 0 12px;
          border-radius: 8px;
          background: var(--text-primary);
          color: var(--bg-base);
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.01em;
          text-decoration: none;
          box-shadow: inset 0 1px 0 var(--btn-hi), 0 2px 0 var(--btn-lip);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .ft-cta:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 var(--btn-hi), 0 4px 0 var(--btn-lip); }
        .ft-cta:hover .ft-arrow { transform: translateX(4px); }
        .ft-cta:active { transform: translateY(2px); box-shadow: inset 0 1px 0 var(--btn-hi), 0 1px 0 var(--btn-lip); }

        /* Approved by: the signature sits at the bottom of its column, and a
           hairline runs under it, exactly as wide as the signature. */
        .ft-sign-block {
          margin-top: auto;
          display: inline-flex;
          flex-direction: column;
          gap: 6px;
          width: min(100%, 210px);
        }
        .ft-signature {
          display: block;
          width: 100%;
          height: auto;
          color: var(--text-primary);
          overflow: visible;
        }
        .ft-sign-rule {
          display: block;
          width: 100%;
          height: 1px;
          background: var(--border);
        }

        /* The panel has no bottom edge of its own: its sides run down into the rule below. */
        .sections-panel .s3d__face {
          border-bottom: 0 !important;
          border-bottom-left-radius: 0 !important;
          border-bottom-right-radius: 0 !important;
          box-shadow: inset 0 1px 0 var(--s3d-hi) !important;
        }
        .sections-panel .s3d__wall { box-shadow: none !important; }
        .ft-footer-rule { margin-top: 0 !important; }

        /* Full-width rule that continues the panel's bottom edge. */
        .ft-footer-rule {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          height: 0.5px;
          background: var(--border);
        }

        /* IThakur.Dev below the panel: half of it sits hidden under the panel's
           edge, and it rises fully into view as the footer scrolls in. */
        .ft-logotype {
          position: relative;
          width: calc(100% + 40px);
          margin: 0 -20px;
          padding-bottom: 0;
          overflow: hidden;
        }
        .ft-logotype .fgt-outer {
          position: relative;
          left: auto;
          width: 100%;
          max-width: none;
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          opacity: 1;
        }
        .ft-logotype .fgt-svg-wrap { height: clamp(64px, 7.5vw, 120px); }
        .ft-logotype .fgt-svg { height: clamp(64px, 7.5vw, 120px); }

        /* ── Big pixel text base (unchanged) ── */
        .fgt-outer {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          cursor: crosshair;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
          -webkit-touch-callout: none;
          font-size: 0;
          line-height: 0;
        }
        .fgt-svg-wrap { position: relative; width: 100%; overflow: hidden; height: clamp(40px, 11.5vw, 158px); }
        .fgt-svg {
          display: block;
          position: absolute;
          left: 0;
          bottom: 0;
          width: 100%;
          height: clamp(56px, 16vw, 220px);
          vertical-align: bottom;
        }
        .fgt-text {
          font-family: 'Press Start 2P', 'Courier New', monospace;
          font-size: ${FONT_SIZE}px;
          font-weight: 400;
        }

        ${mq.mobile} {
          .ft-logotype { width: 100%; margin: 0; }
          .ft-cell { padding: 14px 14px 16px; gap: 10px; }
          .ft-social-link { justify-content: space-between; padding: 8px 0; }
          .ft-sign-block { width: min(100%, 150px); }
          .ft-cta { height: 32px; padding: 0 10px; font-size: 12px; }
        }
      `}</style>

      <footer id="site-footer-root" ref={ref} className={`footer-root ${revealClass}`}>
        <div className="ft-frame">
          <div className="ft-box">
            <div className="ft-top-line" aria-hidden="true" />

            <div className="ft-grid">
              <div className="ft-cell">
                <span className="ft-label">Connect</span>
                <nav className="ft-social" aria-label="Social links">
                  {links.map(link => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      title={link.label}
                      className="ft-social-link"
                    >
                      <span className="ft-social-name">
                        {link.icon}
                        <span>{link.label}</span>
                      </span>
                      <ArrowIcon />
                    </a>
                  ))}
                </nav>
                <Link href="/contact" className="ft-cta">
                  <span>Get in touch</span>
                  <ArrowIcon />
                </Link>
              </div>

              <div className="ft-cell ft-cell-sign">
                <span className="ft-label">Approved by</span>
                <div className="ft-sign-block">
                  <NameSignature className="ft-signature" label="Indresh Thakur" />
                  <span className="ft-sign-rule" aria-hidden="true" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </footer>
    </>
  );
}

function ArrowIcon() {
  return (
    <svg className="ft-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

/* IThakur.Dev below the 3D panel. Scroll-linked: at rest the lower half is hidden;
   it rises fully into view as the footer scrolls in, and sinks back when scrolling up. */
export function FooterLogotype() {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["50%", "0%"]);

  return (
    <>
      <div className="ft-footer-rule" aria-hidden="true" />
      <div className="ft-logotype" ref={ref}>
        <motion.div style={{ y }}>
          <FluidGradientText text="IThakur.Dev" />
        </motion.div>
      </div>
    </>
  );
}