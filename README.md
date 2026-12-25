# Bingo aan tafel

A bingo game about your own family or friends, modelled on a printed Kerstbingo card. Write down what will surely happen tonight, everyone gets a different 5×5 card with a free middle square, and five in a row is bingo. The UI is in Dutch.

Built with Next.js (App Router), React, TypeScript and Tailwind CSS.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev
```

| Command             | What it does               |
| ------------------- | -------------------------- |
| `npm test`          | Unit tests (Vitest)        |
| `npm run typecheck` | Route types and TypeScript |
| `npm run lint`      | ESLint                     |
| `npm run build`     | Production build           |
| `npm run test:e2e`  | Browser tests, build first |

## Structure

- `src/lib/bingo/`: the rules (dealing, lines, validation). Pure functions, no React or storage.
- `src/data/index.ts`: the only module the UI uses for game data.
- `src/data/local-store.ts`: temporary backend in `localStorage`.
- `src/data/session.ts`: remembers which player is using this browser.
- `src/components/`, `src/app/`: the UI.

Until Convex is connected, a game exists only in the browser where it was created. Other players can take turns on that device: "Speler toevoegen" deals a new card, tapping a name opens that card.

## Convex

The hooks in `src/data/index.ts` already behave like Convex's: `undefined` is loading, `null` is not found, mutations return promises.

1. Run `npm install convex` and `npx convex dev`.
2. Add `convex/schema.ts`:

   ```ts
   import { defineSchema, defineTable } from "convex/server";
   import { v } from "convex/values";

   export default defineSchema({
     games: defineTable({
       code: v.string(),
       title: v.string(),
       prompts: v.array(v.string()),
       cardsDealt: v.number(),
     }).index("by_code", ["code"]),
     players: defineTable({
       gameId: v.id("games"),
       name: v.string(),
       nameKey: v.string(), // lowercase, to find a returning player
       cardNumber: v.number(),
       card: v.array(v.string()),
       marked: v.array(v.number()),
       bingoAt: v.union(v.number(), v.null()),
     }).index("by_game_and_name", ["gameId", "nameKey"]),
   });
   ```

3. Port the four operations in `local-store.ts` (`createGame`, `joinGame`, `toggleCell`, `removePlayer`) to mutations, and add queries for a game and its players by code. Import the rules from `src/lib/bingo` so validation and dealing run on the server. Return the shapes in `src/data/types.ts`.
4. Wrap the app in a `ConvexProvider` in `src/app/layout.tsx` (it needs a small client component).
5. Replace the hook bodies in `src/data/index.ts` with `useQuery` and `useMutation`, and set `IS_SHARED` to `true`. This shows the "Kopieer link" button and hides the single-device notes.
6. Throw `ConvexError` for player mistakes and handle it next to `GameError` in `src/components/use-submit.ts`. Regular errors lose their message in production.
7. Decide what `useRecentGames` lists: for example, keep the codes this browser opened in `localStorage`.
8. Delete `local-store.ts` and its test.

There is no login: anyone with the code can join, and entering an existing name opens that player's card. If that is too open for you, have `joinGame` return a secret token and require it in `toggleCell` and `removePlayer`.
