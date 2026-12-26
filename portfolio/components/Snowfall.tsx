"use client";

import { useEffect, useRef } from "react";

/*
 * Snowfall tuned for a natural look:
 *  - far flakes: small, soft dots that fall at varied speeds;
 *  - near flakes: large, very soft out-of-focus blobs (no crisp shapes), a few,
 *    falling faster in front of the others;
 *  - wind: gusts that change every few seconds, which push every flake sideways
 *    (near flakes feel the wind more, which gives depth);
 *  - settling: snow builds up on meaningful surfaces (never on the navbar) only to a
 *    limit. Snow knocked off by scrolling or by the cursor falls down and lands again
 *    on whatever is below, so it piles up in a new place instead of disappearing.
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
  /** Loose snow knocked off a surface: it falls until it lands or leaves the screen. */
  shed: boolean;
};

type SnowSurface = {
  element: Element;
  x: number;
  y: number;
  width: number;
  depth: Float32Array;
  /* Until when each bin refuses new snow: a brushed-off spot stays clear for a while. */
  cool: Float64Array;
  snowBins: number;
  isAvatar: boolean;
  position: "fixed" | "sticky" | "flow";
};

const MAX_PIXEL_RATIO = 1;
const MAX_FRAME_DELTA = 0.04;
const MIN_FLAKES = 36;
const MAX_FLAKES = 90;
const FLAKES_PER_PX = 1 / 19000;
const NEAR_SHARE = 0.1;
const SNOW_RGB = "240, 246, 255";

const SURFACE_BIN_SIZE = 4;
const SURFACE_BUCKET_SIZE = 64;
const SURFACE_REFRESH_MS = 4000;
const PILE_LIMIT = 2.4;
const AVALANCHE_MS = 1700;
const MAX_SHED_FLAKES = 120;
const MAX_SURFACES = 160;

/* Snow never settles on the navbar, or on anything hidden under it. */
const NAVBAR_CLEARANCE = 84;
const NAV_SELECTOR = "nav, header, .nav-root, [data-navbar]";
/* Things snow can settle on: images, buttons, links, headings, cards, tags and the avatar. */
/* Snow settles on meaningful surfaces only: headings, cards and the avatar. Not links, tags or icons. */
const SURFACE_SELECTOR = "h2, .xp-card, .pc-card, .note-card, .cert-note-card, .ft-cta, #hero-avatar-anchor";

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
    shed: false,
  };
}

