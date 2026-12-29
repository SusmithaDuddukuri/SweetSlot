import type { ReactNode } from 'react';
import type { InputProps, Scalar } from '../types';
import { useRefRows } from './refs';
import { str } from '../rowutil';

export function Control({ id, label, required, error, hint, children }: { id: string; label: string; required?: boolean; error?: string | null; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className={`control ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span className="error-text" id={`${id}-err`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

interface TextProps extends InputProps {
  type?: 'text' | 'email' | 'tel' | 'date';
  maxLength?: number;
  placeholder?: string;
  hint?: ReactNode;
}

export function TextControl({ id, field, value, onChange, error, disabled, type = 'text', maxLength, placeholder, hint }: TextProps) {
  return (
    <Control id={id} label={field.label} required={field.required} error={error} hint={hint}>
      <input
        id={id}
        type={type}
        value={str(value)}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
    </Control>
  );
}

export function TextAreaControl({ id, field, value, onChange, error, disabled, maxLength, placeholder }: TextProps) {
  return (
    <Control id={id} label={field.label} required={field.required} error={error} hint={maxLength ? `${str(value).length}/${maxLength}` : undefined}>
      <textarea id={id} rows={4} value={str(value)} maxLength={maxLength} placeholder={placeholder} disabled={disabled} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
    </Control>
  );
}

interface NumProps extends InputProps {
  step?: number;
  min?: number;
  max?: number;
  hint?: ReactNode;
}

export function NumberControl({ id, field, value, onChange, error, disabled, step = 1, min, max, hint }: NumProps) {
  return (
    <Control id={id} label={field.unit ? `${field.label} (${field.unit})` : field.label} required={field.required} error={error} hint={hint}>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value === null || value === undefined ? '' : String(value)}
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    </Control>
  );
}

export function SelectControl({ id, field, value, onChange, error, disabled, options }: InputProps & { options: string[] }) {
  return (
    <Control id={id} label={field.label} required={field.required} error={error}>
      <select id={id} value={str(value)} disabled={disabled} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)}>
        {!field.required && <option value="">— none —</option>}
        {field.required && str(value) === '' && <option value="">Select…</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Control>
  );
}

export function CheckControl({ id, field, value, onChange, disabled }: InputProps) {
  return (
    <div className="control control-check">
      <label htmlFor={id}>
        <input id={id} type="checkbox" checked={value === true} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /> {field.label}
      </label>
    </div>
  );
}

export function RefControl({ id, field, value, onChange, error, disabled, moduleId }: InputProps & { moduleId: string }) {
  const { rows, label, ready } = useRefRows(moduleId);
  return (
    <Control id={id} label={field.label} required={field.required} error={error} hint={ready ? `${rows.length} records in ${moduleId}` : 'Loading options…'}>
      <select id={id} value={str(value)} disabled={disabled || !ready} aria-invalid={!!error} onChange={(e) => onChange(e.target.value === '' ? null : e.target.value)}>
        <option value="">— none —</option>
        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {label(r)}
          </option>
        ))}
      </select>
    </Control>
  );
}

export type { Scalar };
