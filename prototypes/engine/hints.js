// Hint ladder (levels 0-4) and the fairy voice layer.
// The assistance controller decides WHAT help is given; the fairy only decides HOW it is worded.

export const MAX_HINT = 4;

export function hintText(q, level) {
  if (level <= 0) return '';
  return q.hints?.[level - 1] ?? '';
}

// Level 4 removes two wrong options.
export function struckOptions(q, level) {
  if (level < MAX_HINT) return [];
  return q.options.filter((o) => o.id !== q.answer).slice(0, 2).map((o) => o.id);
}

export function fairyLine(fairy, key, vars = {}) {
  const template = fairy.lines[key] ?? '';
  return template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '').replace(/\s+/g, ' ').trim();
}
