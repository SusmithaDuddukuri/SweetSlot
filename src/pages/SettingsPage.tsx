import { useRef, useState } from 'react';
import { Card, PageHeader } from '../core/ui/common';
import { useFeedback } from '../core/ui/feedback';
import { clearAllLocalData, exportAllLocalData, importLocalData } from '../core/repository';
import { getDensity, getPageSize, getTheme, setDensity, setPageSize, setTheme, type Density, type ThemeMode } from '../core/theme';
import { downloadText } from '../core/rowutil';
import { useTitle } from '../core/hooks';

export default function SettingsPage() {
  useTitle('Settings');
  const { toast, confirm } = useFeedback();
  const [theme, setThemeState] = useState<ThemeMode>(getTheme());
  const [density, setDensityState] = useState<Density>(getDensity());
  const [pageSize, setPageSizeState] = useState(getPageSize());
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = async () => {
    const ok = await confirm({ title: 'Restore original demo data?', message: 'All records you created, edited or deleted in this browser will be discarded and the page will reload.', confirmLabel: 'Restore', danger: true });
    if (!ok) return;
    clearAllLocalData();
    toast('Local changes cleared');
    setTimeout(() => window.location.reload(), 400);
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
      const n = importLocalData(parsed);
      toast(`Imported changes for ${n} module(s). Reloading…`);
      setTimeout(() => window.location.reload(), 600);
    } catch {
      toast('That file is not a valid SweetSlot backup', 'error');
    }
  };

  return (
    <>
      <PageHeader title="Settings" icon="⚙️" crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Settings' }]} />
      <div className="grid-2">
        <Card title="Appearance">
          <div className="control">
            <label htmlFor="s-theme">Theme</label>
            <select id="s-theme" value={theme} onChange={(e) => { const v = e.target.value as ThemeMode; setTheme(v); setThemeState(v); }}>
              <option value="system">Match system</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <div className="control">
            <label htmlFor="s-density">Table density</label>
            <select id="s-density" value={density} onChange={(e) => { const v = e.target.value as Density; setDensity(v); setDensityState(v); }}>
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </div>
          <div className="control">
            <label htmlFor="s-page">Default rows per page</label>
            <select id="s-page" value={pageSize} onChange={(e) => { const v = Number(e.target.value); setPageSize(v); setPageSizeState(v); }}>
              {[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </Card>
        <Card title="Data">
          <p className="muted">SweetSlot keeps seed data in the app bundle. Everything you add, edit or delete is stored only in this browser.</p>
          <div className="row-gap">
            <button type="button" className="btn" onClick={() => { downloadText('sweetslot-backup.json', JSON.stringify(exportAllLocalData(), null, 2), 'application/json'); toast('Backup downloaded'); }}>
              Export my changes
            </button>
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>Import backup</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
            <button type="button" className="btn btn-danger" onClick={reset}>Restore original data</button>
          </div>
        </Card>
      </div>
    </>
  );
}
