import { useEffect, useMemo, useState } from 'react';
import { getPlanning, savePlan, type PlanningData } from '../api';
import { ActivityFeed } from '../components/ActivityFeed';
import { AvatarStack } from '../components/Avatar';
import { Banner } from '../components/Banner';
import { Button, ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Dialog } from '../components/Dialog';
import { EmptyState } from '../components/EmptyState';
import { KpiRow, KpiTile } from '../components/KpiTile';
import { PageHeader } from '../components/PageHeader';
import { Select } from '../components/Select';
import { TabPanel, Tabs } from '../components/Tabs';
import { useAnnounce, useToast } from '../components/Toast';
import { comments } from '../data/evidence';
import { CURRENT_USER_ID } from '../data/people';
import type { Comment } from '../data/types';
import { CAPACITY_WEEKS, sidebarAreas } from '../data/items';
import { useAsync } from '../hooks/useAsync';
import { useCopyLink } from '../hooks/useCopyLink';
import { useDevState } from '../hooks/useDevState';
import { effortMix, euroK, plural } from '../lib/format';
import { weeksFor } from '../lib/rank';
import { ClosestCard } from './planning/ClosestCard';
import { PickedPanel } from './planning/PickedPanel';
import { RankedCard } from './planning/RankedCard';
import { planTotals } from './planning/totals';
import { WaitingCard } from './planning/WaitingCard';
import { Discussion } from '../components/Discussion';
import { Loading } from './Loading';

const QUARTERS = ['Q1 2027', 'Q2 2027'] as const;
type Quarter = (typeof QUARTERS)[number];
const MEETING: Record<Quarter, string> = {
  'Q1 2027': 'Q1 2027 planning · Mon 12 Jan, 10:00 · in 5 days',
  'Q2 2027': 'Q2 2027 planning · not scheduled yet',
};
type TabId = 'summary' | 'discussion' | 'history';

export function PlanningScreen() {
  const state = useDevState();
  const { data, showSkeleton } = useAsync(() => getPlanning(state), [state]);

  useEffect(() => {
    document.title = 'Planning summary · Design Debt Ledger';
  }, []);

  if (!data) return <Loading title="Planning summary" visible={showSkeleton} />;
  return <Planning key={state} data={data} />;
}

