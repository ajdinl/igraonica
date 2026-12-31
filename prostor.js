'use strict';
// Spatial games: maze, connect the dots, where is it? (prepositions).

/* ========== Maze ========== */

const LAVIRINT_LIKOVI = [
  { lik: '🐰', cilj: '🥕', poruka: 'Pomozi zecu da dođe do mrkve.', kraj: 'Njam! Zeko je našao mrkvu!' },
  { lik: '🐭', cilj: '🧀', poruka: 'Pomozi mišu da dođe do sira.', kraj: 'Njam! Miš je našao sir!' },
  { lik: '🐝', cilj: '🌸', poruka: 'Pomozi pčelici da dođe do cvijeta.', kraj: 'Pčelica je našla cvijet!' },
  { lik: '🐶', cilj: '🦴', poruka: 'Pomozi psu da dođe do koske.', kraj: 'Av! Pas je našao kosku!' },
  { lik: '🐿️', cilj: '🌰', poruka: 'Pomozi vjeverici da dođe do lješnjaka.', kraj: 'Vjeverica je našla lješnjak!' },
  { lik: '🐻', cilj: '🍯', poruka: 'Pomozi medi da dođe do meda.', kraj: 'Njam! Meda je našao med!' },
];
const SMJEROVI = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left

// Perfect maze (a single route between any two cells), backtracking algorithm.
function napraviLavirint(K, R) {
  const c = Array.from({ length: K * R }, () => [0, 0, 0, 0]);
  const vid = new Set([0]), stog = [0];
  while (stog.length) {
    const i = stog[stog.length - 1], x = i % K, y = Math.floor(i / K);
    const n = SMJEROVI.map(([dx, dy], s) => [x + dx, y + dy, s]).filter(([a, b]) => a >= 0 && a < K && b >= 0 && b < R && !vid.has(b * K + a));
    if (!n.length) { stog.pop(); continue; }
    const [a, b, s] = nasumicno(n);
    const j = b * K + a;
    c[i][s] = 1; c[j][(s + 2) % 4] = 1;
    vid.add(j); stog.push(j);
  }
  return c;
}

function putLavirinta(c, K, od, doC) {
  const prije = new Map([[od, -1]]), red = [od];
  while (red.length) {
    const i = red.shift();
    if (i === doC) break;
    SMJEROVI.forEach(([dx, dy], s) => {
      if (!c[i][s]) return;
      const j = i + dx + dy * K;
      if (!prije.has(j)) { prije.set(j, i); red.push(j); }
    });
  }
  if (!prije.has(doC)) return null;
  const p = [];
  for (let i = doC; i !== -1; i = prije.get(i)) p.unshift(i);
  return p;
}

