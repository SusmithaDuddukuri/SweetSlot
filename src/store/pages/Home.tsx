import { Link } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { Spinner } from '../../core/ui/common';
import { KINDS, useCatalog } from '../catalog';
import { ProductCard } from '../components';
import ProductImage from '../images/ProductImage';

export default function Home() {
  useTitle('SweetSlot - Cakes, chocolates & gifts');
  const { products, loading, error } = useCatalog();
  const best = products.filter((p) => p.bestseller && !p.soldOut && p.kind === 'cake').slice(0, 4);
  const choc = products.filter((p) => p.kind === 'chocolate' && !p.soldOut).slice(0, 4);
  const gifts = products.filter((p) => p.kind === 'giftbox' && !p.soldOut).slice(0, 4);
  const hero = products.find((p) => p.kind === 'cake' && p.bestseller);
  const sample = (k: string) => products.find((p) => p.kind === k);

  return (
    <>
      <section className="hero">
        <div>
          <h1>Fresh cakes & chocolates, baked for your sweetest moments</h1>
          <p>Order online for pickup or home delivery. Custom designs, eggless options and gift boxes.</p>
          <div className="row">
            <Link className="btn btn-primary btn-lg" to="/shop/cakes">Shop cakes</Link>
            <Link className="btn btn-lg" to="/custom-cake">Design a custom cake</Link>
          </div>
        </div>
        <div className="hero-art">{hero && <ProductImage kind="cake" id={hero.id} name={hero.name} flavour={hero.flavour} category={hero.category} />}</div>
      </section>

      {loading && <Spinner />}
      {error && <div className="banner-err" role="alert">Could not load products: {error}</div>}

      <section className="section">
        <div className="section-h"><h2>Shop by category</h2></div>
        <div className="cats">
          {KINDS.map((k) => {
            const s = sample(k.kind);
            return (
              <Link key={k.slug} to={`/shop/${k.slug}`} className="cat">
                {s && <ProductImage kind={s.kind} id={s.id} name={k.plural} flavour={s.flavour} category={s.category} />}
                <span>{k.plural}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {best.length > 0 && (
        <section className="section">
          <div className="section-h"><h2>Bestselling cakes</h2><Link to="/shop/cakes">View all cakes →</Link></div>
          <div className="grid">{best.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
      {choc.length > 0 && (
        <section className="section">
          <div className="section-h"><h2>Handmade chocolates</h2><Link to="/shop/chocolates">View all →</Link></div>
          <div className="grid">{choc.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}
      {gifts.length > 0 && (
        <section className="section">
          <div className="section-h"><h2>Gift boxes</h2><Link to="/shop/gift-boxes">View all →</Link></div>
          <div className="grid">{gifts.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <section className="section why">
        <div><b>🎂</b>Baked to order<br /><small>Fresh on the day of delivery</small></div>
        <div><b>🚚</b>Same-day delivery<br /><small>Pick a slot that suits you</small></div>
        <div><b>🌱</b>Eggless & vegan<br /><small>Filter by your diet</small></div>
        <div><b>🎁</b>Gift ready<br /><small>Wrap and message included</small></div>
      </section>

      <section className="cta">
        <div>
          <h2>Dreaming of a one-of-a-kind cake?</h2>
          <div>Tell us the flavour, shape and theme. We will send a quote.</div>
        </div>
        <Link className="btn btn-lg" to="/custom-cake">Start a custom cake</Link>
      </section>
    </>
  );
}
