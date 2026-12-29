import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from '../core/ErrorBoundary';
import { Spinner } from '../core/ui/common';
import { useAuth } from './auth';
import { useCart } from './cart';
import { KINDS } from './catalog';
import './store.css';

export default function StoreLayout() {
  const { user, signOut } = useAuth();
  const { count } = useCart();
  const nav = useNavigate();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [acct, setAcct] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    setMenu(false);
    setAcct(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    const t = q.trim();
    nav(t ? `/shop?q=${encodeURIComponent(t)}` : '/shop');
  };

  return (
    <div className="store">
      <div className="promo">Free delivery above ₹999 · Use code <b>SWEET10</b> for 10% off</div>
      <header className="shead">
        <div className="shead-in">
          <button type="button" className="burger" aria-label="Toggle menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>☰</button>
          <Link to="/" className="logo"><span aria-hidden="true">🍰</span> SweetSlot</Link>
          <nav className={`snav ${menu ? 'open' : ''}`} aria-label="Shop">
            <NavLink to="/shop" end>All</NavLink>
            {KINDS.map((k) => (
              <NavLink key={k.slug} to={`/shop/${k.slug}`}>{k.plural}</NavLink>
            ))}
            <NavLink to="/custom-cake">Custom cake</NavLink>
          </nav>
          <form className="ssearch" onSubmit={search} role="search">
            <input type="search" placeholder="Search cakes, chocolates…" aria-label="Search the shop" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" aria-label="Search">🔎</button>
          </form>
          <div className="sactions">
            <Link to="/cart" className="cartbtn" aria-label={`Cart, ${count} items`}>
              🛒 <span className="cart-n">{count}</span>
            </Link>
            {user ? (
              <div className="acct">
                <button type="button" className="btn btn-sm" aria-expanded={acct} onClick={() => setAcct((a) => !a)}>
                  👤 {user.name.split(' ')[0]} ▾
                </button>
                {acct && (
                  <div className="acct-menu">
                    <Link to="/account">My account</Link>
                    <Link to="/account/orders">My orders</Link>
                    {user.role === 'admin' && <Link to="/admin">Admin panel</Link>}
                    <button type="button" onClick={() => { signOut(); setAcct(false); nav('/'); }}>Sign out</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/signin" className="btn btn-sm">Sign in</Link>
                <Link to="/signup" className="btn btn-sm btn-primary">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="smain" id="main">
        <ErrorBoundary resetKey={loc.pathname}>
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="sfoot">
        <div className="sfoot-in">
          <div>
            <div className="logo"><span aria-hidden="true">🍰</span> SweetSlot</div>
            <p>Fresh cakes, handmade chocolates and gift boxes, baked to order.</p>
          </div>
          <div>
            <h4>Shop</h4>
            {KINDS.map((k) => <Link key={k.slug} to={`/shop/${k.slug}`}>{k.plural}</Link>)}
            <Link to="/custom-cake">Custom cakes</Link>
          </div>
          <div>
            <h4>Help</h4>
            <Link to="/track">Track an order</Link>
            <Link to="/info/delivery">Delivery</Link>
            <Link to="/info/faq">FAQ</Link>
            <Link to="/info/contact">Contact us</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/info/about">About us</Link>
            <Link to="/info/terms">Terms</Link>
            <Link to="/admin">Admin sign in</Link>
          </div>
        </div>
        <div className="sfoot-bot">© SweetSlot · demo store, nothing is really charged or delivered</div>
      </footer>
    </div>
  );
}
