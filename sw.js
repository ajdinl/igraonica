// Povećaj verziju kad se promijeni bilo koji fajl, da telefon preuzme novo.
const VERZIJA = 'igraonica-v25';
const FAJLOVI = [
  './', 'index.html', 'stil.css', 'zajednicko.js', 'svijet.js', 'sadrzaj.js', 'crtezi.js', 'bojanka.js', 'vjezbe.js', 'ekrani.js', 'prevlacenje.js', 'slusaj.js', 'prostor.js', 'svakodnevno.js', 'slova.js', 'put.js', 'app.js',
  'manifest.webmanifest',
  'ikone/igraonica-180.png', 'ikone/igraonica-192.png', 'ikone/igraonica-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== VERZIJA).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

// Prvo mreža (da nove verzije stignu odmah), a bez interneta iz memorije.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const kopija = r.clone(); caches.open(VERZIJA).then(c => c.put(e.request, kopija)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
