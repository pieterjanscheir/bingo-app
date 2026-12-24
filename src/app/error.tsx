"use client";

import { useEffect } from "react";
import { Paper } from "@/components/paper";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);

  return (
    <Paper>
      <h1 className="font-display text-2xl">Er ging iets mis</h1>
      <p className="mt-2 mb-6">Je kaarten zijn bewaard. Probeer het opnieuw.</p>
      <button type="button" className="btn-primary" onClick={() => retry()}>
        Probeer opnieuw
      </button>
    </Paper>
  );
}
