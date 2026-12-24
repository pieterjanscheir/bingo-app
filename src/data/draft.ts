"use client";

import { useState, useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "./storage";

const subscribe = () => () => {};

/** Text state that survives a reload, so a long list is never typed twice. */
export function useDraft(name: string, fallback: string) {
  const key = `bingo:draft:${name}`;
  const [edited, setEdited] = useState<string | null>(null);
  const saved = useSyncExternalStore(
    subscribe,
    () => readStorage(key),
    () => null,
  );

  function setValue(value: string) {
    setEdited(value);
    writeStorage(key, value);
  }

  return [edited ?? saved ?? fallback, setValue] as const;
}
