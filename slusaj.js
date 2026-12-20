'use strict';
// Igre slušanja: Ko se krije (zvukovi životinja) i Žabice pjevaju (pamćenje redoslijeda).

/* ========== Sintetizator glasova životinja ==========
   Svaki glas je niz "nota": izvor (oscilator i/ili šum), filteri (formanti), vibrato,
   treperenje jačine (am) i ovojnica. Sve je naše, pravi se uživo kroz WebAudio. */

const gl = (t, d, o) => ({ t, d, ...o });

function sviraj(note, glasnoca = 1) {
  let kraj = 0;
  try {
    const a = audio();
    const t0 = a.currentTime + 0.04;
    const izlaz = a.createGain();
    izlaz.gain.value = 0.9 * glasnoca;
    izlaz.connect(a.destination);
    note.forEach(n => { kraj = Math.max(kraj, n.t + n.d); nota(a, izlaz, t0 + n.t, n); });
    setTimeout(() => { try { izlaz.disconnect(); } catch (e) {} }, (kraj + 0.6) * 1000);
  } catch (e) {}
  return kraj;
}

function nota(a, izlaz, t, n) {
  const kraj = t + n.d;
  const mix = a.createGain();
  const izvori = [];
  if (n.tip) {
    const o = a.createOscillator();
    o.type = n.tip;
    const f = n.f || [[0, 440]];
    o.frequency.setValueAtTime(f[0][1], t);
    f.slice(1).forEach(([dt, v]) => o.frequency.linearRampToValueAtTime(v, t + dt));
    if (n.vib) {
      const l = a.createOscillator(), lg = a.createGain();
      l.frequency.value = n.vib[0]; lg.gain.value = n.vib[1];
      l.connect(lg).connect(o.frequency);
      izvori.push(l);
    }
    const og = a.createGain(); og.gain.value = n.ton ?? 1;
    o.connect(og).connect(mix);
    izvori.push(o);
  }
  if (n.sum) {
    const b = a.createBuffer(1, Math.floor(a.sampleRate * (n.d + 0.1)), a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = b;
    const sg = a.createGain(); sg.gain.value = n.sum;
    s.connect(sg).connect(mix);
    izvori.push(s);
  }
  // Filteri: lp (niskopropusni koji se mijenja), hp, ili formanti (paralelni pojasni).
  let poslije = mix;
  if (n.hp) {
    const h = a.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = n.hp;
    poslije.connect(h); poslije = h;
  }
  if (n.lp) {
    const l = a.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = n.q || 1;
    l.frequency.setValueAtTime(n.lp[0][1], t);
    n.lp.slice(1).forEach(([dt, v]) => l.frequency.linearRampToValueAtTime(v, t + dt));
    poslije.connect(l); poslije = l;
  }
  let filtrirano = poslije;
  if (n.fm) {
    filtrirano = a.createGain();
    n.fm.forEach(([f, Q, g]) => {
      const b = a.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = Q;
      if (Array.isArray(f)) { b.frequency.setValueAtTime(f[0][1], t); f.slice(1).forEach(([dt, v]) => b.frequency.linearRampToValueAtTime(v, t + dt)); }
      else b.frequency.value = f;
      const bg = a.createGain(); bg.gain.value = g;
      poslije.connect(b).connect(bg).connect(filtrirano);
    });
  }
  const ov = a.createGain();
  const e = n.e || [[0.02, 0.5], [n.d * 0.7, 0.4], [n.d, 0]];
  ov.gain.setValueAtTime(0.0001, t);
  e.forEach(([dt, v]) => ov.gain.linearRampToValueAtTime(Math.max(v, 0.0001), t + dt));
  if (n.am) {
    const am = a.createGain(); am.gain.value = 1 - n.am[1] / 2;
    const l = a.createOscillator(), lg = a.createGain();
    l.type = n.am[2] || 'sine'; l.frequency.value = n.am[0]; lg.gain.value = n.am[1] / 2;
    l.connect(lg).connect(am.gain);
    izvori.push(l);
    filtrirano.connect(am).connect(ov);
  } else filtrirano.connect(ov);
  ov.connect(izlaz);
  izvori.forEach(s => { s.start(t); s.stop(kraj + 0.05); });
}

const ponavljaj = (puta, razmak, napravi) => Array.from({ length: puta }, (_, i) => napravi(i * razmak, i));

const ZIVOTINJE = [
  { id: 'krava', e: '🐄', ime: 'krava', kaze: 'mu', tekst: 'Muuu!', lako: 1, glas: [
    gl(0, 1.5, { tip: 'sawtooth', f: [[0, 104], [0.25, 124], [1.1, 116], [1.5, 90]], vib: [5, 2], lp: [[0, 260], [0.35, 900], [1.1, 650], [1.5, 300]], q: 3,
      e: [[0.15, 0.7], [1.2, 0.6], [1.5, 0]] })] },
  { id: 'pas', e: '🐶', ime: 'pas', kaze: 'av av', tekst: 'Av! Av!', lako: 1, glas: ponavljaj(2, 0.34, t => [
    gl(t, 0.2, { tip: 'sawtooth', f: [[0, 520], [0.05, 620], [0.18, 320]], fm: [[1100, 1.2, 1.4], [2400, 2, 0.5]], e: [[0.01, 0.8], [0.07, 0.4], [0.2, 0]] }),
    gl(t, 0.14, { sum: 0.6, fm: [[1500, 0.8, 1]], e: [[0.005, 0.35], [0.14, 0]] })]).flat() },
  { id: 'macka', e: '🐱', ime: 'mačka', kaze: 'mijau', tekst: 'Mijau!', lako: 1, glas: [
    gl(0, 1.05, { tip: 'sawtooth', f: [[0, 480], [0.32, 740], [0.72, 650], [1.05, 430]], vib: [6, 8],
      fm: [[[[0, 380], [0.35, 950], [1.05, 450]], 5, 1.6], [[[0, 2400], [0.35, 1400], [1.05, 800]], 6, 0.9]],
      e: [[0.08, 0.6], [0.75, 0.55], [1.05, 0]] })] },
  { id: 'patka', e: '🦆', ime: 'patka', kaze: 'kva kva', tekst: 'Kva! Kva!', lako: 1, glas: ponavljaj(3, 0.24, t => gl(t, 0.18, {
    tip: 'sawtooth', f: [[0, 340], [0.15, 250]], fm: [[1250, 6, 2], [2600, 6, 1.2]], e: [[0.015, 0.8], [0.08, 0.5], [0.18, 0]] })) },
  { id: 'ovca', e: '🐑', ime: 'ovca', kaze: 'bee', tekst: 'Beee!', lako: 1, glas: [
    gl(0, 1.1, { tip: 'sawtooth', f: [[0, 330], [1.1, 290]], vib: [7.5, 30], fm: [[520, 4, 1.6], [1800, 5, 1]], am: [7.5, 0.5],
      e: [[0.08, 0.6], [0.9, 0.5], [1.1, 0]] })] },
  { id: 'pijetao', e: '🐓', ime: 'pijetao', kaze: 'kukuriku', tekst: 'Kukurikuuu!', lako: 1, glas: [
    ...[[0, 0.17, 540], [0.22, 0.17, 720], [0.44, 0.17, 700]].map(([t, d, f]) => gl(t, d, {
      tip: 'sawtooth', f: [[0, f], [d, f * 0.95]], fm: [[420, 4, 1.4], [t > 0.3 ? 2100 : 950, 5, 0.9]], e: [[0.02, 0.6], [d * 0.7, 0.5], [d, 0]] })),
    gl(0.66, 0.85, { tip: 'sawtooth', f: [[0, 950], [0.2, 980], [0.85, 600]], vib: [9, 14], fm: [[400, 4, 1.4], [900, 5, 1]], e: [[0.03, 0.65], [0.6, 0.5], [0.85, 0]] })] },
  { id: 'svinja', e: '🐷', ime: 'svinja', kaze: 'rok rok', tekst: 'Rok! Rok!', lako: 1, glas: ponavljaj(2, 0.34, t => [
    gl(t, 0.26, { tip: 'sawtooth', f: [[0, 170], [0.08, 215], [0.24, 140]], fm: [[450, 4, 1.8], [1000, 4, 1]], am: [38, 0.7, 'square'], e: [[0.02, 0.8], [0.26, 0]] }),
    gl(t, 0.22, { sum: 0.35, fm: [[400, 2, 1]], e: [[0.02, 0.3], [0.22, 0]] })]).flat() },
  { id: 'konj', e: '🐴', ime: 'konj', kaze: 'ihaha', tekst: 'Iiihaha!', lako: 1, glas: [
    gl(0, 1.25, { tip: 'sawtooth', f: [[0, 1100], [0.2, 1250], [1.25, 520]], vib: [11, 60], fm: [[700, 3, 1.4], [1800, 4, 1]], am: [11, 0.4],
      e: [[0.1, 0.5], [0.9, 0.45], [1.25, 0]] }),
    ...[1.32, 1.5].map(t => gl(t, 0.13, { tip: 'sawtooth', f: [[0, 480], [0.13, 400]], sum: 0.2, fm: [[700, 3, 1.5]], e: [[0.02, 0.45], [0.13, 0]] }))] },
  { id: 'zaba', e: '🐸', ime: 'žaba', kaze: 'kre kre', tekst: 'Kre! Kre!', glas: ponavljaj(2, 0.42, t => gl(t, 0.3, {
    tip: 'square', f: [[0, 120], [0.3, 105]], fm: [[900, 2.5, 2], [1900, 4, 0.6]], am: [28, 1, 'square'], e: [[0.02, 0.7], [0.3, 0]] })) },
  { id: 'sova', e: '🦉', ime: 'sova', kaze: 'hu hu', tekst: 'Hu! Hu-huuu!', glas: [[0, 0.36, 400], [0.62, 0.22, 420], [0.9, 0.5, 410]].map(([t, d, f]) => gl(t, d, {
    tip: 'sine', f: [[0, f], [d, f * 0.9]], lp: [[0, 900]], e: [[0.07, 0.75], [d * 0.6, 0.6], [d, 0]] })) },
  { id: 'ptica', e: '🐦', ime: 'ptica', kaze: 'ćiju ćiju', tekst: 'Ćiju! Ćiju!', glas: [0, 0.13, 0.5, 0.63].map((t, i) => gl(t, 0.11, {
    tip: 'sine', f: i % 2 ? [[0, 3800], [0.05, 2600], [0.1, 3400]] : [[0, 2500], [0.06, 4200], [0.1, 3000]], e: [[0.01, 0.35], [0.11, 0]] })) },
  { id: 'pcela', e: '🐝', ime: 'pčela', kaze: 'bzzz', tekst: 'Bzzzz!', glas: [
    gl(0, 1.4, { tip: 'sawtooth', f: [[0, 220], [0.6, 250], [1.4, 215]], vib: [9, 6], fm: [[1000, 1, 1.4], [2500, 2, 0.4]], am: [3, 0.4],
      e: [[0.12, 0.35], [1.2, 0.3], [1.4, 0]] })] },
  { id: 'lav', e: '🦁', ime: 'lav', kaze: 'rrrr', tekst: 'Rrrrraaa!', glas: [
    gl(0, 1.7, { tip: 'sawtooth', f: [[0, 70], [0.3, 112], [1.7, 60]], sum: 0.5, ton: 0.8, lp: [[0, 300], [0.35, 1400], [1.7, 350]], q: 4, am: [22, 0.6],
      e: [[0.15, 0.9], [1.2, 0.55], [1.7, 0]] })] },
  { id: 'vuk', e: '🐺', ime: 'vuk', kaze: 'auuu', tekst: 'Auuuu!', glas: [
    gl(0, 1.9, { tip: 'triangle', f: [[0, 380], [0.35, 620], [1.5, 560], [1.9, 380]], vib: [5, 7],
      fm: [[[[0, 800], [0.5, 420], [1.9, 380]], 4, 2], [[[0, 1200], [0.5, 800], [1.9, 700]], 5, 1]], e: [[0.25, 0.6], [1.5, 0.5], [1.9, 0]] })] },
  { id: 'zmija', e: '🐍', ime: 'zmija', kaze: 'sss', tekst: 'Ssssss!', glas: [
    gl(0, 1.3, { sum: 1, hp: 3500, fm: [[6000, 1, 1.2]], am: [4, 0.3], e: [[0.15, 0.4], [1.05, 0.35], [1.3, 0]] })] },
  { id: 'kokoska', e: '🐔', ime: 'kokoška', kaze: 'kokoko', tekst: 'Ko-ko-ko!', glas: [
    ...[0, 0.18, 0.36].map(t => gl(t, 0.09, { tip: 'sawtooth', f: [[0, 720], [0.06, 500]], fm: [[1100, 3, 1.8]], e: [[0.01, 0.6], [0.09, 0]] })),
    gl(0.6, 0.5, { tip: 'sawtooth', f: [[0, 640], [0.15, 820], [0.5, 600]], fm: [[1100, 3, 1.6], [2300, 4, 0.6]], e: [[0.03, 0.6], [0.4, 0.5], [0.5, 0]] })] },
];

const veliko = s => s[0].toUpperCase() + s.slice(1);

/* ========== Ko se krije? (zvukovi životinja) ========== */

const GRM = `<svg class="grm" viewBox="0 0 220 130" aria-hidden="true">
  <ellipse cx="110" cy="124" rx="100" ry="8" fill="rgb(0 0 0 / 0.12)"/>
  <circle cx="48" cy="86" r="40" fill="#3E9B45"/><circle cx="172" cy="86" r="40" fill="#3E9B45"/>
  <circle cx="82" cy="58" r="46" fill="#4DB052"/><circle cx="140" cy="56" r="48" fill="#4DB052"/>
  <circle cx="110" cy="92" r="40" fill="#58BD5A"/><circle cx="30" cy="104" r="24" fill="#58BD5A"/><circle cx="190" cy="104" r="24" fill="#58BD5A"/>
  <circle cx="68" cy="40" r="10" fill="#7ED36F" opacity=".8"/><circle cx="128" cy="30" r="12" fill="#7ED36F" opacity=".8"/><circle cx="100" cy="78" r="8" fill="#7ED36F" opacity=".7"/>
  <circle cx="160" cy="70" r="7" fill="#7ED36F" opacity=".7"/><circle cx="46" cy="80" r="6" fill="#7ED36F" opacity=".7"/>
  <circle cx="58" cy="66" r="5" fill="#F2453D"/><circle cx="150" cy="42" r="5" fill="#F2453D"/><circle cx="176" cy="92" r="5" fill="#F2453D"/><circle cx="96" cy="104" r="5" fill="#F2453D"/>
</svg>`;

function zvukovi() {
  const t = ekran({ nazad: '#/igre', naslov: 'Ko se krije?', klasa: 'zvukovi-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('zvukovi', [2, 5]);
  const brojOpcija = [3, 4, 6][tez - 1];
  const bazen = tez === 1 ? ZIVOTINJE.filter(z => z.lako) : ZIVOTINJE;
  const krugovi = uzmi(bazen, 5);
  let i = 0, zakljucano = true;

  t.innerHTML = `${tackeHtml(krugovi.length, 0)}
    ${vodic('Ko se krije iza grma? Slušaj!')}
    <div class="zvuk-scena">
      <span class="zs-oblak" style="left:8%;top:22px">☁️</span><span class="zs-oblak" style="left:46%;top:44px;font-size:40px;animation-delay:-6s">☁️</span>
      <div class="zs-brdo"></div><div class="zs-ograda"></div>
      <span class="zs-dekor" style="left:4%;bottom:44px;font-size:52px">🌳</span>
      <span class="zs-dekor" style="right:5%;bottom:48px;font-size:46px">🏡</span>
      <span class="zs-dekor" style="left:24%;bottom:14px;font-size:24px">🌼</span>
      <span class="zs-dekor" style="right:26%;bottom:10px;font-size:20px">🌼</span>
      <div class="zs-skrivena"></div>
      <button class="zs-grm" aria-label="Poslušaj još jednom">${GRM}</button>
      <button class="dugme okruglo zs-uho" style="--boja:var(--sljiva)" aria-label="Poslušaj još jednom">🔊</button>
    </div>
    <div class="opcije zvuk-opcije"></div>`;
  const grm = $('.zs-grm', t), skrivena = $('.zs-skrivena', t), op = $('.zvuk-opcije', t);

  // Grm se trese i lete notice dok se čuje glas.
  async function pustiGlas(z, sTekstom = true) {
    if (!ziv()) return;
    skoci(grm, 'trese');
    const trajanje = sviraj(z.glas);
    const tajmer = setInterval(() => { if (grm.isConnected) iskreNa(grm, { broj: 3, daljina: 70, znakovi: ['♪', '♫'] }); }, 380);
    iskreNa(grm, { broj: 3, daljina: 70, znakovi: ['♪', '♫'] });
    await pauza(trajanje * 1000 + 150);
    clearInterval(tajmer);
    if (!ziv() || !sTekstom) return;
    kaziUOblacicu(t, z.tekst);
    await reci(`${veliko(z.kaze)}, ${z.kaze}!`, { brzina: 0.8 });
  }

  async function krug() {
    const z = krugovi[i];
    zakljucano = true;
    skrivena.textContent = z.e;
    skrivena.classList.remove('izasla');
    t.querySelector('.zvuk-scena').classList.remove('otkriveno');
    const ostali = uzmi((bazen.length >= brojOpcija + 1 ? bazen : ZIVOTINJE).filter(x => x !== z && x.kaze !== z.kaze), brojOpcija - 1);
    const opcije = promijesaj([z, ...ostali]);
    const kol = brojOpcija === 4 ? 2 : 3;
    op.dataset.kolone = kol;
    op.style.setProperty('--kolone', kol);
    op.innerHTML = opcije.map(o => `<button class="opcija" data-id="${o.id}" aria-label="${html(o.ime)}"><span class="em">${o.e}</span></button>`).join('');
    $$('.opcija', op).forEach(b => b.addEventListener('click', () => odgovor(b, z)));
    const pitanje = i === 0 ? 'Ko se krije iza grma? Slušaj!' : nasumicno(['A ko je sad iza grma?', 'Slušaj, ko je ovo?', 'Ko se sad krije?']);
    kaziUOblacicu(t, pitanje);
    await reci(pitanje);
    if (!ziv() || krugovi[i] !== z) return;
    await pustiGlas(z);
    if (!ziv() || krugovi[i] !== z) return;
    kaziUOblacicu(t, 'Ko se tako glasa?');
    zakljucano = false;
  }

  async function odgovor(b, z) {
    if (zakljucano || b.classList.contains('pogresno')) return;
    const izabrana = ZIVOTINJE.find(x => x.id === b.dataset.id);
    if (izabrana !== z) {
      b.classList.add('pogresno');
      greska();
      zakljucano = true;
      sviraj(izabrana.glas, 0.6);
      await reci(`To je ${izabrana.ime}. ${veliko(izabrana.ime)} kaže ${izabrana.kaze}. Pokušaj ponovo.`);
      if (ziv() && krugovi[i] === z) zakljucano = false;
      return;
    }
    zakljucano = true;
    b.classList.add('tacno');
    zvuk.tacno();
    iskreNa(b);
    radost();
    // Životinja izađe iza grma.
    t.querySelector('.zvuk-scena').classList.add('otkriveno');
    skrivena.classList.add('izasla');
    iskreNa(skrivena, { broj: 10, daljina: 90 });
    $$('.tacke i', t)[i].classList.add('puna');
    $$('.tacke i', t)[i].classList.remove('sad');
    await pauza(250);
    sviraj(z.glas, 0.8);
    kaziUOblacicu(t, z.tekst);
    await reci(`${pohvala()} ${veliko(z.ime)} kaže ${z.kaze}.`);
    if (!ziv()) return;
    await pauza(500);
    if (!ziv()) return;
    i++;
    if (i < krugovi.length) {
      const sljedeca = $$('.tacke i', t)[i];
      if (sljedeca) sljedeca.classList.add('sad');
      krug();
    } else zavrsi(t, { kljuc: 'zvukovi', nazad: '#/igre', ponovo: () => pokreni(zvukovi) });
  }

  const ponovi = () => { if (!zakljucano) { zakljucano = true; pustiGlas(krugovi[i]).then(() => { if (ziv()) { kaziUOblacicu(t, 'Ko se tako glasa?'); zakljucano = false; } }); } };
  grm.addEventListener('click', ponovi);
  $('.zs-uho', t).addEventListener('click', ponovi);
  $('.vodic-maskota', t).addEventListener('click', ponovi);
  krug();
}

/* ========== Žabice pjevaju (pamćenje redoslijeda) ========== */

const ZABE = [
  { boja: '#4CC36F', tamna: '#2E9A4C', svijetla: '#B9EBC4', ime: 'zelena', m: 72 },
  { boja: '#FFC93B', tamna: '#D79A00', svijetla: '#FFEDB0', ime: 'žuta', m: 76 },
  { boja: '#2F8FE0', tamna: '#1D63A8', svijetla: '#BFDDF7', ime: 'plava', m: 79 },
  { boja: '#F2665D', tamna: '#C0392B', svijetla: '#FBC9C4', ime: 'crvena', m: 84 },
  { boja: '#A46BDB', tamna: '#7442A8', svijetla: '#E3CFF5', ime: 'ljubičasta', m: 81 },
];

const zabaSvg = z => `<svg class="zaba" viewBox="0 0 120 104" aria-hidden="true">
  <ellipse cx="22" cy="92" rx="16" ry="8" fill="${z.tamna}"/><ellipse cx="98" cy="92" rx="16" ry="8" fill="${z.tamna}"/>
  <ellipse cx="60" cy="68" rx="46" ry="32" fill="${z.boja}"/>
  <ellipse class="gusa" cx="60" cy="84" rx="18" ry="12" fill="${z.svijetla}"/>
  <ellipse cx="60" cy="76" rx="30" ry="16" fill="#fff" opacity=".22"/>
  <circle cx="36" cy="34" r="19" fill="${z.boja}"/><circle cx="84" cy="34" r="19" fill="${z.boja}"/>
  <circle cx="36" cy="32" r="12.5" fill="#fff"/><circle cx="84" cy="32" r="12.5" fill="#fff"/>
  <circle cx="38" cy="34" r="6.5" fill="#23304A"/><circle cx="82" cy="34" r="6.5" fill="#23304A"/>
  <circle cx="40" cy="31" r="2.2" fill="#fff"/><circle cx="84" cy="31" r="2.2" fill="#fff"/>
  <circle cx="26" cy="64" r="6" fill="#FF8FA3" opacity=".55"/><circle cx="94" cy="64" r="6" fill="#FF8FA3" opacity=".55"/>
  <path class="usta" d="M40 60 Q60 74 80 60" stroke="#23304A" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse class="usta-otv" cx="60" cy="63" rx="12" ry="9" fill="#8C2F48" stroke="#23304A" stroke-width="3"/>
</svg>`;

function pjevajNotu(m, glasnoca = 1) {
  const f = hz(m);
  sviraj([
    gl(0, 0.55, { tip: 'triangle', f: [[0, f * 1.04], [0.05, f]], e: [[0.01, 0.55], [0.15, 0.3], [0.55, 0]] }),
    gl(0, 0.25, { tip: 'sine', f: [[0, f * 2]], e: [[0.01, 0.2], [0.25, 0]] }),
  ], glasnoca);
}

function zabice() {
  const t = ekran({ nazad: '#/igre', naslov: 'Žabice pjevaju', klasa: 'zabice-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('zabice', [2, 5]);
  const broj = [3, 4, 5][tez - 1];
  const duzine = [[2, 2, 3, 3], [2, 3, 3, 4], [3, 3, 4, 5]][tez - 1];
  const brzina = [720, 640, 560][tez - 1];
  const zabe = ZABE.slice(0, broj).sort((a, b) => a.m - b.m);
  let k = 0, niz = [], unos = 0, zakljucano = true, greskeKruga = 0;

  t.innerHTML = `${tackeHtml(duzine.length, 0)}
    ${vodic('Slušaj kojim redom žabice pjevaju.')}
    <div class="bara-scena" data-broj="${broj}">
      <div class="bara-voda"><i></i><i></i><i></i></div>
      <span class="bara-dekor" style="left:3%;top:10px;font-size:40px">🌿</span>
      <span class="bara-dekor" style="right:4%;top:6px;font-size:44px">🌾</span>
      <span class="bara-dekor" style="right:12%;bottom:12px;font-size:24px">🪷</span>
      ${zabe.map((z, j) => `<button class="zabica" data-j="${j}" style="--boja:${z.boja};--svijetla:${z.svijetla}" aria-label="${z.ime} žabica">
        <span class="lopoc"></span>${zabaSvg(z)}</button>`).join('')}
    </div>
    <div class="zabice-red" aria-hidden="true"></div>`;
  const dugmad = $$('.zabica', t);
  const red = $('.zabice-red', t);

  function zapjevaj(j, glasnoca = 1) {
    const b = dugmad[j];
    b.classList.remove('pjeva'); void b.offsetWidth; b.classList.add('pjeva');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('pjeva'), Math.min(brzina - 120, 520));
    pjevajNotu(zabe[j].m, glasnoca);
    iskreNa(b, { broj: 2, daljina: 60, znakovi: ['♪', '♫'] });
  }

  // Kuglice ispod bare pokazuju koliko je nota u pjesmi i koliko si već ponovio.
  const kuglice = (dokle, boje) => {
    red.innerHTML = niz.map((j, n) => `<i class="${n < dokle ? 'puna' : ''}" style="${n < dokle || boje ? `--b:${zabe[j].boja}` : ''}"></i>`).join('');
  };

  async function odsviraj() {
    zakljucano = true;
    t.classList.add('slusa');
    kuglice(0);
    await pauza(400);
    for (let n = 0; n < niz.length; n++) {
      if (!ziv()) return;
      zapjevaj(niz[n]);
      await pauza(brzina);
    }
    if (!ziv()) return;
    t.classList.remove('slusa');
    unos = 0;
    zakljucano = false;
    kaziUOblacicu(t, 'Sad ti!');
    reci('Sad ti!');
  }

  async function krug() {
    const n = duzine[k];
    // Ako je pjesma ista dužine kao prošla, nova je, inače se dosadašnja produži.
    if (!niz.length || n <= niz.length) niz = [];
    while (niz.length < n) {
      let j;
      do j = Math.floor(Math.random() * broj); while (j === niz[niz.length - 1]);
      niz.push(j);
    }
    greskeKruga = 0;
    kuglice(0);
    const poruka = k === 0 ? 'Slušaj i gledaj kojim redom žabice pjevaju.' : `Sad pjevaju ${['', '', 'dvije', 'tri', 'četiri', 'pet'][n]} note. Slušaj!`;
    kaziUOblacicu(t, poruka);
    await reci(poruka);
    if (!ziv()) return;
    odsviraj();
  }

  dugmad.forEach(b => b.addEventListener('pointerdown', async () => {
    if (zakljucano) return;
    const j = +b.dataset.j;
    if (j !== niz[unos]) {
      zakljucano = true;
      skoci(b, 'kriva');
      zvuk.netacno();
      greska();
      greskeKruga++;
      kaziUOblacicu(t, 'Ups!');
      await reci(greskeKruga > 1 ? 'Ništa zato. Slušaj još jednom, polako.' : 'Ups! Slušaj još jednom.');
      if (!ziv()) return;
      odsviraj();
      return;
    }
    zapjevaj(j);
    unos++;
    kuglice(unos);
    if (unos < niz.length) return;
    // Cijela pjesma ponovljena.
    zakljucano = true;
    $$('.tacke i', t)[k].classList.add('puna');
    $$('.tacke i', t)[k].classList.remove('sad');
    await pauza(450);
    if (!ziv()) return;
    zvuk.tacno();
    radost();
    dugmad.forEach((d, n) => setTimeout(() => { if (d.isConnected) skoci(d, 'skace'); }, n * 90));
    iskreNa($('.bara-scena', t), { broj: 12, daljina: 120, znakovi: ['♪', '♫', '✨'] });
    kaziUOblacicu(t, pohvala());
    await reci(pohvala());
    if (!ziv()) return;
    k++;
    if (k < duzine.length) {
      $$('.tacke i', t)[k].classList.add('sad');
      await pauza(300);
      if (ziv()) krug();
    } else {
      // Završna pjesmica: sve žabice zajedno.
      zabe.forEach((_, j) => setTimeout(() => { if (ziv()) zapjevaj(j, 0.8); }, j * 180));
      await pauza(zabe.length * 180 + 600);
      if (ziv()) zavrsi(t, { kljuc: 'zabice', nazad: '#/igre', ponovo: () => pokreni(zabice) });
    }
  }));
  $('.vodic-maskota', t).addEventListener('click', () => { if (!zakljucano) odsviraj(); });
  krug();
}
