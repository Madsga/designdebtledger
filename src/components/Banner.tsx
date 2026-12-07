import type { ReactNode } from 'react';
import { Icon } from './Icon';

type Tone = 'info' | 'warn' | 'err';
const toneIcon = { info: 'info', warn: 'alert', err: 'alert' } as const;
const toneColor = { info: 'var(--ink)', warn: 'var(--amber-fg)', err: 'var(--coral-fg)' };

/** Info and warning banners are polite status messages; errors are alerts. */
export function Banner({ tone, title, children, action }: { tone: Tone; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={`banner b-${tone}`} role={tone === 'err' ? 'alert' : 'status'}>
      <span style={{ color: toneColor[tone] }}>
        <Icon name={toneIcon[tone]} size={20} />
      </span>
      <div className="col g2">
        <p className="bt">{title}</p>
        <p>{children}</p>
      </div>
      {action}
    </div>
  );
}
