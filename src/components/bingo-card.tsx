"use client";

import { useId } from "react";
import { type Player, useToggleCell } from "@/data";
import { completedLines, FREE_CELL } from "@/lib/bingo/card";
import { FormError } from "./form-error";
import { PenMark } from "./pen-mark";
import { useSubmit } from "./use-submit";

const CELL =
  "relative flex min-w-0 items-center justify-center p-1 text-center text-[clamp(0.625rem,2.7cqw,1rem)] leading-[1.15] font-bold sm:p-2";

export function BingoCard({
  title,
  player,
}: {
  title: string;
  player: Player;
}) {
  const titleId = useId();
  const toggleCell = useToggleCell();
  const { error, submit } = useSubmit();
  const lines = completedLines(player.marked);
  const winning = new Set(lines.flat());

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1
          id={titleId}
          className="min-w-0 font-display text-2xl break-words sm:text-3xl"
        >
          {title}
        </h1>
        <p className="flex items-baseline gap-2 text-sm font-bold">
          Naam:
          <span className="min-w-32 border-b-2 border-ink px-2 font-pen text-2xl leading-none font-normal text-pen">
            {player.name}
          </span>
        </p>
      </div>

      <div className="@container">
        <div className="grid auto-rows-[minmax(25cqw,auto)] grid-cols-5 gap-0.5 sm:auto-rows-[minmax(20cqw,auto)] border-2 border-ink bg-ink">
          {player.card.map((text, cell) => {
            const isWinning = winning.has(cell);
            const color = isWinning ? "bg-glow" : "bg-paper";
            if (cell === FREE_CELL) {
              return (
                <div key={cell} className={`${CELL} ${color} flex-col gap-1`}>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="w-1/2 fill-berry"
                  >
                    <path d="M12 1.5l3.1 6.9 7.4.8-5.5 5 1.5 7.4L12 17.8l-6.5 3.8L7 14.2l-5.5-5 7.4-.8z" />
                  </svg>
                  Gratis vakje
                  <PenMark variant={0} winning={isWinning} />
                </div>
              );
            }
            const isMarked = player.marked.includes(cell);
            return (
              <button
                key={cell}
                type="button"
                aria-pressed={isMarked}
                className={`${CELL} ${color} cursor-pointer touch-manipulation select-none hover:bg-glow focus-visible:z-10`}
                onClick={() =>
                  void submit(() => toggleCell({ playerId: player.id, cell }))
                }
              >
                <span className="w-full hyphens-auto wrap-break-word [hyphenate-limit-chars:10_4_4]">
                  {text}
                </span>
                {isMarked && <PenMark variant={cell} winning={isWinning} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-4 font-bold">
        <p role="status">
          {lines.length > 0 ? (
            <span className="font-display text-2xl text-berry">
              Bingo!{lines.length > 1 && ` ${lines.length} rijen`}
            </span>
          ) : (
            "Vijf op een rij? Roep bingo!"
          )}
        </p>
        <p className="shrink-0">Kaart {player.cardNumber}</p>
      </div>
      <FormError message={error} />
    </section>
  );
}
