import { useMemo } from 'react';
import type { FieldStat, ModuleMeta, ModuleRuntime, Row } from '../types';
import { BarList, Columns, Donut, LineChart } from '../ui/charts';
import { Card, Kpi } from '../ui/common';
import { fmtDec, fmtInt, fmtMoney } from '../rowutil';

function StatCard({ stat }: { stat: FieldStat }) {
  const money = stat.type === 'money';
  const fmt = (n: number) => (money ? fmtMoney(n) : fmtDec(n));
  const numeric = ['int', 'number', 'money', 'percent', 'lat', 'lng'].includes(stat.type);
  return (
    <Card title={stat.label} actions={<span className="muted">{stat.count} values · {stat.missing} missing</span>}>
      {stat.type === 'enum' || stat.type === 'bool' ? (
        <Donut data={stat.buckets} />
      ) : stat.type === 'ref' || stat.type === 'text' || stat.type === 'longtext' || stat.type === 'email' || stat.type === 'phone' ? (
        <>
          <p className="muted">{stat.distinct} distinct values</p>
          <BarList data={stat.buckets.slice(0, 6)} format={fmtInt} />
        </>
      ) : numeric ? (
        <>
          <dl className="stat-grid">
            <div><dt>Min</dt><dd>{stat.min === undefined ? '—' : fmt(stat.min)}</dd></div>
            <div><dt>Median</dt><dd>{stat.median === undefined ? '—' : fmt(stat.median)}</dd></div>
            <div><dt>Mean</dt><dd>{stat.mean === undefined ? '—' : fmt(stat.mean)}</dd></div>
            <div><dt>Max</dt><dd>{stat.max === undefined ? '—' : fmt(stat.max)}</dd></div>
            {stat.sum !== undefined && stat.type !== 'lat' && stat.type !== 'lng' && stat.type !== 'percent' && <div><dt>Total</dt><dd>{fmt(stat.sum)}</dd></div>}
          </dl>
          <Columns data={stat.buckets} />
        </>
      ) : (
        <LineChart points={stat.series} />
      )}
    </Card>
  );
}

export function AnalyticsView({ meta, runtime, rows }: { meta: ModuleMeta; runtime: ModuleRuntime; rows: Row[] }) {
  const stats = useMemo(() => meta.fields.map((f) => runtime.kit[f.key]?.stat(rows)).filter((s): s is FieldStat => !!s), [meta, runtime, rows]);
  const statusStat = stats.find((s) => s.key === meta.statusField);
  const created = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r.createdAt.slice(0, 7), (m.get(r.createdAt.slice(0, 7)) ?? 0) + 1);
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([x, y]) => ({ x, y }));
  }, [rows]);
  const money = stats.filter((s) => s.type === 'money' && s.sum !== undefined);

  return (
    <div className="analytics">
      <div className="kpi-row">
        <Kpi label={`Total ${meta.title.toLowerCase()}`} value={fmtInt(rows.length)} />
        {statusStat && statusStat.buckets.slice(0, 3).map((b) => <Kpi key={b.label} label={b.label} value={fmtInt(b.value)} hint={`${rows.length ? Math.round((b.value / rows.length) * 100) : 0}% of total`} />)}
        {money.slice(0, 2).map((s) => <Kpi key={s.key} label={`Total ${s.label.toLowerCase()}`} value={fmtMoney(s.sum ?? 0)} />)}
      </div>
      <Card title="Records added over time">
        <LineChart points={created} />
      </Card>
      <div className="grid-2">
        {stats.map((s) => (
          <StatCard key={s.key} stat={s} />
        ))}
      </div>
    </div>
  );
}
