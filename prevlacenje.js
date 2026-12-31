'use strict';
// Dragging games: sort into baskets, puzzle, dress Sovica.

/* ========== Sort into baskets ==========
   posude: [{ ime, e (sign on the container), tema }], stvari: [[emoji, word, container index]] */

const RAZVRSTAJ = {
  'voce-igracke': { pitaj: 'Voće stavi u korpu, a igračke u kutiju.', posude: [
    { ime: 'korpa', e: '🧺', tema: 'pletena' }, { ime: 'kutija', e: '📦', tema: 'karton' }], stvari: [
    ['🍎', 'jabuka', 0], ['🍌', 'banana', 0], ['🍐', 'kruška', 0], ['🍓', 'jagoda', 0], ['🍇', 'grožđe', 0], ['🍊', 'narandža', 0],
    ['🧸', 'meda', 1], ['⚽', 'lopta', 1], ['🪀', 'jo-jo', 1], ['🪁', 'zmaj', 1], ['🚂', 'vozić', 1], ['🥁', 'bubanj', 1]] },
  'voda-kopno': { pitaj: 'Ko živi u vodi, a ko na livadi?', posude: [
    { ime: 'voda', e: '🌊', tema: 'voda' }, { ime: 'livada', e: '🌼', tema: 'livada' }], stvari: [
    ['🐟', 'riba', 0], ['🐙', 'hobotnica', 0], ['🐬', 'delfin', 0], ['🐳', 'kit', 0], ['🦀', 'rak', 0], ['🐠', 'ribica', 0],
    ['🐄', 'krava', 1], ['🐑', 'ovca', 1], ['🐴', 'konj', 1], ['🐰', 'zeko', 1], ['🐷', 'svinja', 1], ['🐔', 'koka', 1]] },
  boje: { pitaj: 'Crvene stvari u crvenu korpu, a žute u žutu.', posude: [
    { ime: 'crvena korpa', e: '❤️', tema: 'crvena' }, { ime: 'žuta korpa', e: '💛', tema: 'zuta' }], stvari: [
    ['🍎', 'jabuka', 0], ['🍓', 'jagoda', 0], ['🍒', 'trešnje', 0], ['🚒', 'vatrogasno auto', 0], ['🍅', 'paradajz', 0], ['🌹', 'ruža', 0],
    ['🍌', 'banana', 1], ['🍋', 'limun', 1], ['🌻', 'suncokret', 1], ['🐥', 'pile', 1], ['🧀', 'sir', 1], ['🌽', 'kukuruz', 1]] },
  'zima-ljeto': { pitaj: 'Šta je za zimu, a šta za ljeto?', posude: [
    { ime: 'zima', e: '⛄', tema: 'zima' }, { ime: 'ljeto', e: '🏖️', tema: 'ljeto' }], stvari: [
    ['🧣', 'šal', 0], ['🧤', 'rukavice', 0], ['🧥', 'jakna', 0], ['🛷', 'sanke', 0], ['⛸️', 'klizaljke', 0],
    ['🩴', 'japanke', 1], ['🕶️', 'naočale', 1], ['🍦', 'sladoled', 1], ['⛱️', 'suncobran', 1], ['👒', 'šešir', 1]] },
  'nebo-cesta': { pitaj: 'Šta leti na nebu, a šta vozi po cesti?', posude: [
    { ime: 'nebo', e: '☁️', tema: 'nebo' }, { ime: 'cesta', e: '🚦', tema: 'cesta' }], stvari: [
    ['✈️', 'avion', 0], ['🚁', 'helikopter', 0], ['🚀', 'raketa', 0], ['🎈', 'balon', 0], ['🪂', 'padobran', 0],
    ['🚗', 'auto', 1], ['🚌', 'autobus', 1], ['🚲', 'bicikl', 1], ['🚜', 'traktor', 1], ['🛵', 'motor', 1], ['🚒', 'vatrogasci', 1]] },
  'tri-korpe': { pitaj: 'Voće, povrće i slatkiši. Spremi svako na svoje mjesto.', posude: [
    { ime: 'voće', e: '🍉', tema: 'pletena' }, { ime: 'povrće', e: '🥬', tema: 'livada' }, { ime: 'slatkiši', e: '🍬', tema: 'zuta' }], stvari: [
    ['🍎', 'jabuka', 0], ['🍌', 'banana', 0], ['🍇', 'grožđe', 0], ['🍐', 'kruška', 0],
    ['🥕', 'mrkva', 1], ['🥦', 'brokula', 1], ['🥒', 'krastavac', 1], ['🌽', 'kukuruz', 1],
    ['🍭', 'lizalica', 2], ['🍫', 'čokolada', 2], ['🍩', 'krofna', 2], ['🍪', 'keks', 2]] },
};

