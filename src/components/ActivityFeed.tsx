import type { Activity } from '../data/types';
import { Avatar } from './Avatar';

export function ActivityFeed({ items }: { items: Activity[] }) {
  return (
    <ul className="feed">
      {items.map((a) => (
        <li key={a.id}>
          <Avatar id={a.personId} />
          <div className="col g2">
            <p className="t">{a.parts.map((p, i) => (typeof p === 'string' ? p : <b key={i}>{p.b}</b>))}</p>
            <p className="when">{a.when}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
