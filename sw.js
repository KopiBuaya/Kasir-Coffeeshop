const CACHE_NAME = 'dpawiro-kasir-v3_0_10';
const CORE_ASSETS = [
  './',
  './index.html',
  './app_update-v2_7_4-pdf-table.js?v=3.0.8',
  './bluetooth-printer-dpawiro.js?v=3.0.1',
  './pesan.html',
  './manifest.json',
  './manifest-pesan.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      // satu per satu: jika satu file gagal, yang lain tetap tersimpan
      Promise.all(CORE_ASSETS.map((a) => cache.add(a).catch(() => {})))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// Network-first: saat online selalu ambil versi terbaru, saat offline pakai salinan terakhir.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((hit) =>
          hit || (event.request.mode === 'navigate' ? caches.match(url.pathname.endsWith('pesan.html') ? './pesan.html' : './index.html') : undefined)
        )
      )
  );
});
