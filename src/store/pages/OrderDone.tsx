import { Link, useParams } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { str } from '../../core/rowutil';
import { Spinner } from '../../core/ui/common';
import { useRow } from '../useRow';
import { Notice } from '../components';

export default function OrderDone() {
  const { id } = useParams();
  const { row, loading } = useRow('orders', id);
  useTitle('Order placed');
  if (loading) return <Spinner />;
  if (!row) return <Notice title="Order not found" action={<Link className="btn btn-primary" to="/shop">Back to the shop</Link>} />;
  return (
    <Notice
      title="🎉 Thank you! Your order is placed"
      action={
        <div className="row-gap" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link className="btn btn-primary" to={`/account/orders/${row.id}`}>View order</Link>
          <Link className="btn" to="/shop">Keep shopping</Link>
        </div>
      }
    >
      Your order number is <strong>{str(row.reference)}</strong>. Delivery on {str(row.deliveryDate)}, {str(row.slot)}.
    </Notice>
  );
}
