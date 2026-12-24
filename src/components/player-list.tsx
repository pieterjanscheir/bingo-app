import type { Player } from "@/data";

/** Bingo first (earliest on top), then by number of marked squares. */
function byRank(a: Player, b: Player): number {
  if (a.bingoAt !== null && b.bingoAt !== null) return a.bingoAt - b.bingoAt;
  if (a.bingoAt !== null) return -1;
  if (b.bingoAt !== null) return 1;
  return b.marked.length - a.marked.length || a.cardNumber - b.cardNumber;
}

export function PlayerList({
  players,
  currentId,
}: {
  players: Player[];
  currentId?: string;
}) {
  return (
    <section aria-labelledby="players-title">
      <h2 id="players-title" className="mb-2 font-display text-lg">
        Spelers
      </h2>
      {players.length === 0 ? (
        <p className="text-muted">Nog niemand. Neem jij kaart 1?</p>
      ) : (
        <ol className="grid gap-1.5">
          {[...players].sort(byRank).map((player) => (
            <li key={player.id} className="flex justify-between gap-4">
              <span className="min-w-0 truncate font-bold">
                {player.name}
                {player.id === currentId && (
                  <span className="font-normal text-muted"> (jij)</span>
                )}
              </span>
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