/* Snow knocked off a surface: a small, falling flake that does not respawn. */
function createShedFlake(x: number, y: number, drift: number, fallSpeed: number, radius: number, opacity: number): Flake {
  return {
    x,
    y,
    near: false,
    radius,
    size: 0,
    speed: fallSpeed,
    drift,
    sway: 0,
    windFactor: 0.6,
    phase: Math.random() * Math.PI * 2,
    opacity,
    shed: true,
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
    const shedFlakes: Flake[] = [];
    const surfaceDepths = new WeakMap<Element, Float32Array>();
    const surfaceCooling = new WeakMap<Element, Float64Array>();

    // Scroll events only record what moved. The surfaces are updated once per frame.
    let scrollDirty = false;
    let scrollBurst = false;
    let scrollElementsMoved = false;
    let pendingScrollX = 0;
    let pendingScrollY = 0;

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

      for (const element of document.querySelectorAll(SURFACE_SELECTOR)) {
        if (element === canvas) continue;
        if (element.closest(NAV_SELECTOR)) continue;
        if (element instanceof HTMLImageElement && element.closest("a, button")) continue;

        const isAvatar = element.id === "hero-avatar-anchor";
        const rect = element.getBoundingClientRect();
        if (
          rect.width < 8 ||
          rect.height < 6 ||
          (!isAvatar && (rect.width > 640 || rect.height > 420)) ||
          rect.bottom < 0 ||
          rect.top > height ||
          rect.top < NAVBAR_CLEARANCE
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

        let cool = surfaceCooling.get(element);
        if (!cool || cool.length !== binCount) {
          cool = new Float64Array(binCount);
          surfaceCooling.set(element, cool);
        }

        nextSurfaces.push({
          element,
          x: rect.left,
          y: rect.top,
          width: rect.width,
          depth,
          cool,
          snowBins,
          isAvatar,
          position: style.position === "fixed" ? "fixed" : style.position === "sticky" ? "sticky" : "flow",
        });
        if (nextSurfaces.length >= MAX_SURFACES) break;
      }

      surfaces = nextSurfaces;
      rebuildSurfaceBuckets();
      surfacesDirty = false;
      lastSurfaceRefresh = time;
    };

    /* Knocked-off snow goes into the falling list, so it keeps falling. */
    const pushShed = (flake: Flake) => {
      if (shedFlakes.length >= MAX_SHED_FLAKES) return;
      shedFlakes.push(flake);
    };

    /* Loose snow slides sideways (with the wind) and falls. */
    const emitShed = (surface: SnowSurface, bin: number, count: number) => {
      for (let k = 0; k < count; k += 1) {
        const x = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE + (Math.random() - 0.5) * SURFACE_BIN_SIZE;
        if (!isSurfacePointAllowed(surface, x)) continue;
        const side = Math.random() < 0.5 ? -1 : 1;
        pushShed(
          createShedFlake(
            x,
            getSurfaceY(surface, x) - 1,
            side * (8 + Math.random() * 18) + wind * 0.6,
            40 + Math.random() * 40,
            0.5 + Math.random() * 0.8,
            0.45 + Math.random() * 0.35,
          ),
        );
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
            if (distance < 38) {
              const removed = Math.min(surface.depth[bin], delta * 12 * (1 - distance / 38));
              const nextDepth = surface.depth[bin] - removed;
              if (nextDepth <= 0.08) {
                surface.depth[bin] = 0;
                surface.snowBins -= 1;
              } else {
                surface.depth[bin] = nextDepth;
              }
              if (removed > 0.04) {
                surface.cool[bin] = performance.now() + 6000;
                pushShed(
                  createShedFlake(
                    x,
                    getSurfaceY(surface, x) - surface.depth[bin],
                    (Math.random() - 0.5) * 24 - pointerVelocityX * 0.018,
                    50 + Math.random() * 50 + Math.max(0, pointerVelocityY) * 0.018,
                    0.45 + Math.random() * 0.9,
                    0.45 + Math.random() * 0.4,
                  ),
                );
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
          const depth = surface.depth[bin];
          if (depth <= 0.08) continue;
          const x = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
          if (!isSurfacePointAllowed(surface, x)) continue;
          surface.depth[bin] = 0;
          surface.cool[bin] = performance.now() + 6000;
          surface.snowBins -= 1;
          pushShed(
            createShedFlake(
              x,
              getSurfaceY(surface, x) - depth,
              (Math.random() - 0.5) * 26,
              60 + Math.random() * 50,
              0.6 + Math.random() * 0.9,
              0.5 + Math.random() * 0.4,
            ),
          );
        }
      }
    };

    /* Moves the surfaces to where the page is now. Runs once per frame. */
    const applyScroll = () => {
      for (const surface of surfaces) {
        if (surface.position === "fixed") continue;
        if (surface.position === "sticky" || scrollElementsMoved) {
          const rect = surface.element.getBoundingClientRect();
          surface.x = rect.left;
          surface.y = rect.top;
        } else {
          surface.x -= pendingScrollX;
          surface.y -= pendingScrollY;
        }
      }
      if (scrollBurst) shedAccumulatedSnow();
      rebuildSurfaceBuckets();
      scrollDirty = false;
      scrollBurst = false;
      scrollElementsMoved = false;
      pendingScrollX = 0;
      pendingScrollY = 0;
    };

    /* Lands a flake on the top of a surface if it crosses it this step. */
    const tryLand = (flake: Flake, prevY: number, nextX: number, nextY: number): boolean => {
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
        if (nextY + 1 < surface.y - 8 || prevY > maximumSurfaceY) continue;
        const bin = Math.min(surface.depth.length - 1, Math.floor((nextX - surface.x) / SURFACE_BIN_SIZE));
        if (!isSurfacePointAllowed(surface, nextX)) continue;
        if (surface.cool[bin] > performance.now()) continue;
        const topX = surface.x + (bin + 0.5) * SURFACE_BIN_SIZE;
        const top = getSurfaceY(surface, topX) - surface.depth[bin];
        if (prevY <= top && nextY + 1 >= top && top < landingY) {
          landingSurface = surface;
          landingBin = bin;
          landingY = top;
        }
      }

      if (landingSurface && landingBin >= 0) {
        depositSnow(landingSurface, landingBin, flake.near ? 0.6 : 0.4);
        return true;
      }
      return false;
    };

    const animate = (time: number) => {
      animationFrame = window.requestAnimationFrame(animate);
      if (document.hidden) {
        previousTime = time;
        return;
      }

      // The snow keeps falling while the page scrolls. Only the costly surface re-measuring
      // and the avalanche wait until the scroll settles, so the frames stay even.
      const scrolling = time < scrollPauseUntil;
      const delta = previousTime ? Math.min((time - previousTime) / 1000, MAX_FRAME_DELTA) : 0;
      previousTime = time;
      if (!scrolling && (surfacesDirty || time - lastSurfaceRefresh > SURFACE_REFRESH_MS)) {
        refreshSurfaces(time);
      }
      if (scrollDirty) applyScroll();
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

        if (tryLand(flake, flake.y, nextX, nextY)) {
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

      // Knocked-off snow keeps falling: it lands again on whatever is below, or leaves the screen.
      for (let index = shedFlakes.length - 1; index >= 0; index -= 1) {
        const flake = shedFlakes[index];
        flake.phase += delta * 2;
        flake.drift *= Math.exp(-delta * 2.2);
        flake.speed = Math.min(flake.speed + 90 * delta, 260);
        const nextX = flake.x + (flake.drift + wind * flake.windFactor * 0.5 + Math.sin(flake.phase) * 4) * delta;
        const nextY = flake.y + flake.speed * delta;

        if (tryLand(flake, flake.y, nextX, nextY)) {
          shedFlakes.splice(index, 1);
          continue;
        }

        flake.x = nextX;
        flake.y = nextY;
        if (flake.y > height + 30 || flake.x < -60 || flake.x > width + 60) {
          shedFlakes.splice(index, 1);
          continue;
        }

        const size = flake.radius * 2.6;
        context.globalAlpha = flake.opacity;
        context.drawImage(dotSprite, flake.x - size / 2, flake.y - size / 2, size, size);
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
        // Moving the cursor over snow brushes it off, just like a click does.
        pointerBrushUntil = performance.now() + 260;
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
      if (now >= scrollPauseUntil) scrollBurst = true;
      scrollPauseUntil = now + 180;

      const target = event.target;
      if (
        target === document ||
        target === document.documentElement ||
        target === document.body ||
        target === window
      ) {
        pendingScrollX += window.scrollX - previousWindowScrollX;
        pendingScrollY += window.scrollY - previousWindowScrollY;
        previousWindowScrollX = window.scrollX;
        previousWindowScrollY = window.scrollY;
      } else {
        scrollElementsMoved = true;
      }
      scrollDirty = true;
      surfacesDirty = true;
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