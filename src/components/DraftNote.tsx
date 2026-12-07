import { Button } from './Button';
import { Icon } from './Icon';

/** Shown at the top of a form that was restored from a saved draft. */
export function DraftNote({ onDiscard }: { onDiscard: () => void }) {
  return (
    <p className="row g8 small muted" role="status">
      <Icon name="info" size={14} />
      <span className="f1">Restored your unsaved draft.</span>
      <Button variant="ghost" bare onClick={onDiscard}>
        Discard draft
      </Button>
    </p>
  );
}
