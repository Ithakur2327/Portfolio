"use client";
import { useState } from "react";
import { useReveal } from "./useReveal";
import { SectionTitleIcon } from "./SectionIcon";
import { cond, mq } from "@/lib/breakpoints";

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif";
const MONO = "'Geist Mono', monospace";

const CERTIFICATIONS = [
  {
    title: "MERN Stack Development",
    issuer: "Coursera",
    date: "2024",
    logo: "https://cdn.simpleicons.org/coursera/2A73CC",
    details: "Full-stack web development with MongoDB, Express, React, and Node.js.",
  },
  {
    title: "Data Structures & Algorithms",
    issuer: "GeeksforGeeks",
    date: "2024",
    logo: "https://cdn.simpleicons.org/geeksforgeeks/2F8D46",
    details: "Core data structures, algorithm design, and problem-solving fundamentals.",
  },
  {
    title: "Principles of Generative AI",
    issuer: "Coursera",
    date: "2025",
    logo: "https://cdn.simpleicons.org/coursera/2A73CC",
    details: "An introduction to generative AI concepts, capabilities, and applications.",
  },
  {
    title: "Cloud Computing Fundamentals",
    issuer: "Google Cloud",
    date: "2025",
    logo: "https://cdn.simpleicons.org/googlecloud/4285F4",
    details: "Foundational cloud concepts, services, and infrastructure.",
  },
  {
    title: "Networking",
    issuer: "Cisco",
    date: "2026",
    logo: "https://cdn.simpleicons.org/cisco/1BA0D7",
    details: "Networking fundamentals, protocols, connectivity, and troubleshooting.",
  },
  {
    title: "Next Gen Technologies",
    issuer: "Infosys Springboard",
    date: "2025",
    logo: "https://cdn.simpleicons.org/infosys/007CC3",
    details: "An overview of emerging technologies and their practical applications.",
  },
];

function ChevronIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function CertificateLogo({ issuer, src }: { issuer: string; src: string }) {
  return (
    <span className="cert-logo" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
          const fallback = event.currentTarget.nextElementSibling;
          if (fallback instanceof HTMLElement) fallback.style.display = "grid";
        }}
      />
      <span className="cert-logo-fallback">{issuer.slice(0, 2).toUpperCase()}</span>
    </span>
  );
}

