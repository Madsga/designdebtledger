import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { ButtonLink } from '../../components/Button';
import { Card } from '../../components/Card';
import { EvidenceCount } from '../../components/Meta';
import { PropRows } from '../../components/PropRows';
import type { RankedItem } from '../../lib/rank';

/** Dashed card listing logged items that still need an impact and effort. */
export function WaitingCard({ items }: { items: RankedItem[] }) {
  return (
    <Card dashed aria-labelledby="wait">
      <div className="col g2">
        <h2 id="wait">Waiting to be ranked · {items.length}</h2>
        <p className="small muted">Set a user impact and effort to bring these into the summary.</p>
      </div>
      <PropRows
        rows={items.map((i) => ({
          key: i.id,
          dtClass: 'row g8',
          dt: (
            <>
              <Avatar id={i.ownerId} />
              <Link to={`/items/${i.id}`} className="title-link" style={{ fontWeight: 400 }}>
                {i.title}
              </Link>
            </>
          ),
          ddClass: 'meta',
          dd: <EvidenceCount n={i.evidenceCount} />,
        }))}
      />
      <ButtonLink to="/list" variant="secondary">
        Rank these items
      </ButtonLink>
    </Card>
  );
}
