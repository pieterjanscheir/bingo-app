import { Baubles } from "./baubles";

/** The printed sheet every screen sits on. */
export function Paper({
  children,
  celebrate = false,
}: {
  children: React.ReactNode;
  celebrate?: boolean;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl sm:px-6 sm:pb-10">
      <div className="min-h-dvh bg-paper px-3 pb-10 shadow-xl print:min-h-0 print:bg-transparent print:shadow-none sm:min-h-0 sm:px-10">
        <Baubles celebrate={celebrate} />
        {children}
      </div>
    </main>
  );
}
