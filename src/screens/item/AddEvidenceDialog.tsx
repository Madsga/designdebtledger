import { useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { DraftNote } from '../../components/DraftNote';
import { Field } from '../../components/Field';
import { useDraft } from '../../hooks/useDraft';
import { evidenceTypeLabel } from '../../data/evidence';
import type { EvidenceType } from '../../data/types';

export interface EvidenceDraft {
  type: EvidenceType;
  link: string;
  excerpt: string;
  source: string;
}
type Key = Exclude<keyof EvidenceDraft, 'type'>;

const validators: Record<Key, (v: string) => string | undefined> = {
  link: (v) => {
    if (!v.trim()) return 'Add a link to the ticket, chart or note.';
    try {
      const u = new URL(v.trim());
      if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error();
    } catch {
      return 'That doesn’t look like a web address. It should start with https://';
    }
    return undefined;
  },
  excerpt: (v) => (v.trim().length < 10 ? 'Add the part that shows the problem, in a sentence or two.' : undefined),
  source: (v) => (!v.trim() ? 'Say where this came from, like “Ticket #48213 · 28 Nov 2026”.' : undefined),
};

/** Add evidence: type, link, excerpt, source. Each field is checked when you leave it. */
export function AddEvidenceDialog({ draftKey, onClose, onSave, focusLink = false }: { draftKey: string; onClose: () => void; onSave: (d: EvidenceDraft) => Promise<void>; focusLink?: boolean }) {
  const saved = useDraft<EvidenceDraft>(draftKey, { type: 'ticket', link: '', excerpt: '', source: '' });
  const { value: draft, set: setDraft } = saved;
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [busy, setBusy] = useState(false);

  const set = (k: keyof EvidenceDraft, v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    // Clear an error as soon as the input becomes valid.
    if (k !== 'type' && errors[k] && !validators[k](v)) setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const blur = (k: Key) => setErrors((e) => ({ ...e, [k]: validators[k](draft[k]) }));

  const submit = async () => {
    const next = { link: validators.link(draft.link), excerpt: validators.excerpt(draft.excerpt), source: validators.source(draft.source) };
    setErrors(next);
    const firstBad = (Object.keys(next) as Key[]).find((k) => next[k]);
    if (firstBad) {
      document.querySelector<HTMLElement>(`[name="ev-${firstBad}"]`)?.focus();
      return;
    }
    setBusy(true);
    await onSave(draft);
    saved.clear();
  };

  return (
    <Dialog
      title="Add evidence"
      description="Link a support ticket, an analytics chart or a user quote so the product team can see what this costs."
      onClose={onClose}
      onSubmit={submit}
      initialFocus={focusLink ? '[name="ev-link"]' : undefined}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" aria-disabled={busy}>
            Add evidence
          </Button>
        </>
      }
    >
      {saved.restored && (
        <DraftNote
          onDiscard={() => {
            saved.discard();
            setErrors({});
          }}
        />
      )}
      <Field label="Type">
        <select className="input" name="ev-type" value={draft.type} onChange={(e) => set('type', e.target.value)}>
          {(Object.keys(evidenceTypeLabel) as EvidenceType[]).map((t) => (
            <option key={t} value={t}>
              {evidenceTypeLabel[t].tag}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Link" hint="Where the evidence lives, e.g. the ticket or dashboard." error={errors.link}>
        <input className="input" name="ev-link" type="url" inputMode="url" placeholder="https://" value={draft.link} onChange={(e) => set('link', e.target.value)} onBlur={() => blur('link')} />
      </Field>
      <Field label="Excerpt" hint="Quote the part that shows the problem." error={errors.excerpt}>
        <textarea className="input" name="ev-excerpt" value={draft.excerpt} onChange={(e) => set('excerpt', e.target.value)} onBlur={() => blur('excerpt')} />
      </Field>
      <Field label="Source" hint="What it is and when, e.g. “Ticket #48213 · 28 Nov 2026”." error={errors.source}>
        <input className="input" name="ev-source" type="text" value={draft.source} onChange={(e) => set('source', e.target.value)} onBlur={() => blur('source')} />
      </Field>
    </Dialog>
  );
}
