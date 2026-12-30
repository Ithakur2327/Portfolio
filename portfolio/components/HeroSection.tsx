"use client";
import { useEffect, useState } from "react";
import StrokeText from "./StrokeText";
import { DotJoin } from "./DotBackground";
import { usePdfModal } from "./PdfViewerModal";
import { HeroActionButtons } from "./HeroActionButtons";
import { SocialRow } from "./ui/SocialRow";
import { mq } from "@/lib/breakpoints";
import { whenIdle } from "@/lib/idle";

const NAME = "Indresh Thakur";
const NAME_REPLAY_SECONDS = 120; // the name re-draws itself every 2 minutes
const NAME_PLAY_ON_LOAD = true; // false → first draw happens only after the first 2 minutes

/**
 * The h1's text, drawn with the StrokeText outline animation and drawn again
 * every 2 minutes. Same font / size / baseline as plain text, so nothing shifts.
 * On the very first visit it waits until the intro has finished.
 */
function AnimatedName() {
  const [mounted, setMounted] = useState(false);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    const intro = document.documentElement.classList.contains("intro-active");
    setHold(intro);
    // mount the SVG once the browser is idle (≤ 0.25s), never inside the hydration task
    const cancel = whenIdle(() => setMounted(true), 250);
    if (!intro) return cancel;
    const done = () => setHold(false);
    window.addEventListener("intro:complete", done, { once: true });
    if (!document.documentElement.classList.contains("intro-active")) done();
    return () => {
      cancel();
      window.removeEventListener("intro:complete", done);
    };
  }, []);

  // Server HTML + first paint: the real text (for SEO / no-JS), kept invisible so
  // there is never a flash of plain text right before the drawing starts.
  if (!mounted) return <span className="name-plain">{NAME}</span>;

  return (
    <StrokeText
      text={NAME}
      fluid
      hold={hold}
      fontSize={100}
      fontFamily="inherit"
      fontWeight="inherit"
      letterSpacing={2}
      strokeColor="#0abab5"
      strokeWidth={2}
      dashScale={4}
      drawDuration={1.6}
      fillDelay={0.2}
      stagger={0.05}
      startDelay={NAME_PLAY_ON_LOAD ? 0 : NAME_REPLAY_SECONDS}
      replayEvery={NAME_REPLAY_SECONDS}
    />
  );
}

const SENTENCES = [
  "AI Software Engineer",
  "Open Source Contributor",
  "Competitive Programmer",
  "Code · Create · Innovate",
];

function FlipSentences() {
  const [idx, setIdx] = useState(0);
  const [anim, setAnim] = useState<"in" | "out">("in");
  useEffect(() => {
    const t = setInterval(() => {
      setAnim("out");
      setTimeout(() => {
        setIdx(i => (i + 1) % SENTENCES.length);
        setAnim("in");
      }, 280);
    }, 2500);
    return () => clearInterval(t);
  }, []);
  return (
    <span
      key={idx}
      className={`fs-${anim}`}
      style={{ display: "block", fontFamily: "'Geist Mono',monospace", fontSize: 14.5, lineHeight: 1.15 }}
    >
      <span className="subtitle-shine">{SENTENCES[idx]}</span>
    </span>
  );
}

/* ── Live IST time: the digits and the analog watch both follow the clock ── */

// India has no daylight saving time, so a fixed +05:30 offset is exact.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

type IstTime = { h: number; m: number; s: number };

