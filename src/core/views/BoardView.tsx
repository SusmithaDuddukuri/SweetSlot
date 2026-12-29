import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ModuleMeta, ModuleRuntime, Row } from '../types';
import type { Repository } from '../repository';
import { Badge } from '../ui/common';
import { useFeedback } from '../ui/feedback';
import { toneFor } from '../tone';
import { str } from '../rowutil';

const PER_COLUMN = 30;

export function BoardView({ meta, runtime, repo, rows }: { meta: ModuleMeta; runtime: ModuleRuntime; repo: Repository; rows: Row[] }) {
  const { toast } = useFeedback();
  const statusField = meta.fields.find((f) => f.key === meta.statusField);
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState<Record<string, number>>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);

  const sub = meta.fields.filter((f) => f.listed && f.key !== meta.titleField && f.key !== meta.statusField).slice(0, 3);

  const grouped = useMemo(() => {
    const map = new Map<string, Row[]>();
    for (const o of statusField?.options ?? []) map.set(o, []);
    const needle = q.trim().toLowerCase();
    for (const r of rows) {
      if (needle && !repo.label(r).toLowerCase().includes(needle)) continue;
      const k = str(r[meta.statusField ?? '']);
      if (!map.has(k)) map.set(k, []);
      map.get(k)?.push(r);
    }
    return map;
  }, [rows, q, statusField, meta.statusField, repo]);

  if (!statusField) return null;

  const move = (id: string, to: string) => {
    const r = repo.get(id);
    if (!r || str(r[statusField.key]) === to) return;
    repo.update(id, { [statusField.key]: to });
    toast(`Moved to ${to}`);
  };

  return (
    <div className="boardview">
      <div className="toolbar">
        <input type="search" className="search-input" placeholder="Filter cards…" aria-label="Filter board cards" value={q} onChange={(e) => setQ(e.target.value)} />
        <span className="muted">Drag cards between columns, or use the status menu on each card.</span>
      </div>
      <div className="board">
        {[...grouped.entries()].map(([col, items]) => {
          const shown = limit[col] ?? PER_COLUMN;
          return (
            <section
              key={col}
              className={`board-col ${overCol === col ? 'over' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setOverCol(col);
              }}
              onDragLeave={() => setOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                setOverCol(null);
                if (dragId) move(dragId, col);
                setDragId(null);
              }}
            >
              <header>
                <Badge tone={toneFor(col)}>{col || '(none)'}</Badge>
                <span className="muted">{items.length}</span>
              </header>
              <div className="board-cards">
                {items.slice(0, shown).map((r) => (
                  <article key={r.id} className="board-card" draggable onDragStart={() => setDragId(r.id)} onDragEnd={() => setDragId(null)}>
                    <Link to={`/m/${meta.id}/${r.id}`} className="board-card-title">
                      {repo.label(r)}
                    </Link>
                    <dl>
                      {sub.map((f) => (
                        <div key={f.key}>
                          <dt>{f.label}</dt>
                          <dd>{runtime.kit[f.key]?.format(r) || '—'}</dd>
                        </div>
                      ))}
                    </dl>
                    <select aria-label={`Move ${repo.label(r)}`} value={str(r[statusField.key])} onChange={(e) => move(r.id, e.target.value)}>
                      {(statusField.options ?? []).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}
                {items.length > shown && (
                  <button type="button" className="btn btn-sm" onClick={() => setLimit((l) => ({ ...l, [col]: shown + PER_COLUMN }))}>
                    Show more ({items.length - shown})
                  </button>
                )}
                {items.length === 0 && <p className="muted board-empty">Nothing here</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
