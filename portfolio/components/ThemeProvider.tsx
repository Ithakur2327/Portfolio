"use client";
import { flushSync } from "react-dom";
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from "next-themes";

export type Theme = "dark" | "light";

/**
 * Fallback for browsers without the View Transitions API: a short-lived class
 * on <html> lets colour properties ease between themes. It only touches colour
 * properties (never layout or transforms) and is removed right after.
 */
const FALLBACK_CLASS = "theme-switching";
const FALLBACK_MS = 520;
let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

function runFallbackFade() {
  const root = document.documentElement;
  root.classList.add(FALLBACK_CLASS);
  clearTimeout(fallbackTimer);
  fallbackTimer = setTimeout(() => root.classList.remove(FALLBACK_CLASS), FALLBACK_MS);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // No `disableTransitionOnChange`: that flag switched every CSS transition
  // off for the moment of the swap, which is what made the change look abrupt.
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableColorScheme
      storageKey="theme"
    >
      {children}
    </NextThemesProvider>
  );
}

export function useTheme() {
  const { resolvedTheme, setTheme } = useNextTheme();

  return {
    theme: (resolvedTheme ?? "dark") as Theme,
    setTheme: (next: Theme) => {
      const apply = () => flushSync(() => setTheme(next));

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (typeof document === "undefined" || reduced) {
        apply();
        return;
      }

      if (!document.startViewTransition) {
        runFallbackFade();
        apply();
        return;
      }

      window.dispatchEvent(new Event("theme-transition-start"));
      const done = () => window.dispatchEvent(new Event("theme-transition-end"));
      const transition = document.startViewTransition(apply);
      transition.finished.then(done, done);
    },
  };
}