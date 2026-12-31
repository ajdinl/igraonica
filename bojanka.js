'use strict';

/* ---------- Palette ---------- */

const izabranaBoja = { bojanje: BOJE[0], crtanje: BOJE[6] };

// Drawing only: rainbow brush and stamps (stickers placed by touch).
const DUGA = { b: 'duga', ime: 'duga' };
const PECAT = { b: 'pecat', ime: 'pečati' };
const PECATI = ['⭐', '❤️', '🌸', '🦋', '🐞', '☀️', '🌈', '🐶', '🐱', '🚗', '🍎', '🎈'];
let izabraniPecat = PECATI[0];
const VELICINE_PECATA = [28, 42, 62]; // coloring only
let velicinaPecata = 42;

function napraviPaletu(el) {
  const za = el.dataset.za;
  el.innerHTML = '';
  const izbor = za === 'crtanje' ? [...BOJE, DUGA, PECAT] : [...BOJE, PECAT];
  izbor.forEach(boja => {
    const d = document.createElement('button');
    d.className = 'boja' + (boja.b ? '' : ' gumica') + (boja === DUGA ? ' duga' : '') + (boja === PECAT ? ' pecat' : '');
    d.style.setProperty('--b', boja.b && boja.b[0] === '#' ? boja.b : '#fff');
    d.setAttribute('aria-label', boja.ime);
    if (!boja.b) d.textContent = '🧽';
    if (boja === PECAT) d.textContent = izabraniPecat;
    if (boja === izabranaBoja[za]) d.classList.add('izabrano');
    d.addEventListener('pointerdown', () => {
      izabranaBoja[za] = boja;
      $$('.boja', el).forEach(x => x.classList.toggle('izabrano', x === d));
      zvuk.klik();
      pokaziPecate(el, boja === PECAT);
      reci(boja === PECAT ? 'Izaberi pečat i dodirni crtež.' : boja.ime);
    });
    el.appendChild(d);
  });
}

function pokaziPecate(paleta, da) {
  const r = paleta.previousElementSibling;
  r.hidden = !da;
  if (!da || r.childElementCount) return;
  if (paleta.dataset.za === 'bojanje') {
    VELICINE_PECATA.forEach(v => {
      const b = document.createElement('button');
      b.className = 'pecat-velicina' + (v === velicinaPecata ? ' izabrano' : '');
      b.setAttribute('aria-label', ['Mali pečat', 'Srednji pečat', 'Veliki pečat'][VELICINE_PECATA.indexOf(v)]);
      b.innerHTML = `<i style="--v:${Math.round(v * 0.42)}px"></i>`;
      b.addEventListener('pointerdown', () => {
        velicinaPecata = v;
        $$('.pecat-velicina', r).forEach(x => x.classList.toggle('izabrano', x === b));
        zvuk.klik();
      });
      r.appendChild(b);
    });
    const crta = document.createElement('span');
    crta.className = 'pecati-crta';
    r.appendChild(crta);
  }
  PECATI.forEach(p => {
    const b = document.createElement('button');
    b.className = 'pecat-izbor' + (p === izabraniPecat ? ' izabrano' : '');
    b.textContent = p;
    b.addEventListener('pointerdown', () => {
      izabraniPecat = p;
      $$('.pecat-izbor', r).forEach(x => x.classList.toggle('izabrano', x === b));
      $('.boja.pecat', paleta).textContent = p;
      zvuk.pop();
    });
    r.appendChild(b);
  });
}
$$('.paleta').forEach(napraviPaletu);

/* ---------- Coloring ---------- */

function svgCrteza(c, boje = {}, pecati = []) {
  const div = document.createElement('div');
  div.innerHTML = `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">${c.svg}</svg>`;
  const svg = div.firstChild;
  $$('.r', svg).forEach((el, i) => {
    el.dataset.i = i;
    if (boje[i]) el.style.fill = boje[i];
  });
  pecati.forEach(p => dodajPecatSvg(svg, p));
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
    a.appendChild(svgCrteza(c, ucitaj('boje:' + c.id, {}), ucitaj('pecati:' + c.id, [])));
    g.appendChild(a);
  });
}

function dodajPecatSvg(svg, p) {
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  t.setAttribute('class', 'pecat-svg');
  t.setAttribute('x', p.x); t.setAttribute('y', p.y);
  t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
  t.setAttribute('font-size', p.v || 42);
  t.textContent = p.s;
  svg.appendChild(t);
}

let bojanje = null; // { c, boje, istorija, svg }

