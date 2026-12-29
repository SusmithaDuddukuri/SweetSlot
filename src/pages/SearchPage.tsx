import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MODULES } from '../generated/registry';
import { getRepository } from '../core/repository';
import { Card, EmptyState, PageHeader } from '../core/ui/common';
import { useTitle } from '../core/hooks';

interface Hit {
  moduleId: string;
  id: string;
  label: string;
}
interface Group {
  moduleId: string;
  title: string;
  icon: string;
  total: number;
  hits: Hit[];
}

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const [groups, setGroups] = useState<Group[]>([]);
  const [done, setDone] = useState(0);
  useTitle(q ? `Search: ${q}` : 'Global search');

  useEffect(() => setInput(q), [q]);

  useEffect(() => {
    const needle = q.trim().toLowerCase();
    setGroups([]);
    setDone(0);
    if (needle.length < 2) return undefined;
    let alive = true;
    (async () => {
      for (const m of MODULES) {
        if (!alive) return;
        try {
          const repo = await getRepository(m.id);
          const index = repo.searchIndex();
          const hits: Hit[] = [];
          let total = 0;
          for (let i = 0; i < index.length; i += 1) {
            if (index[i].includes(needle)) {
              total += 1;
              if (hits.length < 5) hits.push({ moduleId: m.id, id: repo.rows[i].id, label: repo.label(repo.rows[i]) });
            }
          }
          if (total > 0 && alive) setGroups((g) => [...g, { moduleId: m.id, title: m.title, icon: m.icon, total, hits }]);
        } catch {
          /* skip module that failed to load */
        }
        if (alive) setDone((d) => d + 1);
      }
    })();
    return () => {
      alive = false;
    };
  }, [q]);

  const searching = q.trim().length >= 2 && done < MODULES.length;
  const totalHits = groups.reduce((a, g) => a + g.total, 0);

  return (
    <>
      <PageHeader title="Global search" icon="🔎" subtitle="Search every register at once." crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Search' }]} />
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setParams(input.trim() ? { q: input.trim() } : {});
        }}
      >
        <input className="search-input" type="search" aria-label="Search term" placeholder="Try “Assam”, “boat”, “critical”…" value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>
      {q.trim().length < 2 ? (
        <EmptyState title="Type at least two characters">Results are grouped by module.</EmptyState>
      ) : (
        <>
          <p className="muted" role="status">
            {searching ? `Searched ${done} of ${MODULES.length} modules…` : `${totalHits} matches in ${groups.length} modules`}
          </p>
          <div className="grid-2">
            {groups.map((g) => (
              <Card key={g.moduleId} title={`${g.icon} ${g.title}`} actions={<span className="muted">{g.total} matches</span>}>
                <ul className="plain-list">
                  {g.hits.map((h) => (
                    <li key={h.id}>
                      <Link to={`/m/${h.moduleId}/${h.id}`}>{h.label}</Link>
                    </li>
                  ))}
                </ul>
                {g.total > g.hits.length && (
                  <Link className="btn btn-sm" to={`/m/${g.moduleId}`}>
                    Open {g.title}
                  </Link>
                )}
              </Card>
            ))}
          </div>
          {!searching && groups.length === 0 && <EmptyState title="No matches">Nothing found for “{q}”.</EmptyState>}
        </>
      )}
    </>
  );
}
