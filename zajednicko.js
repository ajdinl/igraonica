'use strict';
// Shared tools: sound, voice, storage, rewards, screens.

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const pauza = ms => new Promise(r => setTimeout(r, ms));
const nasumicno = niz => niz[Math.floor(Math.random() * niz.length)];
function promijesaj(niz) {
  const a = [...niz];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const uzmi = (niz, n) => promijesaj(niz).slice(0, n);
const html = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Storage ---------- */

const spremi = (k, v) => { try { localStorage.setItem('igraonica:' + k, JSON.stringify(v)); } catch (e) {} };
const ucitaj = (k, def) => { try { const v = localStorage.getItem('igraonica:' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };

const postavke = Object.assign({ brzina: 0.85, efekti: true, muzika: false }, ucitaj('postavke', {}));
const spremiPostavke = () => spremi('postavke', postavke);

/* ---------- Screen session ----------
   Every move to a new screen increments the session number. Long sequences (story, demonstration)
   check ziv() and stop when the child leaves the screen. */

let sesija = 0;
// Current game: path level (or null), number of mistakes and the daily task it was opened from (first part of the route).
const igra = { nivo: null, greske: 0, zadatak: null };
function sesijaZiva() { const s = sesija; return () => s === sesija; }

/* ---------- Sound ---------- */

const tipZvuka = tip => { try { if (navigator.audioSession) navigator.audioSession.type = tip; } catch (e) {} };
tipZvuka('playback');

let ac = null;
function audio() {
  // While the game is minimized the sound is closed on purpose (cuvarZvuka.zatvori): do not create or wake it.
  if (ac && cuvarZvuka.zatvoren) return ac;
  if (!ac || ac.state === 'closed') { ac = new (window.AudioContext || window.webkitAudioContext)(); cuvarZvuka.napravljen = Date.now(); }
  // After a call, Siri or a locked screen iOS sets the state to 'interrupted', not only 'suspended'.
  if (ac.state !== 'running') try { const p = ac.resume(); if (p) p.catch(() => {}); } catch (e) {}
  return ac;
}

// iOS sometimes leaves the audio dead mid-game: resume() does not help, or the state is 'running' while the clock stands still.
// Every touch checks whether the clock advances. If not, the next touch creates a new context (iOS allows that only inside a touch).
//
// After minimizing it is worse: the state is 'running', the clock advances, and nothing is heard. WebKit remembers the phone's
// audio as active although iOS shut it down, so it never activates it again. It forgets that only when the session type is 'auto'
// and no AudioContext is open, which is why the order matters: 'auto', close the old one, 'playback', and only then the new one.
// Closing happens already on minimize. On return a new context is created after 1 s (earlier than that iOS still refuses audio),
// and the first touch always recreates it once more, because a touch arrives only when the game is really active.
const cuvarZvuka = {
  napravljen: 0, tajmer: 0, povratak: 0, stao: null, iznova: false, zatvoren: false, otkucaj: Date.now(),
  otisao() {
    clearTimeout(this.povratak); this.povratak = 0;
    if (!ac) return;
    this.iznova = true;
    // The lullaby may keep playing if the phone allows it, the first touch restores it.
    if (!snimac.snima() && !(typeof uspavanka !== 'undefined' && uspavanka.svira)) this.zatvori();
  },
  vratio() {
    if (document.hidden) return;
    if (!this.zatvoren) return this.provjeri();
    if (!this.povratak) this.povratak = setTimeout(() => { this.povratak = 0; if (this.zatvoren && !document.hidden) this.napravi(); }, 1000);
  },
  zatvori() {
    if (!ac || this.zatvoren) return;
    this.zatvoren = true;
    clearTimeout(this.tajmer); this.tajmer = 0;
    tipZvuka('auto');
    try { const p = ac.close(); if (p) p.catch(() => {}); } catch (e) {}
  },
  napravi() {
    this.zatvori();
    clearTimeout(this.povratak); this.povratak = 0;
    this.stao = null; this.zatvoren = false;
    tipZvuka('playback');
    ac = null;
    audio();
    // A sentence that was in progress starts over on the new context.
    if (snimke.dalje) snimke.dalje();
  },
  provjeri() {
    if (!ac || this.zatvoren || this.tajmer || document.hidden) return;
    const a = audio(), t = a.currentTime;
    this.tajmer = setTimeout(() => {
      this.tajmer = 0;
      this.stao = a === ac && !document.hidden && (a.state !== 'running' || a.currentTime === t) ? a.currentTime : null;
    }, 600);
  },
  // The start of the touch closes the old context, so by the end of the touch it is really closed and the new one starts clean.
  pocetakDodira() { if (this.iznova && !snimac.snima()) this.zatvori(); },
  dodir() {
    if (ac && !snimac.snima()) {
      const mrtav = this.stao !== null && Date.now() - this.napravljen > 3000 && !(ac.state === 'running' && ac.currentTime !== this.stao);
      if (this.iznova || this.zatvoren || mrtav) { this.iznova = false; this.napravi(); }
    }
    this.provjeri();
  },
  // Wait briefly for the sound to come back (time spent minimized does not count). Returns whether it works.
  async radi(ms = 800) {
    for (let kraj = Date.now() + ms; audio().state !== 'running' || this.zatvoren;) {
      if (this.zatvoren) kraj = Date.now() + ms;
      else if (Date.now() > kraj) return false;
      await pauza(50);
    }
    return true;
  },
};
document.addEventListener('touchstart', () => cuvarZvuka.pocetakDodira(), { capture: true, passive: true });
['touchend', 'touchcancel', 'click'].forEach(g => document.addEventListener(g, () => cuvarZvuka.dodir(), true));
document.addEventListener('visibilitychange', () => { if (document.hidden) cuvarZvuka.otisao(); else cuvarZvuka.vratio(); });
window.addEventListener('pagehide', () => cuvarZvuka.otisao());
// A home screen app sometimes does not report being minimized. A gap in the ticks means it was suspended.
setInterval(() => {
  const sad = Date.now();
  if (ac && sad - cuvarZvuka.otkucaj > 4000) cuvarZvuka.iznova = true;
  cuvarZvuka.otkucaj = sad;
}, 1000);
['pageshow', 'focus'].forEach(d => window.addEventListener(d, () => cuvarZvuka.vratio()));

function ton(od, doF, trajanje, tip = 'sine', jacina = 0.18, kasnjenje = 0) {
  if (!postavke.efekti) return;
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

function sum(trajanje = 0.08, jacina = 0.35) {
  if (!postavke.efekti) return;
  try {
    const a = audio();
    const b = a.createBuffer(1, Math.floor(a.sampleRate * trajanje), a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = a.createBufferSource();
    const f = a.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
    const g = a.createGain(); g.gain.value = jacina;
    s.buffer = b;
    s.connect(f).connect(g).connect(a.destination);
    s.start();
  } catch (e) {}
}

/* ---------- Background music ----------
   Our own melody, played live through WebAudio (music box and a soft bass).
   Steps are eighth notes, 8 steps per bar, 8 bars per loop. null = rest. */

const MELODIJA = [
  76, null, 79, null, 81, 79, 76, null,   72, null, 76, null, 74, null, 72, null,
  69, null, 72, null, 74, 76, 74, null,   74, null, null, null, 67, null, null, null,
  79, null, 76, null, 79, 81, 79, null,   81, null, 79, null, 76, null, 74, null,
  74, 76, 74, null, 67, null, 74, null,   72, null, null, null, null, null, null, null,
];
const BAS = [48, 45, 41, 43, 48, 41, 43, 48]; // per bar: C, Am, F, G, C, F, G, C
const OSMINA = 0.3;
const JACINA_MUZIKE = 0.05;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

const muzika = {
  svira: false, tajmer: null, izlaz: null, korak: 0, sljedeca: 0, krug: 0,
  start() {
    if (this.svira || this.utisana || !postavke.muzika || document.hidden) return;
    try {
      const a = audio();
      this.izlaz = a.createGain();
      this.izlaz.gain.setValueAtTime(0.0001, a.currentTime);
      this.izlaz.gain.exponentialRampToValueAtTime(this.jacina(), a.currentTime + 1.5);
      this.izlaz.connect(a.destination);
      this.svira = true;
      this.korak = 0; this.krug = 0;
      this.sljedeca = a.currentTime + 0.15;
      this.zakazi();
    } catch (e) {}
  },
  stop() {
    if (!this.svira) return;
    this.svira = false;
    clearTimeout(this.tajmer);
    const g = this.izlaz;
    try { const sad = audio().currentTime; g.gain.cancelScheduledValues(sad); g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), sad); g.gain.setTargetAtTime(0.0001, sad, 0.2); setTimeout(() => g.disconnect(), 1200); } catch (e) {}
  },
  jacina() { return document.body.classList.contains('govori') ? JACINA_MUZIKE * 0.3 : JACINA_MUZIKE; },
  // Quieter while Sovica speaks, so the words are clear.
  prilagodi() { if (this.svira) try { this.izlaz.gain.setTargetAtTime(this.jacina(), audio().currentTime, 0.15); } catch (e) {} },
  zakazi() {
    if (!this.svira) return;
    const a = audio();
    // The context was recreated in the meantime (cuvarZvuka): start over on the new one.
    if (a !== this.izlaz.context) { this.svira = false; this.start(); return; }
    while (this.sljedeca < a.currentTime + 0.7) {
      const k = this.korak % MELODIJA.length;
      const m = MELODIJA[k];
      // Every other loop the melody goes an octave higher, so it does not get boring.
      if (m) this.nota(hz(m + (this.krug % 2 ? 12 : 0)), this.sljedeca, 0.9, 0.5);
      if (k % 4 === 0) this.nota(hz(BAS[Math.floor(k / 8)] + (k % 8 ? 7 : 0)), this.sljedeca, 0.55, 0.45, true);
      this.korak++;
      if (this.korak % MELODIJA.length === 0) this.krug++;
      this.sljedeca += OSMINA;
    }
    this.tajmer = setTimeout(() => this.zakazi(), 200);
  },
  nota(f, t, trajanje, jacina, bas = false) {
    const a = audio();
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(jacina, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + trajanje);
    g.connect(this.izlaz);
    [[1, 1], [bas ? 0 : 2, 0.25]].forEach(([puta, j]) => {
      if (!puta) return;
      const o = a.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * puta;
      if (j < 1) { const gg = a.createGain(); gg.gain.value = j; o.connect(gg).connect(g); } else o.connect(g);
      o.start(t); o.stop(t + trajanje + 0.05);
    });
  },
};
document.addEventListener('visibilitychange', () => (document.hidden ? muzika.stop() : muzika.start()));

const zvuk = {
  klik: () => ton(700, 600, 0.07, 'triangle', 0.12),
  pop: () => ton(380, 900, 0.12, 'sine', 0.22),
  nazad: () => ton(500, 300, 0.1, 'triangle', 0.12),
  tacno: () => { ton(660, 660, 0.12, 'triangle', 0.18); ton(990, 990, 0.18, 'triangle', 0.18, 0.1); },
  netacno: () => ton(300, 220, 0.18, 'sine', 0.14),
  pljesak: () => sum(0.09, 0.45),
  okret: () => ton(500, 800, 0.08, 'sine', 0.1),
  bravo: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, f, 0.22, 'triangle', 0.18, i * 0.11)),
  zvjezdica: () => [1319, 1760].forEach((f, i) => ton(f, f, 0.15, 'triangle', 0.14, i * 0.07)),
  podigni: () => ton(500, 750, 0.08, 'sine', 0.12),
  njam: () => [0, 0.16, 0.32].forEach(k => ton(260, 180, 0.1, 'square', 0.06, k)),
  bljak: () => ton(220, 140, 0.25, 'sawtooth', 0.06),
  naljepnica: () => [784, 988, 1175, 1568, 1319, 1568].forEach((f, i) => ton(f, f, 0.2, 'triangle', 0.16, i * 0.09)),
};

/* ---------- Voice ---------- */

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

/* ---------- Sovica's recorded voice (OmniVoice, voice D) ----------
   Every sentence is one MP3 in GLAS_FOLDER, the file name is the sentence key (FNV-1a).
   The old voice (ElevenLabs, Jessica) is in glas/. Children's names are in imena.json, only the chosen one is downloaded.
   If any sentence of a text is not recorded, the whole text is spoken by the phone's voice,
   so that voices do not mix mid-sentence. Recording tool: igraonica-alati/glas. */
const GLAS_FOLDER = 'glas-d';
const snimke = { popis: null, imena: {}, baferi: new Map(), izvor: null, dalje: null, fali: [] };
const snimljeniGlas = () => postavke.glasSovice !== 'telefon' && !!snimke.popis;
const normalizujRecenicu = s => { s = s.toLowerCase().replace(/\s+/g, ' ').trim(); return /[.!?]$/.test(s) ? s : s + '.'; };
const recenice = t => (t.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => /[a-zčćžšđ0-9]/i.test(x));
function kljucRecenice(s) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(normalizujRecenicu(s))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
// Finds a name in the list of recorded ones, ignoring case and diacritics ("dzana" finds "Džana").
const bezKvacica = (s, dj = 'dj') => s.trim().toLowerCase().replace(/đ/g, dj).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
// Exact name first ("Nada"), and only then đ written as a plain d ("Dorde" finds "Đorđe").
const snimljenoIme = ime => {
  const i = bezKvacica(ime || ''), imena = Object.keys(snimke.imena);
  return imena.find(x => bezKvacica(x) === i) || imena.find(x => bezKvacica(x, 'd') === i) || '';
};
// Download with a deadline: when it expires, AbortController really aborts the transfer (including reading the body).
const ROK_SKIDANJA = 8000;
async function dohvati(adresa, citaj = r => r, ms = ROK_SKIDANJA) {
  const prekid = new AbortController();
  const sat = setTimeout(() => prekid.abort(), ms);
  try { return await citaj(await fetch(adresa, { signal: prekid.signal })); } finally { clearTimeout(sat); }
}
const citajZvuk = r => { if (!r.ok) throw new Error('nema snimka'); return r.arrayBuffer(); };
// Adds the clips of the chosen name to the list and downloads them right away, so they work offline too.
function ukljuciIme() {
  const ime = snimke.popis && snimljenoIme(postavke.ime);
  if (!ime) return '';
  snimke.imena[ime].k.forEach(k => { snimke.popis.add(k); dohvati(`${GLAS_FOLDER}/${k}.mp3`).catch(() => {}); });
  return ime;
}
// If the network stalls, take the list from the phone's cache. If it is not there either, null (the phone's voice speaks).
const ucitajJson = f => dohvati(`${GLAS_FOLDER}/${f}`, r => (r.ok ? r.json() : null))
  .catch(() => caches.match(`${GLAS_FOLDER}/${f}`).then(r => (r ? r.json() : null)))
  .catch(() => null);
snimke.spreman = Promise.all([ucitajJson('popis.json'), ucitajJson('imena.json')]).then(([p, imena]) => {
  if (!Array.isArray(p) || !p.length) return;
  snimke.popis = new Set(p);
  snimke.imena = imena || {};
  ukljuciIme();
  // Slowly downloads all clips in the background, so they work offline too (the service worker stores them).
  setTimeout(async () => {
    for (const k of p) {
      if (!navigator.onLine) return;
      try { await dohvati(`${GLAS_FOLDER}/${k}.mp3`); } catch (e) { return; }
    }
  }, 8000);
}).catch(() => {});
async function baferRecenice(k) {
  if (snimke.baferi.has(k)) return snimke.baferi.get(k);
  const podaci = await dohvati(`${GLAS_FOLDER}/${k}.mp3`, citajZvuk);
  const b = await new Promise((da, ne) => audio().decodeAudioData(podaci, da, ne));
  snimke.baferi.set(k, b);
  if (snimke.baferi.size > 80) snimke.baferi.delete(snimke.baferi.keys().next().value);
  return b;
}
function zaustaviSnimak() {
  if (snimke.izvor) { try { snimke.izvor.onended = null; snimke.izvor.stop(); } catch (e) {} snimke.izvor = null; }
  snimke.dalje = null;
  // An interrupted reci() resolves immediately, just like when the phone's voice is interrupted.
  if (snimke.gotov) { const g = snimke.gotov; snimke.gotov = null; g(); }
}

// Returns a Promise that resolves when the voice finishes (or after a safety timeout).
function reci(tekst, opcije = {}) {
  if (!tekst) return Promise.resolve();
  if (snimljeniGlas()) {
    const dijelovi = recenice(tekst), kljucevi = dijelovi.map(kljucRecenice);
    if (kljucevi.length && kljucevi.every(k => snimke.popis.has(k))) return reciSnimkom(tekst, kljucevi, opcije);
    dijelovi.forEach((d, n) => { if (!snimke.popis.has(kljucevi[n]) && !snimke.fali.includes(d)) snimke.fali.push(d); });
  }
  return reciTelefonom(tekst, opcije);
}
reci.broj = 0;

function reciSnimkom(tekst, kljucevi, opcije) {
  zaustaviSnimak();
  if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  const moj = ++reci.broj;
  document.body.classList.add('govori');
  muzika.prilagodi();
  return new Promise(res => {
    let gotovo = false, sporo = 0;
    // If the clip is late, three dots bounce in the speech bubble (body.ceka-glas).
    const ucitano = () => { clearTimeout(sporo); document.body.classList.remove('ceka-glas'); };
    const zavrsi = () => {
      if (gotovo) return;
      ucitano();
      gotovo = true;
      if (moj === reci.broj) { snimke.izvor = null; snimke.dalje = null; snimke.gotov = null; document.body.classList.remove('govori'); muzika.prilagodi(); }
      res();
    };
    // The clip did not arrive in time, audio is blocked or something failed: the phone's voice speaks the whole text.
    const telefonom = () => {
      if (gotovo) return;
      ucitano();
      gotovo = true;
      if (moj !== reci.broj) return res();
      snimke.gotov = null;
      reciTelefonom(tekst, opcije).then(res);
    };
    // A new reci() or utisaj() resolves this one immediately, even while the clips are still loading.
    snimke.gotov = zavrsi;
    audio();
    sporo = setTimeout(() => { if (!gotovo) document.body.classList.add('ceka-glas'); }, 250);
    const rok = new Promise((_, ne) => setTimeout(() => ne(new Error('sporo')), 3000));
    Promise.race([Promise.all(kljucevi.map(baferRecenice)), rok]).then(async baferi => {
      if (gotovo) return;
      ucitano();
      // After a lock or a call iOS may keep the audio suspended, and then the clip would not be audible.
      if (!(await cuvarZvuka.radi())) return telefonom();
      if (gotovo) return;
      for (let n = 0; n < baferi.length; n++) {
        const b = baferi[n], a = audio();
        await new Promise(sljedeca => {
          const izv = a.createBufferSource();
          izv.buffer = b;
          izv.connect(a.destination);
          let sat;
          const dalje = () => { clearTimeout(sat); izv.onended = null; sljedeca(); };
          izv.onended = dalje;
          snimke.izvor = izv; snimke.dalje = dalje;
          izv.start();
          // Safety net in case onended never fires: stop this clip before the next one.
          sat = setTimeout(() => { try { izv.stop(); } catch (e) {} dalje(); }, b.duration * 1000 + 1500);
        });
        if (gotovo) return;
        // The context was closed or recreated (cuvarZvuka), this sentence was not heard to the end.
        // Wait for the new one to start working (sometimes only on a touch), then repeat it.
        if (a !== ac || cuvarZvuka.zatvoren) {
          n--;
          for (let c = 0; c < 100 && !gotovo && (cuvarZvuka.zatvoren || ac.state !== 'running'); c++) await pauza(200);
          if (gotovo) return;
        }
      }
      zavrsi();
    }).catch(telefonom);
  });
}

function reciTelefonom(tekst, { prekini = true, brzina } = {}) {
  return new Promise(res => {
    if (!('speechSynthesis' in window) || !tekst) return res();
    if (prekini) zaustaviSnimak();
    let cekaj = 0;
    if (prekini && (speechSynthesis.speaking || speechSynthesis.pending)) { speechSynthesis.cancel(); cekaj = 90; }
    const u = new SpeechSynthesisUtterance(tekst);
    u.lang = glas ? glas.lang : 'hr-HR';
    if (glas) u.voice = glas;
    u.rate = brzina || postavke.brzina;
    u.pitch = 1.1;
    let gotovo = false;
    const moj = ++reci.broj;
    document.body.classList.add('govori');
    muzika.prilagodi();
    const kraj = () => {
      if (gotovo) return;
      gotovo = true;
      if (moj === reci.broj) { document.body.classList.remove('govori'); muzika.prilagodi(); }
      res();
    };
    u.onend = kraj;
    u.onerror = kraj;
    setTimeout(kraj, 1800 + cekaj + tekst.length * 120 / u.rate);
    if (!cekaj) speechSynthesis.speak(u);
    else setTimeout(() => { if (moj === reci.broj) speechSynthesis.speak(u); else kraj(); }, cekaj);
  });
}
const utisaj = () => { reci.broj++; zaustaviSnimak(); if ('speechSynthesis' in window) speechSynthesis.cancel(); document.body.classList.remove('govori'); muzika.prilagodi(); };

const POHVALE = ['Bravo!', 'Super!', 'Tako je!', 'Odlično!', 'Svaka čast!', 'Ti to znaš!'];
// The child's name (entered in the parents' section). Sovica sometimes adds it to the praise.
// With the recorded voice the name is spoken only if it is recorded (checked via "Bravo, Ime!"), so that voices do not mix.
// Returns the form used for addressing (vocative from imena.json): Emir -> "Emire", Sara -> "Sara".
const imeDjeteta = () => {
  const i = (postavke.ime || '').trim(), s = snimljenoIme(i), v = s ? snimke.imena[s].v : '';
  if (!i || !snimljeniGlas()) return v || i;
  return v && snimke.popis.has(kljucRecenice(`Bravo, ${v}!`)) ? v : '';
};
// Most names have only 3 recorded sentences, so choose among those Sovica can say.
const snimljeneOd = tekstovi => (snimljeniGlas() ? tekstovi.filter(t => recenice(t).every(r => snimke.popis.has(kljucRecenice(r)))) : tekstovi);
const saImenom = () => imeDjeteta() && Math.random() < 0.35;
const pohvala = () => (saImenom() ? nasumicno(snimljeneOd(['Bravo', 'Super', 'Odlično'].map(p => `${p}, ${imeDjeteta()}!`))) : nasumicno(POHVALE));
// With a word: "Bravo! To je jabuka." or "Bravo, Sara! To su trešnje." (not "Bravo, jabuka!")
const pohvalaSa = rijec => `${pohvalaKratka()} ${toJe(rijec)}`;
const pohvalaKratka = () => (saImenom() ? `Bravo, ${imeDjeteta()}!` : nasumicno(['Bravo!', 'Super!', 'Tako je!']));

// iOS allows sound only after the first touch. Unlock everything on that first touch.
// On iPhone only the end of the touch (touchend) or a click counts as a real gesture, so all three are tried.
const GESTOVI = ['pointerdown', 'touchend', 'click'];
function otkljucaj(e) {
  audio();
  muzika.start();
  if ('speechSynthesis' in window && !speechSynthesis.speaking) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    u.lang = glas ? glas.lang : 'hr-HR';
    speechSynthesis.speak(u);
  }
  if (e.type !== 'pointerdown') GESTOVI.forEach(g => document.removeEventListener(g, otkljucaj, true));
}
GESTOVI.forEach(g => document.addEventListener(g, otkljucaj, true));

