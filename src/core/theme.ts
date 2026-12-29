export type ThemeMode = 'light' | 'dark' | 'system';
export type Density = 'comfortable' | 'compact';

const THEME_KEY = 'sweetslot:theme';
const DENSITY_KEY = 'sweetslot:density';
const PAGE_SIZE_KEY = 'sweetslot:pageSize';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function getTheme(): ThemeMode {
  const v = read(THEME_KEY);
  return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
}

export function getDensity(): Density {
  return read(DENSITY_KEY) === 'compact' ? 'compact' : 'comfortable';
}

export function getPageSize(): number {
  const n = Number(read(PAGE_SIZE_KEY));
  return [10, 25, 50, 100].includes(n) ? n : 25;
}

export function setPageSize(n: number): void {
  write(PAGE_SIZE_KEY, String(n));
}

export function applyTheme(mode: ThemeMode): void {
  const dark = mode === 'dark' || (mode === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

export function setTheme(mode: ThemeMode): void {
  write(THEME_KEY, mode);
  applyTheme(mode);
}

export function setDensity(d: Density): void {
  write(DENSITY_KEY, d);
  document.documentElement.dataset.density = d;
}

export function applyStoredTheme(): void {
  applyTheme(getTheme());
  document.documentElement.dataset.density = getDensity();
}
