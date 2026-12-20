'use strict';
// Sve vježbe: riječi, priče, glasovi, slogovi i mozgalice.

/* ========== Kviz: pitanje i nekoliko slika za odabir ==========
   pitanja: [{ pitaj, prikaz?, opcije:[{e|boja|broj, tacno, rijec}], poslije?(dugme), kolone? }] */

function sadrzajOpcije(o) {
  if (o.boja) return `<span class="mrlja" style="background:${o.boja}"></span>`;
  if (o.broj) return `<span class="broj">${o.broj}</span><span class="tackice">${'<i></i>'.repeat(o.broj)}</span>`;
  return `<span class="em">${o.e}</span>`;
}

function kviz({ nazad, naslov, kljuc, pitanja, ponovo }) {
  const t = ekran({ nazad, naslov, klasa: 'kviz-ekran' });
  const ziv = sesijaZiva();
  let i = 0, zakljucano = false;
  t.innerHTML = `<div class="tacke">${pitanja.map(() => '<i></i>').join('')}</div>
    <div class="kviz-vrh"></div><div class="opcije"></div>`;
  const vrh = $('.kviz-vrh', t), op = $('.opcije', t);

  function prikaziPitanje() {
    const p = pitanja[i];
    zakljucano = false;
    vrh.innerHTML = `${vodic(p.pitaj)}${p.prikaz || ''}`;
    $('.vodic-maskota', vrh).addEventListener('click', () => reci(p.pitaj));
    const opcije = p.redom ? p.opcije : promijesaj(p.opcije);
    const kol = p.kolone || (opcije.length === 4 ? 2 : opcije.length);
    op.style.setProperty('--kolone', kol);
    op.dataset.kolone = kol;
    op.innerHTML = '';
    opcije.forEach(o => {
      const b = document.createElement('button');
      b.className = 'opcija';
      b.innerHTML = sadrzajOpcije(o);
      b.addEventListener('click', () => odgovor(o, b));
      op.appendChild(b);
    });
    reci(p.pitaj);
  }

  async function odgovor(o, b) {
    if (zakljucano || b.classList.contains('pogresno')) return;
    if (!o.tacno) {
      b.classList.add('pogresno');
      zvuk.netacno();
      hmm();
      reci(o.rijec ? `${o.rijec}. Pokušaj ponovo.` : 'Pokušaj ponovo.');
      return;
    }
    zakljucano = true;
    b.classList.add('tacno');
    zvuk.tacno();
    iskreNa(b);
    radost();
    $$('.tacke i', t)[i].classList.add('puna');
    const p = pitanja[i];
    if (p.poslije) await p.poslije(b, vrh);
    else await reci(pohvala() + (o.rijec ? ' ' + o.rijec + '.' : ''));
    if (!ziv()) return;
    await pauza(350);
    if (!ziv()) return;
    i++;
    if (i < pitanja.length) prikaziPitanje();
    else zavrsi(t, { kljuc, ponovo, nazad });
  }

  prikaziPitanje();
}

/* ========== O5 Riječi: upoznaj i pronađi ========== */

function rijeciMeni() {
  meni({ nazad: '#/', naslov: 'Riječi', stavke: KATEGORIJE.map(k => ({ e: k.e, ime: k.ime, href: '#/rijeci/' + k.id })) });
}

function upoznaj(id) {
  const k = KATEGORIJE.find(x => x.id === id);
  if (!k) return rijeciMeni();
  const t = ekran({ nazad: '#/rijeci', naslov: k.ime, klasa: 'upoznaj-ekran' });
  t.innerHTML = `<div class="rijeci-mreza">${k.rijeci.map(([e, r]) => `
      <button class="stavka" data-r="${html(r)}"><span class="em">${e}</span><span class="natpis">${html(r)}</span></button>`).join('')}
    </div>
    <a class="dugme siroko igraj" href="#/pronadji/${k.id}" style="--boja:var(--trava)">▶ Igraj</a>`;
  $$('.stavka', t).forEach(s => s.addEventListener('click', () => {
    s.classList.remove('skoci'); void s.offsetWidth; s.classList.add('skoci');
    reci(s.dataset.r);
  }));
  reci('Dodirni sliku i poslušaj.');
}

