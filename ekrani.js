'use strict';
// Screens in the new design: menus, words, stories, sounds, syllables, pairs, connect, follow the line.

// Changes the text in Sovica's bubble inside the element.
const kaziUOblacicu = (el, tekst) => { const p = $('.oblacic p', el); if (p) p.textContent = tekst; };
// Progress dots: j < i filled, j === i current.
const tackeHtml = (n, i) => `<div class="tacke">${Array.from({ length: n }, (_, j) => `<i class="${j < i ? 'puna' : j === i ? 'sad' : ''}"></i>`).join('')}</div>`;

/* ========== Menus ========== */

function rijeciMeni() {
  meni({ nazad: '#/rijeci', naslov: 'Riječi', pozdrav: 'Koje riječi učimo danas?', stavke: [...KATEGORIJE.map(k => ({ e: k.e, ime: k.ime, href: '#/rijeci/' + k.id })), { e: '📦', ime: 'Gdje je?', href: '#/gdje' }, { e: '⚖️', ime: 'Suprotnosti', href: '#/suprotnosti' }] });
}

function priceMeni() {
  meni({ nazad: '#/price', naslov: 'Priče', klasa: 'knjige', pozdrav: 'Koju priču da ti pročitam?', stavke: PRICE.map(p => ({ e: p.e, ime: p.ime, href: '#/prica/' + p.id })) });
}

function glasoviMeni() {
  meni({
    nazad: '#/glasovi', naslov: 'Glasovi', kolone: 3, pozdrav: 'Hajde da vježbamo glasove!', stavke: [
      ...GLASOVI.map(g => ({ e: `<b class="slovo">${g.g}</b>`, ime: g.rijeci[0][1], href: '#/glas/' + encodeURIComponent(g.g), boja: g.boja })),
      { e: '🔤', ime: 'Prvi glas', href: '#/prvi-glas', boja: 'var(--sljiva)' },
      { e: '👏', ime: 'Slogovi', href: '#/slogovi', boja: 'var(--trava)' },
      { e: '🐮', ime: 'Oponašaj', href: '#/oponasaj', boja: 'var(--narandza)' },
    ],
  });
}

/* ========== Words: explore ========== */

function upoznaj(id, igrajHref) {
  const k = KATEGORIJE.find(x => x.id === id);
  if (!k) return rijeciMeni();
  const t = ekran({ nazad: '#/rijeci-sve', naslov: k.ime, klasa: 'upoznaj-ekran' });
  const poruka = 'Dodirni sliku i poslušaj.';
  t.innerHTML = `${vodic(poruka)}
    <div class="rijeci-mreza">${k.rijeci.map(([e, r]) => `
      <button class="stavka" data-r="${html(r)}"><span class="em">${e}</span><span class="natpis">${html(r)}</span></button>`).join('')}
    </div>
    <a class="dugme siroko igraj" href="${html(igrajHref || '#/pronadji/' + k.id)}" style="--boja:var(--trava)">▶ Igraj</a>`;
  const cuo = new Set();
  $$('.stavka', t).forEach(s => s.addEventListener('click', () => {
    skoci(s);
    kaziUOblacicu(t, s.dataset.r[0].toUpperCase() + s.dataset.r.slice(1));
    reci(s.dataset.r);
    cuo.add(s.dataset.r);
    if (cuo.size === Math.min(4, k.rijeci.length)) $('.igraj', t).classList.add('zove');
  }));
  $('.vodic-maskota', t).addEventListener('click', () => { kaziUOblacicu(t, poruka); reci(poruka); });
  reci(poruka);
}

/* ========== Stories ========== */

