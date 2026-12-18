"use client";
import { useEffect, useState } from "react";

/** Returns the current time and re-renders every `ms`, so "Updated 8s ago" keeps counting. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
