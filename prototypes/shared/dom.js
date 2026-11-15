// DOM helpers. No framework: small enough to port into any later stack.

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const twoPage = () => matchMedia('(min-width: 821px)').matches;

// cloneNode does not copy canvas pixels; copy them so page-flip leaves show sprites.
export function cloneWithCanvas(node) {
  const copy = node.cloneNode(true);
  const from = node.querySelectorAll('canvas');
  const to = copy.querySelectorAll('canvas');
  from.forEach((c, i) => to[i]?.getContext('2d')?.drawImage(c, 0, 0));
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  return copy;
}

export function safeStorage() {
  try {
    const s = window.localStorage;
    const probe = '__pythimoire_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}
