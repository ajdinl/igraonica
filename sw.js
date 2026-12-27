// Povećaj verziju kad se promijeni bilo koji fajl, da telefon preuzme novo.
const VERZIJA = 'igraonica-v34';
const FAJLOVI = [
  './', 'index.html', 'stil.css', 'zajednicko.js', 'svijet.js', 'sadrzaj.js', 'crtezi.js', 'bojanka.js', 'vjezbe.js', 'ekrani.js', 'prevlacenje.js', 'slusaj.js', 'prostor.js', 'svakodnevno.js', 'slova.js', 'put.js', 'app.js',
  'manifest.webmanifest', 'glas-d/popis.json', 'glas-d/imena.json',
  'zvukovi/auto.mp3', 'zvukovi/bubanj.mp3', 'zvukovi/kokoska.mp3', 'zvukovi/konj.mp3', 'zvukovi/krava.mp3', 'zvukovi/lav.mp3', 'zvukovi/macka.mp3', 'zvukovi/ovca.mp3', 'zvukovi/pas.mp3', 'zvukovi/patka.mp3', 'zvukovi/pcela.mp3', 'zvukovi/pijetao.mp3', 'zvukovi/ptica.mp3', 'zvukovi/sat.mp3', 'zvukovi/sova.mp3', 'zvukovi/svinja.mp3', 'zvukovi/voz.mp3', 'zvukovi/vuk.mp3', 'zvukovi/zaba.mp3', 'zvukovi/zmija.mp3', 'zvukovi/zvono.mp3',
  'ikone/igraonica-180.png', 'ikone/igraonica-192.png', 'ikone/igraonica-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI)).then(() => self.skipWaiting()));
});

// Briše samo svoje stare verzije, jer na istoj adresi (github.io) memoriju dijele i druge aplikacije.
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x.startsWith('igraonica-') && x !== VERZIJA && x !== GLAS).map(x => caches.delete(x))))
      .then(() => caches.open(GLAS))
      .then(c => Promise.all(ZAMIJENJENI.map(k => c.delete(new URL(`glas-d/${k}.mp3`, self.registration.scope).href))))
      .then(() => self.clients.claim())
  );
});

// Prvo mreža (da nove verzije stignu odmah), a bez interneta iz memorije.
const GLAS = 'igraonica-glas-d';
// Snimci zamijenjeni boljim pod istim imenom: obriši stare iz memorije telefona (v32: av av, kukuriku, v33: ostale životinje).
const ZAMIJENJENI = ['2cbd0828', 'dc4d042c', 'b173afb7', '6804c890', '294da490', '1ea7490b', '56c13de2',
  '1311a670', '388117b0', '23bf8e86', 'f8837bf4', 'e64cce94', '34be55d0', '844e01f0', '3a47e650', '6c1503a0', 'ec174670', '81eafd78', '75a2f2ae', 'd60c8a74', 'fb00c72f', 'fc0c1b30', '9ce5687a', '01410ad2', '7d112f62', '73a94aca', 'b8ce757c', 'e5b82f67', '26854a62', '6599a1ec', '970a31b6', 'f35bebfa', 'b45be09c', '004e61b2', '2d1b6d3c', '637e3640', '6aba8a40', 'c25b4faa', 'c3ff8d7c', 'b2689514', 'e54cd9d8', 'f615b32c', '70974fc4', '93478741', '6d381fc3', '432a2d23', '8c355bde', '000ec0cd'];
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
