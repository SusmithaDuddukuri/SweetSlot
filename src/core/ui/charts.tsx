import { fmtDec } from '../rowutil';

const PALETTE = ['#0f766e', '#f59e0b', '#2563eb', '#dc2626', '#7c3aed', '#059669', '#db2777', '#0891b2', '#ca8a04', '#4b5563'];

export const colorAt = (i: number): string => PALETTE[i % PALETTE.length];

export function BarList({ data, max, format = fmtDec, onSelect }: { data: { label: string; value: number }[]; max?: number; format?: (n: number) => string; onSelect?: (label: string) => void }) {
  const top = max ?? Math.max(1, ...data.map((d) => d.value));
  if (data.length === 0) return <p className="muted">No data</p>;
  return (
    <ul className="barlist">
      {data.map((d, i) => (
        <li key={d.label}>
          <button type="button" className="barlist-row" onClick={() => onSelect?.(d.label)} disabled={!onSelect} title={`${d.label}: ${format(d.value)}`}>
            <span className="barlist-label">{d.label}</span>
            <span className="barlist-track">
              <span className="barlist-fill" style={{ width: `${Math.max(2, (d.value / top) * 100)}%`, background: colorAt(i) }} />
            </span>
            <span className="barlist-value">{format(d.value)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ data, size = 160 }: { data: { label: string; value: number }[]; size?: number }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = size / 2 - 14;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Distribution chart">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={20} />
        {total > 0 &&
          data.map((d, i) => {
            const len = (d.value / total) * c;
            const el = (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={colorAt(i)}
                strokeWidth={20}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              >
                <title>{`${d.label}: ${d.value}`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" className="donut-total">
          {fmtDec(total)}
        </text>
      </svg>
      <ul className="legend">
        {data.map((d, i) => (
          <li key={d.label}>
            <span className="dot" style={{ background: colorAt(i) }} />
            {d.label} <strong>{fmtDec(d.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LineChart({ points, height = 180, format = fmtDec }: { points: { x: string; y: number }[]; height?: number; format?: (n: number) => string }) {
  const w = 640;
  const pad = { l: 44, r: 12, t: 12, b: 28 };
  if (points.length === 0) return <p className="muted">No data</p>;
  const ys = points.map((p) => p.y);
  const maxY = Math.max(1, ...ys);
  const innerW = w - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const px = (i: number) => pad.l + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const py = (y: number) => pad.t + innerH - (y / maxY) * innerH;
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${px(i).toFixed(1)},${py(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L${px(points.length - 1).toFixed(1)},${pad.t + innerH} L${px(0).toFixed(1)},${pad.t + innerH} Z`;
  const step = Math.max(1, Math.ceil(points.length / 8));
  return (
    <svg className="linechart" viewBox={`0 0 ${w} ${height}`} role="img" aria-label="Trend chart" preserveAspectRatio="xMidYMid meet">
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={pad.l} x2={w - pad.r} y1={py(maxY * f)} y2={py(maxY * f)} stroke="var(--line)" />
          <text x={pad.l - 6} y={py(maxY * f)} textAnchor="end" dominantBaseline="central" className="axis">
            {format(maxY * f)}
          </text>
        </g>
      ))}
      <path d={area} fill="var(--accent)" opacity={0.12} />
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
      {points.map((p, i) => (
        <g key={p.x}>
          <circle cx={px(i)} cy={py(p.y)} r={3} fill="var(--accent)">
            <title>{`${p.x}: ${format(p.y)}`}</title>
          </circle>
          {i % step === 0 && (
            <text x={px(i)} y={height - 8} textAnchor="middle" className="axis">
              {p.x}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function Columns({ data, height = 150 }: { data: { label: string; value: number }[]; height?: number }) {
  if (data.length === 0) return <p className="muted">No data</p>;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = 100 / data.length;
  return (
    <svg className="columns" viewBox={`0 0 100 ${height / 3}`} preserveAspectRatio="none" role="img" aria-label="Histogram" style={{ height }}>
      {data.map((d, i) => {
        const h = (d.value / max) * (height / 3 - 4);
        return (
          <rect key={d.label} x={i * bw + bw * 0.1} y={height / 3 - h} width={bw * 0.8} height={h} fill="var(--accent)" opacity={0.85}>
            <title>{`${d.label}: ${d.value}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}
