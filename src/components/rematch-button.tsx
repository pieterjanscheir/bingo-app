"use client";

import { useRouter } from "next/navigation";
import { type Game, useCreateGame } from "@/data";
import { FormError } from "./form-error";
import { useSubmit } from "./use-submit";

/** Starts a new game with the same squares, so everyone gets a fresh card. */
export function RematchButton({ game }: { game: Game }) {
  const router = useRouter();
  const createGame = useCreateGame();
  const { error, pending, submit } = useSubmit();

  return (
    <>
      <button
        type="button"
        className="btn-secondary"
        disabled={pending}
        onClick={() =>
          void submit(async () => {
            const { code } = await createGame({
              title: game.title,
              prompts: game.prompts,
            });
            router.push(`/spel/${code}`);
          })
        }
      >
        Nieuwe ronde, zelfde vakjes
      </button>
      <FormError message={error} />
    </>
  );
}
