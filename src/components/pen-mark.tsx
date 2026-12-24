/** Hand-drawn crosses, so a full card does not look stamped. */
const STROKES = [
  "M18 14 C38 40 62 66 84 86 M82 10 C64 38 40 64 20 92",
  "M22 90 C32 62 42 36 50 10 C58 38 72 64 90 84 M80 16 C62 36 38 66 22 90",
  "M14 20 C40 38 66 62 88 80 M76 12 C62 42 44 68 24 88",
];

export function PenMark({
  variant,
  winning,
}: {
  variant: number;
  winning: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 size-full ${winning ? "text-berry" : "text-pen"}`}
    >
      <path
        d={STROKES[variant % STROKES.length]}
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={winning ? 3.5 : 2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
        className="pen-stroke"
      />
    </svg>
  );
}
