"use client";

import { useReveal } from "./useReveal";
import { SectionHeader } from "./SectionHeader";
import { mq } from "@/lib/breakpoints";

type Certificate = { title: string; issuer: string; icon: string; color: string };

const COURSERA = "M11.374 23.977c-4.183-.21-8.006-2.626-9.959-6.347-2.097-3.858-1.871-8.864.732-12.454C4.748 1.338 9.497-.698 14.281.23c4.583.857 8.351 4.494 9.358 8.911 1.122 4.344-.423 9.173-3.925 12.04-2.289 1.953-5.295 2.956-8.34 2.797zm7.705-8.05a588.737 588.737 0 0 0-3.171-1.887c-.903 1.483-2.885 2.248-4.57 1.665-2.024-.639-3.394-2.987-2.488-5.134.801-2.009 2.79-2.707 4.357-2.464a4.19 4.19 0 0 1 2.623 1.669c1.077-.631 2.128-1.218 3.173-1.855-2.03-3.118-6.151-4.294-9.656-2.754-3.13 1.423-4.89 4.68-4.388 7.919.54 3.598 3.73 6.486 7.716 6.404a7.664 7.664 0 0 0 6.404-3.563z";
const GOOGLE = "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z";
const CISCO = "M16.331 18.171V17.06l-.022.01c-.25.121-.522.19-.801.203a1.186 1.186 0 01-.806-.237 1.038 1.038 0 01-.352-.498 1.21 1.21 0 01-.023-.667c.052-.225.178-.426.357-.569.16-.134.355-.218.562-.242a1.85 1.85 0 011.061.198l.024.013v-1.117l-.051-.014a2.862 2.862 0 00-1.011-.132 2.34 2.34 0 00-.903.206c-.287.132-.54.327-.739.571a2.221 2.221 0 00-.04 2.705c.295.378.709.645 1.175.756.491.12 1.006.102 1.487-.052l.082-.023M5.336 18.171V17.06l-.022.01c-.25.121-.522.19-.801.203a1.183 1.183 0 01-.806-.237 1.03 1.03 0 01-.351-.498 1.202 1.202 0 01-.024-.667c.052-.225.177-.426.357-.569.16-.134.355-.218.562-.242a1.85 1.85 0 011.061.198l.024.013v-1.117l-.051-.014a2.862 2.862 0 00-1.011-.132 2.344 2.344 0 00-.903.206 2.08 2.08 0 00-.74.571 2.224 2.224 0 00-.041 2.705 2.11 2.11 0 001.176.756c.491.12 1.005.102 1.487-.052l.083-.023M9.26 17.249l-.004.957.07.012c.22.041.441.069.664.085.195.019.391.022.587.012.187-.014.372-.049.551-.104.21-.06.405-.163.571-.305a1.16 1.16 0 00.333-.478 1.31 1.31 0 00-.007-.96 1.068 1.068 0 00-.298-.414 1.261 1.261 0 00-.438-.255l-.722-.268a.388.388 0 01-.197-.188.245.245 0 01.008-.219.382.382 0 01.154-.142.798.798 0 01.257-.074c.153-.022.308-.021.46.005.18.02.358.051.533.096l.038.008v-.883l-.069-.015a4.749 4.749 0 00-.543-.097 2.844 2.844 0 00-.714-.003c-.3.027-.585.143-.821.33-.16.126-.281.293-.351.484-.104.29-.105.608 0 .899.054.145.14.274.252.381.097.093.207.173.327.236.157.084.324.149.497.195.057.017.114.035.17.054l.085.031.024.01c.084.03.162.078.226.14.045.042.08.094.101.151a.325.325 0 01.001.161.339.339 0 01-.166.198.856.856 0 01-.275.086 2.032 2.032 0 01-.427.021 5.208 5.208 0 01-.557-.074 9.195 9.195 0 01-.287-.067l-.033-.006zm-2.475.995h1.05v-4.167h-1.05v4.167zm12.162-2.936a1.095 1.095 0 011.541.158 1.094 1.094 0 01-.157 1.541l-.017.014a1.096 1.096 0 01-1.367-1.713m-1.525.854a2.193 2.193 0 002.666 2.107 2.139 2.139 0 00.701-3.937 2.207 2.207 0 00-3.367 1.83M22.961 10.728a.52.52 0 001.039 0V9.573a.52.52 0 00-1.039 0v1.155M20.117 10.728a.522.522 0 001.041 0V8.139a.521.521 0 00-1.04 0v2.589M17.231 11.771a.521.521 0 001.039 0V6.17a.52.52 0 00-1.039 0v5.601M14.393 10.728a.521.521 0 001.04 0V8.139a.52.52 0 00-1.039 0v2.589M11.494 10.728a.522.522 0 001.039 0V9.573a.52.52 0 00-1.039 0v1.155M8.624 10.728a.52.52 0 001.039 0V8.139a.52.52 0 00-1.039 0v2.589M5.737 11.771a.52.52 0 001.039 0V6.17a.52.52 0 00-1.039 0v5.601M2.876 10.728a.522.522 0 001.04 0V8.139a.52.52 0 00-1.039 0v2.589M0 10.728a.521.521 0 001.039 0V9.573a.52.52 0 00-1.039 0v1.155";

