import type { Metadata } from "next";
import { Suspense } from "react";
import { GameLoading, GameScreen } from "@/components/game-screen";

export const metadata: Metadata = {
  title: "Jouw kaart",
  robots: { index: false },
};

export default function GamePage({ params }: PageProps<"/spel/[code]">) {
  return (
    <Suspense fallback={<GameLoading />}>
      <GameScreen params={params} />
    </Suspense>
  );
}
