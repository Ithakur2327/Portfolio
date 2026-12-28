"use client";
import React, { useRef } from "react";
import { motion, useTransform } from "motion/react";
import { useScrollProgress } from "@/lib/useScrollProgress";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif";
const MONO = "'Geist Mono', monospace";

export interface TimelineEntry {
  label: string;
  sublabel?: string;
  current?: boolean;
  kind?: string;
  content: React.ReactNode;
}

function Marker({ current, kind }: { current?: boolean; kind?: string }) {
  return (
    <span className="tl-marker" aria-hidden="true" data-kind={kind}>
      <span className="tl-marker-tile">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          {kind === "Freelance" ? (
            <>
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M2 20h20" />
            </>
          ) : (
            <>
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
            </>
          )}
        </svg>
      </span>
      {current && <span className="tl-marker-pulse" />}
    </span>
  );
}

function Entry({ entry }: { entry: TimelineEntry }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="tl-entry">
      <div className="tl-date">
        <span className="tl-date-main">{entry.label}</span>
        {entry.sublabel && <span className="tl-date-sub">{entry.sublabel}</span>}
      </div>
      <div className="tl-rail-cell">
        <Marker current={entry.current} kind={entry.kind} />
      </div>
      <div className="tl-body">{entry.content}</div>
    </div>
  );
}