function lavirint() {
  const t = ekran({ nazad: '#/igre', naslov: 'Lavirint', klasa: 'lavirint-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('lavirint', [2, 5]);
  const velicine = [[[4, 5], [4, 6]], [[5, 6], [5, 7]], [[6, 7], [6, 8]]][tez - 1];
  const likovi = uzmi(LAVIRINT_LIKOVI, velicine.length);
  let k = 0;

  function krug() {
    const [K, R] = velicine[k], L = likovi[k];
    const c = napraviLavirint(K, R);
    const start = (R - 1) * K, cilj = K - 1;
    const centar = i => [(i % K) * 10 + 5, Math.floor(i / K) * 10 + 5];
    // Stars in dead ends (except start and goal).
    const slijepe = promijesaj(c.map((v, i) => i).filter(i => i !== start && i !== cilj && c[i].reduce((a, b) => a + b) === 1));
    const zvjezdice = new Set(slijepe.slice(0, Math.min(3, slijepe.length)));
    let staze = '';
    c.forEach((v, i) => {
      const [x, y] = centar(i);
      if (v[1]) staze += `M${x} ${y}h10`;
      if (v[2]) staze += `M${x} ${y}v10`;
    });
    // Small bushes for the hedge texture.
    let grm = '';
    for (let n = 0; n < K * R * 3; n++) grm += `<circle cx="${(Math.random() * K * 10).toFixed(1)}" cy="${(Math.random() * R * 10).toFixed(1)}" r="${(1 + Math.random() * 1.6).toFixed(1)}"/>`;
    const poz = i => `left:${((i % K) + 0.5) / K * 100}%;top:${(Math.floor(i / K) + 0.5) / R * 100}%`;
    t.innerHTML = `${tackeHtml(velicine.length, k)}
      ${vodic(L.poruka)}
      <div class="lavirint-okvir">
        <div class="lavirint" style="aspect-ratio:${K}/${R};width:min(100%, calc(54vh * ${(K / R).toFixed(3)}))">
          <svg viewBox="0 0 ${K * 10} ${R * 10}" preserveAspectRatio="none">
            <rect width="${K * 10}" height="${R * 10}" fill="#3E9B45"/>
            <g fill="#58BD5A" opacity=".7">${grm}</g>
            <path d="${staze}" stroke="#C99E5C" stroke-width="7" stroke-linecap="round" fill="none"/>
            <path d="${staze}" stroke="#F6E2B0" stroke-width="5.6" stroke-linecap="round" fill="none"/>
            <polyline class="trag" points="" fill="none" stroke="#FF8A3D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 3.2"/>
          </svg>
          ${[...zvjezdice].map(i => `<span class="lav-zvj" data-i="${i}" style="${poz(i)}">⭐</span>`).join('')}
          <span class="lav-cilj" style="${poz(cilj)}">${L.cilj}</span>
          <span class="lav-lik" style="${poz(start)}">${L.lik}</span>
        </div>
      </div>`;
    const polje = $('.lavirint', t), lik = $('.lav-lik', t), trag = $('.trag', t);
    const velicinaFonta = () => { const cw = polje.clientWidth / K; polje.style.setProperty('--celija', cw + 'px'); };
    velicinaFonta();
    let sad = start, put = [start], gotovo = false, skupljeno = 0;
    const crtajTrag = () => trag.setAttribute('points', put.map(i => centar(i).join(',')).join(' '));

    function korak(j) {
      if (put.length > 1 && put[put.length - 2] === j) put.pop(); else put.push(j);
      sad = j;
      lik.setAttribute('style', poz(j));
      crtajTrag();
      ton(520 + (put.length % 6) * 40, 620 + (put.length % 6) * 40, 0.06, 'sine', 0.08);
      const z = $(`.lav-zvj[data-i="${j}"]`, t);
      if (z) {
        z.remove();
        skupljeno++;
        zvuk.zvjezdica();
        iskreNa(lik, { broj: 8, daljina: 50 });
        if (skupljeno === zvjezdice.size) reci('Sve zvjezdice!');
      }
      if (j === cilj) zavrsiKrug();
    }

    function idiPrema(ev, prviDodir) {
      if (gotovo) return;
      const b = polje.getBoundingClientRect();
      const x = Math.floor((ev.clientX - b.left) / b.width * K), y = Math.floor((ev.clientY - b.top) / b.height * R);
      if (x < 0 || x >= K || y < 0 || y >= R) return;
      const meta = y * K + x;
      if (meta === sad) return;
      const p = putLavirinta(c, K, sad, meta);
      // The finger may "skip" at most two cells, so the character does not pass through the hedge.
      if (p && p.length - 1 <= 2) { for (const j of p.slice(1)) { korak(j); if (gotovo) break; } }
      else if (prviDodir) skoci(lik, 'udari');
    }

    polje.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { polje.setPointerCapture(e.pointerId); } catch (err) {}
      idiPrema(e, true);
      const mic = ev => { if (ev.pointerId === e.pointerId) idiPrema(ev, false); };
      const stani = ev => {
        if (ev.pointerId !== e.pointerId) return; polje.removeEventListener('pointermove', mic); polje.removeEventListener('pointerup', stani); polje.removeEventListener('pointercancel', stani); };
      polje.addEventListener('pointermove', mic);
      polje.addEventListener('pointerup', stani);
      polje.addEventListener('pointercancel', stani);
    });
    $('.vodic-maskota', t).addEventListener('click', () => reci(L.poruka));

    async function zavrsiKrug() {
      gotovo = true;
      zvuk.njam();
      radost();
      polje.classList.add('gotov');
      iskreNa(lik, { broj: 14, daljina: 90 });
      $$('.tacke i', t)[k].classList.add('puna');
      kaziUOblacicu(t, L.kraj);
      await reci(L.kraj + (skupljeno ? ` I skupili smo ${['', 'jednu zvjezdicu', 'dvije zvjezdice', 'tri zvjezdice'][skupljeno]}.` : ''));
      if (!ziv()) return;
      await pauza(500);
      if (!ziv()) return;
      k++;
      if (k < velicine.length) krug();
      else zavrsi(t, { kljuc: 'lavirint', nazad: '#/igre', ponovo: () => pokreni(lavirint) });
    }
    reci(k === 0 ? L.poruka + ' Vodi ga prstom.' : L.poruka);
  }
  krug();
}

