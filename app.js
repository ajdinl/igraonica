'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Zvuk i glas ---------- */

// Zvuk radi i kad je iPhone na nečujnom (Safari 16.4+)
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

let ac = null;
function audio() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function ton(od, doF, trajanje, tip = 'sine', jacina = 0.18, kasnjenje = 0) {
  try {
    const a = audio();
    const t = a.currentTime + kasnjenje;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(od, t);
    o.frequency.exponentialRampToValueAtTime(doF, t + trajanje * 0.7);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(jacina, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + trajanje);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + trajanje + 0.03);
  } catch (e) {}
}

const zvuk = {
  klik: () => ton(700, 600, 0.07, 'triangle', 0.12),
  pop: () => ton(380, 900, 0.12, 'sine', 0.22),
  nazad: () => ton(500, 300, 0.1, 'triangle', 0.12),
  bravo: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, 0.22, 'triangle', 0.18, i * 0.11)),
};

let glas = null;
function nadjiGlas() {
  if (!('speechSynthesis' in window)) return;
  const v = speechSynthesis.getVoices();
  glas = v.find(x => /^bs/i.test(x.lang)) || v.find(x => /^hr/i.test(x.lang)) || v.find(x => /^sr/i.test(x.lang)) || null;
}
if ('speechSynthesis' in window) {
  nadjiGlas();
  speechSynthesis.addEventListener('voiceschanged', nadjiGlas);
}

function reci(tekst) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(tekst);
  u.lang = glas ? glas.lang : 'hr-HR';
  if (glas) u.voice = glas;
  u.rate = 0.85;
  u.pitch = 1.1;
  speechSynthesis.speak(u);
}

/* ---------- Spremanje ---------- */

const spremi = (k, v) => { try { localStorage.setItem('igraonica:' + k, JSON.stringify(v)); } catch (e) {} };
const ucitaj = (k, def) => { try { const v = localStorage.getItem('igraonica:' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };

/* ---------- Boje ---------- */

const BOJE = [
  { b: '#F2453D', ime: 'crvena' },
  { b: '#FF9A2E', ime: 'narandžasta' },
  { b: '#FFD93B', ime: 'žuta' },
  { b: '#9BDB4D', ime: 'svijetlo zelena' },
  { b: '#2EAA4F', ime: 'zelena' },
  { b: '#7FD3F7', ime: 'svijetlo plava' },
  { b: '#2F6FE0', ime: 'plava' },
  { b: '#9B5BD6', ime: 'ljubičasta' },
  { b: '#FF8FC8', ime: 'roza' },
  { b: '#F5C9A0', ime: 'boja kože' },
  { b: '#8B5A34', ime: 'smeđa' },
  { b: '#A3ABB5', ime: 'siva' },
  { b: '#2B2B2B', ime: 'crna' },
  { b: null, ime: 'gumica' },
];

const izabranaBoja = { bojanje: BOJE[0], crtanje: BOJE[6] };

function napraviPaletu(el) {
  const za = el.dataset.za;
  el.innerHTML = '';
  BOJE.forEach(boja => {
    const d = document.createElement('button');
    d.className = 'boja' + (boja.b ? '' : ' gumica');
    d.style.setProperty('--b', boja.b || '#fff');
    d.setAttribute('aria-label', boja.ime);
    if (!boja.b) d.textContent = '🧽';
    if (boja === izabranaBoja[za]) d.classList.add('izabrano');
    d.addEventListener('pointerdown', () => {
      izabranaBoja[za] = boja;
      $$('.boja', el).forEach(x => x.classList.toggle('izabrano', x === d));
      zvuk.klik();
      reci(boja.ime);
    });
    el.appendChild(d);
  });
}
$$('.paleta').forEach(napraviPaletu);

/* ---------- Pritisak na dugmad (brži od :active na iOS) ---------- */

document.addEventListener('pointerdown', e => {
  const t = e.target.closest('.plocica, .dugme, .slicica');
  if (t) t.classList.add('pritisnuto');
});
const pusti = () => $$('.pritisnuto').forEach(x => x.classList.remove('pritisnuto'));
document.addEventListener('pointerup', pusti);
document.addEventListener('pointercancel', pusti);

/* ---------- Konfete ---------- */

function slavlje() {
  const k = $('#konfete');
  k.innerHTML = '';
  const boje = BOJE.filter(b => b.b).map(b => b.b);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('i');
      c.className = 'konfeta';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = boje[i % boje.length];
      c.style.setProperty('--x', (Math.random() * 120 - 60) + 'px');
      c.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      c.style.setProperty('--t', (1.4 + Math.random() * 1.2) + 's');
      c.style.animationDelay = Math.random() * 0.4 + 's';
      k.appendChild(c);
    }
  }
  const z = document.createElement('div');
  z.className = 'bravo';
  z.textContent = '⭐';
  k.appendChild(z);
  zvuk.bravo();
  setTimeout(() => reci('Bravo!'), 500);
  setTimeout(() => { k.innerHTML = ''; }, 3200);
}

