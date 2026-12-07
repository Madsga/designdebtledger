import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface EmptyProps {
  icon: IconName;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  tone?: 'green';
  compact?: boolean;
  role?: 'status';
  headingLevel?: 2 | 3;
}

export function EmptyState({ icon, title, children, actions, footer, tone, compact, role, headingLevel = 2 }: EmptyProps) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const tileStyle = { width: 56, height: 56, borderRadius: 16, ...(tone === 'green' ? { background: 'var(--green-bg)', color: 'var(--green-fg)' } : {}) };
  return (
    <div className="empty" role={role} style={compact ? { padding: '24px 16px' } : undefined}>
      <span className="rank" style={tileStyle} aria-hidden="true">
        <Icon name={icon} size={26} strokeWidth={2} />
      </span>
      <H style={headingLevel === 3 ? { fontSize: 18, lineHeight: '22px' } : undefined}>{title}</H>
      <p>{children}</p>
      {actions && <div className="acts">{actions}</div>}
      {footer}
    </div>
  );
}
