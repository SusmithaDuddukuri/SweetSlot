import type { FilterCriterion } from './types';

const nrm = (v: unknown): string => String(v ?? '').toLowerCase();

export function matchText(value: string, c: FilterCriterion): boolean {
  const v = value.toLowerCase();
  switch (c.op) {
    case 'contains':
      return v.includes(nrm(c.value));
    case 'equals':
      return v === nrm(c.value);
    case 'empty':
      return value.trim() === '';
    case 'notEmpty':
      return value.trim() !== '';
    default:
      return true;
  }
}

export function matchNumber(value: number | null, c: FilterCriterion): boolean {
  const a = c.value === undefined || c.value === null || c.value === '' ? null : Number(c.value);
  const b = c.value2 === undefined || c.value2 === null || c.value2 === '' ? null : Number(c.value2);
  switch (c.op) {
    case 'empty':
      return value === null;
    case 'notEmpty':
      return value !== null;
    case 'equals':
      return value !== null && a !== null && value === a;
    case 'gte':
      return value !== null && a !== null && value >= a;
    case 'lte':
      return value !== null && a !== null && value <= a;
    case 'between': {
      if (value === null || a === null || b === null) return false;
      return value >= Math.min(a, b) && value <= Math.max(a, b);
    }
    default:
      return true;
  }
}

export function matchDate(value: string, c: FilterCriterion): boolean {
  const a = String(c.value ?? '');
  const b = String(c.value2 ?? '');
  switch (c.op) {
    case 'empty':
      return value === '';
    case 'notEmpty':
      return value !== '';
    case 'gte':
      return value !== '' && a !== '' && value >= a;
    case 'lte':
      return value !== '' && a !== '' && value <= a;
    case 'equals':
      return value === a;
    case 'between': {
      if (value === '' || a === '' || b === '') return false;
      const lo = a < b ? a : b;
      const hi = a < b ? b : a;
      return value >= lo && value <= hi;
    }
    default:
      return true;
  }
}

export function matchEnum(value: string, c: FilterCriterion): boolean {
  switch (c.op) {
    case 'in':
      return (c.values ?? []).includes(value);
    case 'equals':
      return value === String(c.value ?? '');
    case 'empty':
      return value === '';
    case 'notEmpty':
      return value !== '';
    default:
      return true;
  }
}

export function matchBool(value: boolean, c: FilterCriterion): boolean {
  if (c.op === 'is' || c.op === 'equals') return value === (c.value === true || c.value === 'true');
  return true;
}

export function matchRef(value: string | null, c: FilterCriterion): boolean {
  switch (c.op) {
    case 'equals':
      return value !== null && value === String(c.value ?? '');
    case 'empty':
      return value === null || value === '';
    case 'notEmpty':
      return value !== null && value !== '';
    default:
      return true;
  }
}

export const cmpText = (a: string, b: string): number => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true });

export function cmpNum(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

export function cmpEnum(options: readonly string[], a: string, b: string): number {
  const ia = options.indexOf(a);
  const ib = options.indexOf(b);
  return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
}

export function cmpBool(a: boolean, b: boolean): number {
  return Number(a) - Number(b);
}
