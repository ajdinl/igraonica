'use strict';
// Navigation, home screen, album and the parents' section.

/* ---------- Sticker album ---------- */

function album() {
  const t = ekran({ nazad: '#/', naslov: 'Album', klasa: 'album-ekran' });
  const ziv = sesijaZiva();
  const imam = brojNaljepnica();
  const doSljedece = ZVJEZDICA_PO_NALJEPNICI - (napredak.zvjezdice % ZVJEZDICA_PO_NALJEPNICI);
  const poruka = imam ? `Imaš ${imam} ${imam % 10 === 1 && imam % 100 !== 11 ? 'naljepnicu' : (imam % 10 >= 2 && imam % 10 <= 4 && (imam % 100 < 12 || imam % 100 > 14)) ? 'naljepnice' : 'naljepnica'}!` : 'Skupljaj zvjezdice za naljepnice!';
  t.innerHTML = `${vodic(poruka)}
    ${imam < NALJEPNICE.length ? `<div class="do-sljedece" aria-label="Do sljedeće naljepnice">
      ${Array.from({ length: ZVJEZDICA_PO_NALJEPNICI }, (_, k) => `<span class="ds-zv ${k < ZVJEZDICA_PO_NALJEPNICI - doSljedece ? 'puna' : ''}">${ZVIJEZDA}</span>`).join('')}
      <span class="ds-strelica">›</span><span class="ds-poklon">🎁</span></div>` : ''}
    ${imam ? '<a class="dugme u-svijet" href="#/svijet" style="--boja:var(--trava)"><span>🌍</span>Pusti ih u Moj svijet</a>' : ''}
    <div class="album">${NALJEPNICE.map((n, i) => i < imam
      ? `<button class="naljepnica" style="--ugao:${((i * 37) % 11) - 5}deg" data-i="${i}">${n}</button>`
      : `<span class="naljepnica zakljucana"><span>${n}</span></span>`).join('')}</div>
    <h3 class="album-podnaslov">🎁 Posebne naljepnice za dnevne zadatke</h3>
    <div class="album zlatni">${ZLATNE.map((n, i) => i < napredak.zlatne
      ? `<button class="naljepnica" style="--ugao:${((i * 37) % 11) - 5}deg" data-z="${i}">${n}</button>`
      : `<span class="naljepnica zakljucana"><span>${n}</span></span>`).join('')}</div>`;
  $$('button.naljepnica', t).forEach(b => b.addEventListener('click', () => {
    skoci(b); zvuk.pop(); iskreNa(b, { broj: 6, daljina: 50, znakovi: ['✨'] });
    javiSe(b.dataset.z ? ZLATNE[b.dataset.z] : NALJEPNICE[b.dataset.i], ziv);
  }));
  // The number of stickers is not recorded, so Sovica says a shorter sentence.
  const izgovori = imam ? 'Ovo su tvoje naljepnice!' : poruka;
  $('.vodic-maskota', t).addEventListener('click', () => { radost(); reci(izgovori); });
  reci(izgovori);
}

/* ---------- For parents ---------- */

const NAZIVI = {
  pronadji: 'Riječi: pronađi', 'prvi-glas': 'Prvi glas', slogovi: 'Slogovi', parovi: 'Parovi', sjene: 'Sjene',
  spoji: 'Spoji', 'pronadji-sve': 'Pronađi sve', 'ne-pripada': 'Šta ne pripada', niz: 'Dovrši niz',
  brojanje: 'Brojanje', prati: 'Prati liniju', bojanka: 'Bojanka završena',
  nahrani: 'Nahrani', korpe: 'Razvrstaj u korpe', slagalica: 'Slagalica', obuci: 'Obuci Sovicu', soba: 'Spremi sobu',
  zvukovi: 'Ko se krije (zvukovi)', zabice: 'Žabice pjevaju',
  oponasaj: 'Oponašaj zvukove', koliko: 'Koliko puta (brojanje zvukova)', sviranje: 'Naučena pjesmica',
  lavirint: 'Lavirint', tacke: 'Tačka do tačke', gdje: 'Gdje je (prijedlozi)',
  suprotnosti: 'Suprotnosti', redoslijed: 'Šta ide prvo (redoslijed)', razlike: 'Pronađi razlike',
  pisanje: 'Pišemo slova', 'pisanje-mala': 'Mala slova', oblici: 'Oblici i boje', baloni: 'Baloni', 'moje-ime': 'Moje ime',
};
function nazivVjezbe(k) {
  if (NAZIVI[k]) return NAZIVI[k];
  const [tip, x] = k.split(':');
  if (tip === 'prica') return 'Priča: ' + ((PRICE.find(p => p.id === x) || {}).ime || x);
  if (tip === 'glas') return 'Glas ' + x + ' (cijela vježba)';
  if (tip === 'glas-rijec') return 'Glas ' + x + ' (riječi)';
  return k;
}

