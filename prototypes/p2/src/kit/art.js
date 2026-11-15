// Scene illustrations painted in pixels: ink-wash landscape, night shrine arena, desk props.
import { surface, rng, dither } from './pixel.js';

// Ridge line: sum of sines + a few peaks, returns y for each x.
function ridge(w, base, amp, seed, peaks = []) {
  const r = rng(seed);
  const f = [r() * 0.05 + 0.02, r() * 0.09 + 0.05, r() * 0.2 + 0.12];
  const p = [r() * 6, r() * 6, r() * 6];
  return Array.from({ length: w }, (_, x) => {
    let y = base - amp * (0.55 * Math.sin(x * f[0] + p[0]) + 0.3 * Math.sin(x * f[1] + p[1]) + 0.15 * Math.sin(x * f[2] + p[2]));
    for (const [px, ph, pw] of peaks) y -= ph * Math.max(0, 1 - Math.abs(x - px) / pw);
    return Math.round(y);
  });
}

// Fill below a ridge with a tone, fading into transparency (mist) using dithering.
function layer(s, line, tone, rim, fadeFrom, fadeTo) {
  for (let x = 0; x < s.w; x++) {
    for (let y = line[x]; y < s.h; y++) {
      if (y < 0) continue;
      const t = y <= fadeFrom ? 1 : y >= fadeTo ? 0 : 1 - (y - fadeFrom) / (fadeTo - fadeFrom);
      if (!dither(x, y, t)) continue;
      s.px(x, y, y === line[x] ? rim : tone);
    }
  }
}

function pagoda(s, cx, by, ink, roof, light) {
  const tiers = [[13, 5], [11, 5], [9, 4], [7, 4]];
  let y = by;
  for (const [hw, h] of tiers) {
    s.rect(cx - hw + 3, y - h + 2, (hw - 3) * 2 + 1, h - 1, ink); // body
    s.rect(cx - 1, y - h + 3, 1, 2, light); // window glow
    s.rect(cx + 1, y - h + 3, 1, 2, light);
    s.rect(cx - hw, y - h + 1, hw * 2 + 1, 1, roof); // eave
    s.px(cx - hw - 1, y - h, roof); s.px(cx + hw + 1, y - h, roof); // upturned tips
    s.rect(cx - hw + 2, y - h, hw * 2 - 3, 1, roof);
    y -= h;
  }
  s.rect(cx, y - 5, 1, 5, ink); // spire
  s.px(cx, y - 6, light);
}

function pine(s, x, by, size, ink, mid) {
  s.rect(x, by - size, 1, size, ink);
  for (let i = 0; i < 3; i++) {
    const w = size - i * 2;
    const yy = by - size + i * 3;
    s.rect(x - w + 2, yy, (w - 2) * 2 + 1, 2, i === 0 ? mid : ink);
  }
}

function branch(s, r) {
  const wood = ['#2e1e18', '#4a2e22'];
  const pinks = ['#b4475f', '#dd7d95', '#f4b8c6', '#fde6eb'];
  const pts = [];
  for (let t = 0; t <= 1; t += 0.01) {
    const x = Math.round(t * 70);
    const y = Math.round(4 + t * 22 + Math.sin(t * 5) * 4);
    pts.push([x, y]);
    s.px(x, y, wood[0]);
    if (t < 0.6) s.px(x, y + 1, wood[1]);
  }
  // twigs
  for (const [i, dx, dy] of [[30, 6, -6], [55, 5, 6], [75, 8, -3]]) {
    const [x0, y0] = pts[i];
    for (let k = 0; k <= 8; k++) s.px(x0 + Math.round((dx * k) / 8), y0 + Math.round((dy * k) / 8), wood[1]);
  }
  // blossom clusters
  for (let k = 0; k < 16; k++) {
    const [bx, by] = pts[Math.floor(r() * pts.length)];
    const ox = bx + Math.round((r() - 0.5) * 8);
    const oy = by + Math.round((r() - 0.5) * 6);
    s.disc(ox, oy, 2, 2, pinks[1]);
    s.px(ox - 1, oy - 1, pinks[2]);
    s.px(ox, oy - 1, pinks[3]);
    s.px(ox + 1, oy + 1, pinks[0]);
    s.px(ox, oy, '#f6dc8a');
  }
  // falling petals
  for (let k = 0; k < 7; k++) s.px(Math.floor(r() * 120), 10 + Math.floor(r() * 50), pinks[k % 2 ? 1 : 2]);
}

