"use client";

import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns `false` during SSR and the very first client render, then `true`
 * after hydration. Implemented with `useSyncExternalStore` (no effects) so
 * rendering can be gated on mount without hydration mismatches or cascading
 * re-renders.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
