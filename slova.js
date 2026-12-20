'use strict';
// Pisanje slova prstom (N9) i Oblici i boje (N10).

/* ========== N9 Pisanje slova ========== */

// Potezi u koordinatama 0 do 100, redom kako se piše. [slovo, potezi, riječ, emoji]
const SLOVA_PISANJE = [
  ['I', ['M50 15 V85'], 'igla', '🪡', 1],
  ['L', ['M34 15 V85 H72'], 'lopta', '⚽', 1],
  ['T', ['M24 15 H76', 'M50 15 V85'], 'torta', '🎂', 1],
  ['H', ['M28 15 V85', 'M72 15 V85', 'M28 50 H72'], 'hljeb', '🍞', 1],
  ['V', ['M24 15 L50 85 L76 15'], 'voz', '🚂', 1],
  ['A', ['M50 15 L24 85', 'M50 15 L76 85', 'M35 60 H65'], 'avion', '✈️', 1],
  ['M', ['M22 85 V15 L50 56 L78 15 V85'], 'med', '🍯', 2],
  ['N', ['M28 85 V15 L72 85 V15'], 'nos', '👃', 2],
  ['Z', ['M26 15 H74 L26 85 H74'], 'zec', '🐰', 2],
  ['K', ['M30 15 V85', 'M72 15 L31 54 L74 85'], 'kuća', '🏠', 2],
  ['O', ['M50 15 C 18 15 18 85 50 85 C 82 85 82 15 50 15'], 'ovca', '🐑', 2],
  ['C', ['M74 27 C 62 10 24 12 24 50 C 24 88 62 90 74 73'], 'cvijet', '🌸', 2],
  ['U', ['M28 15 V56 C 28 94 72 94 72 56 V15'], 'uho', '👂', 2],
  ['S', ['M72 25 C 64 10 28 11 28 32 C 28 52 72 47 72 68 C 72 91 34 92 26 76'], 'sunce', '☀️', 3],
  ['J', ['M64 15 V63 C 64 93 30 93 28 69'], 'jabuka', '🍎', 3],
  ['D', ['M30 15 V85', 'M30 15 C 84 15 84 85 30 85'], 'drvo', '🌳', 3],
  ['P', ['M30 85 V15', 'M30 15 C 78 15 78 53 30 53'], 'pas', '🐶', 3],
  ['B', ['M30 85 V15', 'M30 15 C 72 15 72 50 30 50 C 79 50 79 85 30 85'], 'balon', '🎈', 3],
  ['R', ['M30 85 V15', 'M30 15 C 76 15 76 52 30 52 L72 85'], 'riba', '🐟', 3],
  ['G', ['M74 27 C 62 10 24 12 24 50 C 24 88 66 93 74 64 H54'], 'gljiva', '🍄', 3],
];
const BOJE_SLOVA = ['#F2453D', '#FF9A2E', '#2EAA4F', '#2F8FE0', '#9B5BD6', '#FF5A9E'];

// Tačke duž poteza (svakih 1.5 jedinica), da se prati napredak prsta.
function tackePoteza(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  const duzina = p.getTotalLength();
  const n = Math.max(2, Math.ceil(duzina / 1.5));
  return { duzina, tacke: Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(duzina * i / n); return [q.x, q.y]; }) };
}

