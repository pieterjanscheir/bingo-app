"use client";

import { useId, useState } from "react";
import { IS_SHARED } from "@/data";

export function ShareGame({ code }: { code: string }) {
  const titleId = useId();
  const [message, setMessage] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/spel/${code}`,
      );
      setMessage("Link gekopieerd.");
    } catch {
      setMessage("Kopiëren lukt niet. Geef de code door.");
    }
  }

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-2 font-display text-lg">
        Spelcode
      </h2>
      <p className="text-2xl font-extrabold tracking-widest">{code}</p>
      {IS_SHARED ? (
        <>
          <button
            type="button"
            className="btn-secondary mt-2"
            onClick={copyLink}
          >
            Kopieer link
          </button>
          <p role="status" className="mt-1 text-sm">
            {message}
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted">
          Dit spel staat voorlopig alleen op dit toestel. Geef het door en tik
          op een naam om die kaart te openen.
        </p>
      )}
    </section>
  );
}
