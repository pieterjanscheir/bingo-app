import { dealCard, hasBingo, toggleMark } from "@/lib/bingo/card";
import {
  createCode,
  GameError,
  normalizeCode,
  validateName,
  validatePrompts,
  validateTitle,
} from "@/lib/bingo/input";
import { readStorage, writeStorage } from "./storage";
import type { Game, Player } from "./types";

/**
 * Temporary stand-in for the Convex backend, kept in localStorage. Each
 * exported operation maps to one Convex mutation. See README, "Convex".
 */

export type State = { games: Game[]; players: Player[] };

const STORAGE_KEY = "bingo:v1";
const EMPTY: State = { games: [], players: [] };

const listeners = new Set<() => void>();
let cache: { raw: string | null; state: State } = { raw: null, state: EMPTY };

function parse(raw: string | null): State {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as Partial<State> | null;
    if (Array.isArray(data?.games) && Array.isArray(data?.players)) {
      const { games, players } = data;
      return {
        // Games saved before cardsDealt existed: continue after the last card.
        games: games.map((game) => ({
          ...game,
          cardsDealt:
            game.cardsDealt ??
            Math.max(
              0,
              ...players
                .filter((p) => p.gameCode === game.code)
                .map((p) => p.cardNumber),
            ),
        })),
        players,
      };
    }
  } catch {
    // Corrupt storage: start clean instead of crashing the app.
  }
  return EMPTY;
}

/** Same reference until the data changes, as useSyncExternalStore requires. */
export function getSnapshot(): State {
  const raw = readStorage(STORAGE_KEY);
  if (raw !== cache.raw) cache = { raw, state: parse(raw) };
  return cache.state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Fires for changes made in other tabs.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function commit(state: State) {
  if (!writeStorage(STORAGE_KEY, JSON.stringify(state))) {
    throw new GameError(
      "Opslaan lukt niet. Je browser blokkeert opslag of heeft geen plaats meer.",
    );
  }
  listeners.forEach((listener) => listener());
}

export async function createGame(input: {
  title: string;
  prompts: string[];
}): Promise<{ code: string }> {
  const title = validateTitle(input.title);
  const prompts = validatePrompts(input.prompts);
  const state = getSnapshot();
  let code = createCode();
  while (state.games.some((game) => game.code === code)) code = createCode();
  const game: Game = {
    code,
    title,
    prompts,
    cardsDealt: 0,
    createdAt: Date.now(),
  };
  commit({ ...state, games: [...state.games, game] });
  return { code };
}

/** Joining twice under the same name returns the existing card. */
export async function joinGame(input: {
  code: string;
  name: string;
}): Promise<{ playerId: string }> {
  const name = validateName(input.name);
  const state = getSnapshot();
  const code = normalizeCode(input.code);
  const game = state.games.find((g) => g.code === code);
  if (!game) throw new GameError("Dit spel bestaat niet (meer).");

  const players = state.players.filter((p) => p.gameCode === code);
  const key = name.toLocaleLowerCase("nl");
  const existing = players.find((p) => p.name.toLocaleLowerCase("nl") === key);
  if (existing) return { playerId: existing.id };

  const cardNumber = game.cardsDealt + 1;
  const player: Player = {
    // Not crypto.randomUUID: that is missing on http:// LAN addresses.
    id: `${code}-${cardNumber}`,
    gameCode: code,
    name,
    cardNumber,
    card: dealCard(game.prompts),
    marked: [],
    bingoAt: null,
  };
  commit({
    games: state.games.map((g) =>
      g.code === code ? { ...g, cardsDealt: cardNumber } : g,
    ),
    players: [...state.players, player],
  });
  return { playerId: player.id };
}

export async function removePlayer(input: { playerId: string }): Promise<void> {
  const state = getSnapshot();
  const players = state.players.filter((p) => p.id !== input.playerId);
  commit({ ...state, players });
}

export async function toggleCell(input: {
  playerId: string;
  cell: number;
}): Promise<void> {
  const state = getSnapshot();
  const players = state.players.map((player) => {
    if (player.id !== input.playerId) return player;
    const marked = toggleMark(player.marked, input.cell);
    const bingoAt = hasBingo(marked) ? (player.bingoAt ?? Date.now()) : null;
    return { ...player, marked, bingoAt };
  });
  commit({ ...state, players });
}
