import type { TierKey } from './site';

// Bentuk permata versi ikon kecil (vektor), mengikuti potongan di gem.ts.
type P = [number, number];
export type IconFacet = { d: string; b: number };

const L: P = [-0.6, -0.8];
const path = (pts: P[]) => 'M' + pts.map(([x, y]) => `${(12 + x * 10).toFixed(2)} ${(12 + y * 10).toFixed(2)}`).join('L') + 'Z';

function ring(outer: P[], ks: number[], tableB: number) {
  const F: IconFacet[] = [];
  let prev = outer;
  for (const k of ks) {
    const inner = outer.map(([x, y]) => [x * k, y * k] as P);
    for (let i = 0; i < prev.length; i++) {
      const j = (i + 1) % prev.length;
      const mx = (prev[i][0] + prev[j][0]) / 2, my = (prev[i][1] + prev[j][1]) / 2, ml = Math.hypot(mx, my) || 1;
      const b = 0.42 + 0.5 * ((mx / ml) * L[0] + (my / ml) * L[1]);
      F.push({ d: path([prev[i], prev[j], inner[j], inner[i]]), b });
    }
    prev = inner;
  }
  F.push({ d: path(prev), b: tableB });
  return F;
}

export function gemIcon(key: TierKey): IconFacet[] {
  if (key === 'ruby') return ring([[0, -1], [0.85, -0.5], [0.85, 0.5], [0, 1], [-0.85, 0.5], [-0.85, -0.5]], [0.5], 0.85);
  if (key === 'emerald') return ring([[-0.45, -1], [0.45, -1], [0.7, -0.75], [0.7, 0.75], [0.45, 1], [-0.45, 1], [-0.7, 0.75], [-0.7, -0.75]], [0.74, 0.5], 0.8);
  if (key === 'sapphire') {
    const ov: P[] = [];
    for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 6; ov.push([Math.cos(t) * 0.72, Math.sin(t)]); }
    return ring(ov, [0.54], 0.8);
  }
  if (key === 'diamond') {
    const o = -0.2, tl: P = [-0.5, -0.6 + o], tr: P = [0.5, -0.6 + o], gl: P = [-1, -0.2 + o], gml: P = [-0.36, -0.2 + o], gm: P = [0, -0.2 + o], gmr: P = [0.36, -0.2 + o], gr: P = [1, -0.2 + o], c: P = [0, 1.05 + o];
    return [
      { d: path([tl, tr, gmr, gml]), b: 0.93 }, { d: path([gl, tl, gml]), b: 0.72 }, { d: path([tr, gr, gmr]), b: 0.42 },
      { d: path([gl, gml, c]), b: 0.55 }, { d: path([gml, gm, c]), b: 0.86 }, { d: path([gm, gmr, c]), b: 0.32 }, { d: path([gmr, gr, c]), b: 0.12 },
    ];
  }
  // quartz: gugusan kristal
  const F: IconFacet[] = [];
  const shards: [number, number, number, number][] = [[0.62, -0.5, -0.42, 0.28], [0.58, 0.45, 0.42, 0.32], [1, 0, 0, -0.02]];
  for (const [sc, a, dx, dy] of shards) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const tf = ([x, y]: P): P => [(x * sc) * ca - (y * sc) * sa + dx, (x * sc) * sa + (y * sc) * ca + dy];
    const tip: P = [0, -1], sl: P = [-0.32, -0.55], sm: P = [0, -0.6], sr: P = [0.32, -0.55], bl: P = [-0.32, 0.9], bm: P = [0, 1], br: P = [0.32, 0.9];
    F.push({ d: path([sl, sm, bm, bl].map(tf)), b: 0.74 }, { d: path([sm, sr, br, bm].map(tf)), b: 0.32 }, { d: path([tip, sl, sm].map(tf)), b: 0.96 }, { d: path([tip, sm, sr].map(tf)), b: 0.55 });
  }
  return F;
}

// Warna facet dari palet tier [gelap, tengah, dasar, terang].
export const facetFill = (pal: string[], b: number) => (b > 0.78 ? pal[3] : b > 0.45 ? pal[2] : pal[1]);
