import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { getRepository } from '../../core/repository';
import { str } from '../../core/rowutil';
import type { Row } from '../../core/types';
import { Spinner } from '../../core/ui/common';
import { useAuth } from '../auth';
import { money } from '../catalog';
import { statusTone } from '../checkout';
import { AccountTabs } from './Account';

export default function AccountOrders() {
  useTitle('My orders');
  const { user } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let alive = true;
    getRepository('orders').then((repo) => {
      if (!alive) return;
      const mine = user?.customerId ? repo.rows.filter((r) => r.customer === user.customerId) : [];
      mine.sort((a, b) => str(b.createdAt).localeCompare(str(a.createdAt)) || str(b.orderDate).localeCompare(str(a.orderDate)));
      setRows(mine);
    });
    return () => {
      alive = false;
    };
  }, [user?.customerId]);

  return (
    <>
      <h1>My orders</h1>
      <AccountTabs />
      {rows === null ? <Spinner /> : rows.length === 0 ? (
        <div className="empty"><h3>No orders yet</h3><p>When you place an order it will show up here.</p><Link className="btn btn-primary" to="/shop">Start shopping</Link></div>
      ) : (
        <div className="box tablewrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Placed</th><th>Delivery</th><th>Status</th><th>Total</th><th /></tr></thead>
            <tbody>
              {rows.slice(0, 50).map((r) => (
                <tr key={r.id}>
                  <td><Link to={`/account/orders/${r.id}`}>{str(r.reference)}</Link></td>
                  <td>{str(r.orderDate)}</td>
                  <td>{str(r.deliveryDate)}</td>
                  <td><span className={`pill ${statusTone(str(r.status))}`}>{str(r.status)}</span></td>
                  <td>{money(Number(r.total) || 0)}</td>
                  <td><Link className="btn btn-sm" to={`/account/orders/${r.id}`}>Details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
