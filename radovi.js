'use strict';
// Drawings album: saved drawings and coloring pages, sharing with family, and drawings that come alive in Moj svijet.
// Images live in IndexedDB on the phone and are never sent anywhere on their own.

const bajtovi = b => new Response(b).arrayBuffer();
const radovi = {
  // [{ id, vrsta: 'crtanje' | 'bojanka', vrijeme, slika: Blob, lik: Blob, slikaUrl, likUrl }], newest first
  lista: [], spremno: false, novi: null,
  baza() {
    return this._baza = this._baza || new Promise((da, ne) => {
      const z = indexedDB.open('igraonica', 1);
      z.onupgradeneeded = () => z.result.createObjectStore('radovi', { keyPath: 'id' });
      z.onsuccess = () => da(z.result);
      z.onerror = () => ne(z.error);
    }).catch(e => { this._baza = null; throw e; });
  },
  async posao(nacin, radi) {
    const b = await this.baza();
    return new Promise((da, ne) => {
      const t = b.transaction('radovi', nacin), z = radi(t.objectStore('radovi'));
      t.oncomplete = () => da(z.result);
      t.onerror = t.onabort = () => ne(t.error);
    });
  },
  ucitaj() {
    return this._ucitavanje = this._ucitavanje || this.posao('readonly', s => s.getAll())
      .then(sve => { this.lista = sve.filter(r => r && r.slika && r.lik).map(r => this.saAdresama({ ...r, slika: new Blob([r.slika], { type: 'image/jpeg' }), lik: new Blob([r.lik], { type: 'image/png' }) })).sort((a, b) => b.vrijeme - a.vrijeme); })
      .catch(() => {}).then(() => { this.spremno = true; });
  },
  saAdresama: r => ({ ...r, slikaUrl: URL.createObjectURL(r.slika), likUrl: URL.createObjectURL(r.lik) }),
  pustiAdrese(r) { URL.revokeObjectURL(r.slikaUrl); URL.revokeObjectURL(r.likUrl); },
  async sacuvaj({ id, vrsta, slika, lik }) {
    await this.ucitaj();
    const r = { id, vrsta, vrijeme: Date.now(), slika, lik };
    // The database stores bytes, not a Blob: WebKit refuses to store Blobs in some modes (e.g. private browsing).
    const zapis = { ...r, slika: await bajtovi(slika), lik: await bajtovi(lik) };
    await this.posao('readwrite', s => s.put(zapis));
    // Ask the phone not to delete the images on its own when it runs low on space.
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
    const stari = this.lista.find(x => x.id === id), novi = this.saAdresama(r);
    this.lista = [novi, ...this.lista.filter(x => x.id !== id)];
    if (stari) this.pustiAdrese(stari);
    return novi;
  },
  async obrisi(id) {
    await this.posao('readwrite', s => s.delete(id));
    const r = this.nadji(id);
    this.lista = this.lista.filter(x => x.id !== id);
    if (r) this.pustiAdrese(r);
  },
  nadji(id) { return this.lista.find(r => r.id === id); },
};
radovi.ucitaj();

/* ---------- A drawing as a sticker in Moj svijet: 'c:' + id ---------- */

const jeCrtez = n => typeof n === 'string' && n.startsWith('c:');
// Emoji or the image of a drawing.
function slikaNaljepnice(n) {
  if (!jeCrtez(n)) return html(n);
  const r = radovi.nadji(n.slice(2));
  return r ? `<img class="lik-crtez" src="${r.likUrl}" alt="" draggable="false">` : '';
}

/* ---------- Creating images ---------- */

const uBlob = (platno, tip, kvalitet) => new Promise((da, ne) => platno.toBlob(b => (b ? da(b) : ne(new Error('nema slike'))), tip, kvalitet));
function novoPlatno(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

// Turns a drawing on a transparent canvas into a sticker: crops the empty area and adds a white outline.
async function napraviLik(izvor) {
  const { width: w, height: h } = izvor;
  const px = izvor.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 16) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 < 0) return null; // everything was erased
  const sw = x1 - x0 + 1, sh = y1 - y0 + 1, s = Math.min(1.5, 300 / Math.max(sw, sh)), rub = 9;
  const W = sw * s + rub * 2, H = sh * s + rub * 2;
  const sjena = novoPlatno(W, H), c = sjena.getContext('2d');
  c.drawImage(izvor, x0, y0, sw, sh, rub, rub, sw * s, sh * s);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#fff';
  c.fillRect(0, 0, W, H);
  const lik = novoPlatno(W, H), l = lik.getContext('2d');
  for (let u = 0; u < 20; u++) l.drawImage(sjena, Math.cos(u / 10 * Math.PI) * (rub - 2), Math.sin(u / 10 * Math.PI) * (rub - 2));
  l.drawImage(izvor, x0, y0, sw, sh, rub, rub, sw * s, sh * s);
  return uBlob(lik, 'image/png');
}

