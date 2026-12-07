import { Link } from 'react-router-dom';
import type { Effort, Impact } from '../data/types';
import type { RankedItem } from '../lib/rank';
import { impactWord } from '../lib/format';

const impacts: Impact[] = ['high', 'medium', 'low'];
const efforts: Effort[] = ['S', 'M', 'L'];

/**
 * 3×3 impact/effort matrix with numbered markers. The grid is presentational for sighted
 * users; a text summary and a list of every marker (as links) carry the same information.
 */
export function ImpactMatrix({ items }: { items: RankedItem[] }) {
  const ranked = items.filter((i) => i.rank !== null && i.impact && i.effort);
  const picked = ranked.filter((i) => i.pickedFor).map((i) => i.rank!);
  const summary = `Matrix of ${ranked.length} ranked items by user impact and effort.${
    picked.length ? ` ${listWords(picked)} ${picked.length === 1 ? 'is' : 'are'} picked for Q1.` : ''
  }`;
  return (
    <>
      <p className="sr">{summary}</p>
      <div className="mx">
        {impacts.map((imp) => (
          <Row key={imp} impact={imp} items={ranked} />
        ))}
        <span aria-hidden="true" />
        {efforts.map((e) => (
          <span key={e} className="ax" style={{ justifyContent: 'center' }} aria-hidden="true">
            Effort {e}
          </span>
        ))}
      </div>
    </>
  );
}

function Row({ impact, items }: { impact: Impact; items: RankedItem[] }) {
  return (
    <>
      <span className="ax" aria-hidden="true">
        {impactWord[impact]} impact
      </span>
      {efforts.map((e) => {
        const cell = items.filter((i) => i.impact === impact && i.effort === e);
        const best = impact === 'high' && e === 'S';
        return (
          <div key={e} className={`c${best ? ' best' : ''}`} role="group" aria-label={`${impactWord[impact]} impact, effort ${e}: ${cell.length ? cell.length + ' item' + (cell.length > 1 ? 's' : '') : 'no items'}`}>
            {cell.map((i) => (
              <Link
                key={i.id}
                to={`/items/${i.id}`}
                className={`dot${i.pickedFor ? ' p' : ''}`}
                aria-label={`Rank ${i.rank}: ${i.title}${i.pickedFor ? ', picked for Q1' : ''}`}
                title={i.title}
              >
                {i.rank}
              </Link>
            ))}
          </div>
        );
      })}
    </>
  );
}

function listWords(ns: number[]): string {
  const s = ns.map(String);
  if (s.length === 1) return `Item ${s[0]}`;
  return `Items ${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}`;
}
