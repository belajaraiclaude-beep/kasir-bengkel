/* Service worker: cangkang aplikasi agar terbuka instan & saat offline. API GAS TIDAK pernah di-cache. */
const VERSI = 'kb-pro-2.0.0';
const ASET = ['./', './index.html', './css/style.css', './js/config.js', './js/api.js', './js/app.js', './js/pro.js', './js/struk.js', './js/notif.js', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || /script\.google(usercontent)?\.com$/.test(url.hostname)) return;
  const luar = url.origin !== location.origin;
  if (luar && !/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(url.hostname)) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))); return; }
  // cache dulu, segarkan di latar (config.js selalu jaringan dulu agar URL server baru langsung terpakai)
  e.respondWith(caches.open(VERSI).then(async c => {
    const hit = await c.match(req);
    const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; });
    if (url.pathname.endsWith('/config.js')) return net.catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
