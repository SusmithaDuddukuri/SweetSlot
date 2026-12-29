import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useRepo, useTitle } from '../core/hooks';
import { useModule } from '../core/useModule';
import { EmptyState, PageHeader, Spinner, Tabs } from '../core/ui/common';
import { ListView, exportCsv } from '../core/views/ListView';
import { BoardView } from '../core/views/BoardView';
import { AnalyticsView } from '../core/views/AnalyticsView';
import { ReportsView } from '../core/views/ReportsView';

type ViewId = 'list' | 'board' | 'analytics' | 'reports';

export default function ModulePage() {
  const { moduleId } = useParams();
  const { meta, runtime, error } = useModule(moduleId);
  const { repo, rows, error: repoError } = useRepo(meta ? moduleId : undefined);
  const [params, setParams] = useSearchParams();
  useTitle(meta?.title ?? 'Module');

  if (!meta) {
    return (
      <EmptyState title="Module not found" action={<Link className="btn btn-primary" to="/modules">Browse all modules</Link>}>
        There is no module called “{moduleId}”.
      </EmptyState>
    );
  }
  if (error || repoError) return <EmptyState title="Could not load this module">{error ?? repoError}</EmptyState>;

  const tabs: { id: ViewId; label: string }[] = [{ id: 'list', label: 'List' }];
  if (meta.statusField) tabs.push({ id: 'board', label: 'Board' });
  tabs.push({ id: 'analytics', label: 'Analytics' }, { id: 'reports', label: 'Reports' });
  const requested = params.get('view') as ViewId | null;
  const view: ViewId = tabs.some((t) => t.id === requested) ? (requested as ViewId) : 'list';

  return (
    <>
      <PageHeader
        icon={meta.icon}
        title={meta.title}
        subtitle={meta.description}
        crumbs={[{ label: 'Admin', to: '/admin' }, { label: meta.group }, { label: meta.title }]}
        actions={
          <>
            {meta.geo && (
              <Link className="btn" to={`/map?layers=${meta.id}`}>
                View on map
              </Link>
            )}
            <button type="button" className="btn" disabled={!runtime || !repo} onClick={() => runtime && exportCsv(meta, runtime, rows, `${meta.id}-all`)}>
              Export all
            </button>
            <Link className="btn btn-primary" to={`/m/${meta.id}/new`}>
              + New {meta.singular}
            </Link>
          </>
        }
      />
      <Tabs
        tabs={tabs}
        active={view}
        onChange={(id) => {
          const next = new URLSearchParams(params);
          if (id === 'list') next.delete('view');
          else next.set('view', id);
          setParams(next);
        }}
      />
      {!runtime || !repo ? (
        <Spinner label={`Loading ${meta.title.toLowerCase()}…`} />
      ) : view === 'list' ? (
        <ListView meta={meta} runtime={runtime} repo={repo} rows={rows} />
      ) : view === 'board' ? (
        <BoardView meta={meta} runtime={runtime} repo={repo} rows={rows} />
      ) : view === 'analytics' ? (
        <AnalyticsView meta={meta} runtime={runtime} rows={rows} />
      ) : (
        <ReportsView meta={meta} runtime={runtime} rows={rows} />
      )}
    </>
  );
}
