import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Kind } from './catalog';

export interface CartLine {
  key: string;
  kind: Kind | 'custom';
  id: string;
  name: string;
  option: string;
  unitPrice: number;
  qty: number;
  note?: string;
}

const KEY = 'sweetslot:v1:cart';

interface CartApi {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add(line: Omit<CartLine, 'key'>): void;
  setQty(key: string, qty: number): void;
  remove(key: string): void;
  clear(): void;
}

const Ctx = createContext<CartApi | null>(null);

export function useCart(): CartApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart must be used inside <CartProvider>');
  return v;
}

function load(): CartLine[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]') as CartLine[];
    return Array.isArray(parsed) ? parsed.filter((l) => l && typeof l.key === 'string' && l.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const add = useCallback((line: Omit<CartLine, 'key'>) => {
    const key = `${line.kind}:${line.id}:${line.option}:${line.note ?? ''}`;
    setLines((cur) => {
      const i = cur.findIndex((l) => l.key === key);
      if (i >= 0) return cur.map((l, j) => (j === i ? { ...l, qty: Math.min(50, l.qty + line.qty) } : l));
      return [...cur, { ...line, key }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((cur) => (qty <= 0 ? cur.filter((l) => l.key !== key) : cur.map((l) => (l.key === key ? { ...l, qty: Math.min(50, qty) } : l))));
  }, []);

  const remove = useCallback((key: string) => setLines((cur) => cur.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartApi>(
    () => ({
      lines,
      count: lines.reduce((a, l) => a + l.qty, 0),
      subtotal: lines.reduce((a, l) => a + l.qty * l.unitPrice, 0),
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, add, setQty, remove, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