export function inkLandscape({ w = 220, h = 96, seed = 4, dark = false } = {}) {
  const s = surface(w, h);
  const r = rng(seed);
  const tones = dark
    ? { far: '#3a3a44', mid: '#4b4b58', near: '#5d5a66', ink: '#15131a', rim: ['#55556a', '#69687c', '#7d7a8c'], light: '#f6dc8a' }
    : { far: '#c9bda4', mid: '#a59882', near: '#7b705f', ink: '#3b342c', rim: ['#d7ccb5', '#b8ab94', '#8e8270'], light: '#e3b450' };
  // sun or moon
  s.disc(Math.round(w * 0.72), 18, 9, 9, dark ? '#c9c2a4' : '#e7c3a6');
  s.disc(Math.round(w * 0.72), 18, 7, 7, dark ? '#e9e2c4' : '#dc9f86');
  layer(s, ridge(w, 50, 14, seed + 1, [[w * 0.3, 18, 30]]), tones.far, tones.rim[0], 52, 74);
  layer(s, ridge(w, 64, 12, seed + 2, [[w * 0.62, 16, 26]]), tones.mid, tones.rim[1], 66, 86);
  // near cliff on the right, carrying the pagoda
  const near = ridge(w, 84, 6, seed + 3, [[w * 0.84, 26, 34]]);
  layer(s, near, tones.near, tones.rim[2], h - 16, h);
  const px = Math.round(w * 0.84);
  pagoda(s, px, near[px] + 1, tones.ink, dark ? '#2a2733' : '#4a4036', tones.light);
  pine(s, px - 18, near[px - 18] + 2, 9, tones.ink, tones.near);
  pine(s, px + 17, near[px + 17] + 2, 7, tones.ink, tones.near);
  // birds
  for (let k = 0; k < 4; k++) {
    const bx = Math.floor(w * 0.35 + r() * 40), by = Math.floor(14 + r() * 14);
    s.px(bx - 1, by - 1, tones.ink); s.px(bx, by, tones.ink); s.px(bx + 1, by - 1, tones.ink);
  }
  branch(s, r);
  return s;
}

