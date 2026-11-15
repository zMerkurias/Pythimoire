// Character and icon sprites for prototype 2. Shapes are text maps;
// paintMap adds the outline and 3-tone shading, so maps stay simple to edit.
import { paintMap, mirror, asSprite, memo } from './pixel.js';

const SKIN = ['#d9a888', '#f3d6b8', '#fff0de'];

// Fairy: left half, mirrored. h hair, s skin, e eye, m blush, d dress, a trim, x sash, w wing, b boot.
const FAIRY = mirror([
  '..........hh',
  '........hhhh',
  '.......hhhhh',
  '......hhhhhh',
  '......hhhhss',
  '.ww...hhssss',
  'wwww..hhsess',
  'wwwww.hhsess',
  'wwwwwhhhsmss',
  '.wwwwwhhssss',
  '..wwww.hhsss',
  '...www....ss',
  '..www....aaa',
  '.......sdddd',
  '.......sxxxx',
  '........dddd',
  '.......ddddd',
  '......dddddd',
  '......adadad',
  '.........s..',
  '.........s..',
  '........bb..',
]);
const FAIRY_FLOWER = [[2, 16, 'f'], [3, 17, 'f'], [2, 17, 'g'], [3, 16, 'f'], [4, 17, 'f'], [0, 3, '*'], [9, 1, '*'], [14, 22, '*']];

export function fairyHD(fairy, scale = 4) {
  const p = fairy.palette;
  const ramps = {
    h: [shade(p.h, -0.35), p.h, shade(p.h, 0.3)],
    s: SKIN,
    e: '#1a1410',
    m: '#e88aa0',
    d: [shade(p.d, -0.35), p.d, shade(p.d, 0.25)],
    a: ['#c8bd9f', '#f5eddb', '#ffffff'],
    x: [shade(p.x, -0.3), p.x, shade(p.x, 0.3)],
    w: { tones: ['#7fb6c477', shade(p.w, 0) + 'aa', '#ffffffcc'], noOutline: true },
    b: ['#2a1410', '#4a2e22', '#6b4429'],
    f: '#e88aa0',
    g: '#f6dc8a',
    '*': { tones: ['#fff4c0', '#fff4c0', '#fff4c0'], noOutline: true },
  };
  return asSprite(paintMap(FAIRY, ramps, { overrides: FAIRY_FLOWER, outline: '#2a1f1a' }), scale, 'fairy', fairy.name);
}

// The Off-by-One Oni, with existing ink lines; shading only.
const ONI = [
  ' k                    k ',
  'kHk                  kHk',
  'kHHk                kHHk',
  ' kHHk   kkkkkkkk   kHHk ',
  '  kHHkkkrrrrrrrrkkkHHk  ',
  '   kkrrrrrrrrrrrrrrkk   ',
  '   krrrrrrrrrrrrrrrrk   ',
  '  krrkkkkrrrrrrkkkkrrk  ',
  '  krkyyykrrrrrrkyyykrk  ',
  '  krkyykkrrrrrrkkyykrk  ',
  '  krrkkkrrrrrrrrkkkrrk  ',
  '  krrrrrrrrkkrrrrrrrrk  ',
  '  krrrrrrrrrrrrrrrrrrk  ',
  '  krrkwwkwwkwwkwwkrrrk  ',
  '  krrkwwwwwwwwwwwwkrrk  ',
  '   krrkkkkkkkkkkkkrrk   ',
  '    krrrrrrrrrrrrrrk    ',
  '     kkrrrrrrrrrrkk     ',
  '   kkkkkkkkkkkkkkkkkk   ',
  '  kddddddggggggddddddk  ',
  ' kddddddddggggddddddddk ',
  ' kdddkddddddddddddkdddk ',
  ' kdddkddddddddddddkdddk ',
  ' kkkkkkkkkkkkkkkkkkkkkk ',
];
export function oni(scale = 6) {
  return asSprite(paintMap(ONI, {
    k: '#1a1410',
    H: ['#b8ac90', '#efe6cf', '#fffaf0'],
    r: ['#7e2418', '#b83a2a', '#e0644a'],
    y: ['#c89a20', '#f2c94c', '#fff0a0'],
    w: ['#d8ccb4', '#fcfaf4', '#ffffff'],
    d: ['#22182e', '#3a2a4a', '#57436b'],
    g: ['#7a5810', '#b78a28', '#e3b450'],
  }, { outline: null, pad: 0 }), scale, 'boss', 'The Off-by-One Oni');
}

