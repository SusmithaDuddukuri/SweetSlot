import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { DEMO_ADMIN, DEMO_CUSTOMER, useAuth } from '../auth';

function safeNext(n: string | null): string | null {
  return n && n.startsWith('/') && !n.startsWith('//') ? n : null;
}

export default function SignIn({ admin = false }: { admin?: boolean }) {
  useTitle(admin ? 'Admin sign in' : 'Sign in');
  const { user, ready, signIn } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const next = safeNext(sp.get('next'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (ready && user && !busy) return <Navigate to={next ?? (user.role === 'admin' ? '/admin' : '/')} replace />;

  const go = async (mail: string, pw: string) => {
    setBusy(true);
    setError('');
    const res = await signIn(mail, pw);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    nav(next ?? (res.user.role === 'admin' ? '/admin' : '/'), { replace: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError('Enter your email and password.');
    void go(email, password);
  };
  const demo = admin ? DEMO_ADMIN : DEMO_CUSTOMER;

  return (
    <div className="auth box">
      <h1>{admin ? 'Admin sign in' : 'Welcome back'}</h1>
      <p className="muted">{admin ? 'Sign in to manage orders, products and customers.' : 'Sign in to checkout and track your orders.'}</p>
      {error && <div className="banner-err" role="alert">{error}</div>}
      <form onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <div className="demo">
        Demo {admin ? 'admin' : 'customer'} login: <b>{demo.email}</b> / <b>{demo.password}</b>
        <br />
        <button type="button" className="btn btn-sm" onClick={() => void go(demo.email, demo.password)} disabled={busy}>Use demo login</button>
      </div>
      {!admin && <p>New here? <Link to={next ? `/signup?next=${encodeURIComponent(next)}` : '/signup'}>Create an account</Link></p>}
      {!admin && <p className="muted"><Link to="/admin">Admin sign in</Link></p>}
      {admin && <p className="muted"><Link to="/signin">Customer sign in</Link> · <Link to="/">Back to the shop</Link></p>}
    </div>
  );
}
