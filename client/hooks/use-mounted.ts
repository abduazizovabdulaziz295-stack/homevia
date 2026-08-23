"use client";

import { useEffect, useState } from "react";

/**
 * Returns false on the server and on the client's very first render (the one
 * React hydrates against), then flips to true in an effect — i.e. strictly
 * after hydration has committed. Gate client-only data (e.g. a TanStack
 * Query result with no SSR prefetch) behind this so the first client render
 * always matches the server's, instead of racing hydration and triggering a
 * "server didn't match client" warning.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