/* ---------- Recording the child's own voice ---------- */

const snimac = {
  rec: null, stream: null, url: null, tajmer: null,
  podrzano: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
  async snimi(maks = 6000) {
    if (this.snima()) return null;
    utisaj();
    muzika.stop();
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) {
      // Microphone refused: restore normal audio, otherwise everything stays quiet (iOS routes it to the earpiece).
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e2) {}
      muzika.start();
      throw e;
    }
    const tip = ['audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    this.rec = new MediaRecorder(this.stream, tip ? { mimeType: tip } : undefined);
    const dijelovi = [];
    this.rec.ondataavailable = e => { if (e.data && e.data.size) dijelovi.push(e.data); };
    const gotovo = new Promise(res => {
      this.rec.onstop = () => {
        clearTimeout(this.tajmer);
        this.stream.getTracks().forEach(t => t.stop());
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
        if (this.url) URL.revokeObjectURL(this.url);
        this.url = dijelovi.length ? URL.createObjectURL(new Blob(dijelovi, { type: this.rec.mimeType || tip || 'audio/mp4' })) : null;
        res(this.url);
        muzika.start();
        cuvarZvuka.provjeri();
      };
    });
    this.rec.start();
    this.tajmer = setTimeout(() => this.zaustavi(), maks);
    return gotovo;
  },
  snima() { return !!(this.rec && this.rec.state === 'recording'); },
  zaustavi() { if (this.snima()) this.rec.stop(); },
  pusti(url = this.url) {
    if (!url) return Promise.resolve();
    return new Promise(res => {
      const a = new Audio(url);
      a.onended = res; a.onerror = res;
      a.play().catch(res);
    });
  },
  ocisti() { this.zaustavi(); if (this.url) URL.revokeObjectURL(this.url); this.url = null; },
};

