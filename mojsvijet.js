'use strict';
// Moj svijet: earned stickers come alive. The child drags them into the scene, they make sounds, hop, sleep and dance.

// The name of every sticker, how it moves (skace, leti, pliva, puze) and its sound (id from SVI_ZVUCI).
const NALJEPNICA_IME = {
  '🦄': ['jednorog'], '🐶': ['pas', 'skace', 'pas'], '🐱': ['mačka', 'skace', 'macka'], '🐰': ['zeko'], '🦊': ['lisica'], '🐻': ['medo'],
  '🐼': ['panda'], '🐨': ['koala'], '🐯': ['tigar'], '🦁': ['lav', 'skace', 'lav'], '🐮': ['krava', 'skace', 'krava'], '🐷': ['svinja', 'skace', 'svinja'],
  '🐸': ['žaba', 'skace', 'zaba'], '🐵': ['majmun'], '🐔': ['kokoška', 'skace', 'kokoska'], '🐧': ['pingvin'], '🐤': ['pile'],
  '🦉': ['sova', 'leti', 'sova'], '🐴': ['konj', 'skace', 'konj'], '🐝': ['pčela', 'leti', 'pcela'], '🦋': ['leptir', 'leti'], '🐞': ['bubamara', 'leti'],
  '🐢': ['kornjača', 'puze'], '🦖': ['dinosaurus'], '🐙': ['hobotnica', 'pliva'], '🦀': ['rak', 'puze'], '🐠': ['ribica', 'pliva'], '🐬': ['delfin', 'pliva'],
  '🐳': ['kit', 'pliva'], '🐘': ['slon'], '🦒': ['žirafa'], '🦓': ['zebra'], '🦔': ['jež', 'puze'], '🦩': ['flamingo'], '🦜': ['papagaj', 'leti'],
  '🐿️': ['vjeverica'], '🐌': ['puž', 'puze'], '🦕': ['dinosaurus'], '🐲': ['zmaj', 'leti'], '🌈': ['duga', 'leti'],
  // Special stickers for daily tasks (ZLATNE in ucenje.js)
  '👑': ['kruna'], '🚀': ['raketa', 'leti'], '🤖': ['robot'], '💎': ['dijamant'], '🧚': ['vila', 'leti'], '🛸': ['leteći tanjir', 'leti'], '🍭': ['lizalica'],
  '🧁': ['kolačić'], '🪁': ['zmaj', 'leti'], '⛵': ['jedrilica', 'pliva'], '🎠': ['ringišpil'], '🏆': ['pehar'], '🎸': ['gitara'], '🥁': ['bubanj', 'skace', 'bubanj'],
  '🚁': ['helikopter', 'leti'], '🪄': ['čarobni štapić', 'leti'], '🎩': ['šešir'], '🦚': ['paun'], '🦢': ['labud', 'pliva'], '🌟': ['zvijezda', 'leti'],
};
// Everything the child may place in the world, newest first: drawings, special stickers, stickers earned with stars.
const mojeNaljepnice = () => [...radovi.lista.map(r => 'c:' + r.id), ...ZLATNE.slice(0, napredak.zlatne).reverse(), ...NALJEPNICE.slice(0, brojNaljepnica()).reverse()];
const infoNaljepnice = n => { if (jeCrtez(n)) return { ime: 'tvoj crtež', kret: 'skace', zvuk: null }; const [ime = '', kret = 'skace', z] = NALJEPNICA_IME[n] || []; return { ime, kret, zvuk: z ? zvukPoId(z) : null }; };

// The sticker speaks up: an animal with a recording plays its sound first, the others are named by Sovica.
let brojJavljanja = 0;
async function javiSe(n, ziv) {
  const x = infoNaljepnice(n), moj = ++brojJavljanja;
  if (!x.ime) return;
  if (!x.zvuk) return reci(toJe(x.ime));
  utisaj();
  await pauza(sviraj(x.zvuk.glas, 0.8) * 1000 + 120);
  if (ziv() && moj === brojJavljanja) await reci(`${veliko(x.zvuk.ime)} kaže ${x.zvuk.kaze}.`);
}