export function CertificationsSection() {
  const { ref, revealClass } = useReveal(0.08);
  const [expandedCert, setExpandedCert] = useState<string | null>(null);

  return (
    <>
      <style suppressHydrationWarning>{`
        .edu-inner {
          max-width: var(--content-width);
          margin: 0 auto;
          padding: 26px 22px 24px;
        }
        .edu-sec-titlerow {
          padding-top: 0;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .edu-sec-title {
          font-size: 28px;
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1;
          font-family: ${SF};
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .edu-sec-divider { height: 1px; background: var(--border); margin-bottom: 24px; }
        .cert-count-badge {
          font-family: ${MONO};
          font-size: 10px;
          color: var(--text-muted);
          background: var(--tag-bg);
          border: 1px solid var(--tag-border);
          padding: 1px 6px;
          border-radius: 4px;
          margin-left: 8px;
          vertical-align: middle;
        }
        .cert-archive-note {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 9px;
          border: 1px solid var(--border);
          border-radius: 999px;
          color: var(--text-muted);
          font: 9px ${MONO};
          letter-spacing: 0.06em;
          white-space: nowrap;
        }
        .cert-archive-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #0abab5;
          box-shadow: 0 0 9px rgba(10,186,181,0.45);
        }
        .cert-list {
          border: 1px solid var(--border);
          border-radius: 12px;
          background: var(--bg-base);
        }
        .cert-row {
          position: relative;
          isolation: isolate;
          border-bottom: 1px solid var(--border);
          background: var(--bg-base);
          transition: background-color 220ms ease, border-color 220ms ease;
        }
        .cert-row:last-child { border-bottom: 0; }
        .cert-row:nth-child(odd) { --cert-accent: 10,186,181; }
        .cert-row:nth-child(even) { --cert-accent: 212,175,55; }
        .cert-row::before {
          content: "";
          position: absolute;
          inset: 0 auto 0 0;
          width: 2px;
          background: rgb(var(--cert-accent));
          opacity: 0;
          transition: opacity 200ms ease;
          pointer-events: none;
          z-index: 2;
        }
        .cert-row.is-expanded {
          z-index: 2;
          background: var(--bg-secondary);
          border-color: rgba(var(--cert-accent), 0.32);
        }
        .cert-row.is-expanded::before { opacity: 1; }
        @media (hover: hover) and (pointer: fine) and ${cond.tabletSplitUp} {
          .cert-row:hover {
            z-index: 2;
            background: var(--bg-secondary);
            border-color: rgba(var(--cert-accent), 0.32);
          }
          .cert-row:hover::before { opacity: 1; }
        }
        .cert-row-trigger {
          position: relative;
          z-index: 1;
          width: 100%;
          min-height: 86px;
          padding: 0;
          display: grid;
          grid-template-columns: 72px minmax(0,1fr) 46px;
          align-items: stretch;
          text-align: left;
          color: inherit;
          background: transparent;
          border: 0;
          cursor: pointer;
          font-family: inherit;
          -webkit-tap-highlight-color: transparent;
        }
        .cert-row-trigger:focus-visible {
          outline: 2px solid rgba(var(--cert-accent),0.8);
          outline-offset: -3px;
          border-radius: 10px;
        }
        .cert-logo-cell {
          display: flex;
          align-items: center;
          justify-content: center;
          border-right: 1px dashed var(--border);
        }
        .cert-logo {
          position: relative;
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(var(--cert-accent),0.3);
          border-radius: 10px;
          background: linear-gradient(145deg, rgba(var(--cert-accent),0.14), var(--bg-secondary) 72%);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 6px rgba(0,0,0,0.12);
        }
        .cert-logo img {
          width: 19px;
          height: 19px;
          object-fit: contain;
          position: relative;
          z-index: 1;
        }
        .cert-logo-fallback {
          display: none;
          position: absolute;
          inset: 0;
          place-items: center;
          color: var(--text-secondary);
          font: 700 10px ${MONO};
          z-index: 1;
        }
        .cert-row-copy {
          min-width: 0;
          align-self: center;
          padding: 15px 20px;
        }
        .cert-row-title {
          display: block;
          overflow: hidden;
          color: var(--text-primary);
          font-family: ${SF};
          font-size: 16px;
          font-weight: 650;
          letter-spacing: -0.02em;
          line-height: 1.3;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .cert-row-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0;
          margin-top: 5px;
          color: var(--text-secondary);
          font-family: ${SF};
          font-size: 13px;
          line-height: 1.35;
        }
        .cert-row-meta span {
          padding: 0 10px;
          border-right: 1px solid var(--border);
        }
        .cert-row-meta span:first-child { padding-left: 0; }
        .cert-row-meta span:last-child { border-right: 0; }
        .cert-row-meta .cert-kind {
          color: var(--text-muted);
        }
        .cert-row-date { font-family: ${MONO}; }
        .cert-row-arrow {
          display: grid;
          place-items: center;
          align-self: center;
          color: var(--text-muted);
          transition: color 200ms ease, transform 240ms cubic-bezier(0.2, 0.75, 0.25, 1);
        }
        .cert-row.is-expanded .cert-row-arrow {
          color: rgb(var(--cert-accent));
          transform: rotate(180deg);
        }
        @media (hover: hover) and (pointer: fine) and ${cond.tabletSplitUp} {
          .cert-row:hover .cert-row-arrow {
            color: rgb(var(--cert-accent));
            transform: rotate(180deg);
          }
        }
        .cert-details {
          position: absolute;
          top: calc(100% - 1px);
          left: 72px;
          right: 0;
          z-index: 3;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transform: translate3d(0, -6px, 0) scale(0.99);
          transform-origin: top left;
          transition: opacity 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
            visibility 0s linear 240ms;
        }
        .cert-row.is-expanded .cert-details {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translate3d(0, 0, 0) scale(1);
          transition-delay: 0s;
        }
        @media (hover: hover) and (pointer: fine) and ${cond.tabletSplitUp} {
          .cert-row:hover .cert-details {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translate3d(0, 0, 0) scale(1);
            transition-delay: 0s;
          }
        }
        .cert-details-inner { position: relative; z-index: 1; }
        .cert-details-content {
          padding: 8px 18px 10px;
          border: 1px solid rgba(var(--cert-accent),0.28);
          border-radius: 0 0 9px 9px;
          background: var(--bg-secondary);
        }
        .cert-details-copy {
          margin: 0;
          color: var(--text-secondary);
          font-family: ${SF};
          font-size: 13px;
          line-height: 1.5;
        }
        .cert-details-label {
          display: block;
          margin-bottom: 4px;
          color: rgb(var(--cert-accent));
          font: 9px ${MONO};
          letter-spacing: 0.08em;
        }
        @keyframes cert-detail-pop {
          from { opacity: 0; transform: translate3d(0,-5px,0); }
          to { opacity: 1; transform: translate3d(0,0,0); }
        }
        ${mq.navCollapse} { .edu-inner { padding: 22px 16px 22px; } }
        ${mq.mobile} {
          .edu-inner { padding: 18px 8px 18px; }
          .edu-sec-title { font-size: 22px; }
          .cert-archive-note { padding: 5px 7px; font-size: 8px; }
          .edu-sec-divider { margin-bottom: 18px; }
          .cert-row-trigger { min-height: 78px; grid-template-columns: 56px minmax(0,1fr) 34px; }
          .cert-logo { width: 30px; height: 30px; border-radius: 8px; }
          .cert-logo img { width: 18px; height: 18px; }
          .cert-row-copy { padding: 12px 12px; }
          .cert-row-title { font-size: 14px; white-space: normal; }
          .cert-row-meta { font-size: 11px; margin-top: 4px; }
          .cert-row-meta span { padding: 0 7px; }
        }
        @media (hover: none), ${cond.tabletSplitDown} {
          .cert-details {
            position: static;
            display: none;
            transform: none;
          }
          .cert-row.is-expanded .cert-details {
            display: block;
            animation: cert-detail-pop 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }
          .cert-details-content {
            margin-left: 56px;
            padding: 7px 12px 9px;
          }
          .cert-details-copy { font-size: 11.5px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cert-row, .cert-row::before, .cert-row-arrow, .cert-details { transition: none !important; }
          .cert-details { animation: none !important; }
        }
      `}</style>

      <section id="certifications" ref={ref} className={revealClass}>
        <div className="edu-inner">
          <div className="edu-sec-titlerow">
            <h2 className="edu-sec-title">
              <SectionTitleIcon type="badge" />
              Certifications
              <span className="cert-count-badge">{CERTIFICATIONS.length}</span>
            </h2>
            <span className="cert-archive-note">
              <span className="cert-archive-dot" />
              LEARNING ARCHIVE
            </span>
          </div>

          <div className="edu-sec-divider" />

          <div className="cert-list" aria-label="Certifications">
            {CERTIFICATIONS.map((cert, index) => {
              const isExpanded = expandedCert === cert.title;
              const detailsId = `cert-details-${index}`;
              return (
                <article
                  key={cert.title}
                  className={`cert-row${isExpanded ? " is-expanded" : ""}`}
                >
                  <button
                    type="button"
                    className="cert-row-trigger"
                    aria-expanded={isExpanded}
                    aria-controls={detailsId}
                    onClick={() => setExpandedCert(isExpanded ? null : cert.title)}
                  >
                    <span className="cert-logo-cell">
                      <CertificateLogo issuer={cert.issuer} src={cert.logo} />
                    </span>
                    <span className="cert-row-copy">
                      <span className="cert-row-title">{cert.title}</span>
                      <span className="cert-row-meta">
                        <span className="cert-kind">Certificate</span>
                        <span>@ {cert.issuer}</span>
                        <span className="cert-row-date">{cert.date}</span>
                      </span>
                    </span>
                    <span className="cert-row-arrow"><ChevronIcon /></span>
                  </button>

                  <div className="cert-details" id={detailsId}>
                    <div className="cert-details-inner">
                      <div className="cert-details-content">
                        <span className="cert-details-label">LEARNING SNAPSHOT</span>
                        <p className="cert-details-copy">{cert.details}</p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
