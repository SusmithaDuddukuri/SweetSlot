import { Link } from 'react-router-dom';
import { kindMeta, money, type Product } from './catalog';
import ProductImage from './images/ProductImage';

export function ProductCard({ p }: { p: Product }) {
  const k = kindMeta(p.kind);
  return (
    <Link to={`/product/${k.slug}/${p.id}`} className={`pcard ${p.soldOut ? 'sold' : ''}`}>
      <div className="pcard-img">
        <ProductImage kind={p.kind} id={p.id} name={p.name} flavour={p.flavour} category={p.category} />
        {p.bestseller && <span className="tag tag-hot">Bestseller</span>}
        {p.soldOut && <span className="tag tag-out">Sold out</span>}
        {!p.soldOut && p.eggless && <span className="tag tag-green">Eggless</span>}
      </div>
      <div className="pcard-body">
        <div className="pcard-cat">{k.label}{p.category ? ` · ${p.category}` : ''}</div>
        <h3>{p.name}</h3>
        <div className="pcard-foot">
          <span className="price">
            {p.priceNote === 'from' && <small>from </small>}
            {money(p.price)}
            {p.priceNote && p.priceNote !== 'from' && <small> {p.priceNote}</small>}
          </span>
          <span className="rate" aria-label={`Rated ${p.rating.toFixed(1)} out of 5`}>★ {p.rating.toFixed(1)}</span>
        </div>
      </div>
    </Link>
  );
}

export function Qty({ value, min = 1, max = 50, onChange, label }: { value: number; min?: number; max?: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>+</button>
    </div>
  );
}

export function Notice({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="notice">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