/* ---------- Bojanka ---------- */

function svgCrteza(c, boje = {}) {
  const div = document.createElement('div');
  div.innerHTML = `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">${c.svg}</svg>`;
  const svg = div.firstChild;
  $$('.r', svg).forEach((el, i) => {
    el.dataset.i = i;
    if (boje[i]) el.style.fill = boje[i];
  });
  return svg;
}

function napraviGaleriju() {
  const g = $('#galerija');
  g.innerHTML = '';
  CRTEZI.forEach(c => {
    const a = document.createElement('a');
    a.className = 'slicica';
    a.href = '#/bojanje/' + c.id;
    a.setAttribute('aria-label', c.ime);
    a.appendChild(svgCrteza(c, ucitaj('boje:' + c.id, {})));
    g.appendChild(a);
  });
}

let bojanje = null; // { c, boje, istorija, svg }

function otvoriBojanku(id) {
  const c = CRTEZI.find(x => x.id === id);
  if (!c) { location.hash = '#/bojanke'; return; }
  const boje = ucitaj('boje:' + c.id, {});
  const svg = svgCrteza(c, boje);
  bojanje = { c, boje, istorija: [], svg };
  const okvir = $('#crtez');
  okvir.innerHTML = '';
  okvir.appendChild(svg);
  $('#bojanje-nazad').disabled = true;

  svg.addEventListener('pointerdown', e => {
    const el = e.target.closest('.r');
    if (!el) return;
    e.preventDefault();
    const i = el.dataset.i;
    const nova = izabranaBoja.bojanje.b; // null = gumica
    const stara = bojanje.boje[i] || null;
    if (stara === nova) return;
    bojanje.istorija.push([i, stara]);
    postaviBoju(i, nova);
    $('#bojanje-nazad').disabled = false;
    zvuk.pop();
    provjeriGotovo(true);
  });
  provjeriGotovo(false);
}

function postaviBoju(i, boja) {
  const el = $(`.r[data-i="${i}"]`, bojanje.svg);
  if (boja) { bojanje.boje[i] = boja; el.style.fill = boja; }
  else { delete bojanje.boje[i]; el.style.fill = ''; }
  spremi('boje:' + bojanje.c.id, bojanje.boje);
}

function provjeriGotovo(slavi) {
  const ukupno = $$('.r', bojanje.svg).length;
  const gotovo = Object.keys(bojanje.boje).length === ukupno;
  if (gotovo && slavi && !bojanje.bioGotov) slavlje();
  bojanje.bioGotov = gotovo;
}

$('#bojanje-nazad').addEventListener('click', () => {
  if (!bojanje || !bojanje.istorija.length) return;
  const [i, stara] = bojanje.istorija.pop();
  postaviBoju(i, stara);
  provjeriGotovo(false);
  zvuk.nazad();
  $('#bojanje-nazad').disabled = !bojanje.istorija.length;
});

/* ---------- Slobodno crtanje ---------- */

const platno = $('#platno');
const ctx = platno.getContext('2d');
// [{b, d, t:[[x,y],...]}] koordinate podijeljene širinom platna, da se oblik ne razvuče kad se ekran okrene
let potezi = ucitaj('crtanje2', []);
let debljina = 14;
let trenutni = null;

function velicinaPlatna() {
  const r = platno.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  platno.width = Math.round(r.width * dpr);
  platno.height = Math.round(r.height * dpr);
  nacrtajSve();
}