// Decorations by setting: [emoji, left %, px from the bottom, size px]
const DEKOR = {
  kuca: [['🖼️', 8, 118, 38], ['🪟', 74, 112, 46], ['🪴', 3, 30, 46], ['🧸', 86, 30, 34]],
  dvoriste: [['🌳', 1, 46, 86], ['🌼', 88, 22, 28], ['🌼', 24, 20, 22], ['☁️', 60, 150, 34]],
  selo: [['🌾', 2, 34, 48], ['🏡', 78, 52, 62], ['🌻', 90, 24, 34], ['🐄', 40, 70, 30]],
  bara: [['🌿', 2, 36, 48], ['🌾', 86, 36, 48], ['🦋', 66, 140, 28]],
  suma: [['🌲', 0, 40, 92], ['🌳', 76, 44, 96], ['🍄', 24, 22, 28], ['🐦', 56, 150, 26]],
  snijeg: [['🌲', 0, 40, 84], ['🌲', 80, 46, 70], ['❄️', 30, 150, 22], ['❄️', 62, 120, 18], ['❄️', 12, 160, 16]],
  livada: [['🌷', 4, 30, 40], ['🌼', 22, 18, 30], ['🌻', 84, 34, 52], ['🌸', 68, 20, 30], ['🦋', 56, 150, 26]],
  savana: [['🌳', 0, 52, 80], ['🦒', 78, 50, 64], ['🌾', 26, 20, 30], ['🌾', 64, 18, 26]],
  noc: [['⭐', 14, 150, 20], ['⭐', 40, 164, 16], ['⭐', 58, 138, 14], ['🌲', 0, 40, 76], ['🏡', 80, 48, 52]],
  more: [['🪸', 2, 14, 56], ['🪸', 86, 10, 44], ['🐚', 30, 10, 28], ['🫧', 70, 120, 26], ['🫧', 14, 150, 18]],
};

const dekorHtml = m => (DEKOR[m] || []).map(([e, l, b, v]) => `<span class="pp-dekor" style="left:${l}%;bottom:${b}px;font-size:${v}px">${e}</span>`).join('');

function prica(id, pitanjaHref) {
  const p = PRICE.find(x => x.id === id);
  if (!p) return priceMeni();
  const t = ekran({ nazad: '#/price-sve', naslov: p.ime, klasa: 'prica-ekran' });
  const ziv = sesijaZiva();
  const mjesto = p.mjesto || 'dvoriste';
  t.innerHTML = `${tackeHtml(p.recenice.length, 0)}
    <div class="pozornica-prica m-${mjesto}" data-m="${mjesto}">
      <div class="pp-sunce"></div>
      ${dekorHtml(mjesto)}
      <div class="pp-tlo"></div>
      <div class="pp-likovi">
        <span class="scena-mala l">${p.scena[0]}</span>
        <button class="scena-glavna" aria-label="${html(p.ime)}">${p.e}</button>
        <span class="scena-mala d">${p.scena[1]}</span>
      </div>
    </div>
    ${vodic(p.recenice[0][0], 'pripovjedac')}
    <div class="prica-dugmad">
      <button class="dugme okruglo ispocetka" aria-label="Ispočetka">↺</button>
      <a class="dugme siroko igraj" href="${html(pitanjaHref || '#/prica-pitanja/' + p.id)}" style="--boja:var(--trava)">▶ Pitanja</a>
    </div>`;
  const glavna = $('.scena-glavna', t);
  const tacke = $$('.tacke i', t);
  const pozornica = $('.pozornica-prica', t);
  let citanje = 0, sada = 0;

  function animiraj(a) {
    glavna.className = 'scena-glavna';
    void glavna.offsetWidth;
    glavna.classList.add(a || 'klimni');
  }
  // Longer stories change the setting and characters along the way: { m: setting, g: main character, l: left, d: right }.
  // The last values up to the given sentence apply, so it also works when a sentence is repeated.
  function scena(i) {
    const S = { m: mjesto, g: p.e, l: p.scena[0], d: p.scena[1] };
    p.recenice.slice(0, i + 1).forEach(r => Object.assign(S, r[2]));
    glavna.textContent = S.g;
    $$('.scena-mala', t).forEach((x, j) => { const n = j ? S.d : S.l; if (x.textContent !== n) { x.textContent = n; skoci(x); } });
    if (pozornica.dataset.m === S.m) return;
    pozornica.dataset.m = S.m;
    pozornica.className = 'pozornica-prica m-' + S.m;
    $$('.pp-dekor', pozornica).forEach(x => x.remove());
    $('.pp-sunce', pozornica).insertAdjacentHTML('afterend', dekorHtml(S.m));
  }
  function oznaci(i) {
    sada = i;
    if (p.recenice.some(r => r[2])) scena(i);
    tacke.forEach((x, j) => { x.className = j < i ? 'puna' : j === i ? 'sad' : ''; });
    kaziUOblacicu(t, p.recenice[i][0]);
  }
  async function procitaj(od = 0, samoJednu = false) {
    const moje = ++citanje;
    for (let i = od; i < p.recenice.length; i++) {
      if (!ziv() || moje !== citanje) return;
      oznaci(i);
      animiraj(p.recenice[i][1]);
      await reci(p.recenice[i][0]);
      if (samoJednu) return;
      await pauza(450);
    }
    if (ziv() && moje === citanje) {
      tacke.forEach(x => { x.className = 'puna'; });
      kaziUOblacicu(t, 'Kraj! Hajde na pitanja.');
      radost();
      $('.igraj', t).classList.add('zove');
      reci('Kraj! Hajde na pitanja.');
    }
  }
  glavna.addEventListener('click', () => procitaj(sada, true));
  $('.vodic-maskota', t).addEventListener('click', () => procitaj(sada, true));
  $('.ispocetka', t).addEventListener('click', () => procitaj(0));
  procitaj(0);
}