/* ========== Connect the dots ========== */

const zvijezdaTacke = () => Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 19 : 44, u = -Math.PI / 2 + i * Math.PI / 5;
  return [Math.round(50 + r * Math.cos(u)), Math.round(54 + r * Math.sin(u))];
});
const srceTacke = () => Array.from({ length: 10 }, (_, i) => {
  const u = Math.PI + (i / 10) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(u), 3), y = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
  return [Math.round(50 + x * 2.6), Math.round(48 - y * 2.6)];
});

const OBLICI = [
  { id: 'zmaj', ime: 'zmaj', e: '🪁', boja: '#3FC1C9', t: [[50, 8], [80, 42], [50, 92], [20, 42]] },
  { id: 'kuca', ime: 'kuća', e: '🏠', boja: '#F2665D', t: [[18, 88], [18, 46], [50, 12], [82, 46], [82, 88], [50, 88]] },
  { id: 'riba', ime: 'riba', e: '🐟', boja: '#FF9A2E', t: [[12, 50], [30, 30], [56, 26], [72, 42], [90, 26], [90, 74], [72, 58], [56, 74], [30, 70]] },
  { id: 'zvijezda', ime: 'zvijezda', e: '⭐', boja: '#FFC93B', t: zvijezdaTacke() },
  { id: 'srce', ime: 'srce', e: '❤️', boja: '#FF5A7A', t: srceTacke() },
  { id: 'brod', ime: 'brod', e: '⛵', boja: '#2F8FE0', t: [[50, 6], [80, 48], [54, 48], [54, 62], [92, 62], [74, 90], [26, 90], [8, 62]] },
  { id: 'macka', ime: 'mačka', e: '🐱', boja: '#FFB13B', t: [[18, 32], [30, 10], [44, 28], [56, 28], [70, 10], [82, 32], [86, 56], [70, 80], [50, 88], [30, 80], [14, 56]] },
  { id: 'raketa', ime: 'raketa', e: '🚀', boja: '#A46BDB', t: [[50, 6], [64, 26], [64, 64], [80, 80], [80, 94], [62, 84], [38, 84], [20, 94], [20, 80], [36, 64], [36, 26]] },
  { id: 'jelka', ime: 'jelka', e: '🌲', boja: '#4CC36F', t: [[50, 6], [72, 30], [58, 30], [78, 54], [64, 54], [86, 78], [57, 78], [57, 94], [43, 94], [43, 78], [14, 78], [36, 54], [22, 54], [42, 30], [28, 30]] },
];

