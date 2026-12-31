'use strict';
// Opposites, What comes first (daily routine and order), Good night (lullaby), Differences.

/* ========== Opposites ========== */

const supEm = (e, vel = 96) => `<span class="sup-em" style="font-size:${vel}px">${e}</span>`;
const casa = puna => `<div class="casa"><i style="height:${puna ? 82 : 0}%"></i>${puna ? '' : '<b></b>'}</div>`;
const voz = n => `<span class="sup-voz">🚂${'🚃'.repeat(n)}</span>`;
const jabuke = n => `<span class="sup-jabuke" data-n="${n}">${'🍎'.repeat(n)}</span>`;
const supBalon = gore => `<span class="sup-balon ${gore ? 'gore' : 'dolje'}">🎈</span><span class="sup-tlo"></span>`;
const nebo = dan => dan
  ? `<span class="sup-nebo dan"><b>☀️</b><i>☁️</i></span>`
  : `<span class="sup-nebo noc"><b>🌙</b><i>⭐</i><i class="z2">✨</i></span>`;

// Every opposite: two sides [display, question, "this is" sentence], and an explanation.
const SUPROTNOSTI = [
  { id: 'veliko', t: 1, var: [
    { a: [supEm('🐘', 118), 'Gdje je veliki slon?', 'Ovaj slon je velik.'], b: [supEm('🐘', 44), 'Gdje je mali slon?', 'Ovaj slon je mali.'], o: 'Jedan slon je velik, a drugi je mali.' },
    { a: [supEm('⚽', 112), 'Gdje je velika lopta?', 'Ova lopta je velika.'], b: [supEm('⚽', 40), 'Gdje je mala lopta?', 'Ova lopta je mala.'], o: 'Jedna lopta je velika, a druga je mala.' }] },
  { id: 'puno', t: 1, var: [
    { a: [casa(true), 'Koja čaša je puna?', 'Ova čaša je puna.'], b: [casa(false), 'Koja čaša je prazna?', 'Ova čaša je prazna.'], o: 'Jedna čaša je puna, a druga je prazna.' }] },
  { id: 'dan', t: 1, var: [
    { a: [nebo(true), 'Gdje je dan?', 'Ovo je dan.'], b: [nebo(false), 'Gdje je noć?', 'Ovo je noć.'], o: 'Danju sija sunce, a noću mjesec i zvijezde.' }] },
  { id: 'sretan', t: 1, var: [
    { a: [supEm('😀', 100), 'Ko je sretan?', 'Ovaj je sretan.'], b: [supEm('😢', 100), 'Ko je tužan?', 'Ovaj je tužan.'], o: 'Jedan se smije, sretan je. Drugi plače, tužan je.' }] },
  { id: 'brzo', t: 1, var: [
    { a: [`${supEm('🐇', 96)}<span class="sup-vjetar">💨</span>`, 'Ko trči brzo?', 'Zeko trči brzo.'], b: [supEm('🐢', 96), 'Ko ide sporo?', 'Kornjača ide sporo.'], o: 'Zeko trči brzo, a kornjača ide sporo.' }] },
  { id: 'toplo', t: 1, var: [
    { a: [supEm('🔥', 96), 'Šta je toplo?', 'Vatra je topla.'], b: [supEm('🧊', 96), 'Šta je hladno?', 'Led je hladan.'], o: 'Vatra je topla, a led je hladan.' },
    { a: [supEm('☕', 96), 'Šta je toplo?', 'Čaj je topao.'], b: [supEm('🍦', 96), 'Šta je hladno?', 'Sladoled je hladan.'], o: 'Čaj je topao, a sladoled je hladan.' }] },
  { id: 'visoko', t: 2, var: [
    { a: [supBalon(true), 'Gdje je balon visoko?', 'Ovaj balon je visoko.'], b: [supBalon(false), 'Gdje je balon nisko?', 'Ovaj balon je nisko.'], o: 'Jedan balon je visoko, a drugi je nisko.' }] },
  { id: 'dugo', t: 2, var: [
    { a: [voz(4), 'Koji voz je dug?', 'Ovaj voz je dug.'], b: [voz(1), 'Koji voz je kratak?', 'Ovaj voz je kratak.'], o: 'Jedan voz je dug, a drugi je kratak.' }] },
  { id: 'otvoreno', t: 2, var: [
    { a: [supEm('📖', 100), 'Koja knjiga je otvorena?', 'Ova knjiga je otvorena.'], b: [supEm('📕', 100), 'Koja knjiga je zatvorena?', 'Ova knjiga je zatvorena.'], o: 'Jedna knjiga je otvorena, a druga je zatvorena.' }] },
  { id: 'mnogo', t: 2, var: [
    { a: [jabuke(6), 'Gdje ima puno jabuka?', 'Ovdje ima puno jabuka.'], b: [jabuke(1), 'Gdje je samo jedna jabuka?', 'Ovdje je samo jedna jabuka.'], o: 'Ovdje ima puno jabuka, a ovdje samo jedna.' }] },
  { id: 'tesko', t: 3, var: [
    { a: [supEm('🐘', 96), 'Šta je teško?', 'Slon je težak.'], b: [supEm('🪶', 96), 'Šta je lagano?', 'Pero je lagano.'], o: 'Slon je težak, a pero je lagano.' }] },
  { id: 'staro', t: 3, var: [
    { a: [supEm('👵', 96), 'Ko je star?', 'Nana je stara.'], b: [supEm('👶', 96), 'Ko je mlad?', 'Beba je mlada.'], o: 'Nana je stara, a beba je mlada.' }] },
];