/* ========== Sounds ========== */

function glasVjezba(g) {
  const G = GLASOVI.find(x => x.g === g);
  if (!G) return glasoviMeni();
  const t = ekran({ nazad: '#/glasovi-sve', naslov: 'Glas ' + g, klasa: 'glas-ekran' });
  t.style.setProperty('--glas-boja', G.boja);
  const ziv = sesijaZiva();
  let i = 0, karta = 0;
  const snimljeno = new Set(); // on the path: stars for recorded words
  const naPutu = !!igra.nivo && snimac.podrzano();
  snimac.ocisti();

  function prikazi() {
    const moja = ++karta;
    const [e, r, rec] = G.rijeci[i];
    const poruka = `${i === 0 ? (naPutu ? 'Ponovi i snimi se mikrofonom.' : 'Slušaj i ponovi.') : 'Ponovi.'} ${veliko(r)}.`;
    t.innerHTML = `${tackeHtml(G.rijeci.length, i)}
      ${vodic(poruka)}
      <div class="glas-karta">
        <span class="glas-slovo">${g}</span>
        <button class="glas-em" aria-label="${html(r)}">${e}</button>
        <button class="glas-rijec">${oznaciGlas(r, g)}</button>
        <button class="glas-recenica">${oznaciGlas(rec, g)}</button>
      </div>
      ${snimac.podrzano() ? `<div class="glas-alati">
        <button class="dugme okruglo krug snimi" style="--boja:var(--paradajz)" aria-label="Snimi svoj glas">🎤</button>
        <button class="dugme okruglo krug pusti-me" style="--boja:var(--trava)" aria-label="Poslušaj sebe" disabled>▶</button>
      </div>` : ''}
      <div class="glas-nav">
        <button class="dugme okruglo prije" aria-label="Prethodna" ${i === 0 ? 'disabled' : ''}>‹</button>
        <button class="dugme siroko dalje" style="--boja:var(--more)" aria-label="Sljedeća">›</button>
      </div>`;
    const em = $('.glas-em', t);
    em.addEventListener('click', () => { skoci(em); reci(r); });
    $('.glas-rijec', t).addEventListener('click', () => reci(r, { brzina: 0.65 }));
    $('.glas-recenica', t).addEventListener('click', () => reci(rec));
    $('.vodic-maskota', t).addEventListener('click', () => reci(r, { brzina: 0.65 }));
    $('.prije', t).addEventListener('click', () => { snimac.zaustavi(); i--; prikazi(); });
    $('.dalje', t).addEventListener('click', async e => {
      snimac.zaustavi();
      zabiljezi('glas-rijec:' + g);
      iskreNa(e.currentTarget, { broj: 8, daljina: 60 });
      radost();
      i++;
      if (i < G.rijeci.length) prikazi();
      else {
        snimac.ocisti();
        // 3 stars if at least half of the words were recorded, 2 if at least one was, otherwise 1.
        if (naPutu) igra.greske = snimljeno.size >= Math.ceil(G.rijeci.length / 2) ? 0 : snimljeno.size ? 1 : 3;
        zavrsi(t, { kljuc: 'glas:' + g, nazad: '#/glasovi-sve', ponovo: () => pokreni(() => glasVjezba(g)) }); }
    });

    const snimi = $('.snimi', t), pustiMe = $('.pusti-me', t);
    if (snimi) {
      snimi.addEventListener('click', async () => {
        if (snimac.snima()) { snimac.zaustavi(); return; }
        if (snimi.classList.contains('snima')) return; // the microphone is still starting
        try {
          snimi.classList.add('snima'); snimi.textContent = '■';
          kaziUOblacicu(t, 'Slušam te...');
          const url = await snimac.snimi(6000);
          if (!ziv() || moja !== karta) return;
          snimi.classList.remove('snima'); snimi.textContent = '🎤';
          if (url) {
            snimljeno.add(i);
            pustiMe.disabled = false;
            kaziUOblacicu(t, 'Ovo si ti!');
            await snimac.pusti(url);
            if (!ziv() || moja !== karta) return;
            radost();
            iskreNa(pustiMe, { znakovi: ['🎵', '✨', '⭐'] });
            kaziUOblacicu(t, 'Bravo! Lijepo zvuči.');
            reci('Bravo!');
          }
        } catch (err) {
          snimi.classList.remove('snima'); snimi.textContent = '🎤';
          snimi.disabled = true;
          kaziUOblacicu(t, poruka);
          t.insertAdjacentHTML('beforeend', '<p class="napomena">Mikrofon nije dozvoljen. Uključi ga u Postavke, Safari, Mikrofon.</p>');
        }
      });
      pustiMe.addEventListener('click', () => snimac.pusti());
    }

    (async () => {
      await reci(i === 0 ? `Slušaj i ponovi. ${r}.` : r);
      if (!ziv() || moja !== karta) return;
      await pauza(450);
      if (!ziv() || moja !== karta) return;
      reci(rec);
    })();
  }
  prikazi();
}

