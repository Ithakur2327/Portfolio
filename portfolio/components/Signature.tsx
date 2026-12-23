"use client";
/*
 * Signature animation adapted from ncdai/chanhdai.com
 * (Copyright (c) 2026 Chánh Đại, MIT License): one continuous timeline, a pen
 * that lands, writes and lifts away, an ink fade-in, and a replay on click.
 * The strokes, pen artwork and sound here belong to this site.
 */
import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { SIGNATURE_RUNS, SIGNATURE_VIEW, type SignatureRun } from "./signature-path";

const DRAW_DURATION = 3.4;
const DRAW_EASE = [0.35, 0, 0.65, 0.65] as const;
const INK_FADE_DURATION = 0.3;
const PEN_EASE = [0.25, 0.46, 0.45, 0.94] as const;
const PEN_LAND_DURATION = 0.15;
const PEN_LIFT_DURATION = 0.2;
const PEN_LIFT_OVERLAP = 0.06;
const PEN_LIFT_DISTANCE = 12;   // viewBox units, along the pen axis
const PEN_SCALE = 1.1;            // pen length relative to the signature height
const PEN_ANGLE = 45;
const PEN_COLOR = "#d4af37";   // golden pen
const TRAVEL_WEIGHT = 0.6;      // pen-raised travel is quicker than writing
const STROKE_WIDTH = 5.0;
const IN_VIEW_MARGIN = "0px 0px -96px 0px";

/* Timeline positions, in ink-length units. Writing is weighted by length,
   travel between runs by distance, so the nib moves at a steady pace. */
const INK_START: number[] = [];
const TOTAL_WEIGHT = (() => {
  let cursor = 0;
  SIGNATURE_RUNS.forEach((run, index) => {
    INK_START[index] = cursor;
    cursor += run.length;
    const next = SIGNATURE_RUNS[index + 1];
    if (next) {
      cursor += Math.hypot(next.start[0] - run.end[0], next.start[1] - run.end[1]) * TRAVEL_WEIGHT;
    }
  });
  return cursor;
})();

type NibPoint = { x: number; y: number };

/* Where the nib is at timeline position t. While writing it sits on the ink;
   while travelling between runs it is raised. */
function getNibPoint(paths: Array<SVGPathElement | null>, t: number, penLift: number): NibPoint {
  const last = SIGNATURE_RUNS.length - 1;
  for (let i = 0; i <= last; i += 1) {
    const run = SIGNATURE_RUNS[i];
    const inkStart = INK_START[i];
    const inkEnd = inkStart + run.length;

    if (t <= inkEnd || i === last) {
      const local = Math.min(run.length, Math.max(0, t - inkStart));
      const el = paths[i];
      // Map the timeline distance onto the real path length, so the nib sits on the dash tip.
      const point = el
        ? el.getPointAtLength((local / run.length) * el.getTotalLength())
        : { x: run.start[0], y: run.start[1] };
      return offsetForLift(point.x, point.y, penLift);
    }

    const nextStart = INK_START[i + 1];
    if (t < nextStart) {
      const k = (t - inkEnd) / (nextStart - inkEnd);
      const from = run.end;
      const to = SIGNATURE_RUNS[i + 1].start;
      return offsetForLift(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, 1);
    }
  }
  return offsetForLift(0, 0, penLift);
}

/* Lift moves the nib along the pen's own axis (the pen is drawn at PEN_ANGLE). */
function offsetForLift(x: number, y: number, lift: number): NibPoint {
  const distance = lift * PEN_LIFT_DISTANCE;
  const angle = (PEN_ANGLE * Math.PI) / 180;
  return { x: x + distance * Math.sin(angle), y: y - distance * Math.cos(angle) };
}

type SignatureValues = {
  progress: MotionValue<number>;
  inkOpacity: MotionValue<number>;
  penLift: MotionValue<number>;
};

