export function FormError({ message }: { message: string | null }) {
  return (
    <p role="alert" className="font-bold text-berry-dark empty:hidden">
      {message}
    </p>
  );
}
