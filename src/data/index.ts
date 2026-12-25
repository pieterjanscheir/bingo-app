"use client";

/**
 * The only module the UI uses to read or write game data. The hooks have the
 * same shape as Convex's useQuery/useMutation: `undefined` means loading,
 * `null` means not found, mutations return promises. Connecting Convex means
 * replacing the bodies below; components stay as they are.
 */

import { useMemo, useSyncExternalStore } from "react";
import * as store from "./local-store";
import type { Game, Player } from "./types";

export type { Game, Player } from "./types";

/** Set to true once Convex is connected: hides the "this device only" notes. */
export const IS_SHARED = false;

function useLocalState(): store.State | undefined {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => undefined,
  );
}

export function useGame(code: string): Game | null | undefined {
  const state = useLocalState();
  if (!state) return undefined;
  return state.games.find((game) => game.code === code) ?? null;
}

/**
 * Games created in this browser, newest first. Once games are shared, keep
 * this list client-side (codes only) or tie it to an account.
 */
export function useRecentGames(limit = 5): Game[] | undefined {
  const state = useLocalState();
  return useMemo(() => state?.games.slice(-limit).reverse(), [state, limit]);
}

export function usePlayers(code: string): Player[] | undefined {
  const state = useLocalState();
  return useMemo(
    () => state?.players.filter((player) => player.gameCode === code),
    [state, code],
  );
}

export const useCreateGame = () => store.createGame;
export const useJoinGame = () => store.joinGame;
export const useRemovePlayer = () => store.removePlayer;
export const useToggleCell = () => store.toggleCell;
