// Gambar permata pixel-art (dithering Bayer 4x4), sama seperti di kartu member n8n.
import type { TierKey } from './site';

type Pt = [number, number];
type RGB = [number, number, number];
interface Facet { pts: Pt[]; b: number }

export function hashStr(s: string) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h: string): RGB => {
  h = h.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function gemFacets(key: TierKey, R: () => number): Facet[] {
  const L: Pt = [-0.6, -0.8];
  let F: Facet[] = [];
  const ring = (outer: Pt[], ks: number[], tableB: number) => {
    let prev = outer;
    ks.forEach((k) => {
      const inner = outer.map((p) => [p[0] * k, p[1] * k] as Pt);
      for (let i = 0; i < prev.length; i++) {
        const j = (i + 1) % prev.length;
        const mx = (prev[i][0] + prev[j][0]) / 2, my = (prev[i][1] + prev[j][1]) / 2;
        const ml = Math.hypot(mx, my) || 1;
        const b = 0.42 + 0.5 * ((mx / ml) * L[0] + (my / ml) * L[1]) + (R() - 0.5) * 0.1;
        F.push({ pts: [prev[i], prev[j], inner[j], inner[i]], b: Math.max(0.05, Math.min(0.98, b)) });
      }
      prev = inner;
    });
    F.push({ pts: prev, b: tableB });
  };

  if (key === 'diamond') {
    const o = -0.19;
    const tl: Pt = [-0.45, -0.62 + o], tr: Pt = [0.45, -0.62 + o], gl: Pt = [-1, -0.22 + o], gml: Pt = [-0.35, -0.22 + o];
    const gm: Pt = [0, -0.22 + o], gmr: Pt = [0.35, -0.22 + o], gr: Pt = [1, -0.22 + o], c: Pt = [0, 1 + o];
    F = [
      { pts: [tl, tr, gmr, gml], b: 0.93 }, { pts: [gl, tl, gml], b: 0.72 }, { pts: [tr, gr, gmr], b: 0.42 },
      { pts: [gl, gml, c], b: 0.52 }, { pts: [gml, gm, c], b: 0.86 }, { pts: [gm, gmr, c], b: 0.3 }, { pts: [gmr, gr, c], b: 0.12 },
    ];
  } else if (key === 'ruby') {
    ring([[0, -1], [0.8, -0.5], [0.8, 0.5], [0, 1], [-0.8, 0.5], [-0.8, -0.5]], [0.55], 0.8);
  } else if (key === 'sapphire') {
    const ov: Pt[] = [];
    for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 6; ov.push([Math.cos(t) * 0.74, Math.sin(t)]); }
    ring(ov, [0.56], 0.78);
  } else if (key === 'emerald') {
    ring([[-0.5, -1], [0.5, -1], [0.72, -0.78], [0.72, 0.78], [0.5, 1], [-0.5, 1], [-0.72, 0.78], [-0.72, -0.78]], [0.78, 0.56], 0.74);
  } else {
    const shards = [[0.6, -0.5 - R() * 0.2, -0.48, 0.32], [0.55, 0.45 + R() * 0.2, 0.46, 0.36], [1, (R() - 0.5) * 0.16, 0, -0.04]];
    shards.forEach(([sc, ang, ox, oy]) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const tf = (p: Pt): Pt => { const x = p[0] * sc, y = p[1] * sc; return [x * ca - y * sa + ox, x * sa + y * ca + oy]; };
      const tip: Pt = [0, -1], sl: Pt = [-0.32, -0.55], sm: Pt = [0, -0.6], sr: Pt = [0.32, -0.55], bl: Pt = [-0.32, 0.9], bm: Pt = [0, 1], br: Pt = [0.32, 0.9];
      F.push(
        { pts: [sl, sm, bm, bl].map(tf), b: 0.74 }, { pts: [sm, sr, br, bm].map(tf), b: 0.32 },
        { pts: [tip, sl, sm].map(tf), b: 0.96 }, { pts: [tip, sm, sr].map(tf), b: 0.55 },
      );
    });
  }
  return F;
}

