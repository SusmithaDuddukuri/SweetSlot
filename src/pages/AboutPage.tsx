import { Link } from 'react-router-dom';
import { GROUPS, MODULES } from '../generated/registry';
import { Card, PageHeader } from '../core/ui/common';
import { useTitle } from '../core/hooks';

export default function AboutPage() {
  useTitle('About');
  const fields = MODULES.reduce((a, m) => a + m.fields.length, 0);
  const records = MODULES.reduce((a, m) => a + m.seedCount, 0);
  return (
    <>
      <PageHeader title="About SweetSlot" icon="ℹ️" crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'About' }]} />
      <div className="grid-2">
        <Card title="What it is">
          <p>
            SweetSlot is a booking and operations workspace for a cake and chocolate business: orders, custom cake requests, tastings, delivery slots, catalogue, kitchen production, customers, stores and finance in one connected set of registers.
          </p>
          <p>
            It currently holds <strong>{MODULES.length}</strong> modules in <strong>{GROUPS.length}</strong> domains, <strong>{fields}</strong> typed fields and <strong>{records.toLocaleString('en-IN')}</strong> demo records. All names, places and figures are synthetic.
          </p>
          <Link className="btn btn-primary" to="/modules">Browse modules</Link>
        </Card>
        <Card title="Stack">
          <ul className="plain-list">
            <li>React 19 + TypeScript (strict), Vite 8</li>
            <li>React Router 7 (hash routing, lazily loaded routes)</li>
            <li>Per-module code splitting; data loaded on demand</li>
            <li>Custom SVG charts and map, no external services</li>
            <li>Vitest suite covering every module's validators, filters, stats and reports</li>
            <li>Quote builder and booking calendar tools</li>
          </ul>
        </Card>
      </div>
    </>
  );
}
