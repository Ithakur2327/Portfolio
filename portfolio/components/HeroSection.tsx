"use client";

import { useEffect, useState } from "react";
import { DotField, DotJoin } from "./DotBackground";
import { usePdfModal } from "./PdfViewerModal";
import { HeroActionButtons } from "./HeroActionButtons";
import { SocialRow } from "./ui/SocialRow";
import { mq } from "@/lib/breakpoints";

const NAME = "Indresh Thakur";
const EMAIL = "ithakur2327@gmail.com";
const CW = "var(--content-width-inset)";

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

/* ── Clock: India Standard Time. The watch and the digits follow it. ── */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India has no daylight saving time

type IstTime = { h: number; m: number; s: number };

/** The current IST time, read on each second so the second hand ticks cleanly. */
function useIstTime(): IstTime | null {
  const [time, setTime] = useState<IstTime | null>(null);
  useEffect(() => {
    const read = () => {
      const d = new Date(Date.now() + IST_OFFSET_MS);
      setTime({ h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds() });
    };
    read();
    let interval = 0;
    const align = window.setTimeout(() => {
      read();
      interval = window.setInterval(read, 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      window.clearTimeout(align);
      if (interval) window.clearInterval(interval);
    };
  }, []);
  return time;
}

const two = (n: number) => String(n).padStart(2, "0");

/** A black watch face with white hands and a tiffany second hand. The colours follow the theme. */
function AnalogClock({ time }: { time: IstTime | null }) {
  const hour = time ? ((time.h % 12) + time.m / 60) * 30 : 0;
  const minute = time ? (time.m + time.s / 60) * 6 : 0;
  const second = time ? time.s * 6 : 0;
  return (
    <svg className="clock" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" shapeRendering="geometricPrecision">
      <circle className="clock-face" cx="12" cy="12" r="11" />
      <circle className="clock-rim" cx="12" cy="12" r="10.3" />
      {[0, 90, 180, 270].map(a => (
        <line key={a} className="clock-tick" x1="12" y1="3.4" x2="12" y2="4.9" transform={`rotate(${a} 12 12)`} />
      ))}
      <line className="clock-hour" x1="12" y1="12" x2="12" y2="6.9" transform={`rotate(${hour} 12 12)`} />
      <line className="clock-minute" x1="12" y1="12" x2="12" y2="4.2" transform={`rotate(${minute} 12 12)`} />
      <line className="clock-second" x1="12" y1="13.8" x2="12" y2="3.2" transform={`rotate(${second} 12 12)`} />
      <circle className="clock-pin" cx="12" cy="12" r="1.3" />
    </svg>
  );
}

/* ── Info rows ── */

function IBox({ color, children }: { color?: string; children: React.ReactNode }) {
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
        color: color ?? "var(--text-primary)",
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
  children,
}: {
  icon: React.ReactNode;
  href?: string;
  newTab?: boolean;
  children: React.ReactNode;
}) {
  const base: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 14,
    minWidth: 0,
    fontFamily: "'Geist Mono',monospace",
    fontSize: 15,
    fontWeight: 600,
    color: "var(--text-primary)",
    textDecoration: "none",
  };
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
        <span style={{ borderBottom: "1px solid var(--line)", overflowWrap: "anywhere" }}>{children}</span>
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

export function HeroSection({ avatarVersion, children }: { avatarVersion?: string; children?: React.ReactNode } = {}) {
  const { openPdf } = usePdfModal();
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

        /* The watch: black face and white hands in dark, the reverse in light. */
        .clock-face { fill:#000; }
        .clock-rim { fill:none; stroke:rgba(255,255,255,0.35); stroke-width:1; }
        .clock-tick { stroke:#fff; stroke-width:1.1; stroke-linecap:round; }
        .clock-hour, .clock-minute { stroke:#fff; stroke-width:1.8; stroke-linecap:round; }
        .clock-second { stroke:#0abab5; stroke-width:0.8; stroke-linecap:round; }
        .clock-pin { fill:#0abab5; }
        html.light .clock-face { fill:#fff; }
        html.light .clock-rim { stroke:rgba(0,0,0,0.35); }
        html.light .clock-tick, html.light .clock-hour, html.light .clock-minute { stroke:#000; }

        /* The subtitle is solid, high-contrast text in both themes. */
        .subtitle-shine { color: var(--text-primary); font-weight: 600; }

        /* ── Profile. The avatar is as tall as the profile. The name sits on the divider,
           the divider starts at the ring's edge, and the rule below touches the ring. ── */
        .h-profile {
          --avatar-d: clamp(132px, 12vw, 166px);
          --pop: 0px;
          position: relative;
          display: flex;
          align-items: flex-start;
          padding-top: var(--pop);
          height: calc(var(--pop) + var(--avatar-d));
        }
        @supports (width: round(down, 2px, 2px)) {
          .h-profile { --avatar-d: round(down, clamp(132px, 12vw, 166px), 2px); }
        }
        .h-avatar { position: relative; flex: 0 0 var(--avatar-d); width: var(--avatar-d); height: var(--avatar-d); }

        /* The avatar: a circle with a 1px ring. The portrait sits on a transparent background, so only the person shows.
           The whole top half of the portrait is shown, so the hair rises above the ring; the bottom half is held inside
           the circle. The portrait's bottom sits on the ring's bottom. */
        .h-avatar {
          position: relative;
          flex: 0 0 var(--avatar-d);
          width: var(--avatar-d);
          height: var(--avatar-d);
          box-sizing: border-box;
          border-radius: 50%;
          z-index: 3;
          overflow: visible;
        }
        .h-avatar::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: var(--line-w) solid var(--line);
          box-shadow: inset 0 0 0 var(--line-ext) var(--line);
          box-sizing: border-box;
          pointer-events: none;
          -webkit-mask-image: conic-gradient(transparent 0deg 49deg, #000 49deg 360deg);
                  mask-image: conic-gradient(transparent 0deg 49deg, #000 49deg 360deg);
        }
        html.light .h-avatar { background-color: #65bde0; }
        .h-avatar::after {
          content: "";
          position: absolute;
          left: -5%;
          top: -4.03%;
          width: 110%;
          height: 110%;
          pointer-events: none;
          background-image: url(/avatar-dark-cut.webp${av});
          background-repeat: no-repeat;
          background-position: center;
          background-size: 100% 100%;
          -webkit-mask-image: radial-gradient(ellipse 44.5% 44.5% at 50% 49.12%, #000 99%, transparent 100%), linear-gradient(to bottom, #000 49.12%, transparent 49.12%);
                  mask-image: radial-gradient(ellipse 44.5% 44.5% at 50% 49.12%, #000 99%, transparent 100%), linear-gradient(to bottom, #000 49.12%, transparent 49.12%);
        }
        html.light .h-avatar::after {
          background-image: url(/avatar-light-cut.webp${av});
          filter: brightness(0.94) saturate(1.04);
        }

        .h-nameblock { position: relative; flex: 1 1 auto; min-width: 0; height: var(--avatar-d); }
        .h-name-row {
          position: absolute;
          left: 0;
          right: 0;
          top: 0;
          height: calc(var(--avatar-d) * 0.8 - 8px);
          display: flex;
          align-items: flex-end;
          gap: 8px;
          padding: 0 20px;
        }
        .h-name {
          margin: 0;
          font-family: 'Geist Pixel Square','Geist Mono',monospace;
          font-size: clamp(18px, 1.95vw, 27px);
          font-weight: 900;
          letter-spacing: 0.02em;
          color: var(--text-primary);
          line-height: 1;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
          white-space: nowrap;
        }
        .h-verified-badge {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          cursor: default;
          transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .h-verified-badge:hover { transform: rotate(360deg); }
        .h-name-divider {
          position: absolute;
          left: calc(var(--avatar-d) * -0.1);
          right: 0;
          top: calc(var(--avatar-d) * 0.8);
          height: 0;
          border-top: var(--line-w) solid var(--line);
          box-shadow: 0 calc(-1 * var(--line-ext)) 0 0 var(--line);
        }
        .h-sub {
          position: absolute;
          left: 0;
          right: 0;
          top: calc(var(--avatar-d) * 0.8 + 1px);
          bottom: 0;
          display: flex;
          align-items: flex-start;
          padding: max(0px, calc(var(--avatar-d) * 0.2 - 28px)) 20px 0;
          opacity: 0.7;
          overflow: hidden;
        }

        /* The rule under the profile: full width, touching the bottom of the ring. */
        .hero-profile-rule {
          position: relative;
          left: 50%;
          margin-left: -50vw;
          width: 100vw;
          height: 0;
          border-top: var(--line-w) solid var(--line);
          box-shadow: 0 calc(-1 * var(--line-ext)) 0 0 var(--line);
        }

        /* ── Info: a full-width black section, joined to the column's left and right lines.
           The content is centred and uses the same inset as the section headers. ── */
        .h-info-zone { position: relative; padding: 0; }
        /* Dots beside the info section, outside the column, as tall as the info section. */
        .h-strip { position: absolute; top: 0; bottom: 0; width: 60vw; pointer-events: none; }
        .h-strip--l { right: calc(100% + 1px); }
        .h-strip--r { left: calc(100% + 1px); }
        .h-info-stage { position: relative; width: 100%; background: #000; border-top: var(--line-w) solid var(--line); border-bottom: var(--line-w) solid var(--line); box-shadow: 0 calc(-1 * var(--line-ext)) 0 0 var(--line), 0 var(--line-ext) 0 0 var(--line); }
        html.light .h-info-stage { background: transparent; }
        .h-info-box { position: relative; z-index: 1; width: min(100%, 760px); margin: 0 auto; }
        .h-info-pad { position: relative; padding: 18px 20px 16px; }

        .h-info-icon {
          position: relative;
          overflow: hidden;
          background: transparent;
          border: 1px solid var(--rule);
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
          shape-rendering: geometricPrecision;
        }
        .h-info-icon .clock { width: 20px; height: 20px; }
        .hero-link-hover:hover .h-info-icon { border-color: var(--text-muted); }
        @media (prefers-reduced-motion: reduce) {
          .h-info-icon { transition: none; }
        }

        .h-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          grid-template-rows: repeat(3, auto);
          grid-auto-flow: column;
          align-items: center;
          column-gap: 44px;
          row-gap: 12px;
        }
        .h-grid > :nth-child(4) { grid-column: 2; grid-row: 2; }
        .h-grid > :nth-child(5) { grid-column: 2; grid-row: 3; }
        .h-social-rule { border-top: var(--line-w) solid var(--line); box-shadow: 0 calc(-1 * var(--line-ext)) 0 0 var(--line); }
        .h-social-wrap { width: min(100%, 760px); margin: 0 auto; }
        .h-social {
          display: flex;
          flex-direction: row;
          justify-content: flex-start;
          padding: 14px 20px;
        }
        .h-info-actions { margin-top: 10px; }
        .h-info-actions .hero-actions {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          column-gap: 44px;
          row-gap: 12px;
        }

        ${mq.mobile} {
          .h-profile { --avatar-d: clamp(100px, calc(48px + 15.6vw), 146px); --pop: 0px; }
          @supports (width: round(down, 2px, 2px)) {
            .h-profile { --avatar-d: round(down, clamp(100px, calc(48px + 15.6vw), 146px), 2px); }
          }
          .h-name {
            font-size: clamp(21px, calc(15px + 1.9vw), 27.5px);
            font-weight: 800;
            letter-spacing: 0.015em;
          }
          .h-verified-badge { width: clamp(15px, calc(13px + 0.7vw), 17px); height: clamp(15px, calc(13px + 0.7vw), 17px); }
          .h-name-row { gap: 4px; padding: 0 12px; }
          .h-sub { padding: max(0px, calc(var(--avatar-d) * 0.2 - 22px)) 12px 0; }
          .h-sub .fs-in, .h-sub .fs-out { font-size: clamp(10.5px, 3vw, 12.5px) !important; }

          .h-strip { display: none; }
          .h-info-zone { padding: 0; }
          .h-info-box { width: 100%; }
          .h-info-pad { padding: 14px 12px 12px; }
          .h-info-actions .hero-actions { grid-template-columns: minmax(0, 1fr); }
          .h-info-pad::before { display: none; }
          .h-grid {
            grid-template-columns: 1fr;
            grid-template-rows: none;
            grid-auto-flow: row;
            row-gap: 8px;
          }
          .h-grid > * { grid-column: auto !important; grid-row: auto !important; }
          .h-social { padding: 14px 12px; justify-content: center; }
        }
      `}</style>

      <section id="home" className="hero">
        <div style={{ background: "var(--bg-base)" }}>
          <div className="h-profile" style={{ maxWidth: CW, margin: "0 auto" }}>
            <div className="h-avatar" id="hero-avatar-anchor" role="img" aria-label="Portrait of Indresh Thakur" />

            <div className="h-nameblock">
              <div className="h-name-row">
                <h1 className="h-name">{NAME}</h1>
                <VerifiedBadge className="h-verified-badge" />
              </div>
              <div className="h-name-divider" aria-hidden="true" />
              <div className="h-sub">
                <FlipSentences />
              </div>
            </div>
          </div>
        </div>

        <div className="hero-profile-rule" aria-hidden="true" />

        <DotJoin />

        <div className="h-info-zone">
          <div className="h-strip h-strip--l" aria-hidden="true">
            <DotField />
          </div>
          <div className="h-strip h-strip--r" aria-hidden="true">
            <DotField />
          </div>

          <div className="h-info-stage">
            <div className="h-info-box">
              <div className="h-info-pad">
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

            </div>

            <div className="h-social-rule" aria-hidden="true" />
            <div className="h-social-wrap">
              <div className="h-social">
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