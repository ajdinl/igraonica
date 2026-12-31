'use strict';
// Listening games: Ko se krije (animal sounds) and Žabice pjevaju (remembering a sequence).

/* ========== Animal voice synthesizer ==========
   Every voice is a series of "notes": source (oscillator and/or noise), filters (formants), vibrato,
   amplitude tremolo (am) and an envelope. It is all our own, generated live through WebAudio. */

const gl = (t, d, o) => ({ t, d, ...o });

function sviraj(note, glasnoca = 1) {
  let kraj = 0;
  try {
    const a = audio();
    const t0 = a.currentTime + 0.04;
    const izlaz = a.createGain();
    izlaz.gain.value = 0.9 * glasnoca;
    izlaz.connect(a.destination);
    // The real animal recording if it is loaded, otherwise the synthesized sound (rez).
    note.flatMap(n => (n.snimak && !zvukoviBaferi[n.snimak] ? n.rez : [n])).forEach(n => {
      kraj = Math.max(kraj, n.t + n.d);
      if (n.snimak) pustiZvuk(a, izlaz, t0 + n.t, n); else nota(a, izlaz, t0 + n.t, n);
    });
    setTimeout(() => { try { izlaz.disconnect(); } catch (e) {} }, (kraj + 0.6) * 1000);
  } catch (e) {}
  return kraj;
}

// Real recordings of animals and things, authors and licenses are listed in zvukovi/IZVORI.txt.
const zvukoviBaferi = {};
const zivi = (ime, t, d, od, rez) => ({ t, d, snimak: ime, od, rez });
function ucitajZvukove() {
  ['pas', 'pijetao', 'svinja', ...Object.keys(SNIMCI)].filter(z => !(z in zvukoviBaferi)).forEach(z => {
    zvukoviBaferi[z] = null;
    dohvati(`zvukovi/${z}.mp3`, citajZvuk)
      .then(p => new Promise((da, ne) => audio().decodeAudioData(p, da, ne)))
      .then(b => { zvukoviBaferi[z] = b; }).catch(() => { delete zvukoviBaferi[z]; });
  });
}
window.addEventListener('load', () => setTimeout(ucitajZvukove, 1500));
window.addEventListener('hashchange', ucitajZvukove);
function pustiZvuk(a, izlaz, t, n) {
  const s = a.createBufferSource();
  s.buffer = zvukoviBaferi[n.snimak];
  // Short fade in and fade out, so the excerpt does not click.
  const g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + 0.008);
  g.gain.setValueAtTime(1, t + n.d - 0.04);
  g.gain.linearRampToValueAtTime(0, t + n.d);
  s.connect(g).connect(izlaz);
  s.start(t, n.od, n.d);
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
  // Filters: lp (sweeping low-pass), hp, or formants (parallel band-pass).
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
  { id: 'pas', e: '🐶', ime: 'pas', kaze: 'av av', tekst: 'Av! Av!', lako: 1, glas: ponavljaj(2, 0.45, t => zivi('pas', t, 0.3, 0, [
    gl(t, 0.2, { tip: 'sawtooth', f: [[0, 520], [0.05, 620], [0.18, 320]], fm: [[1100, 1.2, 1.4], [2400, 2, 0.5]], e: [[0.01, 0.8], [0.07, 0.4], [0.2, 0]] }),
    gl(t, 0.14, { sum: 0.6, fm: [[1500, 0.8, 1]], e: [[0.005, 0.35], [0.14, 0]] })])) },
  { id: 'macka', e: '🐱', ime: 'mačka', kaze: 'mijau', tekst: 'Mijau!', lako: 1, glas: [
    gl(0, 1.05, { tip: 'sawtooth', f: [[0, 480], [0.32, 740], [0.72, 650], [1.05, 430]], vib: [6, 8],
      fm: [[[[0, 380], [0.35, 950], [1.05, 450]], 5, 1.6], [[[0, 2400], [0.35, 1400], [1.05, 800]], 6, 0.9]],
      e: [[0.08, 0.6], [0.75, 0.55], [1.05, 0]] })] },
  { id: 'patka', e: '🦆', ime: 'patka', kaze: 'kva kva', tekst: 'Kva! Kva!', lako: 1, glas: ponavljaj(3, 0.24, t => gl(t, 0.18, {
    tip: 'sawtooth', f: [[0, 340], [0.15, 250]], fm: [[1250, 6, 2], [2600, 6, 1.2]], e: [[0.015, 0.8], [0.08, 0.5], [0.18, 0]] })) },
  { id: 'ovca', e: '🐑', ime: 'ovca', kaze: 'bee', tekst: 'Beee!', lako: 1, glas: [
    gl(0, 1.1, { tip: 'sawtooth', f: [[0, 330], [1.1, 290]], vib: [7.5, 30], fm: [[520, 4, 1.6], [1800, 5, 1]], am: [7.5, 0.5],
      e: [[0.08, 0.6], [0.9, 0.5], [1.1, 0]] })] },
  { id: 'pijetao', e: '🐓', ime: 'pijetao', kaze: 'kukuriku', tekst: 'Kukurikuuu!', lako: 1, glas: [zivi('pijetao', 0, 2.32, 0, [
    ...[[0, 0.17, 540], [0.22, 0.17, 720], [0.44, 0.17, 700]].map(([t, d, f]) => gl(t, d, {
      tip: 'sawtooth', f: [[0, f], [d, f * 0.95]], fm: [[420, 4, 1.4], [t > 0.3 ? 2100 : 950, 5, 0.9]], e: [[0.02, 0.6], [d * 0.7, 0.5], [d, 0]] })),
    gl(0.66, 0.85, { tip: 'sawtooth', f: [[0, 950], [0.2, 980], [0.85, 600]], vib: [9, 14], fm: [[400, 4, 1.4], [900, 5, 1]], e: [[0.03, 0.65], [0.6, 0.5], [0.85, 0]] })])] },
  { id: 'svinja', e: '🐷', ime: 'svinja', kaze: 'hrok hrok', tekst: 'Hrok! Hrok!', lako: 1, glas: ponavljaj(2, 0.52, (t, i) => zivi('svinja', t, 0.32, i * 0.5, [
    gl(t, 0.26, { tip: 'sawtooth', f: [[0, 170], [0.08, 215], [0.24, 140]], fm: [[450, 4, 1.8], [1000, 4, 1]], am: [38, 0.7, 'square'], e: [[0.02, 0.8], [0.26, 0]] }),
    gl(t, 0.22, { sum: 0.35, fm: [[400, 2, 1]], e: [[0.02, 0.3], [0.22, 0]] })])) },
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
// Background music is silent in listening games (it returns on another screen).
const tisina = () => { muzika.utisana = true; muzika.stop(); };

