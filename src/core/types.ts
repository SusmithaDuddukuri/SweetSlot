import type { ComponentType } from 'react';

export type Scalar = string | number | boolean | null;

export type Row = {
  id: string;
  createdAt: string;
  updatedAt: string;
  [key: string]: Scalar;
};

export type FieldType =
  | 'text'
  | 'longtext'
  | 'int'
  | 'number'
  | 'money'
  | 'percent'
  | 'date'
  | 'enum'
  | 'bool'
  | 'email'
  | 'phone'
  | 'lat'
  | 'lng'
  | 'ref';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  options?: string[];
  refModule?: string;
  min?: number;
  max?: number;
  unit?: string;
  listed: boolean;
}

export interface ModuleMeta {
  id: string;
  title: string;
  singular: string;
  group: string;
  icon: string;
  description: string;
  titleField: string;
  statusField: string | null;
  dateField: string | null;
  geo: boolean;
  seedCount: number;
  fields: FieldDef[];
}

export type FilterOp =
  | 'contains'
  | 'equals'
  | 'in'
  | 'gte'
  | 'lte'
  | 'between'
  | 'is'
  | 'empty'
  | 'notEmpty';

export interface FilterCriterion {
  field: string;
  op: FilterOp;
  value?: Scalar;
  value2?: Scalar;
  values?: string[];
}

export interface FieldStat {
  key: string;
  label: string;
  type: FieldType;
  count: number;
  missing: number;
  distinct: number;
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  sum?: number;
  buckets: { label: string; value: number }[];
  series: { x: string; y: number }[];
}

export interface ReportTable {
  columns: string[];
  rows: (string | number)[][];
  note?: string;
}

export interface ReportDef {
  id: string;
  title: string;
  description: string;
  run(rows: Row[]): ReportTable;
}

export interface InputProps {
  id: string;
  field: FieldDef;
  value: Scalar;
  onChange(value: Scalar): void;
  error?: string | null;
  disabled?: boolean;
}

export interface FieldKit {
  validate(value: unknown, draft: Row): string | null;
  format(row: Row): string;
  match(row: Row, criterion: FilterCriterion): boolean;
  compare(a: Row, b: Row): number;
  stat(rows: Row[]): FieldStat;
  Cell: ComponentType<{ row: Row }>;
  Input: ComponentType<InputProps>;
}

export interface ModuleRuntime {
  id: string;
  kit: Record<string, FieldKit>;
  reports: ReportDef[];
  loadSeed(): Promise<Row[]>;
}

export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral';