const imePoruka = () => {
  if (!postavke.ime || !snimljeniGlas()) return '';
  return imeDjeteta() ? `Sovica zna ovo ime i reći će: Bravo, ${imeDjeteta()}!` : 'Sovica još ne zna ovo ime, pa će pozdravljati bez imena.';
};
function roditelji() {
  const t = ekran({ nazad: '#/', naslov: 'Za roditelje', klasa: 'roditelji-ekran' });
  const stavke = Object.entries(napredak.vjezbe).sort((a, b) => nazivVjezbe(a[0]).localeCompare(nazivVjezbe(b[0]), 'bs'));
  const d = dan(), ogranicenje = +postavke.vrijeme || 0;
  t.innerHTML = `
    <section class="kartica">
      <h3>Vrijeme za igru</h3>
      <p>Danas: <b>${Math.floor(d.s / 60)} min</b>${ogranicenje ? ` od ${ogranicenje + d.plus} min` : ''}.</p>
      <div class="izbor" role="group" aria-label="Vrijeme za igru na dan">
        ${[[0, 'Bez kraja'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min']].map(([v, n]) => `<button class="izbor-dugme ${ogranicenje === v ? 'izabrano' : ''}" data-vr="${v}">${n}</button>`).join('')}
      </div>
      <p class="tiho">Kad dnevno vrijeme istekne, dijete završi igru koju je počelo, a Sovica kaže da je umorna i ide spavati. Laku noć radi i poslije toga.</p>
      ${ogranicenje ? '<button class="tekst-dugme" id="dodaj-vrijeme">Dodaj 10 minuta za danas</button>' : ''}
    </section>
    <section class="kartica">
      <h3>Zadnja sedmica</h3>
      ${sedmicaHtml()}
    </section>
    <section class="kartica">
      <h3>Šta ide dobro, a šta vježbati</h3>
      ${pregledHtml()}
    </section>
    <section class="kartica">
      <h3>Napredak</h3>
      <p>⭐ ${napredak.zvjezdice} zvjezdica, ${brojNaljepnica()} od ${NALJEPNICE.length} naljepnica, ${napredak.zlatne} od ${ZLATNE.length} posebnih.</p>
      <p>${Object.entries(PUT).map(([d, P]) => { const z = zvjezdiceNivoa(d); return `${P.ime}: ${z.filter(x => x).length} od ${P.nivoi.length} nivoa, ${z.reduce((a, b) => a + b, 0)} zvjezdica`; }).join('<br>')}</p>
      ${stavke.length ? `<details><summary>Koliko puta je urađena svaka vježba</summary><table class="statistika">${stavke.map(([k, v]) => `<tr><td>${html(nazivVjezbe(k))}</td><td>${html(v)}×</td></tr>`).join('')}</table></details>`
        : '<p class="tiho">Još nema urađenih vježbi.</p>'}
    </section>
    <section class="kartica">
      <h3>Ime djeteta</h3>
      <p class="tiho">Sovica će pozdraviti dijete imenom i ponekad ga reći uz pohvalu. Snimljeni glas zna mnogo čestih imena, za drugo ime pozdravlja bez imena.</p>
      <div class="ime-red">
        <input id="ime-djeteta" type="text" maxlength="20" autocomplete="off" list="spisak-imena" placeholder="npr. Raja" value="${html(postavke.ime || '')}">
        <datalist id="spisak-imena">${Object.keys(snimke.imena).sort((a, b) => a.localeCompare(b, 'bs')).map(x => `<option value="${html(x)}">`).join('')}</datalist>
        <button class="tekst-dugme" id="spremi-ime">Spremi</button>
      </div>
      <p class="tiho" id="ime-poruka" role="status">${html(imePoruka())}</p>
    </section>
    <section class="kartica">
      <h3>Glas</h3>
      <div class="izbor" role="group" aria-label="Glas Sovice">
        <button class="izbor-dugme ${postavke.glasSovice !== 'telefon' ? 'izabrano' : ''}" data-gs="snimljeni">Snimljeni glas</button>
        <button class="izbor-dugme ${postavke.glasSovice === 'telefon' ? 'izabrano' : ''}" data-gs="telefon">Glas telefona</button>
      </div>
      <p class="tiho">Snimljeni glas je ljepši, ali neke rečenice i dalje izgovara glas telefona. Brzina ispod važi za glas telefona.</p>
      <p class="tiho">${glas ? 'Koristi se glas: ' + html(glas.name) + ' (' + html(glas.lang) + ')' : 'Hrvatski glas nije pronađen. Dodaj ga u Postavke, Pristupačnost, Izgovoreni sadržaj, Glasovi.'}</p>
      <div class="izbor" role="group" aria-label="Brzina govora">
        ${[[0.7, 'Sporo'], [0.85, 'Normalno'], [1, 'Brže']].map(([v, n]) => `<button class="izbor-dugme ${postavke.brzina === v ? 'izabrano' : ''}" data-v="${v}">${n}</button>`).join('')}
      </div>
      <button class="tekst-dugme" id="probaj-glas">Probaj glas</button>
    </section>
    <section class="kartica">
      <h3>Zvučni efekti</h3>
      <div class="izbor">
        <button class="izbor-dugme ${postavke.efekti ? 'izabrano' : ''}" data-ef="1">Uključeni</button>
        <button class="izbor-dugme ${!postavke.efekti ? 'izabrano' : ''}" data-ef="0">Isključeni</button>
      </div>
    </section>
    <section class="kartica">
      <h3>Muzika u pozadini</h3>
      <p class="tiho">Tiha melodija dok dijete igra. Utiša se kad Sovica govori.</p>
      <div class="izbor">
        <button class="izbor-dugme ${postavke.muzika ? 'izabrano' : ''}" data-muz="1">Uključena</button>
        <button class="izbor-dugme ${!postavke.muzika ? 'izabrano' : ''}" data-muz="0">Isključena</button>
      </div>
    </section>
    <section class="kartica">
      <h3>Savjet</h3>
      <p class="tiho">Da dijete ne izlazi iz aplikacije, uključi Vođeni pristup: Postavke, Pristupačnost, Vođeni pristup. Zatim trostruki klik na bočno dugme.</p>
    </section>
    <section class="kartica">
      <h3>Brisanje</h3>
      <button class="tekst-dugme opasno" id="obrisi-napredak">Obriši zvjezdice i napredak</button>
      <div id="obrisi-potvrda" hidden>
        <p class="tiho" id="obrisi-uputa">Ovo se ne može vratiti. Sačuvani crteži ostaju. Za brisanje upiši OBRISI velikim slovima.</p>
        <div class="ime-red">
          <input id="obrisi-tekst" type="text" maxlength="10" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="OBRISI" aria-labelledby="obrisi-uputa">
          <button class="tekst-dugme opasno" id="obrisi-da" disabled>Obriši</button>
          <button class="tekst-dugme" id="obrisi-ne">Odustani</button>
        </div>
      </div>
    </section>`;
  $$('[data-v]', t).forEach(b => b.addEventListener('click', () => {
    postavke.brzina = +b.dataset.v; spremiPostavke();
    $$('[data-v]', t).forEach(x => x.classList.toggle('izabrano', x === b));
    reci('Ovako sada govorim.');
  }));
  $$('[data-vr]', t).forEach(b => b.addEventListener('click', () => {
    postavke.vrijeme = +b.dataset.vr; spremiPostavke();
    zvuk.klik();
    roditelji();
  }));
  if (ogranicenje) $('#dodaj-vrijeme', t).addEventListener('click', () => {
    // If time ran out long ago, count from now, so the child really gets 10 minutes.
    d.plus = Math.max(d.plus, Math.ceil(d.s / 60) - ogranicenje) + 10;
    spremiDane();
    zvuk.tacno();
    roditelji();
  });
  $$('[data-gs]', t).forEach(b => b.addEventListener('click', () => {
    postavke.glasSovice = b.dataset.gs; spremiPostavke();
    $$('[data-gs]', t).forEach(x => x.classList.toggle('izabrano', x === b));
    reci('Zdravo! Hajde da se igramo.');
  }));
  $$('[data-muz]', t).forEach(b => b.addEventListener('click', () => {
    postavke.muzika = b.dataset.muz === '1'; spremiPostavke();
    $$('[data-muz]', t).forEach(x => x.classList.toggle('izabrano', x === b));
    if (postavke.muzika) muzika.start(); else muzika.stop();
  }));
  $$('[data-ef]', t).forEach(b => b.addEventListener('click', () => {
    postavke.efekti = b.dataset.ef === '1'; spremiPostavke();
    $$('[data-ef]', t).forEach(x => x.classList.toggle('izabrano', x === b));
    zvuk.tacno();
  }));
  $('#probaj-glas', t).addEventListener('click', () => reci('Zdravo! Hajde da se igramo.'));
  const spremiIme = () => {
    postavke.ime = $('#ime-djeteta', t).value.trim().slice(0, 20);
    spremiPostavke();
    $('#ime-djeteta', t).blur();
    ukljuciIme();
    $('#ime-poruka', t).textContent = imePoruka();
    const i = imeDjeteta();
    reci(i ? `Zdravo, ${i}! Drago mi je.` : postavke.ime ? 'Zdravo! Drago mi je.' : 'Ime je obrisano.');
  };
  $('#spremi-ime', t).addEventListener('click', spremiIme);
  $('#ime-djeteta', t).addEventListener('keydown', e => { if (e.key === 'Enter') spremiIme(); });
  // Deleting takes two steps: a question and a typed word, so progress is not erased by accident.
  const potvrdaBrisanja = da => {
    $('#obrisi-napredak', t).hidden = da;
    $('#obrisi-potvrda', t).hidden = !da;
    $('#obrisi-tekst', t).value = '';
    $('#obrisi-da', t).disabled = true;
  };
  const upisano = () => $('#obrisi-tekst', t).value.trim() === 'OBRISI';
  $('#obrisi-napredak', t).addEventListener('click', () => {
    if (!confirm('Obrisati sve zvjezdice, naljepnice i statistiku?')) return;
    potvrdaBrisanja(true);
    $('#obrisi-tekst', t).focus();
  });
  $('#obrisi-tekst', t).addEventListener('input', () => { $('#obrisi-da', t).disabled = !upisano(); });
  $('#obrisi-ne', t).addEventListener('click', () => potvrdaBrisanja(false));
  $('#obrisi-da', t).addEventListener('click', () => {
    if (!upisano()) return;
    napredak.zvjezdice = 0; napredak.zlatne = 0; napredak.vjezbe = {}; napredak.put = {}; spremi('napredak', napredak);
    Object.keys(znanje).forEach(k => delete znanje[k]); spremi('znanje', znanje);
    spremi('svijet', {});
    roditelji();
  });
}