function Planning({ data }: { data: PlanningData }) {
  const toast = useToast();
  const announce = useAnnounce();
  const { copied, copy } = useCopyLink();
  const [tab, setTab] = useState<TabId>('summary');
  const [quarter, setQuarter] = useState<Quarter>('Q1 2027');
  const [area, setArea] = useState('All');
  const [howOpen, setHowOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [thread, setThread] = useState<Comment[]>(() => comments.filter((c) => c.itemId === 'DD-031'));
  const [picks, setPicks] = useState<Record<Quarter, Set<string>>>(() => ({
    'Q1 2027': new Set(data.ranked.filter((i) => i.pickedFor === 'Q1 2027').map((i) => i.id)),
    'Q2 2027': new Set(),
  }));

  const pickedIds = picks[quarter];
  const qShort = quarter.split(' ')[0];
  const visible = useMemo(() => (area === 'All' ? data.ranked : data.ranked.filter((i) => i.area.includes(area))), [area, data.ranked]);
  const empty = data.state === 'empty';
  const few = data.state === 'few';

  const toggle = (id: string, on: boolean) => {
    const next = new Set(pickedIds);
    if (on) next.add(id);
    else next.delete(id);
    setPicks((p) => ({ ...p, [quarter]: next }));
    const item = data.ranked.find((i) => i.id === id)!;
    const weeks = weeksFor(data.ranked.filter((i) => next.has(i.id)));
    announce(
      `${item.shortTitle} ${on ? 'added to' : 'removed from'} ${quarter}. ${plural(next.size, 'item')} picked, ${weeks} of ${CAPACITY_WEEKS} sprint-weeks${weeks > CAPACITY_WEEKS ? ', over capacity' : ''}.`,
    );
  };

  const save = async () => {
    setSaving(true);
    await savePlan([...pickedIds], quarter);
    setSaving(false);
    toast(`${plural(pickedIds.size, 'item')} added to the ${quarter} plan`);
  };

  const shareUrl = `${window.location.origin}/planning?view=shared&quarter=${encodeURIComponent(quarter)}`;

  const meetingBar = (
    <div className="toolbar" role="region" aria-label="Planning meeting">
      <Chip icon="calendar" accent>
        {MEETING[quarter]}
      </Chip>
      <span className="sep" aria-hidden="true" />
      <Select label="Quarter" value={quarter} onChange={setQuarter} options={QUARTERS.map((q) => ({ value: q, label: q }))} />
      <Select
        label="Product area"
        icon="filter"
        chevron={false}
        value={area}
        active={area !== 'All'}
        onChange={setArea}
        options={[{ value: 'All', label: 'All' }, ...sidebarAreas.map((a) => ({ value: a.name, label: a.name }))]}
      />
      <span className="f1" />
      <AvatarStack ids={['ingrid', 'ana', 'priya', 'tomas']} extra={3} />
      <span className="small muted">7 attending</span>
    </div>
  );

  if (empty) {
    return (
      <>
        <PageHeader
          title="Planning summary"
          lead="Your top five design fixes for next quarter will appear here once items have a user impact and an effort."
          actions={
            <Select look="button" label="Quarter" value={quarter} onChange={setQuarter} options={QUARTERS.map((q) => ({ value: q, label: q }))} />
          }
        />
        {meetingBar}
        <KpiRow>
          {['Support tickets', 'User time lost', 'Revenue at risk', 'Effort'].map((l) => (
            <KpiTile key={l} label={l} value="—" note="Adds up once items are ranked" />
          ))}
        </KpiRow>
        <Card>
          <EmptyState
            icon="chart"
            title="Nothing ranked yet"
            actions={
              <>
                <ButtonLink to="/list" variant="primary">
                  Rank logged items
                </ButtonLink>
                <Button onClick={() => setHowOpen(true)}>See how ranking works</Button>
              </>
            }
          >
            You have {data.loggedCount} logged items, but none has a user impact and effort yet. Rank them and your top 5 will show up
            here with what each one costs, ready for the planning meeting.
          </EmptyState>
        </Card>
        <div className="split">
          <section className="main" aria-labelledby="closest">
            <div className="col g2">
              <h2 id="closest">Closest to ready</h2>
              <p className="small muted">Logged items with the most evidence</p>
            </div>
            <div className="grid3">
              {data.closestToReady.map((i) => (
                <ClosestCard key={i.id} item={i} />
              ))}
            </div>
          </section>
          <div className="aside">
            <Card as="aside" aria-labelledby="act">
              <h2 id="act">Recent activity</h2>
              <ActivityFeed items={data.activity} />
            </Card>
          </div>
        </div>
        {howOpen && <HowRankingWorks onClose={() => setHowOpen(false)} />}
      </>
    );
  }

  const top = visible;
  const totals = planTotals(top);
  const ticketShare = Math.round((totals.tickets / data.allTicketsPerQtr) * 100);
  const n = top.length;

  return (
    <>
      <PageHeader
        title="Planning summary"
        actions={
          <>
            <Button icon={copied ? 'check' : 'share'} onClick={() => copy(shareUrl)}>
              {copied ? 'Link copied' : 'Copy share link'}
            </Button>
            <Button icon="download" onClick={() => window.print()}>
              Export PDF
            </Button>
          </>
        }
        tabs={
          <Tabs<TabId>
            idPrefix="plan"
            label="Planning summary views"
            selected={tab}
            onChange={setTab}
            tabs={[
              { id: 'summary', label: 'Summary' },
              { id: 'discussion', label: 'Discussion', count: 3, tone: 'hot' },
              { id: 'history', label: 'History' },
            ]}
          />
        }
      />
      <TabPanel idPrefix="plan" selected={tab}>
        {tab === 'summary' && (
          <>
            {meetingBar}
            <KpiRow>
              <KpiTile
                label="Support tickets"
                value={`${totals.tickets} / qtr`}
                note={n === 5 ? `Linked to the top 5 · ${ticketShare}% of all tickets` : `Linked to the ${plural(n, 'ranked item')} · ${ticketShare}% of all`}
                trend={data.ticketTrend && area === 'All' ? { text: data.ticketTrend, tint: 'coral' } : null}
              />
              <KpiTile label="User time lost" value={`~${totals.hours} h / mo`} note="Task timing plus ticket handling" />
              <KpiTile
                label="Revenue at risk"
                value={totals.revenue ? `${euroK(totals.revenue)} / qtr` : '€0 / qtr'}
                note={totals.revenue ? 'Unpaid invoices after failed payments' : 'No revenue linked to these items'}
              />
              <KpiTile
                label={n === 2 ? 'Effort for both' : `Effort for all ${n}`}
                value={`~${totals.weeks} sprint-wks`}
                note={effortMix(top.map((i) => i.effort!))}
              />
            </KpiRow>

            {few && (
              <Banner
                tone="warn"
                title={`Only ${n} items are ranked so far`}
                action={
                  <ButtonLink to="/list" variant="secondary">
                    Rank logged items
                  </ButtonLink>
                }
              >
                A planning case is stronger with at least 3 options. {data.waiting.length} logged items still need a user impact and effort.
              </Banner>
            )}

            <div className="row between wrap g8">
              <div className="col g2">
                <h2>
                  {area === 'All' ? `Top ${n} of ${data.rankedCount} ranked items` : `${n} of the top ${data.ranked.length} in ${area}`}
                </h2>
                <p className="small muted">
                  Rank weighs user impact against effort.{n >= 3 && ' Ties go to the item with more support tickets.'}
                </p>
              </div>
              <ButtonLink to="/list" variant="ghost">
                View full list
              </ButtonLink>
            </div>

            <div className="grid2">
              {top.map((i) => (
                <RankedCard
                  key={i.id}
                  item={i}
                  picked={pickedIds.has(i.id)}
                  quarterShort={qShort}
                  onToggle={(on) => toggle(i.id, on)}
                  onCopyLink={() => copy(`${window.location.origin}/items/${i.id}`)}
                />
              ))}
              {n === 0 && (
                <Card>
                  <p className="muted">None of the top-ranked items are in {area}.</p>
                </Card>
              )}
              <PickedPanel
                quarter={quarter}
                ranked={data.ranked}
                pickedIds={pickedIds}
                capacity={CAPACITY_WEEKS}
                activity={data.activity}
                saving={saving}
                onSave={save}
              />
              {few && <WaitingCard items={data.waiting} />}
            </div>
          </>
        )}
        {tab === 'discussion' && (
          <div className="split">
            <div className="main">
              <Discussion
                draftKey="comment:planning"
                comments={thread}
                onPost={async (text) => {
                  setThread((t) => [...t, { id: `pc-${t.length}`, itemId: 'planning', authorId: CURRENT_USER_ID, when: 'just now', text }]);
                  toast('Comment posted');
                }}
                onAttach={() => toast('Attach evidence from an item page')}
              />
            </div>
          </div>
        )}
        {tab === 'history' && (
          <Card>
            <h2>History</h2>
            <ActivityFeed items={data.activity} />
          </Card>
        )}
      </TabPanel>
    </>
  );
}

function HowRankingWorks({ onClose }: { onClose: () => void }) {
  return (
    <Dialog
      title="How ranking works"
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Got it
        </Button>
      }
    >
      <div className="col g12">
        <p>Each item gets a score from its user impact and its effort:</p>
        <p className="strong">score = impact points × 2 − effort points</p>
        <p className="muted">
          Impact: High 3, Medium 2, Low 1. Effort: S 1, M 2, L 3. Higher scores rank first. When two items tie, the one with more support
          tickets ranks higher.
        </p>
      </div>
    </Dialog>
  );
}
