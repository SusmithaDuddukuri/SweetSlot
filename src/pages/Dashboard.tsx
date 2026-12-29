import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useRepo, useTitle } from '../core/hooks';
import { BarList, Donut, LineChart } from '../core/ui/charts';
import { Card, Kpi, PageHeader, Spinner, StatusBadge } from '../core/ui/common';
import { fmtDate, fmtInt, fmtMoney, num, str } from '../core/rowutil';
import { isClosedStatus } from '../core/tone';
import type { Row } from '../core/types';

const STATUS_ORDER = ['Placed', 'Confirmed', 'Baking', 'Ready', 'Out for Delivery', 'Delivered', 'Cancelled'];

function countBy(rows: Row[], key: string): { label: string; value: number }[] {
  const m = new Map<string, number>();
  for (const r of rows) m.set(str(r[key]) || 'Unknown', (m.get(str(r[key]) || 'Unknown') ?? 0) + 1);
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

export default function Dashboard() {
  useTitle('Sales dashboard');
  const orders = useRepo('orders');
  const stores = useRepo('stores');
  const customCakes = useRepo('custom_cakes');
  const reviews = useRepo('reviews');
  const subs = useRepo('subscriptions');
  const complaints = useRepo('complaints');
  const loading = [orders, stores, customCakes, reviews, subs, complaints].some((r) => r.loading);

  const d = useMemo(() => {
    const open = orders.rows.filter((r) => !isClosedStatus(str(r.status)));
    const delivered = orders.rows.filter((r) => str(r.status) === 'Delivered');
    const revenue = delivered.reduce((a, r) => a + (num(r.total) ?? 0), 0);
    const avg = delivered.length ? revenue / delivered.length : 0;
    const byStatus = STATUS_ORDER.map((label) => ({ label, value: orders.rows.filter((r) => str(r.status) === label).length }));
    const byOccasion = countBy(orders.rows, 'occasion').slice(0, 8);
    const storeName = new Map(stores.rows.map((s) => [s.id, str(s.name)]));
    const rev = new Map<string, number>();
    for (const r of delivered) {
      const k = storeName.get(str(r.store)) ?? 'Online';
      rev.set(k, (rev.get(k) ?? 0) + (num(r.total) ?? 0));
    }
    const topStores = [...rev.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 7);
    const monthly = new Map<string, number>();
    for (const r of delivered) {
      const k = str(r.orderDate).slice(0, 7);
      if (k) monthly.set(k, (monthly.get(k) ?? 0) + (num(r.total) ?? 0));
    }
    const trend = [...monthly.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([x, y]) => ({ x, y }));
    const recent = [...orders.rows].sort((a, b) => str(b.orderDate).localeCompare(str(a.orderDate))).slice(0, 8);
    const pendingCustom = customCakes.rows.filter((r) => ['Submitted', 'Quoted'].includes(str(r.status))).length;
    const ratings = reviews.rows.map((r) => num(r.rating)).filter((x): x is number => x !== null);
    const rating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    const activeSubs = subs.rows.filter((r) => str(r.status) === 'Active').length;
    const openComplaints = complaints.rows.filter((r) => ['Open', 'Investigating', 'Escalated'].includes(str(r.status))).length;
    return { open, revenue, avg, byStatus, byOccasion, topStores, trend, recent, pendingCustom, rating, activeSubs, openComplaints };
  }, [orders.rows, stores.rows, customCakes.rows, reviews.rows, subs.rows, complaints.rows]);

  return (
    <>
      <PageHeader
        title="Sales dashboard"
        icon="🍰"
        subtitle="Bookings, revenue and customer sentiment across every store."
        actions={
          <>
            <Link className="btn" to="/tools/calendar">Booking calendar</Link>
            <Link className="btn btn-primary" to="/tools/quote">Build a quote</Link>
          </>
        }
      />
      {loading ? (
        <Spinner label="Loading sales picture…" />
      ) : (
        <>
          <div className="kpi-row">
            <Kpi label="Open orders" value={fmtInt(d.open.length)} hint={`${fmtInt(orders.rows.length)} in total`} tone="info" to="/m/orders" />
            <Kpi label="Delivered revenue" value={fmtMoney(d.revenue)} hint={`avg ${fmtMoney(d.avg)} per order`} tone="ok" to="/m/orders?view=analytics" />
            <Kpi label="Custom cakes awaiting" value={fmtInt(d.pendingCustom)} hint="submitted or quoted" tone={d.pendingCustom ? 'warn' : 'ok'} to="/m/custom_cakes" />
            <Kpi label="Active subscriptions" value={fmtInt(d.activeSubs)} tone="info" to="/m/subscriptions" />
            <Kpi label="Average review" value={`${d.rating.toFixed(2)} ★`} hint={`${fmtInt(reviews.rows.length)} reviews`} tone={d.rating >= 4 ? 'ok' : 'warn'} to="/m/reviews" />
            <Kpi label="Open complaints" value={fmtInt(d.openComplaints)} tone={d.openComplaints > 20 ? 'danger' : 'warn'} to="/m/complaints" />
          </div>
          <div className="grid-3">
            <Card title="Orders by status"><Donut data={d.byStatus} /></Card>
            <Card title="Orders by occasion"><BarList data={d.byOccasion} format={fmtInt} /></Card>
            <Card title="Top stores by delivered revenue"><BarList data={d.topStores} format={fmtMoney} /></Card>
          </div>
          <Card title="Delivered revenue per month"><LineChart points={d.trend} format={fmtMoney} /></Card>
          <Card title="Latest orders" actions={<Link to="/m/orders">View all</Link>}>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr><th>Order</th><th>Occasion</th><th>Status</th><th>Delivery</th><th>Total</th><th>Ordered</th></tr>
                </thead>
                <tbody>
                  {d.recent.map((r) => (
                    <tr key={r.id}>
                      <td><Link to={`/m/orders/${r.id}`}>{str(r.reference)}</Link></td>
                      <td>{str(r.occasion)}</td>
                      <td><StatusBadge value={str(r.status)} /></td>
                      <td>{fmtDate(str(r.deliveryDate))}</td>
                      <td className="num">{fmtMoney(num(r.total) ?? 0)}</td>
                      <td>{fmtDate(str(r.orderDate))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </>
  );
}
