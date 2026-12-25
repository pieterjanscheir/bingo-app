import { beforeEach, describe, expect, it, vi } from "vitest";
import { SAMPLE_PROMPTS } from "@/lib/bingo/sample";
import {
  createGame,
  getSnapshot,
  joinGame,
  removePlayer,
  toggleCell,
} from "./local-store";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  });
});

const newGame = () =>
  createGame({ title: "Kerstbingo", prompts: [...SAMPLE_PROMPTS] });

describe("local store", () => {
  it("creates a game and numbers the cards", async () => {
    const { code } = await newGame();
    await joinGame({ code, name: "An" });
    await joinGame({ code: code.toLowerCase(), name: "Bo" });
    expect(getSnapshot().players.map((p) => p.cardNumber)).toEqual([1, 2]);
  });

  it("gives the same card back for the same name", async () => {
    const { code } = await newGame();
    const first = await joinGame({ code, name: "An" });
    expect(await joinGame({ code, name: " an " })).toEqual(first);
    expect(getSnapshot().players).toHaveLength(1);
  });

  it("never reuses the card number of a removed player", async () => {
    const { code } = await newGame();
    await joinGame({ code, name: "An" });
    const { playerId } = await joinGame({ code, name: "Bo" });
    await removePlayer({ playerId });
    const cas = await joinGame({ code, name: "Cas" });
    expect(cas.playerId).not.toBe(playerId);
    expect(getSnapshot().players.map((p) => p.cardNumber)).toEqual([1, 3]);
  });

  it("continues numbering in games saved without a counter", async () => {
    const { code } = await newGame();
    await joinGame({ code, name: "An" });
    const saved = localStorage.getItem("bingo:v1") ?? "";
    localStorage.setItem("bingo:v1", saved.replace('"cardsDealt":1,', ""));
    await joinGame({ code, name: "Bo" });
    expect(getSnapshot().players.map((p) => p.cardNumber)).toEqual([1, 2]);
  });

  it("rejects an unknown game", async () => {
    await expect(joinGame({ code: "NOPE", name: "An" })).rejects.toThrow(
      "bestaat niet",
    );
  });

  it("records bingo, keeps the first time, and clears it when undone", async () => {
    const { code } = await newGame();
    const { playerId } = await joinGame({ code, name: "An" });
    const player = () => getSnapshot().players[0];
    vi.useFakeTimers({ now: 1000 });
    for (const cell of [0, 1, 2, 3]) await toggleCell({ playerId, cell });
    expect(player().bingoAt).toBeNull();
    await toggleCell({ playerId, cell: 4 });
    vi.setSystemTime(2000);
    await toggleCell({ playerId, cell: 9 });
    expect(player().bingoAt).toBe(1000);
    await toggleCell({ playerId, cell: 4 });
    expect(player().bingoAt).toBeNull();
    vi.useRealTimers();
  });

  it("survives corrupt storage and keeps snapshots stable", () => {
    localStorage.setItem("bingo:v1", "{oops");
    expect(getSnapshot().games).toEqual([]);
    expect(getSnapshot()).toBe(getSnapshot());
  });
});
