"use client";

import { useEffect, useRef } from "react";

/*
 * Snowfall tuned for a natural look:
 *  - far flakes: small, soft dots that fall at varied speeds;
 *  - near flakes: large, very soft out-of-focus blobs (no crisp shapes), a few,
 *    falling faster in front of the others;
 *  - wind: gusts that change every few seconds, which push every flake sideways
 *    (near flakes feel the wind more, which gives depth);
 *  - settling: snow builds up on surfaces only to a limit, then slides off, with
 *    small periodic brush-offs.
 */

type Flake = {
  x: number;
  y: number;
  near: boolean;
  radius: number;
  size: number;
  speed: number;
  drift: number;
  sway: number;
  windFactor: number;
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

const MAX_PIXEL_RATIO = 2;
const MAX_FRAME_DELTA = 0.04;
const MIN_FLAKES = 36;
const MAX_FLAKES = 110;
const FLAKES_PER_PX = 1 / 19000;
const NEAR_SHARE = 0.1;
const SNOW_RGB = "240, 246, 255";

const SURFACE_BIN_SIZE = 4;
const SURFACE_BUCKET_SIZE = 64;
const SURFACE_REFRESH_MS = 900;
const PILE_LIMIT = 2.4;
const AVALANCHE_MS = 1700;
const MAX_SHED_PARTICLES = 120;

/* Small soft dot. */
function createDotSprite(): HTMLCanvasElement | null {
  const size = 32;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext("2d");
  if (!g) return null;
  const c = size / 2;
  const gradient = g.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, `rgba(${SNOW_RGB}, 1)`);
  gradient.addColorStop(0.45, `rgba(${SNOW_RGB}, 0.85)`);
  gradient.addColorStop(1, `rgba(${SNOW_RGB}, 0)`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  return sprite;
}

/* Very soft out-of-focus blob for near flakes. */
function createBokehSprite(): HTMLCanvasElement | null {
  const size = 96;
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext("2d");
  if (!g) return null;
  const c = size / 2;
  const gradient = g.createRadialGradient(c, c, 0, c, c, c);
  gradient.addColorStop(0, `rgba(${SNOW_RGB}, 0.7)`);
  gradient.addColorStop(0.35, `rgba(${SNOW_RGB}, 0.5)`);
  gradient.addColorStop(0.7, `rgba(${SNOW_RGB}, 0.14)`);
  gradient.addColorStop(1, `rgba(${SNOW_RGB}, 0)`);
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  return sprite;
}

function getSurfaceY(surface: SnowSurface, x: number): number {
  if (!surface.isAvatar) return surface.y;
  const radius = surface.width / 2;
  const offset = x - (surface.x + radius);
  return surface.y + radius - Math.sqrt(Math.max(0, radius * radius - offset * offset));
}

function isSurfacePointAllowed(surface: SnowSurface, x: number): boolean {
  return !surface.isAvatar || Math.abs(x - (surface.x + surface.width / 2)) <= surface.width * 0.3;
}

function createFlake(width: number, height: number, startAbove = false): Flake {
  const near = Math.random() < NEAR_SHARE;
  return {
    x: Math.random() * width,
    y: startAbove ? -Math.random() * 60 : Math.random() * height,
    near,
    radius: near ? 0 : 0.5 + Math.random() * 0.9,
    size: near ? 12 + Math.random() * 12 : 0,
    speed: near ? 95 + Math.random() * 35 : 42 + Math.random() * 62,
    drift: (Math.random() - 0.5) * 6,
    sway: near ? 10 + Math.random() * 8 : 6 + Math.random() * 10,
    windFactor: near ? 1.1 : 0.55 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    opacity: near ? 0.12 + Math.random() * 0.1 : 0.22 + Math.random() * 0.36,
  };
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dotSprite = createDotSprite();
    const bokehSprite = createBokehSprite();
    if (!dotSprite || !bokehSprite) return;

    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let previousTime = 0;
    let lastSurfaceRefresh = 0;
    let lastAvalanche = 0;
    let wind = 0;
    let gustTarget = 0;
    let gustTimer = 0;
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
    let flakes: Flake[] = [];
    let surfaces: SnowSurface[] = [];
    let surfaceBuckets: SnowSurface[][] = [];
    const shedParticles: ShedParticle[] = [];
    const surfaceDepths = new WeakMap<Element, Float32Array>();

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const count = Math.min(MAX_FLAKES, Math.max(MIN_FLAKES, Math.round(width * height * FLAKES_PER_PX)));
      flakes = Array.from({ length: count }, () => createFlake(width, height));
      surfacesDirty = true;
    };

    const rebuildSurfaceBuckets = () => {
      surfaceBuckets = Array.from(
        { length: Math.max(1, Math.ceil(width / SURFACE_BUCKET_SIZE)) },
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
        if (element === canvas) continue;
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
          position: style.position === "fixed" ? "fixed" : style.position === "sticky" ? "sticky" : "flow",
        });
        if (nextSurfaces.length >= 320) break;
      }

      surfaces = nextSurfaces;
      rebuildSurfaceBuckets();
      surfacesDirty = false;
      lastSurfaceRefresh = time;
    };

    /* Loose snow slides sideways (with the wind) and falls. */
    const emitShed = (surface: SnowSurface, bin: number, count: number) => {
      for (let k = 0; k < count; k += 1) {
        if (shedParticles.length >= MAX_SHED_PARTICLES) return;
        const x = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE + (Math.random() - 0.5) * SURFACE_BIN_SIZE;
        if (!isSurfacePointAllowed(surface, x)) continue;
        const side = Math.random() < 0.5 ? -1 : 1;
        shedParticles.push({
          x,
          y: getSurfaceY(surface, x) - 1,
          vx: side * (8 + Math.random() * 18) + wind * 0.6,
          vy: 8 + Math.random() * 14,
          radius: 0.5 + Math.random() * 0.8,
          life: 0.8 + Math.random() * 0.6,
          opacity: 0.45 + Math.random() * 0.35,
        });
      }
    };

    /* Snow builds up only to PILE_LIMIT. A full bin sheds the new flake, and the
       neighbours take a share so the pile keeps a soft, rounded shape. */
    const depositSnow = (surface: SnowSurface, bin: number, amount: number) => {
      const current = surface.depth[bin];
      const room = PILE_LIMIT - current;
      if (room <= 0.05) {
        emitShed(surface, bin, 1);
        return;
      }
      if (current <= 0.08) surface.snowBins += 1;
      surface.depth[bin] = current + Math.min(room, amount);

      const spill = amount * 0.3;
      for (const neighbour of [bin - 1, bin + 1]) {
        if (neighbour < 0 || neighbour >= surface.depth.length) continue;
        const neighbourRoom = PILE_LIMIT * 0.6 - surface.depth[neighbour];
        if (neighbourRoom <= 0) continue;
        if (surface.depth[neighbour] <= 0.08) surface.snowBins += 1;
        surface.depth[neighbour] += Math.min(neighbourRoom, spill);
      }
    };

    /* Periodic brush-off: piles near the limit partly slide away. */
    const avalanche = () => {
      for (const surface of surfaces) {
        for (let bin = 0; bin < surface.depth.length; bin += 1) {
          const depth = surface.depth[bin];
          if (depth < PILE_LIMIT * 0.9 || Math.random() > 0.5) continue;
          surface.depth[bin] = depth * 0.4;
          if (surface.depth[bin] <= 0.08) {
            surface.depth[bin] = 0;
            surface.snowBins -= 1;
          }
          emitShed(surface, bin, 2);
        }
      }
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
              const removed = Math.min(surface.depth[bin], delta * 12 * (1 - distance / 38));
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
                  vx: (Math.random() - 0.5) * 24 - pointerVelocityX * 0.018,
                  vy: 10 + Math.random() * 18 + pointerVelocityY * 0.018,
                  radius: 0.45 + Math.random() * 0.9,
                  life: 0.7 + Math.random() * 0.45,
                  opacity: 0.45 + Math.random() * 0.4,
                });
              }
            }
          }
        }

        if (surface.snowBins === 0) continue;

        const gradient = context.createLinearGradient(0, surface.y - PILE_LIMIT, 0, surface.y);
        gradient.addColorStop(0, "rgba(248, 251, 255, 0.96)");
        gradient.addColorStop(1, "rgba(221, 234, 246, 0.7)");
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

    /* A scroll burst brushes loose snow off whatever is moving. */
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
            vx: (Math.random() - 0.5) * 26,
            vy: 14 + Math.random() * 20,
            radius: 0.6 + Math.random() * 0.9,
            life: 0.75 + Math.random() * 0.5,
            opacity: 0.5 + Math.random() * 0.4,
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

      const delta = previousTime ? Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA) : 0;
      previousTime = time;
      const scrolling = time < scrollPauseUntil;
      if (!scrolling && (surfacesDirty || time - lastSurfaceRefresh > SURFACE_REFRESH_MS)) {
        refreshSurfaces(time);
      }
      if (!scrolling && time - lastAvalanche > AVALANCHE_MS) {
        lastAvalanche = time;
        avalanche();
      }

      // Gusts: a new target every few seconds, eased in, so the wind swells and fades.
      gustTimer -= delta;
      if (gustTimer <= 0) {
        gustTarget = 4 + Math.random() * 22 - (Math.random() < 0.3 ? 12 : 0);
        gustTimer = 4 + Math.random() * 4;
      }
      const pointerWind = time < pointerWindUntil ? pointerWindTarget : 0;
      wind += (gustTarget + pointerWind - wind) * Math.min(delta * 0.9, 1);

      context.clearRect(0, 0, width, height);
      drawSnowCaps(time < pointerBrushUntil, delta);
      pointerVelocityX *= Math.exp(-delta * 6);
      pointerVelocityY *= Math.exp(-delta * 6);

      for (const flake of flakes) {
        flake.phase += delta * (0.5 + flake.speed / 200);
        const sideways = flake.drift + wind * flake.windFactor + Math.sin(flake.phase) * flake.sway;
        const nextX = flake.x + sideways * delta;
        const nextY = flake.y + flake.speed * delta;

        let landingSurface: SnowSurface | undefined;
        let landingBin = -1;
        let landingY = Infinity;
        const bucket =
          surfaceBuckets[
            Math.max(0, Math.min(surfaceBuckets.length - 1, Math.floor(nextX / SURFACE_BUCKET_SIZE)))
          ] ?? [];
        for (const surface of bucket) {
          if (nextX < surface.x || nextX > surface.x + surface.width) continue;
          const maximumSurfaceY = surface.y + (surface.isAvatar ? surface.width / 2 : 0);
          if (nextY + 1 < surface.y - 8 || flake.y > maximumSurfaceY) continue;
          const bin = Math.min(surface.depth.length - 1, Math.floor((nextX - surface.x) / SURFACE_BIN_SIZE));
          if (!isSurfacePointAllowed(surface, nextX)) continue;
          const topX = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
          const top = getSurfaceY(surface, topX) - surface.depth[bin];
          if (flake.y <= top && nextY + 1 >= top && top < landingY) {
            landingSurface = surface;
            landingBin = bin;
            landingY = top;
          }
        }

        if (landingSurface && landingBin >= 0) {
          depositSnow(landingSurface, landingBin, flake.near ? 0.6 : 0.4);
          Object.assign(flake, createFlake(width, height, true));
          continue;
        }

        flake.x = nextX;
        flake.y = nextY;
        if (flake.y > height + 30) {
          Object.assign(flake, createFlake(width, height, true));
        } else if (flake.x < -40) {
          flake.x = width + 30;
        } else if (flake.x > width + 40) {
          flake.x = -30;
        }

        if (flake.near) {
          const size = flake.size;
          context.globalAlpha = flake.opacity;
          context.drawImage(bokehSprite, flake.x - size / 2, flake.y - size / 2, size, size);
        } else {
          const size = flake.radius * 2.6;
          context.globalAlpha = flake.opacity;
          context.drawImage(dotSprite, flake.x - size / 2, flake.y - size / 2, size, size);
        }
      }

      for (let index = shedParticles.length - 1; index >= 0; index -= 1) {
        const particle = shedParticles[index];
        particle.life -= delta;
        particle.vy += 24 * delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (particle.life <= 0) {
          shedParticles.splice(index, 1);
          continue;
        }
        const size = particle.radius * 2.6;
        context.globalAlpha = particle.opacity * Math.min(1, particle.life * 1.8);
        context.drawImage(dotSprite, particle.x - size / 2, particle.y - size / 2, size, size);
      }
      context.globalAlpha = 1;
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
        pointerWindTarget = Math.max(-60, Math.min(60, pointerVelocityX * 0.15));
        pointerWindUntil = performance.now() + 240;
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      updatePointer(event);
      pointerBrushUntil = performance.now() + 900;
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
      <canvas ref={canvasRef} id="snowfall-canvas" />
    </div>
  );
}