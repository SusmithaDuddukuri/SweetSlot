import { Link } from 'react-router-dom';
import { useTitle } from '../../core/hooks';
import { useFeedback } from '../../core/ui/feedback';
import { lineImageKind, lineLink, money } from '../catalog';
import { useCart } from '../cart';
import { Qty } from '../components';
import ProductImage from '../images/ProductImage';

export default function CartPage() {
  useTitle('Your cart');
  const cart = useCart();
  const { confirm } = useFeedback();
  if (cart.lines.length === 0) {
    return (
      <div className="empty">
        <h3>Your cart is empty</h3>
        <p>Add a cake or some chocolates to get started.</p>
        <Link className="btn btn-primary btn-lg" to="/shop">Start shopping</Link>
      </div>
    );
  }
  const clear = async () => {
    if (await confirm({ title: 'Empty cart', message: 'Remove every item from your cart?', confirmLabel: 'Empty cart', danger: true })) cart.clear();
  };
  return (
    <>
      <h1>Your cart</h1>
      <div className="cart">
        <div className="box">
          {cart.lines.map((l) => (
            <div className="line" key={l.key}>
              <Link className="thumb" to={lineLink(l.kind, l.id)}><ProductImage kind={lineImageKind(l.kind)} id={l.id} name={l.name} /></Link>
              <div>
                <h3><Link to={lineLink(l.kind, l.id)}>{l.name}</Link></h3>
                <div className="sub">{l.option}{l.note ? ` · "${l.note}"` : ''}</div>
                <div className="sub">{money(l.unitPrice)} each</div>
              </div>
              <div className="right">
                <strong>{money(l.unitPrice * l.qty)}</strong>
                <Qty value={l.qty} min={1} onChange={(n) => cart.setQty(l.key, n)} label={`quantity of ${l.name}`} />
                <button type="button" className="linkbtn" onClick={() => cart.remove(l.key)}>Remove</button>
              </div>
            </div>
          ))}
          <button type="button" className="linkbtn" onClick={clear}>Empty cart</button>
        </div>
        <aside className="box">
          <h3 style={{ marginTop: 0 }}>Summary</h3>
          <div className="sum"><span>Subtotal ({cart.count} items)</span><span>{money(cart.subtotal)}</span></div>
          <div className="sum"><span>Delivery</span><span className="muted">Calculated at checkout</span></div>
          <div className="sum total"><span>Total</span><span>{money(cart.subtotal)}</span></div>
          <Link className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', boxSizing: 'border-box', marginTop: 10 }} to="/checkout">Checkout</Link>
          <p style={{ textAlign: 'center' }}><Link to="/shop">Continue shopping</Link></p>
        </aside>
      </div>
    </>
  );
}
