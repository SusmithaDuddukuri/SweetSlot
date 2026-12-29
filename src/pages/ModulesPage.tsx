import { Link } from 'react-router-dom';
import { GROUPS, MODULES } from '../generated/registry';
import { Card, PageHeader } from '../core/ui/common';
import { moduleCount } from '../core/repository';
import { useTitle } from '../core/hooks';

export default function ModulesPage() {
  useTitle('All modules');
  return (
    <>
      <PageHeader title="All modules" icon="🗂️" subtitle={`${MODULES.length} connected registers across ${GROUPS.length} domains.`} crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Modules' }]} />
      {GROUPS.map((g) => (
        <section key={g.name} className="module-group">
          <h2>
            {g.icon} {g.name}
          </h2>
          <div className="module-cards">
            {MODULES.filter((m) => m.group === g.name).map((m) => (
              <Card key={m.id} className="module-card">
                <h3>
                  <span aria-hidden="true">{m.icon}</span> {m.title}
                </h3>
                <p className="muted">{m.description}</p>
                <p className="module-meta">
                  <strong>{moduleCount(m.id)}</strong> records · {m.fields.length} fields
                </p>
                <div className="row-gap">
                  <Link className="btn btn-sm btn-primary" to={`/m/${m.id}`}>Open</Link>
                  <Link className="btn btn-sm" to={`/m/${m.id}/new`}>+ New</Link>
                  <Link className="btn btn-sm" to={`/m/${m.id}?view=analytics`}>Analytics</Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
