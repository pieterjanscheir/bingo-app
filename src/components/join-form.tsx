"use client";

import { useId, useState } from "react";
import { type Game, useJoinGame } from "@/data";
import { MAX_NAME_LENGTH } from "@/lib/bingo/input";
import { FormError } from "./form-error";
import { useSubmit } from "./use-submit";

export function JoinForm({
  game,
  onJoined,
}: {
  game: Game;
  onJoined: (playerId: string) => void;
}) {
  const hintId = useId();
  const joinGame = useJoinGame();
  const { error, pending, submit } = useSubmit();
  const [name, setName] = useState("");

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(async () => {
          const { playerId } = await joinGame({ code: game.code, name });
          onJoined(playerId);
        });
      }}
    >
      <h1 className="font-display text-3xl text-balance break-words">
        {game.title}
      </h1>
      <label className="grid gap-1 font-bold">
        Naam
        <input
          className="field font-normal"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="given-name"
          aria-describedby={hintId}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <p id={hintId} className="-mt-2 text-sm text-muted">
        Al een kaart? Vul dezelfde naam in en je krijgt ze terug.
      </p>
      <FormError message={error} />
      <button className="btn-primary" disabled={pending}>
        Geef mijn kaart
      </button>
    </form>
  );
}
