"use client";

import { useState } from "react";
import { GameError } from "@/lib/bingo/input";

/** Runs an async form action with pending state and a readable error. */
export function useSubmit() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(action: () => Promise<void>) {
    setError(null);
    setPending(true);
    try {
      await action();
    } catch (cause) {
      if (cause instanceof GameError) {
        setError(cause.message);
      } else {
        console.error(cause);
        setError("Er ging iets mis. Probeer het opnieuw.");
      }
    } finally {
      setPending(false);
    }
  }

  return { error, pending, submit };
}
