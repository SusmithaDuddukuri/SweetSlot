import { Link, useParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { getRepository } from '../../core/repository';
import { num, str } from '../../core/rowutil';
import { Spinner } from '../../core/ui/common';
import { useFeedback } from '../../core/ui/feedback';
import { useAuth } from '../auth';
import { lineImageKind, lineLink, money } from '../catalog';
import { STATUS_FLOW, savedLines, statusTone } from '../checkout';
import { Notice } from '../components';
import ProductImage from '../images/ProductImage';
import { useRow } from '../useRow';

export function OrderView({ id, mine }: { id: string | undefined; mine: boolean }) {
  const { row, loading, reload } = useRow('orders', id);
  const { user } = useAuth();
  const { confirm, toast } = useFeedback();
  useTitle(row ? `Order ${str(row.reference)}` : 'Order');
  if (loading) return <Spinner />;
  if (!row || (mine && row.customer !== user?.customerId && user?.role !== 'admin')) {
    return <Notice title="Order not found" action={<Link className="btn btn-primary" to={mine ? '/account/orders' : '/track'}>Back</Link>}>We could not find that order{mine ? ' on your account' : ''}.</Notice>;
  }
  const status = str(row.status);
  const lines = savedLines(row.id);
  const idx = STATUS_FLOW.indexOf(status);
  const cancellable = mine && (status === 'Placed' || status === 'Confirmed');

  const cancel = async () => {
    if (!(await confirm({ title: 'Cancel order', message: `Cancel order ${str(row.reference)}?`, confirmLabel: 'Cancel order', danger: true }))) return;
    const repo = await getRepository('orders');
    repo.update(row.id, { status: 'Cancelled', paymentStatus: str(row.paymentStatus) === 'Paid' ? 'Refunded' : str(row.paymentStatus) });
    toast('Order cancelled', 'success');
    reload();
  };

  return (
    <>
      <h1>Order {str(row.reference)} <span className={`pill ${statusTone(status)}`}>{status}</span></h1>
      {status === 'Cancelled' ? (
        <div className="banner-err">This order was cancelled.</div>
      ) : (
        <div className="timeline" aria-label="Order progress">
          {STATUS_FLOW.map((s, i) => <div key={s} className={`step ${i <= idx ? 'done' : ''}`}>{s}</div>)}
        </div>
      )}
      <div className="cart">
        <div className="box">
          <h3 style={{ marginTop: 0 }}>Items</h3>
          {lines.length === 0 ? <p className="muted">{str(row.notes) || `${num(row.items) ?? 0} items`}</p> : lines.map((l) => (
            <div className="line" key={l.key}>
              <div className="thumb"><ProductImage kind={lineImageKind(l.kind)} id={l.id} name={l.name} /></div>
              <div><h3><Link to={lineLink(l.kind, l.id)}>{l.name}</Link></h3><div className="sub">{l.option} × {l.qty}{l.note ? ` · "${l.note}"` : ''}</div></div>
              <strong>{money(l.qty * l.unitPrice)}</strong>
            </div>
          ))}
        </div>
        <aside className="box">
          <h3 style={{ marginTop: 0 }}>Details</h3>
          <div className="sum"><span>Placed on</span><span>{str(row.orderDate)}</span></div>
          <div className="sum"><span>{str(row.deliveryType)}</span><span>{str(row.deliveryDate)}</span></div>
          <div className="sum"><span>Slot</span><span>{str(row.slot) || '-'}</span></div>
          <div className="sum"><span>Occasion</span><span>{str(row.occasion)}</span></div>
          <div className="sum"><span>Payment</span><span>{str(row.paymentStatus)}</span></div>
          <div className="sum total"><span>Total</span><span>{money(num(row.total) ?? 0)}</span></div>
          {cancellable && <button type="button" className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }} onClick={cancel}>Cancel order</button>}
        </aside>
      </div>
      <p><Link to={mine ? '/account/orders' : '/track'}>← Back</Link></p>
    </>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  return <OrderView id={id} mine />;
}