/* ========== Syllables ========== */

function slogoviIgra() {
  const t = ekran({ nazad: '#/glasovi-sve', naslov: 'Slogovi', klasa: 'slogovi-ekran' });
  const ziv = sesijaZiva();
  const po = n => SLOGOVI.filter(x => x[1].split('-').length === n);
  const tez = tezina('slogovi');
  const plan = [[2, 2, 1, 0], [1, 2, 2, 1], [0, 2, 2, 2]][tez - 1];
  const rijeci = plan.flatMap((n, k) => uzmi(po(k + 1), n));
  let i = 0;

  function prikazi() {
    const [e, s] = rijeci[i];
    const slogovi = s.split('-');
    const rijec = slogovi.join('');
    const poruka = 'Pljesni za svaki slog.';
    t.innerHTML = `${tackeHtml(rijeci.length, i)}
      ${vodic(poruka)}
      <div class="slog-karta">
        <button class="slog-em">${e}</button>
        <div class="slog-rijec">${slogovi.map(x => `<span>${html(x)}</span>`).join('')}</div>
        <div class="krugovi">${'<i></i>'.repeat(5)}</div>
      </div>
      <div class="slog-dugmad">
        <button class="dugme bubanj" style="--boja:var(--suncokret)" aria-label="Pljesni">👏</button>
      </div>`;
    const krugovi = $$('.krugovi i', t);
    const dijelovi = $$('.slog-rijec span', t);
    const bubanj = $('.bubanj', t);
    let tapovi = 0, tajmer = null, zakljucano = true;

    const ocisti = () => { krugovi.forEach(k => k.className = ''); dijelovi.forEach(d => d.className = ''); };

    async function pokazi() {
      ocisti();
      $('.slog-rijec', t).classList.add('rastavljeno');
      for (let k = 0; k < slogovi.length; k++) {
        if (!ziv()) return;
        krugovi[k].className = 'pun';
        dijelovi[k].className = 'sad';
        zvuk.pljesak();
        await reci(slogovi[k], { brzina: 0.7 });
        await pauza(200);
        dijelovi[k].className = '';
      }
    }

    async function provjeri() {
      zakljucano = true;
      if (tapovi === slogovi.length) {
        zvuk.tacno();
        radost();
        iskreNa($('.slog-karta', t));
        $$('.tacke i', t)[i].className = 'puna';
        kaziUOblacicu(t, slogovi.join(' - '));
        await pokazi();
        if (!ziv()) return;
        await reci(pohvala());
        if (!ziv()) return;
        await pauza(400);
        i++;
        if (i < rijeci.length) prikazi();
        else zavrsi(t, { kljuc: 'slogovi', nazad: '#/glasovi-sve', ponovo: () => pokreni(slogoviIgra) });
      } else {
        zvuk.netacno();
        greska();
        kaziUOblacicu(t, 'Slušaj mene.');
        await reci('Slušaj.');
        await pokazi();
        if (!ziv()) return;
        await pauza(300);
        ocisti();
        $('.slog-rijec', t).classList.remove('rastavljeno');
        tapovi = 0;
        kaziUOblacicu(t, 'Sada ti!');
        await reci('Sada ti.');
        zakljucano = false;
      }
    }

    bubanj.addEventListener('pointerdown', () => {
      if (zakljucano) return;
      if (tapovi < krugovi.length) { krugovi[tapovi].className = 'pun'; iskreNa(krugovi[tapovi], { broj: 5, daljina: 30, znakovi: ['✨'] }); }
      tapovi++;
      zvuk.pljesak();
      skoci(bubanj, 'pljes');
      clearTimeout(tajmer);
      tajmer = setTimeout(provjeri, 1500);
    });
    const slusaj = () => reci(rijec);
    $('.vodic-maskota', t).addEventListener('click', slusaj);
    $('.slog-em', t).addEventListener('click', slusaj);

    (async () => {
      await reci(rijec);
      if (!ziv()) return;
      if (i === 0) await reci(poruka);
      if (ziv()) zakljucano = false;
    })();
  }
  prikazi();
}