async function sacuvajCrtanje() {
  if (!potezi.length) return null;
  const s = Math.min(1, 900 / platno.width);
  const puna = novoPlatno(platno.width * s, platno.height * s);
  puna.getContext('2d').drawImage(platno, 0, 0, puna.width, puna.height);
  // The same strokes on a transparent canvas, where the eraser really erases.
  const w = 480, providna = novoPlatno(w, w * platno.height / platno.width);
  potezi.forEach(p => nacrtajPotez(p, providna.getContext('2d'), w, true));
  const lik = await napraviLik(providna);
  if (!lik) return null;
  // The same drawing is updated until the child clears it, after clearing a new one starts.
  const id = ucitaj('crtanje-id', '') || 'c-' + Date.now();
  spremi('crtanje-id', id);
  return radovi.sacuvaj({ id, vrsta: 'crtanje', slika: await uBlob(puna, 'image/jpeg', 0.9), lik });
}

// The coloring page is an SVG whose colors come from stil.css, so styles are inlined into the SVG before rendering.
async function sacuvajBojanku() {
  if (!bojanje) return null;
  const { c, boje, pecati } = bojanje, V = 900;
  if (!Object.keys(boje).length && !pecati.length) return null;
  const svg = svgCrteza(c, boje, pecati);
  svg.setAttribute('width', V); svg.setAttribute('height', V);
  const stil = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  stil.textContent = '.r{fill:#fff;stroke:#23304A;stroke-width:4.5;stroke-linejoin:round}.d{fill:#23304A}.l{fill:none;stroke:#23304A;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}.pecat-svg{font-family:system-ui}';
  svg.insertBefore(stil, svg.firstChild);
  const img = new Image();
  img.width = V; img.height = V;
  await new Promise((da, ne) => { img.onload = da; img.onerror = ne; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); });
  const providna = novoPlatno(V, V), puna = novoPlatno(V, V), p = puna.getContext('2d');
  providna.getContext('2d').drawImage(img, 0, 0, V, V);
  p.fillStyle = '#fff'; p.fillRect(0, 0, V, V);
  p.drawImage(providna, 0, 0);
  const lik = await napraviLik(providna);
  if (!lik) return null;
  // The same coloring page colored on another day is a new image.
  return radovi.sacuvaj({ id: `b-${c.id}-${datum()}`, vrsta: 'bojanka', slika: await uBlob(puna, 'image/jpeg', 0.9), lik });
}

/* ---------- The Gotovo button in drawing and coloring ---------- */

async function gotovRad(dugme, cuvaj) {
  if (dugme.disabled) return;
  dugme.disabled = true;
  const ziv = sesijaZiva();
  let r = null, greskaCuvanja = false;
  try { r = await cuvaj(); } catch (e) { greskaCuvanja = true; }
  dugme.disabled = false;
  if (!ziv()) return;
  if (greskaCuvanja) { zvuk.netacno(); reci('Crtež se nije sačuvao. Pokušaj ponovo.'); return; }
  if (!r) { skoci(dugme, 'odbij'); zvuk.netacno(); reci('Prvo nešto nacrtaj.'); return; }
  zvuk.bravo();
  prozorRada(r);
  reci('Tvoj crtež je sačuvan!');
}
$('#crtanje-gotovo').addEventListener('click', e => gotovRad(e.currentTarget, sacuvajCrtanje));
$('#bojanje-gotovo').addEventListener('click', e => gotovRad(e.currentTarget, sacuvajBojanku));

function pustiUSvijet(r) { radovi.novi = 'c:' + r.id; location.hash = '#/svijet'; }

function prozorRada(r) {
  const k = document.createElement('div');
  k.className = 'nova-naljepnica rad-prozor';
  k.innerHTML = `<div class="nn-kutija"><img class="rad-lik" src="${r.likUrl}" alt=""><p>Tvoj crtež je sačuvan!</p>
    <div class="nn-dugmad"><button class="dugme veliko" data-a="svijet" style="--boja:var(--more)" aria-label="Pusti ga u Moj svijet">🌍</button>
    <a class="dugme veliko" href="#/crtezi" style="--boja:var(--sljiva)" aria-label="Moji crteži">🖼️</a>
    <button class="dugme veliko" data-a="ok" style="--boja:var(--trava)" aria-label="U redu">✓</button></div></div>`;
  document.body.appendChild(k);
  iskreNa($('.rad-lik', k), { broj: 16, daljina: 130 });
  $('[data-a="ok"]', k).addEventListener('click', () => { k.remove(); zvuk.klik(); });
  $('a', k).addEventListener('click', () => k.remove());
  $('[data-a="svijet"]', k).addEventListener('click', () => { k.remove(); pustiUSvijet(r); });
}

