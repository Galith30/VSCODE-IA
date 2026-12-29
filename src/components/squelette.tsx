/** Blocs gris affichés pendant un chargement de plus de 300 ms. */
export function Squelette({ lignes }: { lignes: number }) {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Chargement…</span>
      {Array.from({ length: lignes }, (_, index) => (
        <div
          key={index}
          className="h-10 w-full max-w-sm animate-skeleton rounded-sm bg-skeleton"
        />
      ))}
    </div>
  );
}

/** La même attente, pour une liste de documents. */
export function SqueletteListe() {
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">Chargement…</span>
      {Array.from({ length: 6 }, (_, ligne) => (
        <div
          key={ligne}
          className="h-[74px] animate-skeleton rounded-lg bg-skeleton"
        />
      ))}
    </div>
  );
}
