import type { HistogramRow } from '../utils/histogram';

export interface HistogramProps {
  rows: HistogramRow[];
  emptyText: string;
  label: string;
}

/** Horizontal bars, one per X-Served-By instance. */
export function Histogram({ rows, emptyText, label }: HistogramProps) {
  if (rows.length === 0) {
    return <p className="histogram__empty">{emptyText}</p>;
  }
  return (
    <ul className="histogram" aria-label={label}>
      {rows.map((row) => (
        <li key={row.servedBy} className="histogram__row">
          <div className="histogram__track">
            <div className={`histogram__bar histogram__bar--tone-${row.tone}`} style={{ width: `${row.percent}%` }} />
            <span className="histogram__name" title={row.servedBy}>
              {row.instance}
            </span>
          </div>
          <p className="histogram__figures">
            <span className="histogram__percent">{row.percentLabel}</span>
            <span className="histogram__count">{row.countLabel} зап.</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
