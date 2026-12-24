"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CODE_LENGTH, normalizeCode } from "@/lib/bingo/input";

export function OpenGameForm() {
  const router = useRouter();
  const [code, setCode] = useState("");

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === CODE_LENGTH) router.push(`/spel/${code}`);
      }}
    >
      <label className="grid min-w-0 flex-1 gap-1 font-bold">
        Heb je een spelcode?
        <input
          className="field uppercase tracking-widest"
          value={code}
          required
          minLength={CODE_LENGTH}
          maxLength={CODE_LENGTH}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          onChange={(event) => setCode(normalizeCode(event.target.value))}
        />
      </label>
      <button className="btn-secondary">Doe mee</button>
    </form>
  );
}
