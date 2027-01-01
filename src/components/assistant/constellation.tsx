/** Les 4 points, dans l'ordre où ils s'allument. */
const POINTS = [
  { cx: 5, cy: 6, r: 1.9 },
  { cx: 19, cy: 6, r: 1.9 },
  { cx: 12, cy: 20, r: 1.9 },
  { cx: 12, cy: 12, r: 3 },
];

/**
 * La constellation vivante (S7) : ses points s'allument l'un après l'autre pendant la
 * recherche. Immobile si la personne a demandé de réduire les animations (globals.css).
 */
export function ConstellationVivante() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
      <path
        d="M6.4 7l3.2 3M17.6 7l-3.2 3M12 15v3.4"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinecap="round"
        opacity={0.4}
      />
      {POINTS.map((point, rang) => (
        <circle
          key={rang}
          {...point}
          fill="currentColor"
          className="animate-etoile"
          style={{ animationDelay: `${rang * 0.35}s` }}
        />
      ))}
    </svg>
  );
}
