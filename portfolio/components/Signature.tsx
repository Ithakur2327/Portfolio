"use client";
import { useEffect, useRef } from "react";
import { animate, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { SIGNATURE_STROKES, SIGNATURE_VIEW } from "./signature-path";

/* Whole signature takes about three seconds: a relaxed start, an even middle,
   and a soft finish, like a pen moving across paper. */
const WRITE_DURATION = 3.2;
const WRITE_EASE = [0.4, 0, 0.2, 1] as const;
const STROKE_WIDTH = 5.2;   // viewBox units
const NIB_RADIUS = 3.4;     // viewBox units
const NIB_COLOR = "#0abab5";

const TOTAL_LENGTH = SIGNATURE_STROKES.reduce((sum, stroke) => sum + stroke.length, 0);

/*
 * Single-line handwritten signature. Every stroke is revealed with a dash
 * offset, in writing order, and a nib travels along the stroke being drawn.
 * It plays once, the first time it scrolls into view.
 */
export function NameSignature({ className, label }: { className?: string; label: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const strokeRefs = useRef<Array<SVGPathElement | null>>([]);
  const nibRef = useRef<SVGCircleElement>(null);
  const inView = useInView(svgRef, { once: true, margin: "0px 0px -64px 0px" });
  const reduced = useReducedMotion();
  const progress = useMotionValue(0);

  // Paint the state for progress p in 0..1: finished strokes fully drawn,
  // the active stroke partly drawn, the rest hidden. The nib sits on the tip.
  useEffect(() => {
    const paint = (p: number) => {
      const target = p * TOTAL_LENGTH;
      let start = 0;
      let nib: { x: number; y: number } | null = null;

      SIGNATURE_STROKES.forEach((stroke, index) => {
        const el = strokeRefs.current[index];
        if (!el) return;
        const local = Math.min(1, Math.max(0, (target - start) / stroke.length));
        el.style.strokeDashoffset = String(1 - local);
        el.style.opacity = local > 0 ? "1" : "0";

        if (local > 0 && local < 1) {
          const point = el.getPointAtLength(el.getTotalLength() * local);
          nib = { x: point.x, y: point.y };
        }
        start += stroke.length;
      });

      const dot = nibRef.current;
      if (dot) {
        if (nib && p < 1) {
          dot.setAttribute("cx", String((nib as { x: number; y: number }).x));
          dot.setAttribute("cy", String((nib as { x: number; y: number }).y));
          dot.style.opacity = "1";
        } else {
          dot.style.opacity = "0";
        }
      }
    };

    paint(progress.get());
    return progress.on("change", paint);
  }, [progress]);

  useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    if (!inView) return;
    const controls = animate(progress, 1, { duration: WRITE_DURATION, ease: WRITE_EASE });
    return () => controls.stop();
  }, [inView, reduced, progress]);

  return (
    <svg
      ref={svgRef}
      className={className}
      viewBox={`0 0 ${SIGNATURE_VIEW.width} ${SIGNATURE_VIEW.height}`}
      role="img"
      aria-label={label}
      overflow="visible"
      fill="none"
    >
      {SIGNATURE_STROKES.map((stroke, index) => (
        <path
          key={index}
          ref={el => {
            strokeRefs.current[index] = el;
          }}
          d={stroke.d}
          pathLength={1}
          stroke="currentColor"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 2"
          style={{ strokeDashoffset: 1, opacity: 0 }}
        />
      ))}
      <circle ref={nibRef} r={NIB_RADIUS} fill={NIB_COLOR} style={{ opacity: 0 }} />
    </svg>
  );
}