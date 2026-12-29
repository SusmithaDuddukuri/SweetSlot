import { useEffect, useState } from 'react';
import { getMeta } from '../generated/registry';
import { loadRuntime } from './runtime';
import type { ModuleMeta, ModuleRuntime } from './types';

export function useModule(id: string | undefined): { meta: ModuleMeta | undefined; runtime: ModuleRuntime | null; error: string | null } {
  const meta = id ? getMeta(id) : undefined;
  const [state, setState] = useState<{ id?: string; runtime: ModuleRuntime | null; error: string | null }>({ runtime: null, error: null });
  useEffect(() => {
    let alive = true;
    if (!id || !meta) return undefined;
    loadRuntime(id)
      .then((runtime) => alive && setState({ id, runtime, error: null }))
      .catch((e: unknown) => alive && setState({ id, runtime: null, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      alive = false;
    };
  }, [id, meta]);
  const current = state.id === id;
  return { meta, runtime: current ? state.runtime : null, error: current ? state.error : null };
}