function suprotnosti() {
  const t = ekran({ nazad: '#/rijeci-sve', naslov: 'Suprotnosti', klasa: 'suprotnosti-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('suprotnosti', [2, 5]);
  const bazen = SUPROTNOSTI.filter(s => s.t <= tez);
  // A harder level gives priority to new pairs.
  const novi = bazen.filter(s => s.t === tez);
  const prvi = uzmi(novi, Math.min(novi.length, 3));
  const izbor = promijesaj([...prvi, ...uzmi(bazen.filter(s => !prvi.includes(s)), 6 - prvi.length)]);
  let i = 0, zakljucano = true;

  function krug() {
    const S = izbor[i], V = nasumicno(S.var);
    const trazi = Math.random() < 0.5 ? 'a' : 'b';
    const strane = promijesaj(['a', 'b']);
    const pitanje = V[trazi][1];
    t.innerHTML = `${tackeHtml(izbor.length, i)}
      ${vodic(pitanje)}
      <div class="sup-par">${strane.map(s => `<button class="opcija sup-karta" data-s="${s}">${V[s][0]}</button>`).join('')}</div>`;
    zakljucano = false;
    $('.vodic-maskota', t).addEventListener('click', () => reci(pitanje));
    $$('.sup-karta', t).forEach(b => b.addEventListener('click', async () => {
      if (zakljucano || b.classList.contains('pogresno')) return;
      if (b.dataset.s !== trazi) {
        b.classList.add('pogresno');
        zvuk.netacno();
        greska();
        zakljucano = true;
        await reci(`Ne. ${V[b.dataset.s][2]} ${pitanje}`);
        if (ziv()) zakljucano = false;
        return;
      }
      zakljucano = true;
      b.classList.add('tacno');
      zvuk.tacno();
      iskreNa(b);
      radost();
      $$('.tacke i', t)[i].classList.add('puna');
      kaziUOblacicu(t, V.o);
      // The other card is gently highlighted while Sovica explains both.
      const druga = $$('.sup-karta', t).find(x => x !== b);
      await reci(`${pohvalaKratka()} ${V.o}`);
      if (!ziv()) return;
      skoci(druga);
      await pauza(600);
      if (!ziv()) return;
      i++;
      if (i < izbor.length) krug();
      else zavrsi(t, { kljuc: 'suprotnosti', nazad: '#/rijeci-sve', ponovo: () => pokreni(suprotnosti) });
    }));
    reci(i === 0 ? `Hajde da učimo suprotnosti. ${pitanje}` : pitanje);
  }
  krug();
}

/* ========== What comes first? (order) ========== */

// Steps: [emoji, sentence]. The sentence gets "Prvo", "Onda" or "Na kraju" as its first word.
const REDOSLIJEDI = [
  { id: 'jutro', ime: 'Jutro', e: '🌅', koraci: [['🛏️', 'ustanemo iz kreveta'], ['🪥', 'operemo zube'], ['🥣', 'doručkujemo'], ['🎒', 'idemo u vrtić']] },
  { id: 'vece', ime: 'Veče', e: '🌙', koraci: [['🛁', 'se okupamo'], ['🪥', 'operemo zube'], ['📖', 'čitamo priču'], ['😴', 'spavamo']] },
  { id: 'biljka', ime: 'Biljka raste', e: '🌱', koraci: [['🌰', 'posadimo sjeme'], ['🌱', 'izraste klica'], ['🌿', 'naraste biljka'], ['🌻', 'procvjeta cvijet']] },
  { id: 'pile', ime: 'Pile', e: '🐣', koraci: [['🥚', 'je jaje'], ['🐣', 'se izleže pile'], ['🐥', 'pile raste'], ['🐔', 'postane kokoška']] },
  { id: 'kisa', ime: 'Kiša', e: '🌧️', koraci: [['☁️', 'dođu oblaci'], ['🌧️', 'pada kiša'], ['🌈', 'izađe duga']] },
  { id: 'snjegovic', ime: 'Snjegović', e: '⛄', koraci: [['🌨️', 'pada snijeg'], ['⛄', 'napravimo snjegovića'], ['☀️', 'izađe sunce'], ['💧', 'se snjegović otopi']] },
  { id: 'ruke', ime: 'Peremo ruke', e: '🧼', koraci: [['🚰', 'pustimo vodu'], ['🧼', 'uzmemo sapun'], ['👐', 'trljamo ruke'], ['🧻', 'obrišemo ruke']] },
  { id: 'kolac', ime: 'Kolač', e: '🎂', koraci: [['🥚', 'uzmemo jaja i brašno'], ['🥣', 'sve izmiješamo'], ['♨️', 'pečemo u rerni'], ['🎂', 'jedemo kolač']] },
];
const RIJECI_REDA = n => (n === 3 ? ['Prvo', 'Onda', 'Na kraju'] : ['Prvo', 'Onda', 'Zatim', 'Na kraju']);

function redoslijedIgra() {
  const t = ekran({ nazad: '#/igre', naslov: 'Šta ide prvo?', klasa: 'red-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('redoslijed', [2, 5]);
  const dugih = REDOSLIJEDI.filter(r => r.koraci.length === 4);
  const lista = tez === 1 ? uzmi(REDOSLIJEDI, 3) : uzmi(dugih, 3);
  let k = 0;

  function krug() {
    const R = lista[k];
    const n = tez === 1 ? 3 : 4;
    // On the first level long stories are shortened to 3 steps (first, one from the middle, last).
    const koraci = R.koraci.length === n ? R.koraci : [R.koraci[0], R.koraci[1 + Math.floor(Math.random() * (R.koraci.length - 2))], R.koraci[R.koraci.length - 1]];
    const rijeci = RIJECI_REDA(n);
    const red = promijesaj(koraci.map((_, j) => j));
    let postavljeno = 0;
    const poruka = `${R.ime}. Šta ide prvo? Složi slike redom.`;
    t.innerHTML = `${tackeHtml(lista.length, k)}
      ${vodic(poruka)}
      <div class="red-trake" data-n="${n}">${koraci.map((_, j) => `<div class="red-mjesto" data-j="${j}"><b>${j + 1}</b><small>${rijeci[j]}</small></div>`).join('')}</div>
      <div class="red-karte">${red.map(j => `<div class="stvar red-karta" data-j="${j}">${koraci[j][0]}</div>`).join('')}</div>`;
    const mjesta = $$('.red-mjesto', t);
    const slobodna = () => mjesta.filter(m => !m.classList.contains('puno'));
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));
    $$('.red-karta', t).forEach(el => prevuci(el, {
      mete: slobodna,
      kadPusti: async (meta, klon) => {
        const j = +el.dataset.j, m = +meta.dataset.j;
        if (j !== m) {
          skoci(meta, 'odbij');
          zvuk.netacno();
          greska();
          reci(`Ne, to ide ${j > m ? 'kasnije' : 'prije'}. Šta ide ${rijeci[m].toLowerCase()}?`);
          return false;
        }
        el.dataset.zakljucano = '1';
        meta.classList.add('puno'); // immediately, so a fast next touch does not go to the same place
        await pristani(klon, meta.getBoundingClientRect());
        el.classList.add('spremljeno');
        meta.insertAdjacentHTML('beforeend', `<span class="red-em">${koraci[j][0]}</span>`);
        zvuk.pop();
        iskreNa(meta, { broj: 8, daljina: 50 });
        postavljeno++;
        const rec = `${rijeci[j]} ${koraci[j][1]}.`;
        if (postavljeno < n) { reci(rec); return true; }
        (async () => {
          radost();
          zvuk.tacno();
          $$('.tacke i', t)[k].classList.add('puna');
          kaziUOblacicu(t, 'Bravo! Sad ispričaj sa mnom.');
          await reci(rec);
          if (!ziv()) return;
          await pauza(300);
          // Sovica tells the whole story while the pictures hop in order.
          for (let x = 0; x < n; x++) {
            if (!ziv()) return;
            skoci(mjesta[x]);
            await reci(`${rijeci[x]} ${koraci[x][1]}.`);
          }
          if (!ziv()) return;
          await pauza(500);
          if (!ziv()) return;
          k++;
          if (k < lista.length) krug();
          else zavrsi(t, { kljuc: 'redoslijed', nazad: '#/igre', ponovo: () => pokreni(redoslijedIgra) });
        })();
        return true;
      },
    }));
    reci(poruka);
  }
  krug();
}

/* ========== Good night (lullaby) ========== */

// Our own lullaby: slow, quiet, like a music box. [MIDI note, duration in beats], null = rest.
const USPAVANKA = [
  [67, 2], [64, 1], [67, 2], [64, 1], [65, 1], [67, 1], [69, 1], [67, 3],
  [64, 2], [62, 1], [64, 2], [60, 1], [62, 1], [64, 1], [62, 1], [60, 3],
  [67, 2], [69, 1], [72, 2], [69, 1], [67, 1], [65, 1], [64, 1], [62, 3],
  [64, 2], [65, 1], [67, 2], [64, 1], [62, 2], [59, 1], [60, 3], [null, 3],
];
const LAKU_NOC = [
  'Sunce je otišlo na spavanje.',
  'Na nebu sija mjesec, i male zvjezdice trepere.',
  'Laku noć, mjeseče.',
  'Laku noć, zvjezdice.',
  'Ptičice spavaju u gnijezdu.',
  'Zeko spava u svojoj rupici.',
  'Meda spava u toploj pećini.',
  'I Sovica zatvara oči.',
  'Zagrli svog medu i udobno se smjesti.',
  'Duboko udahni, i polako izdahni.',
  'Laku noć. Lijepo sanjaj.',
];
// Every story has its own beginning and the same calm ending (the last 3 sentences of LAKU_NOC).
const LAKU_NOC_PRICE = [
  LAKU_NOC.slice(0, -3),
  [
    'Mali oblak je cijeli dan putovao nebom.',
    'Sad je umoran, i traži gdje će spavati.',
    'Dođi kod mene, kaže mu planina.',
    'Oblak se spusti na njen meki vrh.',
    'Vjetar mu tiho pjeva.',
    'Mjesec ga pokrije srebrnim svjetlom.',
    'Oblak zatvori oči, i sanja more.',
  ],
  [
    'Mali jež nije mogao zaspati.',
    'Izašao je iz kućice, i pogledao u nebo.',
    'Jedna zvjezdica mu je namignula.',
    'Laku noć, ježiću, šapnula je.',
    'Jež joj je mahnuo malom šapom.',
    'Onda se vratio u svoj krevet od lišća.',
    'Zvjezdica ga je čuvala cijelu noć.',
  ],
  [
    'Mali brodić se vraća kući.',
    'Talasi ga polako ljuljaju.',
    'Gore, dolje, gore, dolje.',
    'Ribice već spavaju na dnu mora.',
    'Svjetionik mu pokazuje put.',
    'Brodić stiže u svoju mirnu luku.',
    'Spavaj, brodiću, šapuće more.',
  ],
];
// The next story each time, so it is not the same every evening.
function sljedecaLakuNoc() {
  const n = ucitaj('laku-noc', 0) % LAKU_NOC_PRICE.length;
  spremi('laku-noc', (n + 1) % LAKU_NOC_PRICE.length);
  return n;
}
const lakuNocTekst = (n = 0) => [...LAKU_NOC_PRICE[n], ...LAKU_NOC.slice(-3)].map((r, i, sve) => (i === sve.length - 1 && imeDjeteta() ? `Laku noć, ${imeDjeteta()}. Lijepo sanjaj.` : r));

const uspavanka = {
  svira: false, tajmer: null, kraj: 0, izlaz: null, korak: 0, sljedeca: 0,
  start(minuta = 4) {
    if (this.svira) return;
    try {
      const a = audio();
      this.izlaz = a.createGain();
      this.izlaz.gain.setValueAtTime(0.0001, a.currentTime);
      this.izlaz.gain.exponentialRampToValueAtTime(0.32, a.currentTime + 2);
      this.izlaz.connect(a.destination);
      this.svira = true; this.korak = 0;
      this.sljedeca = a.currentTime + 0.3;
      this.kraj = a.currentTime + minuta * 60;
      // The screen stays on while the lullaby plays (iOS 16.4+).
      try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { this.budan = l; }).catch(() => {}); } catch (e) {}
      this.zakazi();
    } catch (e) {}
  },
  zakazi() {
    if (!this.svira) return;
    const a = audio(), OTK = 0.62;
    // The context was recreated in the meantime (cuvarZvuka): continue the same lullaby on the new one.
    if (a !== this.izlaz.context) {
      const ostalo = this.kraj - this.izlaz.context.currentTime;
      this.izlaz = a.createGain();
      this.izlaz.gain.value = 0.32;
      this.izlaz.connect(a.destination);
      this.sljedeca = a.currentTime + 0.1;
      this.kraj = a.currentTime + ostalo;
    }
    // After a locked screen do not play all the missed notes at once.
    if (this.sljedeca < a.currentTime) this.sljedeca = a.currentTime + 0.1;
    while (this.sljedeca < a.currentTime + 1) {
      const [m, d] = USPAVANKA[this.korak % USPAVANKA.length];
      if (m) {
        [[1, 0.5], [2, 0.12]].forEach(([p, j]) => {
          const o = a.createOscillator(), g = a.createGain();
          o.type = 'sine'; o.frequency.value = hz(m) * p;
          g.gain.setValueAtTime(0.0001, this.sljedeca);
          g.gain.exponentialRampToValueAtTime(j, this.sljedeca + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, this.sljedeca + d * OTK + 0.9);
          o.connect(g).connect(this.izlaz);
          o.start(this.sljedeca); o.stop(this.sljedeca + d * OTK + 1);
        });
        // Soft bass at the start of the bar.
        if (this.korak % 8 === 0) {
          const o = a.createOscillator(), g = a.createGain();
          o.type = 'sine'; o.frequency.value = hz([48, 43, 41, 43][Math.floor(this.korak / 8) % 4]);
          g.gain.setValueAtTime(0.0001, this.sljedeca);
          g.gain.exponentialRampToValueAtTime(0.18, this.sljedeca + 0.1);
          g.gain.exponentialRampToValueAtTime(0.0001, this.sljedeca + 3.5);
          o.connect(g).connect(this.izlaz);
          o.start(this.sljedeca); o.stop(this.sljedeca + 3.6);
        }
      }
      this.sljedeca += d * OTK;
      this.korak++;
    }
    if (a.currentTime > this.kraj) { this.stop(8); return; }
    this.tajmer = setTimeout(() => this.zakazi(), 300);
  },
  stop(polako = 1.5) {
    if (!this.svira) return;
    this.svira = false;
    clearTimeout(this.tajmer);
    const g = this.izlaz;
    try { if (this.budan) { this.budan.release(); this.budan = null; } } catch (e) {}
    try { const sad = audio().currentTime; g.gain.cancelScheduledValues(sad); g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), sad); g.gain.setTargetAtTime(0.0001, sad, polako / 3); setTimeout(() => g.disconnect(), polako * 1000 + 500); } catch (e) {}
    if (uspavanka.kadStane) uspavanka.kadStane();
  },
};

