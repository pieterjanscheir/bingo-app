export type Game = {
  code: string;
  title: string;
  prompts: string[];
  /** Only goes up, so a removed player's number and id are never reused. */
  cardsDealt: number;
  createdAt: number;
};

export type Player = {
  id: string;
  gameCode: string;
  name: string;
  /** Printed on the card, like "Kaart 8". */
  cardNumber: number;
  /** 25 texts in reading order; the free cell is an empty string. */
  card: string[];
  /** Marked cell positions, without the free cell. */
  marked: number[];
  /** When this player got bingo, or null. Decides who was first. */
  bingoAt: number | null;
};
