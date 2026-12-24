"use client";

import { useCallback, useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "./storage";

/**
 * Remembers which player is using this browser. Stays client-side after Convex
 * is connected.
 *
 * The active player lives in memory, per tab, so that opening another card in
 * a second tab never swaps the card in this one. Storage only provides the
 * starting value for the next visit.
 */
const active = new Map<string, string | null>();
const listeners = new Set<() => void>();
const keyFor = (code: string) => `bingo:player:${code}`;

function getPlayerId(code: string): string | null {
  if (!active.has(code)) active.set(code, readStorage(keyFor(code)));
  return active.get(code) ?? null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useSession(code: string) {
  const playerId = useSyncExternalStore(
    subscribe,
    () => getPlayerId(code),
    () => null,
  );
  const setPlayerId = useCallback(
    (id: string | null) => {
      active.set(code, id);
      writeStorage(keyFor(code), id); // Best effort: this visit works anyway.
      listeners.forEach((listener) => listener());
    },
    [code],
  );
  return [playerId, setPlayerId] as const;
}
