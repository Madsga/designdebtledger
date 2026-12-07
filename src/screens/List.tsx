import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { createItem, listItems } from '../api';
import { ActivityFeed } from '../components/ActivityFeed';
import { AvatarStack, PersonLabel } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Icon, type IconName } from '../components/Icon';
import { ImpactMatrix } from '../components/ImpactMatrix';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { Select } from '../components/Select';
import { TabPanel, Tabs } from '../components/Tabs';
import { useToast } from '../components/Toast';
import { workspaceTotals } from '../data/items';
import { person } from '../data/people';
import { useAsync } from '../hooks/useAsync';
import { useDevState } from '../hooks/useDevState';
import { plural } from '../lib/format';
import { AddItemDialog, type NewItem } from './list/AddItemDialog';
import {
  applyFilters,
  defaultDir,
  hasFilters,
  noResultsSentence,
  readQuery,
  sortItems,
  sortLabels,
  statusFilterLabels,
  toCsv,
  type ListQuery,
  type ListTab,
  type SortKey,
  type StatusFilter,
} from './list/filters';
import { ListTable } from './list/ListTable';

const LEAD = 'Every logged design debt item, ranked by user impact against effort. Open an item to see its evidence.';
const PAGE = 12;

export function ListScreen() {
  const state = useDevState();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, loading, showSkeleton } = useAsync(() => listItems(state), [state]);
  const [adding, setAdding] = useState(false);
  const [moreNote, setMoreNote] = useState(false);
  const query = readQuery(params);
  const chart = params.get('chart') !== '0';

  useEffect(() => {
    document.title = 'Prioritised list · Design Debt Ledger';
  }, []);

  // The designed "no results" state is these filters, so it lands in the URL like any other filter.
  useEffect(() => {
    if (state === 'noresults') {
      setParams({ area: 'Reports', status: 'planned', owner: 'mei', chart: '0' }, { replace: true });
    }
  }, [state, setParams]);

  const setQuery = (patch: Partial<ListQuery> & { chart?: string }) => {
    const next = new URLSearchParams(params);
    next.delete('state');
    for (const [k, v] of Object.entries(patch)) {
      const isDefault = v === '' || v === 'all' || (k === 'chart' && v === '1');
      if (isDefault) next.delete(k);
      else next.set(k, String(v));
    }
    setParams(next, { replace: true });
  };
  const clearFilters = () => setQuery({ q: '', area: '', status: 'all', owner: '' });
  const onSort = (k: SortKey) => setQuery({ sort: k, dir: k === query.sort ? (query.dir === 'asc' ? 'desc' : 'asc') : defaultDir[k] });

  const all = data?.items ?? [];
  const filtered = useMemo(() => sortItems(applyFilters(all, query), query.sort, query.dir), [all, query]);
  const totals = data?.totals ?? workspaceTotals;
  const areas = useMemo(() => [...new Set(all.flatMap((i) => i.area.split(' + ')))].sort(), [all]);
  const owners = useMemo(() => [...new Set(all.map((i) => i.ownerId))].sort((a, b) => person(a).name.localeCompare(person(b).name)), [all]);
  const filtering = hasFilters(query) || query.tab !== 'all';

  const addItem = async (n: NewItem) => {
    const id = await createItem(n);
    setAdding(false);
    toast(`${id} logged`);
    navigate(`/items/${id}`);
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(filtered)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'design-debt-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${plural(filtered.length, 'item')} as CSV`);
  };

  const addButton = (
    <Button variant="primary" icon="plus" onClick={() => setAdding(true)}>
      Add item
    </Button>
  );
  const dialog = adding && <AddItemDialog onClose={() => setAdding(false)} onSave={addItem} />;

  if (data && data.items.length === 0) {
    return (
      <>
        <PageHeader title="Prioritised list" lead="Every logged design debt item, ranked by user impact against effort. Nothing logged yet." actions={addButton} />
        <FirstUse onAdd={() => setAdding(true)} onImport={() => toast('Spreadsheet import isn’t part of this prototype')} />
        {dialog}
      </>
    );
  }

  const tabs: Array<{ id: ListTab; label: string; count?: number; tone?: 'hot' }> = [
    { id: 'all', label: 'All open', count: totals.open },
    { id: 'planned', label: 'Planned Q1', count: totals.plannedQ1 },
    { id: 'mine', label: 'Mine', count: totals.mine },
    { id: 'evidence', label: 'Needs evidence', count: totals.needsEvidence, tone: 'hot' },
  ];
  const noResults = !!data && filtered.length === 0;
  const shown = filtered.slice(0, PAGE);
  const areaOthers = query.area ? all.filter((i) => i.area.split(' + ').includes(query.area)).length : 0;

  return (
    <>
      <PageHeader
        title="Prioritised list"
        lead={LEAD}
        actions={
          <>
            <AvatarStack ids={['ingrid', 'priya', 'tomas', 'jonah']} extra={2} />
            <Button icon="download" onClick={exportCsv} aria-disabled={!data}>
              Export CSV
            </Button>
            {addButton}
          </>
        }
        tabs={<Tabs idPrefix="list" label="List views" selected={query.tab} onChange={(t) => setQuery({ tab: t })} tabs={tabs} />}
      />
      <TabPanel idPrefix="list" selected={query.tab}>
        <form className="toolbar" role="search" aria-label="Filter items" onSubmit={(e) => e.preventDefault()}>
          <SearchInput label="Search" placeholder="e.g. DD-031 or Settings" bare value={query.q} onChange={(e) => setQuery({ q: e.target.value })} />
          <span className="sep" aria-hidden="true" />
          <Select
            label="Area"
            icon="filter"
            chevron={false}
            active={!!query.area}
            value={query.area || 'all'}
            onChange={(v) => setQuery({ area: v === 'all' ? '' : v })}
            options={[{ value: 'all', label: 'All' }, ...areas.map((a) => ({ value: a, label: a }))]}
          />
          <Select<StatusFilter>
            label="Status"
            chevron={false}
            active={query.status !== 'all'}
            value={query.status}
            onChange={(v) => setQuery({ status: v })}
            options={(Object.keys(statusFilterLabels) as StatusFilter[]).map((s) => ({ value: s, label: statusFilterLabels[s] }))}
          />
          <Select
            label="Owner"
            icon="person"
            chevron={false}
            active={!!query.owner}
            value={query.owner || 'all'}
            onChange={(v) => setQuery({ owner: v === 'all' ? '' : v })}
            options={[{ value: 'all', label: 'Anyone' }, ...owners.map((o) => ({ value: o, label: person(o).name }))]}
          />
          {hasFilters(query) && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
          <span className="sep" aria-hidden="true" />
          <Select<SortKey>
            label="Sort"
            icon="sort"
            chevron={false}
            value={query.sort}
            onChange={(v) => setQuery({ sort: v, dir: defaultDir[v] })}
            options={(Object.keys(sortLabels) as SortKey[]).map((k) => ({ value: k, label: sortLabels[k] }))}
          />
          <button type="button" className={`tool${chart ? ' on' : ''}`} aria-pressed={chart} onClick={() => setQuery({ chart: chart ? '0' : '1' })}>
            <Icon name="chart" size={15} />
            Chart
          </button>
        </form>

        {chart && data && !noResults && (
          <div className="split">
            <Card className="main" aria-labelledby="mxh" style={{ gap: 12 }}>
              <div className="row between">
                <div className="col g2">
                  <h2 id="mxh">User impact against effort</h2>
                  <p className="small muted">Numbers match the rank. Filled = picked for Q1 2027. Top left is the best value.</p>
                </div>
                <Button variant="ghost" onClick={() => setQuery({ chart: '0' })}>
                  Hide chart
                </Button>
              </div>
              <ImpactMatrix items={all} />
            </Card>
            <Card as="aside" className="aside" aria-labelledby="wk">
              <h2 id="wk">This week</h2>
              <ActivityFeed items={data.activity} />
            </Card>
          </div>
        )}

        <ListTable
          rows={shown}
          sort={query.sort}
          dir={query.dir}
          onSort={onSort}
          loading={loading}
          showSkeleton={showSkeleton}
          caption={loading ? 'Loading design debt items' : noResults ? 'No items match the filters' : 'Design debt items, ranked'}
          empty={
            noResults && (
              <EmptyState
                icon="search"
                role="status"
                title="No items match these filters"
                actions={
                  <>
                    <Button variant="primary" onClick={() => setQuery({ q: '', area: '', status: 'all', owner: '', tab: 'all' })}>
                      Clear filters
                    </Button>
                    {query.area && areaOthers > 0 && (
                      <Button onClick={() => setQuery({ q: '', status: 'all', owner: '', tab: 'all' })}>Show all {query.area} items</Button>
                    )}
                  </>
                }
              >
                {noResultsSentence(query)}
                {query.area && areaOthers > 0 && (
                  <>
                    {' '}
                    There {areaOthers === 1 ? 'is 1' : `are ${areaOthers}`} {query.area} item{areaOthers === 1 ? '' : 's'}{' '}
                    {query.status !== 'all' ? 'in other statuses' : query.owner ? 'with other owners' : 'outside this search'}.
                  </>
                )}
              </EmptyState>
            )
          }
        />

        {loading ? (
          <p className="small muted" role="status">
            {showSkeleton ? 'Loading items…' : ''}
          </p>
        ) : filtering ? (
          <p className="small muted" role="status">
            {filtered.length} of {totals.open} open items match
          </p>
        ) : (
          <div className="row between wrap g8">
            <p className="small muted">
              Showing {shown.length} of {totals.open} open items · {totals.fixed} fixed items are in Paid down
            </p>
            {moreNote ? (
              <p className="small muted" role="status">
                The other {totals.open - shown.length} items aren’t included in this prototype’s sample data.
              </p>
            ) : (
              <Button onClick={() => setMoreNote(true)}>Show {totals.open - shown.length} more</Button>
            )}
          </div>
        )}
      </TabPanel>
      {dialog}
    </>
  );
}

