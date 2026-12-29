import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MODULES, getMeta } from '../generated/registry';
import { useRepo, useTitle } from '../core/hooks';
import { useModule } from '../core/useModule';
import { getRepository } from '../core/repository';
import type { ModuleMeta, Row } from '../core/types';
import { Card, EmptyState, PageHeader, Spinner, StatusBadge } from '../core/ui/common';
import { useFeedback } from '../core/ui/feedback';
import { fmtDateTime, num, str } from '../core/rowutil';

function Notes({ moduleId, recordId }: { moduleId: string; recordId: string }) {
  const key = `sweetslot:v1:notes:${moduleId}:${recordId}`;
  const [notes, setNotes] = useState<{ at: string; text: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? '[]') as { at: string; text: string }[];
    } catch {
      return [];
    }
  });
  const [text, setText] = useState('');
  const save = (next: { at: string; text: string }[]) => {
    setNotes(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  return (
    <Card title="Notes">
      <form
        className="note-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          save([{ at: new Date().toISOString(), text: text.trim() }, ...notes]);
          setText('');
        }}
      >
        <textarea rows={2} placeholder="Add a note, e.g. design change or delivery instruction…" aria-label="New note" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-sm" disabled={!text.trim()}>
          Add note
        </button>
      </form>
      {notes.length === 0 ? (
        <p className="muted">No notes yet.</p>
      ) : (
        <ul className="notes">
          {notes.map((n, i) => (
            <li key={n.at + i}>
              <span className="muted">{fmtDateTime(n.at)}</span>
              <p>{n.text}</p>
              <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => save(notes.filter((_, j) => j !== i))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

interface Related {
  meta: ModuleMeta;
  fieldKey: string;
  fieldLabel: string;
  rows: Row[];
  title: (r: Row) => string;
}

function RelatedRecords({ meta, id }: { meta: ModuleMeta; id: string }) {
  const [items, setItems] = useState<Related[] | null>(null);
  const sources = useMemo(() => MODULES.flatMap((m) => m.fields.filter((f) => f.type === 'ref' && f.refModule === meta.id).map((f) => ({ m, f }))), [meta.id]);
  useEffect(() => {
    let alive = true;
    setItems(null);
    Promise.all(
      sources.map(async ({ m, f }) => {
        const repo = await getRepository(m.id);
        return { meta: m, fieldKey: f.key, fieldLabel: f.label, rows: repo.rows.filter((r) => r[f.key] === id), title: (r: Row) => repo.label(r) } as Related;
      }),
    ).then((res) => alive && setItems(res.filter((r) => r.rows.length > 0)));
    return () => {
      alive = false;
    };
  }, [sources, id]);

  if (sources.length === 0) return null;
  return (
    <Card title="Related records">
      {items === null ? (
        <Spinner label="Finding linked records…" />
      ) : items.length === 0 ? (
        <p className="muted">No other records reference this {meta.singular.toLowerCase()}.</p>
      ) : (
        items.map((g) => (
          <div key={`${g.meta.id}-${g.fieldKey}`} className="related-group">
            <h3>
              {g.meta.icon} {g.meta.title} <span className="muted">via {g.fieldLabel} · {g.rows.length}</span>
            </h3>
            <ul>
              {g.rows.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link to={`/m/${g.meta.id}/${r.id}`}>{g.title(r)}</Link>
                </li>
              ))}
            </ul>
            {g.rows.length > 5 && (
              <Link to={`/m/${g.meta.id}?f=${g.fieldKey}:${id}`} className="btn btn-sm">
                View all {g.rows.length}
              </Link>
            )}
          </div>
        ))
      )}
    </Card>
  );
}

export default function RecordPage() {
  const { moduleId, recordId } = useParams();
  const navigate = useNavigate();
  const { confirm, toast } = useFeedback();
  const { meta, runtime } = useModule(moduleId);
  const { repo, rows, error } = useRepo(meta ? moduleId : undefined);
  const record = repo?.get(recordId ?? '');
  const title = record && repo ? repo.label(record) : 'Record';
  useTitle(title);

  if (!meta || !getMeta(moduleId ?? '')) {
    return (
      <EmptyState title="Module not found" action={<Link className="btn btn-primary" to="/modules">Browse all modules</Link>}>
        There is no module called “{moduleId}”.
      </EmptyState>
    );
  }
  if (error) return <EmptyState title="Could not load record">{error}</EmptyState>;
  if (!repo || !runtime) return <Spinner />;
  if (!record) {
    return (
      <EmptyState title="Record not found" action={<Link className="btn btn-primary" to={`/m/${meta.id}`}>Back to {meta.title}</Link>}>
        “{recordId}” does not exist or was deleted.
      </EmptyState>
    );
  }

  const idx = rows.findIndex((r) => r.id === record.id);
  const prev = idx > 0 ? rows[idx - 1] : undefined;
  const next = idx >= 0 && idx < rows.length - 1 ? rows[idx + 1] : undefined;
  const lat = meta.fields.find((f) => f.type === 'lat');
  const lng = meta.fields.find((f) => f.type === 'lng');
  const statusValue = meta.statusField ? str(record[meta.statusField]) : '';

  const onDelete = async () => {
    const ok = await confirm({ title: `Delete this ${meta.singular.toLowerCase()}?`, message: title, confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    repo.remove(record.id);
    toast(`${meta.singular} deleted`);
    navigate(`/m/${meta.id}`);
  };

  return (
    <>
      <PageHeader
        icon={meta.icon}
        title={title}
        subtitle={
          <>
            {statusValue && <StatusBadge value={statusValue} />} <span className="muted">ID {record.id} · Updated {fmtDateTime(record.updatedAt)}</span>
          </>
        }
        crumbs={[{ label: 'Admin', to: '/admin' }, { label: meta.title, to: `/m/${meta.id}` }, { label: title }]}
        actions={
          <>
            <button type="button" className="btn" disabled={!prev} onClick={() => prev && navigate(`/m/${meta.id}/${prev.id}`)}>
              ‹ Previous
            </button>
            <button type="button" className="btn" disabled={!next} onClick={() => next && navigate(`/m/${meta.id}/${next.id}`)}>
              Next ›
            </button>
            <Link className="btn btn-primary" to={`/m/${meta.id}/${record.id}/edit`}>
              Edit
            </Link>
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              Delete
            </button>
          </>
        }
      />
      <div className="detail-grid">
        <div className="detail-main">
          <Card title="Details">
            <dl className="details">
              {meta.fields.map((f) => {
                const Cell = runtime.kit[f.key]?.Cell;
                return (
                  <div key={f.key} className={f.type === 'longtext' ? 'wide' : ''}>
                    <dt>{f.label}</dt>
                    <dd>{f.type === 'longtext' ? str(record[f.key]) || '—' : Cell ? <Cell row={record} /> : str(record[f.key])}</dd>
                  </div>
                );
              })}
            </dl>
            {lat && lng && num(record[lat.key]) !== null && num(record[lng.key]) !== null && (
              <p>
                <Link className="btn btn-sm" to={`/map?layers=${meta.id}&focus=${meta.id}:${record.id}`}>
                  📍 Show on map
                </Link>
              </p>
            )}
          </Card>
          <RelatedRecords meta={meta} id={record.id} />
        </div>
        <div className="detail-side">
          <Notes moduleId={meta.id} recordId={record.id} />
          <Card title="Record">
            <dl className="details single">
              <div><dt>Created</dt><dd>{fmtDateTime(record.createdAt)}</dd></div>
              <div><dt>Last updated</dt><dd>{fmtDateTime(record.updatedAt)}</dd></div>
              <div><dt>Position</dt><dd>{idx + 1} of {rows.length}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
