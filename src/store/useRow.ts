import { useEffect, useState } from 'react';
import { getRepository } from '../core/repository';
import type { Row } from '../core/types';

export function useRow(moduleId: string, id: string | undefined): { row: Row | undefined; loading: boolean; reload: () => void } {
  const [state, setState] = useState<{ row: Row | undefined; loading: boolean }>({ row: undefined, loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    getRepository(moduleId)
      .then((repo) => alive && setState({ row: repo.rows.find((r) => r.id === id), loading: false }))
      .catch(() => alive && setState({ row: undefined, loading: false }));
    return () => {
      alive = false;
    };
  }, [moduleId, id, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}
