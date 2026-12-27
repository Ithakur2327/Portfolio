"use client";
import { SectionHeader } from "./SectionHeader";
import { useReveal } from "./useReveal";

import { Timeline, type TimelineEntry } from "./Timeline";
import { EXPERIENCE, type ExperienceItem } from "@/lib/experience-data";
import { mq } from "@/lib/breakpoints";


function toEntry(x: ExperienceItem): TimelineEntry {
  const ongoing = x.to === "Present";
  return {
    label: `${x.from} – ${x.to}`,
    sublabel: x.duration ?? (ongoing ? "Ongoing" : undefined),
    current: ongoing,
    kind: x.kind,
    content: (
      <article className="xp-card">
        <div className="xp-period-inline">{x.from} – {x.to}</div>
        <div className="xp-head">
          <h3 className="xp-role">{x.role}</h3>
          <span className="xp-badge" data-kind={x.kind}>{x.kind}</span>
        </div>
        <div className="xp-meta">
          {x.company !== x.kind && <span>{x.company}</span>}
          {x.mode && (<>{x.company !== x.kind && <i className="xp-dotsep" />}<span>{x.mode}</span></>)}
          {x.duration && (<><i className="xp-dotsep" /><span>{x.duration}</span></>)}
          {ongoing && (<>{(x.company !== x.kind || x.mode || x.duration) && <i className="xp-dotsep" />}<span className="xp-live">Ongoing</span></>)}
        </div>
        <p className="xp-summary">{x.summary}</p>
        <ul className="xp-points">
          {x.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <div className="xp-stack">
          {x.stack.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      </article>
    ),
  };
}

const ENTRIES = EXPERIENCE.map(toEntry);

export function ExperienceSection() {
  const { ref, revealClass } = useReveal();

  return (
    <>
      <style suppressHydrationWarning>{`
        .xp-content { padding: 26px 22px 26px; }
        ${mq.navCollapse} { .xp-content { padding: 22px 16px 22px; } }
        ${mq.mobile} { .xp-content { padding: 18px 8px 18px; } }
      `}</style>

      <section id="experience" ref={ref} className={revealClass}>
          <SectionHeader id="experience" title="Experience" inset={22} insetMobile={8} />
        <div className="xp-content">
          <Timeline data={ENTRIES} />
        </div>
      </section>
    </>
  );
}