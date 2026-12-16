/* Service worker D'PAWIRO Kasir: aplikasi bisa dibuka tanpa internet setelah dimuat sekali.
   Naikkan VERSI setiap kali Anda mengganti file aplikasi. */
const VERSI = 'dpawiro-v1.8';
const INTI = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const CDN = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'www.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    // file aplikasi: ambil versi terbaru, jika offline pakai salinan tersimpan
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(VERSI).then(ch => ch.put(r, c)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : undefined))));
  } else if (CDN.includes(u.hostname)) {
    // library & font: pakai salinan tersimpan, perbarui di belakang layar
    e.respondWith(caches.match(r).then(m => {
      const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSI).then(ch => ch.put(r, c)); } return res; }).catch(() => m);
      return m || net;
    }));
  }
  // permintaan Firebase (login/database) tidak disentuh
});
