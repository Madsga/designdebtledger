import { PageHeader } from '../components/PageHeader';

/** Shown while a screen's first load is pending. Text only appears after ~300 ms. */
export function Loading({ title, visible }: { title: string; visible: boolean }) {
  return (
    <div className="col g20" aria-busy="true">
      <PageHeader title={title} />
      <p className="small muted" role="status">
        {visible ? 'Loading…' : ''}
      </p>
    </div>
  );
}
