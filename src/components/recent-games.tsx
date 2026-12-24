"use client";

import Link from "next/link";
import { useId } from "react";
import { useRecentGames } from "@/data";

const formatDate = new Intl.DateTimeFormat("nl-BE", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function RecentGames() {
  const titleId = useId();
  const games = useRecentGames();
  if (!games?.length) return null;

  return (
    <section aria-labelledby={titleId} className="mt-6">
      <h2 id={titleId} className="mb-1 font-bold">
        Verder spelen
      </h2>
      <ul className="divide-y divide-ink/15">
        {games.map((game) => (
          <li key={game.code}>
            <Link
              href={`/spel/${game.code}`}
              className="flex min-h-11 items-center justify-between gap-4 hover:text-berry"
            >
              <span className="min-w-0 truncate font-bold text-pine underline underline-offset-4">
                {game.title}
              </span>
              <span className="shrink-0 text-sm text-muted">
                {formatDate.format(game.createdAt)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