export function nightArena({ w = 200, h = 112 } = {}) {
  const s = surface(w, h);
  const sky = ['#141331', '#1c1b44', '#252456', '#2f2e66'];
  for (let y = 0; y < 70; y++) {
    const t = y / 70;
    const i = Math.min(3, Math.floor(t * 4));
    const frac = t * 4 - i;
    for (let x = 0; x < w; x++) s.px(x, y, dither(x, y, frac) && i < 3 ? sky[i + 1] : sky[i]);
  }
  const r = rng(13);
  for (let k = 0; k < 40; k++) s.px(Math.floor(r() * w), Math.floor(r() * 50), k % 5 ? '#6d6aa8' : '#f6f0d0');
  // moon with glow
  s.disc(Math.round(w * 0.5), 30, 22, 22, '#2b2a5e', (x, y) => dither(x, y, 0.5));
  s.disc(Math.round(w * 0.5), 30, 17, 17, '#efe2b0');
  s.disc(Math.round(w * 0.5) - 5, 25, 4, 3, '#d9c98f');
  s.disc(Math.round(w * 0.5) + 6, 35, 3, 3, '#d9c98f');
  s.disc(Math.round(w * 0.5) + 2, 22, 2, 2, '#e3d49a');
  // far roofs
  const roofLine = ridge(w, 62, 3, 30, [[30, 10, 18], [w - 34, 12, 20]]);
  for (let x = 0; x < w; x++) for (let y = roofLine[x]; y < 74; y++) s.px(x, y, '#0c0b1e');
  // shrine pillars + beam (frames the arena)
  const wood = ['#2a1410', '#4a2016', '#6b2e1c'];
  for (const x0 of [6, w - 14]) {
    s.rect(x0, 8, 8, 70, wood[1]);
    s.rect(x0, 8, 2, 70, wood[2]);
    s.rect(x0 + 6, 8, 2, 70, wood[0]);
  }
  s.rect(0, 4, w, 5, wood[1]);
  s.rect(0, 4, w, 1, wood[2]);
  s.rect(0, 9, w, 1, wood[0]);
  // lantern strings
  for (const [x0, len] of [[34, 18], [60, 26], [w - 60, 26], [w - 34, 18]]) {
    s.rect(x0, 10, 1, len, '#3a2a20');
    const ly = 10 + len;
    s.disc(x0, ly + 4, 6, 6, '#e0574a33', (x, y) => dither(x, y, 0.35));
    s.rect(x0 - 3, ly, 7, 1, '#2a1410');
    s.rect(x0 - 3, ly + 1, 7, 7, '#c8402e');
    s.rect(x0 - 2, ly + 2, 2, 5, '#f08a5a');
    s.rect(x0 + 2, ly + 1, 1, 7, '#8e2a1e');
    s.rect(x0 - 3, ly + 8, 7, 1, '#2a1410');
    s.px(x0, ly + 9, '#e3b450');
  }
  // floor planks with perspective-ish rows
  const floor = ['#3b2418', '#4b2f1d', '#583822', '#2e1c12'];
  for (let y = 74; y < h; y++) {
    const row = Math.floor((y - 74) / (2 + (y - 74) / 8));
    for (let x = 0; x < w; x++) {
      let col = floor[row % 3];
      if ((x + row * 13) % 37 === 0) col = floor[3];
      s.px(x, y, col);
    }
  }
  s.rect(0, 74, w, 1, '#6b4429');
  // moon reflection on the floor
  for (let y = 78; y < h; y += 2) {
    const half = 10 - (y - 78) / 4;
    for (let x = Math.round(w / 2 - half); x < w / 2 + half; x++) if (dither(x, y, 0.45)) s.px(x, y, '#8a7a5a');
  }
  return s;
}

export function candleFrames() {
  // two frames side by side, 10x26 each
  const s = surface(20, 26);
  for (let f = 0; f < 2; f++) {
    const o = f * 10;
    s.rect(o + 2, 12, 6, 13, '#efe6cf');
    s.rect(o + 2, 12, 1, 13, '#fffaf0');
    s.rect(o + 7, 12, 1, 13, '#c8bd9f');
    s.rect(o + 1, 24, 8, 2, '#7a5810');
    s.rect(o + 4, 9, 1, 3, '#2a1410');
    const fl = f ? [[4, 3], [3, 5], [4, 5], [5, 5], [3, 6], [4, 6], [5, 6], [4, 7], [4, 8]] : [[5, 2], [4, 4], [5, 4], [4, 5], [3, 6], [4, 6], [5, 6], [4, 7], [4, 8]];
    for (const [x, y] of fl) s.px(o + x, y, y < 5 ? '#fff4c0' : y < 7 ? '#ffc04a' : '#e0574a');
  }
  return s;
}

export function inkpot() {
  const s = surface(18, 16);
  s.disc(9, 10, 7, 5, '#1d1a24');
  s.disc(7, 8, 2, 1, '#4b4560');
  s.rect(6, 2, 6, 4, '#2a2633');
  s.rect(6, 2, 6, 1, '#6b6480');
  s.rect(5, 1, 8, 1, '#1a1410');
  s.rect(12, 0, 1, 2, '#efe6cf'); // quill tip
  for (let k = 0; k < 10; k++) s.px(13 + Math.floor(k / 3), -k + 1, '#efe6cf');
  return s;
}

export function rolledScroll() {
  const s = surface(40, 12);
  s.rect(4, 2, 32, 8, '#e2d0ab');
  s.rect(4, 2, 32, 1, '#f5eddb');
  s.rect(4, 9, 32, 1, '#b8a27a');
  for (const x of [1, 35]) {
    s.rect(x, 1, 4, 10, '#6b2e1c');
    s.rect(x, 1, 4, 1, '#8a4a2c');
    s.rect(x + 1, 0, 2, 12, '#3a1a10');
  }
  s.rect(18, 2, 4, 8, '#a3241a');
  return s;
}