function korpe() {
  const t = ekran({ nazad: '#/igre', naslov: 'Razvrstaj', klasa: 'korpe-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('korpe');
  const izbor = tez === 1 ? uzmi(['voce-igracke', 'voda-kopno', 'boje'], 2)
    : tez === 2 ? uzmi(['voda-kopno', 'zima-ljeto', 'nebo-cesta', 'boje'], 2)
    : [nasumicno(['zima-ljeto', 'nebo-cesta']), 'tri-korpe'];
  const poPosudi = tez === 1 ? 3 : tez === 2 ? 4 : 3;
  let runda = 0;

  function prikazi() {
    const s = RAZVRSTAJ[izbor[runda]];
    const stvari = promijesaj(s.posude.flatMap((_, k) => uzmi(s.stvari.filter(x => x[2] === k), s.posude.length === 3 ? 3 : poPosudi)));
    t.innerHTML = `${tackeHtml(izbor.length, runda)}
      ${vodic(s.pitaj)}
      <div class="gomila">${stvari.map(([e, r, k], i) => `<div class="stvar" data-i="${i}" style="--ugao:${(i * 47 % 17) - 8}deg">${e}</div>`).join('')}</div>
      <div class="posude" data-broj="${s.posude.length}">${s.posude.map((p, k) => `
        <div class="posuda tema-${p.tema}" data-k="${k}">
          <div class="posuda-unutra"></div>
          <div class="posuda-prednja"><span class="posuda-znak">${p.e}</span></div>
        </div>`).join('')}</div>`;
    const posude = $$('.posuda', t);
    let ostalo = stvari.length;
    $('.vodic-maskota', t).addEventListener('click', () => reci(s.pitaj));
    $$('.stvar', t).forEach(el => prevuci(el, {
      dodir: false,
      mete: () => posude,
      kadPusti: async (meta, klon) => {
        const [e, r, k] = stvari[el.dataset.i];
        if (+meta.dataset.k === k) {
          el.dataset.zakljucano = '1';
          await upadni(klon, meta);
          el.classList.add('spremljeno');
          $('.posuda-unutra', meta).insertAdjacentHTML('beforeend', `<span style="--ugao:${(ostalo * 53 % 30) - 15}deg">${e}</span>`);
          skoci(meta, 'primi');
          zvuk.pop();
          iskreNa(meta, { broj: 8, daljina: 60 });
          radost();
          ostalo--;
          if (ostalo) { reci(pohvalaSa(r)); return true; }
          $$('.tacke i', t)[runda].className = 'puna';
          (async () => {
            zvuk.tacno();
            await reci('Sve je spremljeno! ' + pohvala());
            if (!ziv()) return;
            await pauza(400);
            if (!ziv()) return;
            runda++;
            if (runda < izbor.length) prikazi();
            else zavrsi(t, { kljuc: 'korpe', nazad: '#/igre', ponovo: () => pokreni(korpe) });
          })();
          return true;
        }
        skoci(meta, 'odbij');
        zvuk.netacno();
        greska();
        reci(`${toJe(r)} Ne ${ide(r)} tu.`);
        return false;
      },
    }));
    reci(s.pitaj);
  }
  prikazi();
}

/* ========== Puzzle ========== */

// Colors for the puzzles, in the order of the picture's colorable parts (see crtezi.js), and the background color.
const SLAGALICE = {
  sunce: { poz: '#CFEFFF', b: ['#FF9A2E', '#FFC93C', '#FF9A2E', '#FFC93C', '#FF9A2E', '#FFC93C', '#FF9A2E', '#FFC93C', '#FFD93B'] },
  riba: { poz: '#A8DEF7', b: ['#FF9A2E', '#FF6B5B', '#FF6B5B', '#FFC93C', '#2F6FE0', '#FFFFFF', '#E6F7FF', '#E6F7FF'] },
  kuca: { poz: '#BFE6FF', b: ['#7ACB5C', '#FFD93B', '#B5523B', '#FFE2A8', '#E8503A', '#7FD3F7', '#8B5A34', '#7FD3F7', '#7FD3F7'] },
  auto: { poz: '#D8F1FF', b: ['#A3ABB5', '#F2453D', '#BDE8FA', '#BDE8FA', '#FFD93B', '#2B2B2B', '#C9D1D9', '#2B2B2B', '#C9D1D9'] },
  cvijet: { poz: '#FFF4D6', b: ['#4CC36F', '#4CC36F', '#2EAA4F', '#D9774A', '#E88A5A', '#FF8FC8', '#F06EAA', '#FF8FC8', '#F06EAA', '#FF8FC8', '#F06EAA', '#FFD93B'] },
  macka: { poz: '#E3F4FF', b: ['#FF9A2E', '#FFB25E', '#FFE6C4', '#FF9A2E', '#FF9A2E', '#FFB25E', '#FFE6C4', '#FFE6C4'] },
  leptir: { poz: '#DFF5D8', b: ['#9B5BD6', '#9B5BD6', '#FF8FC8', '#FF8FC8', '#FFD93B', '#FFD93B', '#FFFFFF', '#FFFFFF', '#6B4A2E', '#6B4A2E'] },
  sladoled: { poz: '#FFEAF4', b: ['#E8B464', '#FF8FC8', '#8B5A34', '#FFF3D6', '#F2453D'] },
  sova: { poz: '#DDEFFF', b: ['#FFB23F', '#FFB23F', '#7462D4', '#7462D4', '#7462D4', '#7462D4', '#8C7AE6', '#F1ECFF', '#F8F5FF', '#F8F5FF', '#FFB23F'] },
  zeko: { poz: '#DFF5D8', b: ['#F4F1F7', '#F4F1F7', '#FF9EC4', '#FF9EC4', '#FFFFFF', '#E6E0EC', '#FFFFFF', '#F4F1F7', '#F4F1F7', '#F4F1F7', '#4CC36F', '#FF9A2E'] },
  kornjaca: { poz: '#CFF0FF', b: ['#8ED277', '#8ED277', '#8ED277', '#2EAA4F', '#FFC93C', '#9BDB4D', '#9BDB4D', '#9BDB4D', '#9BDB4D', '#9BDB4D', '#8ED277'] },
  raketa: { poz: '#2B3A67', b: ['#FFD93B', '#FFD93B', '#FFD93B', '#FF9A2E', '#FFD93B', '#F2453D', '#F2453D', '#EAF1F8', '#F2453D', '#2F6FE0', '#7FD3F7', '#F2453D'] },
  brod: { poz: '#CFEFFF', b: ['#FFD93B', '#8B5A34', '#FFF3D6', '#FFD1E6', '#F2453D', '#2F6FE0', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#7FD3F7'] },
  gljiva: { poz: '#E3F4FF', b: ['#FFF3D6', '#F2453D', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFF3D6', '#FF9A2E', '#9BDB4D', '#FF8FC8', '#FF8FC8', '#FF8FC8', '#FF8FC8', '#FF8FC8', '#FFD93B'] },
  drvo: { poz: '#CFEFFF', b: ['#7ACB5C', '#FFD93B', '#8B5A34', '#2EAA4F', '#F2453D', '#F2453D', '#F2453D', '#F2453D', '#F2453D', '#F2453D'] },
  duga: { poz: '#BFE6FF', b: ['#FFD93B', '#F2453D', '#FFC93C', '#4CC36F', '#2F6FE0', '#FFFFFF', '#FFFFFF', '#7FD3F7', '#7FD3F7', '#7FD3F7', '#7FD3F7'] },
};

// Edge of a puzzle piece from A to B. tip: 0 straight, 1 tab pointing outwards, -1 hole.
function rubSlagalice(ax, ay, bx, by, tip, vel) {
  if (!tip) return ` L${bx.toFixed(1)} ${by.toFixed(1)}`;
  const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
  const nx = uy, ny = -ux; // outward normal (the path goes clockwise)
  const P = (a, n) => `${(ax + ux * a * L + nx * n * vel * tip).toFixed(1)} ${(ay + uy * a * L + ny * n * vel * tip).toFixed(1)}`;
  return ` L${P(0.37, 0)} C${P(0.42, 0)} ${P(0.43, 0.25)} ${P(0.39, 0.45)} C${P(0.33, 0.78)} ${P(0.40, 1.02)} ${P(0.5, 1.02)}`
    + ` C${P(0.60, 1.02)} ${P(0.67, 0.78)} ${P(0.61, 0.45)} C${P(0.57, 0.25)} ${P(0.58, 0)} ${P(0.63, 0)} L${bx.toFixed(1)} ${by.toFixed(1)}`;
}

function komadiSlagalice(kol, red) {
  const W = 300 / kol, H = 300 / red, vel = Math.min(W, H) * 0.27;
  const sl = () => (Math.random() < 0.5 ? 1 : -1);
  const vod = Array.from({ length: red + 1 }, (_, r) => Array.from({ length: kol }, () => (r === 0 || r === red ? 0 : sl())));
  const usp = Array.from({ length: red }, () => Array.from({ length: kol + 1 }, (_, c) => (c === 0 || c === kol ? 0 : sl())));
  const komadi = [];
  for (let r = 0; r < red; r++) for (let c = 0; c < kol; c++) {
    const x = c * W, y = r * H;
    const d = `M${x} ${y}`
      + rubSlagalice(x, y, x + W, y, -vod[r][c], vel)
      + rubSlagalice(x + W, y, x + W, y + H, usp[r][c + 1], vel)
      + rubSlagalice(x + W, y + H, x, y + H, vod[r + 1][c], vel)
      + rubSlagalice(x, y + H, x, y, -usp[r][c], vel) + ' Z';
    komadi.push({ k: komadi.length, x, y, W, H, m: vel + 5, d });
  }
  return komadi;
}

let slagalicaBroj = 0;
function slagalica() {
  const t = ekran({ nazad: '#/igre', naslov: 'Slagalica', klasa: 'slagalica-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('slagalica');
  const [kol, red] = tez === 1 ? [2, 2] : [3, 2];
  const slike = uzmi(CRTEZI.filter(c => SLAGALICE[c.id]), 2);
  let runda = 0;

  function prikazi() {
    const c = slike[runda];
    const S = SLAGALICE[c.id];
    const crtez = svgCrteza(c, Object.fromEntries(S.b.map((b, i) => [i, b]))).innerHTML;
    const komadi = komadiSlagalice(kol, red);
    const uid = 's' + (++slagalicaBroj);
    const komadSvg = k => `<svg class="komad-svg" viewBox="${k.x - k.m} ${k.y - k.m} ${k.W + 2 * k.m} ${k.H + 2 * k.m}">
        <defs><clipPath id="${uid}-${k.k}"><path d="${k.d}"/></clipPath></defs>
        <g clip-path="url(#${uid}-${k.k})"><rect width="300" height="300" fill="${S.poz}"/>${crtez}</g>
        <path class="komad-rub" d="${k.d}"/></svg>`;
    const poruka = runda === 0 ? 'Složi sliku! Odvuci dijelove na tablu.' : 'Još jedna slika!';
    t.innerHTML = `${tackeHtml(slike.length, runda)}
      ${vodic(poruka)}
      <div class="tabla-okvir"><div class="tabla ${tez === 3 ? 'bez-sjene' : ''}">
        <svg class="tabla-sjena" viewBox="0 0 300 300"><rect width="300" height="300" fill="${S.poz}"/>${crtez}</svg>
        <svg class="tabla-mreza" viewBox="0 0 300 300">${komadi.map(k => `<path d="${k.d}"/>`).join('')}</svg>
        ${komadi.map(k => `<div class="mjesto" data-k="${k.k}" style="left:${k.x / 3}%;top:${k.y / 3}%;width:${k.W / 3}%;height:${k.H / 3}%"></div>`).join('')}
      </div></div>
      <div class="ladica">${promijesaj(komadi).map(k => `<div class="komad" data-k="${k.k}" style="--ugao:${(k.k * 41 % 21) - 10}deg">${komadSvg(k)}</div>`).join('')}</div>`;
    const tabla = $('.tabla', t);
    const velicinaKomada = k => {
      const b = tabla.getBoundingClientRect().width / 300;
      return [(k.W + 2 * k.m) * b, (k.H + 2 * k.m) * b];
    };
    // Pieces in the drawer are smaller, sized so that all of them fit in two rows.
    const ladica = $('.ladica', t);
    const sirina = ladica.getBoundingClientRect().width || 340;
    const uRedu = Math.ceil(komadi.length / 2);
    const [pw, ph] = velicinaKomada(komadi[0]);
    const mjera = Math.min(0.5, (sirina - (uRedu - 1) * 4 - 8) / uRedu / pw);
    $$('.komad', t).forEach(el => { el.style.width = pw * mjera + 'px'; el.style.height = ph * mjera + 'px'; });

    let ostalo = komadi.length;
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    $$('.komad', t).forEach(el => {
      const k = komadi[+el.dataset.k];
      prevuci(el, {
        dodir: false,
        velicina: () => velicinaKomada(k),
        mete: () => $$('.mjesto:not(.puno)', t),
        kadPusti: async (meta, klon) => {
          if (+meta.dataset.k !== k.k) {
            zvuk.netacno();
            greska();
            return false;
          }
          const b = tabla.getBoundingClientRect(), s = b.width / 300;
          const cilj = { left: b.left + (k.x - k.m) * s, top: b.top + (k.y - k.m) * s, width: (k.W + 2 * k.m) * s, height: (k.H + 2 * k.m) * s };
          el.dataset.zakljucano = '1';
          await pristani(klon, cilj);
          meta.classList.add('puno');
          el.classList.add('spremljeno');
          tabla.insertAdjacentHTML('beforeend', `<div class="komad na-tabli" style="left:${(k.x - k.m) / 3}%;top:${(k.y - k.m) / 3}%;width:${(k.W + 2 * k.m) / 3}%;height:${(k.H + 2 * k.m) / 3}%">${komadSvg(k)}</div>`);
          zvuk.pop();
          iskreNa(meta, { broj: 6, daljina: 50, znakovi: ['✨'] });
          ostalo--;
          if (ostalo) return true;
          (async () => {
            tabla.classList.add('gotova');
            $$('.tacke i', t)[runda].className = 'puna';
            zvuk.tacno();
            radost();
            iskreNa(tabla, { broj: 16, daljina: 140 });
            kaziUOblacicu(t, c.ime + '!');
            await reci(`${pohvalaKratka()} To je ${c.ime.toLowerCase()}.`);
            if (!ziv()) return;
            await pauza(700);
            if (!ziv()) return;
            runda++;
            if (runda < slike.length) prikazi();
            else zavrsi(t, { kljuc: 'slagalica', nazad: '#/igre', ponovo: () => pokreni(slagalica) });
          })();
          return true;
        },
      });
    });
    reci(poruka);
  }
  prikazi();
}

/* ========== Dress Sovica ==========
   Clothes are drawn in Sovica's coordinates (200 x 220). u = the group they belong to (sve, krilo-l, krilo-d). */

const ODJECA = {
  kapa: { ime: 'kapa', fraza: 'Kapa grije glavu.', okvir: '28 -8 144 82', svg: `
    <path fill="#E8473B" d="M44 62 C40 26 70 10 100 10 C130 10 160 26 156 62 Z"/>
    <path fill="#fff" opacity=".85" d="M56 38 Q100 26 144 38 L147 47 Q100 35 53 47 Z"/>
    <rect x="34" y="50" width="132" height="20" rx="10" fill="#F7F7F7" stroke="#E2E2E2" stroke-width="2"/>
    <circle cx="100" cy="8" r="14" fill="#fff" stroke="#E2E2E2" stroke-width="2"/>` },
  sal: { ime: 'šal', fraza: 'Šal grije vrat.', okvir: '26 134 148 82', svg: `
    <path fill="#3C8CE7" d="M32 140 Q100 170 168 140 L170 160 Q100 192 30 160 Z"/>
    <path fill="#3C8CE7" d="M118 160 L148 156 L156 204 L126 210 Z"/>
    <path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M64 155 L66 172 M100 161 L100 178 M136 155 L134 172 M123 182 L151 177"/>
    <path fill="none" stroke="#2862A8" stroke-width="3" stroke-linecap="round" d="M128 210 L127 217 M136 208 L136 216 M145 206 L146 214 M154 205 L156 212"/>` },
  rukavice: { ime: 'rukavice', mn: true, fraza: 'Rukavice griju ruke.', ikona: '🧤', dijelovi: [
    ['krilo-l', '<g transform="translate(18 168) rotate(22)"><ellipse cx="-14" cy="-2" rx="7" ry="9" fill="#3FAE5E"/><rect x="-14" y="-18" width="28" height="34" rx="13" fill="#4CC36F"/><rect x="-15" y="-22" width="30" height="9" rx="4" fill="#fff"/></g>'],
    ['krilo-d', '<g transform="translate(182 168) rotate(-22)"><ellipse cx="14" cy="-2" rx="7" ry="9" fill="#3FAE5E"/><rect x="-14" y="-18" width="28" height="34" rx="13" fill="#4CC36F"/><rect x="-15" y="-22" width="30" height="9" rx="4" fill="#fff"/></g>']] },
  cizme: { ime: 'čizme', mn: true, fraza: 'Čizme čuvaju noge.', okvir: '52 178 96 48', svg: `
    <path fill="#C2462F" d="M62 186 H92 V206 Q100 207 100 214 Q100 222 90 222 H62 Z"/>
    <path fill="#C2462F" d="M108 186 H138 V222 H110 Q100 222 100 214 Q100 207 108 206 Z"/>
    <rect x="59" y="182" width="36" height="9" rx="4" fill="#E8735A"/><rect x="105" y="182" width="36" height="9" rx="4" fill="#E8735A"/>` },
  sesir: { ime: 'šešir', fraza: 'Šešir čuva od sunca.', okvir: '2 16 196 64', svg: `
    <ellipse cx="100" cy="60" rx="94" ry="17" fill="#F2CF73" stroke="#D9A93F" stroke-width="3"/>
    <path d="M56 60 C56 14 144 14 144 60 Z" fill="#F2CF73" stroke="#D9A93F" stroke-width="3"/>
    <path d="M57 47 C72 41 128 41 143 47 L144 58 C128 52 72 52 56 58 Z" fill="#FF6B5B"/>
    <circle cx="132" cy="48" r="7" fill="#fff"/><circle cx="132" cy="48" r="3" fill="#FFC93C"/>` },
  naocale: { ime: 'naočale', mn: true, fraza: 'Naočale čuvaju oči od sunca.', okvir: '30 64 140 60', svg: `
    <path d="M46 90 L32 82 M154 90 L168 82" stroke="#FF6B9A" stroke-width="6" stroke-linecap="round"/>
    <circle cx="71" cy="94" r="25" fill="#23304A" stroke="#FF6B9A" stroke-width="6"/>
    <circle cx="129" cy="94" r="25" fill="#23304A" stroke="#FF6B9A" stroke-width="6"/>
    <path d="M96 90 Q100 84 104 90" stroke="#FF6B9A" stroke-width="6" fill="none"/>
    <path d="M58 86 L68 78 M116 86 L126 78" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>` },
  japanke: { ime: 'japanke', mn: true, fraza: 'Japanke za plažu.', okvir: '50 196 100 30', svg: `
    <ellipse cx="78" cy="216" rx="22" ry="7" fill="#FF8FC8" stroke="#E0609E" stroke-width="2"/>
    <ellipse cx="122" cy="216" rx="22" ry="7" fill="#FF8FC8" stroke="#E0609E" stroke-width="2"/>
    <path d="M68 206 L78 214 L88 206 M112 206 L122 214 L132 206" stroke="#2F6FE0" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  kisobran: { ime: 'kišobran', fraza: 'Kišobran čuva od kiše.', okvir: '86 -76 168 270', svg: `
    <path d="M170 -8 V170 Q170 184 158 182" stroke="#23304A" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M92 -6 Q170 -96 248 -6 Q228 -18 209 -6 Q190 -18 170 -6 Q150 -18 131 -6 Q112 -18 92 -6 Z" fill="#9B5BD6"/>
    <path d="M170 -6 Q150 -18 131 -6 Q136 -60 170 -72 Q204 -60 209 -6 Q190 -18 170 -6 Z" fill="#FF6B9A"/>
    <circle cx="170" cy="-72" r="5" fill="#23304A"/>` },
  kabanica: { ime: 'kabanica', fraza: 'Kabanica čuva od kiše.', okvir: '18 128 164 92', svg: `
    <path fill="#FFD23F" stroke="#E9A800" stroke-width="3" d="M24 148 C20 190 54 214 100 214 C146 214 180 190 176 148 C150 136 50 136 24 148 Z"/>
    <path fill="#FFE27A" d="M60 140 L100 160 L140 140 L134 136 L100 150 L66 136 Z"/>
    <circle cx="100" cy="176" r="5" fill="#E9A800"/><circle cx="100" cy="196" r="5" fill="#E9A800"/>` },
};
// Drawing order (what goes on top of what).
const ODJECA_RED = ['kabanica', 'cizme', 'japanke', 'sal', 'rukavice', 'naocale', 'kapa', 'sesir', 'kisobran'];

const VRIJEME = [
  { id: 'zima', kad: 'po snijegu', poruka: 'Pada snijeg i Sovici je hladno. Obuci je toplo!', kraj: 'Sad je Sovici toplo!', stvari: ['kapa', 'sal', 'rukavice', 'cizme'] },
  { id: 'ljeto', kad: 'ljeti na suncu', poruka: 'Ljeto je i sunce jako grije. Spremi Sovicu za plažu!', kraj: 'Sovica je spremna za plažu!', stvari: ['sesir', 'naocale', 'japanke'] },
  { id: 'kisa', kad: 'po kiši', poruka: 'Pada kiša! Šta treba Sovici da ostane suha?', kraj: 'Sovica je suha!', stvari: ['kisobran', 'kabanica', 'cizme'] },
];

function sovicaZaOblacenje() {
  const d = document.createElement('div');
  d.className = 'lutka';
  d.innerHTML = maskota('velika');
  const grupe = { sve: $('.m-sve', d), 'krilo-l': $('.m-krilo.lijevo', d), 'krilo-d': $('.m-krilo.desno', d) };
  const NS = 'http://www.w3.org/2000/svg';
  ODJECA_RED.forEach(id => {
    const o = ODJECA[id];
    (o.dijelovi || [['sve', o.svg]]).forEach(([u, svg]) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'odjeca');
      g.dataset.o = id;
      g.innerHTML = svg;
      grupe[u].appendChild(g);
    });
  });
  return d;
}
const ikonaOdjece = id => ODJECA[id].ikona
  ? `<span class="em">${ODJECA[id].ikona}</span>`
  : `<svg viewBox="${ODJECA[id].okvir}">${ODJECA[id].svg}</svg>`;

function obuci() {
  const t = ekran({ nazad: '#/igre', naslov: 'Obuci Sovicu', klasa: 'obuci-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('obuci');
  const red = uzmi(VRIJEME, 2);
  const visak = [1, 2, 3][tez - 1];
  let runda = 0;

  function prikazi() {
    const v = red[runda];
    const pogresne = uzmi(Object.keys(ODJECA).filter(id => !v.stvari.includes(id)), visak);
    const ponuda = promijesaj([...v.stvari, ...pogresne]);
    t.innerHTML = `${tackeHtml(red.length, runda)}
      ${vodic(v.poruka)}
      <div class="vrijeme v-${v.id}">
        <div class="v-padavine">${v.id === 'ljeto' ? '' : Array.from({ length: v.id === 'zima' ? 22 : 34 }, (_, i) =>
          `<i style="left:${(i * 37) % 100}%;animation-delay:-${((i * 0.61) % 3).toFixed(2)}s;animation-duration:${v.id === 'zima' ? 3 + (i % 5) * 0.5 : 0.7 + (i % 4) * 0.15}s"></i>`).join('')}</div>
        <div class="v-tlo"></div>
      </div>
      <div class="ormar">${ponuda.map(id => `<div class="stvar odjeca-stvar" data-o="${id}">${ikonaOdjece(id)}</div>`).join('')}</div>`;
    const scena = $('.vrijeme', t);
    const lutka = sovicaZaOblacenje();
    scena.appendChild(lutka);
    let ostalo = v.stvari.length;
    $('.vodic-maskota', t).addEventListener('click', () => reci(v.poruka));
    $$('.odjeca-stvar', t).forEach(el => prevuci(el, {
      mete: () => [lutka],
      kadPusti: async (meta, klon) => {
        const id = el.dataset.o, o = ODJECA[id];
        const Ime = o.ime[0].toUpperCase() + o.ime.slice(1);
        if (v.stvari.includes(id)) {
          el.dataset.zakljucano = '1';
          await upadni(klon, lutka);
          el.classList.add('spremljeno');
          $$(`.odjeca[data-o="${id}"]`, lutka).forEach(g => g.classList.add('obuceno'));
          zvuk.pop();
          iskreNa(lutka, { broj: 10, daljina: 100, znakovi: ['✨', '⭐', '💖'] });
          radost();
          ostalo--;
          if (ostalo) { reci(o.fraza); return true; }
          $$('.tacke i', t)[runda].className = 'puna';
          (async () => {
            zvuk.tacno();
            kaziUOblacicu(t, v.kraj);
            lutka.classList.add('gotova');
            await reci(`${o.fraza} ${v.kraj}`);
            if (!ziv()) return;
            await pauza(700);
            if (!ziv()) return;
            runda++;
            if (runda < red.length) prikazi();
            else zavrsi(t, { kljuc: 'obuci', nazad: '#/igre', ponovo: () => pokreni(obuci) });
          })();
          return true;
        }
        zvuk.netacno();
        greska();
        skoci(lutka, 'odbij');
        reci(`${Ime} ${o.mn ? 'ne trebaju' : 'ne treba'} ${v.kad}.`);
        return false;
      },
    }));
    reci(v.poruka);
  }
  prikazi();
}

/* ========== Tidy the room ==========
   Toys into the box, books on the shelf, clothes into the wardrobe. */

const SOBA_MJESTA = [
  { id: 'polica', gdje: 'na policu', stvari: [['📕', 'crvena knjiga'], ['📗', 'zelena knjiga'], ['📘', 'plava knjiga'], ['📙', 'narandžasta knjiga'], ['📓', 'sveska']] },
  { id: 'ormar', gdje: 'u ormar', stvari: [['👕', 'majica'], ['👖', 'pantalone'], ['👗', 'haljina'], ['🧦', 'čarape'], ['🧥', 'jakna'], ['🩳', 'šorc']] },
  { id: 'kutija', gdje: 'u kutiju', stvari: [['🧸', 'meda'], ['🚗', 'autić'], ['⚽', 'lopta'], ['🪀', 'jo-jo'], ['🦖', 'dinosaurus'], ['🪁', 'zmaj'], ['🧩', 'slagalica']] },
];

function soba() {
  const t = ekran({ nazad: '#/igre', naslov: 'Spremi sobu', klasa: 'soba-ekran' });
  const ziv = sesijaZiva();
  const poVrsti = [2, 3, 4][tezina('soba') - 1];
  const stvari = promijesaj(SOBA_MJESTA.flatMap((m, k) => uzmi(m.stvari, poVrsti).map(([e, r]) => ({ e, r, k }))));
  const redova = Math.ceil(stvari.length / 4);
  const poruka = 'Kakav nered! Igračke u kutiju, knjige na policu, a odjeću u ormar.';
  t.innerHTML = `${vodic(poruka)}
    <div class="soba">
      <div class="soba-zid"><div class="prozor"></div><span class="soba-slika">🖼️</span></div>
      <div class="soba-pod"><div class="tepih"></div></div>
      <div class="mjesto-sobe polica" data-k="0"><div class="polica-red"></div><div class="polica-red"></div></div>
      <div class="mjesto-sobe ormar" data-k="1"><div class="ormar-unutra"></div><div class="vrata lijeva"></div><div class="vrata desna"></div></div>
      <div class="mjesto-sobe posuda tema-karton" data-k="2"><div class="posuda-unutra"></div><div class="posuda-prednja"><span class="posuda-znak">🧸</span></div></div>
      ${stvari.map((s, i) => {
        const red = Math.floor(i / 4), kol = i % 4;
        const x = 13 + kol * 24.5 + ((i * 37) % 7) - 3, y = (redova === 1 ? 80 : 71 + red * (21 / (redova - 1))) + ((i * 53) % 5) - 2;
        return `<div class="stvar soba-stvar" data-i="${i}" style="left:${x}%;top:${y}%;--ugao:${(i * 47 % 40) - 20}deg">${s.e}</div>`;
      }).join('')}
    </div>`;
  const mjesta = $$('.mjesto-sobe', t);
  const ormar = $('.ormar', t);
  let ostalo = stvari.length;
  $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
  $$('.soba-stvar', t).forEach(el => prevuci(el, {
    dodir: false,
    mete: () => mjesta,
    kadPusti: async (meta, klon) => {
      const s = stvari[el.dataset.i], m = SOBA_MJESTA[s.k];
      const Ime = s.r[0].toUpperCase() + s.r.slice(1);
      if (+meta.dataset.k !== s.k) {
        skoci(meta, 'odbij');
        zvuk.netacno();
        greska();
        reci(`${Ime} ne ${ide(s.r)} ${SOBA_MJESTA[+meta.dataset.k].gdje}.`);
        return false;
      }
      el.dataset.zakljucano = '1';
      if (s.k === 1) ormar.classList.add('otvoren');
      await upadni(klon, meta);
      el.classList.add('spremljeno');
      const ugao = `--ugao:${(ostalo * 29 % 16) - 8}deg`;
      if (s.k === 0) {
        const redovi = $$('.polica-red', meta);
        const red = redovi.find(r => r.childElementCount < 3) || redovi[1];
        red.insertAdjacentHTML('beforeend', `<span style="${ugao}">${s.e}</span>`);
      } else if (s.k === 1) $('.ormar-unutra', meta).insertAdjacentHTML('beforeend', `<span>${s.e}</span>`);
      else $('.posuda-unutra', meta).insertAdjacentHTML('beforeend', `<span style="${ugao}">${s.e}</span>`);
      skoci(meta, 'primi');
      zvuk.pop();
      iskreNa(meta, { broj: 8, daljina: 60 });
      radost();
      ostalo--;
      if (ostalo) { reci(`${Ime} ${ide(s.r)} ${m.gdje}.`); return true; }
      (async () => {
        $('.soba', t).classList.add('cista');
        ormar.classList.remove('otvoren');
        zvuk.tacno();
        iskreNa($('.soba', t), { broj: 18, daljina: 160, znakovi: ['✨', '⭐', '🫧'] });
        kaziUOblacicu(t, 'Soba je čista!');
        await reci('Soba je čista! ' + pohvala());
        if (!ziv()) return;
        await pauza(600);
        if (!ziv()) return;
        zavrsi(t, { kljuc: 'soba', nazad: '#/igre', ponovo: () => pokreni(soba) });
      })();
      return true;
    },
  }));
  reci(poruka);
}
