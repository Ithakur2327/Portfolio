"use client";
import { SectionHeader } from "./SectionHeader";
import Link from "next/link";
import { useReveal } from "./useReveal";

import { PROJECTS } from "@/lib/projects-data";
import { ProjectsGrid } from "./ProjectsGrid";
import { mq } from "@/lib/breakpoints";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', sans-serif";

const FEATURED_COUNT = 6;

export function ProjectsSection() {
  const { ref: revealRef, revealClass, visible } = useReveal<HTMLElement>(0.08, true);
  const featured = PROJECTS.slice(0, FEATURED_COUNT);

  return (
    <section id="projects" ref={revealRef} className={revealClass}>
        <SectionHeader id="projects" title="Projects" count={PROJECTS.length} inset={20} insetMobile={4} />
      <div className="proj-inner" style={{ maxWidth: "var(--content-width)", margin: "0 auto", padding: "26px 20px 26px" }}>

        <style suppressHydrationWarning>{`
          ${mq.navCollapse} { .proj-inner { padding: 22px 16px 22px !important; } }
          ${mq.mobile} { .proj-inner { padding: 18px 4px 20px !important; } }

          .vm-cta {
            display: inline-flex; align-items: center; justify-content: space-between; gap: 14px; align-self: flex-start; height: 36px; padding: 0 14px;
            border-radius: 8px; background: var(--bg-card); color: var(--text-primary); border: 1px solid var(--border);
            font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12.5px; font-weight: 700;
            text-decoration: none; box-shadow: inset 0 1px 0 var(--btn-hi), 0 2px 0 var(--btn-lip);
            transition: transform 0.18s ease, box-shadow 0.18s ease;
          }
          .vm-cta:hover { transform: translateY(-1px); }
          .vm-cta:active { transform: translateY(2px); }
          .vm-cta:focus-visible { outline: 2px solid #0abab5; outline-offset: 3px; }
        `}</style>

        <ProjectsGrid projects={featured} visible={visible} mobileMax={FEATURED_COUNT} />

        {PROJECTS.length > FEATURED_COUNT && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
            <Link href="/projects" className="vm-cta" aria-label="View more projects">
              <span>View more</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}