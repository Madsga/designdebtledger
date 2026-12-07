import { useState } from 'react';
import type { EvidenceData } from '../../api';
import { Avatar } from '../../components/Avatar';
import { Banner } from '../../components/Banner';
import { Button, ButtonAnchor } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Icon, type IconName } from '../../components/Icon';
import { SkeletonEvidence } from '../../components/Skeleton';
import { Tag } from '../../components/Tag';
import { evidenceTypeLabel } from '../../data/evidence';
import type { EvidenceType, Tint } from '../../data/types';
import { useCopyLink } from '../../hooks/useCopyLink';
import { plural } from '../../lib/format';

const look: Record<EvidenceType, { tint: Tint; icon: IconName }> = {
  ticket: { tint: 'blue', icon: 'ticket' },
  analytics: { tint: 'green', icon: 'chart' },
  quote: { tint: 'violet', icon: 'quote' },
};
type Filter = 'all' | EvidenceType;

interface Props {
  data: EvidenceData | undefined;
  error: boolean;
  showSkeleton: boolean;
  loading: boolean;
  tip?: string;
  /** Count known from the item, used in the error message. */
  knownCount: number;
  onRetry: () => void;
  onAdd: (focusLink?: boolean) => void;
}

/** Linked evidence: list with type filters, empty state, or a contained error with retry. */
export function EvidenceSection({ data, error, showSkeleton, loading, tip, knownCount, onRetry, onAdd }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [showAll, setShowAll] = useState(false);
  const { copy: copyDetails } = useCopyLink('Error details copied');

  if (error) {
    return (
      <Card aria-labelledby="ev-h">
        <div className="row between">
          <div className="col g2">
            <h2 id="ev-h">Linked evidence</h2>
            <p className="small muted">Couldn’t load the list</p>
          </div>
          <Button variant="ghost" icon="plus" onClick={() => onAdd()}>
            Add evidence
          </Button>
        </div>
        <Banner
          tone="err"
          title="Evidence didn’t load"
          action={
            <div className="row g8 wrap">
              <Button onClick={onRetry} aria-disabled={loading}>
                {loading ? 'Trying…' : 'Try again'}
              </Button>
              <Button variant="ghost" icon="link" onClick={() => copyDetails(`Evidence list failed to load · ${new Date().toISOString()} · ${location.pathname}`)}>
                Copy error details
              </Button>
            </div>
          }
        >
          Your {plural(knownCount, 'linked item')} {knownCount === 1 ? 'is' : 'are'} safe. The connection timed out while fetching them. Try again, or open the item later.
        </Banner>
        <SkeletonEvidence widths={[['80%', '40%'], ['64%', '32%'], ['72%', '36%']]} />
      </Card>
    );
  }

  if (!data) {
    return (
      <Card aria-labelledby="ev-h" aria-busy="true">
        <h2 id="ev-h">Linked evidence</h2>
        <p className="small muted" role="status">{showSkeleton ? 'Loading evidence…' : ''}</p>
        {showSkeleton && <SkeletonEvidence widths={[['80%', '40%'], ['64%', '32%'], ['72%', '36%']]} />}
      </Card>
    );
  }

  if (data.total === 0) {
    return (
      <Card aria-labelledby="ev-h">
        <h2 id="ev-h">Linked evidence</h2>
        <EmptyState
          icon="clip"
          title="Add evidence to make the case"
          headingLevel={3}
          compact
          actions={
            <>
              <Button variant="primary" icon="plus" onClick={() => onAdd()}>
                Add evidence
              </Button>
              <Button icon="link" onClick={() => onAdd(true)}>
                Paste a link
              </Button>
            </>
          }
          footer={tip && <p className="small muted">{tip}</p>}
        >
          Evidence turns an opinion into a planning item. Link a support ticket, an analytics chart or a user quote so the product team can see
          what this costs.
        </EmptyState>
      </Card>
    );
  }

  const b = data.breakdown;
  const types = (Object.keys(evidenceTypeLabel) as EvidenceType[]).filter((t) => b[t] > 0);
  const summary = types.map((t) => `${b[t]} ${evidenceTypeLabel[t].plural}`).join(', ');
  const rows = data.rows.filter((r) => filter === 'all' || r.type === filter);
  const filteredTotal = filter === 'all' ? data.total : b[filter];
  const notInSample = filteredTotal - rows.length;

  return (
    <Card aria-labelledby="ev-h">
      <div className="row between wrap g8">
        <div className="col g2">
          <h2 id="ev-h">Linked evidence</h2>
          <p className="small muted">
            {plural(data.total, 'item')} · {summary}
          </p>
        </div>
        <div className="row g4" role="group" aria-label="Filter evidence">
          <FilterPill on={filter === 'all'} onClick={() => setFilter('all')}>
            All {data.total}
          </FilterPill>
          {(Object.keys(evidenceTypeLabel) as EvidenceType[]).map((t) => (
            <FilterPill key={t} on={filter === t} onClick={() => setFilter(t)}>
              {evidenceTypeLabel[t].filter} {b[t]}
            </FilterPill>
          ))}
        </div>
      </div>
      <ul className="col">
        {rows.map((e) => (
          <li className="ev fade-in" key={e.id}>
            <span className={`ico c-${look[e.type].tint}`} aria-hidden="true">
              <Icon name={look[e.type].icon} size={18} />
            </span>
            <div className="col g4 f1">
              <div className="row g8 wrap">
                <Tag tint={look[e.type].tint}>{evidenceTypeLabel[e.type].tag}</Tag>
                <span className="small muted">{e.source}</span>
              </div>
              <p>{e.excerpt}</p>
            </div>
            <div className="col g4" style={{ alignItems: 'flex-end' }}>
              <Avatar id={e.addedById} />
              <ButtonAnchor variant="ghost" bare href={e.link} target="_blank" rel="noreferrer" aria-label={`Open ${evidenceTypeLabel[e.type].tag.toLowerCase()}: ${e.source}`}>
                Open
              </ButtonAnchor>
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="muted">None of the evidence in this sample is of this type.</p>}
      {notInSample > 0 &&
        (showAll ? (
          <p className="small muted" role="status">
            The other {notInSample} aren’t included in this prototype’s sample data.
          </p>
        ) : (
          <div>
            <Button onClick={() => setShowAll(true)}>Show all {filteredTotal}</Button>
          </div>
        ))}
    </Card>
  );
}

function FilterPill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={`tool${on ? ' on' : ''}`} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}