/* ---------- Home screen ---------- */

function pozdravi(prvi) {
  const i = imeDjeteta(), sat = new Date().getHours();
  const dobar = sat < 10 ? 'Dobro jutro' : sat >= 18 ? 'Dobro veče' : 'Zdravo';
  const bezImena = `${dobar}! Ja sam Sovica. Šta ćemo danas igrati?`;
  if (prvi) return (i && snimljeneOd([dobar, 'Zdravo'].map(p => `${p}, ${i}! Ja sam Sovica. Šta ćemo danas igrati?`))[0]) || bezImena;
  const saImenom = i ? snimljeneOd([`Hajde da se igramo, ${i}!`, `${i}, izaberi igru!`, `Šta ćemo sad, ${i}?`]) : [];
  return nasumicno(saImenom.length ? saImenom : ['Hajde da se igramo!', 'Izaberi igru!']);
}
function pocetna() {
  prikazi('pocetna');
  const tekst = pozdravi(!$('.pocetna-vodic').dataset.bio);
  $('.pocetna-vodic').dataset.bio = '1';
  $('.pocetna-vodic').innerHTML = vodic(tekst, 'veliki');
  $('.pocetna-vodic .vodic-maskota').addEventListener('click', () => { radost(); reci(tekst); });
  $$('.zvj-broj').forEach(x => { x.textContent = napredak.zvjezdice; });
  danasTraka();
}
dugiPritisak($('#roditelji-ulaz'), 1500, () => { zvuk.klik(); location.hash = '#/roditelji'; });