export function Timeline({ data }: { data: TimelineEntry[] }) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollYProgress = useScrollProgress(listRef, ["start 0.62", "end 0.58"]);
  const opacity = useTransform(scrollYProgress, [0, 0.04], [0, 1]);

  return (
    <>
      <style suppressHydrationWarning>{`
        .tl-list { position: relative; --tl-date: 148px; --tl-rail: 34px; isolation: isolate; }
        .tl-entry {
          display: grid;
          grid-template-columns: var(--tl-date) var(--tl-rail) minmax(0, 1fr);
          column-gap: 6px;
          padding-bottom: 26px;
        }
        .tl-entry:last-child { padding-bottom: 0; }

        .tl-date { position: sticky; top: 92px; align-self: start; padding-top: 8px; display: flex; flex-direction: column; gap: 5px; }
        .tl-date-main { font-family: ${MONO}; font-size: 14px; font-weight: 600; letter-spacing: -0.01em; color: var(--text-primary); line-height: 1.25; }
        .tl-date-sub  { font-family: ${MONO}; font-size: 12px; color: var(--text-muted); }

        .tl-rail-cell { position: relative; display: flex; justify-content: center; padding-top: 9px; }

        .tl-track, .tl-fill {
          position: absolute; top: 0; bottom: 0;
          left: calc(var(--tl-date) + 6px + var(--tl-rail) / 2 - 1px);
          width: 2px; pointer-events: none;
        }
        .tl-track { background: rgba(0, 216, 255, 0.22); }
        .tl-fill { background: #00d8ff; transform-origin: top; will-change: transform; }

        .tl-marker { position: relative; width: 24px; height: 24px; display: block; z-index: 1; }
        .tl-marker-tile {
          position: absolute; inset: 0; display: grid; place-items: center; border-radius: 8px; color: #00d8ff;
          background: linear-gradient(160deg, rgba(0, 216, 255, 0.18), rgba(10, 186, 181, 0.06)), var(--bg-card);
          border: 1px solid rgba(0, 216, 255, 0.5);
          box-shadow: 0 0 0 4px var(--bg-base), 0 8px 18px -10px rgba(0, 216, 255, 0.7);
        }
        html.light .tl-marker-tile {
          color: #0a8f8a; border-color: rgba(10, 186, 181, 0.6);
          box-shadow: 0 0 0 4px var(--bg-base), 0 8px 18px -12px rgba(10, 186, 181, 0.6);
        }
        .tl-marker-pulse {
          position: absolute; inset: 0; border-radius: 8px; border: 1px solid rgba(0, 216, 255, 0.6);
          animation: tl-pulse 2.4s ease-out infinite;
        }
        .tl-marker[data-kind="Internship"] .tl-marker-tile {
          color: #f5a524; border-color: rgba(245, 165, 36, 0.55);
          background: linear-gradient(160deg, rgba(245, 165, 36, 0.2), rgba(245, 165, 36, 0.05)), var(--bg-card);
          box-shadow: 0 0 0 4px var(--bg-base), 0 8px 18px -10px rgba(245, 165, 36, 0.7);
        }
        html.light .tl-marker[data-kind="Internship"] .tl-marker-tile {
          color: #b86a00; border-color: rgba(245, 165, 36, 0.7);
          box-shadow: 0 0 0 4px var(--bg-base), 0 8px 18px -12px rgba(245, 165, 36, 0.7);
        }
        @keyframes tl-pulse { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.8); opacity: 0; } }

        .tl-body { min-width: 0; }

        .xp-card {
          position: relative; isolation: isolate; overflow: hidden;
          padding: 18px 20px; border-radius: 18px;
          background:
            radial-gradient(60% 70% at 100% 100%, rgba(43, 85, 181, 0.52) 0%, rgba(43, 85, 181, 0.46) 15%, rgba(43, 85, 181, 0.26) 34%, rgba(43, 85, 181, 0.15) 56%, rgba(43, 85, 181, 0.05) 84%, rgba(43, 85, 181, 0) 100%),
            #05070c;
          border: 1px solid rgba(91, 124, 255, 0.22);
          transition: border-color 0.25s ease;
        }
        .xp-card::before {
          content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: inherit;
          background: linear-gradient(118deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0) 38%);
        }
        .xp-card::after { content: none; }
        .xp-card > * { position: relative; }
        .xp-card:hover { border-color: rgba(91, 124, 255, 0.45); }

        html.light .xp-card {
          background:
            radial-gradient(70% 80% at 100% 100%, rgba(37, 99, 235, 0.42) 0%, rgba(14, 165, 233, 0.22) 45%, rgba(14, 165, 233, 0) 100%),
            linear-gradient(160deg, rgba(219, 234, 254, 0.78) 0%, rgba(191, 219, 254, 0.62) 100%);
          backdrop-filter: blur(18px) saturate(180%);
          -webkit-backdrop-filter: blur(18px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.75);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(37, 99, 235, 0.18), 0 22px 40px -26px rgba(37, 99, 235, 0.55);
        }
        html.light .xp-card::before {
          background: linear-gradient(118deg, rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0) 40%);
        }
        html.light .xp-card:hover { border-color: rgba(37, 99, 235, 0.5); }

        .xp-period-inline { display: none; }
        .xp-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
        .xp-role { font-family: ${SF}; font-size: 17px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; color: var(--text-primary); }

        .xp-badge {
          position: relative; display: inline-flex; align-items: center; overflow: hidden;
          font-family: ${MONO}; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; line-height: 1;
          padding: 7px 11px; border-radius: 7px; white-space: nowrap; color: #d9f7ff;
          background: linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 100%), rgba(0, 216, 255, 0.1);
          border: 1px solid rgba(0, 216, 255, 0.5);
        }
        .xp-badge[data-kind="Freelance"] {
          color: #fff1c2; border-color: rgba(212, 175, 55, 0.6);
          background: linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 100%), rgba(212, 175, 55, 0.1);
        }
        html.light .xp-badge {
          color: #053b47; border-color: rgba(0, 150, 230, 0.5);
          background: linear-gradient(180deg, #ffffff 0%, #eef6fb 100%);
        }
        html.light .xp-badge[data-kind="Freelance"] {
          color: #5a4300; border-color: rgba(176, 132, 20, 0.6);
          background: linear-gradient(180deg, #ffffff 0%, #fbf5e6 100%);
        }

        .xp-meta { margin-top: 6px; font-family: ${MONO}; font-size: 12.5px; color: var(--text-secondary); display: flex; flex-wrap: wrap; gap: 2px 8px; align-items: center; }
        .xp-dotsep { width: 3px; height: 3px; border-radius: 50%; background: var(--text-muted); }
        .xp-live { display: inline-flex; align-items: center; gap: 6px; color: #22c55e; font-weight: 600; }
        .xp-live::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #22c55e; }
        .xp-summary { margin-top: 10px; font-family: ${SF}; font-size: 14.5px; line-height: 1.5; color: var(--text-primary); font-weight: 500; }
        .xp-points { margin: 10px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 5px; }
        .xp-points li { position: relative; padding-left: 15px; font-family: ${SF}; font-size: 13.5px; line-height: 1.5; color: var(--text-secondary); }
        .xp-points li::before { content: ""; position: absolute; left: 1px; top: 0.62em; width: 6px; height: 6px; border-radius: 2px; background: linear-gradient(135deg, #0abab5, #d4af37); }
        .xp-stack { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px; }
        .xp-stack .tag { font-size: 12px; padding: 3px 8px; }

        @media (max-width: 699px) {
          .tl-list { --tl-date: 0px; --tl-rail: 30px; }
          .tl-entry { grid-template-columns: var(--tl-rail) minmax(0, 1fr); column-gap: 0; padding-bottom: 20px; }
          .tl-date { display: none; }
          .tl-track, .tl-fill { left: calc(var(--tl-rail) / 2 - 1px); }
          .xp-card { padding: 15px 15px; }
          .xp-period-inline { display: block; margin-bottom: 8px; font-family: ${MONO}; font-size: 12px; font-weight: 600; color: var(--text-secondary); }
          .xp-role { font-size: 16px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .tl-marker-pulse { animation: none; }
        }
      `}</style>

      <div ref={listRef} className="tl-list">
        <div className="tl-track" aria-hidden="true" />
        <motion.div className="tl-fill" aria-hidden="true" style={{ scaleY: scrollYProgress, opacity }} />
        {data.map((entry, i) => (
          <Entry key={i} entry={entry} />
        ))}
      </div>
    </>
  );
}