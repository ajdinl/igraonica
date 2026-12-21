'use strict';
// Sav sadržaj vježbi. Sve je napisano za ovu aplikaciju.

/* ---------- Riječi po kategorijama ---------- */

const KATEGORIJE = [
  { id: 'voce', ime: 'Voće', e: '🍎', svi: 'Pronađi svo voće!', nije: 'To nije voće.', rijeci: [
    ['🍎', 'jabuka'], ['🍌', 'banana'], ['🍐', 'kruška'], ['🍊', 'narandža'], ['🍇', 'grožđe'], ['🍓', 'jagoda'],
    ['🍉', 'lubenica'], ['🍒', 'trešnje'], ['🍑', 'breskva'], ['🍋', 'limun'], ['🍍', 'ananas'], ['🥝', 'kivi']] },
  { id: 'zivotinje', ime: 'Životinje', e: '🐶', svi: 'Pronađi sve životinje!', nije: 'To nije životinja.', rijeci: [
    ['🐶', 'pas'], ['🐱', 'maca'], ['🐮', 'krava'], ['🐷', 'svinja'], ['🐴', 'konj'], ['🐑', 'ovca'], ['🐔', 'kokoška'],
    ['🐰', 'zec'], ['🦁', 'lav'], ['🐻', 'medvjed'], ['🐘', 'slon'], ['🐸', 'žaba'], ['🐟', 'riba'], ['🐦', 'ptica'],
    ['🐭', 'miš'], ['🦒', 'žirafa']] },
  { id: 'hrana', ime: 'Hrana', e: '🍞', rijeci: [
    ['🍞', 'hljeb'], ['🥛', 'mlijeko'], ['🧀', 'sir'], ['🥚', 'jaje'], ['🍕', 'pica'], ['🍪', 'keks'], ['🍰', 'kolač'],
    ['🥕', 'mrkva'], ['🍅', 'paradajz'], ['🥒', 'krastavac'], ['🍫', 'čokolada'], ['🍦', 'sladoled']] },
  { id: 'kupatilo', ime: 'Kupatilo', e: '🛁', rijeci: [
    ['🧼', 'sapun'], ['🪥', 'četkica za zube'], ['🪞', 'ogledalo'], ['🛁', 'kada'], ['🚿', 'tuš'], ['🧽', 'spužva'],
    ['🧴', 'šampon'], ['🦆', 'patkica'], ['🧻', 'papir']] },
  { id: 'igracke', ime: 'Igračke', e: '🧸', rijeci: [
    ['🧸', 'meda'], ['⚽', 'lopta'], ['🪁', 'zmaj'], ['🎈', 'balon'], ['🧩', 'slagalica'], ['🥁', 'bubanj'],
    ['🪀', 'jo-jo'], ['🚂', 'vozić'], ['🎺', 'truba'], ['🪆', 'lutka']] },
  { id: 'odjeca', ime: 'Odjeća', e: '👕', svi: 'Pronađi svu odjeću!', nije: 'To nije odjeća.', rijeci: [
    ['👕', 'majica'], ['👖', 'pantalone'], ['🧦', 'čarape'], ['👟', 'patike'], ['🧢', 'kapa'], ['🧤', 'rukavice'],
    ['🧣', 'šal'], ['👗', 'haljina'], ['🧥', 'jakna'], ['👒', 'šešir']] },
  { id: 'vozila', ime: 'Vozila', e: '🚗', svi: 'Pronađi sva vozila!', nije: 'To nije vozilo.', rijeci: [
    ['🚗', 'auto'], ['🚌', 'autobus'], ['🚂', 'voz'], ['✈️', 'avion'], ['🚲', 'bicikl'], ['🚢', 'brod'],
    ['🚁', 'helikopter'], ['🚜', 'traktor'], ['🚑', 'hitna pomoć'], ['🚒', 'vatrogasci'], ['🚀', 'raketa'], ['🛵', 'motor']] },
  { id: 'tijelo', ime: 'Tijelo', e: '👀', rijeci: [
    ['👀', 'oči'], ['👂', 'uho'], ['👃', 'nos'], ['👄', 'usta'], ['🦷', 'zub'], ['✋', 'ruka'], ['🦶', 'stopalo'],
    ['👅', 'jezik']] },
];

