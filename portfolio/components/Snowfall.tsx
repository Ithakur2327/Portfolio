"use client";

import { useEffect, useRef } from "react";

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  cursorPushX: number;
  cursorPushY: number;
  phase: number;
  opacity: number;
};

function createSnowflake(width: number, height: number, startAbove = false): Snowflake {
  const isForeground = Math.random() < 0.12;
  const radius = isForeground
    ? 2.5 + Math.random() * 1.1
    : 0.45 + Math.random() * 1.9;

  return {
    x: Math.random() * width,
    y: startAbove ? -Math.random() * height : Math.random() * height,
    radius,
    speed: 15 + radius * 13 + Math.random() * 13,
    drift: (Math.random() - 0.5) * 9,
    sway: 2 + Math.random() * 4,
    cursorPushX: 0,
    cursorPushY: 0,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.28 + Math.random() * 0.52,
  };
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let previousTime = 0;
    let wind = 0;
    let targetWind = 0;
    let windChangeIn = 0;
    let pointerX = -Infinity;
    let pointerY = -Infinity;
    let flakes: Snowflake[] = [];

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(110, Math.max(34, Math.round((width * height) / 14000)));
      flakes = Array.from({ length: count }, () => createSnowflake(width, height));
    };

    const animate = (time: number) => {
      animationFrame = window.requestAnimationFrame(animate);
      if (document.hidden) {
        previousTime = time;
        return;
      }

      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
      previousTime = time;
      windChangeIn -= delta;
      if (windChangeIn <= 0) {
        targetWind = (Math.random() - 0.5) * 18;
        windChangeIn = 3 + Math.random() * 5;
      }
      wind += (targetWind - wind) * Math.min(delta * 0.35, 1);
      context.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.phase += delta * (0.45 + flake.radius * 0.2);
        const pointerActive = Number.isFinite(pointerX) && Number.isFinite(pointerY);
        const pointerDx = pointerActive ? flake.x - pointerX : 0;
        const pointerDy = pointerActive ? flake.y - pointerY : 0;
        const pointerDistance = Math.hypot(pointerDx, pointerDy);
        const influence = Math.max(0, 1 - pointerDistance / 120);
        const pushStrength = influence * influence * 105;
        const targetPushX = pointerDistance > 0 ? (pointerDx / pointerDistance) * pushStrength : 0;
        const targetPushY = pointerDistance > 0 ? (pointerDy / pointerDistance) * pushStrength * 0.65 : 0;
        flake.cursorPushX += (targetPushX - flake.cursorPushX) * Math.min(delta * 7, 1);
        flake.cursorPushY += (targetPushY - flake.cursorPushY) * Math.min(delta * 7, 1);
        flake.x += (
          flake.drift +
          wind * 0.55 +
          Math.sin(flake.phase) * flake.sway +
          flake.cursorPushX
        ) * delta;
        flake.y += (flake.speed + flake.cursorPushY) * delta;

        if (flake.y > height + flake.radius) {
          Object.assign(flake, createSnowflake(width, height, true));
        } else if (flake.x < -8) {
          flake.x = width + 8;
        } else if (flake.x > width + 8) {
          flake.x = -8;
        }

        if (flake.radius > 2.5) {
          context.beginPath();
          context.moveTo(flake.x - wind * 0.012, flake.y - flake.radius * 2.1);
          context.lineTo(flake.x, flake.y);
          context.strokeStyle = `rgba(235, 246, 255, ${flake.opacity * 0.16})`;
          context.lineWidth = Math.max(0.45, flake.radius * 0.32);
          context.stroke();
        }

        context.beginPath();
        context.ellipse(
          flake.x,
          flake.y,
          flake.radius * (0.78 + Math.sin(flake.phase) * 0.06),
          flake.radius * 0.88,
          Math.sin(flake.phase) * 0.25,
          0,
          Math.PI * 2,
        );
        context.fillStyle = `rgba(235, 246, 255, ${flake.opacity})`;
        if (flake.radius > 2.5) {
          context.shadowColor = `rgba(220, 239, 255, ${flake.opacity * 0.55})`;
          context.shadowBlur = flake.radius * 1.3;
        }
        context.fill();
        context.shadowBlur = 0;
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) previousTime = 0;
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        pointerX = event.clientX;
        pointerY = event.clientY;
      }
    };
    const handlePointerLeave = () => {
      pointerX = -Infinity;
      pointerY = -Infinity;
    };

    resize();
    animationFrame = window.requestAnimationFrame(animate);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} id="snowfall-canvas" aria-hidden="true" />;
}