/* ---------- Navigation ---------- */

function pokreni(fn) {
  sesija++;
  igra.greske = 0;
  utisaj();
  snimac.zaustavi();
  fn();
}

const RUTE = {
  '': pocetna,
  bojanke: () => {
    napraviGaleriju();
    prikazi('bojanke');
    const v = $('.bojanke-vodic');
    v.innerHTML = vodic('Izaberi sliku za bojanje!');
    $('.vodic-maskota', v).addEventListener('click', () => { radost(); reci('Izaberi sliku za bojanje!'); });
    reci('Izaberi sliku za bojanje!');
  },
  bojanje: id => { prikazi('bojanje'); otvoriBojanku(id); },
  crtanje: () => { prikazi('crtanje'); velicinaPlatna(); },
  rijeci: id => (id ? upoznaj(id) : put('rijeci')),
  'rijeci-sve': rijeciMeni,
  pronadji: pronadji,
  price: () => put('price'),
  'price-sve': priceMeni,
  prica: id => prica(id), // the link for questions is never taken from the address
  'prica-pitanja': pricaPitanja,
  glasovi: () => put('glasovi'),
  'glasovi-sve': glasoviMeni,
  glas: g => glasVjezba(g),
  'prvi-glas': prviGlasKviz,
  slogovi: slogoviIgra,
  mozgalice: () => put('mozgalice'),
  slova: () => put('slova'),
  'slova-sve': slovaMeni,
  muzika: () => put('muzika'),
  'muzika-sve': muzikaMeni,
  igre: mozgaliceMeni,
  put: put,
  nivo: pokreniNivo,
  parovi: parovi,
  nahrani: nahrani,
  korpe: korpe,
  slagalica: slagalica,
  obuci: obuci,
  soba: soba,
  zvukovi: zvukovi,
  zabice: zabice,
  oponasaj: oponasaj,
  koliko: kolikoPuta,
  sviraj: () => sviranje(),
  lavirint: lavirint,
  tacke: tackeDoTacke,
  gdje: gdjeJe,
  suprotnosti: suprotnosti,
  redoslijed: redoslijedIgra,
  razlike: razlike,
  'laku-noc': lakuNoc,
  pisanje: pisanje,
  'moje-ime': pisiIme,
  danas: danasEkran,
  crtezi: crteziEkran,
  'mala-slova': pisanjeMala,
  oblici: obliciIgra,
  baloni: baloni,
  svijet: mojSvijet,
  sjene: sjene,
  spoji: spoji,
  'pronadji-sve': pronadjiSve,
  'ne-pripada': nePripada,
  niz: niz,
  brojanje: brojanje,
  prati: prati,
  album: album,
  roditelji: roditelji,
};

