"use client";

import Link from "next/link";
import { use } from "react";
import { type Game, IS_SHARED, useGame, usePlayers } from "@/data";
import { useSession } from "@/data/session";
import { normalizeCode } from "@/lib/bingo/input";
import { BingoCard } from "./bingo-card";
import { JoinForm } from "./join-form";
import { Paper } from "./paper";
import { PlayerList } from "./player-list";
import { ShareGame } from "./share-game";

export function GameLoading() {
  return (
    <Paper>
      <p role="status" className="py-16 text-center text-muted">
        Kaart wordt gezocht…
      </p>
    </Paper>
  );
}

function GameNotFound({ code }: { code: string }) {
  return (
    <Paper>
      <h1 className="font-display text-2xl">Geen spel met code {code}</h1>
      <p className="mt-2 mb-6">
        {IS_SHARED
          ? "Kijk de code na of maak een nieuw spel."
          : "Spellen worden voorlopig alleen bewaard op het toestel waarop ze gemaakt zijn. Open de code daar, of maak hier een nieuw spel."}
      </p>
      <Link href="/" className="btn-primary">
        Naar het begin
      </Link>
    </Paper>
  );
}

export function GameScreen({ params }: { params: Promise<{ code: string }> }) {
  const code = normalizeCode(use(params).code);
  const game = useGame(code);
  if (game === undefined) return <GameLoading />;
  if (game === null) return <GameNotFound code={code} />;
  return <LoadedGame game={game} />;
}

function LoadedGame({ game }: { game: Game }) {
  const players = usePlayers(game.code);
  const [playerId, setPlayerId] = useSession(game.code);
  if (!players) return <GameLoading />;

  const player = players.find((p) => p.id === playerId);

  return (
    <Paper celebrate={Boolean(player?.bingoAt)}>
      {player ? (
        <BingoCard title={game.title} player={player} />
      ) : (
        <JoinForm game={game} onJoined={setPlayerId} />
      )}
      <div className="mt-8 grid gap-8 border-t-2 border-ink/20 pt-6 sm:grid-cols-2">
        <PlayerList players={players} currentId={player?.id} />
        <ShareGame code={game.code} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        {player && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setPlayerId(null)}
          >
            Wissel van speler
          </button>
        )}
        <Link href="/" className="btn-secondary">
          Nieuw spel
        </Link>
      </div>
    </Paper>
  );
}
