"use client";

import { useRef, memo, forwardRef, useEffect, useState } from "react";
import type Matter from "matter-js";
import { useReveal } from "./useReveal";
import { SectionTitleIcon } from "./SectionIcon";
import { BP, cond, mq } from "@/lib/breakpoints";
import { whenIdle } from "@/lib/idle";

// Fonts
const MONO = "'Geist Mono', 'SF Mono', monospace";
const SF   = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";

// Tech
type TechDef = { color: string; logo: string; textIcon?: string; bright?: boolean; invert?: boolean; keepInLight?: boolean };

const TECH: Record<string, TechDef> = {
  Python:         { color: "#3776AB", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
  Java:           { color: "#ED8B00", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" },
  "C++":          { color: "#00599C", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" },
  TypeScript:     { color: "#3178C6", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" },
  JavaScript:     { color: "#F7DF1E", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
  "React.js":     { color: "#61DAFB", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" },
  "Next.js":      { color: "#555555", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg", bright: true, keepInLight: true },
  "Tailwind CSS": { color: "#38BDF8", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" },
  HTML5:          { color: "#E34F26", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" },
  CSS3:           { color: "#1572B6", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" },
  "Framer Motion": { color: "#0055FF", logo: "https://cdn.simpleicons.org/framer/0055FF" },
  "shadcn/ui":    { color: "#555555", logo: "https://avatars.githubusercontent.com/u/139895814?s=200&v=4", invert: true },
  "Node.js":      { color: "#339933", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-plain-wordmark.svg" },
  "Express.js":   { color: "#555555", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg", invert: true },
  "REST APIs":    { color: "#85EA2D", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/swagger/swagger-original.svg" },
  FastAPI:        { color: "#009688", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg" },
  GraphQL:        { color: "#E10098", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg" },
  "AI":           { color: "#10a37f", logo: "", textIcon: "AI" },
  LangChain:      { color: "#1C9E6E", logo: "https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/langchain-color.png" },
  LangGraph:      { color: "#2ecc71", logo: "https://registry.npmmirror.com/@lobehub/icons-static-png/latest/files/dark/langgraph-color.png" },
  RAG:            { color: "#ee4c2c", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg" },
  "Vector DB":    { color: "#FF6333", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg" },
  AWS:            { color: "#FF9900", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg", bright: true },
  Kubernetes:     { color: "#326CE5", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg" },
  Docker:         { color: "#2496ED", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" },
  "CI/CD":        { color: "#f05032", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/githubactions/githubactions-original.svg" },
  Vercel:         { color: "#555555", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vercel/vercel-original.svg", invert: true },
  MongoDB:        { color: "#47A248", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg" },
  MySQL:          { color: "#4479A1", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg" },
  PostgreSQL:     { color: "#4169E1", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" },
  Git:            { color: "#F05032", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg" },
  GitHub:         { color: "#555555", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg", invert: true },
  Postman:        { color: "#FF6C37", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postman/postman-original.svg" },
  "VS Code":      { color: "#007ACC", logo: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" },
};

// Skills
const LANG_FULLSTACK_TECH = [
  "Python", "Java", "C++", "TypeScript", "JavaScript",
  "React.js", "Next.js", "Tailwind CSS", "HTML5", "CSS3", "Framer Motion", "shadcn/ui",
  "Node.js", "Express.js", "REST APIs", "FastAPI", "GraphQL",
];
const GENAI_DEVOPS_TOOLS_TECH = [
  "AI", "LangChain", "LangGraph", "RAG", "Vector DB",
  "AWS", "Kubernetes", "Docker", "CI/CD", "Vercel",
  "MongoDB", "MySQL", "PostgreSQL", "Git", "GitHub", "Postman", "VS Code",
];

// Hook
function useBoxInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "-60px 0px -60px 0px", threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, inView };
}

// Icon
const FallingIcon = memo(forwardRef<HTMLDivElement, { name: string }>(function FallingIcon({ name }, ref) {
  const tech = TECH[name] ?? { color: "#8a8a8a", logo: "" };

  return (
    <div
      ref={ref}
      className="falling-icon-chip"
      style={{
        background: `linear-gradient(155deg, var(--bg-secondary) 0%, var(--bg-secondary) 52%, ${tech.color}22 100%)`,
        borderColor: `${tech.color}4d`,
      }}
    >
      {tech.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={tech.logo}
          alt={name}
          draggable={false}
          loading="lazy"
          decoding="async"
          className={tech.invert ? "invert-in-dark" : undefined}
          onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : tech.textIcon ? (
        <span className="falling-icon-textmark" style={{ color: tech.color }}>{tech.textIcon}</span>
      ) : null}
      <span className="falling-icon-name">{name}</span>
    </div>
  );
}));
FallingIcon.displayName = "FallingIcon";

// Physics
function FallingIconsBox({ title, items, index = 0 }: { title: string; items: string[]; index?: number }) {
  const { ref: boxRef, inView } = useBoxInView();
  const iconRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [hasAppeared, setHasAppeared] = useState(false);
  useEffect(() => { if (inView) setHasAppeared(true); }, [inView]);

  const inViewRef = useRef(inView);
  // The physics loop parks itself whenever nothing is moving / on screen and is
  // woken through this ref — no idle requestAnimationFrame churn while scrolling past.
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => { inViewRef.current = inView; if (inView) wakeRef.current(); }, [inView]);

  // While the theme's view-transition screenshot/cross-fade is running, the
  // browser is already doing heavy work — pause the physics loop for that
  // brief window instead of fighting it for the main thread.
  const themePausedRef = useRef(false);
  useEffect(() => {
    const onStart = () => { themePausedRef.current = true; };
    const onEnd = () => { themePausedRef.current = false; wakeRef.current(); };
    window.addEventListener("theme-transition-start", onStart);
    window.addEventListener("theme-transition-end", onEnd);
    return () => {
      window.removeEventListener("theme-transition-start", onStart);
      window.removeEventListener("theme-transition-end", onEnd);
    };
  }, []);

  useEffect(() => {
    if (!hasAppeared) return;
    const box = boxRef.current;
    if (!box) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;
    let deferredScrollY = window.scrollY;
    let deferredScrollDelta = 0;

    const start = async () => {
      if (cancelled) return;
      // Fetch the physics engine only now — right before it's actually
      // needed — instead of bundling it into every page load. This section
      // is below the fold and often never scrolled to, so eagerly shipping
      // a whole physics library up front was pure wasted weight on initial
      // load for every visitor.
      const { default: MatterLib } = await import("matter-js");
      if (cancelled) return;
      const { Engine, World, Bodies, Body, Mouse, MouseConstraint, Events, Sleeping } = MatterLib;

      const flow = box.querySelector<HTMLDivElement>(".falling-icons-flow");
      if (!flow) return;
      let rect = flow.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

    const pointerDownRef = { current: false };
    const engine = Engine.create({
      positionIterations: 4,
      velocityIterations: 3,
      constraintIterations: 1,
    });
    engine.enableSleeping = true;
    engine.world.gravity.y = 0.85;

    const wallOpts = { isStatic: true, friction: 0.4 };
    let floor      = Bodies.rectangle(rect.width / 2, rect.height + 24, rect.width, 48, wallOpts);
    let leftWall   = Bodies.rectangle(-24, rect.height / 2, 48, rect.height, wallOpts);
    let rightWall  = Bodies.rectangle(rect.width + 24, rect.height / 2, 48, rect.height, wallOpts);
    let ceiling    = Bodies.rectangle(rect.width / 2, -24, rect.width, 48, wallOpts);

    const nodes = iconRefs.current.filter((el): el is HTMLDivElement => !!el);
    const pieces = nodes.map(el => {
      const r = el.getBoundingClientRect();
      const x = r.left - rect.left + r.width / 2;
      const y = r.top - rect.top + r.height / 2;
      const body = Bodies.rectangle(x, y, r.width, r.height, {
        restitution: 0.4,
        frictionAir: 0.02,
        friction: 0.3,
        chamfer: { radius: 10 },
        inertia: Infinity,
      });
      Sleeping.set(body, false);
      Body.setVelocity(body, { x: 0, y: 3 });
      return { el, body, hw: r.width / 2, hh: r.height / 2, awake: false };
    });

    pieces.forEach(({ el, body }) => {
      el.style.position = "absolute";
      el.style.left = "0px";
      el.style.top = "0px";
      el.style.margin = "0";
      el.style.transform = `translate3d(${body.position.x}px, ${body.position.y}px, 0) translate(-50%, -50%)`;
    });

    type MouseHandlers = Matter.Mouse & {
      mousewheel: (event: Event) => void;
      mousedown: (event: Event) => void;
      mousemove: (event: Event) => void;
      mouseup: (event: Event) => void;
    };
    const mouse = Mouse.create(box) as MouseHandlers;

    box.removeEventListener("wheel", mouse.mousewheel);
    box.removeEventListener("mousewheel", mouse.mousewheel);
    box.removeEventListener("DOMMouseScroll", mouse.mousewheel);
    box.removeEventListener("touchstart", mouse.mousedown);
    box.removeEventListener("touchmove", mouse.mousemove);
    box.removeEventListener("touchend", mouse.mouseup);

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });

    Events.on(
      mouseConstraint,
      "startdrag",
      (event: Matter.IEvent<Matter.MouseConstraint> & { body?: Matter.Body }) => {
        if (event?.body) Sleeping.set(event.body, false);
      }
    );

    const handlePointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(".falling-icon-chip")) return;
      box.setPointerCapture(e.pointerId);
      pointerDownRef.current = true;
      wake();
      mouse.mousedown(e);
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && pointerDownRef.current) e.preventDefault();
      mouse.mousemove(e);
    };
    const handlePointerEnd = (e: PointerEvent) => {
      pointerDownRef.current = false;
      mouse.mouseup(e);
      if (box.hasPointerCapture(e.pointerId)) box.releasePointerCapture(e.pointerId);
    };

    box.removeEventListener("mousemove", mouse.mousemove);
    box.removeEventListener("mousedown", mouse.mousedown);
    box.removeEventListener("mouseup", mouse.mouseup);

    box.addEventListener("pointerdown", handlePointerDown);
    box.addEventListener("pointermove", handlePointerMove, { passive: false });
    box.addEventListener("pointerup", handlePointerEnd);
    box.addEventListener("pointercancel", handlePointerEnd);

    World.add(engine.world, [floor, leftWall, rightWall, ceiling, mouseConstraint, ...pieces.map(p => p.body)]);

    let rafId = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY;
    let pendingScrollDelta = deferredScrollDelta;
    deferredScrollDelta = 0;
    let running = true;
    const wake = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      if (!delta || !inViewRef.current || themePausedRef.current) return;
      pendingScrollDelta = Math.max(-120, Math.min(120, pendingScrollDelta + delta));
      wake();
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const tick = (time: number) => {
      if (!inViewRef.current || themePausedRef.current) {
        pendingScrollDelta = 0;
        lastTime = time;
        running = false;
        return;
      }

      if (pendingScrollDelta) {
        const impulse = Math.max(-2.4, Math.min(2.4, -pendingScrollDelta * 0.02));
        pendingScrollDelta = 0;
        pieces.forEach(({ body }, i) => {
          if (body.isSleeping) Sleeping.set(body, false);
          const variation = 0.85 + (i % 4) * 0.1;
          const velocityY = Math.max(-4.5, Math.min(4.5, body.velocity.y + impulse * variation));
          Body.setVelocity(body, { x: body.velocity.x, y: velocityY });
        });
      }

      const anyAwake = pieces.some(p => !p.body.isSleeping) || !!mouseConstraint.body || pointerDownRef.current;
      if (!anyAwake) {
        lastTime = time;
        running = false;
        return;
      }

      const delta = Math.min(time - lastTime, 1000 / 60);
      lastTime = time;
      Engine.update(engine, delta);

      pieces.forEach((piece) => {
        const { el, body, hw, hh } = piece;
        if (body.isSleeping) {
          if (piece.awake) {
            piece.awake = false;
            el.style.willChange = "auto";
          }
          return;
        }
        if (!piece.awake) {
          piece.awake = true;
          el.style.willChange = "transform";
        }

        const maxX = Math.max(hw, rect.width - hw);
        const maxY = Math.max(hh, rect.height - hh);
        const clampedX = Math.min(Math.max(body.position.x, hw), maxX);
        const clampedY = Math.min(Math.max(body.position.y, hh), maxY);
        if (clampedX !== body.position.x || clampedY !== body.position.y) {
          Body.setPosition(body, { x: clampedX, y: clampedY });
          Body.setVelocity(body, { x: body.velocity.x * 0.3, y: Math.min(body.velocity.y, 0) });
        }
        el.style.transform = `translate3d(${body.position.x}px, ${body.position.y}px, 0) translate(-50%, -50%)`;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nextRect = flow.getBoundingClientRect();
        if (
          nextRect.width <= 0 ||
          nextRect.height <= 0 ||
          (Math.abs(nextRect.width - rect.width) < 0.5 &&
            Math.abs(nextRect.height - rect.height) < 0.5)
        ) {
          return;
        }

        const scaleX = nextRect.width / rect.width;
        const scaleY = nextRect.height / rect.height;
        World.remove(engine.world, [
          floor,
          leftWall,
          rightWall,
          ceiling,
          ...pieces.map(piece => piece.body),
        ]);
        rect = nextRect;
        floor      = Bodies.rectangle(rect.width / 2, rect.height + 24, rect.width, 48, wallOpts);
        leftWall   = Bodies.rectangle(-24, rect.height / 2, 48, rect.height, wallOpts);
        rightWall  = Bodies.rectangle(rect.width + 24, rect.height / 2, 48, rect.height, wallOpts);
        ceiling    = Bodies.rectangle(rect.width / 2, -24, rect.width, 48, wallOpts);
        for (const piece of pieces) {
          const chipRect = piece.el.getBoundingClientRect();
          const hw = chipRect.width / 2;
          const hh = chipRect.height / 2;
          const x = Math.min(
            Math.max(piece.body.position.x * scaleX, hw),
            Math.max(hw, rect.width - hw),
          );
          const y = Math.min(
            Math.max(piece.body.position.y * scaleY, hh),
            Math.max(hh, rect.height - hh),
          );
          const body = Bodies.rectangle(x, y, chipRect.width, chipRect.height, {
            restitution: 0.4,
            frictionAir: 0.02,
            friction: 0.3,
            chamfer: { radius: 10 },
            inertia: Infinity,
          });
          Body.setVelocity(body, piece.body.velocity);
          Sleeping.set(body, false);
          piece.body = body;
          piece.hw = hw;
          piece.hh = hh;
          piece.awake = false;
          piece.el.style.willChange = "auto";
          piece.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        }
        World.add(engine.world, [
          floor,
          leftWall,
          rightWall,
          ceiling,
          ...pieces.map(piece => piece.body),
        ]);
        wake();
      }, 150);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(flow);

      cleanup = () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("scroll", handleScroll);
        resizeObserver.disconnect();
        box.removeEventListener("pointerdown", handlePointerDown);
        box.removeEventListener("pointermove", handlePointerMove);
        box.removeEventListener("pointerup", handlePointerEnd);
        box.removeEventListener("pointercancel", handlePointerEnd);
        clearTimeout(resizeTimer);
        cancelAnimationFrame(rafId);
        wakeRef.current = () => {};
        World.clear(engine.world, false);
        Engine.clear(engine);
      };
    };

    let started = false;
    let timer: ReturnType<typeof setTimeout>;
    const startWhenIdle = () => {
      if (cancelled || started || !inViewRef.current) return;
      started = true;
      window.removeEventListener("scroll", deferStart);
      void start().catch(error => console.error("Unable to initialize skill physics", error));
    };
    const deferStart = () => {
      const currentScrollY = window.scrollY;
      deferredScrollDelta = Math.max(
        -120,
        Math.min(120, deferredScrollDelta + currentScrollY - deferredScrollY),
      );
      deferredScrollY = currentScrollY;
      if (started) return;
      clearTimeout(timer);
      timer = setTimeout(startWhenIdle, 200 + index * 120);
    };
    timer = setTimeout(startWhenIdle, 150 + index * 120);
    window.addEventListener("scroll", deferStart, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", deferStart);
      clearTimeout(timer);
      cleanup?.();
    };
  }, [hasAppeared, boxRef, index]);

  return (
    <div className="falling-icons-panel">
      <div className="falling-icons-title">{title}</div>
      <div ref={boxRef} className="falling-icons-box">
        <div className="falling-icons-flow">
          {items.map((name, i) => (
            <FallingIcon
              key={name}
              name={name}
              ref={el => { iconRefs.current[i] = el; }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Export
export function SkillsSection() {
  const { ref, revealClass } = useReveal();

  useEffect(() => {
    let active = true;
    const cancel = whenIdle(() => {
      if (active) void import("matter-js").catch(error => console.error("Unable to preload skill physics", error));
    }, 2500);
    return () => {
      active = false;
      cancel();
    };
  }, []);

  return (
    <>
      <style suppressHydrationWarning>{`
        .falling-icons-row {
          display: flex;
          align-items: stretch;
          gap: 14px;
        }
        .falling-icons-panel {
          flex: 1 1 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }
        .falling-icons-title {
          font-family: ${SF};
          font-size: 14px;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: var(--text-primary);
          text-align: center;
          margin-bottom: 10px;
        }

        .falling-icons-box {
          position: relative;
          overflow: hidden;
          border-width: 1px;
          border-style: dashed;
          border-color: rgba(10, 186, 181, 0.35);
          border-radius: 14px;
          background: #ffffff;
          min-height: 320px;
          flex: 1;
          user-select: none;
          -webkit-user-select: none;
          contain: layout paint;
        }
        .falling-icons-panel:nth-child(2) .falling-icons-box {
          border-color: rgba(212, 175, 55, 0.35);
        }
        .dark .falling-icons-box {
          background: #000000;
        }
        .dark .falling-icons-panel:first-child .falling-icons-box {
          border-color: rgba(10, 186, 181, 0.35);
        }
        .dark .falling-icons-panel:nth-child(2) .falling-icons-box {
          border-color: rgba(212, 175, 55, 0.35);
        }
        html.light .falling-icons-panel:first-child .falling-icons-box {
          border-color: rgba(10, 186, 181, 0.65);
        }
        html.light .falling-icons-panel:nth-child(2) .falling-icons-box {
          border-color: rgba(212, 175, 55, 0.65);
        }
        .falling-icons-flow {
          position: absolute;
          inset: 0;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          justify-items: center;
          align-content: flex-start;
          gap: 9px;
          padding: 20px 18px;
        }

        .falling-icon-chip {
          width: 60px; height: 56px;
          padding: 6px 4px 5px;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 4px;
          border-radius: 12px; border: 1px solid;
          background: linear-gradient(180deg, #f9fafb 0%, #e7eaee 36%, #dfe3e8 100%);
          position: relative; z-index: 1;
          cursor: grab; touch-action: pan-y pinch-zoom;
          user-select: none; -webkit-user-select: none;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -4px 0 rgba(0,0,0,0.08), 0 8px 10px -12px rgba(0,0,0,0.38), 0 0 0 1px rgba(255,255,255,0.25);
        }
        .dark .falling-icon-chip {
          background: linear-gradient(180deg, #1a1a1d 0%, #111214 28%, #090a0b 100%);
          border-color: rgba(255,255,255,0.10);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -3px 0 rgba(0,0,0,0.52), 0 8px 14px -10px rgba(0,0,0,0.95), 0 0 0 1px rgba(255,255,255,0.02);
        }
        .falling-icon-chip:active { cursor: grabbing; }
        .falling-icon-chip img {
          width: 24px; height: 24px; object-fit: contain;
          pointer-events: none; -webkit-user-drag: none;
          position: relative; z-index: 1;
          filter: drop-shadow(0 2px 3px rgba(0,0,0,0.24));
        }
        .dark .falling-icon-chip img.invert-in-dark {
          filter: invert(1) drop-shadow(0 2px 3px rgba(0,0,0,0.4));
        }
        .falling-icon-textmark {
          font-weight: 800;
          font-size: 15px;
          line-height: 1;
          letter-spacing: -0.01em;
          position: relative; z-index: 1;
        }
        .falling-icon-name {
          position: relative; z-index: 1;
          font-family: ${MONO}; font-size: 7.8px; font-weight: 700; letter-spacing: 0.01em;
          color: #161616; text-align: center; line-height: 1.08;
          display: block;
          overflow: hidden; width: 100%; max-width: 100%;
          white-space: nowrap; text-overflow: ellipsis;
          word-break: normal; overflow-wrap: normal; hyphens: none;
          box-sizing: border-box; padding: 0 2px;
        }
        .dark .falling-icon-name {
          color: #f7f7f7;
        }

        ${mq.navCollapse} {
          .skills-inner { padding: 22px 18px 22px !important; }
        }
        ${mq.tablet} {
          .skills-inner { max-width: 100% !important; padding: 22px 20px 24px !important; }
          .falling-icons-row { flex-direction: column; gap: 14px; }
          .falling-icons-panel { width: 100%; }
          .falling-icons-box { min-height: 260px; }
          .falling-icons-flow { padding: 16px 14px; gap: 8px; }
          .falling-icon-chip {
            width: 63px; height: 62px; border-radius: 12px; gap: 5px; padding: 5px 5px 7px;
            background: linear-gradient(180deg, #f9fafb 0%, #e7eaee 36%, #dfe3e8 100%);
            box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -4px 0 rgba(0,0,0,0.08), 0 8px 10px -12px rgba(0,0,0,0.38), 0 0 0 1px rgba(255,255,255,0.25);
          }
          .dark .falling-icon-chip {
            background: linear-gradient(180deg, #1a1a1d 0%, #111214 28%, #090a0b 100%);
            border-color: rgba(255,255,255,0.10);
            box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -3px 0 rgba(0,0,0,0.42), 0 8px 12px -12px rgba(0,0,0,0.84);
          }
          .falling-icon-chip img { width: 24px; height: 24px; }
          .falling-icon-textmark { font-size: 15px; }
          .falling-icon-name { font-size: 7.8px; }
        }
        ${mq.mobile} {
          .skills-inner { padding: 18px 8px 18px !important; }
          .falling-icons-row { flex-direction: column; gap: 14px; }
          .falling-icons-box {
            border-radius: 12px;
            min-height: 290px;
            width: calc(100% + 14.5px);
            margin: 0 -8px;
          }
          .falling-icons-flow { padding: 18px 12px; gap: 8px; }
          .falling-icon-chip {
            width: 54px; height: 58px; border-radius: 12px; gap: 4px; padding: 6px 4px 6px;
              cursor: grab; touch-action: pan-y pinch-zoom;
              background: linear-gradient(180deg, #f9fafb 0%, #e7eaee 36%, #dfe3e8 100%);
            box-shadow: inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -4px 0 rgba(0,0,0,0.08), 0 8px 10px -12px rgba(0,0,0,0.38), 0 0 0 1px rgba(255,255,255,0.25);
          }
          .dark .falling-icon-chip {
            background: linear-gradient(180deg, #1a1a1d 0%, #111214 28%, #090a0b 100%);
            border-color: rgba(255,255,255,0.10);
            box-shadow: inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -3px 0 rgba(0,0,0,0.42), 0 8px 12px -12px rgba(0,0,0,0.84);
          }
          .falling-icon-chip img { width: 22px; height: 22px; filter: none; }
          .dark .falling-icon-chip img.invert-in-dark { filter: invert(1); }
          .falling-icon-textmark { font-size: 14px; }
          .falling-icon-name { font-size: 7.5px; }
          .falling-icons-title { font-size: 12.5px; margin-bottom: 8px; }
        }

        @media ${cond.down(BP.mobileXsMax)} {
          .falling-icons-box { min-height: 250px; }
          .falling-icon-chip { width: 48px; height: 52px; border-radius: 12px; }
          .falling-icon-chip img { width: 17px; height: 17px; }
          .falling-icon-textmark { font-size: 12px; }
          .falling-icon-name { font-size: 6px; }
          .falling-icons-title { font-size: 11.5px; }
        }
      `}</style>

      <section ref={ref} id="skills" className={revealClass}>
          <div className="skills-inner" style={{ maxWidth: "var(--content-width)", margin:"0 auto", padding:"26px 20px 24px" }}>
            <div style={{ paddingTop:0, marginBottom:4, display:"flex", alignItems:"center", gap:10 }}>
              <span style={{
                fontSize:28, fontWeight:700,
                letterSpacing:"-0.03em", lineHeight:1,
                fontFamily:SF, color:"var(--text-primary)",
                display:"inline-flex", alignItems:"center", gap:10,
              }}>
                <SectionTitleIcon type="layers" />
                Skills
              </span>
            </div>
            <div style={{ height:1, background:"var(--border)", margin:"18px 0 18px" }} />

            <div className="falling-icons-row">
              <FallingIconsBox title="Languages & Full Stack" items={LANG_FULLSTACK_TECH} index={0} />
              <FallingIconsBox title="GenAI, DevOps & Tools" items={GENAI_DEVOPS_TOOLS_TECH} index={1} />
            </div>
          </div>
      </section>
    </>
  );
}