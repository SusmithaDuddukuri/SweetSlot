import { Link } from 'react-router-dom';
import { useTitle } from '../core/hooks';
import { Notice } from './components';

export default function StoreNotFound() {
  useTitle('Page not found');
  return (
    <Notice title="Page not found" action={<div style={{ display: 'flex', gap: 8 }}><Link className="btn btn-primary" to="/">Back to the shop</Link><Link className="btn" to="/admin">Admin</Link></div>}>
      The page you are looking for does not exist.
    </Notice>
  );
}