/* ---------- Drawings album ---------- */

const datumRada = r => { const d = new Date(r.vrijeme); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}.`; };

async function crteziEkran() {
  const t = ekran({ nazad: '#/bojanke', naslov: 'Moji crteži', klasa: 'crtezi-ekran' });
  const ziv = sesijaZiva();
  await radovi.ucitaj();
  if (!ziv()) return;
  const L = radovi.lista;
  const poruka = L.length ? 'Ovo su tvoji crteži!' : 'Nacrtaj nešto, pa pritisni kvačicu.';
  t.innerHTML = `${vodic(poruka)}
    ${L.length ? `<div class="crtezi">${L.map((r, i) => `<button class="slicica rad" data-i="${i}" aria-label="Crtež, ${datumRada(r)}"><img src="${r.slikaUrl}" alt="" loading="lazy" draggable="false"><span>${datumRada(r)}</span></button>`).join('')}</div>`
      : `<div class="crtezi-prazno"><a class="plocica" href="#/crtanje" style="--boja:var(--more)"><span class="ikona">🖍️</span><span>Crtanje</span></a><a class="plocica" href="#/bojanke" style="--boja:var(--paradajz)"><span class="ikona">🎨</span><span>Bojanka</span></a></div>`}`;
  $('.vodic-maskota', t).addEventListener('click', () => { radost(); reci(poruka); });
  $$('.rad', t).forEach(b => b.addEventListener('click', () => { zvuk.pop(); otvoriRad(L[b.dataset.i]); }));
  reci(poruka);
}

// Full-size drawing. Sharing and deleting are for adults, so they require a long press.
function otvoriRad(r) {
  const k = document.createElement('div');
  k.className = 'nova-naljepnica rad-prozor';
  k.innerHTML = `<div class="nn-kutija rad-velik"><img src="${r.slikaUrl}" alt="Crtež">
    <div class="nn-dugmad"><button class="dugme veliko" data-a="svijet" style="--boja:var(--more)" aria-label="Pusti ga u Moj svijet">🌍</button>
    <button class="dugme veliko" data-a="ok" style="--boja:var(--trava)" aria-label="Zatvori">✓</button></div>
    <div class="rad-odrasli"><button class="drzi-dugme" data-a="salji">📤 Pošalji</button><button class="drzi-dugme opasno" data-a="brisi">🗑️ Obriši</button></div>
    <p class="tiho rad-uputa">Za odrasle: drži dugme jednu sekundu.</p></div>`;
  document.body.appendChild(k);
  const uputa = $('.rad-uputa', k);
  $('[data-a="ok"]', k).addEventListener('click', () => { k.remove(); zvuk.klik(); });
  $('[data-a="svijet"]', k).addEventListener('click', () => { k.remove(); pustiUSvijet(r); });
  // iOS opens the share sheet only at the end of a touch, so the press is timed and the action runs on click.
  $$('.drzi-dugme', k).forEach(b => {
    let od = 0;
    b.addEventListener('pointerdown', () => { od = Date.now(); b.classList.add('drzi'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(g => b.addEventListener(g, () => b.classList.remove('drzi')));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('click', () => {
      const dugo = od && Date.now() - od >= 1000;
      od = 0;
      if (!dugo) { skoci(uputa, 'odbij'); return; }
      if (b.dataset.a === 'salji') posaljiRad(r, uputa);
      else if (confirm('Obrisati ovaj crtež? Ne može se vratiti.')) {
        radovi.obrisi(r.id).then(() => { k.remove(); zvuk.nazad(); if (/^#\/crtezi/.test(location.hash)) pokreni(crteziEkran); }, () => { uputa.textContent = 'Brisanje nije uspjelo.'; });
      }
    });
  });
}

async function posaljiRad(r, uputa) {
  const ime = `crtez-${datum(new Date(r.vrijeme))}.jpg`;
  const f = new File([r.slika], ime, { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') uputa.textContent = 'Slanje nije uspjelo.'; }
    return;
  }
  const a = document.createElement('a');
  a.href = r.slikaUrl; a.download = ime;
  document.body.appendChild(a); a.click(); a.remove();
}
