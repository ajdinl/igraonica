'use strict';
// The world of the app: Sovica (the guide), sparkles, flying stars and finger dragging.

/* ---------- Sovica ---------- */

function maskota(klasa = '') {
  return `<svg class="maskota ${klasa}" viewBox="0 0 200 220" aria-hidden="true">
    <g class="m-sve">
      <ellipse class="m-noga" cx="78" cy="208" rx="17" ry="8"/>
      <ellipse class="m-noga" cx="122" cy="208" rx="17" ry="8"/>
      <g class="m-krilo lijevo"><path d="M36 108 C4 136 8 184 48 194 C42 166 46 136 36 108 Z"/></g>
      <g class="m-krilo desno"><path d="M164 108 C196 136 192 184 152 194 C158 166 154 136 164 108 Z"/></g>
      <path class="m-cuperak" d="M50 70 L38 16 L90 50 Z"/>
      <path class="m-cuperak" d="M150 70 L162 16 L110 50 Z"/>
      <path class="m-tijelo" d="M100 32 C162 32 186 88 182 138 C178 190 146 212 100 212 C54 212 22 190 18 138 C14 88 38 32 100 32 Z"/>
      <path class="m-stomak" d="M100 122 C140 122 152 152 148 176 C144 200 124 208 100 208 C76 208 56 200 52 176 C48 152 60 122 100 122 Z"/>
      <path class="m-perje" d="M78 152 q11 9 22 0 q11 9 22 0 M67 172 q11 9 22 0 q11 9 22 0 q11 9 22 0 M78 192 q11 9 22 0 q11 9 22 0"/>
      <circle class="m-lice" cx="71" cy="94" r="37"/>
      <circle class="m-lice" cx="129" cy="94" r="37"/>
      <g class="m-oko"><circle cx="71" cy="94" r="26" fill="#fff"/><circle class="m-zjenica" cx="75" cy="97" r="15"/><circle cx="80" cy="90" r="5.5" fill="#fff"/></g>
      <g class="m-oko"><circle cx="129" cy="94" r="26" fill="#fff"/><circle class="m-zjenica" cx="125" cy="97" r="15"/><circle cx="130" cy="90" r="5.5" fill="#fff"/></g>
      <path class="m-sretne-oci" d="M52 100 Q71 76 90 100 M110 100 Q129 76 148 100"/>
      <ellipse class="m-obraz" cx="48" cy="130" rx="12" ry="7"/>
      <ellipse class="m-obraz" cx="152" cy="130" rx="12" ry="7"/>
      <ellipse class="m-usta" cx="100" cy="138" rx="10" ry="9"/>
      <path class="m-kljun" d="M86 118 Q100 110 114 118 L100 138 Z"/>
      <circle class="m-cvijet" cx="150" cy="44" r="9"/>
      <circle class="m-cvijet-s" cx="150" cy="44" r="4"/>
    </g>
  </svg>`;
}

// Guide: Sovica and a speech bubble. Touching Sovica repeats the sentence.
function vodic(tekst, klasa = '') {
  return `<div class="vodic ${klasa}">
    <button class="vodic-maskota" aria-label="Ponovi">${maskota()}</button>
    <div class="oblacic"><p>${html(tekst)}</p><button class="ponovi" aria-label="Ponovi pitanje">🔊</button></div>
  </div>`;
}
// The speaker in the bubble does the same as touching Sovica (every screen knows what to repeat:
// a story sentence, an animal sound, a question). Without Sovica it reads the bubble text.
document.addEventListener('click', e => {
  const b = e.target.closest('.oblacic .ponovi');
  if (!b) return;
  skoci(b);
  const m = b.closest('.vodic') && b.closest('.vodic').querySelector('.vodic-maskota');
  const p = b.parentElement.querySelector('p');
  if (m) m.click(); else if (p) reci(p.textContent);
});