function lakuNoc() {
  const t = ekran({ nazad: '#/', naslov: 'Laku noć', klasa: 'noc-ekran' });
  tisina();
  const ziv = sesijaZiva();
  const zvijezde = Array.from({ length: 26 }, (_, i) => `<i class="noc-zvj" style="left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 62}%;animation-delay:${(i * 0.37) % 3}s;--v:${2 + (i * 7) % 4}px"></i>`).join('');
  t.innerHTML = `<div class="noc-nebo">
      ${zvijezde}
      <span class="noc-mjesec">🌙</span>
      <span class="noc-oblak" style="top:28%">☁️</span>
      <div class="noc-sovica">${maskota('spava')}<span class="noc-z">z</span><span class="noc-z z2">z</span><span class="noc-z z3">Z</span></div>
      <p class="noc-tekst"></p>
    </div>
    <div class="noc-dugmad">
      <button class="noc-dugme muz"><span>🎵</span>Uspavanka</button>
      <button class="noc-dugme prica"><span>📖</span>Laku noć priča</button>
    </div>`;
  document.body.classList.add('noc');
  // Sovica's sleeping cap.
  const svg = $('.noc-sovica .maskota', t);
  svg.querySelector('.m-sve').insertAdjacentHTML('beforeend', `<path d="M58 52 Q100 -6 150 40 L170 96 Q140 40 58 52 Z" fill="#6C7BD9"/><path d="M56 56 Q100 34 148 46" stroke="#fff" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="172" cy="100" r="13" fill="#fff"/>`);
  const tekst = $('.noc-tekst', t), muz = $('.noc-dugme.muz', t), pricaB = $('.noc-dugme.prica', t);
  uspavanka.kadStane = () => { if (muz.isConnected) muz.classList.remove('ukljuceno'); };

  muz.addEventListener('click', () => {
    if (uspavanka.svira) { uspavanka.stop(); return; }
    uspavanka.start(4);
    muz.classList.add('ukljuceno');
  });
  let citanje = 0;
  pricaB.addEventListener('click', async () => {
    const moje = ++citanje;
    if (!uspavanka.svira) { uspavanka.start(4); muz.classList.add('ukljuceno'); }
    pricaB.classList.add('ukljuceno');
    for (const r of lakuNocTekst(sljedecaLakuNoc())) {
      if (!ziv() || moje !== citanje) return;
      tekst.textContent = r;
      tekst.classList.remove('vidi'); void tekst.offsetWidth; tekst.classList.add('vidi');
      await reci(r, { brzina: 0.72 });
      await pauza(1400);
    }
    if (ziv() && moje === citanje) { pricaB.classList.remove('ukljuceno'); tekst.textContent = 'Laku noć! 🌙'; }
  });
  // Touching a star: it rings softly.
  $$('.noc-zvj', t).forEach((z, n) => z.addEventListener('pointerdown', () => {
    skoci(z, 'sija');
    ton(hz([72, 76, 79, 84, 88][n % 5]), hz([72, 76, 79, 84, 88][n % 5]), 0.8, 'sine', 0.08);
  }));
  $('.noc-sovica', t).addEventListener('click', () => reci('Psst. Sovica spava.', { brzina: 0.7 }));
  reci('Vrijeme je za spavanje. Hoćeš uspavanku ili priču?', { brzina: 0.8 });
}

