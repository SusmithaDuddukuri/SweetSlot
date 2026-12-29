import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRepo, useTitle } from '../core/hooks';
import { Card, PageHeader, Spinner, StatusBadge } from '../core/ui/common';
import { fmtDate, fmtMoney, num, str } from '../core/rowutil';
import type { Row } from '../core/types';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function ym(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function CalendarPage() {
  useTitle('Booking calendar');
  const { rows, loading } = useRepo('orders');
  const [month, setMonth] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const m = new Map<string, Row[]>();
    for (const r of rows) {
      const d = str(r.deliveryDate);
      if (d) m.set(d, [...(m.get(d) ?? []), r]);
    }
    return m;
  }, [rows]);

  const months = useMemo(() => [...new Set([...byDay.keys()].map((d) => d.slice(0, 7)))].sort(), [byDay]);
  if (loading) return <Spinner label="Loading bookings…" />;

  const current = ym(new Date());
  const active = month ?? (months.includes(current) ? current : months[months.length - 1] ?? current);
  const [y, m] = active.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const total = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => `${active}-${String(i + 1).padStart(2, '0')}`)];
  const shift = (delta: number) => {
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(ym(d));
    setPicked(null);
  };
  const dayOrders = picked ? byDay.get(picked) ?? [] : [];
  const monthCount = [...byDay.entries()].filter(([d]) => d.startsWith(active)).reduce((a, [, v]) => a + v.length, 0);
  const maxDay = Math.max(1, ...cells.map((c) => (c ? byDay.get(c)?.length ?? 0 : 0)));

  return (
    <>
      <PageHeader title="Booking calendar" icon="📅" subtitle="Deliveries and pickups by day. Click a day to see its orders." crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Tools' }, { label: 'Calendar' }]} actions={<Link className="btn btn-primary" to="/m/orders/new">+ New order</Link>} />
      <div className="cal-layout">
        <Card
          title={first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          actions={
            <>
              <span className="muted">{monthCount} bookings</span>
              <button type="button" className="btn btn-sm" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
              <button type="button" className="btn btn-sm" onClick={() => setMonth(null)}>Today</button>
              <button type="button" className="btn btn-sm" onClick={() => shift(1)} aria-label="Next month">›</button>
            </>
          }
        >
          <div className="cal-grid">
            {DAYS.map((d) => <div key={d} className="cal-head">{d}</div>)}
            {cells.map((c, i) => {
              const n = c ? byDay.get(c)?.length ?? 0 : 0;
              return c ? (
                <button type="button" key={c} className={`cal-day ${picked === c ? 'on' : ''}`} onClick={() => setPicked(c)} style={{ background: n ? `color-mix(in srgb, var(--accent) ${Math.round((n / maxDay) * 55) + 8}%, var(--panel))` : undefined }} aria-label={`${c}: ${n} bookings`}>
                  <span className="cal-num">{Number(c.slice(8))}</span>
                  {n > 0 && <span className="cal-count">{n}</span>}
                </button>
              ) : (
                <div key={`e${i}`} />
              );
            })}
          </div>
        </Card>
        <Card title={picked ? fmtDate(picked) : 'Pick a day'} actions={picked ? <span className="muted">{dayOrders.length} orders</span> : undefined}>
          {!picked ? (
            <p className="muted">Select a date to list its bookings.</p>
          ) : dayOrders.length === 0 ? (
            <p className="muted">No bookings on this day.</p>
          ) : (
            <ul className="plain-list">
              {dayOrders.slice(0, 25).map((o) => (
                <li key={o.id} className="alloc-row">
                  <div>
                    <Link to={`/m/orders/${o.id}`}>{str(o.reference)}</Link>
                    <div className="muted">{str(o.occasion)} · {str(o.slot)} · {fmtMoney(num(o.total) ?? 0)}</div>
                  </div>
                  <StatusBadge value={str(o.status)} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
