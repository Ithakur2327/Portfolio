"use client";
import { useEffect, useRef } from "react";
import { CloudShader } from "./CloudShader";

/**
 * The theme-aware sparkles/clouds backdrop between the navbar and hero.
 * It is about 1.3× the navbar height (`--bridge-h`).
 *   • dark theme  → black sky with slowly breathing sparkles (2D canvas)
 *   • light theme → blue sky + small drifting clouds (WebGL shader)
 * The layer that shows is chosen by CSS (`html.light`), so there is no theme
 * flash on load; the inactive layer is paused (not destroyed), so switching
 * theme is instant and never shows a half-initialised canvas.
 */

// Sampled from public/avatar-light.jpg so the sky melts into the portrait.
const SKY_BOTTOM = "#66bcdf";
const SKY_TOP = "#4ea6d9";
// Nothing is drawn in this strip at the bottom, so no dot or streak can touch the line under the bridge.
const BOTTOM_CLEAR = 12;

const isLight = () => document.documentElement.classList.contains("light");

function Sparkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    type Dot = { x: number; y: number; vx: number; vy: number; r: number; phase: number; speed: number; minOp: number; maxOp: number };
    let W = 0;
    let H = 0;
    let dots: Dot[] = [];

    const spawn = (): Dot => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.018,
      minOp: 0.08 + Math.random() * 0.1,
      maxOp: 0.35 + Math.random() * 0.4,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(18, Math.min(90, Math.round((W * H) / 1500)));
      dots = Array.from({ length: count }, spawn);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let raf = 0;
    let inView = false;

    let last = 0;
    let nextStar = 2 + Math.random() * 3;
    let stars: { x: number; y: number; vx: number; vy: number; len: number; life: number; span: number }[] = [];

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      if (document.body.classList.contains("modal-open")) return;
      const dt = last ? Math.min((time - last) / 1000, 0.05) : 0;
      last = time;
      const k = dt * 60;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, Math.max(0, H - BOTTOM_CLEAR));
      ctx.clip();
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.phase += d.speed * k;
        if (d.phase > Math.PI * 2) d.phase -= Math.PI * 2;
        d.x += d.vx * k;
        d.y += d.vy * k;
        if (d.x < -4) d.x = W + 4;
        if (d.x > W + 4) d.x = -4;
        if (d.y < -4) d.y = H + 4;
        if (d.y > H + 4) d.y = -4;
        const edge = Math.min(1, Math.max(0, (H - BOTTOM_CLEAR - 4 - d.y) / 14));
        ctx.globalAlpha = (d.minOp + (d.maxOp - d.minOp) * (0.5 + 0.5 * Math.sin(d.phase))) * edge;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (W > 0) {
        nextStar -= dt;
        if (nextStar <= 0) {
          nextStar = 6 + Math.random() * 4;
          const count = 1 + Math.floor(Math.random() * 3);
          const baseX = -60 + Math.random() * W * 0.2;
          const baseY = -30 + Math.random() * H * 0.2;
          const angle = Math.atan2(H * 1.1 - baseY, W * 1.05 - baseX);
          const ux = Math.cos(angle);
          const uy = Math.sin(angle);
          const px = -uy;
          const py = ux;
          const speed = 300 + Math.random() * 80;
          for (let i = 0; i < count; i += 1) {
            const side = (i - (count - 1) / 2) * (14 + Math.random() * 8);
            const x = baseX + px * side - ux * i * 46;
            const y = baseY + py * side - uy * i * 46;
            const distance = Math.hypot(W * 1.05 - x, H * 1.1 - y);
            stars.push({
              x,
              y,
              vx: ux * speed,
              vy: uy * speed,
              len: 170 + Math.random() * 80,
              life: 0,
              span: distance / speed + 0.8,
            });
          }
        }
        stars = stars.filter(st => st.life < st.span);
        for (const st of stars) {
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          st.life += dt;
          const mag = Math.hypot(st.vx, st.vy);
          const ux = st.vx / mag;
          const uy = st.vy / mag;
          const alpha = Math.max(0, Math.min(1, st.life / 0.6, (st.span - st.life) / 0.8));
          const tx = st.x - ux * st.len;
          const ty = st.y - uy * st.len;
          const grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.75, `rgba(255,255,255,${(0.14 * alpha).toFixed(3)})`);
          grad.addColorStop(1, `rgba(255,255,255,${(0.42 * alpha).toFixed(3)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.45;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(st.x, st.y);
          ctx.stroke();
          const glow = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, 2.0);
          glow.addColorStop(0, `rgba(255,255,255,${(0.5 * alpha).toFixed(3)})`);
          glow.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(st.x, st.y, 2.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };
    const sync = () => {
      const run =
        inView && !document.hidden && !isLight() && !document.documentElement.classList.contains("intro-active");
      if (run && !raf) raf = requestAnimationFrame(draw);
      else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      inView = !!e?.isIntersecting;
      sync();
    });
    io.observe(canvas);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("intro:complete", sync);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      mo.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("intro:complete", sync);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="bridge-canvas" />;
}

export function SparklesBridge() {
  return (
    <div className="bridge" aria-hidden="true">
      <div className="bridge-layer bridge-dark">
        <Sparkles />
      </div>
      <div className="bridge-layer bridge-sky" style={{ background: `linear-gradient(to top, ${SKY_BOTTOM}, ${SKY_TOP})` }}>
        <CloudShader
          cloudColor="#ffffff"
          skyTopColor={SKY_TOP}
          skyBottomColor={SKY_BOTTOM}
          cloudScale={0.55}
          isActive={isLight}
        />
      </div>
    </div>
  );
}