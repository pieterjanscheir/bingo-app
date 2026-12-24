"use client";

import Link from "next/link";
import { use } from "react";
import {
  type Game,
  type Player,
  IS_SHARED,
  useGame,
  usePlayers,
  useRemovePlayer,
} from "@/data";
import { useSession } from "@/data/session";
import { codeFromParam } from "@/lib/bingo/input";
import { BingoCard } from "./bingo-card";
import { FormError } from "./form-error";
import { JoinForm } from "./join-form";
import { Paper } from "./paper";
import { PlayerList } from "./player-list";
import { RematchButton } from "./rematch-button";
import { PrintCards } from "./print-cards";
import { ShareGame } from "./share-game";
import { useSubmit } from "./use-submit";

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
  const code = codeFromParam(use(params).code);
  const game = useGame(code);
  if (game === undefined) return <GameLoading />;
  if (game === null) return <GameNotFound code={code} />;
  return <LoadedGame game={game} />;
}

function LoadedGame({ game }: { game: Game }) {
  const players = usePlayers(game.code);
  const removePlayer = useRemovePlayer();
  const { error, submit } = useSubmit();
  const [playerId, setPlayerId] = useSession(game.code);
  if (!players) return <GameLoading />;

  const player = players.find((p) => p.id === playerId);

  function openCard(id: string | null) {
    setPlayerId(id);
    window.scrollTo({ top: 0 });
  }

  function removeCard({ id, name }: Player) {
    if (!window.confirm(`De kaart van ${name} verwijderen?`)) return;
    submit(async () => {
      await removePlayer({ playerId: id });
      openCard(null);
    });
  }

  return (
    <>
      <Paper celebrate={Boolean(player?.bingoAt)}>
        {player ? (
          <BingoCard title={game.title} player={player} />
        ) : (
          <JoinForm game={game} onJoined={setPlayerId} />
        )}
        <div className="mt-8 grid gap-8 border-t-2 border-ink/20 pt-6 sm:grid-cols-2">
          <PlayerList
            players={players}
            currentId={player?.id}
            onSelect={IS_SHARED ? undefined : openCard}
          />
          <ShareGame code={game.code} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {player && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => openCard(null)}
            >
              {IS_SHARED ? "Wissel van speler" : "Speler toevoegen"}
            </button>
          )}
          {players.length > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              {players.length === 1 ? "Print kaart" : "Print alle kaarten"}
            </button>
          )}
          <RematchButton game={game} />
          <Link href="/" className="btn-secondary">
            Naar het begin
          </Link>
          {player && (
            <button
              type="button"
              className="btn px-2 text-berry-dark underline underline-offset-4"
              onClick={() => removeCard(player)}
            >
              Verwijder deze kaart
            </button>
          )}
          <FormError message={error} />
        </div>
      </Paper>
      <PrintCards title={game.title} players={players} />
    </>
  );
}