/* ========== Brain teasers: menu ========== */

const MOZGALICE = [
  { e: '🥕', ime: 'Nahrani', href: '#/nahrani' },
  { e: '🧺', ime: 'Razvrstaj', href: '#/korpe' },
  { e: '🧩', ime: 'Slagalica', href: '#/slagalica' },
  { e: '🧣', ime: 'Obuci Sovicu', href: '#/obuci' },
  { e: '🧹', ime: 'Spremi sobu', href: '#/soba' },
  { e: '🌀', ime: 'Lavirint', href: '#/lavirint' },
  { e: '🌅', ime: 'Šta ide prvo?', href: '#/redoslijed' },
  { e: '🔎', ime: 'Razlike', href: '#/razlike' },
  { e: '🃏', ime: 'Parovi', href: '#/parovi' },
  { e: '👤', ime: 'Sjene', href: '#/sjene' },
  { e: '🐰', ime: 'Ko šta jede', href: '#/spoji/hrana' },
  { e: '🧦', ime: 'Šta ide zajedno', href: '#/spoji/zajedno' },
  { e: '🔍', ime: 'Pronađi sve', href: '#/pronadji-sve' },
  { e: '🤔', ime: 'Šta ne pripada', href: '#/ne-pripada' },
  { e: '🔁', ime: 'Dovrši niz', href: '#/niz' },
  { e: '✏️', ime: 'Prati liniju', href: '#/prati' },
];

const SLOVA_IGRE = [
  { e: '📛', ime: 'Moje ime', href: '#/moje-ime' },
  { e: '✏️', ime: 'Pišemo slova', href: '#/pisanje' },
  { e: '🔡', ime: 'Mala slova', href: '#/mala-slova' },
  { e: '🔢', ime: 'Brojanje', href: '#/brojanje' },
  { e: '✍️', ime: 'Tačka do tačke', href: '#/tacke' },
  { e: '🔺', ime: 'Oblici i boje', href: '#/oblici' },
];
const MUZIKA_IGRE = [
  { e: '🎹', ime: 'Sviraj', href: '#/sviraj' },
  { e: '🐸', ime: 'Žabice pjevaju', href: '#/zabice' },
  { e: '🐄', ime: 'Ko se krije?', href: '#/zvukovi' },
  { e: '👂', ime: 'Koliko puta?', href: '#/koliko' },
];
const slovaMeni = () => meni({ nazad: '#/slova', naslov: 'Slova i brojevi', pozdrav: 'Hajde da pišemo i brojimo!', stavke: SLOVA_IGRE });
const muzikaMeni = () => meni({ nazad: '#/muzika', naslov: 'Muzika', pozdrav: 'Hajde da sviramo i slušamo!', stavke: MUZIKA_IGRE });

function mozgaliceMeni() {
  meni({ nazad: '#/mozgalice', naslov: 'Sve igre', kolone: 3, pozdrav: 'Izaberi igru!', stavke: MOZGALICE.filter(x => RUTE[x.href.split('/')[1]]) });
}

/* ========== Pairs (memory) ========== */