// Riječi u množini ("Gdje su ...?")
const MNOZINA = new Set(['trešnje', 'pantalone', 'čarape', 'patike', 'rukavice', 'oči', 'usta', 'vatrogasci', 'ljestve', 'čizme', 'japanke', 'naočale', 'sanke', 'klizaljke', 'slatkiši']);
// Da Sovica kaže "To su trešnje" i "Čarape idu u ormar", a ne "To je trešnje".
const uMnozini = r => MNOZINA.has(String(r).toLowerCase());
const toJe = r => `To ${uMnozini(r) ? 'su' : 'je'} ${r}.`;
const ide = r => (uMnozini(r) ? 'idu' : 'ide');
const nije = r => (uMnozini(r) ? 'nisu' : 'nije');
const gdje = r => (MNOZINA.has(r) ? 'Gdje su ' : 'Gdje je ') + r + '?';

/* ---------- Priče (slušaj i odgovori) ----------
   recenice: [tekst, animacija?]  pitanja: {p, o:[opcije], t: indeks tačne}
   opcija je emoji ili {boja, ime} */

const B = (boja, ime) => ({ boja, ime });

const PRICE = [
  { id: 'maca', mjesto: 'kuca', ime: 'Maca', e: '🐱', scena: ['🧶', '🥛'], recenice: [
    ['Ovo je maca.'], ['Maca je narandžaste boje.'], ['Maca pije mlijeko.', 'tresi'], ['Maca se igra klupkom vune.', 'skoci'], ['Maca kaže mijau.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐶', '🐱', '🐰'], t: 1 },
      { p: 'Koje je boje maca?', o: [B('#FF9A2E', 'narandžasta'), B('#2F6FE0', 'plava'), B('#2EAA4F', 'zelena')], t: 0 },
      { p: 'Šta maca pije?', o: ['🧃', '☕', '🥛'], t: 2 },
      { p: 'Čime se maca igra?', o: ['🧶', '🚗', '🪁'], t: 0 },
    ] },
  { id: 'pas', mjesto: 'dvoriste', ime: 'Pas', e: '🐶', scena: ['🦴', '🏠'], recenice: [
    ['Ovo je pas.'], ['Pas voli glodati kost.', 'tresi'], ['Pas čuva kuću.'], ['Pas veselo trči po dvorištu.', 'skoci'], ['Pas kaže av av.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐷', '🐱', '🐶'], t: 2 },
      { p: 'Šta pas voli glodati?', o: ['🦴', '🍌', '🍰'], t: 0 },
      { p: 'Šta pas čuva?', o: ['🚗', '🏠', '🌳'], t: 1 },
      { p: 'Ko kaže av av?', o: ['🐮', '🐱', '🐶'], t: 2 },
    ] },
  { id: 'kokoska', mjesto: 'selo', ime: 'Kokoška', e: '🐔', scena: ['🥚', '🌾'], recenice: [
    ['Ovo je kokoška.'], ['Kokoška živi na selu.'], ['Kokoška nese jaja.', 'tresi'], ['Kokoška jede zrnje.'], ['Mladunče kokoške je pile.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🦆', '🐔', '🐦'], t: 1 },
      { p: 'Šta kokoška nese?', o: ['🍎', '⚽', '🥚'], t: 2 },
      { p: 'Šta kokoška jede?', o: ['🌾', '🐟', '🍕'], t: 0 },
      { p: 'Kako izgleda mladunče kokoške?', o: ['🐷', '🐣', '🐰'], t: 1 },
    ] },
  { id: 'zaba', mjesto: 'bara', ime: 'Žaba', e: '🐸', scena: ['🪷', '🦟'], recenice: [
    ['Ovo je žaba.'], ['Žaba je zelena.'], ['Žaba živi u bari.'], ['Žaba skače visoko.', 'skoci'], ['Žaba jede mušice.'], ['Žaba kaže kre kre.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐢', '🐍', '🐸'], t: 2 },
      { p: 'Koje je boje žaba?', o: [B('#F2453D', 'crvena'), B('#2EAA4F', 'zelena'), B('#9B5BD6', 'ljubičasta')], t: 1 },
      { p: 'Gdje žaba živi?', o: ['🏜️', '🪷', '🏔️'], t: 1 },
      { p: 'Šta žaba jede?', o: ['🦟', '🍰', '🥕'], t: 0 },
    ] },
  { id: 'zeko', mjesto: 'suma', ime: 'Zeko', e: '🐰', scena: ['🥕', '🌳'], recenice: [
    ['Ovo je zeko.'], ['Zeko ima duge uši.'], ['Zeko jede mrkvu.', 'tresi'], ['Zeko živi u šumi.'], ['Zeko brzo skače.', 'skoci']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐰', '🐭', '🐻'], t: 0 },
      { p: 'Šta zeko jede?', o: ['🐟', '🥕', '🍫'], t: 1 },
      { p: 'Gdje zeko živi?', o: ['🌊', '🏜️', '🌳'], t: 2 },
      { p: 'Koje je boje mrkva?', o: [B('#2F6FE0', 'plava'), B('#FF9A2E', 'narandžasta'), B('#9B5BD6', 'ljubičasta')], t: 1 },
    ] },
  { id: 'ribica', mjesto: 'more', ime: 'Ribica', e: '🐠', scena: ['🌊', '🫧'], recenice: [
    ['Ovo je ribica.'], ['Ribica živi u moru.'], ['Ribica brzo pliva.', 'plivaj'], ['Ribica je žuta i plava.'], ['Ribica nema noge.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐦', '🐠', '🐢'], t: 1 },
      { p: 'Gdje ribica živi?', o: ['🌊', '🌳', '🏜️'], t: 0 },
      { p: 'Ko pliva u moru?', o: ['🐄', '🐿️', '🐠'], t: 2 },
      { p: 'Koje je boje ribica?', o: [B('#F2453D', 'crvena'), B('#2B2B2B', 'crna'), B('linear-gradient(90deg,#FFD93B 50%,#2F6FE0 50%)', 'žuta i plava')], t: 2 },
    ] },
  { id: 'medo', mjesto: 'suma', ime: 'Medo', e: '🐻', scena: ['🍯', '🌲'], recenice: [
    ['Ovo je medo.'], ['Medo je smeđi.'], ['Medo voli med.', 'tresi'], ['Medo živi u šumi.'], ['Zimi medo dugo spava.', 'spavaj']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐶', '🐻', '🐷'], t: 1 },
      { p: 'Koje je boje medo?', o: [B('#FF8FC8', 'roza'), B('#2F6FE0', 'plava'), B('#8B5A34', 'smeđa')], t: 2 },
      { p: 'Šta medo voli?', o: ['🍯', '🥕', '🧀'], t: 0 },
      { p: 'Šta medo radi zimi?', o: ['⚽', '😴', '🏊'], t: 1 },
    ] },
  { id: 'pingvin', mjesto: 'snijeg', ime: 'Pingvin', e: '🐧', scena: ['🐟', '🧊'], recenice: [
    ['Ovo je pingvin.'], ['Pingvin živi na ledu, gdje je jako hladno.'], ['Pingvin je crn i bijel.'], ['Pingvin ne leti, ali odlično pliva.', 'plivaj'], ['Pingvin jede ribu.', 'tresi']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐧', '🐦', '🦆'], t: 0 },
      { p: 'Gdje pingvin živi?', o: ['🏜️', '🧊', '🌳'], t: 1 },
      { p: 'Šta pingvin jede?', o: ['🥕', '🍌', '🐟'], t: 2 },
      { p: 'Koje je boje pingvin?', o: [B('linear-gradient(90deg,#2B2B2B 50%,#F4F4F4 50%)', 'crn i bijel'), B('#FF9A2E', 'narandžasta'), B('#2EAA4F', 'zelena')], t: 0 },
    ] },
  { id: 'krava', mjesto: 'selo', ime: 'Krava', e: '🐮', scena: ['🌿', '🥛'], recenice: [
    ['Ovo je krava.'], ['Krava živi na farmi.'], ['Krava jede travu.', 'tresi'], ['Krava nam daje mlijeko.'], ['Krava kaže mu.', 'skoci']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐷', '🐮', '🐴'], t: 1 },
      { p: 'Šta krava jede?', o: ['🌿', '🍖', '🍰'], t: 0 },
      { p: 'Šta nam krava daje?', o: ['🧃', '🍯', '🥛'], t: 2 },
      { p: 'Ko kaže mu?', o: ['🐮', '🐶', '🐱'], t: 0 },
    ] },
  { id: 'pcelica', mjesto: 'livada', ime: 'Pčelica', e: '🐝', scena: ['🌸', '🍯'], recenice: [
    ['Ovo je pčelica.'], ['Pčelica leti od cvijeta do cvijeta.', 'skoci'], ['Pčelica je žuta i crna.'], ['Pčelica pravi med.', 'tresi'], ['Pčelica kaže bzz.']],
    pitanja: [
      { p: 'Ko je ovo?', o: ['🦋', '🐝', '🐞'], t: 1 },
      { p: 'Gdje pčelica leti?', o: ['🌸', '🚗', '🏠'], t: 0 },
      { p: 'Šta pčelica pravi?', o: ['🧀', '🍞', '🍯'], t: 2 },
      { p: 'Koje je boje pčelica?', o: [B('linear-gradient(90deg,#FFD93B 50%,#2B2B2B 50%)', 'žuta i crna'), B('#2F6FE0', 'plava'), B('#FF8FC8', 'roza')], t: 0 },
    ] },
  { id: 'lav', mjesto: 'savana', ime: 'Lav', e: '🦁', scena: ['🌴', '🦓'], recenice: [
    ['Ovo je lav.'], ['Lav živi tamo gdje je jako toplo.'], ['Lav ima veliku grivu oko glave.', 'tresi'], ['Lav glasno riče.', 'skoci'], ['Kažu da je lav kralj životinja.']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🐯', '🦁', '🐱'], t: 1 },
      { p: 'Gdje lav živi?', o: ['🏜️', '🧊', '🌊'], t: 0 },
      { p: 'Ko je kralj životinja?', o: ['🐭', '🦁', '🐰'], t: 1 },
      { p: 'Koje je boje lav?', o: [B('#2F6FE0', 'plava'), B('#9B5BD6', 'ljubičasta'), B('#E8A33D', 'žuta')], t: 2 },
    ] },
  { id: 'patka', mjesto: 'bara', ime: 'Patka', e: '🦆', scena: ['🌾', '🐟'], recenice: [
    ['Ovo je patka.'], ['Patka pliva u bari.', 'plivaj'], ['Patka ima žuti kljun.'], ['Mladunče patke je pače.'], ['Patka kaže kva kva.', 'skoci']],
    pitanja: [
      { p: 'Koja je ovo životinja?', o: ['🦆', '🐔', '🐦'], t: 0 },
      { p: 'Gdje patka pliva?', o: ['🏜️', '🌳', '🪷'], t: 2 },
      { p: 'Koje je boje kljun patke?', o: [B('#FFC93C', 'žuta'), B('#2F6FE0', 'plava'), B('#9B5BD6', 'ljubičasta')], t: 0 },
      { p: 'Ko kaže kva kva?', o: ['🐮', '🦆', '🐶'], t: 1 },
    ] },
  { id: 'snjegovic', mjesto: 'snijeg', ime: 'Snjegović', e: '⛄', scena: ['🥕', '🧣'], recenice: [
    ['Ovo je snjegović.'], ['Djeca su ga napravila od snijega.'], ['Snjegović ima nos od mrkve.', 'tresi'], ['Snjegović voli zimu i hladno.'], ['Kad sunce zagrije, snjegović se otopi.', 'spavaj']],
    pitanja: [
      { p: 'Ko je ovo?', o: ['🧸', '⛄', '🤖'], t: 1 },
      { p: 'Od čega je snjegović?', o: ['❄️', '🪵', '🧱'], t: 0 },
      { p: 'Od čega je nos snjegovića?', o: ['🍎', '🥕', '🍌'], t: 1 },
      { p: 'Kada pravimo snjegovića?', o: ['☀️', '🍂', '❄️'], t: 2 },
    ] },
];