function otvoriBojanku(id) {
  const c = CRTEZI.find(x => x.id === id);
  if (!c) { location.hash = '#/bojanke'; return; }
  const boje = ucitaj('boje:' + c.id, {});
  const pecati = ucitaj('pecati:' + c.id, []);
  const svg = svgCrteza(c, boje, pecati);
  bojanje = { c, boje, pecati, istorija: [], svg };
  const okvir = $('#crtez');
  okvir.innerHTML = '';
  okvir.appendChild(svg);
  $('#bojanje-nazad').disabled = true;

  svg.addEventListener('pointerdown', e => {
    if (izabranaBoja.bojanje === PECAT) {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      const p = { s: izabraniPecat, v: velicinaPecata, x: Math.round((e.clientX - r.left) / r.width * 300), y: Math.round((e.clientY - r.top) / r.height * 300) };
      bojanje.pecati.push(p);
      dodajPecatSvg(svg, p);
      spremi('pecati:' + c.id, bojanje.pecati);
      bojanje.istorija.push(['p']);
      $('#bojanje-nazad').disabled = false;
      zvuk.pop();
      iskre(e.clientX, e.clientY, { broj: 6, daljina: 40, znakovi: ['✨'] });
      return;
    }
    if (!izabranaBoja.bojanje.b && bojanje.pecati.length) {
      const r = svg.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 300, y = (e.clientY - r.top) / r.height * 300;
      let najbliza = -1, najmanje = Infinity;
      bojanje.pecati.forEach((p, k) => {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < (p.v || 42) * 0.6 + 8 && d < najmanje) { najmanje = d; najbliza = k; }
      });
      if (najbliza >= 0) {
        e.preventDefault();
        const [p] = bojanje.pecati.splice(najbliza, 1);
        bojanje.istorija.push(['pb', najbliza, p]);
        nacrtajPecate();
        spremi('pecati:' + c.id, bojanje.pecati);
        $('#bojanje-nazad').disabled = false;
        zvuk.netacno();
        iskre(e.clientX, e.clientY, { broj: 6, daljina: 36, znakovi: ['💨'] });
        return;
      }
    }
    const el = e.target.closest('.r');
    if (!el) return;
    e.preventDefault();
    const i = el.dataset.i;
    const nova = izabranaBoja.bojanje.b; // null = eraser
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

function nacrtajPecate() {
  $$('.pecat-svg', bojanje.svg).forEach(x => x.remove());
  bojanje.pecati.forEach(p => dodajPecatSvg(bojanje.svg, p));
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
  if (gotovo && slavi && !bojanje.bioGotov) {
    const nova = nagrada('bojanka');
    slavlje();
    setTimeout(() => reci(pohvala()), 500);
    if (nova) setTimeout(() => pokaziNaljepnicu(nova), 1800);
  }
  bojanje.bioGotov = gotovo;
}

$('#bojanje-nazad').addEventListener('click', () => {
  if (!bojanje || !bojanje.istorija.length) return;
  const [i, stara, vrati] = bojanje.istorija.pop();
  if (i === 'pb') {
    bojanje.pecati.splice(stara, 0, vrati);
    nacrtajPecate();
    spremi('pecati:' + bojanje.c.id, bojanje.pecati);
  } else if (i === 'p') {
    bojanje.pecati.pop();
    const zadnji = $$('.pecat-svg', bojanje.svg).pop();
    if (zadnji) zadnji.remove();
    spremi('pecati:' + bojanje.c.id, bojanje.pecati);
  } else postaviBoju(i, stara);
  provjeriGotovo(false);
  zvuk.nazad();
  $('#bojanje-nazad').disabled = !bojanje.istorija.length;
});

/* ---------- Free drawing ---------- */

const platno = $('#platno');
const platnoCtx = platno.getContext('2d');
// [{b, d, t:[[x,y],...]}] coordinates divided by the canvas width, so shapes do not stretch when the screen rotates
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

// Draws on the canvas, or on another canvas of width w (providno = the eraser erases instead of painting white).
function nacrtajPotez(p, ctx = platnoCtx, w = platno.width, providno = false) {
  const h = w;
  const s = w / 360; // thickness is defined for a width of 360 px
  const t = p.t;
  if (p.s) { // stamp
    ctx.font = `${p.d * s * 3.4}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.s, t[0][0] * w, t[0][1] * h);
    return;
  }
  if (p.b === 'duga') { // every piece of the stroke in a different color
    ctx.lineWidth = p.d * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < t.length; i++) {
      const a = t[Math.max(0, i - 1)], b = t[i];
      ctx.strokeStyle = ctx.fillStyle = `hsl(${(i * 7) % 360} 90% 55%)`;
      ctx.beginPath();
      ctx.moveTo(a[0] * w, a[1] * h);
      ctx.lineTo(b[0] * w + 0.01, b[1] * h);
      ctx.stroke();
    }
    return;
  }
  ctx.globalCompositeOperation = providno && !p.b ? 'destination-out' : 'source-over';
  ctx.strokeStyle = p.b || '#fff';
  ctx.fillStyle = p.b || '#fff';
  ctx.lineWidth = p.d * s * (p.b ? 1 : 1.8);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (t.length === 1) {
    ctx.beginPath();
    ctx.arc(t[0][0] * w, t[0][1] * h, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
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
  ctx.globalCompositeOperation = 'source-over';
}

function nacrtajSve() {
  platnoCtx.fillStyle = '#fff';
  platnoCtx.fillRect(0, 0, platno.width, platno.height);
  potezi.forEach(p => nacrtajPotez(p));
  if (trenutni) nacrtajPotez(trenutni);
  $('#crtanje-nazad').disabled = !potezi.length;
}

function tacka(e) {
  const r = platno.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width];
}

platno.addEventListener('pointerdown', e => {
  if (trenutni) return; // one finger only
  e.preventDefault();
  if (izabranaBoja.crtanje === PECAT) {
    const [x, y] = tacka(e);
    const p = { s: izabraniPecat, d: debljina, t: [[Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]] };
    potezi.push(p);
    spremi('crtanje2', potezi);
    nacrtajSve();
    zvuk.pop();
    iskre(e.clientX, e.clientY, { broj: 6, daljina: 40, znakovi: ['✨'] });
    return;
  }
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
  // round to 4 decimals to keep the saved data small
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
  spremi('crtanje-id', ''); // the next drawing is a new one in the album too
  nacrtajSve();
  zvuk.pop();
});

window.addEventListener('resize', () => { if (!$('#crtanje').hidden) velicinaPlatna(); });