/* ========== Who is hiding? (animal sounds) ========== */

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
  const t = ekran({ nazad: '#/muzika-sve', naslov: 'Ko se krije?', klasa: 'zvukovi-ekran' });
  tisina();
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

  // The bush shakes and notes fly while the voice is heard.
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
    // The animal comes out from behind the bush.
    t.querySelector('.zvuk-scena').classList.add('otkriveno');
    skrivena.classList.add('izasla');
    iskreNa(skrivena, { broj: 10, daljina: 90 });
    $$('.tacke i', t)[i].classList.add('puna');
    $$('.tacke i', t)[i].classList.remove('sad');
    await pauza(250);
    sviraj(z.glas, 0.8);
    kaziUOblacicu(t, z.tekst);
    await reci(`${pohvalaKratka()} ${veliko(z.ime)} kaže ${z.kaze}.`);
    if (!ziv()) return;
    await pauza(500);
    if (!ziv()) return;
    i++;
    if (i < krugovi.length) {
      const sljedeca = $$('.tacke i', t)[i];
      if (sljedeca) sljedeca.classList.add('sad');
      krug();
    } else zavrsi(t, { kljuc: 'zvukovi', nazad: '#/muzika-sve', ponovo: () => pokreni(zvukovi) });
  }

  const ponovi = () => { if (!zakljucano) { zakljucano = true; pustiGlas(krugovi[i]).then(() => { if (ziv()) { kaziUOblacicu(t, 'Ko se tako glasa?'); zakljucano = false; } }); } };
  grm.addEventListener('click', ponovi);
  $('.zs-uho', t).addEventListener('click', ponovi);
  $('.vodic-maskota', t).addEventListener('click', ponovi);
  krug();
}

/* ========== Singing frogs (remembering a sequence) ========== */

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
  const t = ekran({ nazad: '#/muzika-sve', naslov: 'Žabice pjevaju', klasa: 'zabice-ekran' });
  tisina();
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

  // The balls below the pond show how many notes the song has and how many have been repeated.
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
    // A song of the same length as the previous one is a new one, otherwise the current one is extended.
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
    // The whole song was repeated.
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
      // Final song: all frogs together.
      zabe.forEach((_, j) => setTimeout(() => { if (ziv()) zapjevaj(j, 0.8); }, j * 180));
      await pauza(zabe.length * 180 + 600);
      if (ziv()) zavrsi(t, { kljuc: 'zabice', nazad: '#/muzika-sve', ponovo: () => pokreni(zabice) });
    }
  }));
  $('.vodic-maskota', t).addEventListener('click', () => { if (!zakljucano) odsviraj(); });
  krug();
}

