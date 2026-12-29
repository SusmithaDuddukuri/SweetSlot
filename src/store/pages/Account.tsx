import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';

export function AccountTabs() {
  return (
    <div className="tabs2">
      <NavLink to="/account" end>Profile</NavLink>
      <NavLink to="/account/orders">My orders</NavLink>
      <NavLink to="/account/custom">My custom cakes</NavLink>
    </div>
  );
}

export default function Account() {
  useTitle('My account');
  const { user, updateProfile, changePassword, signOut } = useAuth();
  const { toast } = useFeedback();
  const nav = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [nameErr, setNameErr] = useState('');
  if (!user) return null;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setNameErr('Name is too short.');
    setNameErr('');
    updateProfile({ name: name.trim(), phone: phone.trim() });
    toast('Profile saved', 'success');
  };
  const pw = async (e: FormEvent) => {
    e.preventDefault();
    if (nw.length < 6) return setPwErr('New password needs at least 6 characters.');
    const err = await changePassword(cur, nw);
    setPwErr(err ?? '');
    if (!err) {
      setCur('');
      setNw('');
      toast('Password changed', 'success');
    }
  };

  return (
    <>
      <h1>My account</h1>
      <AccountTabs />
      <div className="two">
        <form className="box" onSubmit={save} noValidate>
          <h3 style={{ marginTop: 0 }}>Profile</h3>
          <div className="field"><label htmlFor="pe">Email</label><input id="pe" value={user.email} disabled /></div>
          <div className="field"><label htmlFor="pn">Name</label><input id="pn" value={name} onChange={(e) => setName(e.target.value)} />{nameErr && <span className="err" role="alert">{nameErr}</span>}</div>
          <div className="field"><label htmlFor="pp">Phone</label><input id="pp" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <button type="submit" className="btn btn-primary">Save profile</button>
        </form>
        <form className="box" onSubmit={pw} noValidate>
          <h3 style={{ marginTop: 0 }}>Change password</h3>
          <div className="field"><label htmlFor="cp">Current password</label><input id="cp" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></div>
          <div className="field"><label htmlFor="np">New password</label><input id="np" type="password" autoComplete="new-password" value={nw} onChange={(e) => setNw(e.target.value)} />{pwErr && <span className="err" role="alert">{pwErr}</span>}</div>
          <button type="submit" className="btn btn-primary">Update password</button>
        </form>
      </div>
      <p style={{ marginTop: 18 }}>
        {user.role === 'admin' && <Link className="btn" to="/admin">Open admin panel</Link>}{' '}
        <button type="button" className="btn" onClick={() => { signOut(); nav('/'); }}>Sign out</button>
      </p>
    </>
  );
}
