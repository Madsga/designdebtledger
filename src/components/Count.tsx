/** Count badge. "hot" is coral (needs attention), "teal" is the accent. */
export function Count({ n, tone, label }: { n: number | string; tone?: 'hot' | 'teal'; label?: string }) {
  return (
    <span className={`count${tone ? ` ${tone}` : ''}`}>
      {n}
      {label && <span className="sr"> {label}</span>}
    </span>
  );
}