function pisanje() {
  const t = ekran({ nazad: '#/slova-sve', naslov: 'Pišemo slova', klasa: 'pisanje-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('pisanje', [2, 5]);
  const slova = uzmi(SLOVA_PISANJE.filter(s => s[4] === tez), 3);
  let k = 0;

  function krug() {
    const [S, potezi, rijec, e] = slova[k];
    const boja = BOJE_SLOVA[(k * 2 + tez) % BOJE_SLOVA.length];
    const podaci = potezi.map(tackePoteza);
    t.innerHTML = `${tackeHtml(slova.length, k)}
      ${vodic(`Ovo je slovo ${S}. Kreni od zelene tačke i prati strelicu.`)}
      <div class="pisanje-karta" style="--boja:${boja}">
        <svg viewBox="0 0 100 100" class="pisanje-svg">
          <defs><linearGradient id="duga-slovo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F2453D"/><stop offset=".25" stop-color="#FF9A2E"/><stop offset=".5" stop-color="#FFC93B"/>
            <stop offset=".75" stop-color="#2EAA4F"/><stop offset="1" stop-color="#2F8FE0"/></linearGradient></defs>
          ${potezi.map(d => `<path class="p-staza" d="${d}"/>`).join('')}
          ${potezi.map(d => `<path class="p-vodilja" d="${d}"/>`).join('')}
          ${potezi.map((d, i) => `<path class="p-gotovo" data-i="${i}" d="${d}" stroke-dasharray="${podaci[i].duzina} ${podaci[i].duzina}" stroke-dashoffset="${podaci[i].duzina}"/>`).join('')}
          <g class="p-start"><circle r="6"/><path class="p-strelica" d="M-3 -3.4 L4 0 L-3 3.4 Z"/></g>
          <text class="p-broj"></text>
        </svg>
        <span class="p-slika">${e}</span>
      </div>`;
    const svg = $('.pisanje-svg', t), start = $('.p-start', t), broj = $('.p-broj', t);
    const gotovi = $$('.p-gotovo', t);
    let potez = 0, idx = 0, crta = false, gotovo = false;

    function pokaziStart() {
      const T = podaci[potez].tacke;
      const [x, y] = T[idx], [x2, y2] = T[Math.min(idx + 3, T.length - 1)];
      const ugao = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
      start.setAttribute('transform', `translate(${x} ${y})`);
      start.querySelector('.p-strelica').setAttribute('transform', `rotate(${ugao})`);
      start.classList.toggle('crta', crta);
      if (potezi.length > 1 && idx === 0) {
        broj.textContent = potez + 1;
        broj.setAttribute('x', Math.max(6, Math.min(94, x - 9)));
        broj.setAttribute('y', Math.max(8, Math.min(96, y - 6)));
      } else broj.textContent = '';
    }
    pokaziStart();

    const tacka = ev => {
      const b = svg.getBoundingClientRect();
      return [(ev.clientX - b.left) / b.width * 100, (ev.clientY - b.top) / b.height * 100];
    };
    function napredak(ev) {
      if (gotovo) return;
      const [x, y] = tacka(ev);
      const P = podaci[potez], T = P.tacke;
      // Prst smije ići naprijed do 14 tačaka (oko 20 jedinica), ne preko praznog.
      let naj = -1, d = 11;
      for (let j = idx; j < Math.min(T.length, idx + 14); j++) {
        const dj = Math.hypot(T[j][0] - x, T[j][1] - y);
        if (dj < d) { d = dj; naj = j; }
      }
      if (naj > idx) {
        if (Math.floor(naj / 8) > Math.floor(idx / 8)) ton(440 + naj * 4, 520 + naj * 4, 0.05, 'sine', 0.06);
        idx = naj;
        gotovi[potez].setAttribute('stroke-dashoffset', P.duzina * (1 - idx / (T.length - 1)));
      }
      if (idx >= T.length - 3) zavrsiPotez();
      else pokaziStart();
    }
    function zavrsiPotez() {
      gotovi[potez].setAttribute('stroke-dashoffset', 0);
      zvuk.pop();
      iskreNa(start, { broj: 5, daljina: 40 });
      potez++;
      idx = 0;
      crta = false;
      if (potez < potezi.length) { pokaziStart(); reci(`Sad ${['', 'druga', 'treća', 'četvrta'][potez] || 'sljedeća'} crta.`); return; }
      gotovSlovo();
    }

    svg.addEventListener('pointerdown', e => {
      if (gotovo) return;
      e.preventDefault();
      const [x, y] = tacka(e);
      const T = podaci[potez].tacke;
      if (Math.hypot(T[idx][0] - x, T[idx][1] - y) > 15) {
        skoci(start, 'zove-start');
        reci(idx === 0 ? 'Kreni od zelene tačke.' : 'Nastavi od zelene tačke.');
        return;
      }
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      crta = true;
      pokaziStart();
      const mic = ev => { if (ev.pointerId === e.pointerId) napredak(ev); };
      const stani = ev => {
        if (ev.pointerId !== e.pointerId) return;
        crta = false;
        if (!gotovo) pokaziStart();
        svg.removeEventListener('pointermove', mic); svg.removeEventListener('pointerup', stani); svg.removeEventListener('pointercancel', stani);
      };
      svg.addEventListener('pointermove', mic);
      svg.addEventListener('pointerup', stani);
      svg.addEventListener('pointercancel', stani);
    });
    $('.vodic-maskota', t).addEventListener('click', () => reci(`Slovo ${S}. Kreni od zelene tačke.`));

    async function gotovSlovo() {
      gotovo = true;
      start.style.display = 'none';
      broj.textContent = '';
      $('.pisanje-karta', t).classList.add('gotovo');
      zvuk.tacno();
      radost();
      iskreNa($('.pisanje-karta', t), { broj: 14, daljina: 120 });
      $$('.tacke i', t)[k].classList.add('puna');
      kaziUOblacicu(t, `${S} kao ${rijec}!`);
      await reci(`${pohvalaKratka()} Napisali smo slovo ${S}. ${S} kao ${rijec}.`);
      if (!ziv()) return;
      await pauza(700);
      if (!ziv()) return;
      k++;
      if (k < slova.length) krug();
      else zavrsi(t, { kljuc: 'pisanje', nazad: '#/slova-sve', ponovo: () => pokreni(pisanje) });
    }
    reci(k === 0 ? `Hajde da pišemo. Ovo je slovo ${S}. Kreni od zelene tačke i prati strelicu.` : `Slovo ${S}.`);
  }
  krug();
}

/* ========== N10 Oblici i boje ========== */

const OBLICI_BOJE = [
  { id: 'krug', rod: 'm', ime: 'krug', ak: 'krug', svg: '<circle cx="50" cy="50" r="38"/>' },
  { id: 'kvadrat', rod: 'm', ime: 'kvadrat', ak: 'kvadrat', svg: '<rect x="14" y="14" width="72" height="72" rx="6"/>' },
  { id: 'trokut', rod: 'm', ime: 'trougao', ak: 'trougao', svg: '<path d="M50 10 L90 86 L10 86 Z" stroke-linejoin="round"/>' },
  { id: 'srce', rod: 's', ime: 'srce', ak: 'srce', svg: '<path d="M50 86 C 18 64 8 46 14 30 C 20 14 42 12 50 28 C 58 12 80 14 86 30 C 92 46 82 64 50 86 Z"/>' },
  { id: 'zvijezda', rod: 'z', ime: 'zvijezda', ak: 'zvijezdu', svg: '<path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z" stroke-linejoin="round"/>' },
  { id: 'pravougaonik', rod: 'm', ime: 'pravougaonik', ak: 'pravougaonik', svg: '<rect x="8" y="26" width="84" height="48" rx="5"/>' },
];
// Pridjev boje po rodu: muški, srednji, ženski (akuzativ ženskog je -u).
const BOJE_OBLIKA = [
  { b: '#F2453D', m: 'crveni', zn: 'crvena', s: 'crveno', z: 'crvenu' },
  { b: '#2F6FE0', m: 'plavi', zn: 'plava', s: 'plavo', z: 'plavu' },
  { b: '#FFC21A', m: 'žuti', zn: 'žuta', s: 'žuto', z: 'žutu' },
  { b: '#2EAA4F', m: 'zeleni', zn: 'zelena', s: 'zeleno', z: 'zelenu' },
  { b: '#9B5BD6', m: 'ljubičasti', zn: 'ljubičasta', s: 'ljubičasto', z: 'ljubičastu' },
];
const oblikSvg = (o, boja, klasa = '') => `<svg class="oblik-svg ${klasa}" viewBox="0 0 100 100"><g fill="${boja}" stroke="rgb(0 0 0 / 0.12)" stroke-width="3">${o.svg}</g></svg>`;

function obliciIgra() {
  const t = ekran({ nazad: '#/slova-sve', naslov: 'Oblici i boje', klasa: 'oblici-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('oblici', [2, 5]);
  const dostupni = OBLICI_BOJE.slice(0, [4, 5, 6][tez - 1]);
  const brojOpcija = [3, 4, 6][tez - 1];
  const krugovi = 5; // 4 pitanja i na kraju slaganje u rupice
  let k = 0;

  function pitanje() {
    const o = nasumicno(dostupni), c = nasumicno(BOJE_OBLIKA);
    // Na prvom nivou se traži samo oblik, poslije oblik i boja.
    const saBojom = tez > 1;
    const opcije = [{ o, c }];
    let pokusaja = 0;
    while (opcije.length < brojOpcija && pokusaja++ < 200) {
      // Zbunjujuće opcije: ista boja drugi oblik, ili isti oblik druga boja.
      const x = Math.random() < 0.5 ? { o: nasumicno(dostupni), c } : { o, c: nasumicno(BOJE_OBLIKA) };
      if (!saBojom) x.o = nasumicno(dostupni.filter(d => d !== o)), x.c = nasumicno(BOJE_OBLIKA);
      const isto = opcije.some(y => y.o === x.o && (y.c === x.c || !saBojom));
      if (!isto && !(x.o === o && (x.c === c || !saBojom))) opcije.push(x);
    }
    const trazi = saBojom ? `Pronađi ${c[o.rod]} ${o.ak}.` : `Pronađi ${o.ak}.`;
    const kol = brojOpcija === 4 ? 2 : 3;
    t.innerHTML = `${tackeHtml(krugovi, k)}
      ${vodic(trazi)}
      <div class="opcije oblici-opcije" data-kolone="${kol}" style="--kolone:${kol}">${promijesaj(opcije).map(x => `<button class="opcija" data-o="${x.o.id}" data-c="${x.c.b}">${oblikSvg(x.o, x.c.b)}</button>`).join('')}</div>`;
    let zakljucano = false;
    $('.vodic-maskota', t).addEventListener('click', () => reci(trazi));
    $$('.oblici-opcije .opcija', t).forEach(b => b.addEventListener('click', async () => {
      if (zakljucano || b.classList.contains('pogresno')) return;
      const xo = OBLICI_BOJE.find(q => q.id === b.dataset.o), xc = BOJE_OBLIKA.find(q => q.b === b.dataset.c);
      const tacno = xo === o && (!saBojom || xc === c);
      if (!tacno) {
        b.classList.add('pogresno');
        zvuk.netacno();
        greska();
        zakljucano = true;
        await reci(`To je ${saBojom ? xc[xo.rod === 'z' ? 'zn' : xo.rod] || '' : ''} ${xo.ime}. ${trazi}`.replace('  ', ' '));
        if (ziv()) zakljucano = false;
        return;
      }
      zakljucano = true;
      b.classList.add('tacno');
      zvuk.tacno();
      iskreNa(b);
      radost();
      $$('.tacke i', t)[k].classList.add('puna');
      await reci(pohvalaSa(saBojom ? `${c[o.rod === 'z' ? 'zn' : o.rod]} ${o.ime}` : o.ime));
      if (!ziv()) return;
      await pauza(400);
      if (!ziv()) return;
      k++;
      if (k < krugovi - 1) pitanje(); else slaganje();
    }));
    reci(k === 0 ? `Hajde da učimo oblike. ${trazi}` : trazi);
  }

  // Zadnji krug: ubaci oblike u rupice.
  function slaganje() {
    const izbor = uzmi(dostupni, [3, 4, 4][tez - 1]);
    const boje = uzmi(BOJE_OBLIKA, izbor.length);
    const poruka = 'Ubaci svaki oblik u njegovu rupicu.';
    t.innerHTML = `${tackeHtml(krugovi, k)}
      ${vodic(poruka)}
      <div class="rupice" data-n="${izbor.length}">${promijesaj(izbor.map((o, i) => i)).map(i => `<div class="rupica" data-o="${izbor[i].id}">${oblikSvg(izbor[i], '#5B4A3A', 'rupa')}</div>`).join('')}</div>
      <div class="oblici-komadi">${izbor.map((o, i) => `<div class="stvar oblik-komad" data-o="${o.id}">${oblikSvg(o, boje[i].b)}</div>`).join('')}</div>`;
    const rupe = $$('.rupica', t);
    let ostalo = izbor.length;
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    $$('.oblik-komad', t).forEach(el => prevuci(el, {
      dodir: false,
      mete: () => rupe.filter(r => !r.classList.contains('puna')),
      kadPusti: async (meta, klon) => {
        const o = OBLICI_BOJE.find(q => q.id === el.dataset.o);
        if (meta.dataset.o !== el.dataset.o) {
          skoci(meta, 'odbij');
          zvuk.netacno();
          greska();
          reci(`${veliko(o.ime)} ne ide tu.`);
          return false;
        }
        el.dataset.zakljucano = '1';
        meta.classList.add('puna');
        await upadni(klon, meta);
        el.classList.add('spremljeno');
        meta.insertAdjacentHTML('beforeend', `<span class="u-rupi">${el.innerHTML}</span>`);
        zvuk.pop();
        iskreNa(meta, { broj: 8, daljina: 50 });
        ostalo--;
        if (ostalo) { reci(`${veliko(o.ime)}!`); return true; }
        (async () => {
          radost();
          $$('.tacke i', t)[k].classList.add('puna');
          await reci(`${pohvalaKratka()} Svi oblici su na svom mjestu.`);
          if (!ziv()) return;
          await pauza(500);
          if (ziv()) zavrsi(t, { kljuc: 'oblici', nazad: '#/slova-sve', ponovo: () => pokreni(obliciIgra) });
        })();
        return true;
      },
    }));
    reci(poruka);
  }
  pitanje();
}
