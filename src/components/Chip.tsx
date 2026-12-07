import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export function Chip({ icon, accent = false, children }: { icon?: IconName; accent?: boolean; children: ReactNode }) {
  return (
    <span className={`chip${accent ? ' chip-accent' : ''}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}