/* ---------- Colors for coloring and drawing ---------- */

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
const bojaPoImenu = ime => (BOJE.find(x => x.ime === ime) || {}).b || ime;

/* ---------- Button press (faster than :active on iOS) ---------- */

const PRITISNI = '.plocica, .dugme, .slicica, .opcija, .karta, .stavka';
document.addEventListener('pointerdown', e => {
  const t = e.target.closest(PRITISNI);
  if (t) t.classList.add('pritisnuto');
});
const pusti = () => $$('.pritisnuto').forEach(x => x.classList.remove('pritisnuto'));
document.addEventListener('pointerup', pusti);
document.addEventListener('pointercancel', pusti);

/* ---------- Confetti ---------- */

function slavlje(znak = '⭐') {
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
  z.textContent = znak;
  k.appendChild(z);
  zvuk.bravo();
  setTimeout(() => { k.innerHTML = ''; }, 3200);
}

/* ---------- Stars, stickers and statistics ---------- */

const NALJEPNICE = ['🦄', '🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧',
  '🐤', '🦉', '🐴', '🐝', '🦋', '🐞', '🐢', '🦖', '🐙', '🦀', '🐠', '🐬', '🐳', '🐘', '🦒', '🦓', '🦔', '🦩', '🦜', '🐿️',
  '🐌', '🦕', '🐲', '🌈'];
