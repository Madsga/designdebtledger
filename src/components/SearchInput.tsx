import { forwardRef, type InputHTMLAttributes } from 'react';
import { Icon } from './Icon';

/** Search field with a visible label next to the magnifier (the label names the input). */
export const SearchInput = forwardRef<HTMLInputElement, { label: string; bare?: boolean } & InputHTMLAttributes<HTMLInputElement>>(
  function SearchInput({ label, bare, ...rest }, ref) {
    return (
      <label className="search" style={bare ? { border: 0, flex: '1 1 240px' } : undefined}>
        <Icon name="search" />
        <span className="search-lbl">{label}</span>
        <input ref={ref} type="search" {...rest} />
      </label>
    );
  },
);
