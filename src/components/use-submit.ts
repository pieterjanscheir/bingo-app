"use client";

import { useState, useTransition } from "react";
import { GameError } from "@/lib/bingo/input";

/**
 * Runs an async action with pending state and a readable error. It is a
 * transition, so `pending` stays true until a navigation started by the action
 * has finished. Otherwise a second tap could submit twice.
 */
export function useSubmit() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(action: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await action();
      } catch (cause) {
        if (cause instanceof GameError) {
          setError(cause.message);
        } else {
          console.error(cause);
          setError("Er ging iets mis. Probeer het opnieuw.");
        }
      }
    });
  }

  return { error, pending, submit };
}
