import { describe, expect, it } from "vitest";
import {
  CELL_COUNT,
  completedLines,
  dealCard,
  FREE_CELL,
  hasBingo,
  LINES,
  toggleMark,
} from "./card";
import {
  codeFromParam,
  createCode,
  GameError,
  normalizeCode,
  parsePrompts,
  validateName,
  validatePrompts,
} from "./input";
import { SAMPLE_PROMPTS } from "./sample";

const prompts = Array.from({ length: 30 }, (_, i) => `Vakje ${i}`);

describe("dealCard", () => {
  it("fills 24 cells with unique prompts around an empty free cell", () => {
    const card = dealCard(prompts);
    expect(card).toHaveLength(CELL_COUNT);
    expect(card[FREE_CELL]).toBe("");
    const texts = card.filter(Boolean);
    expect(new Set(texts).size).toBe(24);
    expect(texts.every((t) => prompts.includes(t))).toBe(true);
  });

  it("does not modify the prompt list", () => {
    const copy = [...prompts];
    dealCard(prompts);
    expect(prompts).toEqual(copy);
  });

  it("refuses a list that is too short", () => {
    expect(() => dealCard(prompts.slice(0, 23))).toThrow(RangeError);
  });
});

describe("marks and lines", () => {
  it("knows 5 rows, 5 columns and 2 diagonals", () => {
    expect(LINES).toHaveLength(12);
  });

  it("toggles a mark on and off", () => {
    expect(toggleMark([], 3)).toEqual([3]);
    expect(toggleMark([3], 3)).toEqual([]);
  });

  it.each([FREE_CELL, -1, CELL_COUNT, 1.5, NaN])("ignores cell %s", (cell) => {
    expect(toggleMark([1], cell)).toEqual([1]);
  });

  it("counts the free cell in lines through the middle", () => {
    expect(completedLines([2, 7, 17, 22])).toEqual([[2, 7, 12, 17, 22]]);
    expect(hasBingo([0, 6, 18, 24])).toBe(true);
    expect(hasBingo([4, 8, 16, 20])).toBe(true);
  });

  it("needs all five cells and does not wrap across rows", () => {
    expect(hasBingo([0, 1, 2, 3])).toBe(false);
    expect(hasBingo([3, 4, 5, 6, 7])).toBe(false);
    expect(hasBingo([])).toBe(false);
  });
});

describe("input", () => {
  it("parses one prompt per line, dropping blanks and duplicates", () => {
    expect(parsePrompts(" Hond  blaft \r\n\nhond blaft\nWijn")).toEqual([
      "Hond blaft",
      "Wijn",
    ]);
  });

  it("explains how many prompts are missing", () => {
    expect(() => validatePrompts(prompts.slice(0, 23))).toThrow(
      "Nog 1 vakje nodig",
    );
  });

  it("rejects prompts and names that are too long or empty", () => {
    expect(() => validatePrompts([...prompts, "x".repeat(61)])).toThrow(
      GameError,
    );
    expect(() => validateName("  ")).toThrow(GameError);
    expect(() => validateName("x".repeat(25))).toThrow(GameError);
  });

  it("ships a valid sample list", () => {
    expect(validatePrompts(SAMPLE_PROMPTS)).toEqual(SAMPLE_PROMPTS);
  });

  it("reads codes from encoded and malformed URL segments", () => {
    expect(codeFromParam("k7p%202q%20")).toBe("K7P2Q");
    expect(codeFromParam("K7P2Q%")).toBe("K7P2Q");
  });

  it("creates codes that survive normalisation", () => {
    const code = createCode();
    expect(code).toHaveLength(5);
    expect(normalizeCode(` ${code.toLowerCase()} `)).toBe(code);
  });
});
