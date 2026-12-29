import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRepo, useTitle } from '../core/hooks';
import { useModule } from '../core/useModule';
import { blankRow } from '../core/repository';
import type { Row, Scalar } from '../core/types';
import { EmptyState, PageHeader, Spinner } from '../core/ui/common';
import { useFeedback } from '../core/ui/feedback';

export default function RecordFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { moduleId, recordId } = useParams();
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const { meta, runtime } = useModule(moduleId);
  const { repo, error } = useRepo(meta ? moduleId : undefined);
  const [draft, setDraft] = useState<Row | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const [submitted, setSubmitted] = useState(false);
  useTitle(mode === 'create' ? `New ${meta?.singular ?? 'record'}` : `Edit ${meta?.singular ?? 'record'}`);

  useEffect(() => {
    if (!meta || !repo) return;
    if (mode === 'create') setDraft(blankRow(meta));
    else {
      const r = repo.get(recordId ?? '');
      setDraft(r ? { ...r } : null);
    }
    setErrors({});
    setSubmitted(false);
  }, [meta, repo, mode, recordId]);

  if (!meta) {
    return (
      <EmptyState title="Module not found" action={<Link className="btn btn-primary" to="/modules">Browse all modules</Link>}>
        There is no module called “{moduleId}”.
      </EmptyState>
    );
  }
  if (error) return <EmptyState title="Could not load form">{error}</EmptyState>;
  if (!repo || !runtime) return <Spinner />;
  if (!draft) {
    return mode === 'edit' ? (
      <EmptyState title="Record not found" action={<Link className="btn btn-primary" to={`/m/${meta.id}`}>Back to {meta.title}</Link>}>
        “{recordId}” does not exist or was deleted.
      </EmptyState>
    ) : (
      <Spinner />
    );
  }

  const setField = (key: string, value: Scalar) => {
    const next = { ...draft, [key]: value } as Row;
    setDraft(next);
    if (submitted || errors[key]) setErrors((e) => ({ ...e, [key]: runtime.kit[key]?.validate(value, next) ?? null }));
  };

  const validateAll = (row: Row) => {
    const out: Record<string, string | null> = {};
    for (const f of meta.fields) out[f.key] = runtime.kit[f.key]?.validate(row[f.key], row) ?? null;
    return out;
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateAll(draft);
    setErrors(errs);
    const firstBad = meta.fields.find((f) => errs[f.key]);
    if (firstBad) {
      toast(`Please fix: ${firstBad.label}`, 'error');
      document.getElementById(`f-${firstBad.key}`)?.focus();
      return;
    }
    const values: Partial<Row> = {};
    for (const f of meta.fields) values[f.key] = draft[f.key];
    if (mode === 'create') {
      const created = repo.create(values);
      toast(`${meta.singular} created`);
      navigate(`/m/${meta.id}/${created.id}`);
    } else if (recordId) {
      repo.update(recordId, values);
      toast(`${meta.singular} saved`);
      navigate(`/m/${meta.id}/${recordId}`);
    }
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <>
      <PageHeader
        icon={meta.icon}
        title={mode === 'create' ? `New ${meta.singular}` : `Edit ${meta.singular}`}
        crumbs={[{ label: 'Admin', to: '/admin' }, { label: meta.title, to: `/m/${meta.id}` }, { label: mode === 'create' ? 'New' : 'Edit' }]}
      />
      <form className="form card" onSubmit={onSubmit} noValidate>
        {submitted && errorCount > 0 && (
          <div className="form-summary" role="alert">
            {errorCount} field{errorCount === 1 ? '' : 's'} need attention.
          </div>
        )}
        <div className="form-grid">
          {meta.fields.map((f) => {
            const Input = runtime.kit[f.key]?.Input;
            if (!Input) return null;
            return (
              <div key={f.key} className={f.type === 'longtext' ? 'wide' : ''}>
                <Input id={`f-${f.key}`} field={f} value={draft[f.key] ?? null} onChange={(v) => setField(f.key, v)} error={errors[f.key] ?? null} />
              </div>
            );
          })}
        </div>
        <div className="form-actions">
          <Link className="btn" to={mode === 'edit' && recordId ? `/m/${meta.id}/${recordId}` : `/m/${meta.id}`}>
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary">
            {mode === 'create' ? `Create ${meta.singular}` : 'Save changes'}
          </button>
        </div>
      </form>
    </>
  );
}
