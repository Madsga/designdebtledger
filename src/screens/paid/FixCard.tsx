import { AvatarStack } from '../../components/Avatar';
import { Button, ButtonLink } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { CommentCount } from '../../components/Meta';
import { Metric } from '../../components/Metric';
import { Menu } from '../../components/Menu';
import { Screenshot } from '../../components/Screenshot';
import { AreaTag, Tag, Tags } from '../../components/Tag';
import type { Fix } from '../../data/types';
import { person } from '../../data/people';

interface Props {
  fix: Fix & { kudosGiven: boolean };
  onKudos: () => void;
  onCopyLink: () => void;
}

/** One shipped fix: before and after, what changed, and what it did. */
export function FixCard({ fix, onKudos, onCopyLink }: Props) {
  const names = fix.shippedByIds.map((id) => person(id).name);
  const shippedBy = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  const titleId = `fix-${fix.id}`;
  return (
    <Card as="article" style={{ padding: 22, gap: 16 }} aria-labelledby={titleId}>
      <div className="row between wrap g12">
        <div className="col g8 f1">
          <Tags>
            <AreaTag area={fix.area} />
            <Tag tint="green">
              <Icon name="check" size={12} strokeWidth={2.2} />
              Fixed · {fix.fixedMonth}
            </Tag>
            <Tag tint="slate">{fix.release}</Tag>
          </Tags>
          <h3 id={titleId} style={{ fontSize: 18, lineHeight: '22px' }}>
            {fix.title}
          </h3>
        </div>
        <Menu
          label={`Actions for ${fix.title}`}
          items={[
            { label: 'View item', to: `/items/${fix.itemId}` },
            { label: 'Copy link to item', onSelect: onCopyLink },
          ]}
          trigger={(p) => (
            <Button variant="icon" aria-label={`Show actions for ${fix.title}`} tip="Show actions" {...p}>
              <Icon name="more" size={18} />
            </Button>
          )}
        />
      </div>
      <div className="row g20 top wrap">
        <div className="row g16 top" style={{ flex: '2 1 560px', minWidth: 0 }}>
          <Screenshot caption={fix.before} outlineTop={150} />
          <Screenshot caption={fix.after} outlineTop={58} outline="fix" />
        </div>
        <div className="col g12" style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div className="col g4">
            <p className="ov">What changed</p>
            <p>{fix.whatChanged}</p>
          </div>
          <div className="col g4">
            <p className="ov">Result</p>
            <div className="grid2 keep2" style={{ gap: 12 }}>
              {fix.results.map((m) => (
                <Metric key={m.label} m={m} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="foot">
        <AvatarStack ids={fix.shippedByIds} />
        <span className="small muted">Shipped by {shippedBy}</span>
        <span className="f1" />
        <Button variant="ghost" compact className="kudos" aria-pressed={fix.kudosGiven} onClick={onKudos}>
          <Icon name="heart" filled={fix.kudosGiven} />
          Kudos {fix.kudos}
        </Button>
        <CommentCount n={fix.commentCount} />
        <ButtonLink to={`/items/${fix.itemId}`} variant="ghost" compact aria-label={`View item: ${fix.title}`}>
          View item
        </ButtonLink>
      </div>
    </Card>
  );
}
