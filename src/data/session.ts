"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Remembers which player is using this browser. Stays client-side after Convex
 * is connected. localStorage keeps it across visits.
 */
const keyFor = (code: string) => `bingo:player:${code}`;
const CHANGE_EVENT = "bingo:session";

function subscribe(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

export function useSession(code: string) {
  const playerId = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(keyFor(code)),
    () => null,
  );
  const setPlayerId = useCallback(
    (id: string | null) => {
      if (id) localStorage.setItem(keyFor(code), id);
      else localStorage.removeItem(keyFor(code));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [code],
  );
  return [playerId, setPlayerId] as const;
}