function parovi() {
  const t = ekran({ nazad: '#/igre', naslov: 'Parovi', klasa: 'parovi-ekran' });
  const tez = tezina('parovi', [2, 4]);
  const brojParova = [3, 4, 6][tez - 1];
  const kat = nasumicno(KATEGORIJE.filter(k => k.rijeci.length >= 8));
  const izbor = uzmi(kat.rijeci, brojParova);
  const karte = promijesaj([...izbor, ...izbor]);
  const poruka = 'Pronađi dvije iste slike.';
  t.innerHTML = `${vodic(poruka)}
    <div class="karte" style="--kolone:${[3, 4, 4][tez - 1]}">${karte.map(([e, r]) => `
    <button class="karta" data-r="${html(r)}"><span class="nalicje">${ZVIJEZDA}</span><span class="lice">${e}</span></button>`).join('')}</div>`;
  $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
  reci(poruka);
  let otvorene = [], zakljucano = false, nadjeno = 0;
  const vidjene = new Set();
  $$('.karta', t).forEach(k => k.addEventListener('click', () => {
    if (zakljucano || k.classList.contains('otvorena')) return;
    k.classList.add('otvorena');
    zvuk.okret();
    reci(k.dataset.r);
    otvorene.push(k);
    if (otvorene.length < 2) return;
    const [a, b] = otvorene;
    otvorene = [];
    if (a.dataset.r === b.dataset.r) {
      setTimeout(() => {
        a.classList.add('nadjena'); b.classList.add('nadjena');
        zvuk.tacno(); iskreNa(a, { broj: 8 }); iskreNa(b, { broj: 8 }); radost();
      }, 350);
      nadjeno++;
      if (nadjeno === brojParova) setTimeout(() => zavrsi(t, { kljuc: 'parovi', nazad: '#/igre', ponovo: () => pokreni(parovi) }), 1300);
    } else {
      // A mistake counts only if the match of the first card had already been seen (the child could have remembered it).
      const par = $$('.karta', t).find(x => x !== a && x.dataset.r === a.dataset.r);
      if (vidjene.has(par)) igra.greske++;
      zakljucano = true;
      setTimeout(() => { a.classList.remove('otvorena'); b.classList.remove('otvorena'); zakljucano = false; }, 1100);
    }
    vidjene.add(a); vidjene.add(b);
  }));
}

/* ========== Connect the pairs (draw a line with a finger or touch both) ========== */

const BOJE_LINIJA = ['#F2453D', '#2F6FE0', '#2EAA4F', '#9B5BD6', '#FF9A2E'];

