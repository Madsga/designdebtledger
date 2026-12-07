import { useId, useState, type FormEvent } from 'react';
import type { Comment } from '../data/types';
import { person } from '../data/people';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Count } from './Count';
import { Icon } from './Icon';
import { useDraft } from '../hooks/useDraft';

interface DiscussionProps {
  comments: Comment[];
  onPost: (text: string) => Promise<void>;
  onAttach: () => void;
  /** Where the unsent comment is kept, e.g. `comment:DD-031`. */
  draftKey: string;
}

/** Discussion thread with a comment box. Posting adds the comment locally. */
export function Discussion({ comments, onPost, onAttach, draftKey }: DiscussionProps) {
  const draft = useDraft(draftKey, '');
  const { value: text, set: setText } = draft;
  const [empty, setEmpty] = useState(false);
  const [busy, setBusy] = useState(false);
  const headingId = useId();
  const inputId = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (busy) return;
    if (!t) {
      setEmpty(true);
      document.getElementById(inputId)?.focus();
      return;
    }
    setBusy(true);
    await onPost(t);
    draft.discard();
    setBusy(false);
  };

  return (
    <section className="card" aria-labelledby={headingId}>
      <div className="row between">
        <h2 id={headingId}>Discussion</h2>
        <Count n={comments.length} label="comments" />
      </div>
      {comments.length > 0 && (
        <ul className="col g12">
          {comments.map((c) => (
            <li key={c.id} className="row g8 top fade-in">
              <Avatar id={c.authorId} />
              <div className="col g4 f1">
                <p className="small">
                  <b>{person(c.authorId).name}</b> <span className="muted">· {c.when}</span>
                </p>
                <div className="bubble">{c.text}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="col g8">
        <label htmlFor={inputId} className="field-lbl">
          Add a comment
        </label>
        <form className="composer" onSubmit={submit}>
          <input
            id={inputId}
            type="text"
            value={text}
            aria-describedby={empty ? `${inputId}-err` : undefined}
            aria-invalid={empty || undefined}
            onChange={(e) => {
              setText(e.target.value);
              if (empty) setEmpty(false);
            }}
            autoComplete="off"
          />
          <Button variant="icon" icon="clip" aria-label="Attach evidence" onClick={onAttach} />
          <Button type="submit" variant="ghost" compact aria-disabled={busy || undefined}>
            Post
          </Button>
        </form>
        {empty && (
          <span id={`${inputId}-err`} className="err-line">
            <Icon name="alert" size={14} />
            Write a comment first, then post it.
          </span>
        )}
      </div>
    </section>
  );
}
