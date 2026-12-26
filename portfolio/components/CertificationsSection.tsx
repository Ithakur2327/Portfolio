"use client";
import { useReveal } from "./useReveal";
import { SectionTitleIcon } from "./SectionIcon";
import { mq } from "@/lib/breakpoints";

/* The list layout follows the certifications list of ncdai/chanhdai.com (MIT License, Copyright (c) 2026 Chánh Đại). */

const SF = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif";
const MONO = "'Geist Mono', monospace";

export const CERTIFICATIONS = [
  { title: "Full Stack Development", issuer: "Coursera", logo: "https://cdn.simpleicons.org/coursera/2A73CC" },
  { title: "Cloud Computing", issuer: "Google", logo: "https://cdn.simpleicons.org/google/4285F4" },
  { title: "Generative AI and Agentic AI", issuer: "Coursera", logo: "https://cdn.simpleicons.org/coursera/2A73CC" },
  { title: "Networking", issuer: "Cisco", logo: "https://cdn.simpleicons.org/cisco/1BA0D7" },
];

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
  const { ref, revealClass } = useReveal<HTMLElement>();

  return (
    <>
      <style suppressHydrationWarning>{`
        .edu-inner { max-width: var(--content-width); margin: 0 auto; padding: 26px 22px 24px; }
        .edu-sec-titlerow { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
        .edu-sec-title {
          display: flex; align-items: center; gap: 10px; margin: 0;
          font-family: ${SF}; font-size: 28px; font-weight: 700; letter-spacing: -0.03em; line-height: 1;
          color: var(--text-primary);
        }
        .edu-sec-divider { height: 1px; background: var(--border); margin-bottom: 18px; }
        .cert-count-badge {
          font-family: ${MONO}; font-size: 12px; line-height: 1; padding: 4px 8px; border-radius: 999px;
          border: 1px solid var(--border); color: var(--text-muted);
        }

        .cert-list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
        .cert-row { display: flex; align-items: stretch; border-top: 1px solid var(--border); transition: background-color 0.2s ease; }
        .cert-row:first-child { border-top: none; }
        .cert-row:hover { background: color-mix(in srgb, var(--text-primary) 4%, transparent); }
        .cert-tile { display: flex; align-items: center; justify-content: center; width: 72px; min-width: 72px; }
        .cert-logo {
          position: relative; width: 40px; height: 40px; border-radius: 10px; overflow: hidden;
          display: grid; place-items: center; background: var(--bg-card); border: 1px solid var(--border);
        }
        .cert-logo img { width: 22px; height: 22px; object-fit: contain; }
        .cert-logo-fallback { display: none; place-items: center; font-family: ${MONO}; font-size: 11px; color: var(--text-muted); }
        .cert-main {
          flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 4px;
          padding: 16px 18px; border-left: 1px dashed var(--border);
        }
        .cert-title { font-family: ${SF}; font-size: 17px; font-weight: 600; line-height: 1.35; letter-spacing: -0.01em; color: var(--text-primary); }
        .cert-issuer { font-family: ${SF}; font-size: 14px; color: var(--text-muted); }

        ${mq.mobile} {
          .edu-inner { padding: 18px 8px 18px; }
          .edu-sec-title { font-size: 22px; }
          .cert-tile { width: 56px; min-width: 56px; }
          .cert-logo { width: 34px; height: 34px; }
          .cert-main { padding: 12px 12px; }
          .cert-title { font-size: 15px; }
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
          </div>
          <div className="edu-sec-divider" />

          <ul className="cert-list" aria-label="Certifications">
            {CERTIFICATIONS.map(cert => (
              <li key={cert.title} className="cert-row">
                <span className="cert-tile">
                  <CertificateLogo issuer={cert.issuer} src={cert.logo} />
                </span>
                <span className="cert-main">
                  <span className="cert-title">{cert.title}</span>
                  <span className="cert-issuer">{cert.issuer}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}