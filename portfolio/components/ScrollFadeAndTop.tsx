"use client";
import { useEffect, useRef, useState } from "react";

function ArrowUpIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

export function ScrollFadeAndTop() {
  const [scrolledPast, setScrolledPast] = useState(false);
  const [dimmed, setDimmed] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const lastY = useRef(0);
  const scrolledPastRef = useRef(false);
  const dimmedRef = useRef(false);
  const progressPathRef = useRef<SVGRectElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const footer = document.getElementById("site-footer-root");
    let observer: IntersectionObserver | null = null;
    let boundsObserver: ResizeObserver | null = null;
    if (footer) {
      observer = new IntersectionObserver(
        ([entry]) => setFooterVisible(entry.isIntersecting),
        { rootMargin: "0px 0px -15% 0px", threshold: 0 }
      );
      observer.observe(footer);
    }

    let raf: number | null = null;
    let progressEnd = 1;
    const updateProgressEnd = () => {
      const y = window.scrollY;
      const footerEnd = footer
        ? footer.getBoundingClientRect().top + y - window.innerHeight * 0.85
        : document.documentElement.scrollHeight - window.innerHeight;
      progressEnd = Math.max(1, footerEnd);
      onScroll();
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const scrollProgress = Math.min(1, Math.max(0, y / progressEnd));
        if (progressPathRef.current) {
          progressPathRef.current.style.strokeDashoffset = String(100 * (1 - scrollProgress));
        }
        const nextScrolledPast = y > 0;
        if (nextScrolledPast !== scrolledPastRef.current) {
          scrolledPastRef.current = nextScrolledPast;
          setScrolledPast(nextScrolledPast);
        }
        const nextDimmed = y > lastY.current + 1;
        if (nextDimmed !== dimmedRef.current) {
          dimmedRef.current = nextDimmed;
          setDimmed(nextDimmed);
        }
        lastY.current = y;
        raf = null;
      });
    };
    boundsObserver = new ResizeObserver(updateProgressEnd);
    boundsObserver.observe(document.documentElement);
    if (footer) boundsObserver.observe(footer);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateProgressEnd);
    window.addEventListener("load", updateProgressEnd);
    updateProgressEnd();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateProgressEnd);
      window.removeEventListener("load", updateProgressEnd);
      observer?.disconnect();
      boundsObserver?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const show = scrolledPast && !footerVisible;

  return (
    <>
      <div
        className="scroll-bottom-glass"
        aria-hidden="true"
        style={{ opacity: footerVisible ? 0 : 1 }}
      />

      <button
        type="button"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "fixed",
          right: 16,
          bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
          zIndex: 45,
          width: 38, height: 38,
          borderRadius: 10,
          border: "1px solid var(--border)",
          background: "var(--bg-secondary)",
          color: "var(--text-secondary)",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer",
          opacity: show ? (dimmed && !hovered ? 0.3 : 1) : 0,
          transform: show ? "translateY(0)" : "translateY(8px)",
          pointerEvents: show ? "auto" : "none",
          transition: "opacity 0.3s ease, transform 0.3s ease, background 0.15s ease, color 0.15s ease, border-color 0.15s ease",
        }}
      >
        <svg
          aria-hidden="true"
          width="38"
          height="38"
          viewBox="0 0 38 38"
          style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}
        >
          <rect
            ref={progressPathRef}
            x="0.75"
            y="0.75"
            width="36.5"
            height="36.5"
            rx="9.25"
            fill="none"
            stroke="#d4af37"
            strokeWidth="1.5"
            strokeDasharray="100"
            strokeDashoffset="100"
            pathLength="100"
            strokeLinecap="round"
          />
        </svg>
        <ArrowUpIcon />
      </button>
    </>
  );
}