const ZVJEZDICA_PO_NALJEPNICI = 3;

const napredak = Object.assign({ zvjezdice: 0, vjezbe: {} }, ucitaj('napredak', {}));
// A corrupted record must not crash the app.
napredak.zvjezdice = Math.max(0, Math.floor(+napredak.zvjezdice) || 0);
['vjezbe', 'put'].forEach(k => { if (!napredak[k] || typeof napredak[k] !== 'object') napredak[k] = {}; });
const brojNaljepnica = () => Math.min(NALJEPNICE.length, Math.floor(napredak.zvjezdice / ZVJEZDICA_PO_NALJEPNICI));

// Difficulty 1 to 3. On the path the level sets it, otherwise it grows with the number of times played.
function tezina(kljuc, pragovi = [3, 8]) {
  if (igra.nivo) return igra.nivo.tezina || 1;
  const n = napredak.vjezbe[kljuc] || 0;
  return n >= pragovi[1] ? 3 : n >= pragovi[0] ? 2 : 1;
}

function zabiljezi(kljuc) {
  napredak.vjezbe[kljuc] = (napredak.vjezbe[kljuc] || 0) + 1;
  spremi('napredak', napredak);
  igraZavrsena(kljuc);
}

// Adds a star. Returns the new sticker if one was unlocked.
function nagrada(kljuc) {
  const prije = brojNaljepnica();
  napredak.zvjezdice++;
  if (kljuc) napredak.vjezbe[kljuc] = (napredak.vjezbe[kljuc] || 0) + 1;
  spremi('napredak', napredak);
  igraZavrsena(kljuc);
  setTimeout(() => $$('.zvj-broj').forEach(x => { x.textContent = napredak.zvjezdice; }), 1650);
  const poslije = brojNaljepnica();
  return poslije > prije ? NALJEPNICE[poslije - 1] : null;
}

