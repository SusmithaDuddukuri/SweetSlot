import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';
import { useCart } from '../cart';
import { money } from '../catalog';
import { CITIES } from '../cities';
import { computeTotals, findCoupon, placeOrder, type Coupon } from '../checkout';
import { Notice } from '../components';

const SLOTS = ['9am-12pm', '12pm-3pm', '3pm-6pm', '6pm-9pm'];
const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Festival', 'Corporate', 'Baby Shower', 'Graduation', 'Just Because'];

function dayStr(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export default function Checkout() {
  useTitle('Checkout');
  const { user } = useAuth();
  const cart = useCart();
  const nav = useNavigate();
  const { toast } = useFeedback();
  const [mode, setMode] = useState<'Pickup' | 'Home Delivery'>('Home Delivery');
  const [cityName, setCityName] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [date, setDate] = useState(dayStr(1));
  const [slot, setSlot] = useState(SLOTS[1]);
  const [occasion, setOccasion] = useState('Birthday');
  const [giftWrap, setGiftWrap] = useState(false);
  const [pay, setPay] = useState<'UPI' | 'Card' | 'Cash'>('UPI');
  const [codeIn, setCodeIn] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user, phone]);

  const totals = computeTotals(cart.subtotal, mode, coupon);
  const city = CITIES.find((c) => c.name === cityName) ?? CITIES[0];

  if (cart.lines.length === 0) {
    return <Notice title="Your cart is empty" action={<Link className="btn btn-primary" to="/shop">Browse the shop</Link>}>Add something before checking out.</Notice>;
  }

  const applyCoupon = async () => {
    const c = await findCoupon(codeIn);
    if (!c) {
      setCoupon(null);
      setCouponMsg({ ok: false, text: 'That code is not valid.' });
      return;
    }
    const t = computeTotals(cart.subtotal, mode, c);
    if (t.couponError) {
      setCoupon(null);
      setCouponMsg({ ok: false, text: t.couponError });
      return;
    }
    setCoupon(c);
    setCouponMsg({ ok: true, text: `${c.code} applied: ${c.label}` });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (mode === 'Home Delivery' && address.trim().length < 8) err.address = 'Enter your full delivery address.';
    if (!/^[+\d][\d\s-]{8,}$/.test(phone.trim())) err.phone = 'Enter a valid phone number.';
    if (date < dayStr(0)) err.date = 'Pick today or a later date.';
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    try {
      const order = await placeOrder({
        customerId: user?.customerId ?? null,
        lines: cart.lines,
        totals,
        mode,
        city,
        address: address.trim(),
        deliveryDate: date,
        slot,
        occasion,
        giftWrap,
        messageOnCake: cart.lines.find((l) => l.note)?.note ?? '',
        payment: pay,
        couponCode: coupon?.code ?? null,
      });
      cart.clear();
      nav(`/order-success/${order.id}`, { replace: true });
    } catch (ex) {
      toast(ex instanceof Error ? ex.message : 'Could not place the order', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1>Checkout</h1>
      <form className="cart" onSubmit={submit} noValidate>
        <div className="stack">
          <section className="box">
            <h3 style={{ marginTop: 0 }}>1. Delivery</h3>
            <div className="opts" role="radiogroup" aria-label="Delivery method">
              {(['Home Delivery', 'Pickup'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} className={`opt ${mode === m ? 'on' : ''}`} onClick={() => setMode(m)}>{m === 'Pickup' ? 'Store pickup (free)' : 'Home delivery'}</button>
              ))}
            </div>
            <div className="row2">
              <div className="field"><label htmlFor="city">City</label>
                <select id="city" value={cityName} onChange={(e) => setCityName(e.target.value)}>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
              <div className="field"><label htmlFor="phone">Phone</label>
                <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />{errors.phone && <span className="err" role="alert">{errors.phone}</span>}</div>
            </div>
            {mode === 'Home Delivery' && (
              <div className="field"><label htmlFor="addr">Delivery address</label>
                <textarea id="addr" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Flat, street, landmark" />
                {errors.address && <span className="err" role="alert">{errors.address}</span>}</div>
            )}
            <div className="row2">
              <div className="field"><label htmlFor="date">{mode === 'Pickup' ? 'Pickup date' : 'Delivery date'}</label>
                <input id="date" type="date" min={dayStr(0)} value={date} onChange={(e) => setDate(e.target.value)} />{errors.date && <span className="err" role="alert">{errors.date}</span>}</div>
              <div className="field"><label htmlFor="slot">Time slot</label>
                <select id="slot" value={slot} onChange={(e) => setSlot(e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="row2">
              <div className="field"><label htmlFor="occ">Occasion</label>
                <select id="occ" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((s) => <option key={s}>{s}</option>)}</select></div>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 22 }}><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} /> Gift wrap it</label>
            </div>
          </section>
          <section className="box">
            <h3 style={{ marginTop: 0 }}>2. Payment</h3>
            <div className="opts" role="radiogroup" aria-label="Payment method">
              {([['UPI', 'UPI'], ['Card', 'Card'], ['Cash', 'Pay on delivery']] as const).map(([v, l]) => (
                <button key={v} type="button" role="radio" aria-checked={pay === v} className={`opt ${pay === v ? 'on' : ''}`} onClick={() => setPay(v)}>{l}</button>
              ))}
            </div>
            <div className="demo">Demo store: no real payment is taken.</div>
          </section>
        </div>
        <aside className="box">
          <h3 style={{ marginTop: 0 }}>Order summary</h3>
          {cart.lines.map((l) => (
            <div className="sum" key={l.key}><span>{l.qty} × {l.name} <small className="muted">({l.option})</small></span><span>{money(l.qty * l.unitPrice)}</span></div>
          ))}
          <div className="field" style={{ marginTop: 10 }}>
            <label htmlFor="coupon">Coupon code</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input id="coupon" value={codeIn} onChange={(e) => setCodeIn(e.target.value)} placeholder="SWEET10" />
              <button type="button" className="btn" onClick={applyCoupon}>Apply</button>
            </div>
            {couponMsg && <span className={couponMsg.ok ? 'hint' : 'err'} role="status">{couponMsg.text}</span>}
          </div>
          <div className="sum"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="sum"><span>Discount</span><span>−{money(totals.discount)}</span></div>}
          <div className="sum"><span>Delivery</span><span>{totals.delivery ? money(totals.delivery) : 'Free'}</span></div>
          <div className="sum total"><span>Total</span><span>{money(totals.total)}</span></div>
          {!user && <p className="muted">You will be asked to sign in before placing the order.</p>}
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={busy}>
            {busy ? 'Placing order…' : `Place order · ${money(totals.total)}`}
          </button>
          <p style={{ textAlign: 'center' }}><Link to="/cart">Back to cart</Link></p>
        </aside>
      </form>
    </>
  );
}