// 12x12 icons (some mirrored). Palette letters shared below.
const ICONS = {
  book: ['............', '.kkkkk.kkkkk', '.kpppk.kpppk', '.kplpkkkplpk', '.kpppkkkpppk', '.kplpkkkplpk', '.kpppkkkpppk', '.kplpkkkplpk', '.kpppkkkpppk', '.kkkkkkkkkkk', '..rrrrrrrrr.', '............'],
  gear: mirror(['....kk', '.kk.gg', '.kgggg', '..gggk', 'kggk..', 'kggk..']).concat(mirror(['kggk..', 'kggk..', '..gggk', '.kgggg', '.kk.gg', '....kk'])),
  sword: ['..........kk', '.........kwk', '........kwk.', '.......kwk..', '......kwk...', '.kk..kwk....', '..kkkwk.....', '...kgk......', '..kgkk......', '.kgk.kk.....', 'kgk.........', 'kk..........'],
  lock: mirror(['..kkk', '.kk..', '.k...', '.k...', 'kkkkk', 'kgggg', 'kgggk', 'kgggk', 'kgggg', 'kkkkk']).map((r) => r.slice(0, 10)),
  sun: mirror(['....g.', '.g...g', '..gggg', '.ggyyy', '.gyyyy', 'gggyyy']).concat(mirror(['gggyyy', '.gyyyy', '.ggyyy', '..gggg', '.g...g', '....g.'])),
  moon: ['....kkkk....', '..kkyyk.....', '.kyyyk......', '.kyyk.......', 'kyyyk.......', 'kyyyk.......', 'kyyyk.......', 'kyyyyk......', '.kyyyykk..k.', '.kkyyyyykkk.', '..kkkyyykk..', '....kkkk....'],
  scroll: mirror(['.kkkk', 'kpppp', '.kppp', '.kpll', '.kppp', '.kpll', '.kppp', 'kpppp', '.kkkk']).map((r) => r.slice(1, 10)),
  heart: mirror(['.kk.', 'krlk', 'krll', 'krrr', '.krr', '..kr', '...k']).map((r) => r.slice(0, 8)),
  heartEmpty: mirror(['.kk.', 'kqqk', 'kqqq', 'kqqq', '.kqq', '..kq', '...k']).map((r) => r.slice(0, 8)),
  knot: mirror(['..rrr.', '.r...r', 'r..rrr', 'r.r...', 'r.r.rr', '.rrr.r']).concat(mirror(['.rrr.r', 'r.r.rr', 'r.r...', 'r..rrr', '.r...r', '..rrr.'])),
  emblem: mirror(['....kkk', '...kggg', '..kgkkg', '.kgk..k', 'kggk.kk', 'kgk.kgg', 'kgk.kgk']).concat(mirror(['kgk.kgk', 'kgk.kgg', 'kggk.kk', '.kgk..k', '..kgkkg', '...kggg', '....kkk'])),
  check: ['..........k', '.........kj', '........kjk', 'k......kjk.', 'jk....kjk..', 'kjk..kjk...', '.kjkkjk....', '..kjjk.....', '...kk......'],
  quest: mirror(['kkkkk', 'kpppp', 'kplll', 'kpppp', 'kplll', 'kpppp', 'kpllp', 'kpppp', 'kkkkk']).map((r) => r.slice(0, 10)),
  codex: ['.kkkkkkkkk.', 'kgggggggggk', 'kgkkkkkkkgk', 'kgkpppppkgk', 'kgkplllpkgk', 'kgkpppppkgk', 'kgkplllpkgk', 'kgkpppppkgk', 'kgkkkkkkkgk', 'kgggggggggk', '.kkkkkkkkk.'],
  oracle: mirror(['..kkk', '.kyyy', 'kyykk', 'kyk..', 'kyk.k', 'kyk.y']).concat(mirror(['kyk.y', 'kyk.k', 'kyk..', 'kyykk', '.kyyy', '..kkk'])),
  tomes: ['....kkkkk...', '...krrrrrk..', '...kkkkkkk..', '..kjjjjjjk..', '..kkkkkkkk..', '.kgggggggk..', '.kkkkkkkkk..', 'kpppppppppk.', 'kkkkkkkkkkk.'],
  oni: mirror(['k....', 'Hk...', 'Hk.kk', '.kkrr', '.krrr', 'krkyy', 'krkyk', 'krrrr', 'krkww', '.krkk', '..krr', '...kk']),
};
const ICON_RAMPS = {
  k: '#1a1410', p: ['#c8bd9f', '#efe2c0', '#fffaf0'], l: '#8e7a58', r: ['#6e1a12', '#a3241a', '#d4553f'],
  g: ['#6b4c10', '#b78a28', '#f1d27a'], w: ['#9aa3ad', '#d8dde3', '#ffffff'], y: ['#c89a20', '#f2c94c', '#fff0a0'],
  q: '#8a7a6a', j: ['#103f29', '#2a8a5a', '#8fd6aa'], H: '#efe6cf',
};
ICON_RAMPS.heartR = ICON_RAMPS.r;

export function icon(name, scale = 3) {
  const rows = ICONS[name];
  const ramps = name === 'heart' ? { ...ICON_RAMPS, r: ['#a1261a', '#d03a2a', '#ff7a6a'], l: '#ffb4a8' } : ICON_RAMPS;
  return asSprite(memoPaint(name, rows, ramps), scale, `ic ic-${name}`);
}

function memoPaint(name, rows, ramps) {
  const base = memo(`icon:${name}`, () => paintMap(rows, ramps, { outline: null, pad: 0 }));
  // Each use needs its own canvas element.
  const copy = document.createElement('canvas');
  copy.width = base.w;
  copy.height = base.h;
  copy.getContext('2d').drawImage(base.c, 0, 0);
  return { c: copy, w: base.w, h: base.h };
}

// Lighten (amt > 0) or darken (amt < 0) a #rrggbb color.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1, 7), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
