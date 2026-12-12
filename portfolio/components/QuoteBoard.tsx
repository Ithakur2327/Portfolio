"use client";

import { useEffect, useState } from "react";
import { useReveal } from "./useReveal";

const QUOTES = [
  "Good technology gives people more time for what matters.",
  "Make the complex feel clear, and the useful feel effortless.",
  "Build with curiosity. Refine with care. Ship for people.",
  "Progress is not more features; it is fewer obstacles.",
  "Every thoughtful detail is a promise kept to the user.",
  "AI matters most when it expands what people can do.",
];

export function QuoteBoard() {
  const { ref, revealClass } = useReveal();
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setQuoteIndex((current) => (current + 1) % QUOTES.length);
    }, 7200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <style>{`
        .qb-shell {
          width: min(calc(100% - 36px), 900px);
          margin: 0 auto;
          padding: 18px 0 24px;
        }
        .qb-card {
          position: relative;
          display: grid;
          min-height: 164px;
          place-items: center;
          overflow: hidden;
          padding: 30px clamp(24px, 7vw, 76px);
          border: 1px solid var(--border);
          border-radius: 16px;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(10,186,181,0.08), transparent 58%),
            linear-gradient(145deg, var(--bg-secondary), var(--bg-base) 76%);
          isolation: isolate;
        }
        .qb-card::before {
          position: absolute;
          top: 0;
          left: 50%;
          width: min(34%, 180px);
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(10,186,181,0.75), transparent);
          transform: translateX(-50%);
          content: "";
        }
        .qb-quote-mark {
          position: absolute;
          top: 5px;
          left: clamp(14px, 4vw, 40px);
          color: rgba(10,186,181,0.18);
          font: 112px/1 Georgia, serif;
          pointer-events: none;
          animation: qb-mark 4s ease-in-out infinite;
        }
        .qb-copy {
          position: relative;
          z-index: 1;
          max-width: 720px;
          margin: 0;
          color: var(--text-primary);
          font-size: clamp(20px, 3vw, 31px);
          font-weight: 560;
          letter-spacing: -0.04em;
          line-height: 1.35;
          text-align: center;
          text-wrap: pretty;
          animation: qb-quote-enter 560ms cubic-bezier(0.2,0.8,0.2,1) both;
        }
        .qb-progress {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          height: 2px;
          transform: scaleX(0);
          transform-origin: left center;
          background: linear-gradient(90deg, rgba(10,186,181,0.18), #0abab5, rgba(10,186,181,0.5));
          animation: qb-progress 7200ms linear both;
        }
        @keyframes qb-progress { to { transform: scaleX(1); } }
        @keyframes qb-mark {
          0%, 100% { opacity: 0.58; transform: translateY(0); }
          50% { opacity: 0.9; transform: translateY(-3px); }
        }
        @keyframes qb-quote-enter {
          from { opacity: 0; filter: blur(2px); transform: translate3d(0,8px,0); }
          to { opacity: 1; transform: translate3d(0,0,0); }
        }
        @media (max-width: 480px) {
          .qb-shell { width: calc(100% - 24px); padding: 14px 0 20px; }
          .qb-card { min-height: 150px; padding: 28px 18px; border-radius: 14px; }
          .qb-quote-mark { top: 2px; font-size: 92px; }
          .qb-copy { font-size: 22px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .qb-quote-mark, .qb-copy, .qb-progress { animation: none !important; }
          .qb-progress { transform: scaleX(1); }
        }
      `}</style>

      <section id="quotes" ref={ref} className={revealClass} aria-label="Rotating quotes">
        <div className="qb-shell">
          <div className="qb-card">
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
