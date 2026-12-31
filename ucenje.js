'use strict';
// What the child knows and finds hard, daily tasks and play time.

/* ========== Knowledge ==========
   znanje['rijec:jabuka'] = { d: correct at first try, g: with a mistake, t: how hard it is (0 to 1), m: { confused with: count } }
   t changes quickly: a mistake raises it, a correct answer lowers it. Games use it to pick hard items more often. */

const znanje = (() => {
  const z = ucitaj('znanje', {}), cisto = {};
  // A corrupted record must not crash the games.
  if (z && typeof z === 'object') Object.entries(z).forEach(([k, x]) => {
    if (!k.includes(':') || !x || typeof x !== 'object') return;
    cisto[k] = { d: +x.d || 0, g: +x.g || 0, t: Math.min(1, Math.max(0, +x.t || 0)), m: x.m && typeof x.m === 'object' ? x.m : {} };
  });
  return cisto;
})();
const tesko = k => (znanje[k] ? znanje[k].t : 0.1);

function upamti(k, dobro, mijesaSa) {
  const x = znanje[k] = znanje[k] || { d: 0, g: 0, t: 0, m: {} };
  if (dobro) x.d++; else x.g++;
  x.t = Math.round((x.t * 0.7 + (dobro ? 0 : 0.3)) * 1000) / 1000;
  if (!dobro && mijesaSa) x.m[mijesaSa] = (+x.m[mijesaSa] || 0) + 1;
  spremi('znanje', znanje);
}