/* ========== Sounds of things (for imitating and counting) ========== */

const zvono = t => [[1, 0.5], [2.4, 0.22], [3.9, 0.1]].map(([p, j]) => gl(t, 1, { tip: 'sine', f: [[0, 1320 * p]], e: [[0.005, j], [0.15, j * 0.5], [1, 0]] }));
const bum = t => [gl(t, 0.42, { tip: 'sine', f: [[0, 160], [0.14, 55]], e: [[0.005, 1], [0.42, 0]] }), gl(t, 0.08, { sum: 0.5, lp: [[0, 400]], e: [[0.003, 0.5], [0.08, 0]] })];
const tik = (t, visoko) => [gl(t, 0.05, { tip: 'square', f: [[0, visoko ? 2200 : 1500]], fm: [[visoko ? 2200 : 1500, 4, 1.5]], e: [[0.002, 0.5], [0.05, 0]] })];

const STVARI = [
  { id: 'voz', e: '🚂', ime: 'voz', kaze: 'šššš', tekst: 'Šššš! Tu-tuuu!', glas: [
    ...[0, 0.24, 0.48, 0.72].map(t => gl(t, 0.18, { sum: 1, hp: 1800, fm: [[3200, 1, 1.4]], e: [[0.02, 0.45], [0.18, 0]] })),
    gl(0.95, 0.6, { tip: 'sine', f: [[0, 660]], vib: [6, 4], e: [[0.04, 0.35], [0.5, 0.3], [0.6, 0]] }),
    gl(0.95, 0.6, { tip: 'sine', f: [[0, 830]], vib: [6, 4], e: [[0.04, 0.25], [0.5, 0.2], [0.6, 0]] })] },
  { id: 'zvono', e: '🔔', ime: 'zvono', kaze: 'cin cin', tekst: 'Cin! Cin!', jedan: 0.4, glas: [...zvono(0), ...zvono(0.5)] },
  { id: 'auto', e: '🚗', ime: 'auto', kaze: 'brm brm', tekst: 'Brrrm! Brrrm!', glas: [
    gl(0, 1.3, { tip: 'sawtooth', f: [[0, 60], [0.3, 95], [0.65, 72], [1.05, 110], [1.3, 90]], am: [26, 0.8], lp: [[0, 520]], q: 2, e: [[0.08, 0.7], [1.1, 0.6], [1.3, 0]] })] },
  { id: 'sat', e: '⏰', ime: 'sat', kaze: 'tik tak', tekst: 'Tik! Tak!', jedan: 0.3, glas: [0, 0.5, 1, 1.5].flatMap((t, i) => tik(t, i % 2 === 0)) },
  { id: 'bubanj', e: '🥁', ime: 'bubanj', kaze: 'bum bum', tekst: 'Bum! Bum!', jedan: 0.4, glas: [...bum(0), ...bum(0.48)] },
];
// One "call" (for counting): the notes up to this time.
Object.entries({ pas: 0.3, patka: 0.2, zaba: 0.4, svinja: 0.3, kokoska: 0.15, sova: 0.5, ptica: 0.12 })
  .forEach(([id, j]) => { ZIVOTINJE.find(z => z.id === id).jedan = j; });
