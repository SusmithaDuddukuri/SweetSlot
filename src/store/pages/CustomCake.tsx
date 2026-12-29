import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { buildQuote, DESIGN_LABEL, DESIGN_PRICE, type Design } from '../../core/quote';
import { getRepository } from '../../core/repository';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';
import { useCart } from '../cart';
import { money } from '../catalog';
import { Notice } from '../components';

const FLAV = ['Chocolate Truffle', 'Vanilla Bean', 'Red Velvet', 'Butterscotch', 'Black Forest', 'Mango', 'Pineapple', 'Coffee Walnut', 'Lemon Drizzle', 'Rasmalai', 'Blueberry', 'Pistachio'];
const SHAPES = ['Round', 'Square', 'Heart', 'Tiered', 'Number', 'Cupcake Tower'];
const OCC = ['Birthday', 'Anniversary', 'Wedding', 'Festival', 'Corporate', 'Baby Shower', 'Graduation', 'Just Because'];
const PRICE_PER_KG = 950;

function dayStr(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export default function CustomCake() {
  useTitle('Custom cake');
  const { user } = useAuth();
  const cart = useCart();
  const nav = useNavigate();
  const { toast } = useFeedback();
  const [f, setF] = useState({ flavour: FLAV[0], shape: SHAPES[0], occasion: OCC[0], weightKg: '1', tiers: '1', design: 'simple' as Design, date: dayStr(3), theme: '', message: '', eggless: false, sugarFree: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const set = (k: keyof typeof f, v: string | boolean) => setF((s) => ({ ...s, [k]: v }));

  const w = Number(f.weightKg);
  const quote = useMemo(() => buildQuote({ weightKg: Number.isFinite(w) && w > 0 ? w : 0.5, tiers: Number(f.tiers), design: f.design, eggless: f.eggless, sugarFree: f.sugarFree, rush: false, delivery: 'Pickup', pricePerKg: PRICE_PER_KG }), [w, f.tiers, f.design, f.eggless, f.sugarFree]);

  if (!user) {
    return <Notice title="Sign in to order a custom cake" action={<Link className="btn btn-primary" to="/signin?next=%2Fcustom-cake">Sign in</Link>}>We use your account to save your design and send the quote.</Notice>;
  }
  if (done) {
    return (
      <Notice title="Request received 🎨" action={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}><Link className="btn btn-primary" to="/account/custom">View my custom cakes</Link><Link className="btn" to="/shop">Keep shopping</Link></div>}>
        Our designers will send a quote within one working day. You can see its status under My custom cakes.
      </Notice>
    );
  }

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!(w >= 0.5 && w <= 10)) err.weightKg = 'Weight must be between 0.5 and 10 kg.';
    if (!f.date || f.date < dayStr(0)) err.date = 'Pick a date from today onwards.';
    if (f.message.length > 40) err.message = 'Keep the message under 40 characters.';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const save = async (status: 'Submitted' | 'Approved') => {
    const repo = await getRepository('custom_cakes');
    return repo.create({
      title: `${f.shape} ${f.flavour} cake for ${f.occasion}`,
      customer: user.customerId,
      status,
      flavour: f.flavour,
      shape: f.shape,
      occasion: f.occasion,
      weightKg: w,
      tiers: Number(f.tiers),
      eggless: f.eggless,
      sugarFree: f.sugarFree,
      theme: [f.theme.trim(), f.message.trim() ? `Message: ${f.message.trim()}` : ''].filter(Boolean).join('. '),
      requestedFor: f.date,
      budget: Math.min(50000, Math.max(500, quote.total)),
      quote: status === 'Approved' ? Math.min(60000, Math.max(500, quote.total)) : null,
    });
  };

  const addToCart = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const row = await save('Approved');
    cart.add({ kind: 'custom', id: row.id, name: `Custom ${f.shape.toLowerCase()} ${f.flavour} cake`, option: `${w} kg, ${f.tiers} tier${f.tiers === '1' ? '' : 's'}, ${DESIGN_LABEL[f.design]}`, unitPrice: quote.total, qty: 1, note: f.message.trim() || undefined });
    toast('Custom cake added to your cart', 'success');
    nav('/cart');
  };

  const requestQuote = async () => {
    if (!validate()) return;
    await save('Submitted');
    setDone('ok');
  };

  const sel = (k: 'flavour' | 'shape' | 'occasion', label: string, list: string[]) => (
    <div className="field"><label htmlFor={`cc-${k}`}>{label}</label><select id={`cc-${k}`} value={f[k]} onChange={(e) => set(k, e.target.value)}>{list.map((x) => <option key={x}>{x}</option>)}</select></div>
  );

  return (
    <>
      <h1>Design a custom cake</h1>
      <p className="muted">Build your cake, see the price straight away, then order it or ask our designers for a tailored quote.</p>
      <div className="cart">
        <form className="box" onSubmit={addToCart} noValidate>
          <div className="row2">{sel('flavour', 'Flavour', FLAV)}{sel('shape', 'Shape', SHAPES)}</div>
          <div className="row2">{sel('occasion', 'Occasion', OCC)}
            <div className="field"><label htmlFor="cc-tiers">Tiers</label><select id="cc-tiers" value={f.tiers} onChange={(e) => set('tiers', e.target.value)}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></div></div>
          <div className="row2">
            <div className="field"><label htmlFor="cc-w">Weight (kg)</label><input id="cc-w" type="number" step="0.5" min="0.5" max="10" value={f.weightKg} onChange={(e) => set('weightKg', e.target.value)} />{errors.weightKg && <span className="err" role="alert">{errors.weightKg}</span>}</div>
            <div className="field"><label htmlFor="cc-d">Needed by</label><input id="cc-d" type="date" min={dayStr(0)} value={f.date} onChange={(e) => set('date', e.target.value)} />{errors.date && <span className="err" role="alert">{errors.date}</span>}</div>
          </div>
          <div className="field"><label id="cc-dl">Decoration</label>
            <div className="opts" role="radiogroup" aria-labelledby="cc-dl">
              {(Object.keys(DESIGN_LABEL) as Design[]).map((d) => (
                <button key={d} type="button" role="radio" aria-checked={f.design === d} className={`opt ${f.design === d ? 'on' : ''}`} onClick={() => set('design', d)}>{DESIGN_LABEL[d]}{DESIGN_PRICE[d] ? ` +${money(DESIGN_PRICE[d])}` : ''}</button>
              ))}
            </div>
          </div>
          <div className="row2">
            <div className="field"><label htmlFor="cc-m">Message on cake</label><input id="cc-m" maxLength={40} value={f.message} onChange={(e) => set('message', e.target.value)} placeholder="Happy Birthday Riya!" />{errors.message && <span className="err" role="alert">{errors.message}</span>}</div>
            <div className="field"><label htmlFor="cc-t">Theme or ideas</label><input id="cc-t" value={f.theme} onChange={(e) => set('theme', e.target.value)} placeholder="Space, unicorn, floral…" /></div>
          </div>
          <label style={{ display: 'block' }}><input type="checkbox" checked={f.eggless} onChange={(e) => set('eggless', e.target.checked)} /> Eggless</label>
          <label style={{ display: 'block', marginBottom: 12 }}><input type="checkbox" checked={f.sugarFree} onChange={(e) => set('sugarFree', e.target.checked)} /> Sugar free</label>
          <div className="buyrow">
            <button type="submit" className="btn btn-primary btn-lg">Add to cart · {money(quote.total)}</button>
            <button type="button" className="btn btn-lg" onClick={requestQuote}>Request a custom quote</button>
          </div>
        </form>
        <aside className="box">
          <h3 style={{ marginTop: 0 }}>Price estimate</h3>
          {quote.lines.map((l) => <div className="sum" key={l.label}><span>{l.label}</span><span>{money(l.amount)}</span></div>)}
          <div className="sum"><span>GST (5%)</span><span>{money(quote.gst)}</span></div>
          <div className="sum total"><span>Total</span><span>{money(quote.total)}</span></div>
          <p className="muted">Delivery is added at checkout. For complex designs, request a quote and we will confirm the final price.</p>
        </aside>
      </div>
    </>
  );
}