/* ---------- Glasovi: [emoji, riječ, rečenica] ---------- */

const GLASOVI = [
  { g: 'S', boja: 'var(--paradajz)', rijeci: [
    ['☀️', 'sunce', 'Sunce sija na nebu.'], ['🧀', 'sir', 'Sara jede sir.'], ['🐘', 'slon', 'Slon pije sok.'],
    ['🦉', 'sova', 'Sova sjedi na grani.'], ['⌚', 'sat', 'Sat stoji na stolu.'], ['🧃', 'sok', 'Sestra voli sok.']] },
  { g: 'Š', boja: 'var(--more)', rijeci: [
    ['👒', 'šešir', 'Šešir je na glavi.'], ['🧣', 'šal', 'Moj šal je šaren.'], ['🐭', 'miš', 'Mali miš se krije.'],
    ['🏫', 'škola', 'Škola je velika.'], ['🐾', 'šapa', 'Pas daje šapu.'], ['🌲', 'šuma', 'U šumi raste bor.']] },
  { g: 'Z', boja: 'var(--trava)', rijeci: [
    ['🐰', 'zec', 'Zec jede zelenu travu.'], ['🦷', 'zub', 'Zubi su bijeli.'], ['🔔', 'zvono', 'Zvono glasno zvoni.'],
    ['⭐', 'zvijezda', 'Zvijezda sija noću.'], ['🦓', 'zebra', 'Zebra ima pruge.']] },
  { g: 'Ž', boja: 'var(--sljiva)', rijeci: [
    ['🐸', 'žaba', 'Žaba je zelena.'], ['🦒', 'žirafa', 'Žirafa ima dug vrat.'], ['🦔', 'jež', 'Jež ima bodlje.'],
    ['🌹', 'ruža', 'Ruža lijepo miriše.'], ['🐥', 'žuto pile', 'Pile je žuto.']] },
  { g: 'C', boja: 'var(--narandza)', rijeci: [
    ['🌸', 'cvijet', 'Cvijet je lijep.'], ['👞', 'cipela', 'Cipela je nova.'], ['🐦', 'ptica', 'Ptica leti visoko.'],
    ['🦊', 'lisica', 'Lisica ima dug rep.'], ['🎪', 'cirkus', 'U cirkusu je klovn.']] },
  { g: 'Č', boja: 'var(--tirkiz)', rijeci: [
    ['🍵', 'čaj', 'Čaj je topao.'], ['🧦', 'čarape', 'Čarape su na nogama.'], ['🍫', 'čokolada', 'Čokolada je slatka.'],
    ['🔨', 'čekić', 'Tata ima čekić.'], ['⛵', 'čamac', 'Čamac plovi po moru.'], ['🐝', 'pčela', 'Pčela pravi med.']] },
  { g: 'R', boja: 'var(--roza)', rijeci: [
    ['🐟', 'riba', 'Riba pliva u rijeci.'], ['✋', 'ruka', 'Ruka ima pet prstiju.'], ['🚀', 'raketa', 'Raketa leti gore.'],
    ['🦀', 'rak', 'Rak hoda unazad.'], ['🍐', 'kruška', 'Kruška je zrela.'], ['🌹', 'ruža', 'Ruža raste u vrtu.']] },
  { g: 'L', boja: 'var(--suncokret-tamni)', rijeci: [
    ['🦁', 'lav', 'Lav je jako jak.'], ['⚽', 'lopta', 'Lopta je okrugla.'], ['🍋', 'limun', 'Limun je kiseo.'],
    ['🌷', 'lala', 'Lala je lijepa.'], ['🍃', 'list', 'List je zelen.'], ['🦊', 'lisica', 'Lisica lovi miša.']] },
  { g: 'K', boja: 'var(--paradajz)', rijeci: [
    ['🏠', 'kuća', 'Kuća ima krov.'], ['🧢', 'kapa', 'Kapa je na glavi.'], ['🐄', 'krava', 'Krava daje mlijeko.'],
    ['🔑', 'ključ', 'Ključ otvara vrata.'], ['🍰', 'kolač', 'Kolač je sladak.'], ['🐔', 'kokoška', 'Kokoška nese jaja.']] },
  { g: 'Lj', boja: 'var(--more)', rijeci: [
    ['🏖️', 'ljeto', 'Ljeti se kupamo u moru.'], ['🪜', 'ljestve', 'Tata se penje uz ljestve.'], ['🧑‍⚕️', 'ljekar', 'Ljekar nas pregleda.'],
    ['🤴', 'kralj', 'Kralj ima krunu.'], ['👸', 'kraljica', 'Kraljica je lijepa.'], ['🌶️', 'ljuta paprika', 'Paprika je jako ljuta.']] },
  { g: 'Nj', boja: 'var(--trava)', rijeci: [
    ['🐴', 'konj', 'Konj brzo trči.'], ['📖', 'knjiga', 'Mama čita knjigu.'], ['🍒', 'trešnja', 'Trešnja je crvena.'],
    ['🐷', 'svinja', 'Svinja se valja u blatu.'], ['🍈', 'dinja', 'Dinja je slatka.'], ['🍽️', 'tanjir', 'Tanjir je na stolu.']] },
  { g: 'Dž', boja: 'var(--sljiva)', rijeci: [
    ['🕌', 'džamija', 'Džamija ima munaru.'], ['🍊', 'narandža', 'Narandža je sočna.'], ['🍆', 'patlidžan', 'Patlidžan je ljubičast.'],
    ['🚙', 'džip', 'Džip vozi po blatu.'], ['☕', 'fildžan', 'Nana pije kafu iz fildžana.'], ['🧞', 'džin', 'Džin izlazi iz lampe.']] },
];
/* ---------- Slogovi ---------- */

