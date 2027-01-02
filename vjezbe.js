'use strict';
// All exercises: words, stories, sounds, syllables and brain teasers.

/* ========== Quiz: a question and a few pictures to choose from ==========
   pitanja: [{ pitaj, prikaz?, opcije:[{e|boja|broj, tacno, rijec, zna?}], poslije?(button), kolone?, zna? }]
   zna is the knowledge key (ucenje.js) of the question, and on an option the name of what the child confused it with. */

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
    const p = pitanja[i];
    // Only the first attempt counts as knowledge.
    if (p.zna && !p.upamceno) { p.upamceno = true; upamti(p.zna, !!o.tacno, o.zna); }
    if (!o.tacno) {
      b.classList.add('pogresno');
      zvuk.netacno();
      greska();
      reci(o.rijec ? `${toJe(o.rijec)} Pokušaj ponovo.` : 'Pokušaj ponovo.');
      return;
    }
    zakljucano = true;
    b.classList.add('tacno');
    zvuk.tacno();
    iskreNa(b);
    radost();
    $$('.tacke i', t)[i].classList.add('puna');
    if (p.poslije) await p.poslije(b, vrh);
    else await reci(o.rijec ? pohvalaSa(o.rijec) : pohvala());
    if (!ziv()) return;
    await pauza(350);
    if (!ziv()) return;
    i++;
    if (i < pitanja.length) prikaziPitanje();
    else zavrsi(t, { kljuc, ponovo, nazad });
  }

  prikaziPitanje();
}

/* ========== Words: explore and find ========== */

function pronadji(id) {
  const k = KATEGORIJE.find(x => x.id === id);
  if (!k) return rijeciMeni();
  const brojOpcija = [3, 4, 4][tezina('pronadji') - 1];
  const pitanja = uzmiPoZnanju(k.rijeci, 5, x => 'rijec:' + x[1]).map(([e, r]) => {
    const ostali = uzmiSlicne('rijec:' + r, k.rijeci.filter(x => x[1] !== r), brojOpcija - 1, x => x[1]);
    return {
      pitaj: gdje(r),
      zna: 'rijec:' + r,
      opcije: [{ e, tacno: true, rijec: r }, ...ostali.map(([e2, r2]) => ({ e: e2, rijec: r2, zna: r2 }))],
    };
  });
  kviz({ nazad: '#/rijeci/' + id, naslov: k.ime, kljuc: 'pronadji', pitanja, ponovo: () => pokreni(() => pronadji(id)) });
}

/* ========== Stories ========== */

function pricaPitanja(id) {
  const p = PRICE.find(x => x.id === id);
  if (!p) return priceMeni();
  const pitanja = p.pitanja.map(q => ({
    pitaj: q.p,
    opcije: q.o.map((o, i) => typeof o === 'string'
      ? { e: o, tacno: i === q.t }
      : typeof o === 'number' ? { broj: o, tacno: i === q.t }
        : { boja: o.boja, rijec: o.ime, tacno: i === q.t }),
  }));
  kviz({ nazad: '#/prica/' + id, naslov: p.ime, kljuc: 'prica:' + id, pitanja, ponovo: () => pokreni(() => pricaPitanja(id)) });
}

/* ========== Sounds ========== */

function oznaciGlas(tekst, g) {
  const obrazac = { L: 'l(?!j)', N: 'n(?!j)', D: 'd(?!ž)' }[g] || g.toLowerCase();
  return html(tekst).replace(new RegExp(obrazac, 'gi'), m => `<b class="ist">${m}</b>`);
}

/* ========== First sound ========== */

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

  const pitanja = uzmiPoZnanju(glasovi, 5, g => 'glas:' + g).map(g => {
    const [primjer, odgovor] = uzmi(grupe[g].filter((x, i, a) => a.findIndex(y => y.e === x.e) === i), 2);
    const drugi = uzmiSlicne('glas:' + g, rijeci.filter(x => x.g !== g && x.e !== odgovor.e && x.e !== primjer.e), 2, x => x.g);
    const S = g[0].toUpperCase() + g.slice(1);
    return {
      pitaj: `${veliko(primjer.r)}. Šta još počinje tako?`,
      prikaz: `<div class="prvi-glas"><span class="veliko-slovo">${S}</span><span class="primjer">${primjer.e}</span></div>`,
      opcije: [{ e: odgovor.e, tacno: true, rijec: odgovor.r }, ...drugi.map(x => ({ e: x.e, rijec: x.r, zna: x.g }))],
      zna: 'glas:' + g,
      poslije: () => reci(`${pohvalaSa(odgovor.r)} Počinju isto.`),
    };
  });
  kviz({ nazad: '#/glasovi-sve', naslov: 'Prvi glas', kljuc: 'prvi-glas', pitanja, ponovo: () => pokreni(prviGlasKviz) });
}

/* ========== Brain teasers ========== */