function pronadji(id) {
  const k = KATEGORIJE.find(x => x.id === id);
  if (!k) return rijeciMeni();
  const brojOpcija = (napredak.vjezbe['pronadji'] || 0) >= 3 ? 4 : 3;
  const pitanja = uzmi(k.rijeci, 5).map(([e, r]) => {
    const ostali = uzmi(k.rijeci.filter(x => x[1] !== r), brojOpcija - 1);
    return {
      pitaj: gdje(r),
      opcije: [{ e, tacno: true, rijec: r }, ...ostali.map(([e2, r2]) => ({ e: e2, rijec: r2 }))],
    };
  });
  kviz({ nazad: '#/rijeci/' + id, naslov: k.ime, kljuc: 'pronadji', pitanja, ponovo: () => pokreni(() => pronadji(id)) });
}

/* ========== O4 Priče ========== */

function priceMeni() {
  meni({ nazad: '#/', naslov: 'Priče', stavke: PRICE.map(p => ({ e: p.e, ime: p.ime, href: '#/prica/' + p.id })) });
}

function prica(id) {
  const p = PRICE.find(x => x.id === id);
  if (!p) return priceMeni();
  const t = ekran({ nazad: '#/price', naslov: p.ime, klasa: 'prica-ekran' });
  const ziv = sesijaZiva();
  t.innerHTML = `<div class="scena">
      <span class="scena-mala l">${p.scena[0]}</span>
      <span class="scena-glavna">${p.e}</span>
      <span class="scena-mala d">${p.scena[1]}</span>
    </div>
    <ol class="recenice">${p.recenice.map(([r]) => `<li><button>${html(r)}</button></li>`).join('')}</ol>
    <div class="prica-dugmad">
      <button class="dugme okruglo slusaj" aria-label="Slušaj ponovo">🔊</button>
      <a class="dugme siroko igraj" href="#/prica-pitanja/${p.id}" style="--boja:var(--trava)">▶ Pitanja</a>
    </div>`;
  const glavna = $('.scena-glavna', t);
  const stavke = $$('.recenice li', t);
  let citanje = 0;

  function animiraj(a) {
    glavna.className = 'scena-glavna';
    void glavna.offsetWidth;
    if (a) glavna.classList.add(a);
  }
  async function procitaj(od = 0, samoJednu = false) {
    const moje = ++citanje;
    for (let i = od; i < p.recenice.length; i++) {
      if (!ziv() || moje !== citanje) return;
      stavke.forEach((s, j) => s.classList.toggle('cita', j === i));
      animiraj(p.recenice[i][1]);
      await reci(p.recenice[i][0]);
      if (samoJednu) break;
      await pauza(350);
    }
    if (ziv() && moje === citanje) {
      stavke.forEach(s => s.classList.remove('cita'));
      $('.igraj', t).classList.add('zove');
    }
  }
  stavke.forEach((s, i) => $('button', s).addEventListener('click', () => procitaj(i, true)));
  $('.slusaj', t).addEventListener('click', () => procitaj(0));
  procitaj(0);
}

function pricaPitanja(id) {
  const p = PRICE.find(x => x.id === id);
  if (!p) return priceMeni();
  const pitanja = p.pitanja.map(q => ({
    pitaj: q.p,
    opcije: q.o.map((o, i) => typeof o === 'string'
      ? { e: o, tacno: i === q.t }
      : { boja: o.boja, rijec: o.ime, tacno: i === q.t }),
  }));
  kviz({ nazad: '#/prica/' + id, naslov: p.ime, kljuc: 'prica:' + id, pitanja, ponovo: () => pokreni(() => pricaPitanja(id)) });
}

/* ========== O10 Glasovi ========== */

function glasoviMeni() {
  meni({
    nazad: '#/', naslov: 'Glasovi', kolone: 3, stavke: [
      ...GLASOVI.map(g => ({ e: `<b class="slovo">${g.g}</b>`, ime: g.rijeci[0][1], href: '#/glas/' + encodeURIComponent(g.g), boja: g.boja })),
      { e: '🔤', ime: 'Prvi glas', href: '#/prvi-glas', boja: 'var(--sljiva)' },
      { e: '👏', ime: 'Slogovi', href: '#/slogovi', boja: 'var(--trava)' },
    ],
  });
}

function oznaciGlas(tekst, g) {
  const obrazac = { L: 'l(?!j)', N: 'n(?!j)', D: 'd(?!ž)' }[g] || g.toLowerCase();
  return html(tekst).replace(new RegExp(obrazac, 'gi'), m => `<b class="ist">${m}</b>`);
}

