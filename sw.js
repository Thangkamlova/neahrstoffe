// Damit die App auch ohne Internet startet: erst das Netz fragen, sonst die letzte Kopie nehmen.
const LAGER = 'naehrstoffe-4';
const DATEIEN = ['./', 'index.html', 'stil.css', 'manifest.webmanifest', 'js/app.js', 'js/eingabe.js', 'js/gross.js', 'js/lebensmittel.js', 'js/lebensmittel-gross.js', 'js/naehrstoffe.js', 'js/produkt.js', 'js/kamera.js', 'js/zxing.js', 'js/zxing_reader.wasm', 'js/speicher.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (ev) => ev.waitUntil(caches.open(LAGER).then((l) => l.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', (ev) => ev.waitUntil(
  caches.keys().then((alle) => Promise.all(alle.filter((n) => n.startsWith('naehrstoffe-') && n !== LAGER).map((n) => caches.delete(n)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (ev) => {
  if (ev.request.method !== 'GET' || new URL(ev.request.url).origin !== location.origin) return;
  ev.respondWith(fetch(ev.request).then((antwort) => {
    if (antwort.ok) { const kopie = antwort.clone(); ev.waitUntil(caches.open(LAGER).then((l) => l.put(ev.request, kopie))); }
    return antwort;
  }).catch(() => caches.match(ev.request, { ignoreSearch: true }).then((k) => k || Response.error())));
});
