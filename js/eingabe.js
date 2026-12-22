import { GROSS } from './gross.js';

// Macht aus "1 TL Amaranth" ein Lebensmittel mit Menge und Einheit.

const EINHEITEN = {
  el: 'EL', essloeffel: 'EL', tl: 'TL', teeloeffel: 'TL', handvoll: 'Handvoll', handvol: 'Handvoll',
  tasse: 'Tasse', tassen: 'Tasse', glas: 'Glas', glaeser: 'Glas', becher: 'Becher', dose: 'Dose', dosen: 'Dose', packung: 'Packung', packungen: 'Packung', pck: 'Packung',
  scheibe: 'Scheibe', scheiben: 'Scheibe', stueck: 'Stk', stk: 'Stk', tablette: 'Stk', tabletten: 'Stk', kapsel: 'Stk', kapseln: 'Stk',
  portion: 'Portion', portionen: 'Portion', teller: 'Portion', prise: 'Prise', prisen: 'Prise',
  g: 'g', gr: 'g', gramm: 'g', kg: 'kg', ml: 'ml', milliliter: 'ml', l: 'l', liter: 'l',
};
// Gewichte in g, falls das Lebensmittel selbst keins für die Einheit nennt
const ERSATZ = { g: 1, ml: 1, EL: 12, TL: 4, Handvoll: 30, Tasse: 150, Glas: 200, Becher: 150, Dose: 240, Scheibe: 30, Prise: 0.4, Portion: 150, Packung: 200, Stk: 100 };

const BRUECHE = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const ZAHLWOERTER = {
  ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10,
  halb: 0.5, halbe: 0.5, halber: 0.5, halben: 0.5, halbes: 0.5, viertel: 0.25, dreiviertel: 0.75, anderthalb: 1.5, eineinhalb: 1.5,
};
const FUELLWOERTER = new Set(('von mit und der die das den dem ca circa etwa ungefaehr noch je jeweils etwas frisch frische frischer frisches frischen '
  + 'gefroren gefrorene gefrorener gefrorenes gefrorenen tk geschnitten geschnittene geschnittenes klein kleine kleiner kleines gross grosse grosser grosses gehaeuft gehaeufte gehaeufter').split(' '));

export const normal = (text) => text.toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const stamm = (wort) => (wort.length > 4 ? wort.replace(/(en|er|es|e|n|s)$/, '') : wort);
const kern = (text) => normal(text).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w && !FUELLWOERTER.has(w)).map(stamm);

