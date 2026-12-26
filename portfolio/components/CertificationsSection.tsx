"use client";

import { useState } from "react";
import { useReveal } from "./useReveal";
import { SectionHeader } from "./SectionHeader";
import { mq } from "@/lib/breakpoints";

/* The list follows the recognition list of ncdai/chanhdai.com (MIT License, Copyright (c) 2026 Chánh Đại):
   an icon tile, the title, the kind, the issuer and the issue month, the first three rows, then "Show more". */

type Certificate = { title: string; issuer: string; logo: string; date?: string; url?: string };

// date is "YYYY-MM" when known; url is the credential page when there is one.
export const CERTIFICATIONS: Certificate[] = [
  { title: "Full Stack Development", issuer: "Coursera", logo: "https://cdn.simpleicons.org/coursera/2A73CC" },
  { title: "Cloud Computing", issuer: "Google", logo: "https://cdn.simpleicons.org/google/4285F4" },
  { title: "Generative AI and Agentic AI", issuer: "Coursera", logo: "https://cdn.simpleicons.org/coursera/2A73CC" },
  { title: "Networking", issuer: "Cisco", logo: "https://cdn.simpleicons.org/cisco/1BA0D7" },
];

const MAX_VISIBLE = 3;

function monthYear(date: string) {
  const [year, month] = date.split("-");
  return `${month}.${year}`;
}

function CertificateLogo({ src, issuer }: { src: string; issuer: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={16}
        height={16}
        loading="lazy"
        onLoad={(event) => {
          // The issuer's mark replaces the placeholder badge once it has loaded.
          event.currentTarget.classList.add("is-loaded");
          const fallback = event.currentTarget.nextElementSibling;
          if (fallback instanceof HTMLElement) fallback.style.display = "none";
        }}
      />
      <svg
        className="cr-fallback"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label={issuer}
      >
        <path d="M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z" />
        <path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12" />
      </svg>
    </>
  );
}

function CertificateRow({ cert }: { cert: Certificate }) {
  return (
    <div className="cr-row">
      <span className="cr-tile">
        <CertificateLogo src={cert.logo} issuer={cert.issuer} />
      </span>

      <div className="cr-main">
        <h3 className="cr-title">
          {cert.url ? (
            <a href={cert.url} target="_blank" rel="noopener noreferrer" className="cr-link">
              <span className="cr-overlay" aria-hidden="true" />
              {cert.title}
            </a>
          ) : (
            cert.title
          )}
        </h3>

        <dl className="cr-meta">
          <div>
            <dt className="cr-sr">Type</dt>
            <dd>Certificate</dd>
          </div>
          <div className="cr-sep" aria-hidden="true" />
          <div>
            <dt className="cr-sr">Issued by</dt>
            <dd>
              <span aria-hidden="true">@</span>
              <span className="cr-issuer">{cert.issuer}</span>
            </dd>
          </div>
          {cert.date && (
            <>
              <div className="cr-sep" aria-hidden="true" />
              <div>
                <dt className="cr-sr">Issued on</dt>
                <dd>
                  <time dateTime={cert.date}>{monthYear(cert.date)}</time>
                </dd>
              </div>
            </>
          )}
        </dl>
      </div>

      {cert.url && (
        <svg className="cr-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M7 7h10v10" />
          <path d="M7 17 17 7" />
        </svg>
      )}
    </div>
  );
}

