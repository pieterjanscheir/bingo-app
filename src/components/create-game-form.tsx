"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { useCreateGame } from "@/data";
import { PROMPTS_PER_CARD } from "@/lib/bingo/card";
import { MAX_TITLE_LENGTH, parsePrompts } from "@/lib/bingo/input";
import { SAMPLE_PROMPTS, SAMPLE_TITLE } from "@/lib/bingo/sample";
import { useDraft } from "@/data/draft";
import { FormError } from "./form-error";
import { useSubmit } from "./use-submit";

export function CreateGameForm() {
  const formId = useId();
  const router = useRouter();
  const createGame = useCreateGame();
  const { error, pending, submit } = useSubmit();
  const [title, setTitle] = useDraft("title", SAMPLE_TITLE);
  const [text, setText] = useDraft("prompts", SAMPLE_PROMPTS.join("\n"));
  const count = parsePrompts(text).length;

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit(async () => {
          const { code } = await createGame({
            title,
            prompts: parsePrompts(text),
          });
          router.push(`/spel/${code}`);
        });
      }}
    >
      <label className="grid gap-1 font-bold">
        Titel
        <input
          className="field font-normal"
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(event) => setTitle(event.target.value)}
        />
      </label>
      <div className="grid gap-1">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor={`${formId}-prompts`} className="font-bold">
            Vakjes, één per regel
          </label>
          <span
            className={`text-sm font-bold tabular-nums ${count < PROMPTS_PER_CARD ? "text-berry-dark" : "text-pine"}`}
          >
            {count} van minstens {PROMPTS_PER_CARD}
          </span>
        </div>
        <textarea
          id={`${formId}-prompts`}
          aria-describedby={`${formId}-prompts-hint`}
          className="field leading-relaxed"
          rows={10}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <p id={`${formId}-prompts-hint`} className="text-sm text-muted">
          Vervang de voorbeelden door wat bij jullie altijd gebeurt. Met meer
          dan {PROMPTS_PER_CARD} vakjes verschillen de kaarten meer.
        </p>
      </div>
      <FormError message={error} />
      <button className="btn-primary" disabled={pending}>
        Maak het spel
      </button>
    </form>
  );
}
