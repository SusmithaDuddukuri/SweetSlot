import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { FilterCriterion, ModuleMeta, ModuleRuntime, Row } from '../types';
import type { Repository } from '../repository';
import { Badge, EmptyState, Pagination } from '../ui/common';
import { useFeedback } from '../ui/feedback';
import { FilterBar } from './FilterBar';
import { csvEscape, downloadText } from '../rowutil';
import { getPageSize, setPageSize } from '../theme';
import { useDebounced } from '../hooks';
import { toneFor } from '../tone';

interface ListState {
  q: string;
  filters: FilterCriterion[];
  sortKey: string | null;
  sortDir: 'asc' | 'desc';
  page: number;
  cols: string[] | null;
}

const memory = new Map<string, ListState>();

export function exportCsv(meta: ModuleMeta, runtime: ModuleRuntime, rows: Row[], name: string): void {
  const header = ['ID', ...meta.fields.map((f) => f.label), 'Created', 'Updated'].map(csvEscape).join(',');
  const lines = rows.map((r) => [r.id, ...meta.fields.map((f) => runtime.kit[f.key]?.format(r) ?? ''), r.createdAt, r.updatedAt].map((v) => csvEscape(String(v))).join(','));
  downloadText(`${name}.csv`, [header, ...lines].join('\n'), 'text/csv');
}

