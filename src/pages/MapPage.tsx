import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type WheelEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GEO_MODULES, getMeta } from '../generated/registry';
import { getRepository, type Repository } from '../core/repository';
import { Card, PageHeader, StatusBadge } from '../core/ui/common';
import { colorAt } from '../core/ui/charts';
import { num, str } from '../core/rowutil';
import { useTitle } from '../core/hooks';
import type { Row } from '../core/types';

const LON0 = 67;
const LAT1 = 38;
const K = 20;
const W = 32 * K;
const H = 32 * K;
const px = (lon: number) => (lon - LON0) * K;
const py = (lat: number) => (LAT1 - lat) * K;

// Schematic outline of India (not a survey-grade boundary).
const OUTLINE: [number, number][] = [
  [68.2, 23.6], [69.0, 22.4], [70.2, 21.0], [72.2, 21.1], [72.8, 19.0], [73.4, 16.5], [74.8, 13.0], [75.8, 11.5], [76.3, 9.5], [77.1, 8.1],
  [78.2, 8.9], [79.3, 10.3], [79.8, 11.5], [80.3, 13.1], [80.2, 15.8], [82.3, 16.8], [84.5, 18.5], [86.8, 20.2], [87.0, 21.5], [88.6, 21.7],
  [89.0, 22.2], [88.9, 24.2], [88.2, 24.9], [89.0, 26.2], [89.8, 26.0], [91.5, 25.2], [92.2, 24.0], [92.6, 22.9], [93.1, 22.3], [94.2, 24.0],
  [95.2, 26.0], [97.2, 27.8], [96.0, 29.2], [94.0, 29.4], [92.0, 27.9], [89.8, 28.2], [88.9, 27.3], [88.0, 27.9], [88.1, 26.5], [84.0, 27.3],
  [81.0, 28.8], [80.2, 30.4], [79.0, 31.0], [78.8, 32.5], [79.5, 33.5], [78.0, 35.5], [76.5, 35.8], [74.5, 34.8], [74.0, 33.2], [75.2, 32.5],
  [74.6, 31.0], [74.0, 30.0], [72.8, 28.5], [70.8, 27.5], [70.0, 26.0], [70.3, 24.5], [68.8, 23.9],
];

const CITIES: [string, number, number][] = [
  ['Delhi', 28.61, 77.21], ['Mumbai', 19.08, 72.88], ['Kolkata', 22.57, 88.36], ['Chennai', 13.08, 80.27], ['Bengaluru', 12.97, 77.59],
  ['Hyderabad', 17.39, 78.49], ['Guwahati', 26.14, 91.74], ['Bhubaneswar', 20.3, 85.82], ['Patna', 25.59, 85.14], ['Ahmedabad', 23.02, 72.57],
];

interface Point {
  layer: string;
  id: string;
  label: string;
  lat: number;
  lng: number;
  row: Row;
}