const SLOGOVI = [
  ['🦁', 'lav'], ['🧃', 'sok'], ['🐭', 'miš'], ['🐘', 'slon'],
  ['☀️', 'sun-ce'], ['⚽', 'lop-ta'], ['🍋', 'li-mun'], ['🐟', 'ri-ba'], ['🦓', 'ze-bra'], ['🏠', 'ku-ća'],
  ['🍌', 'ba-na-na'], ['🍎', 'ja-bu-ka'], ['🐢', 'kor-nja-ča'], ['✈️', 'a-vi-on'], ['🐊', 'kro-ko-dil'], ['☂️', 'ki-šo-bran'],
  ['🍫', 'čo-ko-la-da'], ['🍉', 'lu-be-ni-ca'], ['🚁', 'he-li-kop-ter'],
];

/* ---------- Mozgalice ---------- */

const PAROVI_SPOJI = {
  // [lijevo, desno, ime lijevo, ime desno, rečenica kad se spoje]
  hrana: { ime: 'Ko šta jede?', pitaj: 'Spoji životinju sa hranom koju voli.', pitajLijevo: ime => `Šta jede ${ime}?`, parovi: [
    ['🐰', '🥕', 'zeko', 'mrkva', 'Zeko jede mrkvu.'], ['🐶', '🦴', 'pas', 'koska', 'Pas glođe kosku.'], ['🐝', '🌸', 'pčela', 'cvijet', 'Pčela pije sok iz cvijeta.'],
    ['🐒', '🍌', 'majmun', 'banana', 'Majmun jede bananu.'], ['🐭', '🧀', 'miš', 'sir', 'Miš jede sir.'], ['🐱', '🐟', 'mačka', 'riba', 'Mačka jede ribu.'],
    ['🐼', '🎋', 'panda', 'bambus', 'Panda jede bambus.'], ['🐿️', '🌰', 'vjeverica', 'lješnjak', 'Vjeverica jede lješnjak.'],
    ['🐄', '🌿', 'krava', 'trava', 'Krava jede travu.'], ['🐔', '🌽', 'kokoška', 'kukuruz', 'Kokoška jede kukuruz.']] },
  zajedno: { ime: 'Šta ide zajedno?', pitaj: 'Spoji ono što ide zajedno.', pitajLijevo: ime => `Šta ide uz ${ime.endsWith('a') ? ime.slice(0, -1) + 'u' : ime}?`, parovi: [
    ['🪥', '🦷', 'četkica', 'zubi', 'Četkicom peremo zube.'], ['🧦', '👟', 'čarape', 'patike', 'Prvo obujemo čarape, pa patike.'],
    ['☂️', '🌧️', 'kišobran', 'kiša', 'Kišobran nosimo kad pada kiša.'], ['🔑', '🚪', 'ključ', 'vrata', 'Ključem otvaramo vrata.'],
    ['✏️', '📒', 'olovka', 'sveska', 'Olovkom crtamo u svesku.'], ['🥣', '🥄', 'zdjela', 'kašika', 'Kašikom jedemo iz zdjele.'],
    ['🧤', '❄️', 'rukavice', 'snijeg', 'Rukavice nosimo kad pada snijeg.'], ['🪣', '🏖️', 'kantica', 'plaža', 'Kanticu nosimo na plažu.']] },
};

