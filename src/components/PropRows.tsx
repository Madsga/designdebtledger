import type { ReactNode } from 'react';

/** Panel rows: a definition list with label left, value right. */
export function PropRows({ rows }: { rows: Array<{ key?: string; dt: ReactNode; dd: ReactNode; ddClass?: string; dtClass?: string }> }) {
  return (
    <dl>
      {rows.map((r, i) => (
        <div className="prow" key={r.key ?? i}>
          <dt className={r.dtClass}>{r.dt}</dt>
          <dd className={r.ddClass}>{r.dd}</dd>
        </div>
      ))}
    </dl>
  );
}
