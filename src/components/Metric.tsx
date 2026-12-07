import type { Metric as MetricT } from '../data/types';

export function Metric({ m }: { m: MetricT }) {
  return (
    <div className="mini">
      <span className="l">{m.label}</span>
      <span className="v">{m.value}</span>
      <span className="n">{m.note}</span>
    </div>
  );
}

/** "Cost today" box: three metrics on the inset surface. */
export function CostBox({ metrics }: { metrics: MetricT[] }) {
  if (metrics.length === 0) {
    return (
      <div className="cost">
        <div className="mini">
          <span className="l">Cost today</span>
          <span className="n">Not measured yet</span>
        </div>
      </div>
    );
  }
  return (
    <div className="cost" role="group" aria-label="Cost today">
      {metrics.map((m) => (
        <Metric key={m.label} m={m} />
      ))}
    </div>
  );
}
