import { useId, useState, type FormEvent } from 'react';
import type { Comment } from '../data/types';
import { person } from '../data/people';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Count } from './Count';

interface DiscussionProps {
  comments: Comment[];
  onPost: (text: string) => Promise<void>;
  onAttach: () => void;
}

/** Discussion thread with a comment box. Posting adds the comment locally. */
export function Discussion({ comments, onPost, onAttach }: DiscussionProps) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const headingId = useId();
  const inputId = useId();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    await onPost(t);
    setText('');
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
      <form className="composer" onSubmit={submit}>
        <label htmlFor={inputId} className="sr">
          Comment
        </label>
        <input id={inputId} type="text" placeholder="Write a comment…" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
        <Button variant="icon" icon="clip" aria-label="Attach evidence" onClick={onAttach} />
        <Button type="submit" variant="ghost" compact aria-disabled={!text.trim() || busy}>
          Post
        </Button>
      </form>
    </section>
  );
}
