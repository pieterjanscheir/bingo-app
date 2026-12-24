const BAUBLES = [
  { letter: "B", string: "h-7", color: "bg-berry" },
  { letter: "I", string: "h-12", color: "bg-pine" },
  { letter: "N", string: "h-6", color: "bg-berry" },
  { letter: "G", string: "h-10", color: "bg-pine" },
  { letter: "O", string: "h-3", color: "bg-berry" },
];

export function Baubles({ celebrate }: { celebrate: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex h-34 max-w-md justify-between px-2 sm:h-40"
    >
      {BAUBLES.map(({ letter, string, color }, i) => (
        <div
          key={letter}
          className={`flex flex-col items-center ${celebrate ? "bauble-swing" : ""}`}
          style={{ animationDelay: `${i * 90}ms` }}
        >
          <span className={`w-0.5 bg-ink ${string}`} />
          <span className="h-2 w-4 bg-ink" />
          <span
            className={`grid size-14 place-items-center rounded-full font-display text-2xl text-paper sm:size-18 sm:text-3xl ${color}`}
          >
            {letter}
          </span>
        </div>
      ))}
    </div>
  );
}