function tackeDoTacke() {
  const t = ekran({ nazad: '#/slova-sve', naslov: 'Tačka do tačke', klasa: 'tacke-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('tacke', [2, 5]);
  const izbor = [['zmaj', 'kuca', 'riba'], ['zvijezda', 'srce', 'brod', 'macka'], ['raketa', 'jelka', 'macka', 'zvijezda']][tez - 1];
  const oblici = uzmi(izbor, 3).map(id => OBLICI.find(o => o.id === id));
  let k = 0;

  function krug() {
    const O = oblici[k], n = O.t.length;
    const T = O.t.map(([x, y]) => [Math.round((12 + x * 0.76) * 10) / 10, Math.round((12 + y * 0.76) * 10) / 10]); // places for numbers along the edge
    const cx = T.reduce((a, p) => a + p[0], 0) / n, cy = T.reduce((a, p) => a + p[1], 0) / n;
    const oznaka = ([x, y]) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      return [Math.max(5, Math.min(95, x + dx / d * 7)), Math.max(6, Math.min(97, y + dy / d * 7 + 1.6))];
    };
    t.innerHTML = `${tackeHtml(oblici.length, k)}
      ${vodic('Spoji tačke redom, od jedan.')}
      <div class="tacke-karta">
        <svg viewBox="0 0 100 100" class="tacke-svg">
          <polygon class="t-ispuna" points="${T.map(p => p.join(',')).join(' ')}" fill="${O.boja}"/>
          <polyline class="t-linija" points="" fill="none"/>
          <line class="t-vuce" x1="0" y1="0" x2="0" y2="0"/>
          ${T.map((p, i) => `<g class="t-tacka" data-i="${i}"><circle class="t-krug" cx="${p[0]}" cy="${p[1]}" r="2.6"/><text x="${oznaka(p)[0]}" y="${oznaka(p)[1]}">${i + 1}</text></g>`).join('')}
        </svg>
        <span class="t-otkriveno">${O.e}</span>
      </div>`;
    const svg = $('.tacke-svg', t), linija = $('.t-linija', t), vuce = $('.t-vuce', t);
    const tacke = $$('.t-tacka', t);
    let sljedeca = 0, gotovo = false;
    const oznaciSljedecu = () => tacke.forEach((g, i) => { g.classList.toggle('sljedeca', i === sljedeca); g.classList.toggle('spojena', i < sljedeca); });
    oznaciSljedecu();
    const tacka = ev => {
      const b = svg.getBoundingClientRect();
      return [(ev.clientX - b.left) / b.width * 100, (ev.clientY - b.top) / b.height * 100];
    };
    const crtaj = () => linija.setAttribute('points', T.slice(0, sljedeca).map(p => p.join(',')).join(' ') + (gotovo ? ' ' + T[0].join(',') : ''));

    function spoji() {
      skoci(tacke[sljedeca].querySelector('.t-krug'), 'skoci-svg');
      reci(BROJEVI[sljedeca] || String(sljedeca + 1));
      ton(500 + sljedeca * 45, 600 + sljedeca * 45, 0.09, 'triangle', 0.12);
      sljedeca++;
      crtaj();
      oznaciSljedecu();
      if (sljedeca === n) gotovKrug();
    }

    function provjeri(ev, prvi) {
      if (gotovo) return;
      const [x, y] = tacka(ev);
      const [nx, ny] = T[sljedeca];
      if (Math.hypot(x - nx, y - ny) < 6.5) return spoji();
      if (prvi) {
        // Touching a wrong dot: just show which one is next (one mistake counted per dot).
        const druga = T.findIndex((p, i) => i > sljedeca && Math.hypot(x - p[0], y - p[1]) < 5);
        if (druga >= 0) {
          if (provjeri.zadnja !== sljedeca) { greska(); provjeri.zadnja = sljedeca; }
          zvuk.netacno();
          skoci(tacke[sljedeca].querySelector('.t-krug'), 'skoci-svg');
          reci(`Traži broj ${BROJEVI[sljedeca] || sljedeca + 1}.`);
        }
      }
    }

    svg.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      provjeri(e, true);
      const mic = ev => {
        if (ev.pointerId !== e.pointerId) return;
        provjeri(ev, false);
        if (sljedeca > 0 && !gotovo) {
          const [x, y] = tacka(ev), [ax, ay] = T[sljedeca - 1];
          vuce.setAttribute('x1', ax); vuce.setAttribute('y1', ay); vuce.setAttribute('x2', x); vuce.setAttribute('y2', y);
          vuce.classList.add('vidi');
        }
      };
      const stani = ev => {
        if (ev.pointerId !== e.pointerId) return;
        vuce.classList.remove('vidi');
        svg.removeEventListener('pointermove', mic); svg.removeEventListener('pointerup', stani); svg.removeEventListener('pointercancel', stani);
      };
      svg.addEventListener('pointermove', mic);
      svg.addEventListener('pointerup', stani);
      svg.addEventListener('pointercancel', stani);
    });
    $('.vodic-maskota', t).addEventListener('click', () => !gotovo && reci(`Traži broj ${BROJEVI[sljedeca] || sljedeca + 1}.`));

    async function gotovKrug() {
      gotovo = true;
      crtaj();
      vuce.classList.remove('vidi');
      await pauza(350);
      if (!ziv()) return;
      $('.tacke-karta', t).classList.add('otkriveno');
      zvuk.tacno();
      radost();
      iskreNa($('.t-otkriveno', t), { broj: 12, daljina: 100 });
      $$('.tacke i', t)[k].classList.add('puna');
      const Ime = veliko(O.ime);
      kaziUOblacicu(t, Ime + '!');
      await reci(`${pohvalaKratka()} To je ${O.ime}!`);
      if (!ziv()) return;
      await pauza(700);
      if (!ziv()) return;
      k++;
      if (k < oblici.length) krug();
      else zavrsi(t, { kljuc: 'tacke', nazad: '#/slova-sve', ponovo: () => pokreni(tackeDoTacke) });
    }
    reci(k === 0 ? 'Spoji tačke redom. Kreni od broja jedan.' : 'Kreni od broja jedan.');
  }
  krug();
}

