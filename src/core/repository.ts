import { getMeta } from '../generated/registry';
import { loadRuntime } from './runtime';
import type { FieldDef, ModuleMeta, ModuleRuntime, Row, Scalar } from './types';
import { str } from './rowutil';

interface Overlay {
  created: Row[];
  updated: Record<string, Row>;
  deleted: string[];
}

export const STORAGE_PREFIX = 'sweetslot:v1:';
const dataKey = (id: string) => `${STORAGE_PREFIX}data:${id}`;
const countKey = (id: string) => `${STORAGE_PREFIX}count:${id}`;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* quota or unavailable */
  }
}

function safeRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function emptyOverlay(): Overlay {
  return { created: [], updated: {}, deleted: [] };
}

function readOverlay(id: string): Overlay {
  const raw = safeGet(dataKey(id));
  if (!raw) return emptyOverlay();
  try {
    const p = JSON.parse(raw) as Partial<Overlay>;
    return { created: p.created ?? [], updated: p.updated ?? {}, deleted: p.deleted ?? [] };
  } catch {
    return emptyOverlay();
  }
}

export function defaultValue(f: FieldDef): Scalar {
  switch (f.type) {
    case 'enum':
      return f.options?.[0] ?? '';
    case 'bool':
      return false;
    case 'int':
    case 'number':
    case 'money':
    case 'percent':
      return f.min ?? 0;
    case 'date':
      return new Date().toISOString().slice(0, 10);
    case 'lat':
      return 20.5937;
    case 'lng':
      return 78.9629;
    case 'ref':
      return null;
    default:
      return '';
  }
}

export function blankRow(meta: ModuleMeta): Row {
  const row: Row = { id: '', createdAt: '', updatedAt: '' };
  for (const f of meta.fields) row[f.key] = defaultValue(f);
  return row;
}

let uid = 0;

export class Repository {
  readonly meta: ModuleMeta;
  readonly runtime: ModuleRuntime;
  version = 0;
  rows: Row[] = [];
  private seed: Row[];
  private overlay: Overlay;
  private listeners = new Set<() => void>();
  private byId = new Map<string, Row>();
  private searchCache: { version: number; index: string[] } | null = null;

  constructor(meta: ModuleMeta, runtime: ModuleRuntime, seed: Row[]) {
    this.meta = meta;
    this.runtime = runtime;
    this.seed = seed;
    this.overlay = readOverlay(meta.id);
    this.rebuild();
  }

  private rebuild(): void {
    const del = new Set(this.overlay.deleted);
    const out: Row[] = [];
    for (const r of this.seed) {
      if (del.has(r.id)) continue;
      out.push(this.overlay.updated[r.id] ?? r);
    }
    for (const r of this.overlay.created) if (!del.has(r.id)) out.push(r);
    this.rows = out;
    this.byId = new Map(out.map((r) => [r.id, r]));
    this.version += 1;
    this.searchCache = null;
  }

  private commit(): void {
    safeSet(dataKey(this.meta.id), JSON.stringify(this.overlay));
    this.rebuild();
    safeSet(countKey(this.meta.id), String(this.rows.length));
    for (const l of this.listeners) l();
  }

  subscribe = (cb: () => void): (() => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };

  get(id: string): Row | undefined {
    return this.byId.get(id);
  }

  indexOf(id: string): number {
    return this.rows.findIndex((r) => r.id === id);
  }

  create(partial: Partial<Row>): Row {
    const now = new Date().toISOString();
    uid += 1;
    const row: Row = {
      ...blankRow(this.meta),
      ...(partial as Row),
      id: `${this.meta.id}-u${Date.now().toString(36)}${uid}`,
      createdAt: now,
      updatedAt: now,
    };
    this.overlay.created.push(row);
    this.commit();
    return row;
  }

  update(id: string, patch: Partial<Row>): Row | undefined {
    const current = this.byId.get(id);
    if (!current) return undefined;
    const next: Row = { ...current, ...(patch as Row), id, createdAt: current.createdAt, updatedAt: new Date().toISOString() };
    const ci = this.overlay.created.findIndex((r) => r.id === id);
    if (ci >= 0) this.overlay.created[ci] = next;
    else this.overlay.updated[id] = next;
    this.commit();
    return next;
  }

  remove(id: string): void {
    this.removeMany([id]);
  }

  removeMany(ids: string[]): void {
    const set = new Set(ids);
    this.overlay.created = this.overlay.created.filter((r) => !set.has(r.id));
    for (const id of ids) {
      delete this.overlay.updated[id];
      if (this.seed.some((r) => r.id === id) && !this.overlay.deleted.includes(id)) this.overlay.deleted.push(id);
    }
    this.commit();
  }

  searchIndex(): string[] {
    if (this.searchCache && this.searchCache.version === this.version) return this.searchCache.index;
    const textFields = this.meta.fields.filter((f) => ['text', 'longtext', 'enum', 'email', 'phone'].includes(f.type));
    const index = this.rows.map((r) => textFields.map((f) => str(r[f.key])).join(' ').toLowerCase() + ' ' + r.id.toLowerCase());
    this.searchCache = { version: this.version, index };
    return index;
  }

  label(row: Row | undefined): string {
    if (!row) return '';
    return str(row[this.meta.titleField]) || row.id;
  }
}

const repos = new Map<string, Promise<Repository>>();
const loaded = new Map<string, Repository>();

export function getRepository(id: string): Promise<Repository> {
  let p = repos.get(id);
  if (!p) {
    const meta = getMeta(id);
    if (!meta) return Promise.reject(new Error(`Unknown module "${id}"`));
    p = loadRuntime(id).then(async (runtime) => {
      const seed = await runtime.loadSeed();
      const repo = new Repository(meta, runtime, seed);
      loaded.set(id, repo);
      return repo;
    });
    repos.set(id, p);
    p.catch(() => repos.delete(id));
  }
  return p;
}

export function peekRepository(id: string): Repository | undefined {
  return loaded.get(id);
}

export function moduleCount(id: string): number {
  const repo = loaded.get(id);
  if (repo) return repo.rows.length;
  const stored = Number(safeGet(countKey(id)));
  if (Number.isFinite(stored) && stored > 0) return stored;
  return getMeta(id)?.seedCount ?? 0;
}

export function clearAllLocalData(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach(safeRemove);
  } catch {
    /* ignore */
  }
}

export function exportAllLocalData(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX + 'data:')) {
        out[k] = JSON.parse(localStorage.getItem(k) ?? 'null');
      }
    }
  } catch {
    /* ignore */
  }
  return out;
}

export function importLocalData(data: Record<string, unknown>): number {
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    if (k.startsWith(STORAGE_PREFIX + 'data:') && v && typeof v === 'object') {
      safeSet(k, JSON.stringify(v));
      n += 1;
    }
  }
  return n;
}
