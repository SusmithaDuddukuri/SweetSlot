import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { ErrorBoundary } from './ErrorBoundary';
import { Spinner } from './ui/common';
import { applyTheme, getTheme, setTheme, type ThemeMode } from './theme';

const SIDE_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: '🍰', end: true },
  { to: '/m/orders', label: 'Orders', icon: '🎂' },
  { to: '/m/custom_cakes', label: 'Custom cakes', icon: '🎨' },
  { to: '/tools/calendar', label: 'Booking calendar', icon: '📅' },
  { to: '/m/customers', label: 'Customers', icon: '👥' },
  { to: '/m/cakes', label: 'Cakes', icon: '🍰' },
  { to: '/m/chocolates', label: 'Chocolates', icon: '🍫' },
  { to: '/m/gift_boxes', label: 'Gift boxes', icon: '🎁' },
  { to: '/tools/quote', label: 'Quote builder', icon: '🧮' },
  { to: '/map', label: 'Delivery map', icon: '🗺️' },
  { to: '/modules', label: 'All modules', icon: '🗂️' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const [theme, setThemeState] = useState<ThemeMode>(getTheme());
  const [q, setQ] = useState('');

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (theme !== 'system') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const fn = () => applyTheme('system');
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [theme]);

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    setThemeState(next);
  };

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/search');
  };

  return (
    <div className={`shell ${open ? 'nav-open' : ''}`}>
      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/admin" className="brand">
          <span className="brand-mark" aria-hidden="true">🍰</span>
          <span>
            SweetSlot
            <small>Admin panel</small>
          </span>
        </Link>
        <nav>
          <ul className="navlist">
            {SIDE_LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                  <span aria-hidden="true">{l.icon}</span> {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
      <div className="main-col">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label="Toggle navigation" onClick={() => setOpen((o) => !o)}>
            ☰
          </button>
          <form className="topsearch" onSubmit={submitSearch} role="search">
            <input type="search" placeholder="Search every module…" aria-label="Global search" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" className="btn btn-sm">Search</button>
          </form>
          <div className="topbar-actions">
            <Link className="btn btn-sm btn-primary" to="/m/orders/new">
              + New booking
            </Link>
            <Link className="btn btn-sm" to="/">View store</Link>
            <button type="button" className="btn btn-sm" onClick={cycleTheme} title="Cycle theme: light, dark, system">
              Theme: {theme}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => { signOut(); navigate('/'); }} title={user?.email}>
              Sign out
            </button>
          </div>
        </header>
        <main className="content" id="main">
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<Spinner />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        <footer className="footer">SweetSlot · schematic demo data only · all edits stay in this browser</footer>
      </div>
    </div>
  );
}