const CERTIFICATIONS: Certificate[] = [
  { title: "Full Stack Development", issuer: "Coursera", icon: COURSERA, color: "#0056D2" },
  { title: "Cloud Computing", issuer: "Google", icon: GOOGLE, color: "#4285F4" },
  { title: "Generative AI and Agentic AI", issuer: "Coursera", icon: COURSERA, color: "#0056D2" },
  { title: "Networking", issuer: "Cisco", icon: CISCO, color: "#1BA0D7" },
];

function CertificateRow({ cert }: { cert: Certificate }) {
  return (
    <div className="cr-row">
      <span className="cr-tile">
        <svg className="cr-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={cert.icon} fill={cert.color} />
        </svg>
      </span>
      <div className="cr-main">
        <h3 className="cr-title">{cert.title}</h3>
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
              <span>{cert.issuer}</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function CertificationsSection() {
  const { ref, revealClass } = useReveal<HTMLElement>();

  return (
    <>
      <style suppressHydrationWarning>{`
        .cr-section { padding-bottom: 24px; }
        .cr-list { list-style: none; margin: 0; padding: 0; }
        .cr-item { border-bottom: var(--line-w) solid var(--line); box-shadow: 0 var(--line-ext) 0 0 var(--line); }
        .cr-row {
          position: relative; display: flex; align-items: center;
          padding-left: max(0px, calc((100% - var(--content-width)) / 2));
          padding-right: calc(max(0px, calc((100% - var(--content-width)) / 2)) + 16px);
          transition: background-color 0.15s ease;
        }
        .cr-row:hover { background: color-mix(in srgb, var(--text-primary) 5%, transparent); }
        .cr-tile {
          position: relative; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          width: 24px; height: 24px; margin: 0 16px; user-select: none;
          border: 1px solid var(--text-primary); background: var(--bg-base); color: var(--text-primary);
        }
        html:not(.light) .cr-tile { border-color: var(--text-muted); }
        .cr-mark { display: block; width: 16px; height: 16px; }
        .cr-main {
          flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px;
          padding: 16px; border-left: 1px dashed var(--border);
        }
        .cr-title {
          margin: 0; font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 16px; font-weight: 500; line-height: 1.375; color: var(--text-primary); text-wrap: balance;
        }
        .cr-meta {
          margin: 0; display: flex; flex-wrap: wrap; align-items: center; column-gap: 8px; row-gap: 2px;
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; color: var(--text-muted);
        }
        .cr-meta dd { margin: 0; }
        .cr-sep { width: 1px; height: 16px; align-self: center; background: var(--border); }
        .cr-sr {
          position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden;
          clip: rect(0 0 0 0); white-space: nowrap; border: 0;
        }
        ${mq.mobile} {
          .cr-section { padding-bottom: 18px; }
          .cr-row { padding-right: 8px; }
          .cr-tile { margin: 0 12px; }
          .cr-main { padding: 12px; }
          .cr-title { font-size: 15px; }
        }
        @media (prefers-reduced-motion: reduce) { .cr-row { transition: none; } }
      `}</style>

      <section id="certifications" ref={ref} className={`cr-section ${revealClass}`}>
        <SectionHeader id="certifications" title="Certifications" count={CERTIFICATIONS.length} />
        <ul className="cr-list">
          {CERTIFICATIONS.map(cert => (
            <li key={cert.title} className="cr-item">
              <CertificateRow cert={cert} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}