function abstand(a, b) {
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const zeile = [i];
    for (let j = 1; j <= b.length; j++) {
      zeile[j] = Math.min(vorher[j] + 1, zeile[j - 1] + 1, vorher[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vorher = zeile;
  }
  return vorher[b.length];
}

function punkte(gesucht, name) {
  const a = gesucht.join(' '), b = name.join(' ');
  if (!a || !b) return 0;
  if (a === b) return 100;
  if (gesucht.every((w) => name.includes(w))) return 80 - (name.length - gesucht.length);
  if (a.length >= 2 && b.startsWith(a)) return 70 - Math.min(20, b.length - a.length);
  if (name.every((w) => gesucht.includes(w))) return 48 + name.length;
  const erlaubt = a.length >= 7 ? 2 : a.length >= 4 ? 1 : 0;
  const d = Math.abs(a.length - b.length) > erlaubt ? 99 : abstand(a, b);
  return d <= erlaubt ? 45 - d : 0;
}

const zwischenspeicher = new WeakMap();
function namenVon(lebensmittel) {
  if (!zwischenspeicher.has(lebensmittel)) {
    zwischenspeicher.set(lebensmittel, [lebensmittel.name, ...(lebensmittel.namen || [])].map(kern));
  }
  return zwischenspeicher.get(lebensmittel);
}

/* Große Liste: Namen wie "Karotte/Möhre, gedünstet". Umlaute zählen wie der Grundvokal, damit "Nüsse" zu "Nuss" passt. */
const glatt = (wort) => wort.replace(/([aou])e/g, '$1');
const ZUSTAND = new Set(kern('roh gekocht gedünstet gebraten gebacken gegrillt gedämpft pochiert getrocknet ohne Fett Pfanne Ofen Konserve abgetropft geröstet').map(glatt));
const VORZUG = { roh: 'FGHQT', gekocht: 'CEKUV' };
let grosse;
function grosseListe() {
  return grosse ??= Object.entries(GROSS).map(([id, l]) => {
    const worte = kern(l.name).map(glatt);
    return { id, worte, erstes: kern(l.name.split(/[\s,(]/)[0]).map(glatt), rest: worte.filter((w) => !ZUSTAND.has(w)).length, gruppe: id[4] };
  });
}
function punkteGross(gesucht, l) {
  let summe = 0;
  for (const w of gesucht) {
    if (l.worte.includes(w)) { summe += 64; continue; }
    // Noch nicht fertig getippt oder andere Endung. Kommt viel dazu, ist es meist etwas anderes: Linsen, Linsensuppe.
    const lang = w.length >= 4 && l.worte.find((x) => x.startsWith(w));
    if (!lang) return 0;
    summe += lang.length - w.length <= 3 ? 52 : 20;
  }
  const extra = Math.max(0, l.rest - gesucht.length);
  let p = summe / gesucht.length - Math.min(12, extra * 2) + (gesucht.some((w) => l.erstes.includes(w)) ? 3 : 0);
  const zustand = l.worte.filter((w) => ZUSTAND.has(w) && !gesucht.includes(w));
  p -= zustand.length * 0.5;
  if (zustand.length === 1 && VORZUG[zustand[0]]?.includes(l.gruppe)) p += 1;
  return p;
}
function sucheGross(gesucht) {
  const worte = gesucht.map(glatt);
  if (!worte.length || worte.join('').length < 3) return [];
  const bewertet = grosseListe().map((l) => ({ id: l.id, punkte: punkteGross(worte, l) })).filter((t) => t.punkte >= 1);
  if (bewertet.length || worte.join('').length < 5) return bewertet;
  // Tippfehler
  return grosseListe().map((l) => {
    const d = worte.reduce((a, w) => a + Math.min(...l.worte.map((x) => (Math.abs(x.length - w.length) > 1 || w.length < 5 ? (x === w ? 0 : 9) : abstand(w, x)))), 0);
    return { id: l.id, punkte: d <= worte.length ? 43 - d - Math.min(12, Math.max(0, l.rest - worte.length) * 2) : 0 };
  }).filter((t) => t.punkte >= 1);
}

/** Passende Lebensmittel, bestes zuerst. */
export function suche(text, lebensmittel, anzahl = 4) {
  const gesucht = kern(text);
  return Object.entries(lebensmittel)
    .filter(([, l]) => !l.versteckt)
    .map(([id, l]) => ({ id, punkte: Math.max(...namenVon(l).map((n) => punkte(gesucht, n))) + (id.startsWith('eigen-') ? 0.5 : 0) }))
    .filter((t) => t.punkte >= 1)
    .concat(sucheGross(gesucht))
    .sort((x, y) => y.punkte - x.punkte)
    .slice(0, anzahl);
}

function zahl(text) {
  const bruch = text.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)/);
  if (bruch && Number(bruch[3])) return [Number(bruch[1] || 0) + bruch[2] / bruch[3], text.slice(bruch[0].length)];
  const zeichen = text.match(/^(\d+)?\s*([½¼¾⅓⅔])/);
  if (zeichen) return [Number(zeichen[1] || 0) + BRUECHE[zeichen[2]], text.slice(zeichen[0].length)];
  const ziffern = text.match(/^\d+(?:[.,]\d+)?/);
  if (ziffern) return [Number(ziffern[0].replace(',', '.')), text.slice(ziffern[0].length)];
  return null;
}

function menge(text) {
  let rest = text.trim().replace(/^(ca\.?|circa|etwa|ungefähr|je|jeweils)\s+/i, '');
  const erste = zahl(rest);
  if (erste) {
    let [wert, danach] = erste;
    const bis = danach.match(/^\s*(?:-|–|bis)\s*/);
    const zweite = bis && zahl(danach.slice(bis[0].length));
    if (zweite) { wert = (wert + zweite[0]) / 2; danach = zweite[1]; }
    return [wert, danach.trim()];
  }
  let wert = null;
  for (;;) {
    const wort = rest.match(/^\S+/)?.[0];
    const w = wort && ZAHLWOERTER[normal(wort)];
    if (!w || rest.length === wort.length) break;
    wert = (wert ?? 1) * w;
    rest = rest.slice(wort.length).trim();
  }
  return [wert, rest];
}

/** Zerlegt einen Eintrag. `treffer` ist leer, wenn die App das Lebensmittel nicht kennt. */
export function lies(text, lebensmittel) {
  let [wert, rest] = menge(text);
  let einheit = null;
  rest = rest.replace(/^hand voll/i, 'Handvoll');
  const wort = rest.match(/^([^\s.\d]+)\.?(?=\s|$)/);
  if (wort && EINHEITEN[normal(wort[1])] && rest.length > wort[0].length) {
    einheit = EINHEITEN[normal(wort[1])];
    rest = rest.slice(wort[0].length).trim();
  }
  if (einheit === 'kg' || einheit === 'l') { wert = (wert ?? 1) * 1000; einheit = einheit === 'kg' ? 'g' : 'ml'; }
  const treffer = suche(rest, lebensmittel);
  return { text: rest, wert, einheit, treffer, ...ergaenze(wert, einheit, lebensmittel[treffer[0]?.id] ?? GROSS[treffer[0]?.id]) };
}

/** Füllt fehlende Menge oder Einheit mit der Vorgabe des Lebensmittels. */
export function ergaenze(wert, einheit, l) {
  if (!l) return { m: wert ?? 1, u: einheit || 'Stk' };
  const [vorgabeMenge, vorgabeEinheit] = l.vorgabe;
  if (einheit) return { m: wert ?? 1, u: einheit };
  if (wert === null) return { m: vorgabeMenge, u: vorgabeEinheit };
  // "2 Karotten" meint Stück; "2 Haferdrink" meint Gläser
  if (l.gewichte.Stk) return { m: wert, u: 'Stk' };
  return { m: wert, u: vorgabeEinheit === 'ml' ? 'Glas' : vorgabeEinheit === 'g' ? 'Portion' : vorgabeEinheit };
}

/** Ab so vielen Punkten darf ein Treffer ohne Nachfrage gelten. */
export const SICHER = 30;
// In einer Liste schaut niemand jede Zeile an: Was nur entfernt passt, gilt dort als unbekannt.
const sicher = (e) => ({ ...e, treffer: e.treffer[0]?.punkte >= SICHER ? e.treffer : [] });

/** Eine ganze Liste, durch Zeilen, Kommas oder "und" getrennt. */
export function liesListe(text, lebensmittel) {
  const teile = text.replace(/(\d),(\d)/g, '$1.$2').split(/[\n;,()+•]|\s+und\s+/i)
    .map((t) => t.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
  let vorher = null;
  return teile.map((teil) => {
    const e = sicher(lies(teil, lebensmittel));
    // "2 EL jeweils Amaranth und Quinoa": die Menge gilt für beide
    if (vorher && e.wert === null && e.einheit === null) {
      const art = /gepufft\S*/i.exec(vorher.teil)?.[0];
      const neu = sicher(lies(`${vorher.wert} ${vorher.einheit || ''} ${art || ''} ${teil}`, lebensmittel));
      if (neu.treffer.length) return { ...neu, eingabe: teil };
    }
    vorher = /\bje(weils)?\b/i.test(teil) ? { ...e, teil } : null;
    return { ...e, eingabe: teil };
  });
}

export function gramm(eintrag, l) {
  return eintrag.m * (eintrag.u === 'g' || eintrag.u === 'ml' ? 1 : l.gewichte[eintrag.u] ?? ERSATZ[eintrag.u] ?? 100);
}

const MEHRZAHL = { Tasse: 'Tassen', Scheibe: 'Scheiben', Portion: 'Portionen', Glas: 'Gläser', Dose: 'Dosen', Prise: 'Prisen', Packung: 'Packungen' };
const ALS_BRUCH = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
export function mengeText({ m, u }) {
  const ganz = Math.floor(m);
  const bruch = ALS_BRUCH[m - ganz];
  const zahlText = bruch ? `${ganz || ''}${bruch}` : m.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  if (u === 'Stk') return `${zahlText} ×`;
  return `${zahlText} ${m > 1 ? MEHRZAHL[u] || u : u}`;
}