export default function MapPage() {
  useTitle('Delivery map');
  const [params, setParams] = useSearchParams();
  const layerParam = params.get('layers');
  const focus = params.get('focus');
  const layers = useMemo(() => {
    const ids = (layerParam ? layerParam.split(',') : ['stores', 'orders', 'delivery_partners']).filter((id) => GEO_MODULES.some((m) => m.id === id));
    return ids.length ? ids : ['incidents'];
  }, [layerParam]);

  const [repos, setRepos] = useState<Record<string, Repository>>({});
  const [selected, setSelected] = useState<Point | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, w: W, h: H });
  const drag = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let alive = true;
    for (const id of layers) {
      if (repos[id]) continue;
      getRepository(id).then((r) => alive && setRepos((cur) => ({ ...cur, [id]: r })));
    }
    return () => {
      alive = false;
    };
  }, [layers]); // eslint-disable-line react-hooks/exhaustive-deps

  const points = useMemo(() => {
    const out: Point[] = [];
    for (const id of layers) {
      const repo = repos[id];
      if (!repo) continue;
      const latKey = repo.meta.fields.find((f) => f.type === 'lat')?.key;
      const lngKey = repo.meta.fields.find((f) => f.type === 'lng')?.key;
      if (!latKey || !lngKey) continue;
      for (const r of repo.rows) {
        const lat = num(r[latKey]);
        const lng = num(r[lngKey]);
        if (lat !== null && lng !== null) out.push({ layer: id, id: r.id, label: repo.label(r), lat, lng, row: r });
      }
    }
    return out;
  }, [layers, repos]);

  useEffect(() => {
    if (!focus) return;
    const hit = points.find((p) => `${p.layer}:${p.id}` === focus);
    if (hit) {
      setSelected(hit);
      setView({ x: px(hit.lng) - 60, y: py(hit.lat) - 60, w: 120, h: 120 });
    }
  }, [focus, points]);

  const toggleLayer = (id: string) => {
    const next = layers.includes(id) ? layers.filter((l) => l !== id) : [...layers, id];
    setParams(next.length ? { layers: next.join(',') } : { layers: 'incidents' });
  };

  const zoom = (f: number, cx = view.x + view.w / 2, cy = view.y + view.h / 2) => {
    const w = Math.min(W, Math.max(30, view.w * f));
    const h = w;
    setView({ x: cx - ((cx - view.x) / view.w) * w, y: cy - ((cy - view.y) / view.h) * h, w, h });
  };

  const onWheel = (e: WheelEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = view.x + ((e.clientX - rect.left) / rect.width) * view.w;
    const cy = view.y + ((e.clientY - rect.top) / rect.height) * view.h;
    zoom(e.deltaY > 0 ? 1.15 : 0.87, cx, cy);
  };

  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
  };
  const onMove = (e: RPointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!d || !rect) return;
    setView((v) => ({ ...v, x: d.vx - ((e.clientX - d.x) / rect.width) * v.w, y: d.vy - ((e.clientY - d.y) / rect.height) * v.h }));
  };
  const onUp = () => {
    drag.current = null;
  };

  const scale = view.w / W;
  const meta = selected ? getMeta(selected.layer) : undefined;

  return (
    <>
      <PageHeader title="Delivery map" icon="🗺️" subtitle="Schematic map of stores, orders and riders. Scroll to zoom, drag to pan, click a marker for details." crumbs={[{ label: 'Admin', to: '/admin' }, { label: 'Map' }]} />
      <div className="map-layout">
        <div className="map-stage">
          <svg
            ref={svgRef}
            className="map"
            viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
            role="img"
            aria-label="Map of India with stores and deliveries"
            onWheel={onWheel}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
          >
            {Array.from({ length: 7 }, (_, i) => 70 + i * 5).map((lon) => (
              <line key={`lo${lon}`} x1={px(lon)} x2={px(lon)} y1={0} y2={H} className="grid-line" />
            ))}
            {Array.from({ length: 6 }, (_, i) => 10 + i * 5).map((lat) => (
              <line key={`la${lat}`} x1={0} x2={W} y1={py(lat)} y2={py(lat)} className="grid-line" />
            ))}
            <polygon points={OUTLINE.map(([lo, la]) => `${px(lo)},${py(la)}`).join(' ')} className="land" />
            {CITIES.map(([name, la, lo]) => (
              <g key={name}>
                <circle cx={px(lo)} cy={py(la)} r={2.2 * scale + 0.6} className="city-dot" />
                <text x={px(lo) + 4 * scale + 2} y={py(la) + 1} className="city-label" style={{ fontSize: `${Math.max(3.5, 9 * scale)}px` }}>
                  {name}
                </text>
              </g>
            ))}
            {points.map((p) => (
              <circle
                key={`${p.layer}-${p.id}`}
                cx={px(p.lng)}
                cy={py(p.lat)}
                r={(selected?.id === p.id ? 6 : 3.4) * Math.max(0.35, scale)}
                fill={colorAt(layers.indexOf(p.layer))}
                className={`marker ${selected?.id === p.id ? 'sel' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelected(p);
                }}
              >
                <title>{p.label}</title>
              </circle>
            ))}
          </svg>
          <div className="map-controls">
            <button type="button" className="btn btn-sm" onClick={() => zoom(0.7)} aria-label="Zoom in">＋</button>
            <button type="button" className="btn btn-sm" onClick={() => zoom(1.4)} aria-label="Zoom out">－</button>
            <button type="button" className="btn btn-sm" onClick={() => setView({ x: 0, y: 0, w: W, h: H })}>Reset</button>
          </div>
        </div>
        <aside className="map-side">
          <Card title="Layers">
            <ul className="layer-list">
              {GEO_MODULES.map((m) => {
                const on = layers.includes(m.id);
                const idx = layers.indexOf(m.id);
                return (
                  <li key={m.id}>
                    <label>
                      <input type="checkbox" checked={on} onChange={() => toggleLayer(m.id)} />
                      <span className="dot" style={{ background: on ? colorAt(idx) : 'var(--line)' }} /> {m.icon} {m.title}
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="muted">{points.length} markers shown</p>
          </Card>
          <Card title={selected ? 'Selected' : 'Details'}>
            {selected && meta ? (
              <>
                <h3>{selected.label}</h3>
                {meta.statusField && <StatusBadge value={str(selected.row[meta.statusField])} />}
                <p className="muted">
                  {meta.title} · {selected.lat.toFixed(3)}°N, {selected.lng.toFixed(3)}°E
                </p>
                <div className="row-gap">
                  <Link className="btn btn-sm btn-primary" to={`/m/${selected.layer}/${selected.id}`}>Open record</Link>
                  <button type="button" className="btn btn-sm" onClick={() => setSelected(null)}>Clear</button>
                </div>
              </>
            ) : (
              <p className="muted">Click a marker to see its details.</p>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}