/* ---------- World scenes (390 x 520, ground at the bottom, the excess is cropped at the top) ---------- */

const cvijetSvg = (x, y, b, v = 1) => `<g transform="translate(${x} ${y}) scale(${v})"><path d="M0 0 V16" stroke="#3E9B45" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(u => `<ellipse cx="0" cy="-6" rx="4" ry="6" fill="${b}" transform="rotate(${u})"/>`).join('')}<circle r="3.6" fill="#FFE27A"/></g>`;
const oblakSvg = (x, y, v, o = 0.9) => `<path transform="translate(${x} ${y}) scale(${v})" opacity="${o}" fill="#fff" d="M22 52 Q2 52 6 36 Q10 22 26 26 Q32 6 56 10 Q72 0 86 16 Q110 12 112 32 Q122 52 100 52 Z"/>`;
const drvoSvg = (x, y, v, a = '#3E9B45', b = '#58BD5A') => `<g transform="translate(${x} ${y}) scale(${v})"><path d="M-9 0 Q-5 -30 -7 -58 H7 Q5 -30 9 0 Z" fill="#9A6A3C"/><circle cx="-20" cy="-66" r="24" fill="${a}"/><circle cx="20" cy="-66" r="24" fill="${a}"/><circle cy="-88" r="29" fill="${b}"/><circle cx="-8" cy="-96" r="9" fill="#fff" opacity=".18"/></g>`;
const algaSvg = (x, y, v, b) => `<g transform="translate(${x} ${y}) scale(${v})" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"><path d="M0 0 Q-16 -24 0 -48 T0 -96"/><path d="M16 0 Q32 -18 18 -38 T24 -70"/><path d="M-16 0 Q-30 -14 -18 -32 T-24 -54"/></g>`;
const koralSvg = (x, y, v, b) => `<g transform="translate(${x} ${y}) scale(${v})" fill="none" stroke="${b}" stroke-width="13" stroke-linecap="round"><path d="M0 0 V-62"/><path d="M0 -20 Q-26 -24 -26 -52"/><path d="M0 -30 Q24 -34 24 -60"/><path d="M-26 -38 Q-40 -42 -40 -56"/></g>`;
const palmaSvg = (x, y, v, r = 1) => `<g transform="translate(${x} ${y}) scale(${v * r} ${v})"><path d="M-8 0 Q10 -70 0 -140 L12 -140 Q26 -70 12 0 Z" fill="#A8743F"/><path d="M-2 -30 L13 -32 M4 -62 L18 -64 M5 -94 L17 -96" stroke="#8A5C2E" stroke-width="4"/>${[-160, -125, -70, -25, 10].map((u, i) => `<path transform="translate(6 -142) rotate(${u})" d="M0 0 Q36 -26 78 0 Q38 -6 0 0 Z" fill="${i % 2 ? '#2F9C4A' : '#46B95C'}" stroke="${i % 2 ? '#2F9C4A' : '#46B95C'}" stroke-width="6" stroke-linejoin="round"/>`).join('')}<circle cx="1" cy="-134" r="7" fill="#7A4B22"/><circle cx="14" cy="-132" r="7" fill="#8F5A2B"/></g>`;
const kulaSvg = (x, y, w, h, b, krov) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${b}"/><path d="M${-w / 2 - 6} ${-h} L0 ${-h - w * 1.25} L${w / 2 + 6} ${-h} Z" fill="${krov}"/><path d="M0 ${-h - w * 1.25} v-18" stroke="#8A5BB8" stroke-width="3"/><path d="M0 ${-h - w * 1.25 - 18} l16 6 l-16 6 Z" fill="#FFC93C"/><path d="M-7 ${-h + 40} v-12 a7 7 0 0 1 14 0 v12 Z" fill="#7B61D6"/></g>`;

