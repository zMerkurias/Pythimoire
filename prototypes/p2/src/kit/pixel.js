// Low-level pixel painting: seeded RNG, periodic noise, Bayer dithering,
// and a sprite renderer with automatic outline + light/shadow shading (16-bit style).

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function surface(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  return {
    c, x, w, h,
    px(px, py, col) {
      if (!col || px < 0 || py < 0 || px >= w || py >= h) return;
      x.fillStyle = col;
      x.fillRect(px | 0, py | 0, 1, 1);
    },
    rect(a, b, rw, rh, col) {
      x.fillStyle = col;
      x.fillRect(a | 0, b | 0, rw | 0, rh | 0);
    },
    // Ellipse filled pixel by pixel (no anti-aliasing).
    disc(cx, cy, rx, ry, col, test = () => true) {
      for (let yy = -ry; yy <= ry; yy++) {
        for (let xx = -rx; xx <= rx; xx++) {
          if ((xx * xx) / (rx * rx + 0.3) + (yy * yy) / (ry * ry + 0.3) <= 1 && test(cx + xx, cy + yy)) {
            this.px(cx + xx, cy + yy, col);
          }
        }
      }
    },
  };
}

export const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
// True when a pixel should take the "on" color for coverage t (0..1).
export const dither = (x, y, t) => t * 16 > BAYER[y & 3][x & 3] + 0.5;

// Smooth periodic value noise, so textures tile seamlessly.
export function periodicNoise(w, h, cell, seed) {
  const r = rng(seed);
  const gw = Math.ceil(w / cell);
  const gh = Math.ceil(h / cell);
  const grid = Array.from({ length: gw * gh }, () => r());
  const at = (gx, gy) => grid[((gy % gh) + gh) % gh * gw + (((gx % gw) + gw) % gw)];
  const smooth = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cell;
    const fy = y / cell;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = smooth(fx - x0);
    const ty = smooth(fy - y0);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

export const toURL = (s) => (s.c ?? s).toDataURL('image/png');

export function mirror(halfRows) {
  return halfRows.map((r) => r + [...r].reverse().join(''));
}

// Render a text map. ramps: { ch: color | [shadow, base, light] }.
// '.' or ' ' = empty. Outline is drawn around the shape (selective: darkened ink).
export function paintMap(rows, ramps, { outline = '#1a1410', shade = true, pad = 1, overrides = [] } = {}) {
  const grid = rows.map((r) => [...r]);
  for (const [y, x, ch] of overrides) {
    if (grid[y]) grid[y][x] = ch;
  }
  const H = grid.length;
  const W = Math.max(...grid.map((r) => r.length));
  const empty = (x, y) => {
    const ch = grid[y]?.[x];
    return ch === undefined || ch === '.' || ch === ' ';
  };
  const s = surface(W + pad * 2, H + pad * 2);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (empty(x, y)) {
        if (outline && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !empty(x + dx, y + dy) && !ramps[grid[y + dy][x + dx]]?.noOutline)) {
          s.px(x + pad, y + pad, outline);
        }
        continue;
      }
      const ch = grid[y][x];
      const ramp = ramps[ch];
      if (!ramp) continue;
      if (typeof ramp === 'string') {
        s.px(x + pad, y + pad, ramp);
        continue;
      }
      const tones = ramp.tones ?? ramp;
      let tone = tones[1];
      if (shade) {
        const edge = (dx, dy) => empty(x + dx, y + dy) || grid[y + dy][x + dx] !== ch;
        if (edge(0, -1) || edge(-1, 0)) tone = tones[2] ?? tones[1];
        if (edge(0, 1) || edge(1, 0)) tone = tones[0];
      }
      s.px(x + pad, y + pad, tone);
    }
  }
  return s;
}

// A canvas element sized for crisp integer scaling.
export function asSprite(s, scale, cls = '', label) {
  const c = s.c;
  c.className = `pxs ${cls}`.trim();
  c.style.width = `${s.w * scale}px`;
  c.style.height = `${s.h * scale}px`;
  if (label) {
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', label);
  } else c.setAttribute('aria-hidden', 'true');
  return c;
}

// Cache painted textures by key: painting is cheap, but data URLs should be stable.
const cache = new Map();
export function memo(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}
