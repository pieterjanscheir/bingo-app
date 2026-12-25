import Link from "next/link";
import { Paper } from "@/components/paper";

export default function NotFound() {
  return (
    <Paper>
      <h1 className="font-display text-2xl">Deze pagina bestaat niet</h1>
      <p className="mt-2 mb-6">Kijk het adres na of begin opnieuw.</p>
      <Link href="/" className="btn-primary">
        Naar het begin
      </Link>
    </Paper>
  );
}
