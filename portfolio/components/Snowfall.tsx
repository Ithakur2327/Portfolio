"use client";

import { useEffect, useRef } from "react";

type Snowflake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  sway: number;
  phase: number;
  opacity: number;
};

type SnowSurface = {
  element: Element;
  x: number;
  y: number;
  width: number;
  depth: Float32Array;
  snowBins: number;
  isAvatar: boolean;
  position: "fixed" | "sticky" | "flow";
};

type ShedParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  opacity: number;
};

const SURFACE_BIN_SIZE = 4;
const SURFACE_BUCKET_SIZE = 64;
const MAX_SHED_PARTICLES = 180;

function getSurfaceY(surface: SnowSurface, x: number): number {
  if (!surface.isAvatar) return surface.y;
  const radius = surface.width / 2;
  const offset = x - (surface.x + radius);
  return surface.y + radius - Math.sqrt(Math.max(0, radius * radius - offset * offset));
}

function isSurfacePointAllowed(surface: SnowSurface, x: number): boolean {
  return !surface.isAvatar || Math.abs(x - (surface.x + surface.width / 2)) <= surface.width * 0.3;
}

function createSnowflake(width: number, height: number, startAbove = false): Snowflake {
  const isForeground = Math.random() < 0.08;
  const radius = isForeground
    ? 2.1 + Math.random() * 0.7
    : 0.25 + Math.random() * 1.1;

  return {
    x: Math.random() * width,
    y: startAbove ? -Math.random() * height : Math.random() * height,
    radius,
    speed: 15 + radius * 13 + Math.random() * 13,
    drift: (Math.random() - 0.5) * 9,
    sway: 2 + Math.random() * 4,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.14 + Math.random() * 0.38,
  };
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blurCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const blurCanvas = blurCanvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    const blurContext = blurCanvas?.getContext("2d", { alpha: true });
    if (!canvas || !blurCanvas || !context || !blurContext) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let previousTime = 0;
    let lastSurfaceRefresh = 0;
    let wind = 0;
    let targetWind = 0;
    let windChangeIn = 0;
    let pointerX = -Infinity;
    let pointerY = -Infinity;
    let pointerBrushUntil = 0;
    let pointerWindTarget = 0;
    let pointerWindUntil = 0;
    let pointerVelocityX = 0;
    let pointerVelocityY = 0;
    let previousPointerX = -Infinity;
    let previousPointerY = -Infinity;
    let previousPointerTime = 0;
    let scrollPauseUntil = 0;
    let previousWindowScrollX = window.scrollX;
    let previousWindowScrollY = window.scrollY;
    let surfacesDirty = true;
    let flakes: Snowflake[] = [];
    let surfaces: SnowSurface[] = [];
    let surfaceBuckets: SnowSurface[][] = [];
    const shedParticles: ShedParticle[] = [];
    const surfaceDepths = new WeakMap<Element, Float32Array>();

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      blurCanvas.width = Math.max(1, Math.round(width / 10));
      blurCanvas.height = Math.max(1, Math.round(height / 10));

      const count = Math.min(220, Math.max(72, Math.round((width * height) / 8500)));
      flakes = Array.from({ length: count }, () => createSnowflake(width, height));
      surfacesDirty = true;
    };

    const rebuildSurfaceBuckets = () => {
      surfaceBuckets = Array.from(
        { length: Math.ceil(width / SURFACE_BUCKET_SIZE) },
        () => [] as SnowSurface[],
      );
      for (const surface of surfaces) {
        const firstBucket = Math.max(0, Math.floor(surface.x / SURFACE_BUCKET_SIZE));
        const lastBucket = Math.min(
          surfaceBuckets.length - 1,
          Math.floor((surface.x + surface.width) / SURFACE_BUCKET_SIZE),
        );
        for (let bucket = firstBucket; bucket <= lastBucket; bucket += 1) {
          surfaceBuckets[bucket].push(surface);
        }
      }
    };

    const refreshSurfaces = (time: number) => {
      const nextSurfaces: SnowSurface[] = [];
      const candidates = document.querySelectorAll("img, button, a, #hero-avatar-anchor");

      for (const element of candidates) {
        if (element === canvas || element === blurCanvas) continue;
        if (element instanceof HTMLImageElement && element.closest("a, button")) continue;

        const isAvatar = element.id === "hero-avatar-anchor";
        const rect = element.getBoundingClientRect();
        if (
          rect.width < 8 ||
          rect.height < 6 ||
          (!isAvatar && (rect.width > 220 || rect.height > 80)) ||
          rect.bottom < 0 ||
          rect.top > height
        ) {
          continue;
        }

        const style = window.getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) < 0.1) {
          continue;
        }

        const binCount = Math.ceil(rect.width / SURFACE_BIN_SIZE);
        let depth = surfaceDepths.get(element);
        if (!depth || depth.length !== binCount) {
          depth = new Float32Array(binCount);
          surfaceDepths.set(element, depth);
        }
        let snowBins = 0;
        for (const amount of depth) {
          if (amount > 0.08) snowBins += 1;
        }

        nextSurfaces.push({
          element,
          x: rect.left,
          y: rect.top,
          width: rect.width,
          depth,
          snowBins,
          isAvatar,
          position:
            style.position === "fixed"
              ? "fixed"
              : style.position === "sticky"
                ? "sticky"
                : "flow",
        });
        if (nextSurfaces.length >= 320) break;
      }

      surfaces = nextSurfaces;
      rebuildSurfaceBuckets();
      surfacesDirty = false;
      lastSurfaceRefresh = time;
    };

    const drawSnowCaps = (pointerActive: boolean, delta: number) => {
      for (const surface of surfaces) {
        if (
          pointerActive &&
          surface.snowBins > 0 &&
          pointerX >= surface.x - 38 &&
          pointerX <= surface.x + surface.width + 38
        ) {
          for (let bin = 0; bin < surface.depth.length; bin += 1) {
            if (surface.depth[bin] <= 0.08) continue;
            const x = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
            if (!isSurfacePointAllowed(surface, x)) continue;
            const y = getSurfaceY(surface, x) - surface.depth[bin] / 2;
            const distance = Math.hypot(x - pointerX, y - pointerY);
            if (distance < 38 && shedParticles.length < MAX_SHED_PARTICLES) {
              const removed = Math.min(
                surface.depth[bin],
                delta * 14 * (1 - distance / 38),
              );
              const nextDepth = surface.depth[bin] - removed;
              if (nextDepth <= 0.08) {
                surface.depth[bin] = 0;
                surface.snowBins -= 1;
              } else {
                surface.depth[bin] = nextDepth;
              }
              if (removed > 0.04 && shedParticles.length < MAX_SHED_PARTICLES) {
                shedParticles.push({
                  x,
                  y: getSurfaceY(surface, x) - surface.depth[bin],
                  vx: (Math.random() - 0.5) * 28 - pointerVelocityX * 0.018,
                  vy: 12 + Math.random() * 24 + pointerVelocityY * 0.018,
                  radius: 0.45 + Math.random() * 1.15,
                  life: 0.7 + Math.random() * 0.45,
                  opacity: 0.45 + Math.random() * 0.45,
                });
              }
            }
          }
        }

        if (surface.snowBins === 0) continue;

        const gradient = context.createLinearGradient(0, surface.y - 8, 0, surface.y);
        gradient.addColorStop(0, "rgba(248, 251, 255, 0.98)");
        gradient.addColorStop(1, "rgba(221, 234, 246, 0.68)");
        context.fillStyle = gradient;

        let runStart = -1;
        for (let bin = 0; bin <= surface.depth.length; bin += 1) {
          const hasSnow = bin < surface.depth.length && surface.depth[bin] > 0.08;
          if (hasSnow && runStart < 0) runStart = bin;
          if (!hasSnow && runStart >= 0) {
            const runEnd = bin;
            const left = surface.x + runStart * SURFACE_BIN_SIZE;
            const right = surface.x + Math.min(runEnd * SURFACE_BIN_SIZE, surface.width);
            context.beginPath();
            context.moveTo(left, getSurfaceY(surface, left));
            for (let point = runStart; point < runEnd; point += 1) {
              const x = surface.x + Math.min((point + 0.5) * SURFACE_BIN_SIZE, surface.width);
              context.lineTo(x, getSurfaceY(surface, x) - surface.depth[point]);
            }
            context.lineTo(right, getSurfaceY(surface, right));
            context.closePath();
            context.fill();
            runStart = -1;
          }
        }
      }
    };

    const shedAccumulatedSnow = () => {
      for (const surface of surfaces) {
        for (let bin = 0; bin < surface.depth.length; bin += 1) {
          if (shedParticles.length >= MAX_SHED_PARTICLES) return;
          const depth = surface.depth[bin];
          if (depth <= 0.08) continue;

          const x = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
          if (!isSurfacePointAllowed(surface, x)) continue;
          surface.depth[bin] = 0;
          surface.snowBins -= 1;
          shedParticles.push({
            x,
            y: getSurfaceY(surface, x) - depth,
            vx: (Math.random() - 0.5) * 32,
            vy: 16 + Math.random() * 28,
            radius: 0.65 + Math.random() * 1.15,
            life: 0.75 + Math.random() * 0.5,
            opacity: 0.5 + Math.random() * 0.45,
          });
        }
      }
    };

    const animate = (time: number) => {
      animationFrame = window.requestAnimationFrame(animate);
      if (document.hidden) {
        previousTime = time;
        return;
      }

      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.04) : 0;
      previousTime = time;
      const scrolling = time < scrollPauseUntil;
      if (!scrolling && (surfacesDirty || time - lastSurfaceRefresh > 800)) {
        refreshSurfaces(time);
      }

      windChangeIn -= delta;
      if (windChangeIn <= 0) {
        targetWind = (Math.random() - 0.5) * 24;
        windChangeIn = 4 + Math.random() * 4;
      }
      const pointerWind = time < pointerWindUntil ? pointerWindTarget : 0;
      const windTarget = targetWind * 0.35 + pointerWind;
      wind += (windTarget - wind) * Math.min(delta * 2.4, 1);
      context.clearRect(0, 0, width, height);
      blurContext.clearRect(0, 0, blurCanvas.width, blurCanvas.height);

      drawSnowCaps(time < pointerBrushUntil, delta);
      pointerVelocityX *= Math.exp(-delta * 6);
      pointerVelocityY *= Math.exp(-delta * 6);

      for (const flake of flakes) {
        flake.phase += delta * (0.45 + flake.radius * 0.2);
        const nextX = flake.x + (
          flake.drift +
          wind * 0.72 +
          Math.sin(flake.phase) * flake.sway
        ) * delta;
        const nextY = flake.y + flake.speed * delta;
        let landingSurface: SnowSurface | undefined;
        let landingBin = -1;
        let landingY = Infinity;

        const bucket = surfaceBuckets[
          Math.max(0, Math.min(surfaceBuckets.length - 1, Math.floor(nextX / SURFACE_BUCKET_SIZE)))
        ] ?? [];
        for (const surface of bucket) {
          if (nextX < surface.x || nextX > surface.x + surface.width) continue;
          const maximumSurfaceY = surface.y + (surface.isAvatar ? surface.width / 2 : 0);
          if (nextY + flake.radius < surface.y - 8 || flake.y > maximumSurfaceY) continue;

          const bin = Math.min(
            surface.depth.length - 1,
            Math.floor((nextX - surface.x) / SURFACE_BIN_SIZE),
          );
          if (!isSurfacePointAllowed(surface, nextX)) continue;
          const topX = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
          const top = getSurfaceY(surface, topX) - surface.depth[bin];
          if (
            flake.y <= top &&
            nextY + flake.radius >= top &&
            top < landingY
          ) {
            landingSurface = surface;
            landingBin = bin;
            landingY = top;
          }
        }

        if (landingSurface && landingBin >= 0) {
          const deposit = flake.radius > 1.8 ? 3.4 : 2.2;
          const addSnow = (bin: number, amount: number) => {
            if (landingSurface.depth[bin] <= 0.08) landingSurface.snowBins += 1;
            landingSurface.depth[bin] = Math.min(8, landingSurface.depth[bin] + amount);
          };
          addSnow(landingBin, deposit);
          if (landingBin > 0) {
            addSnow(landingBin - 1, deposit * 0.28);
          }
          if (landingBin < landingSurface.depth.length - 1) {
            addSnow(landingBin + 1, deposit * 0.28);
          }
          Object.assign(flake, createSnowflake(width, height, true));
          continue;
        }

        flake.x = nextX;
        flake.y = nextY;
        if (flake.y > height + flake.radius) {
          Object.assign(flake, createSnowflake(width, height, true));
        } else if (flake.x < -8) {
          flake.x = width + 8;
        } else if (flake.x > width + 8) {
          flake.x = -8;
        }

        if (flake.radius > 1.8) {
          blurContext.beginPath();
          blurContext.arc(
            (flake.x / width) * blurCanvas.width,
            (flake.y / height) * blurCanvas.height,
            0.55,
            0,
            Math.PI * 2,
          );
          blurContext.fillStyle = `rgba(235, 246, 255, ${flake.opacity * 0.75})`;
          blurContext.fill();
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
        if (flake.radius > 1.8) {
          context.shadowColor = `rgba(220, 239, 255, ${flake.opacity * 0.55})`;
          context.shadowBlur = flake.radius * 1.3;
        }
        context.fill();
        context.shadowBlur = 0;
      }

      for (let index = shedParticles.length - 1; index >= 0; index -= 1) {
        const particle = shedParticles[index];
        particle.life -= delta;
        particle.vy += 28 * delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (particle.life <= 0) {
          shedParticles.splice(index, 1);
          continue;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(235, 246, 255, ${particle.opacity * Math.min(1, particle.life * 1.8)})`;
        context.fill();
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) previousTime = 0;
    };
    const updatePointer = (event: PointerEvent) => {
      const now = performance.now();
      if (previousPointerTime > 0) {
        const elapsed = Math.max((now - previousPointerTime) / 1000, 0.001);
        pointerVelocityX = Math.max(-700, Math.min(700, (event.clientX - previousPointerX) / elapsed));
        pointerVelocityY = Math.max(-700, Math.min(700, (event.clientY - previousPointerY) / elapsed));
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      previousPointerX = pointerX;
      previousPointerY = pointerY;
      previousPointerTime = now;
    };
    const handlePointerMove = (event: PointerEvent) => {
      updatePointer(event);
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        pointerWindTarget = Math.max(-80, Math.min(80, pointerVelocityX * 0.2));
        pointerWindUntil = performance.now() + 240;
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      updatePointer(event);
      pointerBrushUntil = performance.now() + 900;
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        pointerWindTarget = Math.max(-80, Math.min(80, pointerVelocityX * 0.2));
        pointerWindUntil = performance.now() + 240;
      }
    };
    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        pointerBrushUntil = performance.now() + 500;
      }
    };
    const handlePointerLeave = () => {
      pointerBrushUntil = 0;
      pointerVelocityX = 0;
      pointerVelocityY = 0;
    };
    const handleScroll = (event: Event) => {
      const now = performance.now();
      const newScrollBurst = now >= scrollPauseUntil;
      const target = event.target;
      if (
        target === document ||
        target === document.documentElement ||
        target === document.body ||
        target === window
      ) {
        const deltaX = window.scrollX - previousWindowScrollX;
        const deltaY = window.scrollY - previousWindowScrollY;
        previousWindowScrollX = window.scrollX;
        previousWindowScrollY = window.scrollY;

        for (const surface of surfaces) {
          if (surface.position === "fixed") continue;
          if (surface.position === "sticky") {
            const rect = surface.element.getBoundingClientRect();
            surface.x = rect.left;
            surface.y = rect.top;
          } else {
            surface.x -= deltaX;
            surface.y -= deltaY;
          }
        }
      } else if (target instanceof Element) {
        for (const surface of surfaces) {
          if (surface.position === "fixed" || !target.contains(surface.element)) continue;
          const rect = surface.element.getBoundingClientRect();
          surface.x = rect.left;
          surface.y = rect.top;
        }
      }

      if (newScrollBurst) shedAccumulatedSnow();
      rebuildSurfaceBuckets();
      surfacesDirty = true;
      scrollPauseUntil = now + 180;
    };

    resize();
    animationFrame = window.requestAnimationFrame(animate);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div className="snowfall-overlay" aria-hidden="true">
      <canvas ref={blurCanvasRef} id="snowfall-blur-canvas" />
      <canvas ref={canvasRef} id="snowfall-canvas" />
    </div>
  );
}
