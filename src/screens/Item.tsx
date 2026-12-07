import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addComment, addEvidence, getEvidence, getItem, updateItem, type ItemData, type ItemPatch } from '../api';
import { ActivityFeed } from '../components/ActivityFeed';
import { AvatarStack } from '../components/Avatar';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Discussion } from '../components/Discussion';
import { PageHeader } from '../components/PageHeader';
import { PropRows } from '../components/PropRows';
import { Screenshot } from '../components/Screenshot';
import { Select } from '../components/Select';
import { TabPanel, Tabs } from '../components/Tabs';
import { AreaTag, ImpactTag, Tag, Tags } from '../components/Tag';
import { useToast } from '../components/Toast';
import { CURRENT_USER_ID, person } from '../data/people';
import type { Activity, Status } from '../data/types';
import { useAsync } from '../hooks/useAsync';
import { useDevState } from '../hooks/useDevState';
import { effortLong, impactWord, statusOrder, statusWord } from '../lib/format';
import { AddEvidenceDialog, type EvidenceDraft } from './item/AddEvidenceDialog';
import { EditItemDialog } from './item/EditItemDialog';
import { EvidenceSection } from './item/EvidenceSection';
import { DetailsCard, ReadyToRank, type SetField } from './item/ItemAside';
import { Loading } from './Loading';
import { NotFound } from './NotFound';

type TabId = 'overview' | 'evidence' | 'discussion' | 'history';

export function ItemScreen() {
  const { id = '' } = useParams();
  const state = useDevState();
  const item = useAsync(() => getItem(id, state), [id, state]);
  // Each "Try again" is a new attempt; the error state only fails attempt 0.
  const [attempt, setAttempt] = useState(0);
  const evidence = useAsync(() => getEvidence(id, state, attempt), [id, state, attempt]);
  const retryEvidence = () => setAttempt((a) => a + 1);

  useEffect(() => {
    if (item.data) document.title = `${item.data.item.id} ${item.data.item.title} · Design Debt Ledger`;
  }, [item.data]);

  if (item.data === null) return <NotFound what="item" />;
  if (!item.data) return <Loading title="Debt item" visible={item.showSkeleton} />;
  return (
    <ItemView
      key={id}
      data={item.data}
      reloadItem={item.reload}
      setData={item.setData}
      evidence={evidence}
      retryEvidence={retryEvidence}
    />
  );
}

interface ViewProps {
  data: ItemData;
  reloadItem: () => void;
  setData: (u: (prev: ItemData | null | undefined) => ItemData | null | undefined) => void;
  evidence: ReturnType<typeof useAsync<Awaited<ReturnType<typeof getEvidence>>>>;
  retryEvidence: () => void;
}

