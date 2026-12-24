import { CreateGameForm } from "@/components/create-game-form";
import { OpenGameForm } from "@/components/open-game-form";
import { Paper } from "@/components/paper";
import { RecentGames } from "@/components/recent-games";

export default function HomePage() {
  return (
    <Paper>
      <h1 className="font-display text-3xl text-balance sm:text-4xl">
        Bingo aan tafel
      </h1>
      <p className="mt-2 mb-6 max-w-prose">
        Schrijf op wat er vanavond zeker gaat gebeuren. Iedereen krijgt een
        andere kaart. Vijf op een rij? Roep bingo!
      </p>
      <OpenGameForm />
      <RecentGames />
      <h2 className="mt-8 mb-3 border-t-2 border-ink/20 pt-6 font-display text-xl">
        Nieuw spel
      </h2>
      <CreateGameForm />
    </Paper>
  );
}
