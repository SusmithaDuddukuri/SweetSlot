import type { ModuleRuntime } from './types';

const loaders = import.meta.glob<{ default: ModuleRuntime }>('../modules/*/index.ts');
const cache = new Map<string, Promise<ModuleRuntime>>();

export function loadRuntime(id: string): Promise<ModuleRuntime> {
  let p = cache.get(id);
  if (!p) {
    const loader = loaders[`../modules/${id}/index.ts`];
    if (!loader) return Promise.reject(new Error(`Unknown module "${id}"`));
    p = loader().then((m) => m.default);
    cache.set(id, p);
  }
  return p;
}
