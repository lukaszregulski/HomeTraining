// Działanie bez internetu. Najpierw sieć, żeby każda poprawka była widoczna od razu; zapis z telefonu tylko wtedy, gdy sieci nie ma.
// Duże pliki, które mają wersję w nazwie, idą od razu z telefonu.
const SKRZYNKA = 'krakus-1', STALE = /\/(3d\/zawodnik-|lib\/|fonts\/)/;
const START = ['./', 'styl.css', 'dane.js', 'jak.js', 'figurka.js', 'awatar.js', 'filmy/lista.js', '3d/lista.js', 'widok3d.js', 'app.js', 'statystyki.js', 'tlo.webp', 'manifest.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SKRZYNKA).then(c => c.addAll(START))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== SKRZYNKA) await caches.delete(k); await self.clients.claim(); })()));
async function zapisz(zad, odp) {
  if (!odp.ok || odp.status !== 200) return; const c = await caches.open(SKRZYNKA);
  if (zad.url.endsWith('.glb')) for (const k of await c.keys()) if (k.url.endsWith('.glb') && k.url !== zad.url) await c.delete(k);
  await c.put(zad, odp);
}
self.addEventListener('fetch', e => {
  const z = e.request; if (z.method !== 'GET' || new URL(z.url).origin !== location.origin) return;
  e.respondWith((async () => {
    if (STALE.test(z.url)) { const m = await caches.match(z); if (m) return m; }
    try { const o = await fetch(z); e.waitUntil(zapisz(z, o.clone()).catch(() => {})); return o; }
    catch (b) { const m = await caches.match(z, { ignoreSearch: true }) || (z.mode === 'navigate' && await caches.match('./')); if (m) return m; throw b; }
  })());
});