function CertificationsList() {
  const [open, setOpen] = useState(false);
  const first = CERTIFICATIONS.slice(0, MAX_VISIBLE);
  const rest = CERTIFICATIONS.slice(MAX_VISIBLE);

  return (
    <div className="cr-list-wrap">
      <ul className="cr-list">
        {first.map(cert => (
          <li key={cert.title}>
            <CertificateRow cert={cert} />
          </li>
        ))}
      </ul>

      {rest.length > 0 && (
        <div className="cr-collapse" data-open={open ? "true" : "false"}>
          <div className="cr-collapse-inner">
            <ul className="cr-list">
              {rest.map(cert => (
                <li key={cert.title}>
                  <CertificateRow cert={cert} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {rest.length > 0 && (
        <div className="cr-more">
          <button type="button" className="cr-more-btn" aria-expanded={open} onClick={() => setOpen(v => !v)}>
            <span>{open ? "Show less" : "Show more"}</span>
            <svg className="cr-chevron" data-open={open ? "true" : "false"} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export function CertificationsSection() {
  const { ref, revealClass } = useReveal<HTMLElement>();

  return (
    <>
      <style suppressHydrationWarning>{`
        .cr-inner { max-width: var(--content-width); margin: 0 auto; padding: 26px 22px 24px; }
        .cr-list { list-style: none; margin: 0; padding: 0; }
        .cr-list li { border-bottom: 1px solid var(--border); }

        .cr-row { position: relative; display: flex; align-items: center; padding-right: 16px; transition: background-color 0.15s ease; }
        .cr-row:hover { background: color-mix(in srgb, var(--text-primary) 5%, transparent); }
        .cr-tile {
          position: relative; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          width: 24px; height: 24px; margin: 0 16px; user-select: none;
          border: 1px solid var(--text-primary); background: var(--bg-base); color: var(--text-primary);
        }
        html:not(.light) .cr-tile { border-color: var(--text-muted); }
        .cr-tile img { display: none; width: 16px; height: 16px; object-fit: contain; }
        .cr-tile img.is-loaded { display: block; }
        .cr-fallback { display: block; }

        .cr-main {
          flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px;
          padding: 16px; border-left: 1px dashed var(--border);
        }
        .cr-title {
          margin: 0; font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 16px; font-weight: 500; line-height: 1.375; color: var(--text-primary); text-wrap: balance;
        }
        .cr-link { position: static; color: inherit; text-decoration: none; }
        .cr-overlay { position: absolute; inset: 0; }
        .cr-meta {
          margin: 0; display: flex; flex-wrap: wrap; align-items: center; column-gap: 8px; row-gap: 2px;
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; color: var(--text-muted);
        }
        .cr-meta dd { margin: 0; }
        .cr-sep { width: 1px; height: 16px; align-self: center; background: var(--border); }
        .cr-arrow { flex-shrink: 0; color: var(--text-muted); }
        .cr-sr {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
          clip: rect(0 0 0 0); white-space: nowrap; border: 0;
        }

        .cr-collapse { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.35s ease; }
        .cr-collapse[data-open="true"] { grid-template-rows: 1fr; }
        .cr-collapse-inner { min-height: 0; overflow: hidden; }

        .cr-more { display: flex; align-items: center; justify-content: center; margin-top: -1px; padding: 16px 0; border-top: 1px solid var(--border); }
        .cr-more-btn {
          display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 10px 0 12px;
          border: 1px solid var(--text-primary); border-radius: 0; background: var(--bg-base); color: var(--text-primary);
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; font-weight: 500;
          cursor: pointer; transition: background-color 0.15s ease;
        }
        html:not(.light) .cr-more-btn { border-color: var(--text-muted); }
        .cr-more-btn:hover { background: var(--bg-card); }
        .cr-chevron { transition: transform 0.3s ease; }
        .cr-chevron[data-open="true"] { transform: rotate(180deg); }

        @media (prefers-reduced-motion: reduce) {
          .cr-collapse, .cr-chevron, .cr-row { transition: none; }
        }
        ${mq.mobile} {
          .cr-inner { padding: 18px 8px 18px; }
          .cr-tile { margin: 0 12px; }
          .cr-main { padding: 12px; }
          .cr-title { font-size: 15px; }
          .cr-row { padding-right: 8px; }
        }
      `}</style>

      <section id="certifications" ref={ref} className={revealClass}>
        <div className="cr-inner">
          <SectionHeader id="certifications" title="Certifications" count={CERTIFICATIONS.length} flush />
          <CertificationsList />
        </div>
      </section>
    </>
  );
}