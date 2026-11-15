// Minimal pack checks at load time. The full validator (P1) lives in Python and runs at build time.

export function validatePack(pack) {
  const errors = [];
  const ids = new Set();
  for (const q of pack.trials ?? []) {
    if (ids.has(q.id)) errors.push(`duplicate trial id ${q.id}`);
    ids.add(q.id);
    for (const variant of [q, q.echo].filter(Boolean)) {
      if (!variant.options?.some((o) => o.id === variant.answer)) errors.push(`${q.id}: answer not in options`);
      if (variant.options?.some((o) => !o.why)) errors.push(`${q.id}: option without a why`);
    }
  }
  for (const b of pack.bosses ?? []) {
    for (const id of b.pool) if (!ids.has(id)) errors.push(`boss ${b.id}: unknown trial ${id}`);
  }
  if (!pack.fairies?.length) errors.push('no fairies');
  return errors;
}