function glasVjezba(g) {
  const G = GLASOVI.find(x => x.g === g);
  if (!G) return glasoviMeni();
  const t = ekran({ nazad: '#/glasovi', naslov: 'Glas ' + g, klasa: 'glas-ekran' });
  t.style.setProperty('--glas-boja', G.boja);
  const ziv = sesijaZiva();
  let i = 0, karta = 0;
  snimac.ocisti();

  function prikazi() {
    const moja = ++karta;
    const [e, r, rec] = G.rijeci[i];
    t.innerHTML = `<div class="tacke">${G.rijeci.map((_, j) => `<i class="${j < i ? 'puna' : ''}"></i>`).join('')}</div>
      <div class="glas-karta">
        <span class="glas-slovo">${g}</span>
        <button class="glas-em" aria-label="${html(r)}">${e}</button>
        <button class="glas-rijec">${oznaciGlas(r, g)}</button>
        <button class="glas-recenica">${oznaciGlas(rec, g)}</button>
      </div>
      <div class="glas-alati">
        ${snimac.podrzano() ? `<button class="dugme okruglo krug snimi" style="--boja:var(--paradajz)" aria-label="Snimi svoj glas">🎤</button>
        <button class="dugme okruglo krug pusti-me" style="--boja:var(--trava)" aria-label="Poslušaj sebe" disabled>▶</button>` : ''}
      </div>
      <div class="glas-nav">
        <button class="dugme okruglo prije" aria-label="Prethodna" ${i === 0 ? 'disabled' : ''}>‹</button>
        <button class="dugme siroko dalje" style="--boja:var(--more)" aria-label="Sljedeća">›</button>
      </div>`;
    const em = $('.glas-em', t);
    em.addEventListener('click', () => { em.classList.remove('skoci'); void em.offsetWidth; em.classList.add('skoci'); reci(r); });
    $('.glas-rijec', t).addEventListener('click', () => reci(r, { brzina: 0.65 }));
    $('.glas-recenica', t).addEventListener('click', () => reci(rec));
    $('.prije', t).addEventListener('click', () => { snimac.zaustavi(); i--; prikazi(); });
    $('.dalje', t).addEventListener('click', () => {
      snimac.zaustavi();
      zabiljezi('glas-rijec:' + g);
      i++;
      if (i < G.rijeci.length) prikazi();
      else { snimac.ocisti(); zavrsi(t, { kljuc: 'glas:' + g, nazad: '#/glasovi', ponovo: () => pokreni(() => glasVjezba(g)) }); }
    });

    const snimi = $('.snimi', t), pustiMe = $('.pusti-me', t);
    if (snimi) {
      snimi.addEventListener('click', async () => {
        if (snimac.snima()) { snimac.zaustavi(); return; }
        try {
          snimi.classList.add('snima'); snimi.textContent = '■';
          const url = await snimac.snimi(6000);
          if (!ziv() || moja !== karta) return;
          snimi.classList.remove('snima'); snimi.textContent = '🎤';
          if (url) { pustiMe.disabled = false; await snimac.pusti(url); }
        } catch (err) {
          snimi.classList.remove('snima'); snimi.textContent = '🎤';
          snimi.disabled = true;
          t.insertAdjacentHTML('beforeend', '<p class="napomena">Mikrofon nije dozvoljen. Uključi ga u Postavke, Safari, Mikrofon.</p>');
        }
      });
      pustiMe.addEventListener('click', () => snimac.pusti());
    }

    (async () => {
      await reci(r);
      if (!ziv() || moja !== karta) return;
      await pauza(450);
      if (!ziv() || moja !== karta) return;
      reci(rec);
    })();
  }
  prikazi();
}

/* ========== O8 Prvi glas ========== */

function prviGlas(r) {
  const w = r.toLowerCase();
  for (const d of ['lj', 'nj', 'dž']) if (w.startsWith(d)) return d;
  return w[0];
}

function prviGlasKviz() {
  const sve = new Map();
  KATEGORIJE.forEach(k => k.rijeci.forEach(([e, r]) => sve.set(r, e)));
  GLASOVI.forEach(g => g.rijeci.forEach(([e, r]) => sve.set(r, e)));
  const rijeci = [...sve].filter(([r]) => !r.includes(' ') && !r.includes('-')).map(([r, e]) => ({ r, e, g: prviGlas(r) }));
  const grupe = {};
  rijeci.forEach(x => (grupe[x.g] = grupe[x.g] || []).push(x));
  const glasovi = Object.keys(grupe).filter(g => new Set(grupe[g].map(x => x.e)).size >= 2 && !'aeiou'.includes(g));

  const pitanja = uzmi(glasovi, 5).map(g => {
    const [primjer, odgovor] = uzmi(grupe[g].filter((x, i, a) => a.findIndex(y => y.e === x.e) === i), 2);
    const drugi = uzmi(rijeci.filter(x => x.g !== g && x.e !== odgovor.e && x.e !== primjer.e), 2);
    const S = g[0].toUpperCase() + g.slice(1);
    return {
      pitaj: `Šta počinje kao ${primjer.r}?`,
      prikaz: `<div class="prvi-glas"><span class="veliko-slovo">${S}</span><span class="primjer">${primjer.e}</span></div>`,
      opcije: [{ e: odgovor.e, tacno: true, rijec: odgovor.r }, ...drugi.map(x => ({ e: x.e, rijec: x.r }))],
      poslije: () => reci(`${pohvala()} ${primjer.r}, ${odgovor.r}.`),
    };
  });
  kviz({ nazad: '#/glasovi', naslov: 'Prvi glas', kljuc: 'prvi-glas', pitanja, ponovo: () => pokreni(prviGlasKviz) });
}

