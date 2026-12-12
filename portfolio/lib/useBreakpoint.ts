"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cond } from "./breakpoints";

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useIsMobile(): boolean {
  return useMediaQuery(cond.mobile);
}
export function useIsTablet(): boolean {
  return useMediaQuery(cond.tablet);
}
export function useIsLaptopUp(): boolean {
  return useMediaQuery(cond.laptopUp);
}