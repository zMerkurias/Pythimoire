// Tileable textures and 9-slice frames, painted once and exposed as CSS custom properties.
// Production replaces these painters with a hand-made UI-kit sheet + manifest; the CSS stays.
import { surface, rng, periodicNoise, dither, toURL } from './pixel.js';

const INK = '#1a1410';

function wood() {
  const W = 128, H = 64;
  const s = surface(W, H);
  const r = rng(7);
  const ramp = ['#2e1c12', '#3d2618', '#4b2f1d', '#583822', '#664229'];
  const n = periodicNoise(W, H, 16, 3);
  for (let plank = 0; plank < H / 16; plank++) {
    const tone = Math.floor(r() * 2);
    const phase = r() * Math.PI * 2;
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < W; x++) {
        const gy = plank * 16 + y;
        const grain = Math.sin((x / W) * Math.PI * 2 * 3 + phase + y * 0.55) * 0.5 + n(x, gy);
        let i = 1 + tone + (grain > 0.95 ? 1 : 0) - (grain < 0.15 ? 1 : 0);
        if (y === 0) i = 0; // seam
        if (y === 1) i = Math.min(4, i + 1); // lit edge
        if (y === 15) i = Math.max(0, i - 1);
        s.px(x, gy, ramp[Math.max(0, Math.min(4, i))]);
      }
    }
    const joint = Math.floor(r() * (W - 8)) + 4;
    s.rect(joint, plank * 16 + 1, 1, 15, ramp[0]);
    s.rect(joint + 1, plank * 16 + 1, 1, 15, ramp[3]);
    // a knot
    const kx = Math.floor(r() * W);
    s.disc(kx, plank * 16 + 8, 3, 2, ramp[1]);
    s.disc(kx, plank * 16 + 8, 1, 1, ramp[0]);
  }
  return s;
}

function parchment(dark) {
  const W = 128, H = 128;
  const s = surface(W, H);
  const tones = dark
    ? ['#211d18', '#27221c', '#2d2821', '#332d25', '#3a3329']
    : ['#d9c49b', '#e2d0ab', '#eadcbc', '#f0e5cb', '#f5eddb'];
  const n1 = periodicNoise(W, H, 32, 11);
  const n2 = periodicNoise(W, H, 8, 12);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = n1(x, y) * 0.65 + n2(x, y) * 0.35;
      const level = v * 4.2;
      const base = Math.floor(level);
      const frac = level - base;
      const i = Math.max(0, Math.min(4, base + (dither(x, y, frac) ? 1 : 0)));
      s.px(x, y, tones[i]);
    }
  }
  const r = rng(5);
  for (let k = 0; k < 26; k++) { // fibres
    const x = Math.floor(r() * W), y = Math.floor(r() * H), len = 2 + Math.floor(r() * 5);
    s.rect(x, y, len, 1, r() > 0.5 ? tones[4] : tones[1]);
  }
  return s;
}

function leather() {
  const W = 64, H = 64;
  const s = surface(W, H);
  const tones = ['#2a0f0b', '#3a1610', '#4a1d14', '#5a2519'];
  const n = periodicNoise(W, H, 6, 21);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const v = n(x, y) * 3.4;
      const i = Math.max(0, Math.min(3, Math.floor(v) + (dither(x, y, v % 1) ? 1 : 0)));
      s.px(x, y, tones[i]);
    }
  }
  return s;
}

