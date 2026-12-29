import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRepo, useTitle } from '../core/hooks';
import { Card, PageHeader, Spinner } from '../core/ui/common';
import { useFeedback } from '../core/ui/feedback';
import { buildQuote, DESIGN_LABEL, type Design, type DeliveryType } from '../core/quote';
import { fmtInt, num, str } from '../core/rowutil';

export default function QuotePage() {
  useTitle('Cake quote builder');
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const cakes = useRepo('cakes');
  const customers = useRepo('customers');
  const orders = useRepo('orders');
  const stores = useRepo('stores');

  const [cakeId, setCakeId] = useState('');
  const [weight, setWeight] = useState(1.5);
  const [tiers, setTiers] = useState(1);
  const [design, setDesign] = useState<Design>('simple');
  const [eggless, setEggless] = useState(false);
  const [sugarFree, setSugarFree] = useState(false);
  const [rush, setRush] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryType>('Home Delivery');
  const [customerId, setCustomerId] = useState('');
  const [storeId, setStoreId] = useState('');
  const [date, setDate] = useState(() => new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10));
  const [occasion, setOccasion] = useState('Birthday');

  const cake = cakes.rows.find((c) => c.id === cakeId) ?? cakes.rows.find((c) => str(c.status) === 'Available') ?? cakes.rows[0];
  const pricePerKg = cake ? num(cake.pricePerKg) ?? 900 : 900;
  const quote = useMemo(() => buildQuote({ weightKg: weight, tiers, design, eggless, sugarFree, rush, delivery, pricePerKg }), [weight, tiers, design, eggless, sugarFree, rush, delivery, pricePerKg]);

  if ([cakes, customers, orders, stores].some((r) => r.loading)) return <Spinner label="Loading catalogue…" />;

  const occasions = orders.repo?.meta.fields.find((f) => f.key === 'occasion')?.options ?? ['Birthday'];

  const createOrder = () => {
    if (!orders.repo) return;
    const row = orders.repo.create({
      reference: `ORD-${Date.now().toString(36).toUpperCase()}`,
      customer: customerId || null,
      store: storeId || null,
      status: 'Placed',
      orderDate: new Date().toISOString().slice(0, 10),
      deliveryDate: date,
      deliveryType: delivery,
      occasion,
      items: 1,
      total: quote.total,
      advancePaid: 0,
      paymentStatus: 'Unpaid',
      slot: '12pm-3pm',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      lat: 12.9716,
      lng: 77.5946,
      notes: `${cake ? str(cake.name) : 'Custom cake'}, ${weight} kg, ${tiers} tier(s), ${DESIGN_LABEL[design]}${eggless ? ', eggless' : ''}${sugarFree ? ', sugar-free' : ''}`,
    });
    toast(`Order ${str(row.reference)} created`);
    navigate(`/m/orders/${row.id}`);
  };

  return (
    <>
      <PageHeader title="Cake quote builder" icon="🧮" subtitle="Price a custom cake instantly and turn the quote into a booking." crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Tools' }, { label: 'Quote builder' }]} />
      <div className="grid-2">
        <Card title="Cake details">
          <div className="form-grid">
            <div className="control">
              <label htmlFor="q-cake">Base cake</label>
              <select id="q-cake" value={cake?.id ?? ''} onChange={(e) => setCakeId(e.target.value)}>
                {cakes.rows.slice(0, 120).map((c) => (
                  <option key={c.id} value={c.id}>
                    {str(c.name)} · ₹{fmtInt(num(c.pricePerKg) ?? 0)}/kg
                  </option>
                ))}
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-weight">Weight (kg)</label>
              <input id="q-weight" type="number" min={0.5} max={15} step={0.5} value={weight} onChange={(e) => setWeight(Math.max(0.5, Number(e.target.value) || 0.5))} />
            </div>
            <div className="control">
              <label htmlFor="q-tiers">Tiers</label>
              <select id="q-tiers" value={tiers} onChange={(e) => setTiers(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-design">Decoration</label>
              <select id="q-design" value={design} onChange={(e) => setDesign(e.target.value as Design)}>
                {(Object.keys(DESIGN_LABEL) as Design[]).map((d) => (
                  <option key={d} value={d}>{DESIGN_LABEL[d]}</option>
                ))}
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-delivery">Delivery</label>
              <select id="q-delivery" value={delivery} onChange={(e) => setDelivery(e.target.value as DeliveryType)}>
                <option>Pickup</option>
                <option>Home Delivery</option>
                <option>Courier</option>
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-date">Delivery date</label>
              <input id="q-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="control">
              <label htmlFor="q-occasion">Occasion</label>
              <select id="q-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                {occasions.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-customer">Customer</label>
              <select id="q-customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">— walk-in —</option>
                {customers.rows.slice(0, 200).map((c) => <option key={c.id} value={c.id}>{str(c.name)}</option>)}
              </select>
            </div>
            <div className="control">
              <label htmlFor="q-store">Store</label>
              <select id="q-store" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
                <option value="">— any —</option>
                {stores.rows.slice(0, 200).map((s) => <option key={s.id} value={s.id}>{str(s.name)}</option>)}
              </select>
            </div>
          </div>
          <div className="check-group">
            <label><input type="checkbox" checked={eggless} onChange={(e) => setEggless(e.target.checked)} /> Eggless</label>
            <label><input type="checkbox" checked={sugarFree} onChange={(e) => setSugarFree(e.target.checked)} /> Sugar-free</label>
            <label><input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} /> Rush (under 24h)</label>
          </div>
        </Card>
        <Card title="Price breakdown">
          <table className="table">
            <tbody>
              {quote.lines.map((l) => (
                <tr key={l.label} style={{ cursor: 'default' }}>
                  <td>{l.label}</td>
                  <td className="num">₹{fmtInt(l.amount)}</td>
                </tr>
              ))}
              <tr style={{ cursor: 'default' }}>
                <td>GST (5%)</td>
                <td className="num">₹{fmtInt(quote.gst)}</td>
              </tr>
              <tr style={{ cursor: 'default' }}>
                <td><strong>Total</strong></td>
                <td className="num"><strong>₹{fmtInt(quote.total)}</strong></td>
              </tr>
            </tbody>
          </table>
          <div className="row-gap" style={{ marginTop: 14 }}>
            <button type="button" className="btn btn-primary" onClick={createOrder}>Create order</button>
            <Link className="btn" to="/m/custom_cakes/new">Submit as custom request</Link>
          </div>
        </Card>
      </div>
    </>
  );
}