function stanjeMaskote(stanje, ms = 1400) {
  document.body.classList.add(stanje);
  clearTimeout(stanjeMaskote['t' + stanje]);
  stanjeMaskote['t' + stanje] = setTimeout(() => document.body.classList.remove(stanje), ms);
}
const radost = () => { document.body.classList.remove('hmm'); stanjeMaskote('radost', 1500); };
const hmm = () => stanjeMaskote('hmm', 1000);
// Wrong answer: Sovica gets thoughtful, and the mistake counts towards the level's stars.
const greska = () => { igra.greske++; hmm(); };

// Makes an element hop briefly (restarts the CSS animation).
function skoci(el, klasa = 'skoci') {
  if (!el) return;
  el.classList.remove(klasa); void el.offsetWidth; el.classList.add(klasa);
}

// Blinking
(function trepci() {
  setTimeout(() => {
    $$('.maskota').forEach(m => m.classList.add('trepce'));
    setTimeout(() => $$('.maskota').forEach(m => m.classList.remove('trepce')), 140);
    trepci();
  }, 2500 + Math.random() * 3000);
})();

/* ---------- Sparkles and the flying star ---------- */

const tiho = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function iskre(x, y, { broj = 12, znakovi = ['⭐', '✨', '💛'], daljina = 90 } = {}) {
  if (tiho() || !document.body.animate) return;
  for (let i = 0; i < broj; i++) {
    const s = document.createElement('span');
    s.className = 'iskra';
    s.textContent = znakovi[i % znakovi.length];
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    document.body.appendChild(s);
    const ugao = (i / broj) * Math.PI * 2 + Math.random() * 0.5;
    const d = daljina * (0.6 + Math.random() * 0.6);
    s.animate([
      { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(ugao) * d}px), calc(-50% + ${Math.sin(ugao) * d}px)) scale(1.1) rotate(${Math.random() * 180}deg)`, opacity: 0 },
    ], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
  }
}
const sredina = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const iskreNa = (el, o) => iskre(...sredina(el), o);

function letiZvijezda(odEl) {
  const cilj = [...$$('.zvjezdice')].find(z => z.offsetParent);
  if (!cilj || !odEl || tiho() || !document.body.animate) return;
  const [x1, y1] = sredina(odEl), [x2, y2] = sredina(cilj);
  const s = document.createElement('span');
  s.className = 'iskra leti';
  s.textContent = '⭐';
  s.style.left = x1 + 'px';
  s.style.top = y1 + 'px';
  document.body.appendChild(s);
  s.animate([
    { transform: 'translate(-50%,-50%) scale(1)' },
    { transform: `translate(calc(-50% + ${(x2 - x1) * 0.4}px), calc(-50% + ${(y2 - y1) * 0.4 - 80}px)) scale(2.2)`, offset: 0.4 },
    { transform: `translate(calc(-50% + ${x2 - x1}px), calc(-50% + ${y2 - y1}px)) scale(0.6)` },
  ], { duration: 1000, easing: 'ease-in-out' }).onfinish = () => {
    s.remove();
    cilj.classList.remove('puls'); void cilj.offsetWidth; cilj.classList.add('puls');
    zvuk.zvjezdica();
  };
}

/* ---------- Finger dragging ----------
   prevuci(el, { mete: () => [elements], kadPusti(target|null, clone) => Promise<boolean> })
   If kadPusti returns false, the item goes back to its place. A short touch without movement
   counts as "drop on the first target", so a child who cannot drag yet can play too. */

// Options: dodir = false turns off "short touch drops on the first target" (when there are several targets),
// velicina = () => [w, h] gives the clone a different size while dragged (e.g. a puzzle piece at full size).
function prevuci(el, { mete, kadPusti, dodir = true, velicina = null }) {
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('prazno') || el.dataset.zakljucano) return;
    e.preventDefault();
    const prst = e.pointerId;
    let r = el.getBoundingClientRect();
    let dx = e.clientX - r.left, dy = e.clientY - r.top;
    if (velicina) {
      const [w, h] = velicina();
      dx *= w / r.width; dy *= h / r.height;
      r = { left: e.clientX - dx, top: e.clientY - dy, width: w, height: h };
    }
    const klon = el.cloneNode(true);
    klon.classList.add('vuce');
    Object.assign(klon.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(klon);
    el.classList.add('prazno');
    zvuk.podigni();
    let pomak = 0, iznad = null;
    // Among the targets under the finger (with some tolerance) take the one whose center is closest.
    const nadji = ev => {
      let naj = null, d = Infinity;
      mete().forEach(m => {
        const b = m.getBoundingClientRect();
        if (ev.clientX > b.left - 20 && ev.clientX < b.right + 20 && ev.clientY > b.top - 20 && ev.clientY < b.bottom + 20) {
          const x = Math.hypot(ev.clientX - b.left - b.width / 2, ev.clientY - b.top - b.height / 2);
          if (x < d) { d = x; naj = m; }
        }
      });
      return naj;
    };
    const pomjeri = ev => {
      if (ev.pointerId !== prst) return;
      const x = ev.clientX - dx - r.left, y = ev.clientY - dy - r.top;
      pomak = Math.max(pomak, Math.hypot(x, y));
      klon.style.transform = `translate(${x}px, ${y}px) scale(1.15) rotate(${Math.max(-12, Math.min(12, x / 20))}deg)`;
      const m = nadji(ev);
      if (m !== iznad) { if (iznad) iznad.classList.remove('iznad'); if (m) m.classList.add('iznad'); iznad = m; }
    };
    const vrati = () => {
      const gotovo = () => { klon.remove(); el.classList.remove('prazno'); };
      if (!klon.animate) return gotovo();
      const o = el.getBoundingClientRect();
      const nazad = `translate(${o.left + o.width / 2 - r.left - r.width / 2}px, ${o.top + o.height / 2 - r.top - r.height / 2}px) scale(${o.width / r.width}, ${o.height / r.height})`;
      klon.animate([{ transform: klon.style.transform || 'none' }, { transform: nazad }], { duration: 280, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }).onfinish = gotovo;
      setTimeout(gotovo, 450);
    };
    const kraj = async ev => {
      if (ev.pointerId !== prst) return;
      window.removeEventListener('pointermove', pomjeri);
      window.removeEventListener('pointerup', kraj);
      window.removeEventListener('pointercancel', kraj);
      if (iznad) iznad.classList.remove('iznad');
      let meta = nadji(ev);
      if (!meta && pomak < 10 && dodir) meta = mete()[0] || null;
      const ok = meta ? await kadPusti(meta, klon) : false;
      if (ok) klon.remove(); else vrati();
    };
    window.addEventListener('pointermove', pomjeri);
    window.addEventListener('pointerup', kraj);
    window.addEventListener('pointercancel', kraj);
  });
}

// The clone lands exactly on the given rectangle (e.g. a puzzle piece in its place).
function pristani(klon, cilj) {
  const L = parseFloat(klon.style.left), T = parseFloat(klon.style.top);
  const w = parseFloat(klon.style.width), h = parseFloat(klon.style.height);
  return new Promise(res => {
    if (!klon.animate) return res();
    const a = klon.animate([
      { transform: klon.style.transform || 'none' },
      { transform: `translate(${cilj.left + cilj.width / 2 - L - w / 2}px, ${cilj.top + cilj.height / 2 - T - h / 2}px) scale(${cilj.width / w}, ${cilj.height / h})` },
    ], { duration: 180, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = res;
    setTimeout(res, 320);
  });
}

// Moves the clone to the center of the target and shrinks it (as if "eaten" or "put away").
function upadni(klon, meta) {
  const [x2, y2] = sredina(meta);
  const L = parseFloat(klon.style.left), T = parseFloat(klon.style.top);
  const w = parseFloat(klon.style.width), h = parseFloat(klon.style.height);
  return new Promise(res => {
    if (!klon.animate) return res();
    const a = klon.animate([
      { transform: klon.style.transform || 'none' },
      { transform: `translate(${x2 - L - w / 2}px, ${y2 - T - h / 2}px) scale(0.15)`, opacity: 0.3 },
    ], { duration: 320, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = res;
    setTimeout(res, 500);
  });
}
