import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listFixes, toggleKudos, type PaidData } from '../api';
import { Avatar, AvatarStack } from '../components/Avatar';
import { Button, ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Count } from '../components/Count';
import { Dialog } from '../components/Dialog';
import { EmptyState } from '../components/EmptyState';
import { KpiRow, KpiTile } from '../components/KpiTile';
import { PageHeader } from '../components/PageHeader';
import { PropRows } from '../components/PropRows';
import { Select } from '../components/Select';
import { TabPanel, Tabs } from '../components/Tabs';
import { AreaTag, Tag, Tags } from '../components/Tag';
import { person } from '../data/people';
import type { Fix } from '../data/types';
import { useAsync } from '../hooks/useAsync';
import { useCopyLink } from '../hooks/useCopyLink';
import { useDevState } from '../hooks/useDevState';
import { Loading } from './Loading';
import { FixCard } from './paid/FixCard';

type TabId = 'timeline' | 'area' | 'results';
type Period = '12m' | '6m' | 'all';
const periods: Array<{ value: Period; label: string }> = [
  { value: '12m', label: 'Last 12 months' },
  { value: '6m', label: 'Last 6 months' },
  { value: 'all', label: 'All time' },
];
/** "Today" for the sample data. */
const NOW = '2026-12';

function monthsAgo(iso: string): number {
  const [y, m] = iso.split('-').map(Number);
  const [ny, nm] = NOW.split('-').map(Number);
  return (ny - y) * 12 + (nm - m);
}

export function PaidScreen() {
  const state = useDevState();
  const { data, showSkeleton, setData } = useAsync(() => listFixes(state), [state]);

  useEffect(() => {
    document.title = 'Paid down · Design Debt Ledger';
  }, []);

  if (!data) return <Loading title="Paid down" visible={showSkeleton} />;
  if (data.fixes.length === 0) return <PaidEmpty data={data} />;
  return <PaidDown data={data} setData={setData} />;
}

function PaidDown({ data, setData }: { data: PaidData; setData: (u: (p: PaidData | undefined) => PaidData | undefined) => void }) {
  const [tab, setTab] = useState<TabId>('timeline');
  const [period, setPeriod] = useState<Period>('12m');
  const [earlierNote, setEarlierNote] = useState(false);
  const { copied, copy } = useCopyLink();
  const t = data.totals;

  const fixes = data.fixes.filter((f) => period === 'all' || monthsAgo(f.fixedOn) < (period === '6m' ? 6 : 12));

  const kudos = async (id: string) => {
    // Optimistic: flip now, settle with the server's count.
    setData((d) => d && { ...d, fixes: d.fixes.map((f) => (f.id === id ? { ...f, kudosGiven: !f.kudosGiven, kudos: f.kudos + (f.kudosGiven ? -1 : 1) } : f)) });
    const res = await toggleKudos(id);
    setData((d) => d && { ...d, fixes: d.fixes.map((f) => (f.id === id ? { ...f, kudosGiven: res.given, kudos: res.kudos } : f)) });
  };

  const groupBy = (key: (f: Fix) => string) => {
    const map = new Map<string, typeof fixes>();
    for (const f of fixes) map.set(key(f), [...(map.get(key(f)) ?? []), f]);
    return [...map.entries()];
  };
  const groups = tab === 'area' ? groupBy((f) => f.area) : groupBy((f) => f.quarter);

  return (
    <>
      <PageHeader
        title="Paid down"
        lead="Design debt the team has fixed, with what changed and what it did for users."
        actions={
          <>
            <AvatarStack ids={['ingrid', 'jonah', 'mei', 'tomas']} />
            <Select look="button" label="Period" value={period} onChange={setPeriod} options={periods} />
            <Button icon={copied ? 'check' : 'share'} onClick={() => copy(`${window.location.origin}/paid?view=shared`)}>
              {copied ? 'Link copied' : 'Copy share link'}
            </Button>
            <Button icon="download" onClick={() => window.print()}>
              Export PDF
            </Button>
          </>
        }
        tabs={
          <Tabs<TabId>
            idPrefix="paid"
            label="Paid down views"
            selected={tab}
            onChange={setTab}
            tabs={[
              { id: 'timeline', label: 'Timeline' },
              { id: 'area', label: 'By area' },
              { id: 'results', label: 'Results' },
            ]}
          />
        }
      />
      <TabPanel idPrefix="paid" selected={tab}>
        <KpiRow>
          <KpiTile label="Items fixed" value={String(t.fixed)} note={`Out of ${t.loggedInPeriod} logged in the same period`} trend={{ text: t.fixedTrend, tint: 'green' }} />
          <KpiTile label="Support tickets removed" value={t.ticketsRemoved} note="Compared with the quarter before each fix" />
          <KpiTile label="User time given back" value={t.hoursBack} note={`Task timing before and after, all ${t.fixed} fixes`} />
          <KpiTile label="Effort spent" value={t.effortSpent} note={t.effortMix} />
        </KpiRow>

        {tab === 'results' ? (
          <Card>
            <h2>Results by fix</h2>
            <PropRows
              rows={fixes.map((f) => ({
                key: f.id,
                dt: (
                  <Link to={`/items/${f.itemId}`} className="title-link" style={{ color: 'var(--text)' }}>
                    {f.title}
                  </Link>
                ),
                dd: f.results.map((r) => `${r.label}: ${r.value}`).join(' · '),
              }))}
            />
          </Card>
        ) : (
          groups.map(([label, list]) => (
            <section key={label} className="col g12" aria-labelledby={`grp-${label.replace(/\W+/g, "-")}`}>
              <div className="row g8">
                <h2 id={`grp-${label.replace(/\W+/g, "-")}`}>{label}</h2>
                <Count n={list.length} label={list.length === 1 ? 'fix' : 'fixes'} />
              </div>
              {list.map((f) => (
                <FixCard key={f.id} fix={f} onKudos={() => kudos(f.id)} onCopyLink={() => copy(`${window.location.origin}/items/${f.itemId}`)} />
              ))}
            </section>
          ))
        )}
        {fixes.length === 0 && <p className="muted">No fixes shipped in this period.</p>}

        <div>
          {earlierNote ? (
            <p className="small muted" role="status">
              The {t.earlierNotInSample} earlier fixes aren’t included in this prototype’s sample data.
            </p>
          ) : (
            <Button onClick={() => setEarlierNote(true)}>Show {t.earlierNotInSample} earlier fixes</Button>
          )}
        </div>
      </TabPanel>
    </>
  );
}

