// Bump the version whenever any file changes, so the phone downloads the new one.
const VERZIJA = 'igraonica-v40';
const FAJLOVI = [
  './', 'index.html', 'stil.css', 'zajednicko.js', 'svijet.js', 'ucenje.js', 'sadrzaj.js', 'crtezi.js', 'bojanka.js', 'radovi.js', 'vjezbe.js', 'ekrani.js', 'prevlacenje.js', 'slusaj.js', 'prostor.js', 'svakodnevno.js', 'slova.js', 'baloni.js', 'mojsvijet.js', 'put.js', 'app.js',
  'manifest.webmanifest', 'glas-d/popis.json', 'glas-d/imena.json',
  'zvukovi/auto.mp3', 'zvukovi/bubanj.mp3', 'zvukovi/kokoska.mp3', 'zvukovi/konj.mp3', 'zvukovi/krava.mp3', 'zvukovi/lav.mp3', 'zvukovi/macka.mp3', 'zvukovi/ovca.mp3', 'zvukovi/pas.mp3', 'zvukovi/patka.mp3', 'zvukovi/pcela.mp3', 'zvukovi/pijetao.mp3', 'zvukovi/ptica.mp3', 'zvukovi/sat.mp3', 'zvukovi/sova.mp3', 'zvukovi/svinja.mp3', 'zvukovi/voz.mp3', 'zvukovi/vuk.mp3', 'zvukovi/zaba.mp3', 'zvukovi/zmija.mp3', 'zvukovi/zvono.mp3',
  'ikone/igraonica-180.png', 'ikone/igraonica-192.png', 'ikone/igraonica-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI)).then(() => self.skipWaiting()));
});

// Deletes only its own old versions, because other apps on the same origin (github.io) share the cache storage.
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x.startsWith('igraonica-') && x !== VERZIJA && x !== GLAS).map(x => caches.delete(x))))
      .then(() => caches.open(GLAS))
      .then(c => Promise.all(ZAMIJENJENI.map(k => c.delete(new URL(`glas-d/${k}.mp3`, self.registration.scope).href))))
      .then(() => self.clients.claim())
  );
});

// Network first (so new versions arrive right away), cache when offline.
const GLAS = 'igraonica-glas-d';
// Clips replaced by better ones under the same name: delete the old ones from the phone's cache (v32: av av, kukuriku, v33: other animals, v35: consonants as sounds, v38: polica, narandžasta and others).
const ZAMIJENJENI = ['2cbd0828', 'dc4d042c', 'b173afb7', '6804c890', '294da490', '1ea7490b', '56c13de2',
  '1311a670', '388117b0', '23bf8e86', 'f8837bf4', 'e64cce94', '34be55d0', '844e01f0', '3a47e650', '6c1503a0', 'ec174670', '81eafd78', '75a2f2ae', 'd60c8a74', 'fb00c72f', 'fc0c1b30', '9ce5687a', '01410ad2', '7d112f62', '73a94aca', 'b8ce757c', 'e5b82f67', '26854a62', '6599a1ec', '970a31b6', 'f35bebfa', 'b45be09c', '004e61b2', '2d1b6d3c', '637e3640', '6aba8a40', 'c25b4faa', 'c3ff8d7c', 'b2689514', 'e54cd9d8', 'f615b32c', '70974fc4', '93478741', '6d381fc3', '432a2d23', '8c355bde', '000ec0cd',
  '823302ac', '1727a853', 'd5ac4c56', '75305552', '78305a0b',
  '952f2a72', 'd7b91b6f', '55f62f9c', 'a41761b5', '5cf63aa1', '1736b2dd', 'b5bb2480', '5a460fc3', '8210706a', '6746243a', '970a5cbf', '558f00c2', '15b907cf', '223cf8e8', '1ab90fae', '973bf98b', '55c09d8e', '8658ffc0', '221ee3d4', '9559175d', '353920ae', '37c2aceb', '72b67e30', '8421bcb1', '81b695cd', '971de477', '55a2887a', '2579ffca', 'a228a7b0', '1879eb53', 'b5205248', 'b7a9de85', '231a38fb', '842639df', '201a3442', 'b70f0c4d', '55937df0', '5a80e0e2', 'a237b23a', '5d80e59b', '3718d029', '359dd8ec', '0c9724d0', '22417616', '1b973c6d', '352598f6', '37af2533', '19a277ab', 'a43576c9', '16a272f2', '1511dede', 'd79b065b', '5a544c05', 'a448fe81', '5b544d98', 'b70001c3', 'b5850a86', 'd077b508', 'a25a447c', 'cf77b375', '17232b25', 'd5a7cf28', '64826ad0', 'a2242a82', '7382826d', '371452fb', 'b598923e', 'acec63f6', '82468a64', 'b7ec7547', 'b72d2161', '35b160a4', '793e9c6b', '022dbbfe', '763e97b2',
  '93015a36', 'd0337ce5', 'c1233e83', '2f3da71d', '878432f1', 'dc9e3738', '137bd268', '41b62e2a', 'f62f5b88', '2174aad5', 'da09ccf0', '7ced246a', '3ae3ada7', '3aba0f9e', '75fef951', 'bdefc658', '5f775e65', '4e821809', '30528880', 'f1eed29c', '9c30a79d', '3e1f5fe5', 'ac992eef', 'bea0140e', '5cd5872d', '040624ce', 'a8e6cf2f', '6296a799', '70321fe9', '77cdfc1f', 'bc172860', 'ac99695d', '1b4b874d', '9dd21d1f', '8029d9db', '928afa1d', 'd29914a0', 'cdc6322a', '6f9d5ca3', 'e95f6b46', 'bdb4340c', '5c52d9ee', 'e7a6d719', '5a3587b6', '724684b7', 'f289bd27', 'e40872ad', '1eab1dae', 'cbdf9942', 'a108e65d', 'c1f82813', '7a0c79ae', 'b871c06d', '3fcc6e8e', '848f5e6e', '409f69e5', 'f9613c3b', '191c8120', 'd6f0452f', '6eaf8f69', '2a21adac', '40568936', 'bdbeddc4', 'a81edfd2', 'a25c5f00', '8e511ac1', 'c56fa388', 'fd9cac34', '87299a10', '8e78f3ed', 'daaecd50', '9b666f92', 'a817be54', 'a4ca4ea4', '04bd7931', 'd6809e04', '364a4af9', '1f1357cc', '3470da2b', 'b54ecb0a', '95102e85', '8adff959', '55e06901', '4ec6324c', '213d5de8', 'ccd33bb6', 'feb88325', '84112ee4', 'e97bff04', 'b72501e1', 'ec7e9e02', '509ca0ab', '02e15b75', '9593c0c2', '49429ea1', '9064e81b', '6256448c'];
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Voice clips never change (the name is the sentence key), so cache first.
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