/* ========== O9 Slogovi ========== */

function slogoviIgra() {
  const t = ekran({ nazad: '#/glasovi', naslov: 'Slogovi', klasa: 'slogovi-ekran' });
  const ziv = sesijaZiva();
  const po = n => SLOGOVI.filter(x => x[1].split('-').length === n);
  const rijeci = [...uzmi(po(1), 1), ...uzmi(po(2), 2), ...uzmi(po(3), 2), ...uzmi(po(4), 1)];
  let i = 0;

  function prikazi() {
    const [e, s] = rijeci[i];
    const slogovi = s.split('-');
    const rijec = slogovi.join('');
    t.innerHTML = `<div class="tacke">${rijeci.map((_, j) => `<i class="${j < i ? 'puna' : ''}"></i>`).join('')}</div>
      <div class="slog-karta">
        <button class="slog-em">${e}</button>
        <div class="slog-rijec">${slogovi.map(x => `<span>${html(x)}</span>`).join('')}</div>
        <div class="krugovi">${'<i></i>'.repeat(5)}</div>
      </div>
      <div class="slog-dugmad">
        <button class="dugme okruglo slusaj" aria-label="Poslušaj">🔊</button>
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
        $$('.tacke i', t)[i].classList.add('puna');
        await pokazi();
        if (!ziv()) return;
        await reci(pohvala());
        if (!ziv()) return;
        await pauza(400);
        i++;
        if (i < rijeci.length) prikazi();
        else zavrsi(t, { kljuc: 'slogovi', nazad: '#/glasovi', ponovo: () => pokreni(slogoviIgra) });
      } else {
        zvuk.netacno();
        await reci('Slušaj.');
        await pokazi();
        if (!ziv()) return;
        await pauza(300);
        ocisti();
        $('.slog-rijec', t).classList.remove('rastavljeno');
        tapovi = 0;
        await reci('Sada ti.');
        zakljucano = false;
      }
    }

    bubanj.addEventListener('pointerdown', () => {
      if (zakljucano) return;
      if (tapovi < krugovi.length) krugovi[tapovi].className = 'pun';
      tapovi++;
      zvuk.pljesak();
      clearTimeout(tajmer);
      tajmer = setTimeout(provjeri, 1500);
    });
    $('.slusaj', t).addEventListener('click', () => reci(rijec));
    $('.slog-em', t).addEventListener('click', () => reci(rijec));

    (async () => {
      await reci(rijec);
      if (!ziv()) return;
      if (i === 0) await reci('Pljesni za svaki slog.');
      if (ziv()) zakljucano = false;
    })();
  }
  prikazi();
}

/* ========== Mozgalice ========== */

function mozgaliceMeni() {
  meni({
    nazad: '#/', naslov: 'Mozgalice', kolone: 3, stavke: [
      { e: '🥕', ime: 'Nahrani', href: '#/nahrani' },
      { e: '🃏', ime: 'Parovi', href: '#/parovi' },
      { e: '👤', ime: 'Sjene', href: '#/sjene' },
      { e: '🐰', ime: 'Ko šta jede', href: '#/spoji/hrana' },
      { e: '🧦', ime: 'Šta ide zajedno', href: '#/spoji/zajedno' },
      { e: '🔍', ime: 'Pronađi sve', href: '#/pronadji-sve' },
      { e: '🤔', ime: 'Šta ne pripada', href: '#/ne-pripada' },
      { e: '🔁', ime: 'Dovrši niz', href: '#/niz' },
      { e: '🔢', ime: 'Brojanje', href: '#/brojanje' },
      { e: '✏️', ime: 'Prati liniju', href: '#/prati' },
    ],
  });
}

/* --- Memorija (parovi) --- */
function parovi() {
  const t = ekran({ nazad: '#/mozgalice', naslov: 'Parovi', klasa: 'parovi-ekran' });
  const nivo = Math.min(2, Math.floor((napredak.vjezbe.parovi || 0) / 2));
  const brojParova = [3, 4, 6][nivo];
  const kat = nasumicno(KATEGORIJE.filter(k => k.rijeci.length >= 8));
  const izbor = uzmi(kat.rijeci, brojParova);
  const karte = promijesaj([...izbor, ...izbor]);
  t.innerHTML = `<div class="karte" style="--kolone:${[3, 4, 4][nivo]}">${karte.map(([e, r]) => `
    <button class="karta" data-r="${html(r)}"><span class="nalicje"></span><span class="lice">${e}</span></button>`).join('')}</div>`;
  reci('Pronađi dvije iste slike.');
  let otvorene = [], zakljucano = false, nadjeno = 0;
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
      setTimeout(() => { a.classList.add('nadjena'); b.classList.add('nadjena'); zvuk.tacno(); }, 300);
      nadjeno++;
      if (nadjeno === brojParova) setTimeout(() => zavrsi(t, { kljuc: 'parovi', nazad: '#/mozgalice', ponovo: () => pokreni(parovi) }), 1100);
    } else {
      zakljucano = true;
      setTimeout(() => { a.classList.remove('otvorena'); b.classList.remove('otvorena'); zakljucano = false; }, 1100);
    }
  }));
}

/* --- Sjene --- */
function sjene() {
  const kat = KATEGORIJE.filter(k => ['zivotinje', 'voce', 'vozila', 'igracke'].includes(k.id));
  const pitanja = Array.from({ length: 5 }, () => {
    const k = nasumicno(kat);
    const [cilj, ...ostali] = uzmi(k.rijeci, 3);
    return {
      pitaj: 'Čija je ovo sjena?',
      prikaz: `<div class="sjena">${cilj[0]}</div>`,
      opcije: [{ e: cilj[0], tacno: true, rijec: cilj[1] }, ...ostali.map(([e, r]) => ({ e, rijec: r }))],
      poslije: (b, vrh) => { $('.sjena', vrh).classList.add('otkrivena'); return reci(pohvala() + ' ' + cilj[1] + '.'); },
    };
  });
  kviz({ nazad: '#/mozgalice', naslov: 'Sjene', kljuc: 'sjene', pitanja, ponovo: () => pokreni(sjene) });
}

/* --- Spoji parove linijom --- */
function spoji(id) {
  const s = PAROVI_SPOJI[id];
  if (!s) return mozgaliceMeni();
  const t = ekran({ nazad: '#/mozgalice', naslov: s.ime, klasa: 'spoji-ekran' });
  const parovi = uzmi(s.parovi, 4);
  const desno = promijesaj(parovi.map(p => p[1]));
  t.innerHTML = `<div class="spoji">
      <svg class="spoji-linije"></svg>
      <div class="kolona">${parovi.map(([a], i) => `<button class="opcija" data-strana="l" data-i="${i}"><span class="em">${a}</span></button>`).join('')}</div>
      <div class="kolona">${desno.map(b => `<button class="opcija" data-strana="d" data-i="${parovi.findIndex(p => p[1] === b)}"><span class="em">${b}</span></button>`).join('')}</div>
    </div>`;
  const svg = $('.spoji-linije', t);
  const spojeni = [];
  let izabran = null;

  function nacrtaj() {
    const okvir = $('.spoji', t).getBoundingClientRect();
    svg.innerHTML = spojeni.map(([l, d], k) => {
      const a = l.getBoundingClientRect(), b = d.getBoundingClientRect();
      const boja = ['#F2453D', '#2F6FE0', '#2EAA4F', '#9B5BD6'][k % 4];
      return `<line x1="${a.right - okvir.left - 6}" y1="${a.top + a.height / 2 - okvir.top}" x2="${b.left - okvir.left + 6}" y2="${b.top + b.height / 2 - okvir.top}" stroke="${boja}"/>
        <circle cx="${a.right - okvir.left - 6}" cy="${a.top + a.height / 2 - okvir.top}" r="7" fill="${boja}"/>
        <circle cx="${b.left - okvir.left + 6}" cy="${b.top + b.height / 2 - okvir.top}" r="7" fill="${boja}"/>`;
    }).join('');
  }

  $$('.opcija', t).forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('tacno')) return;
    if (!izabran || izabran.dataset.strana === b.dataset.strana) {
      $$('.opcija.izabrano', t).forEach(x => x.classList.remove('izabrano'));
      izabran = b;
      b.classList.add('izabrano');
      zvuk.klik();
      return;
    }
    if (izabran.dataset.i === b.dataset.i) {
      const [l, d] = izabran.dataset.strana === 'l' ? [izabran, b] : [b, izabran];
      l.classList.remove('izabrano'); l.classList.add('tacno'); d.classList.add('tacno');
      spojeni.push([l, d]);
      nacrtaj();
      zvuk.tacno();
      izabran = null;
      if (spojeni.length === parovi.length) setTimeout(() => zavrsi(t, { kljuc: 'spoji', nazad: '#/mozgalice', ponovo: () => pokreni(() => spoji(id)) }), 1200);
      else reci(pohvala());
    } else {
      b.classList.remove('pogresno'); void b.offsetWidth; b.classList.add('pogresno');
      setTimeout(() => b.classList.remove('pogresno'), 600);
      zvuk.netacno();
      reci('Pokušaj ponovo.');
    }
  }));
  const naResize = () => { if (t.isConnected) nacrtaj(); else window.removeEventListener('resize', naResize); };
  window.addEventListener('resize', naResize);
  reci(s.pitaj);
}

/* --- Pronađi sve --- */
function pronadjiSve() {
  const k = nasumicno(KATEGORIJE.filter(x => x.svi));
  const t = ekran({ nazad: '#/mozgalice', naslov: 'Pronađi sve', klasa: 'pronadji-ekran' });
  const mojiE = new Set(k.rijeci.map(x => x[0]));
  const ciljevi = uzmi(k.rijeci, 4);
  const ostali = uzmi(KATEGORIJE.filter(x => x !== k).flatMap(x => x.rijeci).filter(x => !mojiE.has(x[0])), 5);
  const sve = promijesaj([...ciljevi.map(x => [...x, true]), ...ostali.map(x => [...x, false])]);
  t.innerHTML = `${vodic(k.svi)}
    <div class="opcije" style="--kolone:3">${sve.map(([e, r, c], i) => `<button class="opcija" data-i="${i}"><span class="em">${e}</span></button>`).join('')}</div>`;
  let nadjeno = 0;
  $('.vodic-maskota', t).addEventListener('click', () => reci(k.svi));
  $$('.opcija', t).forEach(b => b.addEventListener('click', () => {
    const [, r, c] = sve[b.dataset.i];
    if (b.classList.contains('tacno') || b.classList.contains('pogresno')) return;
    if (c) {
      b.classList.add('tacno'); zvuk.tacno(); iskreNa(b); radost(); nadjeno++;
      if (nadjeno === ciljevi.length) { reci(r); setTimeout(() => zavrsi(t, { kljuc: 'pronadji-sve', nazad: '#/mozgalice', ponovo: () => pokreni(pronadjiSve) }), 900); }
      else reci(r);
    } else {
      b.classList.add('pogresno'); zvuk.netacno(); hmm(); reci(`${r}. ${k.nije}`);
    }
  }));
  reci(k.svi);
}

/* --- Šta ne pripada --- */
function nePripada() {
  const kat = KATEGORIJE.filter(x => x.svi);
  const pitanja = Array.from({ length: 5 }, () => {
    const [a, b] = uzmi(kat, 2);
    const aE = new Set(a.rijeci.map(x => x[0]));
    const tri = uzmi(a.rijeci, 3);
    const uljez = nasumicno(b.rijeci.filter(x => !aE.has(x[0])));
    return {
      pitaj: 'Šta ne pripada ovdje?',
      kolone: 2,
      opcije: [{ e: uljez[0], tacno: true, rijec: uljez[1] }, ...tri.map(([e, r]) => ({ e, rijec: r }))],
      poslije: () => reci(`${pohvala()} ${uljez[1]}. ${a.nije.replace('To nije', 'Ovo nije')}`),
    };
  });
  kviz({ nazad: '#/mozgalice', naslov: 'Šta ne pripada', kljuc: 'ne-pripada', pitanja, ponovo: () => pokreni(nePripada) });
}

/* --- Dovrši niz --- */
function niz() {
  const obrasci = ['AB', 'AB', 'AAB', 'ABB', 'ABC'];
  const izvor = [...KATEGORIJE[0].rijeci, ...KATEGORIJE[1].rijeci].map(x => x[0]);
  const pitanja = obrasci.map(o => {
    const slova = [...new Set(o)];
    const em = Object.fromEntries(slova.map((s, i, a) => [s, null]));
    uzmi(izvor, slova.length).forEach((e, i) => { em[slova[i]] = e; });
    const duzina = o.length === 2 ? 6 : o.length * 2 + 1;
    const red = Array.from({ length: duzina }, (_, i) => em[o[i % o.length]]);
    const odgovor = red.pop();
    const drugi = uzmi([...new Set([...Object.values(em), ...uzmi(izvor, 3)])].filter(e => e !== odgovor), 2);
    return {
      pitaj: 'Šta dolazi sljedeće?',
      prikaz: `<div class="niz">${red.map(e => `<span>${e}</span>`).join('')}<span class="upitnik">?</span></div>`,
      opcije: [{ e: odgovor, tacno: true }, ...drugi.map(e => ({ e }))],
      poslije: (b, vrh) => { const u = $('.upitnik', vrh); u.textContent = odgovor; u.classList.add('popunjen'); return reci(pohvala()); },
    };
  });
  kviz({ nazad: '#/mozgalice', naslov: 'Dovrši niz', kljuc: 'niz', pitanja, ponovo: () => pokreni(niz) });
}

/* --- Brojanje --- */
const BROJEVI = ['jedan', 'dva', 'tri', 'četiri', 'pet', 'šest', 'sedam'];
function brojanje() {
  const maks = (napredak.vjezbe.brojanje || 0) >= 3 ? 7 : 5;
  const izvor = [...KATEGORIJE[0].rijeci, ...KATEGORIJE[1].rijeci, ...KATEGORIJE[4].rijeci].map(x => x[0]);
  const brojevi = promijesaj(Array.from({ length: maks }, (_, i) => i + 1)).slice(0, 5);
  const pitanja = brojevi.map(n => {
    const e = nasumicno(izvor);
    const drugi = uzmi(Array.from({ length: maks }, (_, i) => i + 1).filter(x => x !== n), 2);
    return {
      pitaj: 'Koliko ih ima? Prebroji.',
      prikaz: `<div class="brojanje">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`,
      opcije: [{ broj: n, tacno: true }, ...drugi.map(x => ({ broj: x }))],
      poslije: async (b, vrh) => {
        const stvari = $$('.brojanje span', vrh);
        for (let k = 0; k < n; k++) {
          stvari[k].classList.add('broji');
          await reci(BROJEVI[k], { brzina: 0.9 });
        }
        await reci(pohvala());
      },
    };
  });
  kviz({ nazad: '#/mozgalice', naslov: 'Brojanje', kljuc: 'brojanje', pitanja, ponovo: () => pokreni(brojanje) });
}

/* --- Prati liniju prstom --- */
function prati() {
  const t = ekran({ nazad: '#/mozgalice', naslov: 'Prati liniju', klasa: 'prati-ekran' });
  const ziv = sesijaZiva();
  const redoslijed = uzmi(LINIJE.map((_, i) => i), 4).sort((a, b) => a - b);
  let i = 0;

  function prikazi() {
    const [d, poc, kraj, poruka] = LINIJE[redoslijed[i]];
    t.innerHTML = `<div class="tacke">${redoslijed.map((_, j) => `<i class="${j < i ? 'puna' : ''}"></i>`).join('')}</div>
      ${vodic(poruka)}
      <div class="prati-okvir"><svg viewBox="0 0 300 300" class="prati">
        <path class="put" d="${d}"/><path class="vodilja" d="${d}"/>
        <polyline class="trag" points=""/>
        <text class="kraj-em" text-anchor="middle" dominant-baseline="central">${kraj}</text>
        <text class="poc-em" text-anchor="middle" dominant-baseline="central">${poc}</text>
      </svg></div>`;
    const svg = $('svg', t);
    const put = $('.vodilja', svg);
    const duzina = put.getTotalLength();
    const uzorci = [];
    for (let s = 0; s <= duzina; s += 6) uzorci.push(put.getPointAtLength(s));
    const pokriveno = new Uint8Array(uzorci.length);
    const pocetak = put.getPointAtLength(0), zavrsetak = put.getPointAtLength(duzina);
    const pocEm = $('.poc-em', svg), krajEm = $('.kraj-em', svg);
    pocEm.setAttribute('x', pocetak.x); pocEm.setAttribute('y', pocetak.y);
    krajEm.setAttribute('x', zavrsetak.x); krajEm.setAttribute('y', zavrsetak.y);
    const trag = $('.trag', svg);
    let tacke = [], crta = false, gotovo = false;

    const uSvg = e => {
      const r = svg.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * 300, y: (e.clientY - r.top) / r.height * 300 };
    };
    function oznaci(p) {
      uzorci.forEach((u, k) => { if (!pokriveno[k] && Math.hypot(u.x - p.x, u.y - p.y) < 26) pokriveno[k] = 1; });
    }
    svg.addEventListener('pointerdown', e => {
      if (gotovo) return;
      e.preventDefault();
      svg.setPointerCapture(e.pointerId);
      crta = true;
      const p = uSvg(e);
      tacke.push(p); oznaci(p);
    });
    svg.addEventListener('pointermove', e => {
      if (!crta || gotovo) return;
      let lista = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (!lista.length) lista = [e];
      lista.forEach(x => { const p = uSvg(x); tacke.push(p); oznaci(p); });
      trag.setAttribute('points', tacke.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
      const posto = pokriveno.reduce((a, b) => a + b, 0) / pokriveno.length;
      if (posto > 0.9 && pokriveno[pokriveno.length - 1]) uspjeh();
    });
    const pusti = () => { crta = false; };
    svg.addEventListener('pointerup', pusti);
    svg.addEventListener('pointercancel', pusti);

    async function uspjeh() {
      gotovo = true;
      crta = false;
      zvuk.tacno();
      const start = performance.now(), traje = 1200;
      await new Promise(res => {
        setTimeout(res, traje + 400); // rezerva ako animacija ne krene
        const korak = now => {
          const k = Math.min(1, (now - start) / traje);
          const p = put.getPointAtLength(k * duzina);
          pocEm.setAttribute('x', p.x); pocEm.setAttribute('y', p.y);
          if (k < 1 && ziv()) requestAnimationFrame(korak); else res();
        };
        requestAnimationFrame(korak);
      });
      if (!ziv()) return;
      krajEm.classList.add('skoci-svg');
      await reci(pohvala());
      if (!ziv()) return;
      i++;
      if (i < redoslijed.length) prikazi();
      else zavrsi(t, { kljuc: 'prati', nazad: '#/mozgalice', ponovo: () => pokreni(prati) });
    }
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    reci(poruka);
  }
  prikazi();
}

/* --- Nahrani životinju (prevlačenje) --- */
function nahrani() {
  const t = ekran({ nazad: '#/mozgalice', naslov: 'Nahrani', klasa: 'nahrani-ekran' });
  const ziv = sesijaZiva();
  const red = uzmi(HRANJENJE, 5);
  let i = 0;

  function prikazi() {
    const [zE, ime, hE, hRec] = red[i];
    const pitanje = `Šta ${ime} jede?`;
    const ostali = uzmi(HRANJENJE.filter(x => x[2] !== hE), 2).map(x => x[2]);
    t.innerHTML = `<div class="tacke">${red.map((_, j) => `<i class="${j < i ? 'puna' : ''}"></i>`).join('')}</div>
      ${vodic(pitanje)}
      <div class="pozornica"><div class="zivotinja"><span class="z-em">${zE}</span><span class="z-bubble"></span></div></div>
      <div class="pladanj">${promijesaj([hE, ...ostali]).map(e => `<div class="hrana" data-e="${e}">${e}</div>`).join('')}</div>`;
    const zivotinja = $('.zivotinja', t);
    const balon = $('.z-bubble', t);
    $('.vodic-maskota', t).addEventListener('click', () => reci(pitanje));
    $$('.hrana', t).forEach(h => prevuci(h, {
      mete: () => [zivotinja],
      kadPusti: async (meta, klon) => {
        if (h.dataset.e === hE) {
          $$('.hrana', t).forEach(x => { x.dataset.zakljucano = '1'; });
          await upadni(klon, zivotinja);
          zivotinja.classList.remove('jede'); void zivotinja.offsetWidth; zivotinja.classList.add('jede');
          balon.textContent = 'njam njam';
          zvuk.njam();
          iskreNa(zivotinja, { znakovi: ['💖', '✨', '⭐'], broj: 14 });
          radost();
          $$('.tacke i', t)[i].classList.add('puna');
          (async () => {
            await reci(`Njam, njam! ${ime[0].toUpperCase() + ime.slice(1)} jede ${hRec}.`);
            if (!ziv()) return;
            await pauza(500);
            if (!ziv()) return;
            i++;
            if (i < red.length) prikazi();
            else zavrsi(t, { kljuc: 'nahrani', nazad: '#/mozgalice', ponovo: () => pokreni(nahrani) });
          })();
          return true;
        }
        zivotinja.classList.remove('neće'); void zivotinja.offsetWidth; zivotinja.classList.add('neće');
        balon.textContent = 'bljak';
        zvuk.bljak();
        hmm();
        reci(`${ime[0].toUpperCase() + ime.slice(1)} to ne jede.`);
        return false;
      },
    }));
    reci(i === 0 ? `Životinje su gladne! ${pitanje} Odvuci hranu do njega.` : pitanje);
  }
  prikazi();
}
