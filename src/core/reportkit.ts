import type { ReportTable, Row } from './types';
import { median, monthKey, num, str } from './rowutil';

const pct = (n: number, total: number): number => (total ? Math.round((n / total) * 1000) / 10 : 0);
const round2 = (n: number): number => Math.round(n * 100) / 100;

export function overview(rows: Row[], fields: { key: string; label: string; required: boolean }[]): ReportTable {
  return {
    columns: ['Field', 'Filled', 'Missing', 'Completeness %'],
    rows: fields.map((f) => {
      const filled = rows.filter((r) => {
        const v = r[f.key];
        return v !== null && v !== undefined && String(v).trim() !== '';
      }).length;
      return [f.label, filled, rows.length - filled, pct(filled, rows.length)];
    }),
    note: `${rows.length} records in total.`,
  };
}

export function groupCount(rows: Row[], key: string, label: string, order?: readonly string[]): ReportTable {
  const m = new Map<string, number>();
  for (const r of rows) m.set(str(r[key]) || '(blank)', (m.get(str(r[key]) || '(blank)') ?? 0) + 1);
  let keys = [...m.keys()];
  keys = order ? [...order.filter((o) => m.has(o)), ...keys.filter((k) => !order.includes(k))] : keys.sort((a, b) => (m.get(b) ?? 0) - (m.get(a) ?? 0));
  return { columns: [label, 'Records', 'Share %'], rows: keys.map((k) => [k, m.get(k) ?? 0, pct(m.get(k) ?? 0, rows.length)]) };
}

export function groupAgg(rows: Row[], groupKey: string, valueKey: string, groupLabel: string, valueLabel: string, agg: 'avg' | 'sum' | 'max', order?: readonly string[]): ReportTable {
  const m = new Map<string, number[]>();
  for (const r of rows) {
    const v = num(r[valueKey]);
    if (v === null) continue;
    const k = str(r[groupKey]) || '(blank)';
    const arr = m.get(k);
    if (arr) arr.push(v);
    else m.set(k, [v]);
  }
  const calc = (a: number[]) => (agg === 'sum' ? a.reduce((x, y) => x + y, 0) : agg === 'max' ? Math.max(...a) : a.reduce((x, y) => x + y, 0) / a.length);
  let keys = [...m.keys()];
  keys = order ? [...order.filter((o) => m.has(o)), ...keys.filter((k) => !order.includes(k))] : keys.sort((a, b) => calc(m.get(b) ?? [0]) - calc(m.get(a) ?? [0]));
  const word = agg === 'avg' ? 'Average' : agg === 'sum' ? 'Total' : 'Maximum';
  return { columns: [groupLabel, 'Records', `${word} ${valueLabel}`], rows: keys.map((k) => [k, m.get(k)?.length ?? 0, round2(calc(m.get(k) ?? [0]))]) };
}

export function topN(rows: Row[], valueKey: string, titleKey: string, valueLabel: string, titleLabel: string, n = 10, dir: 'desc' | 'asc' = 'desc'): ReportTable {
  const list = rows
    .map((r) => ({ r, v: num(r[valueKey]) }))
    .filter((x): x is { r: Row; v: number } => x.v !== null)
    .sort((a, b) => (dir === 'desc' ? b.v - a.v : a.v - b.v))
    .slice(0, n);
  return { columns: ['#', titleLabel, valueLabel], rows: list.map((x, i) => [i + 1, str(x.r[titleKey]) || x.r.id, x.v]) };
}

export function distribution(rows: Row[], key: string, label: string): ReportTable {
  const v = rows.map((r) => num(r[key])).filter((x): x is number => x !== null).sort((a, b) => a - b);
  if (v.length === 0) return { columns: ['Statistic', label], rows: [], note: 'No numeric values.' };
  const q = (p: number) => v[Math.min(v.length - 1, Math.floor(p * (v.length - 1)))];
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return {
    columns: ['Statistic', label],
    rows: [
      ['Count', v.length],
      ['Minimum', v[0]],
      ['25th percentile', q(0.25)],
      ['Median', median(v)],
      ['Mean', round2(mean)],
      ['75th percentile', q(0.75)],
      ['90th percentile', q(0.9)],
      ['Maximum', v[v.length - 1]],
    ],
  };
}

export function monthlyTable(rows: Row[], dateKey: string, label: string): ReportTable {
  const m = new Map<string, number>();
  for (const r of rows) {
    const d = str(r[dateKey]);
    if (d) m.set(monthKey(d), (m.get(monthKey(d)) ?? 0) + 1);
  }
  const keys = [...m.keys()].sort();
  let run = 0;
  return { columns: [`${label} (month)`, 'Records', 'Cumulative'], rows: keys.map((k) => [k, m.get(k) ?? 0, (run += m.get(k) ?? 0)]) };
}

export function crossTab(rows: Row[], aKey: string, bKey: string, aLabel: string, bLabel: string, aOpts: readonly string[], bOpts: readonly string[]): ReportTable {
  const grid = new Map<string, number>();
  for (const r of rows) grid.set(`${str(r[aKey])}|${str(r[bKey])}`, (grid.get(`${str(r[aKey])}|${str(r[bKey])}`) ?? 0) + 1);
  return {
    columns: [`${aLabel} \\ ${bLabel}`, ...bOpts, 'Total'],
    rows: aOpts.map((a) => {
      const cells = bOpts.map((b) => grid.get(`${a}|${b}`) ?? 0);
      return [a, ...cells, cells.reduce((x, y) => x + y, 0)];
    }),
  };
}

export function oldest(rows: Row[], dateKey: string, titleKey: string, dateLabel: string, n = 10): ReportTable {
  const list = rows
    .filter((r) => str(r[dateKey]) !== '')
    .sort((a, b) => str(a[dateKey]).localeCompare(str(b[dateKey])))
    .slice(0, n);
  return { columns: ['#', 'Record', dateLabel], rows: list.map((r, i) => [i + 1, str(r[titleKey]) || r.id, str(r[dateKey])]) };
}

export function missingValues(rows: Row[], key: string, titleKey: string, label: string, n = 25): ReportTable {
  const list = rows.filter((r) => str(r[key]).trim() === '');
  return {
    columns: ['Record', `Missing ${label}`],
    rows: list.slice(0, n).map((r) => [str(r[titleKey]) || r.id, 'blank']),
    note: `${list.length} of ${rows.length} records have no ${label.toLowerCase()}.`,
  };
}

export function recentlyUpdated(rows: Row[], titleKey: string, n = 15): ReportTable {
  const list = [...rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, n);
  return { columns: ['Record', 'Last updated'], rows: list.map((r) => [str(r[titleKey]) || r.id, r.updatedAt.slice(0, 10)]) };
}
