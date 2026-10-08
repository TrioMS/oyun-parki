'use strict';
// Çevrimdışı çalışma. Dosya değişince SURUM'u artır ki tabletler yeni sürümü alsın.
const SURUM = 'op-v1';
const DOSYALAR = [
  './', 'index.html', 'stil.css', 'manifest.webmanifest',
  'js/ses.js', 'js/app.js', 'js/oyun-cizim.js', 'js/oyun-matematik.js', 'js/oyun-hafiza.js',
  'ikon/ikon-180.png', 'ikon/ikon-192.png', 'ikon/ikon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(adlar => Promise.all(adlar.filter(a => a !== SURUM).map(a => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

// Önce önbellekten aç (hızlı + internetsiz), arkada güncelle
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(SURUM).then(c => c.match(e.request, { ignoreSearch: true }).then(eski => {
      const yeni = fetch(e.request).then(cevap => {
        if (cevap.ok) c.put(e.request, cevap.clone());
        return cevap;
      }).catch(() => eski);
      return eski || yeni;
    }))
  );
});