// Linije za praćenje prstom (SVG 300x300): [putanja, početak, kraj, poruka]
const LINIJE = [
  ['M40 150 H260', '🐝', '🌸', 'Odvedi pčelicu do cvijeta.'],
  ['M150 40 V260', '💧', '🌱', 'Spusti kapljicu do biljke.'],
  ['M40 230 Q150 10 260 230', '⚽', '🥅', 'Šutni loptu u gol.'],
  ['M30 150 C70 60 110 60 150 150 S230 240 270 150', '🐠', '🐚', 'Odvedi ribicu do školjke.'],
  ['M30 210 L80 100 L130 210 L180 100 L230 210 L270 110', '🐸', '🪷', 'Žabica skače do lista.'],
  ['M40 240 H130 Q160 240 160 210 V110 Q160 80 190 80 H265', '🚗', '🏠', 'Odvezi auto do kuće.'],
  ['M150 50 A100 100 0 1 1 95 66', '🐌', '🍃', 'Puž ide u krug.'],
];

// Nahrani životinju: [životinja, ime, hrana, hrana u rečenici "jede ..."]
const HRANJENJE = [
  ['🐰', 'zeko', '🥕', 'mrkvu'], ['🐶', 'kuca', '🦴', 'kost'], ['🐒', 'majmun', '🍌', 'bananu'],
  ['🐭', 'miš', '🧀', 'sir'], ['🐱', 'maca', '🐟', 'ribu'], ['🐼', 'panda', '🎋', 'bambus'],
  ['🐿️', 'vjeverica', '🌰', 'orah'], ['🐔', 'koka', '🌽', 'kukuruz'], ['🐻', 'medo', '🍯', 'med'],
  ['🐄', 'krava', '🌿', 'travu'], ['🐦', 'ptica', '🪱', 'crva'], ['🐴', 'konj', '🍎', 'jabuku'],
];
