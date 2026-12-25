import type { Player } from "@/data";
import { Baubles } from "./baubles";
import { BingoCard } from "./bingo-card";

/** Only exists on paper: every player's card, one per page. */
export function PrintCards({
  title,
  players,
}: {
  title: string;
  players: Player[];
}) {
  return (
    <div className="mx-auto hidden max-w-xl print:block">
      {players.map((player) => (
        <div key={player.id} className="break-after-page last:break-after-auto">
          <Baubles celebrate={false} />
          <BingoCard title={title} player={player} />
        </div>
      ))}
    </div>
  );
}
