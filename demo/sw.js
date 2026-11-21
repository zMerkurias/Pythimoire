// Network first, cache fallback. The combat engine and its fixture live outside demo/, so serve the repo root.
const C = 'pythimoire-demo-v2';
const F = ['./', 'index.html', 'game.js', 'manifest.webmanifest', 'icon.svg', 'archer.png', 'noctis.png', 'golem.png', 'arrow.png', 'pillar.png', 'tree.png', 'ground.png',
  '../prototypes/engine/combat.js', '../prototypes/engine/hints.js', '../prototypes/content/combat-fixture.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(F))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(C).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
