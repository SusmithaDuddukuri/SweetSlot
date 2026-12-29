import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { getRepository, type Repository } from './repository';
import type { Row } from './types';

const EMPTY: Row[] = [];
const noopUnsub = () => {};

export interface RepoState {
  repo: Repository | null;
  rows: Row[];
  loading: boolean;
  error: string | null;
}

export function useRepo(moduleId: string | undefined): RepoState {
  const [state, setState] = useState<{ id: string | undefined; repo: Repository | null; error: string | null }>({
    id: moduleId,
    repo: null,
    error: null,
  });

  useEffect(() => {
    let alive = true;
    if (!moduleId) return undefined;
    getRepository(moduleId)
      .then((repo) => {
        if (alive) setState({ id: moduleId, repo, error: null });
      })
      .catch((e: unknown) => {
        if (alive) setState({ id: moduleId, repo: null, error: e instanceof Error ? e.message : String(e) });
      });
    return () => {
      alive = false;
    };
  }, [moduleId]);

  const repo = state.id === moduleId ? state.repo : null;
  const error = state.id === moduleId ? state.error : null;
  const subscribe = useCallback((cb: () => void) => (repo ? repo.subscribe(cb) : noopUnsub), [repo]);
  const version = useSyncExternalStore(
    subscribe,
    () => (repo ? repo.version : -1),
    () => -1,
  );
  const rows = useMemo(() => (repo ? repo.rows : EMPTY), [repo, version]); // eslint-disable-line react-hooks/exhaustive-deps
  return { repo, rows, loading: !repo && !error, error };
}

export function useDebounced<T>(value: T, ms = 200): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function useTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · SweetSlot`;
  }, [title]);
}
