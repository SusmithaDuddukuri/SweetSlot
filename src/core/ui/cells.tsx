import { fmtDate, fmtDec, fmtInt, fmtMoney, str, num } from '../rowutil';
import type { Scalar } from '../types';
import { StatusBadge } from './common';

export function Dash() {
  return <span className="muted">—</span>;
}

export function TextCellView({ value, max = 60 }: { value: Scalar; max?: number }) {
  const s = str(value);
  if (!s) return <Dash />;
  return <span title={s.length > max ? s : undefined}>{s.length > max ? `${s.slice(0, max - 1)}…` : s}</span>;
}

export function NumCellView({ value, kind, unit }: { value: Scalar; kind: 'int' | 'number' | 'money' | 'percent'; unit?: string }) {
  const n = num(value);
  if (n === null) return <Dash />;
  let text: string;
  if (kind === 'money') text = fmtMoney(n);
  else if (kind === 'percent') text = `${fmtDec(n)}%`;
  else if (kind === 'int') text = fmtInt(n);
  else text = fmtDec(n);
  return <span className="num">{unit && kind !== 'money' && kind !== 'percent' ? `${text} ${unit}` : text}</span>;
}

export function DateCellView({ value }: { value: Scalar }) {
  const s = str(value);
  return s ? <span>{fmtDate(s)}</span> : <Dash />;
}

export function EnumCellView({ value }: { value: Scalar }) {
  return <StatusBadge value={str(value)} />;
}

export function BoolCellView({ value }: { value: Scalar }) {
  return value === true ? <span className="yes">Yes</span> : <span className="muted">No</span>;
}

export function LinkCellView({ value, kind }: { value: Scalar; kind: 'email' | 'phone' }) {
  const s = str(value);
  if (!s) return <Dash />;
  return (
    <a href={kind === 'email' ? `mailto:${s}` : `tel:${s.replace(/\s+/g, '')}`} onClick={(e) => e.stopPropagation()}>
      {s}
    </a>
  );
}

export function GeoCellView({ value }: { value: Scalar }) {
  const n = num(value);
  return n === null ? <Dash /> : <span className="num">{n.toFixed(4)}°</span>;
}
