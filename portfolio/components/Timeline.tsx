"use client";
import React, { useRef } from "react";
import { motion, useTransform } from "motion/react";
import { useScrollProgress } from "@/lib/useScrollProgress";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif";
const MONO = "'Geist Mono', monospace";

export interface TimelineEntry {
  /** Big label in the left column (e.g. a date range). */
  label: string;
  /** Small line under the label. */
  sublabel?: string;
  /** Pulses the marker — for ongoing items. */
  current?: boolean;
  content: React.ReactNode;
}

/**
 * Scroll-driven timeline.
 *  • The rail fills (neon blue, no glow) as you scroll through the list.
 *  • Each marker lights up when its entry reaches the reading line.
 * Everything is driven by transform / opacity motion values — nothing here
 * triggers layout while scrolling.
 */
function Marker({ target, current }: { target: React.RefObject<HTMLElement | null>; current?: boolean }) {
  const scrollYProgress = useScrollProgress(target as React.RefObject<HTMLElement | null>, ["start 0.78", "start 0.55"]);
  const on = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <span className="tl-marker" aria-hidden="true">
      <span className="tl-marker-ring" />
      <motion.span className="tl-marker-core" style={{ opacity: on, scale: on }} />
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
        <Marker target={ref} current={entry.current} />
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

        /* Neon rail, no glow: a dim track with a bright blue fill that grows as you scroll. */
        .tl-track, .tl-fill {
          position: absolute; top: 0; bottom: 0;
          left: calc(var(--tl-date) + 6px + var(--tl-rail) / 2 - 1px);
          width: 2px; pointer-events: none;
        }
        .tl-track { background: rgba(0, 216, 255, 0.22); }
        .tl-fill { background: #00d8ff; transform-origin: top; will-change: transform; }

        .tl-marker { position: relative; width: 20px; height: 20px; display: block; z-index: 1; }
        .tl-marker-ring {
          position: absolute; inset: 0; border-radius: 50%;
          background: var(--bg-base); border: 2px solid var(--border);
        }
        .tl-marker-core { position: absolute; inset: 4px; border-radius: 50%; background: #0abab5; }
        .tl-marker-pulse {
          position: absolute; inset: 0; border-radius: 50%;
          border: 2px solid #0abab5; opacity: 0;
          animation: tl-pulse 2.4s ease-out infinite;
        }
        @keyframes tl-pulse { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(2.1); opacity: 0; } }

        .tl-body { min-width: 0; }

        /* Glass card: a blue-tinted pane with a bright rim, a sheen across the top-left,
           and a blue glow in the bottom-right corner. No backdrop-filter and no hover transforms. */
        .xp-card {
          position: relative; isolation: isolate; overflow: hidden;
          padding: 18px 20px; border-radius: 18px;
          /* The palette of the profile README's card: a near-black base with a deep blue glow in the bottom-right corner. */
          background:
            radial-gradient(42% 42% at 100% 100%, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.03) 50%, rgba(255, 255, 255, 0) 100%),
            radial-gradient(42% 42% at 100% 100%, rgba(43, 85, 181, 0.55) 0%, rgba(22, 48, 110, 0.28) 50%, rgba(5, 7, 12, 0) 100%),
            rgba(6, 8, 13, 0.88);
          border: 1px solid rgba(91, 124, 255, 0.22);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
          transition: border-color 0.25s ease;
        }
        .xp-card::before {
          content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: inherit;
          background: linear-gradient(118deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 38%);
        }
        .xp-card::after { content: none; }
        .xp-card > * { position: relative; }
        .xp-card:hover { border-color: rgba(91, 124, 255, 0.45); }

        /* White theme: frosted white glass, a thin dark rim, and no glow. */
        html.light .xp-card {
          background:
            linear-gradient(160deg, rgba(255, 255, 255, 0.97) 0%, rgba(255, 255, 255, 0.8) 55%, rgba(236, 250, 249, 0.85) 100%),
            #ffffff;
          border: 1px solid rgba(10, 186, 181, 0.24);
          box-shadow: inset 0 1px 0 #ffffff, inset 0 0 0 1px rgba(255, 255, 255, 0.6), 0 18px 36px -26px rgba(12, 74, 80, 0.32);
        }
        html.light .xp-card::before {
          background: linear-gradient(118deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 42%);
        }
        html.light .xp-card::after {
          background: radial-gradient(70% 60% at 100% 100%, rgba(10, 186, 181, 0.22) 0%, rgba(129, 216, 208, 0.08) 46%, rgba(129, 216, 208, 0) 74%);
        }
        html.light .xp-card:hover { border-color: rgba(10, 186, 181, 0.45); }

        .xp-period-inline { display: none; }
        .xp-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
        .xp-role { font-family: ${SF}; font-size: 17px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; color: var(--text-primary); }

        /* Freelance / Internship: square-cornered glass buttons, no glow. */
        .xp-badge {
          position: relative; display: inline-flex; align-items: center; overflow: hidden;
          font-family: ${MONO}; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; line-height: 1;
          padding: 7px 11px; border-radius: 0; white-space: nowrap; color: #d9f7ff;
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