function FirstUse({ onAdd, onImport }: { onAdd: () => void; onImport: () => void }) {
  const sources: Array<{ icon: IconName; tint: string; title: string; text: string }> = [
    { icon: 'ticket', tint: 'blue', title: 'Support tickets', text: 'Look for tags people keep asking about, like “how do I…” or “where is…”.' },
    { icon: 'image', tint: 'violet', title: 'Your own UI', text: 'Two components doing the same job, such as two different date pickers.' },
    { icon: 'quote', tint: 'pink', title: 'Research notes', text: 'Quotes from interviews and usability tests that no one has acted on.' },
  ];
  return (
    <>
      <Card>
        <EmptyState
          icon="plus"
          title="Start your design debt ledger"
          actions={
            <>
              <Button variant="primary" icon="plus" onClick={onAdd}>
                Log your first item
              </Button>
              <Button onClick={onImport}>Import from a spreadsheet</Button>
            </>
          }
          footer={
            <div className="row g12 wrap" style={{ justifyContent: 'center', paddingTop: 8 }}>
              <span className="small muted">Already in this workspace:</span>
              {['ingrid', 'priya', 'ana'].map((id) => (
                <PersonLabel key={id} id={id} />
              ))}
            </div>
          }
        >
          Log the first problem you know about: what users struggle with, where it happens, and any proof you have. Items get ranked once they
          have evidence, a user impact and an effort.
        </EmptyState>
      </Card>
      <h2>Where teams usually find their first items</h2>
      <div className="grid3">
        {sources.map((s) => (
          <Card key={s.title} as="article">
            <span className={`ico-tile c-${s.tint}`} aria-hidden="true">
              <Icon name={s.icon} size={18} />
            </span>
            <h3>{s.title}</h3>
            <p className="muted">{s.text}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
