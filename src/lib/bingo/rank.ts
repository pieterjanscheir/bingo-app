type Ranked = { bingoAt: number | null; marked: number[]; cardNumber: number };

/** Bingo first (earliest on top), then by number of marked squares. */
export function byRank(a: Ranked, b: Ranked): number {
  if (a.bingoAt !== null && b.bingoAt !== null) return a.bingoAt - b.bingoAt;
  if (a.bingoAt !== null) return -1;
  if (b.bingoAt !== null) return 1;
  return b.marked.length - a.marked.length || a.cardNumber - b.cardNumber;
}
