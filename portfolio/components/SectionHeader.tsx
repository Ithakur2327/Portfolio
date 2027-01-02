"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { mq } from "@/lib/breakpoints";

export function SectionHeader({
  id,
  title,
  count,
  dot,
  inset = 20,
  insetMobile = 12,
}: {
  id: string;
  title: string;
  count?: number;
  dot?: ReactNode;
  inset?: number;
  insetMobile?: number;
}) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <style suppressHydrationWarning>{`
        .sh-header {
          box-sizing: border-box; width: 100%; margin: 26px 0 0;
          padding: 0 calc(max(0px, calc((100% - var(--content-width)) / 2)) + var(--sh-inset));
          border-top: var(--line-w) solid var(--line); border-bottom: var(--line-w) solid var(--line); box-shadow: 0 calc(-1 * var(--line-ext)) 0 0 var(--line), 0 var(--line-ext) 0 0 var(--line);
        }
        .sh-row { display: flex; align-items: center; gap: 10px; min-height: 36px; }
        .sh-title {
          margin: 0; min-width: 0;
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', sans-serif;
          font-size: 30px; font-weight: 500; line-height: 36px; letter-spacing: -0.025em;
          color: var(--text-primary); text-wrap: balance;
        }
        .sh-link { color: inherit; text-decoration: none; }
        .sh-sup {
          position: relative; top: -0.75em; margin-left: 4px; vertical-align: baseline;
          font-size: 14px; font-weight: 500; letter-spacing: normal; color: var(--text-muted);
        }
        .sh-copy {
          display: inline-flex; align-items: center; justify-content: center; vertical-align: middle;
          width: 28px; height: 28px; margin-left: 4px; padding: 0; border: 0; background: transparent;
          color: var(--text-muted); cursor: pointer; opacity: 0; transition: opacity 0.15s ease;
        }
        .sh-title:hover .sh-copy, .sh-copy:focus-visible, .sh-copy[data-copied] { opacity: 1; }
        @media (hover: none) { .sh-copy { opacity: 1; } }
        ${mq.mobile} {
          .sh-header { margin-top: 18px; padding-inline: calc(max(0px, calc((100% - var(--content-width)) / 2)) + var(--sh-inset-m)); }
        }
      `}</style>
      <header className="sh-header" style={{ "--sh-inset": `${inset}px`, "--sh-inset-m": `${insetMobile}px` } as CSSProperties}>
        <div className="sh-row">
          <h2 className="sh-title">
            <a href={`#${id}`} className="sh-link">{title}</a>
            {count !== undefined && <sup className="sh-sup">({count})</sup>}
            {dot}
            <button type="button" className="sh-copy" aria-label="Copy link to section" title="Copy link" data-copied={copied ? "" : undefined} onClick={copyLink}>
              {copied ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              )}
            </button>
          </h2>
        </div>
      </header>
    </>
  );
}