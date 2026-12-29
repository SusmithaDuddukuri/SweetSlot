import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { Spinner } from '../../core/ui/common';
import { KINDS, kindBySlug, useCatalog } from '../catalog';
import { ProductCard } from '../components';
import { Notice } from '../components';

const PAGE = 12;

export default function Shop() {
  const { category } = useParams();
  const [sp, setSp] = useSearchParams();
  const kind = kindBySlug(category);
  const q = sp.get('q') ?? '';
  const [sort, setSort] = useState('popular');
  const [eggless, setEggless] = useState(false);
  const [vegan, setVegan] = useState(false);
  const [hideSold, setHideSold] = useState(false);
  const [cat, setCat] = useState('');
  const [shown, setShown] = useState(PAGE);
  const { products, loading, error } = useCatalog();
  useTitle(kind ? kind.plural : 'Shop');

  const base = useMemo(() => products.filter((p) => !kind || p.kind === kind.kind), [products, kind]);
  const cats = useMemo(() => [...new Set(base.map((p) => p.category).filter(Boolean))].sort(), [base]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let out = base.filter((p) => (!t || `${p.name} ${p.category} ${p.flavour}`.toLowerCase().includes(t)) && (!cat || p.category === cat) && (!eggless || p.eggless) && (!vegan || p.vegan) && (!hideSold || !p.soldOut));
    out = [...out];
    if (sort === 'low') out.sort((a, b) => a.price - b.price);
    else if (sort === 'high') out.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') out.sort((a, b) => b.rating - a.rating);
    else out.sort((a, b) => Number(b.bestseller) - Number(a.bestseller) || b.rating - a.rating);
    return out;
  }, [base, q, cat, eggless, vegan, hideSold, sort]);

  const reset = () => {
    setCat('');
    setEggless(false);
    setVegan(false);
    setHideSold(false);
    setShown(PAGE);
    setSp({});
  };

  return (
    <>
      <div className="crumbs"><Link to="/">Home</Link> / {kind ? kind.plural : 'All products'}</div>
      <div className="tabs2">
        <Link to="/shop" className={!kind ? 'active' : ''}>All</Link>
        {KINDS.map((k) => <Link key={k.slug} to={`/shop/${k.slug}`} className={kind?.slug === k.slug ? 'active' : ''}>{k.plural}</Link>)}
      </div>
      {category && !kind ? (
        <Notice title="Category not found" action={<Link className="btn btn-primary" to="/shop">Browse everything</Link>}>There is no category called "{category}".</Notice>
      ) : (
        <div className="shop">
          <aside className="filters" aria-label="Filters">
            <h4>Filter</h4>
            <div className="field">
              <label htmlFor="f-cat">Type</label>
              <select id="f-cat" value={cat} onChange={(e) => { setCat(e.target.value); setShown(PAGE); }}>
                <option value="">All types</option>
                {cats.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <label><input type="checkbox" checked={eggless} onChange={(e) => { setEggless(e.target.checked); setShown(PAGE); }} /> Eggless</label>
            <label><input type="checkbox" checked={vegan} onChange={(e) => { setVegan(e.target.checked); setShown(PAGE); }} /> Vegan</label>
            <label><input type="checkbox" checked={hideSold} onChange={(e) => { setHideSold(e.target.checked); setShown(PAGE); }} /> Hide sold out</label>
            <button type="button" className="btn btn-sm" onClick={reset}>Clear filters</button>
          </aside>
          <div>
            <div className="shop-top">
              <h1>{kind ? kind.plural : 'All products'}{q && <small className="muted"> matching "{q}"</small>}</h1>
              <div className="field" style={{ margin: 0 }}>
                <label htmlFor="sort" className="sr-only" style={{ position: 'absolute', left: -9999 }}>Sort</label>
                <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="popular">Most popular</option>
                  <option value="rating">Top rated</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                </select>
              </div>
            </div>
            {loading && <Spinner />}
            {error && <div className="banner-err" role="alert">{error}</div>}
            {!loading && list.length === 0 && (
              <div className="empty"><h3>No products match</h3><p>Try removing a filter.</p><button type="button" className="btn btn-primary" onClick={reset}>Clear filters</button></div>
            )}
            <div className="grid">{list.slice(0, shown).map((p) => <ProductCard key={`${p.kind}${p.id}`} p={p} />)}</div>
            {list.length > shown && (
              <p style={{ textAlign: 'center', marginTop: 18 }}>
                <button type="button" className="btn btn-lg" onClick={() => setShown((s) => s + PAGE)}>Show more ({list.length - shown} left)</button>
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