function spoji(id) {
  const s = PAROVI_SPOJI[id];
  if (!s) return mozgaliceMeni();
  const t = ekran({ nazad: '#/igre', naslov: s.ime, klasa: 'spoji-ekran' });
  const parovi = uzmi(s.parovi, [3, 4, 5][tezina('spoji') - 1]);
  const desno = promijesaj(parovi.map(p => p[1]));
  t.innerHTML = `${vodic(s.pitaj)}
    <div class="spoji">
      <svg class="spoji-linije"></svg>
      <div class="kolona">${parovi.map(([a], i) => `<button class="opcija" data-strana="l" data-i="${i}"><span class="em">${a}</span></button>`).join('')}</div>
      <div class="kolona">${desno.map(b => `<button class="opcija" data-strana="d" data-i="${parovi.findIndex(p => p[1] === b)}"><span class="em">${b}</span></button>`).join('')}</div>
    </div>`;
  const polje = $('.spoji', t);
  const svg = $('.spoji-linije', t);
  const spojeni = [];
  let izabran = null, vuce = null;

  function sidro(b) {
    const o = polje.getBoundingClientRect(), r = b.getBoundingClientRect();
    return [(b.dataset.strana === 'l' ? r.right - 8 : r.left + 8) - o.left, r.top + r.height / 2 - o.top];
  }
  const konop = ([x1, y1], [x2, y2], boja, klasa = '') => {
    const sx = (x1 + x2) / 2;
    return `<path class="${klasa}" d="M${x1} ${y1} C${sx} ${y1 + 18} ${sx} ${y2 + 18} ${x2} ${y2}" stroke="${boja}"/>
      <circle cx="${x1}" cy="${y1}" r="8" fill="${boja}"/><circle cx="${x2}" cy="${y2}" r="8" fill="${boja}"/>`;
  };
  function nacrtaj(privremena) {
    svg.innerHTML = spojeni.map(([l, d], k) => konop(sidro(l), sidro(d), BOJE_LINIJA[k % BOJE_LINIJA.length])).join('')
      + (privremena ? konop(...privremena, BOJE_LINIJA[spojeni.length % BOJE_LINIJA.length], 'privremena') : '');
  }
  function odaberi(b) {
    $$('.opcija.izabrano', t).forEach(x => x.classList.remove('izabrano'));
    izabran = b;
    if (b) {
      b.classList.add('izabrano'); zvuk.podigni();
      const p = parovi[b.dataset.i];
      if (p[2]) reci(b.dataset.strana === 'l' ? `${veliko(p[2])}. ${s.pitajLijevo(p[2])}` : veliko(p[3]) + '.');
    }
  }
  function pokusaj(a, b) {
    odaberi(null);
    if (a.dataset.i === b.dataset.i) {
      const [l, d] = a.dataset.strana === 'l' ? [a, b] : [b, a];
      l.classList.add('tacno'); d.classList.add('tacno');
      spojeni.push([l, d]);
      nacrtaj();
      zvuk.tacno(); radost();
      iskreNa(l, { broj: 8, daljina: 60 }); iskreNa(d, { broj: 8, daljina: 60 });
      const rec = parovi[l.dataset.i][4];
      if (spojeni.length === parovi.length) reci(rec || pohvala()).then(() => setTimeout(() => { if (t.isConnected && $('.spoji', t)) zavrsi(t, { kljuc: 'spoji', nazad: '#/igre', ponovo: () => pokreni(() => spoji(id)) }); }, 400));
      else reci(rec ? `${pohvalaKratka()} ${rec}` : pohvala());
    } else {
      nacrtaj();
      skoci(b, 'pogresno-kratko');
      zvuk.netacno(); greska();
      reci('Pokušaj ponovo.');
    }
  }

  polje.addEventListener('pointerdown', e => {
    const b = e.target.closest('.opcija');
    if (!b || b.classList.contains('tacno')) return;
    e.preventDefault();
    if (izabran && izabran !== b && izabran.dataset.strana !== b.dataset.strana) { pokusaj(izabran, b); return; }
    odaberi(b);
    vuce = { b, x: e.clientX, y: e.clientY, pomak: 0 };
  });
  t.addEventListener('pointermove', e => {
    if (!vuce) return;
    vuce.pomak = Math.max(vuce.pomak, Math.hypot(e.clientX - vuce.x, e.clientY - vuce.y));
    if (vuce.pomak < 8) return;
    const o = polje.getBoundingClientRect();
    nacrtaj([sidro(vuce.b), [e.clientX - o.left, e.clientY - o.top]]);
  });
  const pusti = e => {
    if (!vuce) return;
    const { b, pomak } = vuce;
    vuce = null;
    if (pomak < 8) return; // short touch: it stays selected and waits for the second touch
    const pod = document.elementFromPoint(e.clientX, e.clientY);
    const cilj = pod && pod.closest('.spoji .opcija');
    if (cilj && cilj.dataset.strana !== b.dataset.strana && !cilj.classList.contains('tacno')) pokusaj(b, cilj);
    else { nacrtaj(); odaberi(null); }
  };
  t.addEventListener('pointerup', pusti);
  t.addEventListener('pointercancel', () => { vuce = null; nacrtaj(); odaberi(null); });

  const naResize = () => { if (t.isConnected && $('.spoji', t)) nacrtaj(); else window.removeEventListener('resize', naResize); };
  window.addEventListener('resize', naResize);
  $('.vodic-maskota', t).addEventListener('click', () => reci(s.pitaj));
  reci(s.pitaj);
}

/* ========== Follow the line (the character follows the finger along the path) ========== */