// 30x30 frame, slice 10. kind: card | gold | seal | jade | dark | quiet
const FRAME = {
  card: { line: ['#5c4a2e', '#b78a28', '#f1d27a'], ink: INK, gem: '#a3241a' },
  gold: { line: ['#6b4c10', '#c69a34', '#f6dc8a'], ink: INK, gem: '#1c6a44' },
  seal: { line: ['#5e130d', '#b3301f', '#e8735e'], ink: '#2a0b07', gem: '#f6dc8a' },
  jade: { line: ['#0f3a25', '#2a8a5a', '#8fd6aa'], ink: '#0a1f14', gem: '#f6dc8a' },
  dark: { line: ['#6b4c10', '#b78a28', '#e3b450'], ink: '#000', gem: '#e0574a' },
  quiet: { line: ['#8e7a58', '#b8a27a', '#d8c7a2'], ink: '#6a5638', gem: null },
};
function frame(kind) {
  const p = FRAME[kind];
  const S = 30;
  const s = surface(S, S);
  // outer ink, bevelled metal line, inner ink
  for (let i = 0; i < S; i++) {
    for (const [x, y] of [[i, 0], [i, S - 1], [0, i], [S - 1, i]]) s.px(x, y, p.ink);
    for (const [x, y] of [[i, 1], [1, i]]) if (i > 0 && i < S - 1) s.px(x, y, p.line[2]);
    for (const [x, y] of [[i, S - 2], [S - 2, i]]) if (i > 0 && i < S - 1) s.px(x, y, p.line[0]);
    for (const [x, y] of [[i, 2], [i, S - 3], [2, i], [S - 3, i]]) if (i > 1 && i < S - 2) s.px(x, y, p.line[1]);
    for (const [x, y] of [[i, 3], [i, S - 4], [3, i], [S - 4, i]]) if (i > 2 && i < S - 3) s.px(x, y, p.ink);
  }
  // corner ornament: stepped bracket + gem, mirrored into four corners
  const corner = [
    [4, 4, 1], [5, 4, 1], [6, 4, 1], [4, 5, 1], [4, 6, 1],
    [5, 5, 2], [6, 6, 0], [7, 5, 0], [5, 7, 0],
  ];
  const put = (x, y, col) => {
    s.px(x, y, col); s.px(S - 1 - x, y, col); s.px(x, S - 1 - y, col); s.px(S - 1 - x, S - 1 - y, col);
  };
  for (const [x, y, t] of corner) put(x, y, p.line[t]);
  if (p.gem) { put(5, 5, p.gem); }
  return s;
}

// Ribbon bookmark, 9-slice (slice 6): cloth with highlight, shadow and a stitch line.
function ribbon(c) {
  const W = 24, H = 20;
  const s = surface(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let col = c[1];
      if (y <= 1) col = c[2];
      else if (y >= H - 2) col = c[0];
      if (y === 0 || y === H - 1) col = INK;
      if ((y === 3 || y === H - 4) && x % 3 !== 2 && x > 1 && x < W - 2) col = c[2];
      s.px(x, y, col);
    }
  }
  s.rect(W - 1, 0, 1, H, INK);
  return s;
}

function stamp(color) {
  const S = 24;
  const s = surface(S, S);
  const r = rng(9);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const edge = x < 2 || y < 2 || x > S - 3 || y > S - 3;
      if (r() < (edge ? 0.12 : 0.05)) continue; // ink gaps, like a real seal
      s.px(x, y, color);
    }
  }
  return s;
}

function diamond(fill, line) {
  const S = 15;
  const s = surface(S, S);
  const m = 7;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const d = Math.abs(x - m) + Math.abs(y - m);
      if (d === 7) s.px(x, y, INK);
      else if (d === 6) s.px(x, y, line);
      else if (d < 6) s.px(x, y, d < 3 && x < m && y < m ? '#fff6' : fill);
    }
  }
  return s;
}

export const RIBBONS = {
  red: ['#6e1a12', '#a3241a', '#d4553f'],
  jade: ['#103f29', '#1c6a44', '#4f9e72'],
  indigo: ['#1e1a3a', '#352f66', '#5e57a0'],
  gold: ['#6b4c10', '#a8801f', '#e3b450'],
  slate: ['#2a2c33', '#45484f', '#6b6f78'],
  plum: ['#3b1730', '#5e2a4d', '#8d4c77'],
  teal: ['#0f3438', '#1f5a5f', '#4b8b8f'],
  sand: ['#6a5638', '#8e7a58', '#b8a27a'],
};

export function installTextures(root = document.documentElement) {
  const set = (name, s) => root.style.setProperty(name, `url(${toURL(s)})`);
  set('--tx-wood', wood());
  set('--tx-paper', parchment(false));
  set('--tx-paper-dark', parchment(true));
  set('--tx-leather', leather());
  for (const k of Object.keys(FRAME)) set(`--fr-${k}`, frame(k));
  for (const [k, c] of Object.entries(RIBBONS)) set(`--rb-${k}`, ribbon(c));
  set('--tx-stamp', stamp('#a3241a'));
  set('--tx-stamp-jade', stamp('#1c6a44'));
  set('--tx-diamond', diamond('#f3e7c9', '#b78a28'));
  set('--tx-diamond-red', diamond('#a3241a', '#e8735e'));
  set('--tx-diamond-jade', diamond('#1c6a44', '#8fd6aa'));
}
