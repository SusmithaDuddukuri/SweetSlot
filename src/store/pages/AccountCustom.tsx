import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { getRepository } from '../../core/repository';
import { num, str } from '../../core/rowutil';
import type { Row } from '../../core/types';
import { Spinner } from '../../core/ui/common';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';
import { useCart } from '../cart';
import { money } from '../catalog';
import { AccountTabs } from './Account';

const tone = (s: string) => (['Approved', 'Delivered', 'Baking', 'In Design'].includes(s) ? 'ok' : s === 'Declined' ? 'bad' : s === 'Quoted' ? 'warn' : 'info');

export default function AccountCustom() {
  useTitle('My custom cakes');
  const { user } = useAuth();
  const cart = useCart();
  const nav = useNavigate();
  const { toast } = useFeedback();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let alive = true;
    getRepository('custom_cakes').then((repo) => {
      if (!alive) return;
      const mine = user?.customerId ? repo.rows.filter((r) => r.customer === user.customerId) : [];
      setRows([...mine].sort((a, b) => str(b.createdAt).localeCompare(str(a.createdAt))));
    });
    return () => {
      alive = false;
    };
  }, [user?.customerId]);

  const order = (r: Row) => {
    cart.add({ kind: 'custom', id: r.id, name: str(r.title), option: `${num(r.weightKg) ?? 1} kg, ${num(r.tiers) ?? 1} tier(s)`, unitPrice: num(r.quote) ?? 0, qty: 1 });
    toast('Added to your cart', 'success');
    nav('/cart');
  };

  return (
    <>
      <h1>My custom cakes</h1>
      <AccountTabs />
      {rows === null ? <Spinner /> : rows.length === 0 ? (
        <div className="empty"><h3>No custom cakes yet</h3><p>Design one and see the price instantly.</p><Link className="btn btn-primary" to="/custom-cake">Design a cake</Link></div>
      ) : (
        <div className="box tablewrap">
          <table className="table">
            <thead><tr><th>Cake</th><th>Needed by</th><th>Status</th><th>Quote</th><th /></tr></thead>
            <tbody>
              {rows.slice(0, 50).map((r) => {
                const status = str(r.status);
                const q = num(r.quote);
                return (
                  <tr key={r.id}>
                    <td>{str(r.title)}</td>
                    <td>{str(r.requestedFor)}</td>
                    <td><span className={`pill ${tone(status)}`}>{status}</span></td>
                    <td>{q ? money(q) : 'Awaiting quote'}</td>
                    <td>{q && ['Quoted', 'Approved'].includes(status) ? <button type="button" className="btn btn-sm btn-primary" onClick={() => order(r)}>Order this cake</button> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p><Link to="/custom-cake">+ Design another cake</Link></p>
    </>
  );
}
