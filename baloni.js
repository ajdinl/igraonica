'use strict';
// Balloons: they float up and the child pops the ones Sovica asks for (color, animal inside, numbers in order).
// The game ends with a party: all balloons are popped and the stickers the child collected fall out.

const BOJE_BALONA = [
  { id: 'crvena', b: '#F2453D', mn: 'crvene', jd: 'crveni' },
  { id: 'plava', b: '#2F7FE8', mn: 'plave', jd: 'plavi' },
  { id: 'zuta', b: '#FFC91F', mn: 'žute', jd: 'žuti' },
  { id: 'zelena', b: '#35B257', mn: 'zelene', jd: 'zeleni' },
  { id: 'ljubicasta', b: '#9B5BD6', mn: 'ljubičaste', jd: 'ljubičasti' },
];
const BALON_ZIVOTINJE = ['krava', 'pas', 'macka', 'patka', 'ovca', 'pijetao', 'svinja', 'konj'];

// Balloon pop: a short noise and a tone that drops quickly.
const zvukPuc = () => { sum(0.07, 0.6); ton(620, 130, 0.1, 'triangle', 0.22); };

function baloni() {
  const t = ekran({ nazad: '#/', naslov: 'Baloni', klasa: 'baloni-ekran' });
  const ziv = sesijaZiva();
  const tez = tezina('baloni', [2, 5]);
  // Seconds a balloon takes to reach the top, the gap between two balloons and how many colors fly at once.
  const { let: trajanjeLeta, razmak, boja: brojBoja } = [
    { let: 9.5, razmak: 900, boja: 3 }, { let: 8, razmak: 760, boja: 4 }, { let: 7, razmak: 660, boja: 5 }][tez - 1];
  const boje = uzmi(BOJE_BALONA, 3);
  const zivotinje = uzmi(BALON_ZIVOTINJE, 2).map(zvukPoId);
  const krugovi = [
    [krugBoja(boje[0], 4), krugBoja(boje[1], 5), krugZivotinja(zivotinje[0], 3)],
    [krugBoja(boje[0], 5), krugZivotinja(zivotinje[0], 4), krugBrojevi(5)],
    [krugZivotinja(zivotinje[0], 5), krugBoja(boje[0], 6), krugBrojevi(7)],
  ][tez - 1].concat(krugSlavlje());

  t.innerHTML = `${tackeHtml(krugovi.length, 0)}
    ${vodic('')}
    <div class="balon-brojac" aria-hidden="true"></div>
    <div class="balon-nebo"></div>`;
  const nebo = $('.balon-nebo', t), brojac = $('.balon-brojac', t);
  let k = 0, probuseno = 0, aktivno = false, pogrijesio = false, tajmer = 0, zadnjaTraka = -1;

  /* ----- Kinds of rounds -----
     napravi(treba) returns a new balloon { boja, sadrzaj, tacan }, and kaze(balon) is the sentence after a hit. */

  function krugBoja(c, cilj) {
    const druge = uzmi(BOJE_BALONA.filter(x => x !== c), brojBoja - 1);
    return {
      cilj, znak: c.b, poruka: `Probuši ${c.mn} balone!`,
      napravi: treba => { const b = treba ? c : nasumicno(druge); return { boja: b.b, tacan: () => b === c, ne: `To je ${b.jd} balon.` }; },
      pogodak: n => reci(veliko(BROJEVI[n - 1]) + '.'),
    };
  }
  function krugZivotinja(z, cilj) {
    const druge = uzmi(BALON_ZIVOTINJE.filter(id => id !== z.id), brojBoja - 1).map(zvukPoId);
    return {
      cilj, em: z.e, poruka: `Probuši balone u kojima je ${z.ime}!`,
      napravi: treba => { const x = treba ? z : nasumicno(druge); return { boja: nasumicno(BOJE_BALONA).b, sadrzaj: x.e, tacan: () => x === z, ne: toJe(x.ime) }; },
      pogodak: () => sviraj(z.glas, 0.7),
    };
  }
  function krugBrojevi(cilj) {
    return {
      cilj, brojevi: true, poruka: `Probuši balone redom, od jedan do ${BROJEVI[cilj - 1]}!`,
      napravi: treba => {
        const n = treba ? probuseno + 1 : nasumicno(Array.from({ length: cilj - probuseno }, (_, i) => probuseno + 1 + i));
        return { boja: BOJE_BALONA[n % BOJE_BALONA.length].b, sadrzaj: `<b>${n}</b>`, broj: n, tacan: () => n === probuseno + 1, ne: () => `Traži broj ${BROJEVI[probuseno]}.` };
      },
      pogodak: n => reci(veliko(BROJEVI[n - 1]) + '.'),
    };
  }
  function krugSlavlje() {
    // The child's own stickers fall out of the balloon, or stars while there are none.
    const moje = NALJEPNICE.slice(0, brojNaljepnica());
    const red = promijesaj(moje.length ? moje : ['⭐', '🌟', '💛']);
    let i = 0;
    return {
      cilj: 12, slavlje: true, poruka: 'A sad probuši sve balone!',
      napravi: () => ({ boja: nasumicno(BOJE_BALONA).b, sadrzaj: red[i++ % red.length], tacan: () => true }),
      pogodak: () => {},
    };
  }

  /* ----- Balloons in the sky ----- */

  const naNebu = () => $$('.balon:not(.pukao)', nebo);

  function pusti() {
    const K = krugovi[k];
    const lete = naNebu();
    const sirina = nebo.clientWidth, visina = nebo.clientHeight;
    if (!sirina) return;
    const trake = Math.max(3, Math.floor(sirina / 88));
    // At least one requested balloon is always in the sky, the rest are a mix.
    const tacnih = lete.filter(b => b._x.tacan() && b.getBoundingClientRect().top > nebo.getBoundingClientRect().top + 60).length;
    const x = K.napravi(tacnih < 1 || Math.random() < (tacnih < 3 ? 0.45 : 0.2));
    // The same number never flies twice at the same time.
    if (x.broj && lete.some(b => b._x.broj === x.broj && b.getBoundingClientRect().top > nebo.getBoundingClientRect().top + 60)) return;
    let traka;
    do { traka = Math.floor(Math.random() * trake); } while (traka === zadnjaTraka);
    zadnjaTraka = traka;
    const b = document.createElement('div');
    b.className = 'balon';
    b._x = x;
    const trajanje = (K.slavlje ? trajanjeLeta * 0.7 : trajanjeLeta) * (0.94 + Math.random() * 0.12);
    b.style.cssText = `--b:${x.boja};--put:${visina + 170}px;--let:${trajanje.toFixed(2)}s;--njih:${(2 + Math.random()).toFixed(2)}s;left:${((traka + 0.5) * sirina / trake - 41).toFixed(1)}px`;
    b.innerHTML = `<div class="balon-njih"><div class="balon-tijelo">${x.sadrzaj ? `<span class="balon-u">${x.sadrzaj}</span>` : ''}</div><i class="balon-cvor"></i><svg class="balon-nit" viewBox="0 0 20 44"><path d="M10 0 Q2 12 10 22 T10 44"/></svg></div>`;
    nebo.appendChild(b);
    // It flew away: remove it (animationend, with a timer as a fallback).
    const skloni = () => b.remove();
    b.addEventListener('animationend', e => { if (e.target === b) skloni(); });
    setTimeout(skloni, trajanje * 1000 + 400);
  }

  // The balloon under the finger, with some tolerance. When two overlap, the requested one wins.
  function nadji(x, y) {
    const blizu = naNebu().map(b => {
      const r = $('.balon-tijelo', b).getBoundingClientRect();
      return { b, u: x > r.left - 14 && x < r.right + 14 && y > r.top - 14 && y < r.bottom + 22, d: Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) };
    }).filter(o => o.u).sort((p, q) => p.d - q.d);
    return (blizu.find(o => o.b._x.tacan()) || blizu[0] || {}).b;
  }

  function pukni(b, slavi) {
    const [x, y] = sredina($('.balon-tijelo', b));
    b.classList.add('pukao');
    // Stop the balloon where it popped, so the pieces do not keep flying.
    b.style.animationPlayState = 'paused';
    const komadi = document.createElement('div');
    komadi.className = 'balon-komadi';
    komadi.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="--u:${i * 45 + 20}deg"></i>`).join('');
    b.appendChild(komadi);
    zvukPuc();
    if (slavi) {
      iskre(x, y, { broj: 6, daljina: 70 });
      const u = $('.balon-u', b);
      if (u && !tiho()) {
        const n = nebo.getBoundingClientRect(), pad = document.createElement('span');
        pad.className = 'balon-pad';
        pad.textContent = u.textContent;
        pad.style.cssText = `left:${x - n.left}px;top:${y - n.top}px;--pad:${n.bottom - y - 30}px;--s:${Math.random() < 0.5 ? -1 : 1}`;
        nebo.appendChild(pad);
        setTimeout(() => pad.remove(), 2600);
      }
    }
    setTimeout(() => b.remove(), 420);
  }

  nebo.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!aktivno) return;
    const K = krugovi[k], b = nadji(e.clientX, e.clientY);
    if (!b) return;
    if (!b._x.tacan()) {
      skoci($('.balon-njih', b), 'odbij');
      zvuk.netacno();
      // Balloons move and are easy to miss, so at most one mistake counts per round.
      if (pogrijesio) hmm(); else { pogrijesio = true; greska(); }
      reci(typeof b._x.ne === 'function' ? b._x.ne() : b._x.ne);
      return;
    }
    probuseno++;
    pukni(b, K.slavlje);
    K.pogodak(probuseno);
    crtajBrojac();
    if (probuseno >= K.cilj) gotovKrug();
  });

  function crtajBrojac() {
    const K = krugovi[k];
    brojac.classList.toggle('sitno', K.cilj > 8);
    brojac.innerHTML = Array.from({ length: K.cilj }, (_, i) =>
      `<span class="${i < probuseno ? 'puna' : ''}" style="--b:${K.znak || BOJE_BALONA[(i + 1) % BOJE_BALONA.length].b}">${K.brojevi ? i + 1 : K.em || ''}</span>`).join('');
  }

  function krug() {
    const K = krugovi[k];
    probuseno = 0; pogrijesio = false; aktivno = true;
    const moj = k;
    crtajBrojac();
    kaziUOblacicu(t, K.poruka);
    reci(K.poruka);
    clearInterval(tajmer);
    const korak = () => {
      if (!ziv() || !aktivno || k !== moj) return clearInterval(tajmer);
      if (!document.hidden) pusti();
    };
    korak();
    tajmer = setInterval(korak, K.slavlje ? razmak * 0.6 : razmak);
  }

  async function gotovKrug() {
    const K = krugovi[k];
    aktivno = false;
    clearInterval(tajmer);
    const tacka = $$('.tacke i', t)[k];
    tacka.className = 'puna';
    radost();
    // The remaining balloons pop one after another.
    naNebu().forEach((b, i) => setTimeout(() => { if (b.isConnected && ziv()) pukni(b, K.slavlje); }, 350 + i * 110));
    await pauza(650);
    if (!ziv()) return;
    zvuk.tacno();
    const kraj = K.slavlje ? 'Svi baloni su pukli!' : pohvala();
    kaziUOblacicu(t, kraj);
    await reci(kraj);
    if (!ziv()) return;
    await pauza(500);
    if (!ziv()) return;
    naNebu().forEach(b => b.remove());
    k++;
    if (k < krugovi.length) {
      $$('.tacke i', t)[k].className = 'sad';
      krug();
    } else zavrsi(t, { kljuc: 'baloni', nazad: '#/', ponovo: () => pokreni(baloni) });
  }

  $('.vodic-maskota', t).addEventListener('click', () => { if (aktivno) reci(krugovi[k].poruka); });
  krug();
}
