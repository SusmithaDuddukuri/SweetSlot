import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRepository } from '../repository';
import type { Row } from '../types';
import { str } from '../rowutil';

export function useRefRows(moduleId: string | undefined): { rows: Row[]; label: (r: Row) => string; ready: boolean } {
  const [state, setState] = useState<{ id?: string; rows: Row[]; titleField: string } | null>(null);
  useEffect(() => {
    let alive = true;
    if (!moduleId) return undefined;
    getRepository(moduleId)
      .then((repo) => {
        if (alive) setState({ id: moduleId, rows: repo.rows, titleField: repo.meta.titleField });
      })
      .catch(() => {
        if (alive) setState({ id: moduleId, rows: [], titleField: 'id' });
      });
    return () => {
      alive = false;
    };
  }, [moduleId]);
  const ok = state && state.id === moduleId;
  const tf = ok ? state.titleField : 'id';
  return { rows: ok ? state.rows : [], label: (r) => str(r[tf]) || r.id, ready: !!ok };
}

export function RefLink({ moduleId, id }: { moduleId: string; id: string | null }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    if (!id) return undefined;
    getRepository(moduleId)
      .then((repo) => {
        if (!alive) return;
        const row = repo.get(id);
        setLabel(row ? repo.label(row) : `${id} (deleted)`);
      })
      .catch(() => alive && setLabel(id));
    return () => {
      alive = false;
    };
  }, [moduleId, id]);
  if (!id) return <span className="muted">—</span>;
  return (
    <Link to={`/m/${moduleId}/${id}`} onClick={(e) => e.stopPropagation()}>
      {label ?? id}
    </Link>
  );
}