const SVJETOVI = [
  { id: 'livada', e: '🌻', ime: 'livada', treba: 0, svg: `
    <defs><linearGradient id="sl-n" x2="0" y2="1"><stop stop-color="#7CCBFA"/><stop offset="1" stop-color="#E3F6FF"/></linearGradient></defs>
    <rect width="390" height="520" fill="url(#sl-n)"/>
    <circle cx="322" cy="120" r="34" fill="#FFE066"/><circle cx="322" cy="120" r="46" fill="#FFE066" opacity=".3"/>
    ${oblakSvg(20, 90, 0.8)}${oblakSvg(170, 130, 0.6, 0.75)}
    <path d="M0 250 Q90 190 190 236 T390 214 V520 H0 Z" fill="#BFE89E"/>
    <path d="M0 296 Q120 246 250 284 T390 270 V520 H0 Z" fill="#9BDB77"/>
    <g transform="translate(74 286)"><rect x="-38" y="-52" width="76" height="56" fill="#D8483C"/><path d="M-46 -50 L-26 -82 H26 L46 -50 Z" fill="#8E3A33"/><rect x="-15" y="-30" width="30" height="34" fill="#F7E3C8"/><path d="M-15 -30 L15 4 M15 -30 L-15 4" stroke="#D8483C" stroke-width="4"/><circle cy="-62" r="7" fill="#F7E3C8"/></g>
    ${drvoSvg(340, 306, 0.95)}${drvoSvg(292, 292, 0.6, '#4DB052', '#7ACB5C')}
    <path d="M0 350 Q150 300 390 340 V520 H0 Z" fill="#7FCB62"/>
    <g fill="#fff" stroke="#DCE6D4" stroke-width="1.5">${[140, 164, 188, 212, 236].map(x => `<path d="M${x} 326 V296 l5 -6 l5 6 V326 Z"/>`).join('')}<path d="M134 303 H252 V309 H134 Z M134 315 H252 V321 H134 Z"/></g>
    <ellipse cx="284" cy="424" rx="82" ry="25" fill="#5DB34B"/><ellipse cx="284" cy="421" rx="75" ry="21" fill="#5CC2F2"/><path d="M240 418 q10 -5 20 0 M290 428 q12 -5 24 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
    ${cvijetSvg(40, 400, '#FF8FC8', 1.1)}${cvijetSvg(88, 452, '#fff', 1.3)}${cvijetSvg(170, 384, '#FFB23F')}${cvijetSvg(352, 478, '#FF6B9A', 1.4)}${cvijetSvg(196, 486, '#C79BF2', 1.4)}${cvijetSvg(24, 490, '#FFB23F', 1.4)}` },
  { id: 'more', e: '🐚', ime: 'more', treba: 5, svg: `
    <defs><linearGradient id="sm-n" x2="0" y2="1"><stop stop-color="#6FD6F5"/><stop offset=".6" stop-color="#2F9BDC"/><stop offset="1" stop-color="#1E6FB5"/></linearGradient></defs>
    <rect width="390" height="520" fill="url(#sm-n)"/>
    <g fill="#fff" opacity=".13"><path d="M40 0 H96 L30 400 H-60 Z"/><path d="M170 0 H214 L210 420 H130 Z"/><path d="M300 0 H350 L420 380 H330 Z"/></g>
    <path d="M0 400 Q60 330 130 384 T270 372 T390 350 V520 H0 Z" fill="#2A84C4" opacity=".8"/>
    <g transform="translate(296 404) rotate(-9)"><path d="M-66 -34 H70 Q58 12 34 14 H-34 Q-58 6 -66 -34 Z" fill="#8A5A34"/><path d="M-62 -20 H66 M-52 -4 H56" stroke="#6E4526" stroke-width="4"/><path d="M0 -34 V-112" stroke="#6E4526" stroke-width="7"/><path d="M6 -108 Q46 -84 6 -50 Z" fill="#F4E9D2" opacity=".9"/><circle cx="-34" cy="-14" r="7" fill="#1E4E7A"/><circle cx="-4" cy="-14" r="7" fill="#1E4E7A"/><circle cx="26" cy="-14" r="7" fill="#1E4E7A"/></g>
    <path d="M0 436 Q100 396 210 426 T390 414 V520 H0 Z" fill="#F3DCA0"/><path d="M0 478 Q140 446 390 472 V520 H0 Z" fill="#E8C97E"/>
    ${algaSvg(36, 452, 1.15, '#3FBF7F')}${algaSvg(364, 470, 0.95, '#57CF6E')}${koralSvg(96, 452, 0.95, '#FF7FA6')}${koralSvg(196, 440, 0.65, '#FFA45C')}
    <g transform="translate(150 486)"><path d="M-22 0 Q-24 -26 0 -28 Q24 -26 22 0 Z" fill="#FFC2D9"/><path d="M0 0 V-27 M-9 0 L-14 -23 M9 0 L14 -23" stroke="#F08DB4" stroke-width="3"/></g>
    <path transform="translate(262 482) scale(.36)" d="M0 -50 L14 -16 L50 -14 L22 8 L32 44 L0 24 L-32 44 L-22 8 L-50 -14 L-14 -16 Z" fill="#FF8A4C" stroke="#FF8A4C" stroke-width="16" stroke-linejoin="round"/>
    <g fill="#fff" opacity=".4"><circle cx="60" cy="300" r="7"/><circle cx="74" cy="272" r="4"/><circle cx="54" cy="250" r="5"/><circle cx="230" cy="250" r="6"/><circle cx="242" cy="222" r="4"/><circle cx="336" cy="230" r="8"/><circle cx="348" cy="200" r="4"/></g>` },
  { id: 'dzungla', e: '🌴', ime: 'džungla', treba: 10, svg: `
    <defs><linearGradient id="sd-n" x2="0" y2="1"><stop stop-color="#A9E8D8"/><stop offset="1" stop-color="#F3FBD0"/></linearGradient><linearGradient id="sd-v" x2="0" y2="1"><stop stop-color="#BDEBFF"/><stop offset="1" stop-color="#5CC2F2"/></linearGradient></defs>
    <rect width="390" height="520" fill="url(#sd-n)"/>
    <circle cx="92" cy="130" r="32" fill="#FFE98A"/>
    <path d="M0 260 Q60 190 130 226 T260 180 T390 220 V520 H0 Z" fill="#8FD39B"/>
    <path d="M150 340 V214 Q206 176 262 214 V340 Z" fill="#8A8F7A"/><path d="M176 218 Q206 200 236 218 V356 H176 Z" fill="url(#sd-v)"/><path d="M190 226 V350 M206 220 V350 M222 226 V350" stroke="#fff" stroke-width="4" opacity=".6"/>
    <path d="M0 320 Q100 272 170 330 H244 Q320 272 390 306 V520 H0 Z" fill="#5DB76B"/>
    <ellipse cx="206" cy="362" rx="82" ry="22" fill="#5CC2F2"/><ellipse cx="206" cy="354" rx="44" ry="9" fill="#fff" opacity=".6"/>
    <path d="M0 400 Q80 366 180 392 T390 376 V520 H0 Z" fill="#43A257"/><path d="M0 466 Q160 430 390 458 V520 H0 Z" fill="#358F4B"/>
    ${palmaSvg(44, 410, 1.15)}${palmaSvg(352, 404, 1.05, -1)}
    <g fill="none" stroke="#2F8A45" stroke-width="6" stroke-linecap="round"><path d="M-6 0 Q120 96 230 0"/><path d="M190 0 Q300 74 400 0"/></g><g fill="#46B95C">${[[40, 34], [84, 47], [130, 46], [176, 31], [240, 27], [290, 37], [340, 28]].map(([x, y]) => `<path d="M${x} ${y} q14 8 4 26 q-16 -8 -4 -26 Z"/>`).join('')}</g>
    <g>${[[22, 508], [370, 512]].map(([x, y]) => [-60, -30, 0, 30, 60].map(u => `<path transform="translate(${x} ${y}) rotate(${u})" d="M0 0 Q-13 -34 0 -72 Q13 -34 0 0 Z" fill="${u % 60 ? '#6CCB6A' : '#2F8A45'}"/>`).join('')).join('')}</g>
    ${cvijetSvg(118, 456, '#FF6B9A', 1.5)}${cvijetSvg(286, 474, '#FFB23F', 1.5)}${cvijetSvg(232, 430, '#fff', 1.1)}` },
  { id: 'dvorac', e: '🏰', ime: 'dvorac', treba: 15, svg: `
    <defs><linearGradient id="sc-n" x2="0" y2="1"><stop stop-color="#B9A2F5"/><stop offset=".55" stop-color="#FFC4E1"/><stop offset="1" stop-color="#FFE9D2"/></linearGradient></defs>
    <rect width="390" height="520" fill="url(#sc-n)"/>
    <g fill="none" stroke-width="13" opacity=".8">${['#FF7A7A', '#FFB45C', '#FFE066', '#7ED98A', '#7CC4FA', '#B592F0'].map((b, i) => `<path d="M${-20 + i * 13} 400 A${215 - i * 13} ${215 - i * 13} 0 0 1 ${410 - i * 13} 400" stroke="${b}"/>`).join('')}</g>
    <g fill="#fff" opacity=".9">${[[50, 100], [120, 150], [300, 110], [350, 170], [210, 90]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${i % 2 ? 0.7 : 1})" d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z"/>`).join('')}</g>
    ${oblakSvg(-24, 250, 1.1, 0.8)}${oblakSvg(290, 236, 1.1, 0.8)}
    ${kulaSvg(140, 392, 38, 122, '#F3DDF7', '#F06EAA')}${kulaSvg(250, 392, 38, 122, '#F3DDF7', '#F06EAA')}${kulaSvg(195, 392, 56, 160, '#FBEFFD', '#A06CD5')}
    <path d="M112 396 V336 h12 v10 h12 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h22 v10 h12 v-10 h12 v10 h12 v-10 h12 v10 h12 v-10 h12 V396 Z" fill="#E8C8F0"/><path d="M178 398 V372 a17 17 0 0 1 34 0 V398 Z" fill="#8A5BB8"/><path d="M187 398 V374 M195 398 V368 M203 398 V374" stroke="#6E4496" stroke-width="2.5"/>
    <path d="M0 410 Q90 372 195 394 T390 384 V520 H0 Z" fill="#A8E0A0"/><path d="M176 396 Q168 440 116 520 H270 Q220 440 214 396 Z" fill="#FFE6B8"/>
    <path d="M0 470 Q60 440 124 480 L108 520 H0 Z M390 456 Q320 440 252 480 L268 520 H390 Z" fill="#8ED48C"/>
    ${cvijetSvg(38, 440, '#FF8FC8', 1.3)}${cvijetSvg(82, 480, '#fff', 1.4)}${cvijetSvg(306, 430, '#C79BF2', 1.2)}${cvijetSvg(350, 482, '#FF6B9A', 1.5)}${cvijetSvg(300, 492, '#FFB23F', 1.3)}` },
];

/* ---------- What is where: { worldId: [{ n: sticker, x, y (0 to 1) }] } ---------- */

function ucitajSvijet() {
  const s = ucitaj('svijet', {}), moje = mojeNaljepnice(), cist = {};
  // A corrupted record and stickers the child no longer has must not crash the screen.
  SVJETOVI.forEach(S => {
    const vidjene = new Set();
    cist[S.id] = (s && Array.isArray(s[S.id]) ? s[S.id] : []).filter(p => p && moje.includes(p.n) && isFinite(p.x) && isFinite(p.y) && !vidjene.has(p.n) && vidjene.add(p.n))
      .map(p => ({ n: p.n, x: Math.min(0.93, Math.max(0.07, +p.x)), y: Math.min(0.93, Math.max(0.16, +p.y)) }));
  });
  return cist;
}

const PO_STRANI = 10;

function mojSvijet() {
  // Without the list of drawings, the ones in the scene would count as unknown and be removed.
  if (!radovi.spremno) { ekran({ nazad: '#/', naslov: 'Moj svijet', klasa: 'svijet-ekran' }); const ziv = sesijaZiva(); radovi.ucitaj().then(() => { if (ziv()) pokreni(mojSvijet); }); return; }
  const t = ekran({ nazad: '#/', naslov: 'Moj svijet', klasa: 'svijet-ekran' });
  const ziv = sesijaZiva();
  const imam = brojNaljepnica();
  const moje = mojeNaljepnice();
  const stanje = ucitajSvijet();
  let S = SVJETOVI.find(x => x.id === ucitaj('svijet-zadnji', '') && x.treba <= imam) || SVJETOVI[0];
  let strana = 0, noc = false, ples = 0;

  const uvod = moje.length ? 'Ovo je tvoj svijet. Stavi naljepnice gdje želiš!' : 'Skupljaj zvjezdice za naljepnice!';
  t.innerHTML = `${vodic(uvod)}
    <div class="svijet">
      <div class="svijet-slika"></div>
      <div class="svijet-noc">${Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 61 + 7) % 97}%;top:${(i * 23 + 3) % 44}%;animation-delay:-${(i * 0.37 % 2).toFixed(2)}s"></i>`).join('')}<b>🌙</b></div>
      <div class="svijet-likovi"></div>
      <div class="svijet-izbor">${SVJETOVI.map(x => `<button class="svijet-dugme" data-id="${x.id}" aria-label="${x.ime}${x.treba > imam ? `, treba ${x.treba} naljepnica` : ''}">${x.treba > imam ? `<span class="sd-siv">${x.e}</span><b>🔒${x.treba}</b>` : x.e}</button>`).join('')}</div>
      <div class="svijet-alati"><button class="svijet-dugme" data-a="noc" aria-label="Dan i noć">🌙</button><button class="svijet-dugme" data-a="ples" aria-label="Ples">🎵</button></div>
    </div>
    <div class="svijet-ladica"><button class="ladica-strelica" data-s="-1" aria-label="Prethodne naljepnice">‹</button><div class="ladica-red"></div><button class="ladica-strelica" data-s="1" aria-label="Sljedeće naljepnice">›</button></div>`;
  const svijet = $('.svijet', t), likovi = $('.svijet-likovi', t), ladica = $('.ladica-red', t);
  const spremiSvijet = () => spremi('svijet', stanje);
  const naSlici = n => $$('.svijet-lik', likovi).find(x => x.dataset.n === n);

  /* ----- Characters in the scene ----- */

  // Closer to the bottom means closer to us: the character is larger and in front of the others.
  function smjesti(el, p) {
    const v = Math.round((48 + p.y * 38) * (jeCrtez(p.n) ? 1.5 : 1));
    el.style.cssText = `width:${v}px;height:${v}px;font-size:${Math.round(v * 0.84)}px;left:calc(${(p.x * 100).toFixed(2)}% - ${v / 2}px);top:calc(${(p.y * 100).toFixed(2)}% - ${v / 2}px);z-index:${Math.round(p.y * 100)}`;
  }

  // Center of the clone under the finger in scene units (0 to 1).
  function mjestoKlona(klon) {
    const [x, y] = sredina(klon), r = likovi.getBoundingClientRect();
    return { x: (x - r.left) / r.width, y: (y - r.top) / r.height };
  }
  const uSlici = m => m.x > -0.04 && m.x < 1.04 && m.y > -0.04 && m.y < 1.02;
  const stegni = m => ({ x: Math.min(0.93, Math.max(0.07, m.x)), y: Math.min(0.93, Math.max(0.16, m.y)) });

  function dodajLik(p, novi) {
    const x = infoNaljepnice(p.n);
    const el = document.createElement('div');
    el.className = `svijet-lik k-${x.kret}`;
    el.dataset.n = p.n;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', x.ime);
    el.innerHTML = `<span class="lik-miruje" style="animation-delay:-${(Math.random() * 3).toFixed(2)}s"><span class="lik-em">${slikaNaljepnice(p.n)}</span></span><span class="lik-zzz">💤</span>`;
    smjesti(el, p);
    likovi.appendChild(el);
    if (novi) skoci($('.lik-em', el), 'doskoci');
    prevuci(el, {
      mete: () => [svijet, $('.svijet-ladica', t)],
      kadPusti: async (meta, klon) => {
        const m = mjestoKlona(klon), [kx, ky] = sredina(klon), [ex, ey] = sredina(el);
        el.classList.remove('prazno');
        if (Math.hypot(kx - ex, ky - ey) < 10) dodirni(el, p);
        else if (uSlici(m)) {
          Object.assign(p, stegni(m));
          smjesti(el, p);
          zvuk.pop();
          skoci($('.lik-em', el), 'doskoci');
          spremiSvijet();
        } else {
          stanje[S.id] = stanje[S.id].filter(q => q !== p);
          el.remove();
          zvuk.nazad();
          spremiSvijet();
          crtajLadicu();
        }
        return true;
      },
    });
    return el;
  }

  function dodirni(el, p) {
    const em = $('.lik-em', el);
    skoci(em, 'radi-' + infoNaljepnice(p.n).kret);
    iskreNa(el, { broj: 5, daljina: 55, znakovi: ['✨', '💛'] });
    // An animal that was woken up stays awake for a few seconds, then falls asleep again.
    if (noc) {
      el.classList.add('budna');
      clearTimeout(el._budna);
      el._budna = setTimeout(() => el.classList.remove('budna'), 4000);
    }
    if (ples) zvuk.pop(); else javiSe(p.n, ziv);
  }

  function stavi(n, m) {
    const p = { n, ...stegni(m) };
    stanje[S.id].push(p);
    spremiSvijet();
    const el = dodajLik(p, true);
    zvuk.pop();
    iskreNa(el, { broj: 8, daljina: 65 });
    radost();
    crtajLadicu();
    if (!ples) reci(toJe(infoNaljepnice(n).ime));
  }

  // Short touch in the drawer: the sticker finds a free spot on the ground by itself.
  function slobodnoMjesto() {
    let naj = null, najd = -1;
    for (let i = 0; i < 14; i++) {
      const m = { x: 0.12 + Math.random() * 0.76, y: 0.58 + Math.random() * 0.32 };
      const d = Math.min(1, ...stanje[S.id].map(p => Math.hypot(p.x - m.x, p.y - m.y)));
      if (d > najd) { najd = d; naj = m; }
    }
    return naj;
  }

  /* ----- Sticker drawer ----- */

  function crtajLadicu() {
    // The last item is a gift: how many stars are left until the next sticker.
    const stavke = imam < NALJEPNICE.length ? [...moje, null] : moje;
    const strana1 = Math.max(1, Math.ceil(stavke.length / PO_STRANI));
    strana = Math.min(strana, strana1 - 1);
    $$('.ladica-strelica', t).forEach(b => { b.disabled = b.dataset.s < 0 ? !strana : strana >= strana1 - 1; b.hidden = strana1 < 2; });
    const vani = new Set(stanje[S.id].map(p => p.n));
    ladica.innerHTML = stavke.slice(strana * PO_STRANI, (strana + 1) * PO_STRANI).map(n => (n === null
      ? `<button class="ladica-poklon" aria-label="Do sljedeće naljepnice">🎁<b>${napredak.zvjezdice % ZVJEZDICA_PO_NALJEPNICI}/${ZVJEZDICA_PO_NALJEPNICI}</b></button>`
      : `<div class="svijet-stavka ${vani.has(n) ? 'vani' : ''} ${jeCrtez(n) ? 'crtez-stavka' : ''}" data-n="${html(n)}" role="button" aria-label="${infoNaljepnice(n).ime}">${slikaNaljepnice(n)}</div>`)).join('');
    $$('.svijet-stavka', ladica).forEach(el => {
      const n = el.dataset.n;
      // Already in the scene: show where it is.
      if (vani.has(n)) return el.addEventListener('click', () => { const l = naSlici(n); if (l) dodirni(l, { n }); });
      prevuci(el, {
        mete: () => [svijet],
        kadPusti: async (meta, klon) => {
          const m = mjestoKlona(klon);
          el.classList.remove('prazno');
          stavi(n, uSlici(m) ? m : slobodnoMjesto());
          return true;
        },
      });
    });
    const poklon = $('.ladica-poklon', ladica);
    if (poklon) poklon.addEventListener('click', () => { skoci(poklon, 'odbij'); zvuk.klik(); reci('Skupljaj zvjezdice za naljepnice!'); });
  }

  /* ----- Worlds, night and dance ----- */

  function otvori(novi) {
    S = novi;
    spremi('svijet-zadnji', S.id);
    $('.svijet-slika', t).innerHTML = `<svg viewBox="0 0 390 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${S.svg}</svg>`;
    $$('.svijet-izbor .svijet-dugme', t).forEach(b => b.classList.toggle('izabrano', b.dataset.id === S.id));
    svijet.dataset.id = S.id;
    likovi.innerHTML = '';
    stanje[S.id].forEach(p => dodajLik(p));
    crtajLadicu();
  }

  function postaviNoc(da) {
    noc = da;
    svijet.classList.toggle('noc-u-svijetu', da);
    $('[data-a="noc"]', t).textContent = da ? '☀️' : '🌙';
    $$('.svijet-lik.budna', likovi).forEach(x => x.classList.remove('budna'));
  }

  const PLES_OTKUCAJ = 300;
  function prekiniPles() {
    if (!ples) return;
    ples = 0;
    svijet.classList.remove('plese');
    $('[data-a="ples"]', t).classList.remove('izabrano');
    muzika.utisana = false;
    muzika.start();
  }
  async function plesi() {
    if (ples) return prekiniPles();
    if (!stanje[S.id].length) { reci('Prvo stavi naljepnice na sliku.'); return; }
    const moj = ples = Date.now();
    postaviNoc(false);
    tisina();
    brojJavljanja++;
    $('[data-a="ples"]', t).classList.add('izabrano');
    await reci('Svi plešu!');
    if (!ziv() || ples !== moj) return;
    svijet.classList.add('plese');
    radost();
    const pjesme = uzmi(PJESMICE, 2);
    for (const p of [...pjesme, pjesme[0]]) {
      for (const [j, d] of p.note) {
        if (!ziv() || ples !== moj) return;
        pjevajNotu(SKALA[j], 0.8);
        const l = nasumicno($$('.svijet-lik', likovi));
        if (l) iskreNa(l, { broj: 2, daljina: 55, znakovi: ['♪', '♫'] });
        await pauza(d * PLES_OTKUCAJ);
      }
    }
    if (ziv() && ples === moj) prekiniPles();
  }

  $$('.svijet-izbor .svijet-dugme', t).forEach(b => b.addEventListener('click', () => {
    const novi = SVJETOVI.find(x => x.id === b.dataset.id);
    if (novi.treba > imam) {
      skoci(b, 'odbij'); zvuk.netacno();
      reci('Ovaj svijet je još zaključan. Skupljaj zvjezdice za naljepnice!');
      return;
    }
    if (novi === S) return;
    zvuk.klik();
    prekiniPles();
    otvori(novi);
    skoci(svijet, 'novi-svijet');
    reci(toJe(novi.ime));
  }));
  $('[data-a="noc"]', t).addEventListener('click', () => {
    zvuk.klik();
    prekiniPles();
    brojJavljanja++;
    postaviNoc(!noc);
    reci(noc ? 'Pala je noć. Svi spavaju.' : 'Dobro jutro!');
  });
  $('[data-a="ples"]', t).addEventListener('click', () => { zvuk.klik(); plesi(); });
  $$('.ladica-strelica', t).forEach(b => b.addEventListener('click', () => { strana += +b.dataset.s; zvuk.klik(); crtajLadicu(); }));
  $('.vodic-maskota', t).addEventListener('click', () => { radost(); reci(uvod); });
  otvori(S);
  // The child has just released a drawing from the canvas or the album: place it in the scene (or show where it is).
  const novi = radovi.novi;
  radovi.novi = null;
  if (novi && moje.includes(novi)) {
    if (!naSlici(novi)) { const m = slobodnoMjesto(); stavi(novi, { x: Math.min(0.78, Math.max(0.22, m.x)), y: Math.min(0.84, m.y) }); }
    const poruka = 'Pogledaj, tvoj crtež je oživio!';
    kaziUOblacicu(t, poruka);
    setTimeout(() => { const l = ziv() && naSlici(novi); if (l) { skoci($('.lik-em', l), 'radi-skace'); iskreNa(l, { broj: 12, daljina: 90 }); } }, 500);
    return reci(poruka);
  }
  reci(uvod);
}
