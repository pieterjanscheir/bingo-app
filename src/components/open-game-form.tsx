"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CODE_LENGTH, normalizeCode } from "@/lib/bingo/input";
import { FormError } from "./form-error";

export function OpenGameForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      noValidate
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length === CODE_LENGTH) {
          setError(null);
          router.push(`/spel/${code}`);
        } else {
          setError(`Een spelcode heeft ${CODE_LENGTH} tekens.`);
        }
      }}
    >
      <div className="flex items-end gap-2">
        <label className="grid min-w-0 flex-1 gap-1 font-bold">
          Heb je een spelcode?
          {/* No maxLength: it would cut a pasted code before cleaning it. */}
          <input
            className="field uppercase tracking-widest"
            value={code}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(event) =>
              setCode(normalizeCode(event.target.value).slice(0, CODE_LENGTH))
            }
          />
        </label>
        <button className="btn-secondary min-h-12">Doe mee</button>
      </div>
      <FormError message={error} />
    </form>
  );
}
