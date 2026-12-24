"use client";

import { useState } from "react";
import { IS_SHARED } from "@/data";

export function ShareGame({ code }: { code: string }) {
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
    <section aria-labelledby="share-title">
      <h2 id="share-title" className="mb-2 font-display text-lg">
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
          Dit spel staat voorlopig alleen op dit toestel. Geef het door en kies
          &ldquo;Wissel van speler&rdquo; voor de volgende kaart.
        </p>
      )}
    </section>
  );
}