// Like uzmi(), but items the child finds hard come up to six times more often. kljuc(x) gives the knowledge key.
function uzmiPoZnanju(niz, n, kljuc) {
  return niz.map(x => [Math.random() ** (1 / (1 + 5 * tesko(kljuc(x)))), x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
// Wrong options: if the child keeps confusing two things, the other one is often offered, to learn the difference.
function uzmiSlicne(k, niz, n, ime) {
  const m = (znanje[k] || {}).m || {};
  const mijesa = niz.filter(x => m[ime(x)]).sort((a, b) => m[ime(b)] - m[ime(a)]);
  const prvi = mijesa.length && Math.random() < 0.6 ? [mijesa[0]] : [];
  return [...prvi, ...uzmi(niz.filter(x => x !== prvi[0]), n - prvi.length)];
}

const VRSTE_ZNANJA = [['slovo', 'Velika slova'], ['malo', 'Mala slova'], ['glas', 'Prvi glas u riječi'], ['rijec', 'Riječi'],
  ['broj', 'Brojevi (brojanje)'], ['oblik', 'Oblici'], ['boja', 'Boje'], ['gdje', 'Gdje je (na, ispod, u)']];
// For parents: by category, what goes well and what needs practice.
function pregledZnanja() {
  return VRSTE_ZNANJA.map(([v, ime]) => {
    const sve = Object.entries(znanje).filter(([k]) => k.startsWith(v + ':')).map(([k, x]) => ({ ime: k.slice(v.length + 1), ...x }));
    const vjezbati = sve.filter(x => x.t >= 0.2).sort((a, b) => b.t - a.t);
    return { ime, vjezbati, dobro: sve.filter(x => x.d >= 2 && x.t < 0.2).sort((a, b) => b.d - a.d), ukupno: sve.length };
  }).filter(x => x.ukupno);
}

/* ========== Day: how long the child played and what they did ========== */

const datum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dani = (() => { const d = ucitaj('dani', {}); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; })();
// { s: seconds of play, v: exercises done, plus: extra minutes granted by a parent }
function dan(kad = datum()) {
  const x = dani[kad];
  if (!x || typeof x !== 'object') dani[kad] = { s: 0, v: 0, plus: 0 };
  else ['s', 'v', 'plus'].forEach(k => { x[k] = Math.max(0, +x[k] || 0); });
  return dani[kad];
}
function spremiDane() {
  Object.keys(dani).sort().slice(0, -60).forEach(k => delete dani[k]);
  spremi('dani', dani);
}

/* ========== Daily tasks: three short games and a special sticker ========== */

// Special stickers are earned only by finishing the daily tasks. Names and movement are in NALJEPNICA_IME (mojsvijet.js).
const ZLATNE = ['👑', '🚀', '🤖', '💎', '🧚', '🛸', '🍭', '🧁', '🪁', '⛵', '🎠', '🏆', '🎸', '🥁', '🚁', '🪄', '🎩', '🦚', '🦢', '🌟'];
napredak.zlatne = Math.min(ZLATNE.length, Math.max(0, Math.floor(+napredak.zlatne) || 0));

// id: [emoji, name, route, key reported by zavrsi(), kind]. Kinds: u = learning, m = thinking, z = fun.
const ZADACI = {
  pisanje: ['✏️', 'Pišemo slova', '#/pisanje', 'pisanje', 'u', 'slovo'],
  mala: ['🔡', 'Mala slova', '#/mala-slova', 'pisanje-mala', 'u', 'malo'],
  brojanje: ['🔢', 'Brojanje', '#/brojanje', 'brojanje', 'u', 'broj'],
  oblici: ['🔺', 'Oblici i boje', '#/oblici', 'oblici', 'u', 'oblik'],
  prviglas: ['🔤', 'Prvi glas', '#/prvi-glas', 'prvi-glas', 'u', 'glas'],
  gdje: ['📦', 'Gdje je?', '#/gdje', 'gdje', 'u', 'gdje'],
  voce: ['🍎', 'Voće i povrće', '#/pronadji/voce', 'pronadji', 'u', 'rijec'],
  zivotinje: ['🐶', 'Životinje', '#/pronadji/zivotinje', 'pronadji', 'u', 'rijec'],
  parovi: ['🃏', 'Parovi', '#/parovi', 'parovi', 'm'],
  slagalica: ['🧩', 'Slagalica', '#/slagalica', 'slagalica', 'm'],
  korpe: ['🧺', 'Razvrstaj', '#/korpe', 'korpe', 'm'],
  niz: ['🔁', 'Dovrši niz', '#/niz', 'niz', 'm'],
  sjene: ['👤', 'Sjene', '#/sjene', 'sjene', 'm'],
  lavirint: ['🌀', 'Lavirint', '#/lavirint', 'lavirint', 'm'],
  tacke: ['✍️', 'Tačka do tačke', '#/tacke', 'tacke', 'm'],
  razlike: ['🔎', 'Razlike', '#/razlike', 'razlike', 'm'],
  redoslijed: ['🌅', 'Šta ide prvo?', '#/redoslijed', 'redoslijed', 'm'],
  baloni: ['🎈', 'Baloni', '#/baloni', 'baloni', 'z'],
  zvukovi: ['🐄', 'Ko se krije?', '#/zvukovi', 'zvukovi', 'z'],
  zabice: ['🐸', 'Žabice pjevaju', '#/zabice', 'zabice', 'z'],
  koliko: ['👂', 'Koliko puta?', '#/koliko', 'koliko', 'z'],
  nahrani: ['🥕', 'Nahrani', '#/nahrani', 'nahrani', 'z'],
  obuci: ['🧣', 'Obuci Sovicu', '#/obuci', 'obuci', 'z'],
  soba: ['🧹', 'Spremi sobu', '#/soba', 'soba', 'z'],
};
const zadaciVrste = v => Object.keys(ZADACI).filter(id => ZADACI[id][4] === v);

// Today's tasks: { dan, z: [3 ids], g: [done], poklon: opened }. Picked once a day and unchanged for the whole day.
function dnevni() {
  const D = ucitaj('dnevni', null);
  if (D && D.dan === datum() && Array.isArray(D.z) && D.z.length === 3 && D.z.every(id => Object.hasOwn(ZADACI, id)) && Array.isArray(D.g)) return D;
  const juce = D && Array.isArray(D.z) ? D.z : [];
  const novi = v => zadaciVrste(v).filter(id => !juce.includes(id));
  // Learning: the area where the child makes most mistakes comes up more often.
  const teze = id => {
    const x = Object.keys(znanje).filter(k => k.startsWith(ZADACI[id][5] + ':')).map(tesko);
    return x.length ? Math.max(...x) : 0.1;
  };
  const u = novi('u').map(id => [Math.random() ** (1 / (1 + 4 * teze(id))), id]).sort((a, b) => b[0] - a[0])[0][1];
  const N = { dan: datum(), z: [u, nasumicno(novi('m')), nasumicno(novi('z'))], g: [false, false, false], poklon: false };
  spremi('dnevni', N);
  return N;
}

// Called by nagrada() and zabiljezi(): every finished game counts for the day, and if it was a task it gets a check mark.
function igraZavrsena(kljuc) {
  if (!kljuc) return;
  dan().v++;
  spremiDane();
  const D = dnevni(), i = D.z.findIndex((id, j) => !D.g[j] && ZADACI[id][3] === kljuc);
  if (i < 0) return;
  D.g[i] = true;
  spremi('dnevni', D);
}

function danasEkran() {
  const t = ekran({ nazad: '#/', naslov: 'Danas', klasa: 'danas-ekran' });
  const D = dnevni(), ostalo = D.g.filter(x => !x).length;
  const poruka = D.poklon ? 'Svi zadaci su gotovi! Dođi sutra po novi poklon.'
    : ['Svi zadaci su gotovi! Otvori poklon.', 'Bravo! Još jedan zadatak.', 'Bravo! Još dva zadatka.', 'Danas imamo tri zadatka. Na kraju te čeka poklon!'][ostalo];
  t.innerHTML = `${vodic(poruka)}
    <div class="zadaci">${D.z.map((id, i) => {
      const [e, ime, href] = ZADACI[id];
      return `<a class="plocica zadatak ${D.g[i] ? 'gotov' : ''}" href="${href}" style="--boja:${['var(--more)', 'var(--sljiva)', 'var(--narandza)'][i]}" aria-label="${html(ime)}${D.g[i] ? ', urađeno' : ''}">
        <span class="ikona">${e}</span><span class="ime">${html(ime)}</span><span class="zadatak-kvacica">${D.g[i] ? '✓' : i + 1}</span></a>`;
    }).join('')}</div>
    <button class="poklon ${ostalo ? 'zakljucan' : D.poklon ? 'otvoren' : 'spreman'}" aria-label="Poklon"><span>${D.poklon ? '🎉' : '🎁'}</span></button>`;
  // During a task the Nazad button leads back here.
  $$('.zadatak', t).forEach((a, i) => a.addEventListener('click', () => { igra.zadatak = ZADACI[D.z[i]][2].slice(2).split('/')[0]; }));
  $('.vodic-maskota', t).addEventListener('click', () => { radost(); reci(poruka); });
  const p = $('.poklon', t);
  p.addEventListener('click', () => {
    if (ostalo) { skoci(p, 'odbij'); zvuk.netacno(); reci('Prvo završi zadatke.'); return; }
    const S = dnevni();
    if (S.poklon) { skoci(p); zvuk.pop(); reci('Dođi sutra po novi poklon.'); return; }
    S.poklon = true;
    spremi('dnevni', S);
    const nova = napredak.zlatne < ZLATNE.length ? ZLATNE[napredak.zlatne++] : null;
    spremi('napredak', napredak);
    skoci(p);
    iskreNa(p, { broj: 18, daljina: 130 });
    slavlje('🎁');
    p.className = 'poklon otvoren';
    p.innerHTML = '<span>🎉</span>';
    kaziUOblacicu(t, 'Dođi sutra po novi poklon.');
    // Once all special stickers are collected, the gift is a star.
    if (nova) setTimeout(() => pokaziNaljepnicu(nova, true), 1300);
    else { nagrada(null); reci('Bravo! Dođi sutra po novi poklon.'); }
  });
  reci(poruka);
}

// Strip on the home screen: three circles and a gift.
function danasTraka() {
  const D = dnevni(), a = $('.danas-traka');
  a.classList.toggle('gotovo', D.poklon);
  a.classList.toggle('spremno', !D.poklon && D.g.every(x => x));
  a.innerHTML = `<b>Danas</b><span class="dt-red">${D.z.map((id, i) => `<i class="${D.g[i] ? 'puna' : ''}">${D.g[i] ? '✓' : ZADACI[id][0]}</i>`).join('')}</span><span class="dt-poklon">${D.poklon ? '🎉' : '🎁'}</span>`;
}

/* ========== Play time ==========
   Counts only while the child really plays: the screen is visible, and the child touches it or Sovica speaks.
   When time runs out, the game in progress may be finished (3 minutes at most), then Sovica goes to sleep. */

const NAJAVA = 120, PRODUZETAK = 180;
const vrijeme = {
  dodir: Date.now(), najavljeno: '',
  // Seconds left for today. Infinity when there is no limit.
  ostalo() { const m = +postavke.vrijeme || 0; return m ? (m + dan().plus) * 60 - dan().s : Infinity; },
  // The parents' section and Laku noć work even after time has run out.
  slobodno: () => /^#\/(roditelji|laku-noc)/.test(location.hash),
  isteklo() { return !this.slobodno() && this.ostalo() <= 0; },
  otkucaj() {
    if (document.hidden || this.slobodno() || $('.kraj-dana')) return;
    if (Date.now() - this.dodir > 90000 && !document.body.classList.contains('govori')) return;
    const d = dan();
    d.s++;
    if (d.s % 5 === 0) spremiDane();
    const o = this.ostalo(), oznaka = datum() + '/' + d.plus;
    if (o <= 0) { if (o <= -PRODUZETAK) this.kraj(); return; }
    if (o <= NAJAVA && this.najavljeno !== oznaka && !document.body.classList.contains('govori')) {
      this.najavljeno = oznaka;
      // With a limit that was just turned on and is almost used up, an announcement makes no sense.
      if (d.s > 60) this.najavi();
    }
  },
  najavi() {
    const n = document.createElement('div');
    n.className = 'najava-kraja';
    n.innerHTML = `${maskota()}<p>Još malo pa je kraj igranja.</p>`;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 5000);
    reci('Još malo pa je kraj igranja.');
  },
  kraj() {
    if ($('.kraj-dana')) return;
    pokreni(() => {}); // stop the game in the background
    tisina();
    spremiDane();
    $$('.nova-naljepnica, .rad-prozor').forEach(x => x.remove());
    const k = document.createElement('div');
    k.className = 'kraj-dana';
    k.innerHTML = `<button class="roditelji-ulaz" aria-label="Za roditelje (drži)">⚙️</button>
      <div class="kd-nebo"><span class="kd-mjesec">🌙</span><div class="kd-sovica">${maskota('spava')}<span class="noc-z">z</span><span class="noc-z z2">z</span><span class="noc-z z3">Z</span></div></div>
      <p>Za danas je dosta igranja. Vidimo se sutra!</p>
      <a class="dugme siroko" href="#/laku-noc" style="--boja:var(--sljiva)">🌙 Laku noć</a>`;
    document.body.appendChild(k);
    dugiPritisak($('.roditelji-ulaz', k), 1500, () => { zvuk.klik(); location.hash = '#/roditelji'; });
    $('.kd-sovica', k).addEventListener('click', () => reci('Za danas je dosta igranja. Vidimo se sutra!'));
    reci('Sovica je umorna i ide spavati. Za danas je dosta igranja. Vidimo se sutra!');
  },
  // Called by ruta() for every new screen. Returns true if the screen is closed.
  provjeri() {
    if (this.isteklo()) { this.kraj(); return true; }
    $$('.kraj-dana').forEach(x => x.remove());
    return false;
  },
};
['pointerdown', 'pointermove'].forEach(g => document.addEventListener(g, () => { vrijeme.dodir = Date.now(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) spremiDane(); else { vrijeme.dodir = Date.now(); if (vrijeme.isteklo()) vrijeme.kraj(); } });
window.addEventListener('pagehide', spremiDane);
setInterval(() => vrijeme.otkucaj(), 1000);

/* ========== For parents: overview ========== */

function pregledHtml() {
  const G = pregledZnanja();
  const cip = (x, znak) => {
    const [sa] = Object.entries(x.m).sort((a, b) => b[1] - a[1])[0] || [];
    return `<span class="cip ${znak ? 'vjezba' : ''}">${html(x.ime)}${znak && sa ? ` <small>miješa sa: ${html(sa)}</small>` : ''}</span>`;
  };
  if (!G.length) return '<p class="tiho">Još nema podataka. Pojave se kad dijete odigra par igara sa slovima, riječima ili brojevima.</p>';
  return G.map(g => `<div class="znanje-grupa"><h4>${html(g.ime)}</h4>
    ${g.vjezbati.length ? `<p class="zn-red"><b>✎ Treba vježbati</b>${g.vjezbati.slice(0, 8).map(x => cip(x, true)).join('')}</p>` : ''}
    ${g.dobro.length ? `<p class="zn-red"><b>✓ Ide dobro</b>${g.dobro.slice(0, 12).map(x => cip(x)).join('')}${g.dobro.length > 12 ? `<span class="tiho">i još ${g.dobro.length - 12}</span>` : ''}</p>` : ''}
    ${!g.vjezbati.length && !g.dobro.length ? '<p class="tiho">Tek je počelo, još nema dovoljno odgovora.</p>' : ''}</div>`).join('')
    + '<p class="tiho">Ono što treba vježbati samo češće dolazi u igrama, ne moraš ništa podešavati.</p>';
}
// Week: minutes of play per day, one column per day with the number on top.
function sedmicaHtml() {
  const dana = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const x = dana.map(d => { const z = dani[datum(d)] || {}; return { ime: ['ned', 'pon', 'uto', 'sri', 'čet', 'pet', 'sub'][d.getDay()], m: Math.round((+z.s || 0) / 60), v: +z.v || 0 }; });
  const maks = Math.max(10, ...x.map(d => d.m)), ukupno = x.reduce((a, d) => a + d.m, 0), v = x.reduce((a, d) => a + d.v, 0);
  return `<p>Zadnjih 7 dana: <b>${ukupno} min</b> igre, završenih igara: <b>${v}</b>.</p>
    <div class="sedmica" role="img" aria-label="Minute igre po danu: ${x.map(d => `${d.ime} ${d.m}`).join(', ')}">${x.map((d, i) => `<div class="sd-dan ${i === 6 ? 'danas' : ''}"><span class="sd-prostor"><span class="sd-broj">${d.m}</span><i style="height:${(d.m / maks * 100).toFixed(1)}%"></i></span><span class="sd-ime">${i === 6 ? 'danas' : d.ime}</span></div>`).join('')}</div>
    <p class="tiho">Brojevi su minute igre.</p>`;
}