const SVI_ZVUCI = [...ZIVOTINJE, ...STVARI];
// Real recordings: parts [when, duration, offset in the recording]. The synthesized sound is the fallback until the recording loads.
const SNIMCI = {
  krava: [[0, 1.8, 0]], macka: [[0, 0.85, 0]], patka: [[0, 1.55, 0]], ovca: [[0, 1.25, 0]], konj: [[0, 1.75, 0]], zaba: [[0, 1.5, 0]],
  sova: [[0, 1.3, 0]], ptica: [[0, 0.95, 0]], pcela: [[0, 1.9, 0]], lav: [[0, 2, 0]], vuk: [[0, 2.9, 0]], zmija: [[0, 1.5, 0]], kokoska: [[0, 2.15, 0]],
  voz: [[0, 2.55, 0]], zvono: [[0, 1.1, 0], [0.6, 1.1, 0]], auto: [[0, 1.4, 0]], sat: [0, 0.5, 1, 1.5].map(t => [t, 0.3, 0]), bubanj: [[0, 0.48, 0], [0.5, 0.7, 0]],
};
// One call for counting, cut from the same recording.
const JEDAN_POZIV = { patka: [0.46, 0], zaba: [0.3, 0.34], kokoska: [0.5, 1.49], sova: [0.48, 0.66], ptica: [0.35, 0], zvono: [0.6, 0], sat: [0.3, 0], bubanj: [0.48, 0] };
SVI_ZVUCI.forEach(z => {
  if (z.jedan) z.poziv = z.glas.filter(x => x.t < z.jedan);
  if (JEDAN_POZIV[z.id]) z.poziv = [zivi(z.id, 0, ...JEDAN_POZIV[z.id], z.poziv)];
  if (SNIMCI[z.id]) { const rez = z.glas; z.glas = SNIMCI[z.id].map(([t, d, od], i) => zivi(z.id, t, d, od, i ? [] : rez)); }
});
const zvukPoId = id => SVI_ZVUCI.find(z => z.id === id);

/* ========== Imitate (Sounds): hear a sound, repeat it, record yourself ========== */

const OPONASAJ_LAKO = ['krava', 'pas', 'macka', 'ovca', 'patka', 'sova', 'bubanj', 'sat', 'konj'];
const OPONASAJ_TESKO = ['zmija', 'pcela', 'lav', 'voz', 'zvono', 'auto', 'zaba', 'pijetao', 'kokoska', 'svinja'];
const BOJE_SCENE = ['#FFD5C2', '#CDEBFF', '#D9F2C7', '#EAD9FF', '#FFF0B8', '#FFD6E7'];