/* ========== Differences ========== */

const RAZLIKE_SCENE = [
  { id: 'livada', boja: 'linear-gradient(#9FE0FF 0 45%, #9BDB6E 45%)', stvari: ['🌳', '🌷', '🌻', '🦋', '🐞', '🐰', '🍄', '🐝', '🌼', '🐌', '☀️', '☁️', '🐦', '🌸'] },
  { id: 'more', boja: 'linear-gradient(#9FE0FF 0 30%, #4DB6E8 30% 85%, #F3D98F 85%)', stvari: ['🐠', '🐟', '🐙', '🦀', '🐚', '⛵', '🐬', '🪸', '🐡', '☀️', '☁️', '🦈', '🐳', '🫧'] },
  { id: 'soba', boja: 'linear-gradient(#FFF1D6 0 72%, #D9A066 72%)', stvari: ['🧸', '🪀', '🚗', '📚', '🪴', '⚽', '🎈', '🖼️', '🕰️', '🛏️', '🎨', '🧩', '🪁', '🦆'] },
];

function razlike() {
  const t = ekran({ nazad: '#/igre', naslov: 'Pronađi razlike', klasa: 'razlike-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('razlike', [2, 5]);
  const brojRazlika = [3, 4, 5][tez - 1];
  const scene = uzmi(RAZLIKE_SCENE, 2);
  let k = 0;

  function krug() {
    const S = scene[k];
    // Layout on a 4x3 grid with a small offset, so nothing overlaps.
    const mjesta = promijesaj(Array.from({ length: 12 }, (_, i) => i)).slice(0, 8);
    const stvari = uzmi(S.stvari, 8);
    const predmeti = mjesta.map((m, i) => ({
      e: stvari[i], x: 12 + (m % 4) * 25 + ((i * 7) % 7) - 3, y: 21 + Math.floor(m / 4) * 29 + ((i * 11) % 7) - 3, v: 40 + (i * 13) % 14,
    }));
    const zamjene = S.stvari.filter(x => !stvari.includes(x));
    const razl = uzmi(predmeti.map((_, i) => i), brojRazlika).map((i, n) => {
      const vrsta = ['nema', 'drugo', 'velicina'][n % 3];
      return { i, vrsta, novo: vrsta === 'drugo' ? zamjene[n % zamjene.length] : null };
    });
    const prikaz = (p, i, druga) => {
      const r = druga && razl.find(x => x.i === i);
      if (r && r.vrsta === 'nema') return '';
      const e = r && r.vrsta === 'drugo' ? r.novo : p.e;
      const v = r && r.vrsta === 'velicina' ? Math.round(p.v * 1.6) : p.v;
      return `<span class="raz-stvar" style="left:${p.x}%;top:${p.y}%;font-size:${v}px">${e}</span>`;
    };
    const slika = druga => `<div class="raz-slika" data-druga="${druga ? 1 : 0}" style="background:${S.boja}">${predmeti.map((p, i) => prikaz(p, i, druga)).join('')}</div>`;
    const poruka = `Slike nisu iste. Pronađi ${['', '', '', 'tri razlike', 'četiri razlike', 'pet razlika'][brojRazlika]} i dodirni ih.`;
    t.innerHTML = `${tackeHtml(scene.length, k)}
      ${vodic(poruka)}
      <div class="raz-slike">${slika(false)}${slika(true)}</div>
      <div class="raz-brojac">${razl.map(() => '<i></i>').join('')}</div>`;
    const slike = $$('.raz-slika', t);
    let nadjeno = 0, krivi = 0, gotovo = false;
    const nadjene = new Set();
    $('.vodic-maskota', t).addEventListener('click', () => reci(poruka));

    let dole = null;
    const udaljenost = (x, y, p) => Math.hypot(x - p.x, (y - p.y) * 0.6);
    slike.forEach(sl => sl.addEventListener('pointerdown', e => { dole = [e.clientX, e.clientY]; }));
    slike.forEach(sl => sl.addEventListener('pointerup', e => {
      if (gotovo || !dole || Math.hypot(e.clientX - dole[0], e.clientY - dole[1]) > 12) return;
      dole = null;
      const b = sl.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width * 100, y = (e.clientY - b.top) / b.height * 100;
      // The closest item under the finger; nothing happens if that difference was already found.
      const najbliza = predmeti.map((p, i) => [i, udaljenost(x, y, p)]).sort((a, c) => a[1] - c[1])[0];
      if (najbliza && najbliza[1] < 11 && nadjene.has(najbliza[0])) return;
      const r = najbliza && najbliza[1] < 11 ? razl.find(q => q.i === najbliza[0]) : null;
      if (!r) {
        krivi++;
        if (krivi % 3 === 0) greska();
        zvuk.netacno();
        iskre(e.clientX, e.clientY, { broj: 3, daljina: 20, znakovi: ['❔'] });
        return;
      }
      nadjene.add(r.i);
      nadjeno++;
      slike.forEach(s => s.insertAdjacentHTML('beforeend', `<span class="raz-krug" style="left:${predmeti[r.i].x}%;top:${predmeti[r.i].y}%"></span>`));
      $$('.raz-brojac i', t)[nadjeno - 1].classList.add('puna');
      zvuk.tacno();
      iskreNa(slike[1], { broj: 4, daljina: 40 });
      const opis = r.vrsta === 'nema' ? 'Ovdje nešto nedostaje.' : r.vrsta === 'drugo' ? 'Ovdje je nešto drugo.' : 'Ovdje je veće.';
      if (nadjeno < razl.length) { reci(`${pohvalaKratka()} ${opis}`); return; }
      gotovo = true;
      (async () => {
        radost();
        $$('.tacke i', t)[k].classList.add('puna');
        kaziUOblacicu(t, 'Pronašli smo sve razlike!');
        await reci(`${pohvalaKratka()} Pronašli smo sve razlike!`);
        if (!ziv()) return;
        await pauza(700);
        if (!ziv()) return;
        k++;
        if (k < scene.length) krug();
        else zavrsi(t, { kljuc: 'razlike', nazad: '#/igre', ponovo: () => pokreni(razlike) });
      })();
    }));
    reci(poruka);
  }
  krug();
}
