import { cloneElement, useId, type ReactElement } from 'react';
import { Icon } from './Icon';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: ReactElement;
}

/** Visible label, optional hint, inline error. Wires ids and aria-invalid onto the control. */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy = [hint && hintId, error && errId].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <span id={hintId} className="hint">
          {hint}
        </span>
      )}
      {cloneElement(children, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && (
        <span id={errId} className="err">
          <Icon name="alert" size={14} />
          {error}
        </span>
      )}
    </div>
  );
}