/* ========== Where is it? (prepositions) ========== */

const PREDMETI_GDJE = [
  { e: '🐱', nom: 'mačka', ak: 'mačku' }, { e: '🐶', nom: 'pas', ak: 'psa' }, { e: '🐰', nom: 'zeko', ak: 'zeca' },
  { e: '🧸', nom: 'meda', ak: 'medu' }, { e: '🐥', nom: 'pile', ak: 'pile' }, { e: '⚽', nom: 'lopta', ak: 'loptu' },
  { e: '🦆', nom: 'patka', ak: 'patku' }, { e: '🐸', nom: 'žaba', ak: 'žabu' },
];
// p = preposition (bold), gdje = where it is afterwards (for the praise)
const MJESTA_GDJE = {
  'na-stol': { p: 'na', kamo: 'stol', gdje: 'na stolu' },
  'ispod-stola': { p: 'ispod', kamo: 'stola', gdje: 'ispod stola' },
  'u-kutiju': { p: 'u', kamo: 'kutiju', gdje: 'u kutiji' },
  'pored-kutije': { p: 'pored', kamo: 'kutije', gdje: 'pored kutije' },
  'izmedju': { p: 'između', kamo: 'stola i kutije', gdje: 'između stola i kutije' },
  'iza-kutije': { p: 'iza', kamo: 'kutije', gdje: 'iza kutije' },
};

