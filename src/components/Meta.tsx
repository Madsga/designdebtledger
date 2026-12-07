import { Icon } from './Icon';

/** Comment and evidence counts with icons, read out in full. */
export function CommentCount({ n }: { n: number }) {
  return (
    <span className="meta" aria-label={`${n} comment${n === 1 ? '' : 's'}`} role="img">
      <Icon name="comment" size={15} />
      <span aria-hidden="true">{n}</span>
    </span>
  );
}

export function EvidenceCount({ n }: { n: number }) {
  return (
    <span className="meta" aria-label={`${n} piece${n === 1 ? '' : 's'} of evidence`} role="img">
      <Icon name="clip" size={15} />
      <span aria-hidden="true">{n}</span>
    </span>
  );
}
