// B2A Smart Container – funzionamento offline
const C = 'b2a-container-v15';
const A = ['./', './index.html', './cliente.html', './firebase-config.js', './manifest.json', './icon-192.png', './icon-512.png', './jsQR.js', './modello.xlsx', './modello-vuoto.xlsx'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(A)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('b2a-container') && k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // file dell'app: prima la rete (aggiornamenti), poi la copia salvata se offline
  if (u.origin === location.origin) {
    e.respondWith(
      fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res; })
              .catch(() => caches.match(r, { ignoreSearch: true }))
    );
    return;
  }
  // librerie e caratteri: copia salvata, altrimenti rete
  if (/gstatic\.com$|cdnjs\.cloudflare\.com$|fonts\.googleapis\.com$/.test(u.host)) {
    e.respondWith(
      caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res; }))
    );
  }
});
