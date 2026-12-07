import type { InputHTMLAttributes } from 'react';

export function Checkbox({ label, ...rest }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  return (
    <label className="chk">
      <input type="checkbox" {...rest} /> {label}
    </label>
  );
}