// A route part that cannot be decoded stays as it is. Built-in object names (constructor, __proto__) are not routes.
function dekodiraj(dio) {
  try { dio = decodeURIComponent(dio); } catch (e) {}
  return dio in {} ? '' : dio;
}
function ruta() {
  const dijelovi = location.hash.replace(/^#\/?/, '').split('/').map(dekodiraj);
  const fn = RUTE[dijelovi[0]] || RUTE[''];
  if (dijelovi[0] !== 'nivo') igra.nivo = null;
  if (dijelovi[0] !== igra.zadatak) igra.zadatak = null;
  muzika.utisana = false;
  // Leaving Laku noć: turn off the lullaby and the night look right away.
  if (dijelovi[0] !== 'laku-noc') { uspavanka.stop(); document.body.classList.remove('noc'); }
  $$('.rad-prozor').forEach(x => x.remove());
  if (vrijeme.provjeri()) return;
  pokreni(() => fn(...dijelovi.slice(1)));
  if (!muzika.utisana) muzika.start();
}
window.addEventListener('hashchange', () => { zvuk.klik(); ruta(); });
ruta();

/* ---------- Loading screen ----------
   Characters hop while the page loads and Sovica's first clips are prepared (greeting and praise).
   At least 1 s so the characters are seen, at most 5 s so the child does not wait. */
(() => {
  const u = $('#ucitavanje');
  if (!u) return;
  const ucitanaStranica = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => window.addEventListener('load', r, { once: true }));
  const prviSnimci = (snimke.spreman || Promise.resolve()).then(() => {
    if (!snimljeniGlas()) return;
    const tekstovi = [$('.pocetna-vodic .oblacic p') ? $('.pocetna-vodic .oblacic p').textContent : '', 'Bravo!', 'Super!', 'Tako je!', 'Pokušaj ponovo.'];
    const kljucevi = tekstovi.flatMap(recenice).map(kljucRecenice).filter(k => snimke.popis.has(k));
    return Promise.all(kljucevi.map(k => baferRecenice(k).catch(() => {})));
  });
  const skloni = () => { if (u.classList.contains('nestaje')) return; u.classList.add('nestaje'); setTimeout(() => u.remove(), 450); };
  Promise.race([Promise.all([ucitanaStranica, prviSnimci, pauza(1000)]), pauza(5000)]).then(skloni, skloni);
  u.addEventListener('click', skloni);
})();

/* ---------- Offline support ---------- */

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
