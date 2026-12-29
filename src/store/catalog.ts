import { useEffect, useState } from 'react';
import { getRepository } from '../core/repository';
import { num, str } from '../core/rowutil';
import type { Row } from '../core/types';

export type Kind = 'cake' | 'chocolate' | 'pastry' | 'giftbox';

export const KINDS: { kind: Kind; module: string; label: string; plural: string; slug: string }[] = [
  { kind: 'cake', module: 'cakes', label: 'Cake', plural: 'Cakes', slug: 'cakes' },
  { kind: 'chocolate', module: 'chocolates', label: 'Chocolate', plural: 'Chocolates', slug: 'chocolates' },
  { kind: 'pastry', module: 'pastries', label: 'Pastry', plural: 'Pastries & cupcakes', slug: 'pastries' },
  { kind: 'giftbox', module: 'gift_boxes', label: 'Gift box', plural: 'Gift boxes', slug: 'gift-boxes' },
];

export const kindMeta = (k: Kind) => KINDS.find((x) => x.kind === k)!;
export const kindBySlug = (slug: string | undefined) => KINDS.find((x) => x.slug === slug);

export interface Product {
  kind: Kind;
  id: string;
  name: string;
  category: string;
  flavour: string;
  price: number;
  priceNote: string;
  rating: number;
  eggless: boolean;
  vegan: boolean;
  bestseller: boolean;
  soldOut: boolean;
  row: Row;
}

export const CAKE_WEIGHTS = [0.5, 1, 1.5, 2, 3, 4, 5];
export const CHOC_SIZES = [100, 250, 500, 1000];

export function cakeWeights(p: Product): number[] {
  const lo = num(p.row.minWeightKg) ?? 0.5;
  const hi = num(p.row.maxWeightKg) ?? 5;
  const list = CAKE_WEIGHTS.filter((w) => w >= lo && w <= Math.max(hi, lo));
  return list.length ? list : [Math.max(0.5, lo)];
}

export function cakePrice(p: Product, kg: number): number {
  const perKg = num(p.row.pricePerKg) ?? 900;
  return Math.round((perKg * kg) / 10) * 10;
}

export function chocPrice(p: Product, grams: number): number {
  const per100 = num(p.row.pricePer100g) ?? 300;
  return Math.round((per100 * grams) / 100);
}

export function toProduct(kind: Kind, row: Row): Product {
  const rating = num(row.rating) ?? 4.2;
  const base = { kind, id: row.id, name: str(row.name), rating, row, bestseller: row.bestseller === true || rating >= 4.7, eggless: row.eggless === true, vegan: row.vegan === true };
  const status = str(row.status);
  const out = status === 'Sold Out' || status === 'Discontinued' || status === 'Retired';
  if (kind === 'cake') {
    const perKg = num(row.pricePerKg) ?? 900;
    const lo = num(row.minWeightKg) ?? 0.5;
    return { ...base, category: str(row.category), flavour: str(row.flavour), price: Math.round((perKg * lo) / 10) * 10, priceNote: 'from', soldOut: out };
  }
  if (kind === 'chocolate') {
    return { ...base, category: str(row.type), flavour: str(row.flavourNotes), price: chocPrice({ row } as Product, 100), priceNote: 'per 100 g', soldOut: out || (num(row.stock) ?? 1) <= 0 };
  }
  if (kind === 'pastry') {
    return { ...base, category: str(row.category), flavour: '', price: num(row.price) ?? 100, priceNote: 'each', soldOut: out };
  }
  return { ...base, category: str(row.theme) || str(row.tier), flavour: str(row.tier), price: num(row.price) ?? 999, priceNote: '', soldOut: out || (num(row.stock) ?? 1) <= 0 };
}

let cache: Promise<Product[]> | null = null;

export function loadCatalog(): Promise<Product[]> {
  if (!cache) {
    cache = Promise.all(
      KINDS.map(async (k) => {
        const repo = await getRepository(k.module);
        return repo.rows.filter((r) => !['Discontinued', 'Retired'].includes(str(r.status))).map((r) => toProduct(k.kind, r));
      }),
    ).then((lists) => lists.flat());
    cache.catch(() => {
      cache = null;
    });
  }
  return cache;
}

export function resetCatalogCache(): void {
  cache = null;
}

export function useCatalog(): { products: Product[]; loading: boolean; error: string | null } {
  const [state, setState] = useState<{ products: Product[]; loading: boolean; error: string | null }>({ products: [], loading: true, error: null });
  useEffect(() => {
    let alive = true;
    loadCatalog()
      .then((products) => alive && setState({ products, loading: false, error: null }))
      .catch((e: unknown) => alive && setState({ products: [], loading: false, error: e instanceof Error ? e.message : String(e) }));
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

export const money = (n: number): string => `₹${Math.round(n).toLocaleString('en-IN')}`;

export type LineKind = Kind | 'custom';
export const lineLink = (kind: LineKind, id: string): string => (kind === 'custom' ? '/account/custom' : `/product/${kindMeta(kind).slug}/${id}`);
export const lineImageKind = (kind: LineKind): Kind => (kind === 'custom' ? 'cake' : kind);