function gdjeJe() {
  const t = ekran({ nazad: '#/rijeci-sve', naslov: 'Gdje je?', klasa: 'gdje-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('gdje', [2, 5]);
  const mjesta = [['na-stol', 'ispod-stola', 'u-kutiju'], ['na-stol', 'ispod-stola', 'u-kutiju', 'pored-kutije', 'izmedju'], Object.keys(MJESTA_GDJE)][tez - 1];
  // 5 tasks, every place at least once if possible.
  const zna = m => 'gdje:' + MJESTA_GDJE[m].p;
  const zadaci = promijesaj([...uzmiPoZnanju(mjesta, 5, zna), ...uzmiPoZnanju(mjesta, 5, zna)].slice(0, 5));
  const upamceno = new Set(); // only the first attempt counts as knowledge
  const predmeti = uzmi(PREDMETI_GDJE, 5);
  let i = 0;

  t.innerHTML = `${tackeHtml(5, 0)}
    ${vodic('Slušaj gdje treba staviti.')}
    <div class="gdje-scena">
      <div class="gdje-zid"><span class="gdje-slika">🖼️</span><span class="gdje-biljka">🪴</span></div>
      <div class="gdje-pod"></div>
      <div class="gdje-stol"><i class="ploca"></i><i class="noga l"></i><i class="noga d"></i></div>
      <div class="gdje-kutija"><i class="zadnja"></i><i class="prednja"><b></b></i></div>
      <div class="gdje-postavljeno"></div>
      ${Object.keys(MJESTA_GDJE).map(m => `<div class="gdje-zona z-${m}" data-m="${m}"></div>`).join('')}
    </div>
    <div class="gdje-polica"><div class="stvar gdje-stvar"></div></div>`;
  const zone = $$('.gdje-zona', t), stvar = $('.gdje-stvar', t), postavljeno = $('.gdje-postavljeno', t);

  const recenica = (m, p) => `Stavi ${p.ak} ${MJESTA_GDJE[m].p} ${MJESTA_GDJE[m].kamo}.`;
  const pokaziZadatak = () => {
    const m = zadaci[i], p = predmeti[i], M = MJESTA_GDJE[m];
    const o = $('.oblacic p', t);
    if (o) o.innerHTML = `Stavi ${html(p.ak)} <b class="prijedlog">${html(M.p)}</b> ${html(M.kamo)}.`;
  };

  function krug() {
    const p = predmeti[i];
    stvar.textContent = p.e;
    stvar.classList.remove('prazno');
    delete stvar.dataset.zakljucano;
    postavljeno.innerHTML = '';
    pokaziZadatak();
    reci(recenica(zadaci[i], p));
  }

  prevuci(stvar, {
    dodir: false,
    mete: () => zone,
    kadPusti: async meta => {
      const m = zadaci[i], p = predmeti[i], dobro = meta.dataset.m;
      if (!upamceno.has(i)) { upamceno.add(i); upamti(zna(m), dobro === m, MJESTA_GDJE[dobro].p); }
      if (dobro !== m) {
        skoci(meta, 'odbij');
        zvuk.netacno();
        greska();
        await reci(`To je ${MJESTA_GDJE[dobro].gdje}. ${recenica(m, p)}`);
        if (ziv()) pokaziZadatak();
        return false;
      }
      stvar.dataset.zakljucano = '1';
      postavljeno.innerHTML = `<span class="gdje-tu na-${m}">${p.e}</span>`;
      zvuk.pop();
      radost();
      iskreNa(meta, { broj: 10, daljina: 60 });
      $$('.tacke i', t)[i].classList.add('puna');
      (async () => {
        const recPohvale = `${pohvalaKratka()} ${veliko(p.nom)} je ${MJESTA_GDJE[m].gdje}.`;
        kaziUOblacicu(t, `${veliko(p.nom)} je ${MJESTA_GDJE[m].gdje}.`);
        await reci(recPohvale);
        if (!ziv()) return;
        await pauza(500);
        if (!ziv()) return;
        i++;
        if (i < zadaci.length) krug();
        else zavrsi(t, { kljuc: 'gdje', nazad: '#/rijeci-sve', ponovo: () => pokreni(gdjeJe) });
      })();
      return true;
    },
  });
  $('.vodic-maskota', t).addEventListener('click', () => reci(recenica(zadaci[i], predmeti[i])));
  krug();
}