function oponasaj() {
  const t = ekran({ nazad: '#/glasovi-sve', naslov: 'Oponašaj', klasa: 'oponasaj-ekran' });
  tisina();
  const ziv = sesijaZiva();
  const tez = tezina('oponasaj', [2, 5]);
  const plan = [[5, 0], [3, 3], [1, 5]][tez - 1];
  const lista = [...uzmi(OPONASAJ_LAKO, plan[0]), ...uzmi(OPONASAJ_TESKO, plan[1])].map(zvukPoId);
  const naPutu = !!igra.nivo && snimac.podrzano();
  const snimljeno = new Set();
  let i = 0, karta = 0;
  snimac.ocisti();

  function prikazi() {
    const moja = ++karta;
    const z = lista[i];
    const poruka = `${veliko(z.ime)} kaže ${z.kaze}. Sad ti!`;
    t.innerHTML = `${tackeHtml(lista.length, i)}
      ${vodic(poruka)}
      <div class="op-scena" style="--pozadina:${BOJE_SCENE[i % BOJE_SCENE.length]}">
        <div class="op-reflektor"></div>
        <button class="op-lik" aria-label="${html(z.ime)}">${z.e}</button>
        <div class="op-oblak"><span>${html(z.tekst)}</span></div>
      </div>
      <div class="glas-alati">
        <button class="dugme okruglo krug op-cuj" style="--boja:var(--sljiva)" aria-label="Poslušaj">🔊</button>
        ${snimac.podrzano() ? `<button class="dugme okruglo krug snimi" style="--boja:var(--paradajz)" aria-label="Snimi svoj glas">🎤</button>
        <button class="dugme okruglo krug pusti-me" style="--boja:var(--trava)" aria-label="Poslušaj sebe" disabled>▶</button>` : ''}
      </div>
      <div class="glas-nav">
        <button class="dugme okruglo prije" aria-label="Prethodna" ${i === 0 ? 'disabled' : ''}>‹</button>
        <button class="dugme siroko dalje" style="--boja:var(--more)" aria-label="Sljedeća">›</button>
      </div>`;
    const lik = $('.op-lik', t), oblak = $('.op-oblak', t);

    async function cuj() {
      if (!ziv() || moja !== karta) return;
      skoci(lik, 'klimni');
      oblak.classList.add('vidi');
      const d = sviraj(z.glas);
      iskreNa(lik, { broj: 4, daljina: 80, znakovi: ['♪', '♫'] });
      await pauza(d * 1000 + 120);
      if (!ziv() || moja !== karta) return;
      await reci(`${veliko(z.kaze)}!`, { brzina: 0.8 });
    }
    lik.addEventListener('click', cuj);
    $('.op-cuj', t).addEventListener('click', cuj);
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    $('.prije', t).addEventListener('click', () => { if (i >= lista.length) return; snimac.zaustavi(); i--; prikazi(); });
    $('.dalje', t).addEventListener('click', e => {
      if (i >= lista.length) return; // already finished, a fast second touch
      snimac.zaustavi();
      iskreNa(e.currentTarget, { broj: 8, daljina: 60 });
      radost();
      i++;
      if (i < lista.length) return prikazi();
      snimac.ocisti();
      if (naPutu) igra.greske = snimljeno.size >= Math.ceil(lista.length / 2) ? 0 : snimljeno.size ? 1 : 3;
      zavrsi(t, { kljuc: 'oponasaj', nazad: '#/glasovi-sve', ponovo: () => pokreni(oponasaj) });
    });

    const snimi = $('.snimi', t), pustiMe = $('.pusti-me', t);
    if (snimi) {
      snimi.addEventListener('click', async () => {
        if (snimac.snima()) { snimac.zaustavi(); return; }
        if (snimi.classList.contains('snima')) return; // the microphone is still starting
        try {
          snimi.classList.add('snima'); snimi.textContent = '■';
          kaziUOblacicu(t, 'Slušam te...');
          const url = await snimac.snimi(5000);
          if (!ziv() || moja !== karta) return;
          snimi.classList.remove('snima'); snimi.textContent = '🎤';
          if (!url) return;
          snimljeno.add(i);
          pustiMe.disabled = false;
          kaziUOblacicu(t, 'Ovo si ti!');
          await snimac.pusti(url);
          if (!ziv() || moja !== karta) return;
          // The character answers with its own voice.
          kaziUOblacicu(t, `${veliko(z.ime)} ti odgovara!`);
          t.querySelector('.op-scena').classList.add('sretan');
          skoci(lik, 'klimni');
          const d = sviraj(z.glas, 0.8);
          iskreNa(lik, { broj: 10, daljina: 100, znakovi: ['💛', '✨', '♪'] });
          await pauza(d * 1000 + 100);
          if (!ziv() || moja !== karta) return;
          radost();
          reci('Bravo! Baš ste isti!');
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
      await reci(i === 0 ? 'Slušaj i oponašaj.' : nasumicno(['A ko je ovo?', 'Slušaj!', 'Hajde dalje!']));
      if (!ziv() || moja !== karta) return;
      await cuj();
      if (!ziv() || moja !== karta) return;
      kaziUOblacicu(t, snimac.podrzano() ? 'Sad ti! Pritisni mikrofon i ponovi.' : 'Sad ti! Ponovi glasno.');
      reci('Sad ti!');
    })();
  }
  prikazi();
}

/* ========== How many times? (counting sounds) ========== */

function kolikoPuta() {
  const t = ekran({ nazad: '#/muzika-sve', naslov: 'Koliko puta?', klasa: 'koliko-ekran' });
  tisina();
  const ziv = sesijaZiva();
  const tez = tezina('koliko', [2, 5]);
  const [od, doB, brojOpcija] = [[1, 3, 3], [1, 4, 4], [2, 5, 4]][tez - 1];
  const razmak = [0.8, 0.65, 0.52][tez - 1];
  const izvori = uzmi(SVI_ZVUCI.filter(z => z.jedan), 5);
  let prosli = 0;
  const brojevi = izvori.map(() => { let n; do n = od + Math.floor(Math.random() * (doB - od + 1)); while (n === prosli); prosli = n; return n; });
  let i = 0, zakljucano = true, pokazi = tez < 3;

  t.innerHTML = `${tackeHtml(izvori.length, 0)}
    ${vodic('Slušaj i broji!')}
    <div class="koliko-scena">
      <div class="zs-brdo"></div>
      <span class="zs-oblak" style="left:6%;top:16px">☁️</span>
      <button class="koliko-lik" aria-label="Poslušaj još jednom"></button>
      <div class="koliko-traka"></div>
      <button class="dugme okruglo zs-uho" style="--boja:var(--sljiva)" aria-label="Poslušaj još jednom">🔊</button>
    </div>
    <div class="opcije koliko-opcije"></div>`;
  const lik = $('.koliko-lik', t), traka = $('.koliko-traka', t), op = $('.koliko-opcije', t);

  async function pusti(saTackama) {
    const z = izvori[i], n = brojevi[i];
    const jedan = z.poziv;
    zakljucano = true;
    traka.innerHTML = '';
    await pauza(300);
    for (let k = 0; k < n; k++) {
      if (!ziv() || izvori[i] !== z) return;
      sviraj(jedan);
      skoci(lik, 'klimni');
      if (saTackama) traka.insertAdjacentHTML('beforeend', `<span class="koliko-znak">${z.e}</span>`);
      await pauza(razmak * 1000);
    }
    await pauza(250);
    if (!ziv() || izvori[i] !== z) return;
    kaziUOblacicu(t, `Koliko puta?`);
    zakljucano = false;
  }

  async function krug() {
    const z = izvori[i];
    lik.textContent = z.e;
    traka.innerHTML = '';
    const opcije = new Set([brojevi[i]]);
    const sve = Array.from({ length: doB - od + 1 }, (_, k) => od + k);
    promijesaj(sve).forEach(b => { if (opcije.size < brojOpcija) opcije.add(b); });
    const kol = brojOpcija === 4 ? 2 : 3;
    op.dataset.kolone = kol;
    op.style.setProperty('--kolone', kol);
    op.innerHTML = [...opcije].sort((a, b) => a - b).map(b => `<button class="opcija" data-b="${b}" aria-label="${b}"><span class="broj">${b}</span><span class="tackice">${'<i></i>'.repeat(b)}</span></button>`).join('');
    $$('.opcija', op).forEach(b => b.addEventListener('click', () => odgovor(b)));
    const glagol = { pas: 'zalajati', zvono: 'zazvoniti', bubanj: 'udariti', sat: 'otkucati', patka: 'zakvakati', zaba: 'zakreketati', kokoska: 'zakokodakati', sova: 'huknuti', svinja: 'zagroktati', ptica: 'zacvrkutati' }[z.id] || 'se oglasiti';
    // "se" goes right after "će": Koliko puta će se lav oglasiti?
    const poruka = glagol.startsWith('se ') ? `Koliko puta će se ${z.ime} ${glagol.slice(3)}?` : `Koliko puta će ${z.ime} ${glagol}?`;
    kaziUOblacicu(t, poruka);
    await reci(i === 0 ? `Slušaj i broji. ${poruka}` : poruka);
    if (!ziv() || izvori[i] !== z) return;
    pusti(pokazi);
  }

  async function odgovor(b) {
    if (zakljucano || b.classList.contains('pogresno')) return;
    const n = brojevi[i], z = izvori[i];
    if (+b.dataset.b !== n) {
      b.classList.add('pogresno');
      zvuk.netacno();
      greska();
      zakljucano = true;
      kaziUOblacicu(t, 'Slušaj još jednom.');
      await reci('Hajde da brojimo zajedno.');
      if (!ziv() || izvori[i] !== z) return;
      // Once more, now with pictures and counting aloud.
      traka.innerHTML = '';
      const jedan = z.poziv;
      for (let k = 0; k < n; k++) {
        if (!ziv() || izvori[i] !== z) return;
        sviraj(jedan);
        skoci(lik, 'klimni');
        traka.insertAdjacentHTML('beforeend', `<span class="koliko-znak">${z.e}<b>${k + 1}</b></span>`);
        await reci(BROJEVI[k] || String(k + 1));
        await pauza(250);
      }
      if (!ziv() || izvori[i] !== z) return;
      kaziUOblacicu(t, 'Koliko puta?');
      zakljucano = false;
      return;
    }
    zakljucano = true;
    b.classList.add('tacno');
    zvuk.tacno();
    iskreNa(b);
    radost();
    traka.innerHTML = Array.from({ length: n }, (_, k) => `<span class="koliko-znak">${z.e}<b>${k + 1}</b></span>`).join('');
    $$('.tacke i', t)[i].classList.add('puna');
    $$('.tacke i', t)[i].classList.remove('sad');
    await reci(`${pohvalaKratka()} Tačno ${BROJEVI[n - 1] || String(n)} ${n === 1 ? 'put' : 'puta'}.`);
    if (!ziv()) return;
    await pauza(500);
    if (!ziv()) return;
    i++;
    if (i < izvori.length) { $$('.tacke i', t)[i].classList.add('sad'); krug(); }
    else zavrsi(t, { kljuc: 'koliko', nazad: '#/muzika-sve', ponovo: () => pokreni(kolikoPuta) });
  }

  const ponovi = () => { if (!zakljucano) pusti(pokazi); };
  lik.addEventListener('click', ponovi);
  $('.zs-uho', t).addEventListener('click', ponovi);
  $('.vodic-maskota', t).addEventListener('click', ponovi);
  krug();
}

/* ========== Play with the frogs (free play and learning a song) ========== */

const ZABE_DUGA = [
  { boja: '#F2453D', tamna: '#B8302A', svijetla: '#FBC9C4', ime: 'crvena' },
  { boja: '#FF9A2E', tamna: '#C26A0E', svijetla: '#FFDDB8', ime: 'narandžasta' },
  { boja: '#FFC93B', tamna: '#D79A00', svijetla: '#FFEDB0', ime: 'žuta' },
  { boja: '#4CC36F', tamna: '#2E9A4C', svijetla: '#B9EBC4', ime: 'zelena' },
  { boja: '#3FC1C9', tamna: '#24878D', svijetla: '#C2EEF0', ime: 'tirkizna' },
  { boja: '#2F8FE0', tamna: '#1D63A8', svijetla: '#BFDDF7', ime: 'plava' },
  { boja: '#A46BDB', tamna: '#7442A8', svijetla: '#E3CFF5', ime: 'ljubičasta' },
  { boja: '#FF7FB0', tamna: '#C94C7E', svijetla: '#FFD3E4', ime: 'roza' },
];
const SKALA = [72, 74, 76, 77, 79, 81, 83, 84]; // C major, from do to do

// Our own songs: [scale degree 0 to 7, duration in beats].
const PJESMICE = [
  { id: 'zabica', e: '🐸', ime: 'Žabica skače', note: [[0, 1], [2, 1], [4, 1], [2, 1], [0, 1], [2, 1], [4, 2]] },
  { id: 'kisa', e: '🌧️', ime: 'Kiša pada', note: [[4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]] },
  { id: 'sovica', e: '🦉', ime: 'Sovica leti', note: [[0, 1], [2, 1], [4, 1], [7, 2], [5, 1], [4, 1], [2, 1], [4, 2], [3, 1], [2, 1], [1, 1], [0, 2]] },
  { id: 'zvjezdica', e: '⭐', ime: 'Zvjezdica sija', note: [[4, 1], [5, 1], [4, 1], [2, 1], [4, 1], [5, 1], [4, 2], [7, 1], [6, 1], [5, 1], [4, 1], [2, 1], [1, 1], [0, 2]] },
];

function sviranjeNivo() {
  return igra.nivo ? sviranje(PJESMICE[[0, 2, 3][igra.nivo.tezina - 1]].id) : sviranje();
}

function sviranje(pjesmaId) {
  const t = ekran({ nazad: '#/muzika-sve', naslov: 'Sviraj sa žabicama', klasa: 'sviranje-ekran' });
  tisina();
  const ziv = sesijaZiva();
  const naPutu = !!igra.nivo;
  let pjesma = null, korak = 0, zakljucano = false, moje = [], sesijaPjesme = 0;

  t.innerHTML = `${vodic(naPutu ? 'Hajde da naučimo pjesmicu!' : 'Dodiruj žabice i sviraj!')}
    <div class="bara-scena sviranje">
      <div class="bara-voda"><i></i><i></i><i></i></div>
      <span class="bara-dekor" style="left:3%;top:8px;font-size:36px">🌿</span>
      <span class="bara-dekor" style="right:4%;top:6px;font-size:38px">🌾</span>
      ${ZABE_DUGA.map((z, j) => `<button class="zabica mala" data-j="${j}" style="--boja:${z.boja};--svijetla:${z.svijetla};left:${13 + j * 10.6}%;top:${j % 2 ? 31 : 69}%" aria-label="${z.ime} žabica">
        <span class="lopoc"></span>${zabaSvg(z)}</button>`).join('')}
    </div>
    ${naPutu ? '' : `<div class="pjesmice">
      ${PJESMICE.map(p => `<button class="pjesmica" data-id="${p.id}"><span>${p.e}</span>${html(p.ime)}</button>`).join('')}
      <button class="pjesmica moja" disabled><span>🎵</span>Moja pjesma</button>
    </div>`}`;
  const dugmad = $$('.zabica', t);

  function zapjevaj(j, trajanje = 450) {
    const b = dugmad[j];
    b.classList.remove('pjeva'); void b.offsetWidth; b.classList.add('pjeva');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('pjeva'), Math.max(200, trajanje - 60));
    pjevajNotu(SKALA[j]);
    iskreNa(b, { broj: 2, daljina: 50, znakovi: ['♪', '♫'] });
  }
  const oznaci = j => dugmad.forEach((d, n) => d.classList.toggle('sljedeca', n === j));

  async function odsvirajNiz(niz, otkucaj, moja) {
    zakljucano = true;
    for (const [j, d] of niz) {
      if (!ziv() || moja !== sesijaPjesme) return false;
      zapjevaj(j, d * otkucaj);
      await pauza(d * otkucaj);
    }
    zakljucano = false;
    return ziv() && moja === sesijaPjesme;
  }

  async function nauci(p) {
    const moja = ++sesijaPjesme;
    pjesma = p; korak = 0;
    zakljucano = true;
    oznaci(-1);
    $$('.pjesmica', t).forEach(b => b.classList.toggle('izabrano', b.dataset.id === p.id));
    kaziUOblacicu(t, `${p.ime}. Slušaj!`);
    await reci(`${p.ime}. Slušaj!`);
    if (!ziv() || moja !== sesijaPjesme) return;
    if (!await odsvirajNiz(p.note, 420, moja)) return;
    korak = 0;
    kaziUOblacicu(t, 'Sad ti! Dodiruj žabicu koja svijetli.');
    reci('Sad ti! Dodiruj žabicu koja svijetli.');
    oznaci(p.note[0][0]);
  }

  async function gotovaPjesma(p) {
    const moja = sesijaPjesme;
    pjesma = null;
    oznaci(-1);
    zakljucano = true;
    await pauza(500);
    if (!ziv() || moja !== sesijaPjesme) return;
    kaziUOblacicu(t, 'Naučili smo pjesmicu!');
    zvuk.bravo();
    radost();
    dugmad.forEach((d, n) => setTimeout(() => { if (d.isConnected) skoci(d, 'skace'); }, n * 70));
    iskreNa($('.bara-scena', t), { broj: 16, daljina: 140, znakovi: ['♪', '♫', '✨', '⭐'] });
    await reci('Bravo! Sad je sviraš ti!');
    if (!ziv() || moja !== sesijaPjesme) return;
    if (naPutu) return zavrsi(t, { kljuc: 'sviranje', nazad: '#/muzika-sve', ponovo: () => pokreni(sviranjeNivo) });
    const nova = nagrada('sviranje');
    letiZvijezda($('.bara-scena', t));
    if (nova) setTimeout(() => pokaziNaljepnicu(nova), 900);
    zakljucano = false;
    kaziUOblacicu(t, 'Izaberi novu pjesmicu ili sviraj sam.');
  }

  dugmad.forEach(b => b.addEventListener('pointerdown', () => {
    if (zakljucano) return;
    const j = +b.dataset.j;
    zapjevaj(j);
    if (!pjesma) {
      // Free play: remembers the last 24 notes with their rhythm.
      moje.push([j, performance.now()]);
      if (moje.length > 24) moje.shift();
      const m = $('.pjesmica.moja', t);
      if (m) m.disabled = moje.length < 3;
      return;
    }
    if (j !== pjesma.note[korak][0]) {
      if (naPutu) greska();
      skoci(dugmad[pjesma.note[korak][0]], 'skace');
      return;
    }
    korak++;
    if (korak >= pjesma.note.length) return gotovaPjesma(pjesma);
    oznaci(pjesma.note[korak][0]);
  }));

  $$('.pjesmica[data-id]', t).forEach(b => b.addEventListener('click', () => {
    if (pjesma && pjesma.id === b.dataset.id && zakljucano) return;
    zvuk.klik();
    nauci(PJESMICE.find(p => p.id === b.dataset.id));
  }));
  const moja = $('.pjesmica.moja', t);
  if (moja) moja.addEventListener('click', async () => {
    if (moje.length < 3 || zakljucano) return;
    const s = ++sesijaPjesme;
    zakljucano = true;
    pjesma = null; oznaci(-1);
    $$('.pjesmica', t).forEach(b => b.classList.remove('izabrano'));
    const niz = moje.map(([j, vr], k) => [j, k < moje.length - 1 ? Math.min(900, Math.max(180, moje[k + 1][1] - vr)) : 500]);
    kaziUOblacicu(t, 'Ovo je tvoja pjesma!');
    await reci('Slušaj tvoju pjesmu!');
    if (!ziv() || s !== sesijaPjesme) return;
    if (!await odsvirajNiz(niz, 1, s)) return;
    radost();
    kaziUOblacicu(t, 'Lijepo sviraš!');
  });
  $('.vodic-maskota', t).addEventListener('click', () => { if (pjesma && !zakljucano) nauci(pjesma); else reci(naPutu ? 'Dodiruj žabicu koja svijetli.' : 'Dodiruj žabice i sviraj!'); });

  if (pjesmaId) nauci(PJESMICE.find(p => p.id === pjesmaId));
  else reci('Dodiruj žabice i sviraj! Ili izaberi pjesmicu.');
}