function useIstTime(): IstTime | null {
  const [time, setTime] = useState<IstTime | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date(Date.now() + IST_OFFSET_MS);
      setTime({ h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds() });
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

const two = (n: number) => String(n).padStart(2, "0");

/** A watch face whose hands sit at the current IST time. */
function AnalogClock({ time }: { time: IstTime | null }) {
  const hour = time ? ((time.h % 12) + time.m / 60) * 30 : 0;
  const minute = time ? (time.m + time.s / 60) * 6 : 0;
  const second = time ? time.s * 6 : 0;
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      {[0, 90, 180, 270].map(a => (
        <line key={a} x1="12" y1="3.6" x2="12" y2="5" strokeWidth={1.6} transform={`rotate(${a} 12 12)`} />
      ))}
      <line x1="12" y1="12" x2="12" y2="7.2" strokeWidth={2.2} transform={`rotate(${hour} 12 12)`} />
      <line x1="12" y1="12" x2="12" y2="4.6" transform={`rotate(${minute} 12 12)`} />
      <line x1="12" y1="12" x2="12" y2="5.6" stroke="#0abab5" strokeWidth={1} transform={`rotate(${second} 12 12)`} />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IBox({ color, children }: { color?: string; children: React.ReactNode }) {
  const iconColor = color ?? "var(--text-primary)";
  return (
    <div
      className="h-info-icon"
      style={{
        position: "relative",
        width: 34,
        height: 34,
        borderRadius: 8,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: iconColor,
        flexShrink: 0,
      }}
    >
      {children}
    </div>
  );
}

function Row({
  icon,
  href,
  newTab,
  onClick,
  children,
}: {
  icon: React.ReactNode;
  href?: string;
  newTab?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const base: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 14,
    fontFamily: "'Geist Mono',monospace",
    fontSize: 15,
    fontWeight: 600,
    color: "var(--text-primary)",
    textDecoration: "none",
  };
  if (onClick)
    return (
      <button
        type="button"
        onClick={onClick}
        className="hero-link-hover"
        style={{
          ...base,
          cursor: "pointer",
          transition: "opacity 0.15s",
          background: "none",
          border: "none",
          padding: 0,
          font: "inherit",
          textAlign: "left",
          width: "100%",
        }}
      >
        {icon}
        <span style={{ borderBottom: "1px solid rgba(128,128,128,0.2)" }}>{children}</span>
      </button>
    );
  if (href)
    return (
      <a
        href={href}
        target={newTab ? "_blank" : undefined}
        rel="noreferrer"
        className="hero-link-hover"
        style={{ ...base, cursor: "pointer", transition: "opacity 0.15s" }}
      >
        {icon}
        <span style={{ borderBottom: "1px solid rgba(128,128,128,0.2)" }}>{children}</span>
      </a>
    );
  return (
    <div style={{ ...base }}>
      {icon}
      <span>{children}</span>
    </div>
  );
}

function ClockRow() {
  const time = useIstTime();
  return (
    <Row icon={<IBox color="#f59e0b"><AnalogClock time={time} /></IBox>}>
      <span className="h-clock">
        {time ? (
          <>
            {two(time.h % 12 || 12)}
            <span className="clock-colon" aria-hidden="true">:</span>
            {two(time.m)} {time.h < 12 ? "AM" : "PM"} IST
          </>
        ) : (
          "--:-- IST"
        )}
      </span>
    </Row>
  );
}

function VerifiedBadge({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className} fill="#0abab5" aria-label="Verified" role="img">
      <path d="M15.616 3.268L12 .186L8.383 3.268l-4.737.378l-.378 4.737L.186 12l3.082 3.617l.378 4.737l4.737.378l3.616 3.082l3.617-3.082l4.737-.378l.378-4.737L23.813 12l-3.082-3.617l-.378-4.737zM11 16.414L6.585 12L8 10.586l3 3l5.5-5.5L17.914 9.5z" />
    </svg>
  );
}

const CW = "var(--content-width-inset)";

export function HeroSection({ avatarVersion, children }: { avatarVersion?: string; children?: React.ReactNode } = {}) {
  const { openPdf } = usePdfModal();

  const BG = "var(--bg-base)";
  const B = "1px solid var(--border)";
  const av = avatarVersion ? `?v=${avatarVersion}` : "";

  return (
    <>
      <style suppressHydrationWarning>{`
        @keyframes fsIn  { from{transform:translateY(7px);opacity:0} to{transform:none;opacity:1} }
        @keyframes fsOut { from{transform:none;opacity:1} to{transform:translateY(-7px);opacity:0} }
        @keyframes clock-colon-blink {
          0%, 49.9% { opacity:1; }
          50%, 100% { opacity:0; }
        }

        .fs-in  { animation: fsIn  0.28s cubic-bezier(0.16,1,0.3,1) forwards }
        .fs-out { animation: fsOut 0.22s ease-in forwards }
        .clock-colon {
          display:inline-block;
          line-height:1;
          vertical-align:baseline;
          animation:clock-colon-blink 1s steps(1,end) infinite;
        }
        .h-clock { font-family:'Geist Mono',monospace; font-variant-numeric:tabular-nums; white-space:nowrap; }
        @media (prefers-reduced-motion: reduce) {
          .clock-colon { animation:none; }
        }

        .subtitle-shine {
          background: linear-gradient(
            100deg,
            var(--text-muted) 32%,
            var(--text-secondary) 44%,
            var(--text-primary) 50%,
            var(--text-secondary) 56%,
            var(--text-muted) 68%
          );
          background-size: 220% auto;
          background-repeat: no-repeat;
          background-color: var(--text-muted);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          font-weight: 600;
          animation: shimmer 3.4s ease-in-out 1 reverse forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .subtitle-shine { animation: none; }
        }

        /* Rule under the avatar box. */
        .hero-profile-rule {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          height: 1px;
          background: var(--border);
        }

        /* ── Profile: avatar, name and the full-width rule above it ── */
        .h-profile {
          display: flex;
          flex-direction: row;
          align-items: stretch;
          overflow: hidden;
          min-height: 140px;
          --h-avatar-w: 121px;
        }
        .h-full-divider { width: 100%; }

        .h-avatar {
          width: 120px;
          min-width: 120px;
          height: 120px;
          min-height: 120px;
          position: relative;
          align-self: center;
          flex-shrink: 0;
          overflow: hidden;
          padding: 0;
          border-radius: 50%;
          background-color: var(--bg-base);
          isolation: isolate;
        }
        /* The portrait fills the circle edge to edge, so no square edge of the image shows inside the ring. */
        .h-avatar::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: url(/avatar-dark.webp${av}) 50% 0 / 100% auto no-repeat;
          background-color: #030303;
        }
        html.light .h-avatar::before {
          background-image: url(/avatar-light.webp${av});
          background-color: #65bde0;
          filter: brightness(0.94) saturate(1.04);
        }
        /* A crisp, even ring drawn on top of the portrait. */
        .h-avatar::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px solid var(--border);
          pointer-events: none;
        }
        .name-plain { opacity: 0; }
        .h-nameblock {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          min-width: 0;
        }

        .h-name-row {
          display: flex;
          align-items: baseline;
          gap: 10px;
        }
        .h-verified-badge {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          cursor: default;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .h-verified-badge:hover { transform: rotate(360deg); }

        /* ── Info: a square cut through the panel, joined on both sides ── */
        .h-info-zone { position: relative; --side: clamp(14px, 3.6vw, 40px); padding: 18px 0; }
        /* Dots only beside the info section, outside the column: exactly as tall as the info section. */
        .h-info-zone::before,
        .h-info-zone::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          width: 60vw;
          pointer-events: none;
          background-image: radial-gradient(circle at center, var(--pattern-dot) 0.85px, transparent 1.15px);
          background-size: 4.5px 4.5px;
          background-position: center;
        }
        .h-info-zone::before { left: calc(100% + 1px); }
        .h-info-zone::after { right: calc(100% + 1px); }
        .h-info-stage {
          position: relative;
          box-sizing: border-box;
          width: calc(100% - 2 * var(--side));
          margin: 0 auto;
          border: 1px solid var(--border);
          border-radius: 0;
          background: #000;
        }
        .h-info-box { position: relative; z-index: 1; }
        html.light .h-info-stage { background: transparent; }

        /* Info tiles: static, matte and crisp, with no idle or hover animation. */
        .h-info-icon {
          position: relative;
          overflow: hidden;
          background: transparent;
          border: 1px solid var(--border);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.10), 0 2px 0 rgba(0,0,0,0.5);
          transition: border-color 0.2s ease;
        }
        html.light .h-info-icon {
          box-shadow: inset 0 1px 0 #ffffff, 0 1px 0 rgba(15,23,42,0.10);
        }
        .h-info-icon svg {
          width: 18px;
          height: 18px;
          display: block;
          stroke-width: 2;
          shape-rendering: geometricPrecision;
        }
        .hero-link-hover:hover .h-info-icon {
          border-color: color-mix(in srgb, var(--text-primary) 40%, var(--border));
        }
        @media (prefers-reduced-motion: reduce) {
          .h-info-icon { transition: none; }
        }

        .h-info-pad {
          position: relative;
          --info-col-gap: 44px;
          --info-pad-l: 18px;
          --info-pad-r: 18px;
        }
        .h-info-pad::before {
          content: "";
          position: absolute;
          top: 0; bottom: 0; left: 50%;
          transform: translateX(-50%);
          border-left: 1px dashed var(--border);
          pointer-events: none;
        }
        .h-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          grid-template-rows: repeat(3, auto);
          grid-auto-flow: column;
          align-items: center;
          column-gap: var(--info-col-gap);
          row-gap: 12px;
        }
        .h-grid > :nth-child(-n+3) { padding-left: var(--info-pad-l); }
        .h-grid > :nth-child(n+4) { padding-left: var(--info-pad-r); }

        .h-social {
          display: flex;
          flex-direction: row;
          justify-content: flex-start;
          padding: 14px 22px 14px 40px;
        }

        .h-info-actions { margin-top: 18px; }

        ${mq.tabletThroughLaptopNarrow} {
          .h-profile { --h-avatar-w: calc(clamp(180px, 27vw, 248px) + 1px); }
          .h-avatar {
            width: clamp(180px, 27vw, 248px) !important;
            min-width: clamp(180px, 27vw, 248px) !important;
            height: clamp(180px, 27vw, 248px) !important;
            min-height: clamp(180px, 27vw, 248px) !important;
            border-radius: 50% !important;
          }
          .h-nameblock h1 {
            font-size: clamp(27px, 5vw, 47px) !important;
            font-weight: 800 !important;
            line-height: 1 !important;
            letter-spacing: 0.02em !important;
          }
          .h-name-row { gap: 8px !important; }
          .h-verified-badge { width: clamp(18px, 3.6vw, 25px) !important; height: clamp(18px, 3.6vw, 25px) !important; }
          .h-nameblock { padding: 0 8px !important; }
          .h-full-divider {
            width: calc(100% + 16px);
            margin-left: -8px;
          }
          .h-nameblock > div:nth-child(2) {
            padding-top: 14px !important;
            margin-bottom: 0 !important;
          }
          .h-nameblock .fs-in,
          .h-nameblock .fs-out { font-size: 16px !important; }
          .h-info-pad {
            padding: 20px 28px 18px !important;
            --info-col-gap: 60px;
          }
          .h-grid { gap: 14px 60px !important; }
          .h-info-pad .h-grid > div > div:first-child,
          .h-info-pad .h-grid > a > div:first-child {
            width: 36px !important; height: 36px !important; border-radius: 9px !important;
          }
          .h-info-pad .h-grid > div,
          .h-info-pad .h-grid > a { font-size: 15px !important; gap: 16px !important; }
          .h-social { padding: 16px 26px 16px 46px !important; justify-content: flex-start !important; }
          .h-profile { min-height: calc(clamp(200px, 29vw, 270px) + 6px) !important; }
        }

        ${mq.laptopNarrow} {
          .h-profile {
            min-height: calc(clamp(198px, 22vw, 225px) + 6px) !important;
            --h-avatar-w: calc(clamp(148px, 16vw, 166px) + 1px);
          }
          .h-avatar {
            width: clamp(148px, 16vw, 166px) !important;
            min-width: clamp(148px, 16vw, 166px) !important;
            height: clamp(148px, 16vw, 166px) !important;
            min-height: clamp(148px, 16vw, 166px) !important;
          }
          .h-nameblock h1 {
            font-size: clamp(25px, 3.2vw, 36px) !important;
            font-weight: 800 !important;
            line-height: 1 !important;
          }
          .h-verified-badge { width: 25px !important; height: 25px !important; }
          .h-name-row { gap: 8px !important; }
          .h-nameblock > div:nth-child(2) { margin-bottom: -1px !important; }
          .h-info-pad { padding: 22px 32px 20px !important; }
        }

        ${mq.laptopWide} {
          .h-profile {
            --h-avatar-w: calc(clamp(118px, calc(320px - 12.8vw), 166px) + 1px);
            min-height: calc(clamp(118px, calc(320px - 12.8vw), 166px) + 20px);
          }
          .h-avatar {
            width: clamp(118px, calc(320px - 12.8vw), 166px) !important;
            min-width: clamp(118px, calc(320px - 12.8vw), 166px) !important;
            height: clamp(118px, calc(320px - 12.8vw), 166px) !important;
            min-height: clamp(118px, calc(320px - 12.8vw), 166px) !important;
          }
          .h-nameblock h1 {
            font-size: clamp(22px, calc(82px - 3.8vw), 36px) !important;
            font-weight: 900 !important;
          }
          .h-verified-badge {
            width: clamp(16px, calc(49px - 2vw), 25px) !important;
            height: clamp(16px, calc(49px - 2vw), 25px) !important;
          }
          .h-name-row { gap: clamp(6px, calc(16.45px - 0.716vw), 8px) !important; }
        }

        ${mq.mobile} {
          .h-profile {
            flex-direction: row !important;
            min-height: calc(clamp(90px, calc(43px + 15.6vw), 135px) + 20px);
            --h-avatar-w: calc(clamp(90px, calc(43px + 15.6vw), 135px) + 1px);
          }
          .h-avatar {
            width: clamp(90px, calc(43px + 15.6vw), 135px) !important;
            min-width: clamp(90px, calc(43px + 15.6vw), 135px) !important;
            height: clamp(90px, calc(43px + 15.6vw), 135px) !important;
            min-height: clamp(90px, calc(43px + 15.6vw), 135px) !important;
            overflow: hidden !important;
            padding: 0 !important;
            border-radius: 50% !important;
          }
          .h-nameblock { flex: 1 !important; min-width: 0 !important; overflow: visible !important; }
          .h-nameblock > div:nth-child(2) {
            padding: clamp(8px, 2.5vw, 14px) clamp(10px, 3.5vw, 16px) 0 !important;
            margin-bottom: 0 !important;
          }
          .h-nameblock h1 {
            font-size: clamp(19px, calc(13.5px + 1.8vw), 24.5px) !important;
            font-weight: 800 !important;
            letter-spacing: 0.015em !important;
            line-height: 1 !important;
            white-space: nowrap !important;
          }
          .h-verified-badge { width: clamp(15px, calc(13px + 0.7vw), 17px) !important; height: clamp(15px, calc(13px + 0.7vw), 17px) !important; }
          .h-name-row { gap: 4px !important; }
          .h-nameblock > div:nth-child(4) {
            padding: clamp(5px, 1.8vw, 8px) clamp(10px, 3.5vw, 16px) clamp(8px, 2.6vw, 12px) !important;
          }
          .h-nameblock .fs-in,
          .h-nameblock .fs-out { font-size: clamp(10.5px, 3vw, 12.5px) !important; }

          .h-grid {
            grid-template-columns: 1fr !important;
            grid-template-rows: none !important;
            grid-auto-flow: row !important;
            gap: 8px 0 !important;
          }
          .h-info-pad::before { display: none !important; }
          .h-grid > :nth-child(-n+3) { padding-left: 0 !important; }
          .h-grid > :nth-child(n+4) { padding-left: 0 !important; }
          .h-info-pad { padding: 14px 14px 12px 12px !important; }
          .h-info-zone { padding: 14px 0; }
          .h-social { padding: 14px 16px !important; justify-content: center !important; }
        }
      `}</style>

      <noscript>
        <style>{".name-plain{opacity:1!important}"}</style>
      </noscript>

      <section id="home" className="hero">
        <div style={{ background: BG }}>
          <div
            className="h-profile"
            style={{
              maxWidth: CW,
              margin: "0 auto",
              borderLeft: "none",
              borderRight: "none",
              borderBottom: "none",
              borderTop: "none",
              borderRadius: 8.5,
            }}
          >
            <div className="h-avatar" id="hero-avatar-anchor" role="img" aria-label="Portrait of Indresh Thakur" />

            <div className="h-nameblock">
              <div style={{ flex: 1 }} />
              <div className="h-name-row" style={{ padding: "20px 20px 0", marginBottom: "0px", gap: 6 }}>
                <h1
                  style={{
                    fontSize: "clamp(15px,1.8vw,18px)",
                    fontWeight: 900,
                    letterSpacing: "0.02em",
                    color: "var(--text-primary)",
                    lineHeight: 1,
                    margin: 0,
                    fontFamily: "'Geist Pixel Square','Geist Mono',monospace",
                    display: "inline-block",
                    WebkitFontSmoothing: "antialiased",
                    MozOsxFontSmoothing: "grayscale",
                    textRendering: "optimizeLegibility",
                  }}
                >
                  <AnimatedName />
                </h1>
                <VerifiedBadge className="h-verified-badge" />
              </div>
              <div className="h-full-divider" style={{ height: 1, background: "var(--border)" }} />
              <div style={{ padding: "8px 20px 12px", height: 36, display: "flex", alignItems: "center", overflow: "hidden" }}>
                <FlipSentences />
              </div>
            </div>
          </div>
        </div>

        <div className="hero-profile-rule" aria-hidden="true" />

        <DotJoin />

        <div className="h-info-zone">
          <div className="h-info-stage">
            <div className="h-info-box">
                      <div className="h-info-pad" style={{ padding: "18px 22px 16px" }}>
                        <div className="h-grid">
                          <Row
                            icon={
                              <IBox color="#3b82f6">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="18 16 22 12 18 8" />
                                  <polyline points="6 8 2 12 6 16" />
                                  <line x1="14" y1="4" x2="10" y2="20" />
                                </svg>
                              </IBox>
                            }
                          >
                            AI Software Engineer
                          </Row>
                          <Row
                            href="https://maps.google.com/?q=Greater+Noida+India"
                            newTab
                            icon={
                              <IBox color="#ef4444">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                  <circle cx="12" cy="10" r="3" />
                                </svg>
                              </IBox>
                            }
                          >
                            Noida, India
                          </Row>
                          <Row
                            href="tel:+917859096326"
                            icon={
                              <IBox color="#22c55e">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                                </svg>
                              </IBox>
                            }
                          >
                            +91 7859096326
                          </Row>
                          <ClockRow />
                          <Row
                            icon={
                              <IBox color="#0ea5e9">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M16 3h5v5" />
                                  <path d="m21 3-6.75 6.75" />
                                  <circle cx="10" cy="14" r="6" />
                                </svg>
                              </IBox>
                            }
                          >
                            he/him
                          </Row>
                        </div>

                        <div className="h-info-actions">
                          <HeroActionButtons
                            onResumeClick={() => openPdf("/resume.pdf", "Resume", "/resume.pdf")}
                            contactHref="/contact"
                          />
                        </div>
                      </div>

              <div className="h-social" style={{ borderTop: B }}>
                <SocialRow size={27} gap={22} bright leftAlign />
              </div>
            </div>
          </div>
        </div>

        <DotJoin />
        {children}
      </section>
    </>
  );
}