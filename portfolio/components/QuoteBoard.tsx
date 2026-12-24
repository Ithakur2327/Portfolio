"use client";

import { useEffect, useState } from "react";
import { useReveal } from "./useReveal";

const QUOTES = [
  "Build systems that give people back time, clarity, and control.",
  "The best technology disappears into the work it makes possible.",
  "Curiosity opens the door; careful engineering keeps it open.",
  "An intelligent tool should amplify human judgment, not replace it.",
  "Small, dependable improvements outlast impressive first impressions.",
  "Progress means making the hard thing easier for someone else.",
];

export function QuoteBoard() {
  const { ref, revealClass } = useReveal();
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % QUOTES.length);
    }, 8800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <style>{`
        .qb-shell {
          width: min(calc(100% - 36px), 900px);
          margin: 0 auto;
          padding: 44px 0 38px;
        }
        .qb-stage {
          position: relative;
          display: grid;
          width: 100%;
          min-height: 204px;
          place-items: center;
          isolation: isolate;
        }
        .qb-quote-mark {
          position: absolute;
          top: 2px;
          left: clamp(18px, 6vw, 56px);
          color: color-mix(in srgb, #0abab5 18%, transparent);
          font: 92px/1 Georgia, serif;
          pointer-events: none;
          animation: qb-mark 5s ease-in-out infinite;
        }
        .qb-copy {
          position: relative;
          z-index: 1;
          max-width: 760px;
          padding: 28px clamp(26px, 6vw, 58px);
          margin: 0;
          color: var(--text-primary);
          font-size: clamp(20px, 2.8vw, 29px);
          font-weight: 580;
          letter-spacing: -0.04em;
          line-height: 1.42;
          text-align: center;
          text-wrap: pretty;
          animation: qb-quote-enter 560ms cubic-bezier(0.2,0.8,0.2,1) both;
        }
        .qb-progress {
          position: absolute;
          bottom: 8px;
          left: 50%;
          width: min(34%, 180px);
          height: 1px;
          transform: translateX(-50%) scaleX(0);
          transform-origin: center;
          background: linear-gradient(90deg, transparent, #0abab5, transparent);
          animation: qb-progress 8800ms linear both;
        }
        @keyframes qb-progress { to { transform: translateX(-50%) scaleX(1); } }
        @keyframes qb-mark {
          0%, 100% { opacity: 0.48; transform: translateY(0) rotate(-2deg); }
          50% { opacity: 0.72; transform: translateY(-2px) rotate(2deg); }
        }
        @keyframes qb-quote-enter {
          from { opacity: 0; transform: translate3d(0,7px,0); }
          to { opacity: 1; transform: translate3d(0,0,0); }
        }
        .qb-stage::before {
          content: "";
          position: absolute;
          inset: -28px;
          border-radius: 50%;
          background: radial-gradient(closest-side, color-mix(in srgb, #0abab5 12%, transparent), transparent);
          pointer-events: none;
        }
        @media (max-width: 480px) {
          .qb-shell { width: calc(100% - 24px); padding: 32px 0 30px; }
          .qb-stage { min-height: 184px; }
          .qb-quote-mark { top: 0; left: 12px; font-size: 78px; }
          .qb-copy { padding: 24px 20px; font-size: 21px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .qb-quote-mark, .qb-copy, .qb-progress { animation: none !important; }
          .qb-progress { transform: translateX(-50%) scaleX(1); }
        }
      `}</style>

      <section id="quotes" ref={ref} className={revealClass} aria-label="Rotating quotes">
        <div className="qb-shell">
          <div className="qb-stage">
            <span className="qb-quote-mark" aria-hidden="true">“</span>
            <blockquote className="qb-copy" key={quoteIndex} aria-live="polite" aria-atomic="true">
              “{QUOTES[quoteIndex]}”
            </blockquote>
            <span key={`progress-${quoteIndex}`} className="qb-progress" aria-hidden="true" />
          </div>
        </div>
      </section>
    </>
  );
}