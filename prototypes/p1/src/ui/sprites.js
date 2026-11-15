// Original pixel sprites, drawn as text maps. One char = one pixel; space = transparent.
// Production will swap these for sheet + manifest assets without changing callers.
import { h } from '../../../shared/dom.js';

const MAPS = {
  fairy: [
    '  ww        ww  ',
    ' wwww  kk  wwww ',
    ' wwwwkkhhkkwwww ',
    '  wwkhhhhhhkww  ',
    '   wkhsssshkw   ',
    '    khsesehk    ',
    '    khsssshk    ',
    '     ksxxsk     ',
    '   w kddddk w   ',
    '  ww kddddk ww  ',
    '    kddddddk    ',
    '   kddddddddk   ',
    '    kkkkkkkk    ',
    '     ks  sk     ',
    '     kk  kk     ',
    '  *          *  ',
  ],
  oni: [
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
  ],
  heart: [
    ' kk   kk ',
    'krlk krrk',
    'krllkrrrk',
    'krrrrrrrk',
    ' krrrrrk ',
    '  krrrk  ',
    '   krk   ',
    '    k    ',
  ],
  scroll: [
    ' kkkkkk ',
    'kPPPPPPk',
    ' kPggPk ',
    ' kPPPPk ',
    ' kPggPk ',
    ' kPPPPk ',
    'kPPPPPPk',
    ' kkkkkk ',
  ],
};

const BASE = {
  k: '#1a1410',
  s: '#f3d6b8',
  e: '#1a1410',
  '*': '#ffe27a',
  H: '#efe6cf',
  r: '#b83a2a',
  y: '#f2c94c',
  w: '#fcfaf4',
  d: '#3a2a4a',
  g: '#b78a28',
  l: '#ff9a8a',
  P: '#efe2c0',
};

const PRESET = {
  oni: { w: '#fcfaf4' },
  heart: { r: '#d03a2a' },
  heartEmpty: { r: '#8a7a6a', l: '#a89888' },
  scroll: { g: '#7a5810' },
};

export function sprite(name, { scale = 4, palette = {}, preset, label } = {}) {
  const map = MAPS[name];
  const width = Math.max(...map.map((r) => r.length));
  const pal = { ...BASE, ...(PRESET[preset ?? name] || {}), ...palette };
  const c = h('canvas', {
    class: `px-sprite sprite-${name}`,
    width,
    height: map.length,
    role: label ? 'img' : null,
    'aria-label': label ?? null,
    'aria-hidden': label ? null : 'true',
    style: `width:${width * scale}px;height:${map.length * scale}px`,
  });
  const ctx = c.getContext('2d');
  map.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === ' ' || !pal[ch]) return;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

// Fairy maps use w for wings, h for hair, d for dress, x for a sash; palettes come from the pack.
export function fairySprite(fairy, scale = 4) {
  return sprite('fairy', { scale, palette: fairy.palette, label: fairy.name });
}