function pokaziNaljepnicu(n, posebna = false) {
  const poruka = posebna ? 'Posebna naljepnica!' : 'Nova naljepnica!';
  const k = document.createElement('div');
  k.className = 'nova-naljepnica';
  k.innerHTML = `<div class="nn-kutija"><div class="nn-em">${n}</div><p>${poruka}</p>
    <div class="nn-dugmad"><a class="dugme veliko" href="#/svijet" style="--boja:var(--more)" aria-label="Pusti je u Moj svijet">🌍</a>
    <button class="dugme veliko" style="--boja:var(--trava)" aria-label="U redu">✓</button></div></div>`;
  document.body.appendChild(k);
  zvuk.naljepnica();
  reci(poruka);
  // The dialog can pop up while the child is tapping quickly: touches do nothing at first, so they do not leave the game by accident.
  const od = Date.now();
  k.addEventListener('click', e => { if (Date.now() - od < 900) { e.preventDefault(); e.stopPropagation(); } }, true);
  $('button', k).addEventListener('click', () => { k.remove(); zvuk.klik(); });
  $('a', k).addEventListener('click', () => k.remove());
}

/* ---------- Screens ---------- */

function prikazi(id) {
  $$('.ekran').forEach(s => { s.hidden = s.id !== id; });
  // Short slide: forward from the right, back from the left.
  const s = document.getElementById(id);
  s.classList.remove('ulaz-n', 'ulaz-z');
  if (!tiho()) { void s.offsetWidth; s.classList.add(prikazi.nazad ? 'ulaz-z' : 'ulaz-n'); }
  prikazi.nazad = false;
}
document.addEventListener('pointerdown', e => { if (e.target.closest('[aria-label="Nazad"]')) prikazi.nazad = true; }, true);

