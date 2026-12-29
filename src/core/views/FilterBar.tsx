import { useState } from 'react';
import type { FieldDef, FieldType, FilterCriterion, FilterOp, ModuleMeta, Scalar } from '../types';
import { useRefRows } from '../ui/refs';

export const OPS: Record<FieldType, FilterOp[]> = {
  text: ['contains', 'equals', 'empty', 'notEmpty'],
  longtext: ['contains', 'empty', 'notEmpty'],
  email: ['contains', 'equals', 'empty', 'notEmpty'],
  phone: ['contains', 'equals', 'empty', 'notEmpty'],
  int: ['gte', 'lte', 'between', 'equals', 'empty'],
  number: ['gte', 'lte', 'between', 'equals', 'empty'],
  money: ['gte', 'lte', 'between', 'equals', 'empty'],
  percent: ['gte', 'lte', 'between', 'equals', 'empty'],
  lat: ['gte', 'lte', 'between'],
  lng: ['gte', 'lte', 'between'],
  date: ['gte', 'lte', 'between', 'empty'],
  enum: ['in', 'equals'],
  bool: ['is'],
  ref: ['equals', 'empty', 'notEmpty'],
};

export const OP_LABEL: Record<FilterOp, string> = {
  contains: 'contains',
  equals: 'equals',
  in: 'is one of',
  gte: '≥ / on or after',
  lte: '≤ / on or before',
  between: 'between',
  is: 'is',
  empty: 'is empty',
  notEmpty: 'is not empty',
};

export function describeCriterion(c: FilterCriterion, meta: ModuleMeta): string {
  const f = meta.fields.find((x) => x.key === c.field);
  const label = f?.label ?? c.field;
  switch (c.op) {
    case 'in':
      return `${label}: ${(c.values ?? []).join(', ')}`;
    case 'between':
      return `${label}: ${String(c.value)} – ${String(c.value2)}`;
    case 'empty':
    case 'notEmpty':
      return `${label} ${OP_LABEL[c.op]}`;
    case 'is':
      return `${label}: ${c.value === true ? 'Yes' : 'No'}`;
    default:
      return `${label} ${OP_LABEL[c.op]} ${String(c.value ?? '')}`;
  }
}

function ValueInput({ field, op, value, value2, values, onChange }: { field: FieldDef; op: FilterOp; value: Scalar; value2: Scalar; values: string[]; onChange: (p: { value?: Scalar; value2?: Scalar; values?: string[] }) => void }) {
  const refs = useRefRows(field.type === 'ref' ? field.refModule : undefined);
  if (op === 'empty' || op === 'notEmpty') return null;
  if (field.type === 'enum' && op === 'in') {
    return (
      <div className="check-group" role="group" aria-label={`${field.label} values`}>
        {(field.options ?? []).map((o) => (
          <label key={o}>
            <input type="checkbox" checked={values.includes(o)} onChange={(e) => onChange({ values: e.target.checked ? [...values, o] : values.filter((x) => x !== o) })} /> {o}
          </label>
        ))}
      </div>
    );
  }
  if (field.type === 'enum') {
    return (
      <select value={String(value ?? '')} onChange={(e) => onChange({ value: e.target.value })} aria-label="Value">
        <option value="">Select…</option>
        {(field.options ?? []).map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  if (field.type === 'bool') {
    return (
      <select value={String(value ?? 'true')} onChange={(e) => onChange({ value: e.target.value === 'true' })} aria-label="Value">
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    );
  }
  if (field.type === 'ref') {
    return (
      <select value={String(value ?? '')} onChange={(e) => onChange({ value: e.target.value })} aria-label="Value">
        <option value="">Select…</option>
        {refs.rows.map((r) => (
          <option key={r.id} value={r.id}>
            {refs.label(r)}
          </option>
        ))}
      </select>
    );
  }
  const isDate = field.type === 'date';
  const isNum = ['int', 'number', 'money', 'percent', 'lat', 'lng'].includes(field.type);
  const inputType = isDate ? 'date' : isNum ? 'number' : 'text';
  const parse = (s: string): Scalar => (isNum ? (s === '' ? null : Number(s)) : s);
  return (
    <>
      <input type={inputType} step="any" aria-label="Value" value={value === null || value === undefined ? '' : String(value)} onChange={(e) => onChange({ value: parse(e.target.value) })} />
      {op === 'between' && <input type={inputType} step="any" aria-label="Upper value" value={value2 === null || value2 === undefined ? '' : String(value2)} onChange={(e) => onChange({ value2: parse(e.target.value) })} />}
    </>
  );
}

export function FilterBar({ meta, filters, onChange }: { meta: ModuleMeta; filters: FilterCriterion[]; onChange: (f: FilterCriterion[]) => void }) {
  const [fieldKey, setFieldKey] = useState(meta.fields[0]?.key ?? '');
  const field = meta.fields.find((f) => f.key === fieldKey) ?? meta.fields[0];
  const ops = OPS[field.type];
  const [op, setOp] = useState<FilterOp>(ops[0]);
  const [draft, setDraft] = useState<{ value?: Scalar; value2?: Scalar; values?: string[] }>({});

  const effectiveOp = ops.includes(op) ? op : ops[0];

  const add = () => {
    const c: FilterCriterion = { field: field.key, op: effectiveOp, value: draft.value ?? (field.type === 'bool' ? true : undefined), value2: draft.value2, values: draft.values };
    const needsValue = !['empty', 'notEmpty'].includes(effectiveOp);
    if (needsValue) {
      if (effectiveOp === 'in' && (!c.values || c.values.length === 0)) return;
      if (effectiveOp !== 'in' && (c.value === undefined || c.value === null || c.value === '')) return;
      if (effectiveOp === 'between' && (c.value2 === undefined || c.value2 === null || c.value2 === '')) return;
    }
    onChange([...filters, c]);
    setDraft({});
  };

  return (
    <div className="filterbar">
      <div className="filter-builder">
        <select
          aria-label="Filter field"
          value={field.key}
          onChange={(e) => {
            setFieldKey(e.target.value);
            setOp(OPS[meta.fields.find((f) => f.key === e.target.value)?.type ?? 'text'][0]);
            setDraft({});
          }}
        >
          {meta.fields.map((f) => (
            <option key={f.key} value={f.key}>
              {f.label}
            </option>
          ))}
        </select>
        <select aria-label="Filter operator" value={effectiveOp} onChange={(e) => setOp(e.target.value as FilterOp)}>
          {ops.map((o) => (
            <option key={o} value={o}>
              {OP_LABEL[o]}
            </option>
          ))}
        </select>
        <ValueInput field={field} op={effectiveOp} value={draft.value ?? null} value2={draft.value2 ?? null} values={draft.values ?? []} onChange={(p) => setDraft((d) => ({ ...d, ...p }))} />
        <button type="button" className="btn btn-sm btn-primary" onClick={add}>
          Add filter
        </button>
      </div>
      {filters.length > 0 && (
        <div className="chips">
          {filters.map((c, i) => (
            <span className="chip" key={`${c.field}-${i}`}>
              {describeCriterion(c, meta)}
              <button type="button" aria-label="Remove filter" onClick={() => onChange(filters.filter((_, j) => j !== i))}>
                ✕
              </button>
            </span>
          ))}
          <button type="button" className="btn btn-sm" onClick={() => onChange([])}>
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
