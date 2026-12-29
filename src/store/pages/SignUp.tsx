import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { useAuth } from '../auth';

export default function SignUp() {
  useTitle('Create account');
  const { user, ready, signUp } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const n = sp.get('next');
  const next = n && n.startsWith('/') && !n.startsWith('//') ? n : '/';
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  if (ready && user && !busy) return <Navigate to={next} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (f.name.trim().length < 2) err.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) err.email = 'Enter a valid email.';
    if (!/^[+\d][\d\s-]{8,}$/.test(f.phone.trim())) err.phone = 'Enter a valid phone number.';
    if (f.password.length < 6) err.password = 'Use at least 6 characters.';
    if (f.confirm !== f.password) err.confirm = 'Passwords do not match.';
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    const res = await signUp({ name: f.name, email: f.email, phone: f.phone, password: f.password });
    setBusy(false);
    if (!res.ok) return setErrors({ email: res.error });
    nav(next, { replace: true });
  };

  const field = (k: keyof typeof f, label: string, type = 'text', auto?: string) => (
    <div className="field">
      <label htmlFor={`su-${k}`}>{label}</label>
      <input id={`su-${k}`} type={type} autoComplete={auto} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
      {errors[k] && <span className="err" role="alert">{errors[k]}</span>}
    </div>
  );

  return (
    <div className="auth box">
      <h1>Create your account</h1>
      <p className="muted">Save addresses, reorder favourites and track every order.</p>
      <form onSubmit={submit} noValidate>
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        {field('phone', 'Phone', 'tel', 'tel')}
        {field('password', 'Password', 'password', 'new-password')}
        {field('confirm', 'Confirm password', 'password', 'new-password')}
        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p>Already have an account? <Link to={n ? `/signin?next=${encodeURIComponent(n)}` : '/signin'}>Sign in</Link></p>
      <p className="muted">Demo store: accounts are stored only in this browser.</p>
    </div>
  );
}
