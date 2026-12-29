import { useState, type FormEvent } from 'react';
import { useTitle } from '../../core/hooks';
import { getRepository } from '../../core/repository';
import { str } from '../../core/rowutil';
import type { Row } from '../../core/types';
import { OrderView } from './OrderDetail';

export default function Track() {
  useTitle('Track your order');
  const [ref, setRef] = useState('');
  const [found, setFound] = useState<Row | null>(null);
  const [error, setError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const t = ref.trim().toUpperCase();
    if (!t) return setError('Enter your order number, e.g. ORD-1001.');
    const repo = await getRepository('orders');
    const row = repo.rows.find((r) => str(r.reference).toUpperCase() === t);
    if (!row) {
      setFound(null);
      return setError(`We could not find an order numbered ${t}.`);
    }
    setError('');
    setFound(row);
  };
  return (
    <div>
      <div className="auth box" style={{ margin: '10px auto 20px' }}>
        <h1>Track your order</h1>
        <form onSubmit={submit} noValidate>
          <div className="field"><label htmlFor="tref">Order number</label><input id="tref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="ORD-1001" />{error && <span className="err" role="alert">{error}</span>}</div>
          <button type="submit" className="btn btn-primary">Track</button>
        </form>
      </div>
      {found && <OrderView id={found.id} mine={false} />}
    </div>
  );
}
