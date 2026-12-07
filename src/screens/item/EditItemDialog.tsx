import { useState } from 'react';
import type { ItemPatch } from '../../api';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { Field } from '../../components/Field';
import { people } from '../../data/people';
import type { DebtItem, Effort, Impact } from '../../data/types';
import { effortLong, impactWord } from '../../lib/format';

/** Edit the item's title, problem, impact, effort and owner. */
export function EditItemDialog({ item, focus, onClose, onSave }: { item: DebtItem; focus?: 'impact' | 'effort'; onClose: () => void; onSave: (p: ItemPatch) => Promise<void> }) {
  const [title, setTitle] = useState(item.title);
  const [problem, setProblem] = useState(item.problem ?? '');
  const [impact, setImpact] = useState<Impact | ''>(item.impact ?? '');
  const [effort, setEffort] = useState<Effort | ''>(item.effort ?? '');
  const [ownerId, setOwnerId] = useState(item.ownerId);
  const [titleError, setTitleError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const checkTitle = (v: string) => (v.trim() ? undefined : 'Give the item a title, so others can find it.');

  const submit = async () => {
    const err = checkTitle(title);
    setTitleError(err);
    if (err) {
      document.querySelector<HTMLElement>('[name="ed-title"]')?.focus();
      return;
    }
    setBusy(true);
    await onSave({ title: title.trim(), problem: problem.trim(), impact: impact || null, effort: effort || null, ownerId });
  };

  return (
    <Dialog
      title={`Edit ${item.id}`}
      onClose={onClose}
      onSubmit={submit}
      initialFocus={focus ? `[name="ed-${focus}"]` : undefined}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" aria-disabled={busy}>
            Save changes
          </Button>
        </>
      }
    >
      <Field label="Title" error={titleError}>
        <input
          className="input"
          name="ed-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (titleError && !checkTitle(e.target.value)) setTitleError(undefined);
          }}
          onBlur={() => setTitleError(checkTitle(title))}
        />
      </Field>
      <Field label="The problem">
        <textarea className="input" name="ed-problem" value={problem} onChange={(e) => setProblem(e.target.value)} />
      </Field>
      <div className="grid2" style={{ gap: 12 }}>
        <Field label="User impact">
          <select className="input" name="ed-impact" value={impact} onChange={(e) => setImpact(e.target.value as Impact | '')}>
            <option value="">Not set</option>
            {(['high', 'medium', 'low'] as Impact[]).map((i) => (
              <option key={i} value={i}>
                {impactWord[i]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Effort">
          <select className="input" name="ed-effort" value={effort} onChange={(e) => setEffort(e.target.value as Effort | '')}>
            <option value="">Not set</option>
            {(['S', 'M', 'L'] as Effort[]).map((e) => (
              <option key={e} value={e}>
                {effortLong(e)}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Owner">
        <select className="input" name="ed-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
    </Dialog>
  );
}
