import { useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { DraftNote } from '../../components/DraftNote';
import { Field } from '../../components/Field';
import { useDraft } from '../../hooks/useDraft';
import { sidebarAreas } from '../../data/items';
import { CURRENT_USER_ID, people } from '../../data/people';

export interface NewItem {
  title: string;
  area: string;
  problem: string;
  ownerId: string;
}

/** Log a new item: just enough to start. Impact, effort and evidence come later. */
export function AddItemDialog({ onClose, onSave }: { onClose: () => void; onSave: (n: NewItem) => Promise<void> }) {
  const draft = useDraft<NewItem>('new-item', { title: '', area: sidebarAreas[0].name, problem: '', ownerId: CURRENT_USER_ID });
  const { value: v, set: setV } = draft;
  const [err, setErr] = useState<{ title?: string; problem?: string }>({});
  const [busy, setBusy] = useState(false);
  const check = {
    title: (t: string) => (t.trim() ? undefined : 'Give the item a short title, like “Settings split across three pages”.'),
    problem: (t: string) => (t.trim() ? undefined : 'Describe what users run into, in a sentence or two.'),
  };
  const update = (k: keyof NewItem, val: string) => {
    setV((x) => ({ ...x, [k]: val }));
    if ((k === 'title' || k === 'problem') && err[k] && !check[k](val)) setErr((e) => ({ ...e, [k]: undefined }));
  };
  const submit = async () => {
    const next = { title: check.title(v.title), problem: check.problem(v.problem) };
    setErr(next);
    if (next.title || next.problem) {
      document.querySelector<HTMLElement>(next.title ? '[name="ni-title"]' : '[name="ni-problem"]')?.focus();
      return;
    }
    setBusy(true);
    await onSave({ ...v, title: v.title.trim(), problem: v.problem.trim() });
    draft.clear();
  };
  return (
    <Dialog
      title="Log a design debt item"
      description="You can add evidence, impact and effort after it’s logged."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" aria-disabled={busy}>
            Log item
          </Button>
        </>
      }
    >
      {draft.restored && (
        <DraftNote
          onDiscard={() => {
            draft.discard();
            setErr({});
          }}
        />
      )}
      <Field label="Title" error={err.title}>
        <input className="input" name="ni-title" value={v.title} onChange={(e) => update('title', e.target.value)} onBlur={() => setErr((e) => ({ ...e, title: check.title(v.title) }))} />
      </Field>
      <Field label="The problem" hint="What users struggle with and where it happens." error={err.problem}>
        <textarea className="input" name="ni-problem" value={v.problem} onChange={(e) => update('problem', e.target.value)} onBlur={() => setErr((e) => ({ ...e, problem: check.problem(v.problem) }))} />
      </Field>
      <div className="grid2" style={{ gap: 12 }}>
        <Field label="Product area">
          <select className="input" value={v.area} onChange={(e) => update('area', e.target.value)}>
            {sidebarAreas.map((a) => (
              <option key={a.name}>{a.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Owner">
          <select className="input" value={v.ownerId} onChange={(e) => update('ownerId', e.target.value)}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Dialog>
  );
}
