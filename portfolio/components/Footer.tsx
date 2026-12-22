"use client";
import React from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, animate } from "motion/react";
import { useTheme } from "./ThemeProvider";
import { SOCIAL_LINKS } from "./ui/SocialRow";
import { useReveal } from "./useReveal";
import { mq } from "@/lib/breakpoints";
import { useIsMobile } from "@/lib/useBreakpoint";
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

  const strokeColor  = isDark ? "#00c8a8" : "#7c3aed";

  const baseStops = isDark
    ? [{ o: "0%", c: "#002e28" }, { o: "45%", c: "#007a65" }, { o: "100%", c: "#00e8c6" }]
    : [{ o: "0%", c: "#1e0345" }, { o: "45%", c: "#5b21b6" }, { o: "100%", c: "#a855f7" }];

  const brightColor  = isDark ? "#00ffda" : "#e879f9";
  const crystalEdge  = isDark ? "#ccfff7" : "#fae8ff";
  const midColor     = isDark ? "#00b89c" : "#7c3aed";
  const dimColor     = isDark ? "#001a14" : "#1e0345";

  const spread = VW * 0.26;
  const gx1 = useTransform(mouseX, v => v - spread);
  const gx2 = useTransform(mouseX, v => v + spread);

  const tl = VW * 0.945;

  const isMobile = useIsMobile();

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
        viewBox={`0 0 ${VW} ${VH}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio={isMobile ? "none" : "xMidYMid meet"}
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
          strokeWidth="3"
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

// Footer — full-width top hairline, stripe band, then three labelled cells:
// Connect, Contact and Approved by (signature + name). Then the big logotype.
// Layout inspired by ncdai/chanhdai.com (MIT).
export function Footer() {
  const { ref, revealClass } = useReveal<HTMLElementTagNameMap["footer"]>();
  const links = SOCIAL_LINKS.filter(link => link.href && link.key !== "mail");

  return (
    <>
      <style suppressHydrationWarning>{`
        /* ── Frame: full-width hairlines, stripe band, one row of three cells ── */
        /* Lives inside the sections' 3D panel: no full-bleed, no own background. */
        .footer-root {
          position: relative;
          z-index: 1;
          width: 100%;
          padding: 0 0 clamp(18px, 3vw, 40px);
        }
        /* Footer spans the whole 3D panel: its hairlines run edge to edge and the
           panel's own edges are the side lines. */
        .ft-frame {
          padding: 0;
          box-sizing: border-box;
        }
        .ft-box {
          position: relative;
        }
        .ft-top-line,
        .ft-logo-line {
          width: 100%;
          height: 0.5px;
          background: var(--border);
        }

        .ft-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-items: stretch;
          gap: 0;
          max-width: 760px;
          margin: 0 auto;
          padding: clamp(28px, 4vw, 52px) 0;
          border: 0;
        }
        .ft-cell {
          margin: 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 14px;
          padding: 0 clamp(20px, 4vw, 56px);
          background: transparent;
        }
        /* Hairline between Connect and Approved by, full height of the content. */
        .ft-cell + .ft-cell { border-left: 1px solid var(--border); }
        .ft-cell-sign { min-height: 120px; justify-content: center; gap: 10px; }

        .ft-label {
          margin: 0;
          font-family: ${MONO};
          font-size: 10.5px;
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-muted);
        }
        .ft-value {
          margin: 0;
          font-family: ${MONO};
          font-size: 13px;
          line-height: 1.55;
          color: var(--text-secondary);
        }
        .ft-arrow { flex-shrink: 0; transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }

        /* Connect: links one per row, arrow slides on hover. */
        .ft-social { display: flex; flex-direction: column; align-items: center; width: 100%; }
        .ft-social-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          max-width: 240px;
          padding: 10px 0;
          border-bottom: 1px solid var(--line);
          color: var(--text-primary);
          font-family: ${MONO};
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.2s ease;
        }
        .ft-social-link:last-child { border-bottom: 0; padding-bottom: 0; }
        .ft-social-name { display: inline-flex; align-items: center; gap: 10px; }
        .ft-social-name svg { width: 15px; height: 15px; color: var(--text-muted); transition: color 0.2s ease; }
        .ft-social-link .ft-arrow { opacity: 0.4; }
        .ft-social-link:hover .ft-arrow { opacity: 1; transform: translateX(4px); }
        .ft-social-link:hover .ft-social-name svg { color: #0abab5; }

        /* Approved by: the signature on its own. */
        .ft-sign-value { display: flex; flex-direction: column; align-items: center; }
        .ft-signature {
          display: block;
          width: 100%;
          max-width: 240px;
          height: auto;
          color: var(--text-primary);
          overflow: visible;
        }

        /* Get in touch: matte block button under the links. */
        .ft-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          max-width: 240px;
          height: 42px;
          margin-top: 6px;
          padding: 0 18px;
          border-radius: 10px;
          background: var(--text-primary);
          color: var(--bg-base);
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.01em;
          text-decoration: none;
          box-shadow: inset 0 1px 0 var(--btn-hi), 0 3px 0 var(--btn-lip);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .ft-cta:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 var(--btn-hi), 0 4px 0 var(--btn-lip); }
        .ft-cta:active { transform: translateY(2px); box-shadow: inset 0 1px 0 var(--btn-hi), 0 1px 0 var(--btn-lip); }
        .ft-cta:focus-visible { outline: 2px solid #0abab5; outline-offset: 3px; }
        .ft-cta .ft-arrow { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
        .ft-cta:hover .ft-arrow { transform: translateX(3px); }

        /* ── Big pixel text ── */
        .fgt-outer {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          margin-top: clamp(18px, 3vw, 40px);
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
        .fgt-line { display: block; width: 100%; height: 1px; background: var(--border); }
        .ft-logo-line {
          position: relative;
          left: 50%;
          margin: 0 0 0 -50vw;
          width: 100vw;
          height: 0.5px;
          background: var(--border);
        }

        ${mq.navCollapse} {
        }
        ${mq.mobile} {
          .ft-frame { padding: 0; }
          .ft-grid { grid-template-columns: minmax(0, 1fr); padding: 26px 0; }
          .ft-cell { padding: 0; }
          .ft-cell + .ft-cell { border-left: 0; border-top: 1px solid var(--border); margin-top: 26px; padding-top: 26px; }
          .ft-cell { padding: 0; }
          .ft-cell + .ft-cell {
            border-left: 0;
            border-top: 1px solid var(--border);
            margin-top: 28px;
            padding-top: 28px;
          }
          .ft-cell-sign { min-height: 0; }
          .ft-signature { max-width: 200px; }
        }

        ${mq.laptopUp} {
          .fgt-outer {
            position: static;
            left: auto;
            width: 100%;
            max-width: 1140px;
            margin: clamp(2px, 0.5vw, 6px) auto 0;
            padding: 0 32px;
            box-sizing: border-box;
          }
          .fgt-svg-wrap { height: clamp(60px, 13vw, 187px); }
          .fgt-svg { height: clamp(84px, 18vw, 260px); }
          .fgt-line {
            position: relative;
            left: 50%;
            margin-left: -50vw;
            width: 100vw;
            margin-top: -10px;
          }
        }
        /* IThakur.Dev sits below the 3D panel, after one full-width rule that
           touches the panel's bottom edge. It spans the viewport, left to right. */
        .ft-logotype {
          position: relative;
          width: 100%;
        }
        .ft-logotype-rule {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          height: 0.5px;
          background: var(--border);
        }
        .ft-logotype .fgt-outer {
          position: relative;
          left: auto;
          width: 100%;
          max-width: none;
          margin: clamp(8px, 1.4vw, 16px) 0 0;
          padding: 0;
          box-sizing: border-box;
          opacity: 0.3;
        }
      `}</style>

      <footer id="site-footer-root" ref={ref} className={`footer-root ${revealClass}`}>
        <div className="ft-frame">
          <div className="ft-box">
            <div className="ft-top-line" aria-hidden="true" />

            <dl className="ft-grid">
              <div className="ft-cell">
                <dt className="ft-label">Connect</dt>
                <dd className="ft-value" style={{ margin: 0 }}>
                  <nav className="ft-social" aria-label="Social links">
                    {links.map(link => (
                      <a
                        key={link.key}
                        href={link.href}
                        target={link.key === "mail" ? undefined : "_blank"}
                        rel={link.key === "mail" ? undefined : "noopener noreferrer"}
                        aria-label={link.label}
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
                </dd>
              </div>

              <div className="ft-cell ft-cell-sign">
                <dt className="ft-label">Approved by</dt>
                <dd className="ft-value ft-sign-value" style={{ margin: 0 }}>
                  <NameSignature className="ft-signature" label="Indresh Thakur" />
                </dd>
              </div>
            </dl>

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

/* IThakur.Dev below the 3D panel: a full-width rule, then the logotype. */
export function FooterLogotype() {
  return (
    <div className="ft-logotype">
      <div className="ft-logotype-rule" aria-hidden="true" />
      <FluidGradientText text="IThakur.Dev" />
    </div>
  );
}