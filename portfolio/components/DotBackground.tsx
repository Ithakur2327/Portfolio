"use client";
function isLowEndDevice() {
  if (typeof navigator === "undefined") return false;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return cores <= 4 || memory <= 4;
}
import { useEffect, useRef } from "react";
import { useTheme } from "./ThemeProvider";

const SPACING = 4.5;

function dotAxis(length: number, fit: boolean) {
  if (!fit) return { count: Infinity, step: SPACING, offset: length / 2 };
  const count = Math.max(1, Math.floor(length / SPACING));
  if (count === 1) return { count, step: SPACING, offset: length / 2 };
  return { count, step: (length - SPACING) / (count - 1), offset: SPACING / 2 };
}

function dotRange(axis: { count: number; step: number; offset: number }, start: number, size: number) {
  const low = axis.count === Infinity ? -Infinity : 0;
  const high = axis.count === Infinity ? Infinity : axis.count - 1;
  return [
    Math.max(low, Math.ceil((start - axis.offset) / axis.step)),
    Math.min(high, Math.floor((start + size - axis.offset) / axis.step)),
  ] as const;
}
const RADIUS = 110;
const RADIUS2 = RADIUS * RADIUS;
const DOT_R = 1;
const TAU = Math.PI * 2;

const smoothstep = (t: number) => {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
};

type Field = {
  el: HTMLElement;
  visible: boolean;
  onPointer: (clientX: number, clientY: number, active: boolean) => void;
};

const fields = new Set<Field>();
const pointer = { x: -9999, y: -9999, active: false };
let hubFrame = 0;
let hubBound = false;

function hubFlush() {
  hubFrame = 0;
  fields.forEach(f => {
    if (f.visible) f.onPointer(pointer.x, pointer.y, pointer.active);
  });
}
function hubSchedule() {
  if (!hubFrame) hubFrame = requestAnimationFrame(hubFlush);
}
function hubBind() {
  if (hubBound) return;
  hubBound = true;
  window.addEventListener(
    "pointermove",
    e => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      hubSchedule();
    },
    { passive: true },
  );
  const off = () => {
    if (!pointer.active) return;
    pointer.active = false;
    hubSchedule();
  };
  document.documentElement.addEventListener("mouseleave", off);
  window.addEventListener("scroll", off, { passive: true });
}

export function DotField({ interactive = true }: { interactive?: boolean }) {
  const { theme } = useTheme();
  const activeColor = theme === "dark" ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.24)";
  const activeRef = useRef(activeColor);
  activeRef.current = activeColor;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!interactive) return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    hubBind();

    let w = 0;
    let h = 0;
    let dpr = 1;
    let sized = false;
    let drawn = false;

    const SIZE = RADIUS * 2;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, isLowEndDevice() ? 1 : 2);
      const rect = root.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(SIZE * dpr);
      canvas.height = Math.round(SIZE * dpr);
      canvas.style.width = `${SIZE}px`;
      canvas.style.height = `${SIZE}px`;
      sized = true;
    };

    const clear = () => {
      if (!drawn) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawn = false;
    };

    const field: Field = {
      el: root,
      visible: false,
      onPointer(cx, cy, active) {
        if (!active) {
          clear();
          return;
        }
        const rect = root.getBoundingClientRect();
        const mx = cx - rect.left;
        const my = cy - rect.top;
        if (!active || mx < -RADIUS || mx > rect.width + RADIUS || my < -RADIUS || my > rect.height + RADIUS) {
          clear();
          return;
        }
        if (!sized || Math.abs(rect.width - w) > 1 || Math.abs(rect.height - h) > 1) resize();

        const x0 = mx - RADIUS;
        const y0 = my - RADIUS;
        canvas.style.transform = `translate3d(${x0}px, ${y0}px, 0)`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, SIZE, SIZE);
        ctx.fillStyle = activeRef.current;

        const fit = root.closest(".dot-join") !== null;
        const axisX = dotAxis(rect.width, fit);
        const axisY = dotAxis(rect.height, fit);
        const [kx0, kx1] = dotRange(axisX, x0, SIZE);
        const [ky0, ky1] = dotRange(axisY, y0, SIZE);
        for (let kx = kx0; kx <= kx1; kx++) {
          const x = axisX.offset + kx * axisX.step;
          if (x < 0 || x > rect.width) continue;
          for (let ky = ky0; ky <= ky1; ky++) {
            const y = axisY.offset + ky * axisY.step;
            if (y < 0 || y > rect.height) continue;
            const dx = x - mx;
            const dy = y - my;
            const d2 = dx * dx + dy * dy;
            if (d2 >= RADIUS2) continue;
            const f = smoothstep(1 - Math.sqrt(d2) / RADIUS);
            if (f <= 0.001) continue;
            ctx.globalAlpha = f;
            ctx.beginPath();
            ctx.arc(x - x0, y - y0, DOT_R + f, 0, TAU);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        drawn = true;
      },
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        field.visible = !!entry?.isIntersecting;
        if (!field.visible) clear();
      },
      { rootMargin: `${RADIUS}px 0px` },
    );
    io.observe(root);
    fields.add(field);

    return () => {
      io.disconnect();
      fields.delete(field);
    };
  }, [interactive]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="dot-field"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}
    >
      {interactive && (
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", left: 0, top: 0, display: "block", willChange: "transform" }}
        />
      )}
    </div>
  );
}

export function DotDivider({ height = 38 }: { height?: number }) {
  return (
    <div
      aria-hidden="true"
      className="dot-divider"
      style={{
        position: "relative", left: "50%", marginLeft: "-50vw",
        width: "100vw", height,
        overflow: "hidden",
      }}
    >
      <DotField interactive />
    </div>
  );
}

export function DotJoin({ end = false, compact = false }: { end?: boolean; compact?: boolean }) {
  return (
    <div aria-hidden="true" className={`dot-join${end ? " dot-join--end" : ""}${compact ? " dot-join--compact" : ""}`}>
      <div className="dot-join__in">
        <div className="dot-join__field">
          <DotField interactive />
        </div>
      </div>
    </div>
  );
}