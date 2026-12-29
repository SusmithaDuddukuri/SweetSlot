import { Link, useLocation } from 'react-router-dom';
import { EmptyState } from '../core/ui/common';
import { useTitle } from '../core/hooks';

export default function NotFound() {
  const { pathname } = useLocation();
  useTitle('Page not found');
  return (
    <EmptyState
      title="Page not found"
      action={
        <div className="row-gap">
          <Link className="btn btn-primary" to="/admin">Go to dashboard</Link>
          <Link className="btn" to="/modules">Browse modules</Link>
        </div>
      }
    >
      Nothing lives at <code>{pathname}</code>.
    </EmptyState>
  );
}