export function drawGem(cv: HTMLCanvasElement, opts: { tier: TierKey; pal: string[]; seed: string; w?: number; h?: number; scale?: number }) {
  const R = rng(hashStr(opts.seed));
  const W = opts.w ?? 152, H = opts.h ?? 125;
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pal = opts.pal.map(hex);
  const cx = W / 2 + (R() - 0.5) * 14, cy = H / 2 + 2, s = H * (opts.scale ?? 0.36);
  const rot = opts.tier === 'diamond' ? 0 : (R() - 0.5) * 0.3, cr = Math.cos(rot), sr = Math.sin(rot);

  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d')!;
  gemFacets(opts.tier, R).forEach((f) => {
    o.beginPath();
    f.pts.forEach((p, i) => {
      const x = cx + (p[0] * cr - p[1] * sr) * s, y = cy + (p[0] * sr + p[1] * cr) * s;
      if (i) o.lineTo(x, y); else o.moveTo(x, y);
    });
    o.closePath();
    const v = Math.round(f.b * 255);
    o.fillStyle = `rgb(${v},${v},${v})`;
    o.fill();
  });
  const gd = o.getImageData(0, 0, W, H).data;
  const isGem = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && gd[(y * W + x) * 4 + 3] > 110;

  const bgDark = hex('#0b0c10'), bgTint = mix(bgDark, pal[1], 0.35), glowCol = mix(bgTint, pal[2], 0.45);
  const rays = opts.tier === 'diamond' || opts.tier === 'ruby', rayOff = R() * 6.28, nRays = 6 + Math.floor(R() * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i4 = (y * W + x) * 4, th = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
    let col: RGB;
    if (isGem(x, y)) {
      if (!isGem(x - 1, y) || !isGem(x + 1, y) || !isGem(x, y - 1) || !isGem(x, y + 1)) col = pal[0];
      else { const lv = (gd[i4] / 255) * 3, base = Math.floor(lv); col = pal[Math.min(3, base + (lv - base > th ? 1 : 0))]; }
    } else {
      const dx = (x - cx) / W, dy = (y - cy) / H, d = Math.hypot(dx, dy);
      let v = Math.max(0, 0.42 - d * 1.25) * 0.55;
      if (rays) v += Math.max(0, Math.cos(Math.atan2(y - cy, x - cx) * nRays + rayOff)) * Math.max(0, 0.5 - d) * 0.9;
      col = v > th ? glowCol : mix(bgDark, bgTint, 0.35 + (0.65 * y) / H);
      if (x % 6 === 0 && y % 6 === 0) col = mix(col, pal[2], 0.25);
    }
    img.data[i4] = col[0]; img.data[i4 + 1] = col[1]; img.data[i4 + 2] = col[2]; img.data[i4 + 3] = 255;
  }
  const px = (x: number, y: number, c: RGB) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const j = (y * W + x) * 4; img.data[j] = c[0]; img.data[j + 1] = c[1]; img.data[j + 2] = c[2];
  };
  const nSp = 7 + Math.floor(R() * 5);
  for (let k = 0; k < nSp; k++) {
    const sx = Math.floor(R() * W), sy = Math.floor(R() * H), big = R() > 0.6;
    if (isGem(sx, sy)) continue;
    px(sx, sy, pal[3]); px(sx - 1, sy, pal[2]); px(sx + 1, sy, pal[2]); px(sx, sy - 1, pal[2]); px(sx, sy + 1, pal[2]);
    if (big) { px(sx - 2, sy, pal[1]); px(sx + 2, sy, pal[1]); px(sx, sy - 2, pal[1]); px(sx, sy + 2, pal[1]); }
  }
  const gx0 = Math.round(cx - s * 0.35), gy0 = Math.round(cy - s * 0.55);
  for (let g = 0; g < 4; g++) if (isGem(gx0 + g, gy0 + g)) px(gx0 + g, gy0 + g, [255, 255, 255]);
  ctx.putImageData(img, 0, 0);
}