function nacrtajPotez(p) {
  const w = platno.width, h = platno.width;
  const s = w / 360; // debljina je zadana za širinu od 360 px
  ctx.strokeStyle = p.b || '#fff';
  ctx.fillStyle = p.b || '#fff';
  ctx.lineWidth = p.d * s * (p.b ? 1 : 1.8);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const t = p.t;
  if (t.length === 1) {
    ctx.beginPath();
    ctx.arc(t[0][0] * w, t[0][1] * h, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(t[0][0] * w, t[0][1] * h);
  for (let i = 1; i < t.length - 1; i++) {
    const mx = (t[i][0] + t[i + 1][0]) / 2, my = (t[i][1] + t[i + 1][1]) / 2;
    ctx.quadraticCurveTo(t[i][0] * w, t[i][1] * h, mx * w, my * h);
  }
  const z = t[t.length - 1];
  ctx.lineTo(z[0] * w, z[1] * h);
  ctx.stroke();
}

function nacrtajSve() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, platno.width, platno.height);
  potezi.forEach(nacrtajPotez);
  if (trenutni) nacrtajPotez(trenutni);
  $('#crtanje-nazad').disabled = !potezi.length;
}

function tacka(e) {
  const r = platno.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width];
}

platno.addEventListener('pointerdown', e => {
  if (trenutni) return; // samo jedan prst
  e.preventDefault();
  platno.setPointerCapture(e.pointerId);
  trenutni = { b: izabranaBoja.crtanje.b, d: debljina, t: [tacka(e)], id: e.pointerId };
  nacrtajPotez(trenutni);
});
platno.addEventListener('pointermove', e => {
  if (!trenutni || e.pointerId !== trenutni.id) return;
  let lista = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (!lista.length) lista = [e];
  lista.forEach(x => trenutni.t.push(tacka(x)));
  nacrtajSve();
});
function zavrsiPotez(e) {
  if (!trenutni || e.pointerId !== trenutni.id) return;
  const { b, d, t } = trenutni;
  // zaokruži na 4 decimale da spremanje bude manje
  potezi.push({ b, d, t: t.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]) });
  trenutni = null;
  spremi('crtanje2', potezi);
  nacrtajSve();
}
platno.addEventListener('pointerup', zavrsiPotez);
platno.addEventListener('pointercancel', zavrsiPotez);

$$('.debljina').forEach(b => b.addEventListener('click', () => {
  debljina = +b.dataset.d;
  $$('.debljina').forEach(x => x.classList.toggle('izabrano', x === b));
  zvuk.klik();
}));

$('#crtanje-nazad').addEventListener('click', () => {
  if (!potezi.length) return;
  potezi.pop();
  spremi('crtanje2', potezi);
  nacrtajSve();
  zvuk.nazad();
});

$('#crtanje-obrisi').addEventListener('click', () => {
  if (!potezi.length) return;
  zvuk.klik();
  $('#potvrda').hidden = false;
});
$('#potvrda-ne').addEventListener('click', () => { $('#potvrda').hidden = true; zvuk.nazad(); });
$('#potvrda-da').addEventListener('click', () => {
  $('#potvrda').hidden = true;
  potezi = [];
  spremi('crtanje2', potezi);
  nacrtajSve();
  zvuk.pop();
});

window.addEventListener('resize', () => { if (!$('#crtanje').hidden) velicinaPlatna(); });

/* ---------- Navigacija ---------- */

function prikazi(id) {
  $$('.ekran').forEach(s => { s.hidden = s.id !== id; });
}

function ruta() {
  const dijelovi = location.hash.replace(/^#\/?/, '').split('/');
  switch (dijelovi[0]) {
    case 'bojanke': napraviGaleriju(); prikazi('bojanke'); break;
    case 'bojanje': prikazi('bojanje'); otvoriBojanku(dijelovi[1]); break;
    case 'crtanje': prikazi('crtanje'); velicinaPlatna(); break;
    default: prikazi('pocetna');
  }
}
window.addEventListener('hashchange', () => { zvuk.klik(); ruta(); });
ruta();

/* ---------- Rad bez interneta ---------- */

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
