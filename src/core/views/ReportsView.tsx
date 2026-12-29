import { useMemo, useState } from 'react';
import type { ModuleMeta, ModuleRuntime, Row } from '../types';
import { Card, EmptyState } from '../ui/common';
import { csvEscape, downloadText } from '../rowutil';

export function ReportsView({ meta, runtime, rows }: { meta: ModuleMeta; runtime: ModuleRuntime; rows: Row[] }) {
  const [activeId, setActiveId] = useState(runtime.reports[0]?.id ?? '');
  const report = runtime.reports.find((r) => r.id === activeId);
  const result = useMemo(() => (report ? report.run(rows) : null), [report, rows]);

  if (runtime.reports.length === 0) return <EmptyState title="No reports defined" />;

  return (
    <div className="reports">
      <nav className="report-nav" aria-label="Reports">
        {runtime.reports.map((r) => (
          <button key={r.id} type="button" className={`report-link ${r.id === activeId ? 'active' : ''}`} onClick={() => setActiveId(r.id)}>
            {r.title}
          </button>
        ))}
      </nav>
      <div className="report-body">
        {report && result && (
          <Card
            title={report.title}
            actions={
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => downloadText(`${meta.id}-${report.id}.csv`, [result.columns, ...result.rows].map((r) => r.map((c) => csvEscape(String(c))).join(',')).join('\n'), 'text/csv')}
              >
                Export CSV
              </button>
            }
          >
            <p className="muted">{report.description}</p>
            {result.rows.length === 0 ? (
              <EmptyState title="Nothing to report">{result.note ?? 'No rows matched this report.'}</EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      {result.columns.map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((c, j) => (
                          <td key={j} className={typeof c === 'number' ? 'num' : ''}>
                            {typeof c === 'number' ? c.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {result.note && result.rows.length > 0 && <p className="muted">{result.note}</p>}
          </Card>
        )}
      </div>
    </div>
  );
}
