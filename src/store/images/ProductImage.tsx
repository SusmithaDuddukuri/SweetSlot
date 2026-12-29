import type { ReactElement } from 'react';
import { useState } from 'react';
import type { Kind } from '../catalog';
import { photoUrl } from './photos';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number): () => number {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Pal {
  sponge: string;
  frosting: string;
  accent: string;
  bg1: string;
  bg2: string;
}

const FLAVOURS: [RegExp, Pal][] = [
  [/chocolate|truffle|brownie|mocha|coffee|oreo|death/i, { sponge: '#6b3a22', frosting: '#4a2616', accent: '#c98a5a', bg1: '#fde8d6', bg2: '#f6c9a4' }],
  [/strawberry|raspberry|berry|red velvet|rose|cherry|pink/i, { sponge: '#c94668', frosting: '#fbd7df', accent: '#e2284d', bg1: '#ffe4ea', bg2: '#ffc2d0' }],
  [/vanilla|butterscotch|caramel|pineapple|mango|lemon|honey/i, { sponge: '#f1cf8c', frosting: '#fff4dc', accent: '#e9a23b', bg1: '#fff6dc', bg2: '#fde2a0' }],
  [/pistachio|matcha|mint|green/i, { sponge: '#a7c77f', frosting: '#eef7dd', accent: '#6c9b45', bg1: '#eaf6df', bg2: '#cfe8b4' }],
  [/blueberry|blue|lavender|grape|ube/i, { sponge: '#8d84c9', frosting: '#e9e5fb', accent: '#5b4fb1', bg1: '#ece9fb', bg2: '#cfc9f1' }],
];

const DEFAULT_PAL: Pal = { sponge: '#e8b27b', frosting: '#fff0dd', accent: '#d9544d', bg1: '#fff0e6', bg2: '#ffd9c2' };

function palette(text: string): Pal {
  for (const [re, p] of FLAVOURS) if (re.test(text)) return p;
  return DEFAULT_PAL;
}

const TIER_COLORS: Record<string, [string, string]> = {
  Classic: ['#b0402f', '#f3d9b5'],
  Premium: ['#5b2d6b', '#f0c36b'],
  Luxe: ['#1f3b2f', '#e5c06a'],
  Deluxe: ['#7a1f3d', '#f5d68a'],
  Signature: ['#22304f', '#e9c46a'],
};

interface Props {
  kind: Kind;
  id: string;
  name: string;
  flavour?: string;
  category?: string;
  className?: string;
}

export default function ProductImage({ kind, id, name, flavour = '', category = '', className }: Props) {
  const seed = hash(`${kind}:${id}`);
  const [failed, setFailed] = useState(false);
  const src = failed ? null : photoUrl(kind, seed);
  const r = rng(seed);
  const pal = palette(`${flavour} ${name} ${category}`);
  const uid = `pi${seed.toString(36)}`;
  const body = kind === 'cake' ? cake(r, pal) : kind === 'chocolate' ? chocolate(r, `${category} ${name}`) : kind === 'pastry' ? pastry(r, pal, `${category} ${name}`) : giftbox(r, `${category} ${flavour}`, pal);
  if (src) {
    return <img className={className} src={src} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
  }
  return (
    <svg className={className} viewBox="0 0 400 300" role="img" aria-label={name} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={pal.bg1} />
          <stop offset="1" stopColor={pal.bg2} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${uid}-bg)`} />
      <circle cx={60 + r() * 60} cy={50 + r() * 30} r={30 + r() * 20} fill="#fff" opacity="0.35" />
      <circle cx={320 + r() * 50} cy={230 + r() * 30} r={40 + r() * 30} fill="#fff" opacity="0.25" />
      <ellipse cx="200" cy="262" rx="150" ry="18" fill="#000" opacity="0.08" />
      {body}
    </svg>
  );
}

type R = () => number;

function cake(r: R, p: Pal) {
  const tiers = 1 + Math.floor(r() * 3);
  const drip = r() > 0.4;
  const berries = r() > 0.35;
  const candles = r() > 0.6;
  const items: ReactElement[] = [];
  let y = 250;
  let w = 250;
  const h = tiers === 1 ? 90 : tiers === 2 ? 70 : 54;
  items.push(<ellipse key="plate" cx="200" cy="252" rx="170" ry="14" fill="#fff" stroke="#e5d5c5" />);
  for (let t = 0; t < tiers; t += 1) {
    const x = 200 - w / 2;
    y -= h;
    items.push(<rect key={`b${t}`} x={x} y={y} width={w} height={h} rx="10" fill={p.sponge} />);
    items.push(<rect key={`l${t}`} x={x} y={y + h * 0.45} width={w} height="6" fill={p.frosting} opacity="0.9" />);
    items.push(<rect key={`t${t}`} x={x - 4} y={y - 8} width={w + 8} height="20" rx="10" fill={p.frosting} />);
    if (drip) {
      for (let d = 0; d < 7; d += 1) {
        const dx = x + 12 + d * ((w - 24) / 6);
        const dl = 14 + r() * 26;
        items.push(<rect key={`d${t}-${d}`} x={dx - 5} y={y + 6} width="10" height={dl} rx="5" fill={p.frosting} />);
      }
    }
    w *= 0.68;
  }
  const topY = y - 8;
  if (berries) {
    for (let i = 0; i < 5; i += 1) {
      const bx = 200 - 40 + i * 20 + (r() - 0.5) * 6;
      items.push(<circle key={`br${i}`} cx={bx} cy={topY - 6 - (i % 2) * 5} r="9" fill={p.accent} />);
      items.push(<circle key={`bh${i}`} cx={bx - 3} cy={topY - 9 - (i % 2) * 5} r="2.5" fill="#fff" opacity="0.6" />);
    }
  }
  if (candles) {
    for (let i = 0; i < 3; i += 1) {
      const cx = 180 + i * 20;
      items.push(<rect key={`c${i}`} x={cx - 3} y={topY - 34} width="6" height="28" rx="2" fill={['#fff', '#ffd166', '#8ecae6'][i]} stroke="#d9c7b5" />);
      items.push(<ellipse key={`f${i}`} cx={cx} cy={topY - 40} rx="4" ry="7" fill="#ff9f1c" />);
    }
  }
  return <g>{items}</g>;
}

function chocolate(r: R, text: string) {
  const dark = /dark|70|85|bitter/i.test(text);
  const white = /white|ruby/i.test(text);
  const base = white ? '#f6e7c8' : dark ? '#3b1f12' : '#6e3b1f';
  const hi = white ? '#fff8e6' : dark ? '#6a3a22' : '#a0663c';
  const bar = /bar|slab/i.test(text) || r() > 0.5;
  const items: ReactElement[] = [];
  if (bar) {
    items.push(<rect key="bar" x="95" y="55" width="210" height="170" rx="12" fill={base} />);
    for (let i = 0; i < 3; i += 1) for (let j = 0; j < 4; j += 1) {
      items.push(<rect key={`s${i}${j}`} x={105 + j * 50} y={65 + i * 52} width="42" height="44" rx="6" fill={hi} opacity="0.55" />);
      items.push(<rect key={`h${i}${j}`} x={109 + j * 50} y={69 + i * 52} width="34" height="36" rx="5" fill={base} />);
    }
    items.push(<rect key="wrap" x="95" y="190" width="210" height="35" rx="8" fill="#c0392b" opacity="0.9" />);
  } else {
    items.push(<rect key="box" x="60" y="80" width="280" height="150" rx="14" fill="#7b2d3b" />);
    for (let i = 0; i < 6; i += 1) {
      const cx = 105 + (i % 3) * 95;
      const cy = 130 + Math.floor(i / 3) * 60;
      items.push(<circle key={`t${i}`} cx={cx} cy={cy} r="26" fill={i % 2 ? base : hi} />);
      items.push(<circle key={`th${i}`} cx={cx - 8} cy={cy - 8} r="7" fill="#fff" opacity="0.3" />);
    }
  }
  return <g>{items}</g>;
}

function pastry(r: R, p: Pal, text: string) {
  const items: ReactElement[] = [];
  const kind = /macaron/i.test(text) ? 'mac' : /brownie|cookie/i.test(text) ? 'brownie' : /donut|doughnut/i.test(text) ? 'donut' : 'cup';
  if (kind === 'mac') {
    const cols = ['#f4a6c0', '#a8d8b9', '#ffd47a', '#b7a6f0'];
    for (let i = 0; i < 4; i += 1) {
      const cx = 100 + i * 66;
      items.push(<ellipse key={`m1${i}`} cx={cx} cy="170" rx="30" ry="14" fill={cols[i]} />);
      items.push(<rect key={`mf${i}`} x={cx - 27} y="176" width="54" height="9" fill="#fff6ea" />);
      items.push(<ellipse key={`m2${i}`} cx={cx} cy="190" rx="30" ry="14" fill={cols[i]} />);
    }
  } else if (kind === 'brownie') {
    items.push(<rect key="b" x="110" y="120" width="180" height="120" rx="12" fill="#4a2616" />);
    items.push(<rect key="bt" x="110" y="120" width="180" height="26" rx="12" fill="#6b3a22" />);
    for (let i = 0; i < 7; i += 1) items.push(<circle key={`n${i}`} cx={130 + r() * 140} cy={160 + r() * 60} r={4 + r() * 4} fill="#c98a5a" />);
  } else if (kind === 'donut') {
    items.push(<circle key="d" cx="200" cy="165" r="75" fill="#e9b872" />);
    items.push(<circle key="g" cx="200" cy="160" r="68" fill={p.accent} />);
    items.push(<circle key="h" cx="200" cy="160" r="24" fill={p.bg1} />);
    for (let i = 0; i < 14; i += 1) {
      const a = r() * Math.PI * 2;
      const rad = 32 + r() * 30;
      items.push(<rect key={`sp${i}`} x={200 + Math.cos(a) * rad} y={160 + Math.sin(a) * rad} width="9" height="3" rx="1.5" fill={['#fff', '#ffd166', '#06d6a0'][i % 3]} transform={`rotate(${r() * 180} ${200 + Math.cos(a) * rad} ${160 + Math.sin(a) * rad})`} />);
    }
  } else {
    items.push(<path key="w" d="M130 160 L150 245 H250 L270 160 Z" fill={p.accent} />);
    for (let i = 0; i < 5; i += 1) items.push(<line key={`wl${i}`} x1={142 + i * 28} y1="160" x2={155 + i * 22} y2="245" stroke="#fff" opacity="0.25" strokeWidth="3" />);
    items.push(<circle key="f1" cx="170" cy="150" r="38" fill={p.frosting} />);
    items.push(<circle key="f2" cx="230" cy="150" r="38" fill={p.frosting} />);
    items.push(<circle key="f3" cx="200" cy="118" r="40" fill={p.frosting} />);
    items.push(<circle key="ch" cx="200" cy="82" r="11" fill="#d62839" />);
  }
  return <g>{items}</g>;
}

function giftbox(r: R, text: string, p: Pal) {
  const tier = Object.keys(TIER_COLORS).find((t) => text.includes(t));
  const [box, ribbon] = tier ? TIER_COLORS[tier] : [p.accent, '#f5d68a'];
  const wob = r() * 6;
  return (
    <g>
      <rect x="85" y="125" width="230" height="115" rx="10" fill={box} />
      <rect x="75" y="100" width="250" height="40" rx="10" fill={box} />
      <rect x="75" y="100" width="250" height="40" rx="10" fill="#fff" opacity="0.12" />
      <rect x="186" y="100" width="28" height="140" fill={ribbon} />
      <path d={`M200 100 C150 ${50 - wob} 120 ${75 + wob} 170 100 Z`} fill={ribbon} />
      <path d={`M200 100 C250 ${50 - wob} 280 ${75 + wob} 230 100 Z`} fill={ribbon} />
      <circle cx="200" cy="100" r="11" fill={ribbon} stroke="#00000022" />
      <rect x="95" y="205" width="50" height="22" rx="6" fill="#fff" opacity="0.2" />
    </g>
  );
}