function PaidEmpty({ data }: { data: PaidData }) {
  const [how, setHow] = useState(false);
  const n = data.comingUp.length;
  return (
    <>
      <PageHeader title="Paid down" lead="Design debt the team has fixed, with what changed and what it did for users." />
      <Card>
        <EmptyState
          icon="check"
          tone="green"
          title="Nothing fixed yet"
          actions={
            <>
              <ButtonLink to="/planning" variant="primary">
                See what’s planned
              </ButtonLink>
              <Button onClick={() => setHow(true)}>See how to record a fix</Button>
            </>
          }
        >
          When an item is marked Fixed, it shows up here with before and after screenshots and what changed. {n} items are planned for Q1 2027,
          so this is where they will land.
        </EmptyState>
      </Card>
      <div className="col g2">
        <h2>Coming up in Q1 2027</h2>
        <p className="small muted">These will move here when they ship</p>
      </div>
      <div className="grid3">
        {data.comingUp.map((i) => (
          <Card key={i.id} as="article" style={{ gap: 10 }} aria-labelledby={`up-${i.id}`}>
            <Tags>
              <AreaTag area={i.area} />
              <Tag tint="green">Planned Q1</Tag>
            </Tags>
            <h3 id={`up-${i.id}`}>
              <Link to={`/items/${i.id}`} className="title-link">
                {i.title}
              </Link>
            </h3>
            <div className="foot">
              <Avatar id={i.ownerId} decorative />
              <span className="small muted">{person(i.ownerId).name}</span>
              <span className="f1" />
              {i.effort && <Chip icon="clock">Effort {i.effort}</Chip>}
            </div>
          </Card>
        ))}
      </div>
      {how && (
        <Dialog
          title="How to record a fix"
          onClose={() => setHow(false)}
          footer={
            <Button variant="primary" onClick={() => setHow(false)}>
              Got it
            </Button>
          }
        >
          <ol className="col g8" style={{ paddingLeft: 20, margin: 0 }}>
            <li>Open the item and set its status to Fixed.</li>
            <li>Add an “after” screenshot next to the original one.</li>
            <li>Note what changed and the release it shipped in.</li>
            <li>After a few weeks, add the result: tickets, drop-off or time saved.</li>
          </ol>
        </Dialog>
      )}
    </>
  );
}
