import { useId } from "react";
import type { Player } from "@/data";
import { byRank } from "@/lib/bingo/rank";

export function PlayerList({
  players,
  currentId,
  onSelect,
}: {
  players: Player[];
  currentId?: string;
  /** Makes names tappable, for when everyone shares one device. */
  onSelect?: (playerId: string) => void;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-2 font-display text-lg">
        Spelers
      </h2>
      {players.length === 0 ? (
        <p className="text-muted">Nog niemand. Neem jij kaart 1?</p>
      ) : (
        <ol className="grid gap-2">
          {[...players].sort(byRank).map((player) => (
            <li
              key={player.id}
              className="flex items-center justify-between gap-4"
            >
              {onSelect && player.id !== currentId ? (
                <button
                  type="button"
                  aria-label={`Open de kaart van ${player.name}`}
                  className="-my-1 min-h-9 min-w-0 cursor-pointer truncate text-left font-bold text-pine underline underline-offset-4 hover:text-berry"
                  onClick={() => onSelect(player.id)}
                >
                  {player.name}
                </button>
              ) : (
                <span className="min-w-0 truncate font-bold">
                  {player.name}
                  {player.id === currentId && (
                    <span className="font-normal text-muted"> (jij)</span>
                  )}
                </span>
              )}
              <span className="shrink-0 tabular-nums">
                {player.bingoAt !== null ? (
                  <strong className="text-berry">Bingo!</strong>
                ) : (
                  `${player.marked.length} aangekruist`
                )}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
