import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { num, str } from '../../core/rowutil';
import { Spinner } from '../../core/ui/common';
import { useFeedback } from '../../core/ui/feedback';
import { CHOC_SIZES, cakePrice, cakeWeights, chocPrice, kindBySlug, kindMeta, money, useCatalog, type Product } from '../catalog';
import { useCart } from '../cart';
import { Notice, ProductCard, Qty } from '../components';
import ProductImage from '../images/ProductImage';

function facts(p: Product): string[] {
  const r = p.row;
  const out: string[] = [];
  const add = (label: string, v: unknown, suffix = '') => {
    if (v !== null && v !== undefined && v !== '') out.push(`${label}: ${v}${suffix}`);
  };
  if (p.kind === 'cake') {
    add('Flavour', r.flavour);
    add('Ready in', num(r.prepHours), ' h');
    add('Shelf life', num(r.shelfLifeDays), ' days');
    add('Energy', num(r.calories), ' kcal');
    add('Allergens', str(r.allergen));
  } else if (p.kind === 'chocolate') {
    add('Cocoa', num(r.cocoaPercent), '%');
    add('Origin', str(r.origin));
    add('Shelf life', num(r.shelfLifeDays), ' days');
    if (r.nutFree === true) out.push('Nut free');
    if (r.handmade === true) out.push('Handmade');
  } else if (p.kind === 'pastry') {
    add('Pack of', num(r.packSize));
    add('Energy', num(r.calories), ' kcal');
    add('Allergens', str(r.allergen));
    if (r.bakedFresh === true) out.push('Baked fresh daily');
  } else {
    add('Tier', str(r.tier));
    add('Weight', num(r.weightG), ' g');
    if (r.includesCake === true) out.push('Includes a cake');
    if (r.includesCard === true) out.push('Greeting card included');
    if (r.reusablePackaging === true) out.push('Reusable packaging');
  }
  if (p.eggless) out.push('Eggless');
  if (p.vegan) out.push('Vegan');
  return out;
}

export default function ProductPage() {
  const { kind: slug, id } = useParams();
  const k = kindBySlug(slug);
  const { products, loading } = useCatalog();
  const p = products.find((x) => x.id === id && (!k || x.kind === k.kind));
  useTitle(p ? p.name : 'Product');
  if (loading) return <Spinner />;
  if (!p || !k) {
    return <Notice title="Product not found" action={<Link className="btn btn-primary" to="/shop">Back to the shop</Link>}>We could not find that item. It may have been removed.</Notice>;
  }
  return <Detail key={p.id} p={p} all={products} />;
}

function Detail({ p, all }: { p: Product; all: Product[] }) {
  const meta = kindMeta(p.kind);
  const cart = useCart();
  const nav = useNavigate();
  const { toast } = useFeedback();
  const weights = useMemo(() => cakeWeights(p), [p]);
  const minPastry = Math.max(1, num(p.row.minOrder) ?? 1);
  const [weight, setWeight] = useState(weights[0]);
  const [size, setSize] = useState(CHOC_SIZES[1]);
  const [qty, setQty] = useState(p.kind === 'pastry' ? minPastry : 1);
  const [msg, setMsg] = useState('');

  let unit = p.price;
  let option = 'Standard';
  if (p.kind === 'cake') {
    unit = cakePrice(p, weight);
    option = `${weight} kg`;
  } else if (p.kind === 'chocolate') {
    unit = chocPrice(p, size);
    option = size >= 1000 ? '1 kg' : `${size} g`;
  } else if (p.kind === 'pastry') {
    option = `Pack of ${num(p.row.packSize) ?? 1}`;
  } else option = 'Gift box';

  const line = () => ({ kind: p.kind, id: p.id, name: p.name, option, unitPrice: unit, qty, note: p.kind === 'cake' && msg.trim() ? msg.trim() : undefined });
  const addToCart = () => {
    cart.add(line());
    toast(`${p.name} added to your cart`, 'success');
  };
  const buyNow = () => {
    cart.add(line());
    nav('/cart');
  };
  const related = all.filter((x) => x.kind === p.kind && x.id !== p.id && !x.soldOut).slice(0, 4);

  return (
    <>
      <div className="crumbs"><Link to="/">Home</Link> / <Link to={`/shop/${meta.slug}`}>{meta.plural}</Link> / {p.name}</div>
      <div className="product">
        <div className="product-img"><ProductImage kind={p.kind} id={p.id} name={p.name} flavour={p.flavour} category={p.category} /></div>
        <div>
          <div className="pcard-cat">{meta.label}{p.category ? ` · ${p.category}` : ''}</div>
          <h1>{p.name}</h1>
          <div className="rate">★ {p.rating.toFixed(1)} {p.bestseller && '· Bestseller'}</div>
          <div className="big-price">{money(unit * qty)}</div>
          <div className="muted">{p.kind === 'cake' ? 'Price for the selected weight. ' : ''}Inclusive of taxes.</div>

          {p.soldOut ? (
            <div className="banner-err" role="status" style={{ marginTop: 14 }}>This item is sold out right now. Have a look at similar items below.</div>
          ) : (
            <div style={{ marginTop: 14 }}>
              {p.kind === 'cake' && (
                <>
                  <div className="field"><label id="w-l">Weight</label>
                    <div className="opts" role="radiogroup" aria-labelledby="w-l">
                      {weights.map((w) => <button key={w} type="button" role="radio" aria-checked={w === weight} className={`opt ${w === weight ? 'on' : ''}`} onClick={() => setWeight(w)}>{w} kg</button>)}
                    </div>
                  </div>
                  <div className="field"><label htmlFor="msg">Message on cake (optional)</label>
                    <input id="msg" value={msg} maxLength={40} placeholder="Happy Birthday Riya!" onChange={(e) => setMsg(e.target.value)} />
                    <span className="hint">Up to 40 characters</span>
                  </div>
                </>
              )}
              {p.kind === 'chocolate' && (
                <div className="field"><label id="s-l">Pack size</label>
                  <div className="opts" role="radiogroup" aria-labelledby="s-l">
                    {CHOC_SIZES.map((s) => <button key={s} type="button" role="radio" aria-checked={s === size} className={`opt ${s === size ? 'on' : ''}`} onClick={() => setSize(s)}>{s >= 1000 ? '1 kg' : `${s} g`}</button>)}
                  </div>
                </div>
              )}
              {p.kind === 'pastry' && minPastry > 1 && <div className="muted">Minimum order: {minPastry}</div>}
              <div className="buyrow">
                <Qty value={qty} min={p.kind === 'pastry' ? minPastry : 1} onChange={setQty} label="quantity" />
                <button type="button" className="btn btn-primary btn-lg" onClick={addToCart}>Add to cart</button>
                <button type="button" className="btn btn-lg" onClick={buyNow}>Buy now</button>
              </div>
            </div>
          )}
          <div className="facts">{facts(p).map((f) => <span key={f} className="chip">{f}</span>)}</div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="section-h"><h2>You may also like</h2></div>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </>
  );
}
