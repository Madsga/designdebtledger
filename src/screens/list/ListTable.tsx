import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PersonLabel } from '../../components/Avatar';
import { CommentCount, EvidenceCount } from '../../components/Meta';
import { RankBadge } from '../../components/RankBadge';
import { SkeletonRow } from '../../components/Skeleton';
import { AreaTag, EffortTag, ImpactTag, StatusTag, Tags } from '../../components/Tag';
import type { RankedItem } from '../../lib/rank';
import type { Dir, SortKey } from './filters';

interface Props {
  rows: RankedItem[];
  sort: SortKey;
  dir: Dir;
  onSort: (k: SortKey) => void;
  caption: string;
  loading?: boolean;
  showSkeleton?: boolean;
  /** Shown below the header instead of rows (no results). */
  empty?: ReactNode;
}

const columns: Array<{ label: string; sort?: SortKey }> = [
  { label: 'Rank', sort: 'rank' },
  { label: 'Item' },
  { label: 'User impact', sort: 'impact' },
  { label: 'Effort', sort: 'effort' },
  { label: 'Cost today', sort: 'cost' },
  { label: 'Status' },
  { label: 'Owner' },
  { label: 'Activity' },
  { label: 'Updated', sort: 'updated' },
];

/** The ranked table. Sortable headers use aria-sort; each row opens its item through the title link. */
export function ListTable({ rows, sort, dir, onSort, caption, loading, showSkeleton, empty }: Props) {
  return (
    <div className="tbox" aria-busy={loading || undefined}>
      <table className="tbl">
        <caption className="sr">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const active = c.sort === sort;
              return (
                <th key={c.label} scope="col" aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : c.sort ? 'none' : undefined}>
                  {c.sort ? (
                    <button className="sort" type="button" onClick={() => onSort(c.sort!)}>
                      {c.label}
                      {active && <span aria-hidden="true">{dir === 'asc' ? ' ↓' : ' ↑'}</span>}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        {!empty && (
          <tbody>
            {loading
              ? showSkeleton && Array.from({ length: 9 }, (_, i) => <SkeletonRow key={i} />)
              : rows.map((i) => <Row key={i.id} item={i} />)}
          </tbody>
        )}
      </table>
      {empty}
    </div>
  );
}

function Row({ item: i }: { item: RankedItem }) {
  const notSet = <span className="small muted">Not set</span>;
  return (
    <tr>
      <td>
        <RankBadge rank={i.rank} small />
      </td>
      <td>
        <div className="col g4">
          <Link className="il" to={`/items/${i.id}`}>
            {i.title}
          </Link>
          <Tags>
            <AreaTag area={i.area} />
          </Tags>
        </div>
      </td>
      <td>{i.impact ? <ImpactTag impact={i.impact} short /> : notSet}</td>
      <td>{i.effort ? <EffortTag effort={i.effort} /> : notSet}</td>
      <td>
        <div className="col g2">
          <span className="semi">{i.costToday.value}</span>
          <span className="small muted">{i.costToday.note}</span>
        </div>
      </td>
      <td>
        <StatusTag item={i} />
      </td>
      <td>
        <PersonLabel id={i.ownerId} />
      </td>
      <td>
        <span className="row g12">
          <CommentCount n={i.commentCount} />
          <EvidenceCount n={i.evidenceCount} />
        </span>
      </td>
      <td className="small muted">{i.updated}</td>
    </tr>
  );
}