const znacka = () => `<a class="zvjezdice" href="#/album" aria-label="Album naljepnica">⭐ <b class="zvj-broj">${html(napredak.zvjezdice)}</b></a>`;

// Empty dynamic screen with a top bar. Returns the element the content is rendered into.
function ekran({ nazad = '#/', naslov = '', klasa = '', desno = '' } = {}) {
  if (igra.nivo) nazad = '#/put/' + igra.nivo.dio; // on the path it always returns to the map
  else if (igra.zadatak) nazad = '#/danas';
  const s = $('#dinamicki');
  s.className = 'ekran ' + klasa;
  s.innerHTML = `<header class="traka">
      <a class="dugme okruglo" href="${nazad}" aria-label="Nazad">‹</a>
      <h2 class="podnaslov">${html(naslov)}</h2>
      ${desno}${znacka()}
    </header><div class="tijelo"></div>`;
  prikazi('dinamicki');
  s.scrollTop = 0;
  return $('.tijelo', s);
}

// Menu with tiles: stavke = [{e, ime, href, boja}]. pozdrav = what Sovica says at the top.
function meni({ nazad, naslov, stavke, kolone = 2, pozdrav = '', klasa = '' }) {
  const t = ekran({ nazad, naslov, klasa: 'meni-ekran ' + klasa });
  t.innerHTML = `${pozdrav ? vodic(pozdrav) : ''}<nav class="meni" style="--kolone:${kolone}" data-kolone="${kolone}">${stavke.map((x, i) => `
    <a class="plocica mala" href="${x.href}" style="--boja:${x.boja || PALETA_MENIJA[i % PALETA_MENIJA.length]}">
      <span class="ikona">${x.e}</span><span class="ime">${html(x.ime)}</span>
    </a>`).join('')}</nav>`;
  if (pozdrav) {
    $('.vodic-maskota', t).addEventListener('click', () => { radost(); reci(pozdrav); });
    reci(pozdrav);
  }
  return t;
}
const PALETA_MENIJA = ['var(--paradajz)', 'var(--more)', 'var(--trava)', 'var(--sljiva)', 'var(--narandza)', 'var(--tirkiz)', 'var(--roza)', 'var(--suncokret-tamni)'];