export function NameSignature({ className, label }: { className?: string; label: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const isInView = useInView(buttonRef, { once: true, amount: "all", margin: IN_VIEW_MARGIN });
  const shouldReduceMotion = useReducedMotion();

  // progress runs 0..1 over the whole signature. 0 = nothing written yet.
  const progress = useMotionValue(0);
  const inkOpacity = useMotionValue(0);
  // 0 = pen on the paper, 1 = pen lifted away and hidden.
  const penLift = useMotionValue(1);

  // x and y share one getPointAtLength call per frame.
  const nibPoint = useTransform(() =>
    getNibPoint(pathRefs.current, progress.get() * TOTAL_WEIGHT, penLift.get()),
  );
  const penX = useTransform(nibPoint, point => point.x);
  const penY = useTransform(nibPoint, point => point.y);
  const penOpacity = useTransform(penLift, [0, 1], [1, 0]);

  function sign() {
    controlsRef.current?.stop();
    const values: SignatureValues = { progress, inkOpacity, penLift };
    controlsRef.current = shouldReduceMotion ? fadeInSignature(values) : drawSignature(values);
  }

  useEffect(() => {
    if (isInView && !controlsRef.current) sign();
    // sign() is stable for this instance; only the view state matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView]);

  useEffect(() => () => controlsRef.current?.stop(), []);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={className}
      onClick={sign}
      aria-label={`${label}, replay signature`}
      style={{
        display: "block",
        width: "100%",
        margin: 0,
        padding: 0,
        border: 0,
        background: "none",
        color: "inherit",
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      <svg
        viewBox={`0 0 ${SIGNATURE_VIEW.width} ${SIGNATURE_VIEW.height}`}
        width="100%"
        style={{ display: "block", height: "auto", overflow: "visible" }}
        fill="none"
        shapeRendering="geometricPrecision"
        stroke="currentColor"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        overflow="visible"
        aria-hidden="true"
        focusable="false"
      >
        {SIGNATURE_RUNS.map((run, index) => (
          <InkRun
            key={index}
            run={run}
            start={INK_START[index]}
            progress={progress}
            inkOpacity={inkOpacity}
            registerPath={el => {
              pathRefs.current[index] = el;
            }}
          />
        ))}
        <motion.g style={{ x: penX, y: penY, opacity: penOpacity }}>
          <TechnicalPen
            transform={`rotate(${PEN_ANGLE}) scale(${PEN_SCALE})`}
            style={{ color: PEN_COLOR }}
          />
        </motion.g>
      </svg>
    </button>
  );
}

/* One continuous run of ink. Its dash fills in while the timeline passes it. */
function InkRun({
  run,
  start,
  progress,
  inkOpacity,
  registerPath,
}: {
  run: SignatureRun;
  start: number;
  progress: MotionValue<number>;
  inkOpacity: MotionValue<number>;
  registerPath: (el: SVGPathElement | null) => void;
}) {
  const runProgress = useTransform(progress, value =>
    Math.min(1, Math.max(0, (value * TOTAL_WEIGHT - start) / run.length)),
  );
  // A zero-length dash with round caps draws a dot. Keep a run hidden until it has ink.
  const runVisibility = useTransform(runProgress, value => (value > 0 ? "visible" : "hidden"));
  return (
    <motion.path
      ref={registerPath}
      d={run.d}
      style={{ pathLength: runProgress, opacity: inkOpacity, visibility: runVisibility }}
    />
  );
}

/* Drafting pen, drawn upright with the nib at the origin. Drawing adapted from
   ncdai/chanhdai.com (MIT, Copyright (c) 2026 Chánh Đại). The barrel and grip take
   the page background so the ink under them is hidden; the ring and the nib take
   the ink colour. */
function TechnicalPen(props: React.ComponentProps<"g">) {
  return (
    <g {...props}>
      <path d="M-5 -34V-74Q-5 -76 -3 -76H3Q5 -76 5 -74V-34Z" style={{ fill: "var(--bg-base)" }} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-5.5 -30H5.5V-34H-5.5Z" fill="currentColor" stroke="none" />
      <path d="M-4.5 -14H4.5V-30H-4.5Z" style={{ fill: "var(--bg-base)" }} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-1.5 -6L-4.5 -14H4.5L1.5 -6Z" style={{ fill: "var(--bg-base)" }} stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M0 0V-6" stroke="currentColor" strokeWidth={1.8} />
    </g>
  );
}

function drawSignature({ progress, inkOpacity, penLift }: SignatureValues) {
  return animate([
    [penLift, 0, { duration: PEN_LAND_DURATION, ease: PEN_EASE }],
    // Explicit `from` values so a replay restarts the writing from the beginning.
    [inkOpacity, [0, 1], { duration: 0 }],
    [progress, [0, 1], { duration: DRAW_DURATION, ease: DRAW_EASE }],
    [penLift, 1, { duration: PEN_LIFT_DURATION, ease: PEN_EASE, at: `-${PEN_LIFT_OVERLAP}` }],
  ]);
}

function fadeInSignature({ progress, inkOpacity }: SignatureValues) {
  progress.set(1);
  return animate(inkOpacity, [0, 1], { duration: INK_FADE_DURATION });
}