import { PROMPTS_PER_CARD } from "./card";

export const MAX_TITLE_LENGTH = 40;
export const MAX_NAME_LENGTH = 24;
export const MAX_PROMPT_LENGTH = 60;
export const MAX_PROMPTS = 200;
export const CODE_LENGTH = 5;

// No 0/O, 1/I/L: codes get read out loud across a dinner table.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A problem the player can fix. `message` is safe to show in the UI. */
export class GameError extends Error {
  override name = "GameError";
}

const collapse = (text: string) => text.trim().replace(/\s+/g, " ");

/** Splits a textarea into unique, trimmed prompts (one per line). */
export function parsePrompts(text: string): string[] {
  const seen = new Map<string, string>();
  for (const line of text.split("\n")) {
    const prompt = collapse(line);
    const key = prompt.toLocaleLowerCase("nl");
    if (prompt && !seen.has(key)) seen.set(key, prompt);
  }
  return [...seen.values()];
}

export function validateTitle(input: string): string {
  const title = collapse(input);
  if (!title) throw new GameError("Geef je bingo een titel.");
  if (title.length > MAX_TITLE_LENGTH) {
    throw new GameError(`Hou de titel onder ${MAX_TITLE_LENGTH} tekens.`);
  }
  return title;
}

export function validateName(input: string): string {
  const name = collapse(input);
  if (!name) throw new GameError("Vul je naam in.");
  if (name.length > MAX_NAME_LENGTH) {
    throw new GameError(`Hou je naam onder ${MAX_NAME_LENGTH} tekens.`);
  }
  return name;
}

export function validatePrompts(input: readonly string[]): string[] {
  const prompts = parsePrompts(input.join("\n"));
  if (prompts.length < PROMPTS_PER_CARD) {
    const missing = PROMPTS_PER_CARD - prompts.length;
    throw new GameError(
      `Nog ${missing} ${missing === 1 ? "vakje" : "vakjes"} nodig: een kaart heeft er ${PROMPTS_PER_CARD}.`,
    );
  }
  if (prompts.length > MAX_PROMPTS) {
    throw new GameError(`Gebruik maximaal ${MAX_PROMPTS} vakjes.`);
  }
  const tooLong = prompts.find((p) => p.length > MAX_PROMPT_LENGTH);
  if (tooLong) {
    throw new GameError(
      `Dit vakje is te lang (max. ${MAX_PROMPT_LENGTH} tekens): "${tooLong}"`,
    );
  }
  return prompts;
}

export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Reads a code from a URL segment, which Next.js passes percent-encoded. */
export function codeFromParam(param: string): string {
  try {
    return normalizeCode(decodeURIComponent(param));
  } catch {
    return normalizeCode(param);
  }
}

export function createCode(random: () => number = Math.random): string {
  return Array.from(
    { length: CODE_LENGTH },
    () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)],
  ).join("");
}
