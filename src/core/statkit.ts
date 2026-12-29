import type { FieldStat, FieldType, Scalar } from './types';
import { median, monthKey, num, str } from './rowutil';

const blank = (key: string, label: string, type: FieldType): FieldStat => ({ key, label, type, count: 0, missing: 0, distinct: 0, buckets: [], series: [] });

function frequency(values: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return m;
}

export function textStat(key: string, label: string, type: FieldType, values: Scalar[]): FieldStat {
  const s = blank(key, label, type);
  const present = values.map(str).filter((v) => v.trim() !== '');
  s.count = present.length;
  s.missing = values.length - present.length;
  const freq = frequency(present);
  s.distinct = freq.size;
  s.buckets = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([label, value]) => ({ label, value }));
  return s;
}

export function numberStat(key: string, label: string, type: FieldType, values: Scalar[]): FieldStat {
  const s = blank(key, label, type);
  const nums = values.map(num).filter((n): n is number => n !== null);
  s.count = nums.length;
  s.missing = values.length - nums.length;
  s.distinct = new Set(nums).size;
  if (nums.length === 0) return s;
  const sorted = [...nums].sort((a, b) => a - b);
  s.min = sorted[0];
  s.max = sorted[sorted.length - 1];
  s.sum = nums.reduce((a, b) => a + b, 0);
  s.mean = s.sum / nums.length;
  s.median = median(sorted);
  const bins = 10;
  const span = s.max - s.min || 1;
  const counts = new Array<number>(bins).fill(0);
  for (const n of nums) counts[Math.min(bins - 1, Math.floor(((n - s.min) / span) * bins))] += 1;
  s.buckets = counts.map((value, i) => ({ label: `${(s.min! + (span / bins) * i).toFixed(1)}`, value }));
  return s;
}

export function dateStat(key: string, label: string, values: Scalar[]): FieldStat {
  const s = blank(key, label, 'date');
  const present = values.map(str).filter((v) => v !== '');
  s.count = present.length;
  s.missing = values.length - present.length;
  s.distinct = new Set(present).size;
  const freq = frequency(present.map(monthKey));
  s.series = [...freq.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([x, y]) => ({ x, y }));
  s.buckets = s.series.map((p) => ({ label: p.x, value: p.y }));
  return s;
}

export function enumStat(key: string, label: string, options: readonly string[], values: Scalar[]): FieldStat {
  const s = blank(key, label, 'enum');
  const present = values.map(str).filter((v) => v !== '');
  s.count = present.length;
  s.missing = values.length - present.length;
  const freq = frequency(present);
  s.distinct = freq.size;
  s.buckets = options.map((o) => ({ label: o, value: freq.get(o) ?? 0 })).filter((b) => b.value > 0);
  return s;
}

export function boolStat(key: string, label: string, values: Scalar[]): FieldStat {
  const s = blank(key, label, 'bool');
  const yes = values.filter((v) => v === true).length;
  s.count = values.length;
  s.distinct = yes > 0 && yes < values.length ? 2 : values.length ? 1 : 0;
  s.buckets = [
    { label: 'Yes', value: yes },
    { label: 'No', value: values.length - yes },
  ];
  return s;
}

export function refStat(key: string, label: string, values: Scalar[]): FieldStat {
  const s = textStat(key, label, 'ref', values);
  return s;
}
