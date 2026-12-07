import type { Tint } from '../data/types';

interface KpiProps {
  label: string;
  value: string;
  note: string;
  trend?: { text: string; tint: Tint } | null;
}

export function KpiTile({ label, value, note, trend }: KpiProps) {
  return (
    <div className="kpi">
      <div className="row between g8">
        <p className="ov">{label}</p>
        {trend && <span className={`trend c-${trend.tint}`}>{trend.text}</span>}
      </div>
      <p className="v">
        {value === '—' ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr">Not available yet</span>
          </>
        ) : (
          value
        )}
      </p>
      <p className="small muted">{note}</p>
    </div>
  );
}

export function KpiRow({ children, label = 'Totals' }: { children: React.ReactNode; label?: string }) {
  return (
    <section className="kpis" aria-label={label}>
      {children}
    </section>
  );
}
