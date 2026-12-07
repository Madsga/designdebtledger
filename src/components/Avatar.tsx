import { person } from '../data/people';

type Size = 'sm' | 'md' | 'lg';

/** Initials on a tinted pair. Announced as the person's name. */
export function Avatar({ id, size = 'sm', online = false, decorative = false }: { id: string; size?: Size; online?: boolean; decorative?: boolean }) {
  const p = person(id);
  const sizeClass = size === 'md' ? '' : ` ${size}`;
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': p.name };
  return (
    <span className={`av${sizeClass} c-${p.tint}`} {...a11y} title={p.name}>
      <span aria-hidden="true">{p.initials}</span>
      {online && <span className="on" aria-hidden="true" />}
    </span>
  );
}

/** Overlapping avatars with a "+N" for the rest. */
export function AvatarStack({ ids, max = ids.length, extra = 0 }: { ids: string[]; max?: number; extra?: number }) {
  const shown = ids.slice(0, max);
  const more = ids.length - shown.length + extra;
  return (
    <span className="stack">
      {shown.map((id) => (
        <Avatar key={id} id={id} />
      ))}
      {more > 0 && (
        <span className="av sm more" role="img" aria-label={`${more} more ${more === 1 ? 'person' : 'people'}`}>
          <span aria-hidden="true">+{more}</span>
        </span>
      )}
    </span>
  );
}

/** Avatar followed by the person's name (table owner cell, details). */
export function PersonLabel({ id, short = false, className = 'small semi' }: { id: string; short?: boolean; className?: string }) {
  const p = person(id);
  return (
    <span className="row g8">
      <Avatar id={id} decorative />
      <span className={className}>{short ? p.name.split(' ')[0] : p.name}</span>
    </span>
  );
}
