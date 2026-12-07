import { Link } from 'react-router-dom';
import { AvatarStack } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip } from '../../components/Chip';
import { Icon } from '../../components/Icon';
import { CommentCount, EvidenceCount } from '../../components/Meta';
import { CostBox } from '../../components/Metric';
import { Menu } from '../../components/Menu';
import { RankBadge } from '../../components/RankBadge';
import { AreaTag, ImpactTag, Tags } from '../../components/Tag';
import { Thumbs } from '../../components/Thumbs';
import { effortChip } from '../../lib/format';
import type { RankedItem } from '../../lib/rank';

interface Props {
  item: RankedItem;
  picked: boolean;
  quarterShort: string;
  onToggle: (picked: boolean) => void;
  onCopyLink: () => void;
}

/** One of the top-ranked items on the planning summary. Ticking it picks it for the quarter. */
export function RankedCard({ item, picked, quarterShort, onToggle, onCopyLink }: Props) {
  const titleId = `card-${item.id}`;
  return (
    <Card as="article" className="card-link" selected={picked} aria-labelledby={titleId}>
      <div className="row between g8">
        <Tags>
          <AreaTag area={item.area} />
          {item.impact && <ImpactTag impact={item.impact} />}
        </Tags>
        <Menu
          label={`Actions for ${item.shortTitle}`}
          items={[
            { label: 'Open item', to: `/items/${item.id}` },
            { label: 'Copy link to item', onSelect: onCopyLink },
          ]}
          trigger={(p) => (
            <Button variant="icon" aria-label={`Show actions for ${item.shortTitle}`} tip="Show actions" {...p}>
              <Icon name="more" size={18} />
            </Button>
          )}
        />
      </div>
      <div className="row g12 top">
        <RankBadge rank={item.rank} />
        <h3 className="f1" id={titleId}>
          <Link to={`/items/${item.id}`} className="title-link">
            {item.title}
          </Link>
        </h3>
      </div>
      <CostBox metrics={item.cost} />
      {item.unlocks && (
        <div className="col g4">
          <p className="ov">Fixing it unlocks</p>
          <p>{item.unlocks}</p>
        </div>
      )}
      <div className="row between wrap g8">
        <Thumbs kinds={item.thumbs} total={item.evidenceCount} />
        {item.effort && <Chip icon="clock">{effortChip(item.effort)}</Chip>}
      </div>
      <div className="foot">
        <AvatarStack ids={item.peopleIds.slice(0, 3)} />
        <CommentCount n={item.commentCount} />
        <EvidenceCount n={item.evidenceCount} />
        <span className="meta">Updated {item.updated}</span>
        <span className="f1" />
        <label className="chk">
          <input type="checkbox" checked={picked} onChange={(e) => onToggle(e.target.checked)} /> Plan for {quarterShort}
          <span className="sr">: {item.title}</span>
        </label>
      </div>
    </Card>
  );
}
