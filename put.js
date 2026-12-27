'use strict';
// Put sa nivoima: mapa sa stazicom, 1 do 3 zvjezdice po nivou, otključavanje sljedećeg.

const N = (e, t, igraj) => ({ e, t, igraj });

const PUT = {
  mozgalice: {
    ime: 'Mozgalice', tema: 'suma', sve: '#/igre',
    dekor: ['🌳', '🌲', '🍄', '🌼', '🪨', '🌷', '🦔', '🌳', '🐿️', '🌲', '🍀', '🐌'],
    nivoi: [
      N('🥕', 1, nahrani), N('🧺', 1, korpe), N('🃏', 1, parovi), N('🧩', 1, slagalica),
      N('👤', 1, sjene), N('🧣', 1, obuci), N('🐰', 1, () => spoji('hrana')), N('✏️', 1, prati),
      N('🔢', 1, brojanje), N('🔍', 2, pronadjiSve), N('🧺', 2, korpe), N('🔁', 2, niz),
      N('🃏', 2, parovi), N('🧩', 2, slagalica), N('🤔', 2, nePripada), N('🧦', 2, () => spoji('zajedno')),
      N('🧣', 2, obuci), N('🔢', 2, brojanje), N('✏️', 3, prati), N('🧺', 3, korpe),
      N('🃏', 3, parovi), N('🧩', 3, slagalica), N('🔁', 3, niz), N('🧣', 3, obuci),
      N('🧹', 2, soba), N('👤', 3, sjene), N('🔍', 3, pronadjiSve), N('🧹', 3, soba),
      // v13: nove igre slušanja (samo na kraj, napredak je spremljen po broju nivoa)
      N('🐄', 1, zvukovi), N('🐸', 1, zabice), N('🐄', 2, zvukovi), N('🐸', 2, zabice), N('🐄', 3, zvukovi), N('🐸', 3, zabice),
      N('👂', 1, kolikoPuta), N('🎹', 1, sviranjeNivo), N('👂', 2, kolikoPuta), N('🎹', 2, sviranjeNivo), N('👂', 3, kolikoPuta), N('🎹', 3, sviranjeNivo),
      N('🌀', 1, lavirint), N('✍️', 1, tackeDoTacke), N('🌀', 2, lavirint), N('✍️', 2, tackeDoTacke), N('🌀', 3, lavirint), N('✍️', 3, tackeDoTacke),
      N('🌅', 1, redoslijedIgra), N('🔎', 1, razlike), N('🌅', 2, redoslijedIgra), N('🔎', 2, razlike), N('🌅', 3, redoslijedIgra), N('🔎', 3, razlike),
      N('🔺', 1, obliciIgra), N('🔺', 2, obliciIgra), N('🔺', 3, obliciIgra),
    ],
  },
  rijeci: {
    ime: 'Riječi', tema: 'vrt', sve: '#/rijeci-sve',
    dekor: ['🌻', '🌷', '🦋', '🐝', '🌼', '🍓', '🐞', '🌻', '🥕', '🌱'],
    nivoi: [
      ...KATEGORIJE.map(k => ({ e: k.e, t: 1, kat: k.id })),
      ...KATEGORIJE.map(k => ({ e: k.e, t: 3, kat: k.id })),
    ].map((x, i) => N(x.e, x.t, korak => (korak === 'igraj' ? pronadji(x.kat) : upoznaj(x.kat, `#/nivo/rijeci/${i + 1}/igraj`)))).concat([
      N('📦', 1, gdjeJe), N('📦', 2, gdjeJe), N('📦', 3, gdjeJe),
      N('⚖️', 1, suprotnosti), N('⚖️', 2, suprotnosti), N('⚖️', 3, suprotnosti),
    ]),
  },
  glasovi: {
    ime: 'Glasovi', tema: 'more', sve: '#/glasovi-sve',
    dekor: ['🐚', '🐠', '⛵', '🌴', '🦀', '🐬', '🐚', '🪸', '🐙', '⛱️'],
    nivoi: [
      ...['S', 'Z'].map(g => N(`<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('👏', 1, slogoviIgra),
      ...['C', 'Š'].map(g => N(`<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('🔤', 1, prviGlasKviz),
      ...['Ž', 'Č'].map(g => N(`<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('👏', 2, slogoviIgra),
      ...['K', 'L'].map(g => N(`<b class="nivo-slovo">${g}</b>`, 1, () => glasVjezba(g))),
      N('🔤', 2, prviGlasKviz),
      N('<b class="nivo-slovo">R</b>', 1, () => glasVjezba('R')),
      N('👏', 3, slogoviIgra),
      ...['Lj', 'Nj', 'Dž'].map(g => N(`<b class="nivo-slovo dva">${g}</b>`, 1, () => glasVjezba(g))),
      N('🔤', 3, prviGlasKviz),
      N('🐮', 1, oponasaj), N('🐮', 2, oponasaj), N('🐮', 3, oponasaj),
      N('✏️', 1, pisanje), N('✏️', 2, pisanje), N('✏️', 3, pisanje),
    ],
  },
  slova: {
    ime: 'Slova i brojevi', tema: 'papir', sve: '#/slova-sve',
    dekor: ['✏️', '🔢', '📏', '🖍️', '🔤', '📐', '✂️', '📒', '🖊️', '🧮'],
    nivoi: [1, 2, 3].flatMap(t => [N('✏️', t, pisanje), N('🔢', t, brojanje), N('✍️', t, tackeDoTacke), N('🔺', t, obliciIgra)])
      .concat([1, 2, 3].map(t => N('🔡', t, pisanjeMala))), // v32, samo na kraj
  },
  muzika: {
    ime: 'Muzika', tema: 'muzika', sve: '#/muzika-sve',
    dekor: ['🎵', '🎶', '🥁', '🎺', '🎻', '🪇', '🎸', '🪗', '🎤', '🔔'],
    nivoi: [1, 2, 3].flatMap(t => [N('🎹', t, sviranjeNivo), N('🐄', t, zvukovi), N('🐸', t, zabice), N('👂', t, kolikoPuta)]),
  },
  price: {
    ime: 'Priče', tema: 'nebo', sve: '#/price-sve',
    dekor: ['☁️', '⭐', '🌙', '🎈', '☁️', '🪁', '🌈', '⭐', '🦉', '✨'],
    nivoi: PRICE.map((p, i) => N(p.e, 1, korak => (korak === 'p' ? pricaPitanja(p.id) : prica(p.id, `#/nivo/price/${i + 1}/p`)))),
  },
};

const zvjezdiceDijela = dio => ((napredak.put || {})[dio] || {});
const otkljucan = (dio, broj) => broj === 1 || (zvjezdiceDijela(dio)[broj - 1] || 0) > 0;
let tekOtkljucan = null; // { dio, broj } da mapa pokaže otključavanje

// Poziva se iz zavrsi(): zvjezdice po greškama, spremi najbolje, otključaj sljedeći.
function nivoGotov(n, greske) {
  const zvj = greske === 0 ? 3 : greske <= 2 ? 2 : 1;
  napredak.put = napredak.put || {};
  const p = napredak.put[n.dio] = napredak.put[n.dio] || {};
  const prije = p[n.broj] || 0;
  if (!prije && PUT[n.dio].nivoi[n.broj]) tekOtkljucan = { dio: n.dio, broj: n.broj + 1 };
  if (zvj > prije) p[n.broj] = zvj;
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

// Glatka linija kroz tačke (Catmull-Rom u Bezier).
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
  const zv = zvjezdiceDijela(dio);
  const n = P.nivoi.length;
  const skupljeno = Object.values(zv).reduce((a, b) => a + b, 0);
  const t = ekran({
    nazad: '#/', naslov: P.ime, klasa: 'put-ekran tema-' + P.tema,
    desno: `<a class="dugme okruglo sve-igre" href="${P.sve}" aria-label="Sve igre">☰</a>`,
  });
  const KORAK = 116, VRH = 120, DNO = 110;
  const H = VRH + (n - 1) * KORAK + DNO;
  const tacke = P.nivoi.map((_, i) => ({ x: 50 + Math.sin(i * 0.95 + 0.4) * 27, y: H - DNO - i * KORAK }));
  let trenutni = P.nivoi.findIndex((_, i) => !zv[i + 1]);
  if (trenutni < 0) trenutni = n - 1;
  const stanje = i => (zv[i + 1] ? 'gotov' : otkljucan(dio, i + 1) ? 'otvoren' : 'zakljucan');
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
        const sadrzaj = `<span class="nivo-krug">${s === 'zakljucan' ? '🔒' : x.e}</span><span class="nivo-broj">${i + 1}</span>${s === 'zakljucan' ? '' : zvjezdiceHtml(zv[i + 1] || 0)}`;
        const stil = `left:${tacke[i].x}%;top:${tacke[i].y}px`;
        return s === 'zakljucan'
          ? `<button class="nivo zakljucan" data-n="${i + 1}" style="${stil}" aria-label="Nivo ${i + 1}, zaključan">${sadrzaj}</button>`
          : `<a class="nivo ${s} ${i === trenutni ? 'trenutni' : ''}" data-n="${i + 1}" href="#/nivo/${dio}/${i + 1}" style="${stil}" aria-label="Nivo ${i + 1}">${sadrzaj}</a>`;
      }).join('')}
      <div class="mapa-sovica" style="left:${tacke[trenutni].x}%;top:${tacke[trenutni].y}px">${maskota()}</div>
    </div>
    <div class="mapa-brojac">${ZVIJEZDA}<b>${skupljeno}</b><span>/ ${n * 3}</span></div>`;

  // Pomjeri pogled da trenutni nivo bude na sredini.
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
  const prvi = !Object.keys(zv).length;
  reci(prvi ? `Ovo je put. Kreni od prvog kamenčića!` : trenutni === n - 1 && zv[n] ? 'Bravo! Cijeli put je gotov!' : 'Hajde na sljedeći nivo!');
}
