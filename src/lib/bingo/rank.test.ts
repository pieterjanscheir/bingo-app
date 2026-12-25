import { expect, it } from "vitest";
import { byRank } from "./rank";

it("puts the earliest bingo first, then the most marks, then card order", () => {
  const players = [
    { cardNumber: 1, marked: [], bingoAt: null },
    { cardNumber: 2, marked: [], bingoAt: null },
    { cardNumber: 3, marked: [1, 2], bingoAt: null },
    { cardNumber: 4, marked: [0, 1, 2, 3, 4], bingoAt: 200 },
    { cardNumber: 5, marked: [0, 1, 2, 3, 4], bingoAt: 100 },
  ];
  expect(players.sort(byRank).map((p) => p.cardNumber)).toEqual([
    5, 4, 3, 1, 2,
  ]);
});