// Final screen of an exercise: Sovica celebrates, stars drop into place, buttons Nazad, Ponovo (and Dalje on the path).
const ZVIJEZDA = '<svg class="zv-svg" viewBox="0 0 100 100" aria-hidden="true"><path class="zv-t" d="M50 8 L62 36 L93 39 L69 59 L77 90 L50 74 L23 90 L31 59 L7 39 L38 36 Z"/><path class="zv-s" d="M41 41 L50 19 L55 35 Z"/></svg>';

function zavrsi(tijelo, { kljuc, ponovo, nazad }) {
  // On the path: nivoGotov returns { zvj: 1 to 3, nove: number of new stars, dalje: href of the next level }
  const n = igra.nivo ? nivoGotov(igra.nivo, igra.greske) : null;
  const osvojeno = n ? n.zvj : 1;
  const dodati = n ? n.nove : 1;
  let nova = null;
  for (let k = 0; k < dodati; k++) nova = nagrada(k === 0 ? kljuc : null) || nova;
  if (!dodati && kljuc) zabiljezi(kljuc);
  slavlje();
  const rijec = n ? ['Bravo!', 'Bravo!', 'Super! Dvije zvjezdice!', 'Odlično! Tri zvjezdice!'][osvojeno] : pohvala();
  setTimeout(() => reci(rijec), 500);
  const mjesta = n ? 3 : 1;
  if (n) nazad = n.mapa; else if (igra.zadatak) nazad = '#/danas';
  tijelo.innerHTML = `<div class="kraj ${n ? 'na-putu' : ''}">
      <div class="kraj-zvijezde">${Array.from({ length: mjesta }, (_, k) => `<span class="kraj-zv ${k < osvojeno ? 'puna' : ''}" style="--k:${k}">${ZVIJEZDA}</span>`).join('')}</div>
      <p class="kraj-plus">${dodati ? '+' + dodati + ' ⭐' : ''}</p>
      <div class="kraj-sovica">${maskota('slavi')}</div>
      <div class="kraj-dugmad">
        <a class="dugme veliko" href="${nazad}" style="--boja:var(--more)" aria-label="Nazad">${n ? '🗺️' : igra.zadatak ? '🎁' : '‹'}</a>
        <button class="dugme veliko ponovo" style="--boja:var(--narandza)" aria-label="Ponovo">↻</button>
        ${n && n.dalje ? `<a class="dugme veliko dalje" href="${n.dalje}" style="--boja:var(--trava)" aria-label="Sljedeći nivo">›</a>` : ''}
      </div>
    </div>`;
  $('.kraj .ponovo', tijelo).addEventListener('click', () => { zvuk.klik(); ponovo(); });
  const zv = $$('.kraj-zv.puna', tijelo);
  zv.forEach((z, k) => setTimeout(() => {
    if (tijelo.isConnected) { zvuk.zvjezdica(); iskreNa(z, { broj: 8, daljina: 70 }); }
  }, 500 + k * 400));
  if (dodati) setTimeout(() => { if (tijelo.isConnected && zv.length) letiZvijezda(zv[zv.length - 1]); }, 800 + zv.length * 400);
  radost();
  if (nova) setTimeout(() => pokaziNaljepnicu(nova), 2000 + zv.length * 400);
  // Play time ran out during the game: celebrate, then finish.
  const ziv = sesijaZiva();
  setTimeout(() => { if (ziv() && vrijeme.isteklo()) vrijeme.kraj(); }, 7000);
}

// Long press (e.g. entrance to the parents' section)
function dugiPritisak(el, ms, fn) {
  let t = null;
  const stop = () => { clearTimeout(t); el.classList.remove('drzi'); };
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    el.classList.add('drzi');
    t = setTimeout(() => { stop(); fn(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
