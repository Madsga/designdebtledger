import type { HTMLAttributes, ReactNode } from 'react';

type CardTag = 'section' | 'article' | 'aside' | 'div';
interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: CardTag;
  selected?: boolean;
  dashed?: boolean;
  children: ReactNode;
}

/** White surface with the V05 radius and shadow. `selected` adds the 2px accent border. */
export function Card({ as: Tag = 'section', selected, dashed, className, children, ...rest }: CardProps) {
  const cls = ['card', selected && 'on', dashed && 'dash', className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} {...rest}>
      {children}
    </Tag>
  );
}
