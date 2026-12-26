// Povećaj verziju kad se promijeni bilo koji fajl, da telefon preuzme novo.
const VERZIJA = 'igraonica-v30';
const FAJLOVI = [
  './', 'index.html', 'stil.css', 'zajednicko.js', 'svijet.js', 'sadrzaj.js', 'crtezi.js', 'bojanka.js', 'vjezbe.js', 'ekrani.js', 'prevlacenje.js', 'slusaj.js', 'prostor.js', 'svakodnevno.js', 'slova.js', 'put.js', 'app.js',
  'manifest.webmanifest', 'glas-d/popis.json', 'glas-d/imena.json',
  'ikone/igraonica-180.png', 'ikone/igraonica-192.png', 'ikone/igraonica-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== VERZIJA && x !== GLAS).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

// Prvo mreža (da nove verzije stignu odmah), a bez interneta iz memorije.
const GLAS = 'igraonica-glas-d';
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Snimci glasa se nikad ne mijenjaju (ime je ključ rečenice), pa prvo iz memorije.
  if (/\/glas-d\/[0-9a-f]{8}\.mp3$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(GLAS).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => (r.ok ? c.put(e.request, r.clone()).then(() => r, () => r) : r)))));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const kopija = r.clone(); caches.open(VERZIJA).then(c => c.put(e.request, kopija)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
