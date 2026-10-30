export interface CompareRow {
  label: string;
  them: string;
  us: string;
  /** Show a check on "them" too, where the other option is honestly just as good. */
  themOk?: boolean;
}

/** Side-by-side "them vs us" table. On a phone each row keeps its topic on a line of its own. */
export function CompareTable({
  themTitle,
  usTitle,
  rows,
}: {
  themTitle: string;
  usTitle: string;
  rows: CompareRow[];
}) {
  return (
    <div className="portal-compare" role="table">
      <div className="portal-compare-head" role="row">
        <span role="columnheader" className="portal-compare-topic-head" />
        <span role="columnheader" className="portal-compare-them-head">{themTitle}</span>
        <span role="columnheader" className="portal-compare-us-head">{usTitle}</span>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="portal-compare-row" role="row">
          <span role="rowheader" className="portal-compare-topic">{row.label}</span>
          <span role="cell" className="portal-compare-them">
            <span className={row.themOk ? "portal-compare-yes" : "portal-compare-no"} aria-hidden>
              {row.themOk ? "✓" : "✕"}
            </span>
            {row.them}
          </span>
          <span role="cell" className="portal-compare-us">
            <span className="portal-compare-yes" aria-hidden>✓</span>
            {row.us}
          </span>
        </div>
      ))}
    </div>
  );
}
