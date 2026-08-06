"use client";

import { useCallback, useSyncExternalStore } from "react";

type Listener = () => void;

interface Store<T> {
  subscribe: (listener: Listener) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (value: T | ((prev: T) => T)) => void;
  reset: (value: T) => void;
}

const stores = new Map<string, Store<unknown>>();

/**
 * A shared, hydration-safe localStorage-backed store.
 *
 * - Uses `useSyncExternalStore` with a dedicated `getServerSnapshot` that
 *   always returns the fallback value. This is what prevents React hydration
 *   mismatches: during SSR and the initial client hydration pass the fallback
 *   is used, and after hydration React re-renders with the real value read
 *   from localStorage.
 * - Multiple components reading the same key share one store, so state stays
 *   in sync even without re-mounting.
 */
function getStore<T>(key: string, initialValue: T | (() => T)): Store<T> {
  const cached = stores.get(key);
  if (cached) return cached as Store<T>;

  const fallback =
    typeof initialValue === "function" ? (initialValue as () => T)() : initialValue;

  let current = fallback;
  let hydrated = false;
  const listeners = new Set<Listener>();

  function readFromStorage(): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  const store: Store<T> = {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    // Client snapshot. Reads localStorage lazily on the first client render,
    // so the value is correct immediately after hydration without a second
    // effect round-trip.
    getSnapshot() {
      if (!hydrated && typeof window !== "undefined") {
        const stored = readFromStorage();
        if (stored != null) current = stored;
        hydrated = true;
      }
      return current;
    },

    // Server snapshot. Always the fallback so SSR HTML matches hydration.
    getServerSnapshot() {
      return fallback;
    },

    set(value) {
      const next =
        typeof value === "function"
          ? (value as (prev: T) => T)(current)
          : value;
      current = next;
      hydrated = true;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage unavailable (private mode / quota). Keep in-memory state.
      }
      listeners.forEach((listener) => listener());
    },

    reset(value) {
      current = value;
      hydrated = true;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // ignore
      }
      listeners.forEach((listener) => listener());
    },
  };

  stores.set(key, store as Store<unknown>);
  return store;
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T)
): [T, (value: T | ((prev: T) => T)) => void, (value: T) => void] {
  const store = getStore<T>(key, initialValue);

  const value = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => store.set(value),
    [store]
  );

  const reset = useCallback((value: T) => store.reset(value), [store]);

  return [value, setValue, reset];
}
