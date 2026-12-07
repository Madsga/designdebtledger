import { useEffect } from 'react';
import { ActivityFeed } from '../components/ActivityFeed';
import { Card } from '../components/Card';
import { PageHeader } from '../components/PageHeader';
import { planningActivity, weekActivity } from '../data/activity';

/** Not a designed screen: a plain feed so the sidebar "Activity" link goes somewhere real. */
export function ActivityScreen() {
  useEffect(() => {
    document.title = 'Activity · Design Debt Ledger';
  }, []);
  const seen = new Set<string>();
  const all = [...weekActivity, ...planningActivity].filter((a) => {
    const k = a.parts.map((p) => (typeof p === 'string' ? p : p.b)).join('');
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return (
    <>
      <PageHeader title="Activity" lead="What the team changed this week, newest first." />
      <Card>
        <ActivityFeed items={all} />
      </Card>
    </>
  );
}