/* --- Shadows --- */
function sjene() {
  const kat = KATEGORIJE.filter(k => ['zivotinje', 'voce', 'vozila', 'igracke'].includes(k.id));
  const pitanja = Array.from({ length: 5 }, () => {
    const k = nasumicno(kat);
    const [cilj, ...ostali] = uzmi(k.rijeci, tezina('sjene') === 3 ? 4 : 3);
    return {
      pitaj: 'Čija je ovo sjena?',
      prikaz: `<div class="sjena">${cilj[0]}</div>`,
      opcije: [{ e: cilj[0], tacno: true, rijec: cilj[1] }, ...ostali.map(([e, r]) => ({ e, rijec: r }))],
      poslije: (b, vrh) => { $('.sjena', vrh).classList.add('otkrivena'); return reci(pohvalaSa(cilj[1])); },
    };
  });
  kviz({ nazad: '#/igre', naslov: 'Sjene', kljuc: 'sjene', pitanja, ponovo: () => pokreni(sjene) });
}

/* --- Find them all --- */
function pronadjiSve() {
  const k = nasumicno(KATEGORIJE.filter(x => x.svi));
  const t = ekran({ nazad: '#/igre', naslov: 'Pronađi sve', klasa: 'pronadji-ekran' });
  const mojiE = new Set(k.rijeci.map(x => x[0]));
  const tez = tezina('pronadji-sve');
  const ciljevi = uzmi(k.rijeci, [3, 4, 5][tez - 1]);
  const ostali = uzmi(KATEGORIJE.filter(x => x !== k).flatMap(x => x.rijeci).filter(x => !mojiE.has(x[0])), [3, 5, 7][tez - 1]);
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
      if (nadjeno === ciljevi.length) { reci(pohvalaSa(r)); setTimeout(() => zavrsi(t, { kljuc: 'pronadji-sve', nazad: '#/igre', ponovo: () => pokreni(pronadjiSve) }), 900); }
      else reci(pohvalaSa(r));
    } else {
      b.classList.add('pogresno'); zvuk.netacno(); greska(); reci(`${toJe(r)} ${k.nije}`);
    }
  }));
  reci(k.svi);
}

/* --- Odd one out --- */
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
      poslije: () => reci(`${pohvalaSa(uljez[1])} ${a.nije}`),
    };
  });
  kviz({ nazad: '#/igre', naslov: 'Šta ne pripada', kljuc: 'ne-pripada', pitanja, ponovo: () => pokreni(nePripada) });
}

/* --- Complete the pattern --- */
function niz() {
  const obrasci = [['AB', 'AB', 'AB', 'AAB', 'ABB'], ['AB', 'AB', 'AAB', 'ABB', 'ABC'], ['AAB', 'ABB', 'ABC', 'ABC', 'AABB']][tezina('niz') - 1];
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
  kviz({ nazad: '#/igre', naslov: 'Dovrši niz', kljuc: 'niz', pitanja, ponovo: () => pokreni(niz) });
}

/* --- Counting --- */
// Up to 15, because the biggest connect the dots picture (jelka) has 15 dots. Every number needs a recording.
const BROJEVI = ['jedan', 'dva', 'tri', 'četiri', 'pet', 'šest', 'sedam', 'osam', 'devet', 'deset', 'jedanaest', 'dvanaest', 'trinaest', 'četrnaest', 'petnaest'];
function brojanje() {
  const maks = [5, 7, 9][tezina('brojanje') - 1];
  const izvor = [...KATEGORIJE[0].rijeci, ...KATEGORIJE[1].rijeci, ...KATEGORIJE[4].rijeci].map(x => x[0]);
  const brojevi = uzmiPoZnanju(Array.from({ length: maks }, (_, i) => i + 1), 5, n => 'broj:' + n);
  const pitanja = brojevi.map(n => {
    const e = nasumicno(izvor);
    const drugi = uzmiSlicne('broj:' + n, Array.from({ length: maks }, (_, i) => i + 1).filter(x => x !== n), 2, x => x);
    return {
      pitaj: 'Koliko ih ima? Prebroji.',
      zna: 'broj:' + n,
      prikaz: `<div class="brojanje">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`,
      opcije: [{ broj: n, tacno: true }, ...drugi.map(x => ({ broj: x, zna: x }))],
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
  kviz({ nazad: '#/slova-sve', naslov: 'Brojanje', kljuc: 'brojanje', pitanja, ponovo: () => pokreni(brojanje) });
}

/* --- Feed the animal (dragging) --- */
function nahrani() {
  const t = ekran({ nazad: '#/igre', naslov: 'Nahrani', klasa: 'nahrani-ekran' });
  const ziv = sesijaZiva();
  const red = uzmi(HRANJENJE, 5);
  let i = 0;

  function prikazi() {
    const [zE, ime, hE, hRec] = red[i];
    const pitanje = `Šta ${ime} jede?`;
    const ostali = uzmi(HRANJENJE.filter(x => x[2] !== hE), tezina('nahrani') === 3 ? 3 : 2).map(x => x[2]);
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
            else zavrsi(t, { kljuc: 'nahrani', nazad: '#/igre', ponovo: () => pokreni(nahrani) });
          })();
          return true;
        }
        zivotinja.classList.remove('neće'); void zivotinja.offsetWidth; zivotinja.classList.add('neće');
        balon.textContent = 'bljak';
        zvuk.bljak();
        greska();
        reci(`${ime[0].toUpperCase() + ime.slice(1)} to ne jede.`);
        return false;
      },
    }));
    reci(i === 0 ? `Životinje su gladne! ${pitanje} Odvuci hranu do njega.` : pitanje);
  }
  prikazi();
}
