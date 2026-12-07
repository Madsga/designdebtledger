import { useId } from 'react';
import { ActivityFeed } from '../../components/ActivityFeed';
import { Avatar, AvatarStack } from '../../components/Avatar';
import { Button, ButtonLink } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { ProgressBar } from '../../components/ProgressBar';
import { PropRows } from '../../components/PropRows';
import { EffortTag } from '../../components/Tag';
import type { Activity } from '../../data/types';
import { euroK, plural } from '../../lib/format';
import { EFFORT_WEEKS, type RankedItem } from '../../lib/rank';
import { planTotals } from './totals';

interface Props {
  quarter: string;
  ranked: RankedItem[];
  pickedIds: Set<string>;
  capacity: number;
  activity: Activity[];
  saving: boolean;
  onSave: () => void;
}

/** The 6th grid cell: what is picked, whether it fits, and what it would do. */
export function PickedPanel({ quarter, ranked, pickedIds, capacity, activity, saving, onSave }: Props) {
  const headingId = useId();
  const picked = ranked.filter((i) => pickedIds.has(i.id));
  const t = planTotals(picked);
  const over = t.weeks > capacity;
  const next = ranked.find((i) => !pickedIds.has(i.id) && i.effort);
  const n = picked.length;

  let capacityNote: React.ReactNode;
  if (over) {
    capacityNote = (
      <p className="small warn-line">
        <Icon name="alert" size={14} />
        Over capacity by {plural(t.weeks - capacity, 'sprint-week')}. Untick an item or plan it for a later quarter.
      </p>
    );
  } else if (next?.effort) {
    const after = t.weeks + EFFORT_WEEKS[next.effort];
    capacityNote = (
      <p className="small muted">
        {after > capacity
          ? `Adding “${next.title}” would take you to ${after} of ${capacity} sprint-weeks.`
          : `“${next.title}” would still fit: ${after} of ${capacity} sprint-weeks.`}
      </p>
    );
  } else {
    capacityNote = (
      <p className="small muted">
        {plural(capacity - t.weeks, 'sprint-week')} {capacity - t.weeks === 1 ? 'is' : 'are'} still free. Rank more items to see what else could fit.
      </p>
    );
  }

  return (
    <Card as="aside" aria-labelledby={headingId} style={{ gap: 16 }}>
      <div className="row between">
        <div className="col g2">
          <h2 id={headingId}>Picked for {quarter}</h2>
          <p className="small muted">
            {n} of {plural(ranked.length, 'item')} · tick a card to add or remove it
          </p>
        </div>
        <AvatarStack ids={['ana', 'ingrid']} />
      </div>

      {n > 0 ? (
        <PropRows
          rows={picked.map((i) => ({
            key: i.id,
            dtClass: 'row g8',
            dt: (
              <>
                <Avatar id={i.ownerId} />
                <span>{i.shortTitle}</span>
              </>
            ),
            dd: i.effort && <EffortTag effort={i.effort} />,
          }))}
        />
      ) : (
        <p className="small muted">Nothing picked yet. Tick “Plan for” on a card to add it.</p>
      )}

      <div className="col g8">
        <div className="row between">
          <span className="muted">Team capacity</span>
          <span className="strong">
            {t.weeks} of {capacity} sprint-wks
          </span>
        </div>
        <ProgressBar value={t.weeks} max={capacity} label={`${t.weeks} of ${capacity} sprint-wks used${over ? ', over capacity' : ''}`} />
        {capacityNote}
      </div>

      <div className="col g4">
        <p className="ov">If these ship</p>
        <PropRows
          rows={[
            { dt: 'Tickets addressed', dd: `${t.tickets} / qtr` },
            { dt: 'User time saved', dd: `~${t.hours} h / mo` },
            { dt: 'Revenue recovered', dd: t.revenue > 0 ? `up to ${euroK(t.revenue)} / qtr` : '—' },
          ]}
        />
      </div>

      <Button
        variant="primary"
        wide
        aria-disabled={n === 0 || saving}
        onClick={() => n > 0 && !saving && onSave()}
      >
        {n === 0 ? `Add items to ${quarter.split(' ')[0]} plan` : `Add ${plural(n, 'item')} to ${quarter.split(' ')[0]} plan`}
      </Button>

      <div className="col g4" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
        <div className="row between">
          <p className="ov">Latest on these items</p>
          <ButtonLink to="/activity" variant="ghost" bare>
            See all
          </ButtonLink>
        </div>
        <ActivityFeed items={activity} />
      </div>
    </Card>
  );
}
