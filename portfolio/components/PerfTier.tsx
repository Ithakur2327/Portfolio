"use client";

import { useEffect } from "react";
function isLowEndDevice() {
  if (typeof navigator === "undefined") return false;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return cores <= 4 || memory <= 4;
}

export function PerfTier() {
  useEffect(() => {
    document.documentElement.dataset.perf = isLowEndDevice() ? "low" : "high";
  }, []);
  return null;
}