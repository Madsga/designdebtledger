import type { ThumbKind } from '../data/types';

/** CSS-drawn evidence previews with a "+N" for the rest. */
export function Thumbs({ kinds, total }: { kinds: ThumbKind[]; total: number }) {
  const more = total - kinds.length;
  return (
    <div className="thumbs" role="img" aria-label={`${total} pieces of evidence, ${kinds.length} previews`}>
      {kinds.map((k, i) => (
        <span key={i} className={`th${k === 'dark' ? '' : ` ${k}`}`} aria-hidden="true" />
      ))}
      {more > 0 && (
        <span className="th-more" aria-hidden="true">
          +{more}
        </span>
      )}
    </div>
  );
}
