'use strict';
// Path with levels: a map with a trail, 1 to 3 stars per level, unlocking the next one.

// id is the permanent level name and progress is saved under it: do not change it or repeat it within a section.
// The order may change and a new level may be added anywhere.
const N = (id, e, t, igraj) => ({ id, e, t, igraj });

const PUT = {
  mozgalice: {
    ime: 'Mozgalice', tema: 'suma', sve: '#/igre',
    dekor: ['🌳', '🌲', '🍄', '🌼', '🪨', '🌷', '🦔', '🌳', '🐿️', '🌲', '🍀', '🐌'],
    nivoi: [
      N('nahrani-1', '🥕', 1, nahrani), N('korpe-1', '🧺', 1, korpe), N('parovi-1', '🃏', 1, parovi), N('slagalica-1', '🧩', 1, slagalica),
      N('sjene-1', '👤', 1, sjene), N('obuci-1', '🧣', 1, obuci), N('spoji-hrana', '🐰', 1, () => spoji('hrana')), N('prati-1', '✏️', 1, prati),
      N('brojanje-1', '🔢', 1, brojanje), N('pronadji-sve-2', '🔍', 2, pronadjiSve), N('korpe-2', '🧺', 2, korpe), N('niz-2', '🔁', 2, niz),
      N('parovi-2', '🃏', 2, parovi), N('slagalica-2', '🧩', 2, slagalica), N('ne-pripada-2', '🤔', 2, nePripada), N('spoji-zajedno', '🧦', 2, () => spoji('zajedno')),
      N('obuci-2', '🧣', 2, obuci), N('brojanje-2', '🔢', 2, brojanje), N('prati-3', '✏️', 3, prati), N('korpe-3', '🧺', 3, korpe),
      N('parovi-3', '🃏', 3, parovi), N('slagalica-3', '🧩', 3, slagalica), N('niz-3', '🔁', 3, niz), N('obuci-3', '🧣', 3, obuci),
      N('soba-2', '🧹', 2, soba), N('sjene-3', '👤', 3, sjene), N('pronadji-sve-3', '🔍', 3, pronadjiSve), N('soba-3', '🧹', 3, soba),
      // v13: new listening games
      N('zvukovi-1', '🐄', 1, zvukovi), N('zabice-1', '🐸', 1, zabice), N('zvukovi-2', '🐄', 2, zvukovi), N('zabice-2', '🐸', 2, zabice), N('zvukovi-3', '🐄', 3, zvukovi), N('zabice-3', '🐸', 3, zabice),
      N('koliko-1', '👂', 1, kolikoPuta), N('sviranje-1', '🎹', 1, sviranjeNivo), N('koliko-2', '👂', 2, kolikoPuta), N('sviranje-2', '🎹', 2, sviranjeNivo), N('koliko-3', '👂', 3, kolikoPuta), N('sviranje-3', '🎹', 3, sviranjeNivo),
      N('lavirint-1', '🌀', 1, lavirint), N('tacke-1', '✍️', 1, tackeDoTacke), N('lavirint-2', '🌀', 2, lavirint), N('tacke-2', '✍️', 2, tackeDoTacke), N('lavirint-3', '🌀', 3, lavirint), N('tacke-3', '✍️', 3, tackeDoTacke),
      N('redoslijed-1', '🌅', 1, redoslijedIgra), N('razlike-1', '🔎', 1, razlike), N('redoslijed-2', '🌅', 2, redoslijedIgra), N('razlike-2', '🔎', 2, razlike), N('redoslijed-3', '🌅', 3, redoslijedIgra), N('razlike-3', '🔎', 3, razlike),
      N('oblici-1', '🔺', 1, obliciIgra), N('oblici-2', '🔺', 2, obliciIgra), N('oblici-3', '🔺', 3, obliciIgra),
      N('baloni-1', '🎈', 1, baloni), N('baloni-2', '🎈', 2, baloni), N('baloni-3', '🎈', 3, baloni), // v36
    ],
  },
  rijeci: {
    ime: 'Riječi', tema: 'vrt', sve: '#/rijeci-sve',
    dekor: ['🌻', '🌷', '🦋', '🐝', '🌼', '🍓', '🐞', '🌻', '🥕', '🌱'],
    nivoi: [
      ...KATEGORIJE.map(k => ({ e: k.e, t: 1, kat: k.id })),
      ...KATEGORIJE.map(k => ({ e: k.e, t: 3, kat: k.id })),
    ].map((x, i) => N(`${x.kat}-${x.t}`, x.e, x.t, korak => (korak === 'igraj' ? pronadji(x.kat) : upoznaj(x.kat, `#/nivo/rijeci/${i + 1}/igraj`)))).concat([
      N('gdje-1', '📦', 1, gdjeJe), N('gdje-2', '📦', 2, gdjeJe), N('gdje-3', '📦', 3, gdjeJe),
      N('suprotnosti-1', '⚖️', 1, suprotnosti), N('suprotnosti-2', '⚖️', 2, suprotnosti), N('suprotnosti-3', '⚖️', 3, suprotnosti),
    ]),
  },
  glasovi: {
    ime: 'Glasovi', tema: 'more', sve: '#/glasovi-sve',
    dekor: ['🐚', '🐠', '⛵', '🌴', '🦀', '🐬', '🐚', '🪸', '🐙', '⛱️'],
    nivoi: [
      ...['S', 'Z'].map(g => N(`glas-${g}`, `<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('slogovi-1', '👏', 1, slogoviIgra),
      ...['C', 'Š'].map(g => N(`glas-${g}`, `<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('prvi-glas-1', '🔤', 1, prviGlasKviz),
      ...['Ž', 'Č'].map(g => N(`glas-${g}`, `<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('slogovi-2', '👏', 2, slogoviIgra),
      ...['K', 'L'].map(g => N(`glas-${g}`, `<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('prvi-glas-2', '🔤', 2, prviGlasKviz),
      N('glas-R', '<b class="nivo-slovo">R</b>', 1, () => glasVjezba('R')),
      N('slogovi-3', '👏', 3, slogoviIgra),
      ...['Lj', 'Nj', 'Dž'].map(g => N(`glas-${g}`, `<b class="nivo-slovo dva">${g}</b>`, 1, () => glasVjezba(g))),
      N('prvi-glas-3', '🔤', 3, prviGlasKviz),
      N('oponasaj-1', '🐮', 1, oponasaj), N('oponasaj-2', '🐮', 2, oponasaj), N('oponasaj-3', '🐮', 3, oponasaj),
      N('pisanje-1', '✏️', 1, pisanje), N('pisanje-2', '✏️', 2, pisanje), N('pisanje-3', '✏️', 3, pisanje),
    ],
  },
  slova: {
    ime: 'Slova i brojevi', tema: 'papir', sve: '#/slova-sve',
    dekor: ['✏️', '🔢', '📏', '🖍️', '🔤', '📐', '✂️', '📒', '🖊️', '🧮'],
    nivoi: [1, 2, 3].flatMap(t => [N(`pisanje-${t}`, '✏️', t, pisanje), N(`brojanje-${t}`, '🔢', t, brojanje), N(`tacke-${t}`, '✍️', t, tackeDoTacke), N(`oblici-${t}`, '🔺', t, obliciIgra)])
      .concat([1, 2, 3].map(t => N(`pisanje-mala-${t}`, '🔡', t, pisanjeMala))) // v32
      .flatMap((n, i) => (i ? [n] : [n, N('moje-ime', '📛', 1, pisiIme)])), // v40
  },
  muzika: {
    ime: 'Muzika', tema: 'muzika', sve: '#/muzika-sve',
    dekor: ['🎵', '🎶', '🥁', '🎺', '🎻', '🪇', '🎸', '🪗', '🎤', '🔔'],
    nivoi: [1, 2, 3].flatMap(t => [N(`sviranje-${t}`, '🎹', t, sviranjeNivo), N(`zvukovi-${t}`, '🐄', t, zvukovi), N(`zabice-${t}`, '🐸', t, zabice), N(`koliko-${t}`, '👂', t, kolikoPuta)]),
  },
  price: {
    ime: 'Priče', tema: 'nebo', sve: '#/price-sve',
    dekor: ['☁️', '⭐', '🌙', '🎈', '☁️', '🪁', '🌈', '⭐', '🦉', '✨'],
    nivoi: PRICE.map((p, i) => N(p.id, p.e, 1, korak => (korak === 'p' ? pricaPitanja(p.id) : prica(p.id, `#/nivo/price/${i + 1}/p`)))),
  },
};

/* ---------- Saved progress: { section: { levelId: 1 to 3 stars } } ---------- */

// Until v33 progress was saved by level number. This is the order from v33, used only for migration, DO NOT CHANGE.
const REDOSLIJED_V33 = {
  mozgalice: 'nahrani-1 korpe-1 parovi-1 slagalica-1 sjene-1 obuci-1 spoji-hrana prati-1 brojanje-1 pronadji-sve-2 korpe-2 niz-2 parovi-2 slagalica-2 ne-pripada-2 spoji-zajedno obuci-2 brojanje-2 prati-3 korpe-3 parovi-3 slagalica-3 niz-3 obuci-3 soba-2 sjene-3 pronadji-sve-3 soba-3 zvukovi-1 zabice-1 zvukovi-2 zabice-2 zvukovi-3 zabice-3 koliko-1 sviranje-1 koliko-2 sviranje-2 koliko-3 sviranje-3 lavirint-1 tacke-1 lavirint-2 tacke-2 lavirint-3 tacke-3 redoslijed-1 razlike-1 redoslijed-2 razlike-2 redoslijed-3 razlike-3 oblici-1 oblici-2 oblici-3',
  rijeci: 'voce-1 zivotinje-1 hrana-1 kupatilo-1 igracke-1 odjeca-1 vozila-1 tijelo-1 voce-3 zivotinje-3 hrana-3 kupatilo-3 igracke-3 odjeca-3 vozila-3 tijelo-3 gdje-1 gdje-2 gdje-3 suprotnosti-1 suprotnosti-2 suprotnosti-3',
  glasovi: 'glas-S glas-Z slogovi-1 glas-C glas-Š prvi-glas-1 glas-Ž glas-Č slogovi-2 glas-K glas-L prvi-glas-2 glas-R slogovi-3 glas-Lj glas-Nj glas-Dž prvi-glas-3 oponasaj-1 oponasaj-2 oponasaj-3 pisanje-1 pisanje-2 pisanje-3',
  slova: 'pisanje-1 brojanje-1 tacke-1 oblici-1 pisanje-2 brojanje-2 tacke-2 oblici-2 pisanje-3 brojanje-3 tacke-3 oblici-3 pisanje-mala-1 pisanje-mala-2 pisanje-mala-3',
  muzika: 'sviranje-1 zvukovi-1 zabice-1 koliko-1 sviranje-2 zvukovi-2 zabice-2 koliko-2 sviranje-3 zvukovi-3 zabice-3 koliko-3',
  price: 'maca pas kokoska zaba zeko ribica medo pingvin krava pcelica lav patka snjegovic',
};
function preseliNapredak() {
  let promjena = false;
  Object.entries(REDOSLIJED_V33).forEach(([dio, spisak]) => {
    const p = napredak.put[dio], ids = spisak.split(' ');
    if (!p || typeof p !== 'object') return;
    Object.keys(p).forEach(k => {
      const id = /^\d+$/.test(k) && ids[k - 1];
      if (!id) return;
      p[id] = Math.max(+p[id] || 0, +p[k] || 0);
      delete p[k];
      promjena = true;
    });
  });
  if (promjena) spremi('napredak', napredak);
}
preseliNapredak();

// Stars of a level (numbers start at 1), and of a whole section in map order.
const zvjezdiceNivoa = dio => PUT[dio].nivoi.map(n => Math.min(3, Math.max(0, +(napredak.put[dio] || {})[n.id] || 0)));
const zvjezdiceNa = (dio, broj) => zvjezdiceNivoa(dio)[broj - 1] || 0;
// A finished level stays open even when a new one is added before it.
const otkljucan = (dio, broj) => broj === 1 || zvjezdiceNa(dio, broj) > 0 || zvjezdiceNa(dio, broj - 1) > 0;
let tekOtkljucan = null; // { dio, broj } so the map can show the unlocking

// Called from zavrsi(): stars by mistakes, save the best result, unlock the next level.
function nivoGotov(n, greske) {
  const zvj = greske === 0 ? 3 : greske <= 2 ? 2 : 1;
  const p = napredak.put[n.dio] = napredak.put[n.dio] || {};
  const prije = zvjezdiceNa(n.dio, n.broj);
  if (!prije && PUT[n.dio].nivoi[n.broj] && !zvjezdiceNa(n.dio, n.broj + 1)) tekOtkljucan = { dio: n.dio, broj: n.broj + 1 };
  if (zvj > prije) p[PUT[n.dio].nivoi[n.broj - 1].id] = zvj;
  spremi('napredak', napredak);
  const ima = n.broj < PUT[n.dio].nivoi.length;
  return { zvj, nove: Math.max(0, zvj - prije), dalje: ima ? `#/nivo/${n.dio}/${n.broj + 1}` : null, mapa: '#/put/' + n.dio };
}

function pokreniNivo(dio, broj, korak) {
  const P = PUT[dio];
  broj = +broj;
  if (!P || !P.nivoi[broj - 1] || !otkljucan(dio, broj)) return put(dio || 'mozgalice');
  const n = P.nivoi[broj - 1];
  igra.nivo = { dio, broj, tezina: n.t };
  n.igraj(korak);
}

// Smooth line through the points (Catmull-Rom to Bezier).
function glatkiPut(p) {
  if (!p.length) return '';
  let d = `M${p[0].x.toFixed(2)} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += ` C${(b.x + (c.x - a.x) / 6).toFixed(2)} ${(b.y + (c.y - a.y) / 6).toFixed(1)} ${(c.x - (e.x - b.x) / 6).toFixed(2)} ${(c.y - (e.y - b.y) / 6).toFixed(1)} ${c.x.toFixed(2)} ${c.y}`;
  }
  return d;
}

function put(dio) {
  const P = PUT[dio];
  if (!P) return pocetna();
  igra.nivo = null;
  const zv = zvjezdiceNivoa(dio);
  const n = P.nivoi.length;
  const skupljeno = zv.reduce((a, b) => a + b, 0);
  const t = ekran({
    nazad: '#/', naslov: P.ime, klasa: 'put-ekran tema-' + P.tema,
    desno: `<a class="dugme okruglo sve-igre" href="${P.sve}" aria-label="Sve igre">☰</a>`,
  });
  const KORAK = 116, VRH = 120, DNO = 110;
  const H = VRH + (n - 1) * KORAK + DNO;
  const tacke = P.nivoi.map((_, i) => ({ x: 50 + Math.sin(i * 0.95 + 0.4) * 27, y: H - DNO - i * KORAK }));
  let trenutni = P.nivoi.findIndex((_, i) => !zv[i]);
  if (trenutni < 0) trenutni = n - 1;
  const stanje = i => (zv[i] ? 'gotov' : otkljucan(dio, i + 1) ? 'otvoren' : 'zakljucan');
  const zvjezdiceHtml = k => `<span class="nivo-zvj">${[0, 1, 2].map(j => `<i class="${j < k ? 'puna' : ''}">${ZVIJEZDA}</i>`).join('')}</span>`;
  const dekor = [];
  for (let i = 0; i < n; i++) {
    const strana = Math.sin(i * 0.95 + 0.4) > 0 ? -1 : 1;
    dekor.push(`<span class="mapa-dekor" style="left:${50 + strana * (33 + (i * 7) % 9)}%;top:${tacke[i].y - 20 - (i * 13) % 30}px;font-size:${30 + (i * 11) % 16}px">${P.dekor[i % P.dekor.length]}</span>`);
  }
  t.innerHTML = `<div class="mapa" style="height:${H}px">
      <svg class="staza" viewBox="0 0 100 ${H}" preserveAspectRatio="none">
        <path class="staza-rub" d="${glatkiPut(tacke)}"/>
        <path class="staza-put" d="${glatkiPut(tacke)}"/>
        <path class="staza-predjeno" d="${glatkiPut(tacke.slice(0, trenutni + 1))}"/>
        <path class="staza-crtice" d="${glatkiPut(tacke)}"/>
      </svg>
      ${dekor.join('')}
      <span class="mapa-cilj" style="left:${tacke[n - 1].x}%;top:${tacke[n - 1].y - 92}px">🏆</span>
      ${P.nivoi.map((x, i) => {
        const s = stanje(i);
        const sadrzaj = `<span class="nivo-krug">${s === 'zakljucan' ? '🔒' : x.e}</span><span class="nivo-broj">${i + 1}</span>${s === 'zakljucan' ? '' : zvjezdiceHtml(zv[i])}`;
        const stil = `left:${tacke[i].x}%;top:${tacke[i].y}px`;
        return s === 'zakljucan'
          ? `<button class="nivo zakljucan" data-n="${i + 1}" style="${stil}" aria-label="Nivo ${i + 1}, zaključan">${sadrzaj}</button>`
          : `<a class="nivo ${s} ${i === trenutni ? 'trenutni' : ''}" data-n="${i + 1}" href="#/nivo/${dio}/${i + 1}" style="${stil}" aria-label="Nivo ${i + 1}">${sadrzaj}</a>`;
      }).join('')}
      <div class="mapa-sovica" style="left:${tacke[trenutni].x}%;top:${tacke[trenutni].y}px">${maskota()}</div>
    </div>
    <div class="mapa-brojac">${ZVIJEZDA}<b>${skupljeno}</b><span>/ ${n * 3}</span></div>`;

  // Scroll so that the current level is centered.
  const pomjeri = () => { t.scrollTop = Math.max(0, tacke[trenutni].y - t.clientHeight * 0.55); };
  pomjeri();
  setTimeout(pomjeri, 60);

  $$('.nivo.zakljucan', t).forEach(b => b.addEventListener('click', () => {
    skoci(b, 'odbij'); zvuk.netacno(); hmm();
    reci('Ovaj nivo je još zaključan. Prvo završi prethodni.');
  }));
  const sovica = $('.mapa-sovica', t);
  sovica.addEventListener('click', () => { radost(); reci('Hajde na sljedeći nivo!'); });

  if (tekOtkljucan && tekOtkljucan.dio === dio) {
    const novi = $(`.nivo[data-n="${tekOtkljucan.broj}"]`, t);
    tekOtkljucan = null;
    if (novi) {
      novi.classList.add('otkljucan');
      setTimeout(() => { if (novi.isConnected) { iskreNa(novi, { broj: 14, daljina: 80 }); zvuk.naljepnica(); radost(); } }, 450);
      reci('Otključan je novi nivo!');
      return;
    }
  }
  const prvi = !skupljeno;
  reci(prvi ? `Ovo je put. Kreni od prvog kamenčića!` : zv.every(x => x) ? 'Bravo! Cijeli put je gotov!' : 'Hajde na sljedeći nivo!');
}
