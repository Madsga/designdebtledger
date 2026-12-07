import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { ProgressBar } from '../../components/ProgressBar';
import { PropRows } from '../../components/PropRows';
import { AreaTag, ImpactTag, Tag } from '../../components/Tag';
import { person } from '../../data/people';
import { effortLong, statusWord } from '../../lib/format';
import type { RankedItem } from '../../lib/rank';

/** Details list and People. Missing impact or effort become "Set" buttons. */
export function DetailsCard({ item, onSet, onAddPeople }: { item: RankedItem; onSet: (f: 'impact' | 'effort') => void; onAddPeople: () => void }) {
  const status = item.rank !== null && item.status === 'ranked' ? `Ranked #${item.rank}` : statusWord[item.status];
  const rows = [
    { dt: 'Product area', dd: <AreaTag area={item.area} /> },
    {
      dt: 'User impact',
      dd: item.impact ? <ImpactTag impact={item.impact} /> : <Button variant="ghost" bare onClick={() => onSet('impact')}>Set impact</Button>,
    },
    {
      dt: 'Effort',
      dd: item.effort ? effortLong(item.effort) : <Button variant="ghost" bare onClick={() => onSet('effort')}>Set effort</Button>,
    },
    { dt: 'Status', dd: status },
    {
      dt: 'Owner',
      dd: (
        <span className="row g6">
          <Avatar id={item.ownerId} />
          {person(item.ownerId).name}
        </span>
      ),
    },
    ...(item.logged ? [{ dt: 'Logged', dd: item.logged }] : []),
    ...(item.lastUpdated ? [{ dt: 'Last updated', dd: item.lastUpdated }] : []),
  ];
  return (
    <Card aria-labelledby="det">
      <h2 id="det">Details</h2>
      <PropRows rows={rows} />
      <div className="col g8">
        <p className="ov">People</p>
        <ul className="row g8 wrap">
          {item.peopleIds.length > 1
            ? item.peopleIds.map((id) => (
                <li key={id} className="row g6">
                  <Avatar id={id} />
                  <span className="small" aria-hidden="true">{person(id).name.split(' ')[0]}</span>
                </li>
              ))
            : item.peopleIds.map((id) => (
                <li key={id}>
                  <Avatar id={id} />
                </li>
              ))}
          {item.peopleIds.length === 1 && (
            <li>
              <Button variant="ghost" bare icon="plus" onClick={onAddPeople}>
                Add people
              </Button>
            </li>
          )}
        </ul>
      </div>
    </Card>
  );
}

/** Checklist for a new item, showing what is still needed before it can be ranked. */
export function ReadyToRank({ item }: { item: RankedItem }) {
  const steps = [
    { label: 'Problem described', done: !!item.problem },
    { label: 'Screenshot added', done: (item.screenshots?.length ?? 0) > 0 },
    { label: 'Add evidence', done: item.evidenceCount > 0 },
    { label: 'Set user impact', done: !!item.impact },
    { label: 'Set effort', done: !!item.effort },
  ];
  const done = steps.filter((s) => s.done).length;
  return (
    <Card aria-labelledby="rdy">
      <h2 id="rdy">Ready to rank</h2>
      <ul className="col g8">
        {steps.map((s) =>
          s.done ? (
            <li key={s.label} className="row g8 muted">
              <span className="check-done"><Icon name="check" /></span>
              {s.label}
              <span className="sr">(done)</span>
            </li>
          ) : (
            <li key={s.label} className="row g8">
              <Tag tint="slate">To do</Tag>
              {s.label}
            </li>
          ),
        )}
      </ul>
      <ProgressBar value={done} max={steps.length} label={`${done} of ${steps.length} steps done`} />
    </Card>
  );
}
