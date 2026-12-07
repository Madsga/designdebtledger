import { useId } from 'react';
import { Icon, type IconName } from './Icon';

export interface Option<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  /** "tool" sits in a toolbar, "button" looks like a secondary button. */
  look?: 'tool' | 'button';
  icon?: IconName;
  /** Highlight as an active filter. */
  active?: boolean;
  chevron?: boolean;
}

/**
 * A native <select> dressed as the design's "Label: Value ▾" control. The visible text
 * is the label; the select itself sits on top (transparent) so the browser handles
 * keyboard, screen readers and the option list.
 */
export function Select<T extends string>({ label, value, options, onChange, look = 'tool', icon, active, chevron = true }: SelectProps<T>) {
  const id = useId();
  const current = options.find((o) => o.value === value)?.label ?? value;
  const cls = look === 'tool' ? `tool select${active ? ' on' : ''}` : 'btn btn-s select';
  return (
    <span className={cls}>
      {icon && <Icon name={icon} size={15} />}
      <label htmlFor={id} className="select-label">
        {label}:
      </label>
      <span className="val" aria-hidden="true">
        {current}
      </span>
      {chevron && <Icon name="chevron" size={14} />}
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </span>
  );
}
