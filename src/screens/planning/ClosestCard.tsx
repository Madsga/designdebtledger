import { Link } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { ButtonLink } from '../../components/Button';
import { Card } from '../../components/Card';
import { CommentCount, EvidenceCount } from '../../components/Meta';
import { AreaTag, Tag, Tags } from '../../components/Tag';
import type { RankedItem } from '../../lib/rank';

/** Small card for a logged item that is close to being rankable. */
export function ClosestCard({ item }: { item: RankedItem }) {
  return (
    <Card as="article" style={{ gap: 10 }} aria-labelledby={`close-${item.id}`}>
      <Tags>
        <AreaTag area={item.area} />
        <Tag tint="slate">Needs impact + effort</Tag>
      </Tags>
      <h3 id={`close-${item.id}`}>
        <Link to={`/items/${item.id}`} className="title-link">
          {item.title}
        </Link>
      </h3>
      <div className="foot">
        <Avatar id={item.ownerId} />
        <EvidenceCount n={item.evidenceCount} />
        <CommentCount n={item.commentCount} />
        <span className="f1" />
        <ButtonLink to={`/items/${item.id}`} variant="ghost" bare aria-label={`Rank ${item.title}`}>
          Rank
        </ButtonLink>
      </div>
    </Card>
  );
}
