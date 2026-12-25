/**
 * Pure bingo rules. No React, no storage: the same functions can run in the
 * browser today and inside Convex mutations later.
 */

export const GRID_SIZE = 5;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;
export const FREE_CELL = Math.floor(CELL_COUNT / 2);
/** Number of different squares needed to fill one card around the free cell. */
export const PROMPTS_PER_CARD = CELL_COUNT - 1;

/** Every row, column and diagonal, as cell positions (0-24, reading order). */
export const LINES: readonly (readonly number[])[] = (() => {
  const range = Array.from({ length: GRID_SIZE }, (_, i) => i);
  return [
    ...range.map((row) => range.map((col) => row * GRID_SIZE + col)),
    ...range.map((col) => range.map((row) => row * GRID_SIZE + col)),
    range.map((i) => i * GRID_SIZE + i),
    range.map((i) => i * GRID_SIZE + (GRID_SIZE - 1 - i)),
  ];
})();

/**
 * Deals a random card: 25 texts in reading order, with an empty string on the
 * free cell. `random` is injectable so tests are deterministic.
 */
export function dealCard(
  prompts: readonly string[],
  random: () => number = Math.random,
): string[] {
  if (prompts.length < PROMPTS_PER_CARD) {
    throw new RangeError(`A card needs at least ${PROMPTS_PER_CARD} prompts`);
  }
  const pool = [...prompts];
  // Partial Fisher-Yates: only shuffle as many positions as the card uses.
  for (let i = 0; i < PROMPTS_PER_CARD; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const card = pool.slice(0, PROMPTS_PER_CARD);
  card.splice(FREE_CELL, 0, "");
  return card;
}

/** Adds or removes a mark. The free cell and invalid positions are ignored. */
export function toggleMark(marked: readonly number[], cell: number): number[] {
  const isPlayable =
    Number.isInteger(cell) &&
    cell >= 0 &&
    cell < CELL_COUNT &&
    cell !== FREE_CELL;
  if (!isPlayable) return [...marked];
  return marked.includes(cell)
    ? marked.filter((c) => c !== cell)
    : [...marked, cell].sort((a, b) => a - b);
}

/** Lines that are fully marked. The free cell always counts. */
export function completedLines(
  marked: readonly number[],
): (readonly number[])[] {
  const set = new Set([...marked, FREE_CELL]);
  return LINES.filter((line) => line.every((cell) => set.has(cell)));
}

export function hasBingo(marked: readonly number[]): boolean {
  return completedLines(marked).length > 0;
}
