import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getRepository } from '../core/repository';

export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  customerId: string | null;
  passHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passHash'>;

const USERS_KEY = 'sweetslot:v1:users';
const SESSION_KEY = 'sweetslot:v1:session';

export const DEMO_ADMIN = { email: 'admin@sweetslot.example', password: 'admin123' };
export const DEMO_CUSTOMER = { email: 'customer@sweetslot.example', password: 'sweet123' };

async function hashPassword(pw: string): Promise<string> {
  const data = `sweetslot|${pw}`;
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    /* fall through */
  }
  let h = 5381;
  for (let i = 0; i < data.length; i += 1) h = ((h << 5) + h + data.charCodeAt(i)) | 0;
  return `weak-${(h >>> 0).toString(16)}`;
}

function readUsers(): User[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as User[];
  } catch {
    return [];
  }
}

function writeUsers(users: User[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    /* storage unavailable */
  }
}

async function ensureSeedUsers(): Promise<User[]> {
  let users = readUsers();
  if (!users.some((u) => u.email === DEMO_ADMIN.email)) {
    users = [
      ...users,
      { id: 'user-admin', name: 'Store Admin', email: DEMO_ADMIN.email, phone: '+91 50000 00001', role: 'admin', customerId: null, passHash: await hashPassword(DEMO_ADMIN.password), createdAt: '2025-06-01T00:00:00Z' },
    ];
  }
  if (!users.some((u) => u.email === DEMO_CUSTOMER.email)) {
    users = [
      ...users,
      { id: 'user-demo', name: 'Demo Customer', email: DEMO_CUSTOMER.email, phone: '+91 50000 00002', role: 'customer', customerId: 'customers-0001', passHash: await hashPassword(DEMO_CUSTOMER.password), createdAt: '2025-06-02T00:00:00Z' },
    ];
  }
  writeUsers(users);
  return users;
}

const strip = (u: User): PublicUser => {
  const { passHash: _omit, ...rest } = u;
  void _omit;
  return rest;
};

interface AuthApi {
  user: PublicUser | null;
  ready: boolean;
  signIn(email: string, password: string): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }>;
  signUp(input: { name: string; email: string; phone: string; password: string }): Promise<{ ok: true; user: PublicUser } | { ok: false; error: string }>;
  signOut(): void;
  updateProfile(patch: { name?: string; phone?: string }): void;
  changePassword(current: string, next: string): Promise<string | null>;
}

const Ctx = createContext<AuthApi | null>(null);

export function useAuth(): AuthApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    ensureSeedUsers().then((users) => {
      if (!alive) return;
      let id: string | null = null;
      try {
        id = localStorage.getItem(SESSION_KEY);
      } catch {
        id = null;
      }
      const found = users.find((u) => u.id === id);
      setUser(found ? strip(found) : null);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const setSession = (u: User | null) => {
    try {
      if (u) localStorage.setItem(SESSION_KEY, u.id);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setUser(u ? strip(u) : null);
  };

  const signIn: AuthApi['signIn'] = useCallback(async (email, password) => {
    const users = await ensureSeedUsers();
    const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.passHash !== (await hashPassword(password))) return { ok: false, error: 'Incorrect email or password.' };
    setSession(u);
    return { ok: true, user: strip(u) };
  }, []);

  const signUp: AuthApi['signUp'] = useCallback(async ({ name, email, phone, password }) => {
    const users = await ensureSeedUsers();
    const mail = email.trim().toLowerCase();
    if (users.some((x) => x.email.toLowerCase() === mail)) return { ok: false, error: 'An account with this email already exists.' };
    let customerId: string | null = null;
    try {
      const repo = await getRepository('customers');
      const row = repo.create({
        name: name.trim(),
        status: 'New',
        email: mail,
        phone: phone.trim(),
        joinedOn: new Date().toISOString().slice(0, 10),
        ordersCount: 0,
        lifetimeValue: 0,
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        marketingOptIn: true,
      });
      customerId = row.id;
    } catch {
      customerId = null;
    }
    const u: User = { id: `user-${Date.now().toString(36)}`, name: name.trim(), email: mail, phone: phone.trim(), role: 'customer', customerId, passHash: await hashPassword(password), createdAt: new Date().toISOString() };
    writeUsers([...users, u]);
    setSession(u);
    return { ok: true, user: strip(u) };
  }, []);

  const signOut = useCallback(() => setSession(null), []);

  const updateProfile: AuthApi['updateProfile'] = useCallback(
    (patch) => {
      if (!user) return;
      const users = readUsers().map((u) => (u.id === user.id ? { ...u, ...patch } : u));
      writeUsers(users);
      const me = users.find((u) => u.id === user.id);
      if (me) setUser(strip(me));
    },
    [user],
  );

  const changePassword: AuthApi['changePassword'] = useCallback(
    async (current, next) => {
      if (!user) return 'You are not signed in.';
      const users = readUsers();
      const me = users.find((u) => u.id === user.id);
      if (!me || me.passHash !== (await hashPassword(current))) return 'Current password is incorrect.';
      me.passHash = await hashPassword(next);
      writeUsers(users);
      return null;
    },
    [user],
  );

  const value = useMemo(() => ({ user, ready, signIn, signUp, signOut, updateProfile, changePassword }), [user, ready, signIn, signUp, signOut, updateProfile, changePassword]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="spinner-wrap" role="status"><span className="spinner" /> Loading…</div>;
  if (!user) return <Navigate to={`${role === 'admin' ? '/admin/login' : '/signin'}?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  if (role && user.role !== role) {
    return (
      <main className="store-wrap">
        <div className="empty" role="alert">
          <h3>Admin access only</h3>
          <p>You are signed in as {user.email}, which is not an admin account.</p>
          <a className="btn btn-primary" href="#/">Back to the shop</a>
        </div>
      </main>
    );
  }
  return <>{children}</>;
}
