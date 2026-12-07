/** Progress bar with a text alternative. Over 100% is drawn full and coral, and must be said in words nearby. */
export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  const over = value > max;
  return (
    <div className={`bar${over ? ' over' : ''}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