function prati() {
  const t = ekran({ nazad: '#/igre', naslov: 'Prati liniju', klasa: 'prati-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('prati');
  const izvor = LINIJE.map((_, k) => k).filter(k => tez === 1 ? k < 4 : tez === 2 ? k >= 1 && k < 6 : k >= 3);
  const redoslijed = uzmi(izvor, Math.min(4, izvor.length)).sort((a, b) => a - b);
  let i = 0;

  function prikazi() {
    const [d, poc, kraj, poruka] = LINIJE[redoslijed[i]];
    t.innerHTML = `${tackeHtml(redoslijed.length, i)}
      ${vodic(poruka)}
      <div class="prati-okvir"><svg viewBox="0 0 300 300" class="prati">
        <defs><linearGradient id="duga" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="300">
          <stop offset="0" stop-color="#FF6B5B"/><stop offset=".35" stop-color="#FFC93C"/><stop offset=".65" stop-color="#4CC36F"/><stop offset="1" stop-color="#3C8CE7"/>
        </linearGradient></defs>
        <path class="rub" d="${d}"/><path class="put" d="${d}"/>
        <path class="obojeno" d="${d}"/>
        <path class="vodilja" d="${d}"/>
        <polyline class="trag" points=""/>
        <text class="kraj-em" text-anchor="middle" dominant-baseline="central">${kraj}</text>
        <text class="poc-em" text-anchor="middle" dominant-baseline="central">${poc}</text>
        ${i === 0 ? `<text class="ruka" text-anchor="middle" dominant-baseline="hanging">👆<animateMotion dur="2.6s" repeatCount="indefinite" path="${d}"/></text>` : ''}
      </svg></div>`;
    const svg = $('svg.prati', t);
    const put = $('.vodilja', svg);
    const obojeno = $('.obojeno', svg);
    const duzina = put.getTotalLength();
    const KORAK = 6;
    const uzorci = [];
    for (let s = 0; s <= duzina; s += KORAK) uzorci.push(put.getPointAtLength(s));
    const pokriveno = new Uint8Array(uzorci.length);
    const pocetak = put.getPointAtLength(0), zavrsetak = put.getPointAtLength(duzina);
    const pocEm = $('.poc-em', svg), krajEm = $('.kraj-em', svg);
    const postavi = (el, p) => { el.setAttribute('x', p.x); el.setAttribute('y', p.y); };
    postavi(pocEm, pocetak); postavi(krajEm, zavrsetak);
    obojeno.style.strokeDasharray = `0 ${duzina + 10}`;
    const trag = $('.trag', svg);
    let tacke = [], crta = false, gotovo = false, dokle = 0;

    const uSvg = e => {
      const r = svg.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 300, y: (e.clientY - r.top) / r.height * 300 };
    };
    function oznaci(p) {
      uzorci.forEach((u, k) => { if (!pokriveno[k] && Math.hypot(u.x - p.x, u.y - p.y) < 28) pokriveno[k] = 1; });
      // The character moves to the furthest point up to which the path is covered without a large gap.
      let zadnja = 0, rupa = 0;
      for (let k = 0; k < pokriveno.length; k++) {
        if (pokriveno[k]) { zadnja = k; rupa = 0; } else if (++rupa > 4) break;
      }
      if (zadnja > dokle) {
        dokle = zadnja;
        postavi(pocEm, uzorci[dokle]);
        obojeno.style.strokeDasharray = `${dokle * KORAK} ${duzina + 10}`;
      }
      if (dokle >= uzorci.length - 1) uspjeh();
    }
    svg.addEventListener('pointerdown', e => {
      if (gotovo) return;
      e.preventDefault();
      const ruka = $('.ruka', svg);
      if (ruka) ruka.remove();
      try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      crta = true;
      tacke = [uSvg(e)];
      oznaci(tacke[0]);
    });
    svg.addEventListener('pointermove', e => {
      if (!crta || gotovo) return;
      let lista = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (!lista.length) lista = [e];
      lista.forEach(x => { const p = uSvg(x); tacke.push(p); if (!gotovo) oznaci(p); });
      trag.setAttribute('points', tacke.slice(-60).map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
    });
    const pusti = () => { crta = false; trag.setAttribute('points', ''); };
    svg.addEventListener('pointerup', pusti);
    svg.addEventListener('pointercancel', pusti);

    async function uspjeh() {
      if (gotovo) return;
      gotovo = true;
      crta = false;
      trag.setAttribute('points', '');
      postavi(pocEm, zavrsetak);
      obojeno.style.strokeDasharray = `${duzina + 10} 0`;
      zvuk.tacno();
      radost();
      krajEm.classList.add('skoci-svg');
      iskreNa(krajEm, { broj: 14 });
      $$('.tacke i', t)[i].className = 'puna';
      await reci(pohvala());
      if (!ziv()) return;
      await pauza(300);
      if (!ziv()) return;
      i++;
      if (i < redoslijed.length) prikazi();
      else zavrsi(t, { kljuc: 'prati', nazad: '#/igre', ponovo: () => pokreni(prati) });
    }
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    reci(poruka);
  }
  prikazi();
}