function ItemView({ data, reloadItem, setData, evidence, retryEvidence }: ViewProps) {
  const toast = useToast();
  const { item, comments } = data;
  const [tab, setTab] = useState<TabId>('overview');
  const [evDialog, setEvDialog] = useState<null | { focusLink: boolean }>(null);
  const [edit, setEdit] = useState<null | { focus?: 'impact' | 'effort' }>(null);
  const isNew = item.status === 'logged' && item.evidenceCount === 0;
  const notInPrototype = (what: string) => toast(`${what} aren’t part of this prototype`);

  const changeStatus = async (s: Status) => {
    await updateItem(item.id, { status: s });
    reloadItem();
    toast(`Status changed to ${statusWord[s]}`);
  };

  const saveEdit = async (patch: ItemPatch) => {
    await updateItem(item.id, patch);
    setEdit(null);
    reloadItem();
    toast('Changes saved');
  };

  const setField = async (s: SetField) => {
    await updateItem(item.id, s.field === 'impact' ? { impact: s.value } : { effort: s.value });
    reloadItem();
    toast(s.field === 'impact' ? `User impact set to ${impactWord[s.value]}` : `Effort set to ${effortLong(s.value)}`);
  };

  const saveEvidence = async (d: EvidenceDraft) => {
    await addEvidence({ itemId: item.id, type: d.type, link: d.link.trim(), excerpt: d.excerpt.trim(), source: d.source.trim(), addedById: CURRENT_USER_ID });
    setEvDialog(null);
    reloadItem();
    retryEvidence();
    toast('Evidence added');
  };

  const post = async (text: string) => {
    const c = await addComment(item.id, CURRENT_USER_ID, text);
    setData((prev) => (prev ? { ...prev, comments: [...prev.comments, c], item: { ...prev.item, commentCount: prev.item.commentCount + 1 } } : prev));
    toast('Comment posted');
  };

  const evidenceSection = (
    <EvidenceSection
      data={evidence.data}
      error={!!evidence.error}
      loading={evidence.loading}
      showSkeleton={evidence.showSkeleton}
      tip={item.evidenceTip}
      knownCount={item.evidenceCount}
      onRetry={retryEvidence}
      onAdd={(focusLink) => setEvDialog({ focusLink: !!focusLink })}
    />
  );
  const discussion = <Discussion key={item.id} draftKey={`comment:${item.id}`} comments={comments} onPost={post} onAttach={() => setEvDialog({ focusLink: true })} />;

  const history: Activity[] = [
    ...comments.map((c) => ({ id: c.id, personId: c.authorId, parts: [{ b: person(c.authorId).name }, ' commented'], when: c.when })).reverse(),
    { id: 'logged', personId: item.ownerId, parts: [{ b: person(item.ownerId).name }, ' logged this item'], when: item.logged ?? 'earlier' },
  ];

  return (
    <>
      <PageHeader
        crumb={
          <nav aria-label="Breadcrumb">
            <p className="small muted">
              <Link to="/list" className="link-muted">
                Prioritised list
              </Link>{' '}
              <span aria-hidden="true">›</span> <span aria-current="page">{item.id}</span>
            </p>
          </nav>
        }
        title={item.title}
        actions={
          <>
            <AvatarStack ids={item.peopleIds} max={3} />
            <Select
              look="button"
              label="Status"
              value={item.status}
              onChange={changeStatus}
              options={statusOrder.map((s) => ({ value: s, label: statusWord[s] }))}
            />
            <Button onClick={() => setEdit({})}>Edit</Button>
            <Button variant="primary" icon="plus" onClick={() => setEvDialog({ focusLink: false })}>
              Add evidence
            </Button>
          </>
        }
        tabs={
          <Tabs<TabId>
            idPrefix="item"
            label="Item sections"
            selected={tab}
            onChange={setTab}
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'evidence', label: 'Evidence', count: item.evidenceCount },
              { id: 'discussion', label: 'Discussion', count: comments.length, tone: comments.length >= 3 ? 'hot' : undefined },
              { id: 'history', label: 'History' },
            ]}
          />
        }
      />
      <TabPanel idPrefix="item" selected={tab}>
        {tab === 'overview' && (
          <>
            {isNew ? (
              <Banner tone="info" title="Item logged. Next: add evidence">
                Items need at least one piece of evidence, a user impact and an effort before they are ranked and reach the planning summary.
              </Banner>
            ) : (
              <Tags>
                <AreaTag area={item.area} />
                {item.impact && <ImpactTag impact={item.impact} />}
                {item.rank !== null && <Tag tint="teal">Ranked #{item.rank}</Tag>}
                {item.pickedFor && <Tag tint="green">Picked for {item.pickedFor}</Tag>}
              </Tags>
            )}
            <div className="split">
              <div className="main">
                <Card>
                  <h2>The problem</h2>
                  <p className={item.problem ? undefined : 'muted'}>{item.problem || 'No description yet. Use Edit to describe what users run into.'}</p>
                </Card>
                <ScreenshotsCard item={item} onAdd={() => notInPrototype('Screenshot uploads')} />
                <PlacesCard item={item} onAdd={() => notInPrototype('New places')} />
                {evidenceSection}
              </div>
              <div className="aside">
                <DetailsCard item={item} onSet={setField} onAddPeople={() => notInPrototype('Invitations')} />
                {item.rank === null && <ReadyToRank item={item} />}
                {item.unlocks && (
                  <Card>
                    <p className="ov">Fixing it unlocks</p>
                    <p>{item.unlocks}</p>
                  </Card>
                )}
                {discussion}
              </div>
            </div>
          </>
        )}
        {tab === 'evidence' && <div className="split"><div className="main">{evidenceSection}</div></div>}
        {tab === 'discussion' && <div className="split"><div className="main">{discussion}</div></div>}
        {tab === 'history' && (
          <Card>
            <h2>History</h2>
            <ActivityFeed items={history} />
          </Card>
        )}
      </TabPanel>
      {evDialog && <AddEvidenceDialog draftKey={`evidence:${item.id}`} focusLink={evDialog.focusLink} onClose={() => setEvDialog(null)} onSave={saveEvidence} />}
      {edit && <EditItemDialog item={item} focus={edit.focus} onClose={() => setEdit(null)} onSave={saveEdit} />}
    </>
  );
}

function ScreenshotsCard({ item, onAdd }: { item: ItemData['item']; onAdd: () => void }) {
  const shots = item.screenshots ?? [];
  const n = shots.length;
  return (
    <Card>
      <div className="row between">
        <div className="col g2">
          <h2>Screenshots</h2>
          <p className="small muted">{n === 0 ? 'None yet' : n === 1 ? '1 screenshot' : `${n} screenshots · problem area outlined`}</p>
        </div>
        <Button variant="ghost" icon="image" onClick={onAdd}>
          Add screenshot
        </Button>
      </div>
      {n > 0 && (
        <div className="row g16 top" style={n === 1 ? { maxWidth: '50%' } : undefined}>
          {shots.map((s) => (
            <Screenshot key={s.caption} caption={s.caption} light={s.light} outlineTop={s.outlineTop} />
          ))}
        </div>
      )}
    </Card>
  );
}

function PlacesCard({ item, onAdd }: { item: ItemData['item']; onAdd: () => void }) {
  const places = item.places ?? [];
  const sparse = places.length < 2;
  return (
    <Card>
      <div className="col g2">
        <h2>Where it appears</h2>
        <p className="small muted">{item.placesSummary ?? (places.length ? `${places.length} places` : 'Not recorded yet')}</p>
      </div>
      {places.length > 0 && (
        <PropRows
          rows={places.map((p) => ({
            key: p.name,
            dt: p.name,
            dd: p.reach ?? 'Reach not known yet',
            ddClass: p.reach ? undefined : 'muted',
          }))}
        />
      )}
      {sparse && (
        <div>
          <Button variant="ghost" icon="plus" onClick={onAdd}>
            Add a place
          </Button>
        </div>
      )}
    </Card>
  );
}