export function ListView({ meta, runtime, repo, rows }: { meta: ModuleMeta; runtime: ModuleRuntime; repo: Repository; rows: Row[] }) {
  const { confirm, toast } = useFeedback();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const initial = memory.get(meta.id);
  const [q, setQ] = useState(initial?.q ?? '');
  const [filters, setFilters] = useState<FilterCriterion[]>(initial?.filters ?? []);
  const [sortKey, setSortKey] = useState<string | null>(initial?.sortKey ?? null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(initial?.sortDir ?? 'asc');
  const [page, setPage] = useState(initial?.page ?? 1);
  const [pageSize, setPageSizeState] = useState(getPageSize());
  const [cols, setCols] = useState<string[]>(initial?.cols ?? meta.fields.filter((f) => f.listed).map((f) => f.key));
  const [showFilters, setShowFilters] = useState(false);
  const [showCols, setShowCols] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const dq = useDebounced(q, 150);

  // Deep-link filter: ?f=field:value (used by "related records" links)
  const deep = params.get('f');
  useEffect(() => {
    if (!deep) return;
    const idx = deep.indexOf(':');
    if (idx > 0) {
      const c: FilterCriterion = { field: deep.slice(0, idx), op: 'equals', value: deep.slice(idx + 1) };
      setFilters((cur) => (cur.some((x) => x.field === c.field && x.value === c.value) ? cur : [...cur, c]));
      setPage(1);
    }
    const next = new URLSearchParams(params);
    next.delete('f');
    setParams(next, { replace: true });
  }, [deep]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    memory.set(meta.id, { q, filters, sortKey, sortDir, page, cols });
  }, [meta.id, q, filters, sortKey, sortDir, page, cols]);

  const visibleFields = meta.fields.filter((f) => cols.includes(f.key));

  const filtered = useMemo(() => {
    const index = repo.searchIndex();
    const needle = dq.trim().toLowerCase();
    const out: Row[] = [];
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i];
      if (needle && !(index[i] ?? '').includes(needle)) continue;
      let ok = true;
      for (const c of filters) {
        const kit = runtime.kit[c.field];
        if (kit && !kit.match(r, c)) {
          ok = false;
          break;
        }
      }
      if (ok) out.push(r);
    }
    if (sortKey && runtime.kit[sortKey]) {
      const cmp = runtime.kit[sortKey].compare;
      out.sort((a, b) => (sortDir === 'asc' ? cmp(a, b) : cmp(b, a)));
    }
    return out;
  }, [rows, repo, dq, filters, sortKey, sortDir, runtime]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const statusField = meta.fields.find((f) => f.key === meta.statusField);
  const activeStatus = filters.find((c) => c.field === meta.statusField && c.op === 'in');
  const statusCounts = useMemo(() => {
    const m = new Map<string, number>();
    if (statusField) for (const r of rows) m.set(String(r[statusField.key]), (m.get(String(r[statusField.key])) ?? 0) + 1);
    return m;
  }, [rows, statusField]);

  const toggleStatus = (opt: string) => {
    if (!statusField) return;
    const others = filters.filter((c) => !(c.field === statusField.key && c.op === 'in'));
    const cur = activeStatus?.values ?? [];
    const nextVals = cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt];
    setFilters(nextVals.length ? [...others, { field: statusField.key, op: 'in', values: nextVals }] : others);
    setPage(1);
  };

  const sortBy = (key: string) => {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else {
        setSortKey(null);
        setSortDir('asc');
      }
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  const toggleAll = () => {
    const next = new Set(selected);
    if (allOnPage) pageRows.forEach((r) => next.delete(r.id));
    else pageRows.forEach((r) => next.add(r.id));
    setSelected(next);
  };

  const deleteSelected = async () => {
    const ok = await confirm({ title: `Delete ${selected.size} ${selected.size === 1 ? meta.singular : meta.title}?`, message: 'This removes the selected records from this browser. You can restore the original data from Settings.', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    repo.removeMany([...selected]);
    toast(`Deleted ${selected.size} record(s)`);
    setSelected(new Set());
  };

  const deleteOne = async (r: Row) => {
    const ok = await confirm({ title: `Delete this ${meta.singular.toLowerCase()}?`, message: repo.label(r), confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    repo.remove(r.id);
    toast(`${meta.singular} deleted`);
  };

  return (
    <div className="listview">
      <div className="toolbar">
        <input
          type="search"
          className="search-input"
          placeholder={`Search ${meta.title.toLowerCase()}…`}
          aria-label={`Search ${meta.title}`}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <button type="button" className={`btn ${showFilters || filters.length ? 'btn-active' : ''}`} onClick={() => setShowFilters((s) => !s)}>
          Filters{filters.length ? ` (${filters.length})` : ''}
        </button>
        <div className="menu-wrap">
          <button type="button" className="btn" onClick={() => setShowCols((s) => !s)} aria-expanded={showCols}>
            Columns
          </button>
          {showCols && (
            <div className="menu" role="menu">
              {meta.fields.map((f) => (
                <label key={f.key}>
                  <input type="checkbox" checked={cols.includes(f.key)} onChange={(e) => setCols(e.target.checked ? meta.fields.filter((x) => cols.includes(x.key) || x.key === f.key).map((x) => x.key) : cols.filter((c) => c !== f.key))} /> {f.label}
                </label>
              ))}
            </div>
          )}
        </div>
        <button type="button" className="btn" onClick={() => exportCsv(meta, runtime, filtered, `${meta.id}-export`)}>
          Export CSV
        </button>
        <span className="muted toolbar-count">{filtered.length === rows.length ? `${rows.length} records` : `${filtered.length} of ${rows.length}`}</span>
      </div>

      {statusField && (
        <div className="chips status-chips" role="group" aria-label={`Filter by ${statusField.label}`}>
          {(statusField.options ?? []).map((o) => (
            <button type="button" key={o} className={`chip chip-btn ${activeStatus?.values?.includes(o) ? 'on' : ''}`} onClick={() => toggleStatus(o)}>
              <Badge tone={toneFor(o)}>{o}</Badge> <span className="muted">{statusCounts.get(o) ?? 0}</span>
            </button>
          ))}
        </div>
      )}

      {showFilters && <FilterBar meta={meta} filters={filters} onChange={(f) => { setFilters(f); setPage(1); }} />}
      {!showFilters && filters.some((c) => !(c.field === meta.statusField && c.op === 'in')) && (
        <div className="chips">
          <span className="muted">Active filters: {filters.length}</span>
          <button type="button" className="btn btn-sm" onClick={() => setFilters([])}>
            Clear
          </button>
        </div>
      )}

      {selected.size > 0 && (
        <div className="bulkbar" role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <button type="button" className="btn btn-sm" onClick={() => exportCsv(meta, runtime, rows.filter((r) => selected.has(r.id)), `${meta.id}-selected`)}>
            Export selected
          </button>
          <button type="button" className="btn btn-sm btn-danger" onClick={deleteSelected}>
            Delete selected
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching records"
          action={
            <button
              type="button"
              className="btn"
              onClick={() => {
                setQ('');
                setFilters([]);
              }}
            >
              Reset search and filters
            </button>
          }
        >
          Try a different search term or remove some filters.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th className="col-check">
                  <input type="checkbox" aria-label="Select all on page" checked={allOnPage} onChange={toggleAll} />
                </th>
                {visibleFields.map((f) => (
                  <th key={f.key} aria-sort={sortKey === f.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                    <button type="button" className="th-btn" onClick={() => sortBy(f.key)}>
                      {f.label}
                      <span className="sort-ind">{sortKey === f.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
                    </button>
                  </th>
                ))}
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id} className={selected.has(r.id) ? 'selected' : ''} onClick={() => navigate(`/m/${meta.id}/${r.id}`)}>
                  <td className="col-check" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      aria-label={`Select ${repo.label(r)}`}
                      checked={selected.has(r.id)}
                      onChange={(e) => {
                        const next = new Set(selected);
                        if (e.target.checked) next.add(r.id);
                        else next.delete(r.id);
                        setSelected(next);
                      }}
                    />
                  </td>
                  {visibleFields.map((f) => {
                    const Cell = runtime.kit[f.key]?.Cell;
                    return (
                      <td key={f.key} className={f.key === meta.titleField ? 'cell-title' : ''}>
                        {f.key === meta.titleField ? (
                          <Link to={`/m/${meta.id}/${r.id}`} onClick={(e) => e.stopPropagation()}>
                            {String(r[f.key] ?? '') || r.id}
                          </Link>
                        ) : Cell ? (
                          <Cell row={r} />
                        ) : (
                          String(r[f.key] ?? '')
                        )}
                      </td>
                    );
                  })}
                  <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                    <Link className="btn btn-sm" to={`/m/${meta.id}/${r.id}/edit`}>
                      Edit
                    </Link>
                    <button type="button" className="btn btn-sm btn-danger-ghost" onClick={() => deleteOne(r)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={safePage}
        pageCount={pageCount}
        total={filtered.length}
        pageSize={pageSize}
        onPage={setPage}
        onPageSize={(n) => {
          setPageSize(n);
          setPageSizeState(n);
          setPage(1);
        }}
      />
    </div>
  );
}
