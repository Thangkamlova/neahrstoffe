import { NAEHRSTOFFE } from './naehrstoffe.js';

// Einträge und Angaben bleiben im Speicher dieses Geräts.

const ORT = 'naehrstoffe-v1';
let speicherbar = true;

export const leer = () => ({ v: 1, profil: { alter: '19', geschlecht: '', gewicht: 0, art: 'v', ziele: {} }, vorlage: '', eigene: {}, tage: {}, ohne: {} });

export function pruefe(daten) {
  const objekt = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (!objekt(daten) || daten.v !== 1 || !objekt(daten.tage)) throw new Error('Keine Sicherung dieser App');
  const neu = leer();
  if (objekt(daten.profil)) {
    neu.profil.alter = String(daten.profil.alter || '19');
    if (['w', 'm'].includes(daten.profil.geschlecht)) neu.profil.geschlecht = daten.profil.geschlecht;
    if (Number(daten.profil.gewicht) > 0) neu.profil.gewicht = Number(daten.profil.gewicht);
    if (['v', 'e', 'a'].includes(daten.profil.art)) neu.profil.art = daten.profil.art;
    if (objekt(daten.profil.ziele)) for (const [k, x] of Object.entries(daten.profil.ziele)) if (Number(x) > 0) neu.profil.ziele[k] = Number(x);
  }
  neu.vorlage = typeof daten.vorlage === 'string' ? daten.vorlage : '';
  for (const [id, l] of Object.entries(daten.eigene || {})) {
    if (!/^eigen-[\w-]+$/.test(id) || !objekt(l) || !objekt(l.gewichte)
      || !Array.isArray(l.vorgabe) || !Array.isArray(l.werte) || l.werte.length < 8) continue;
    // Bis Dezember 2026 gab es nur acht Nährstoffe, leere Felder standen dort als 0.
    const alt = l.werte.length === 8;
    const werte = NAEHRSTOFFE.map((_, i) => (Number.isFinite(l.werte[i]) && !(alt && l.werte[i] === 0) ? l.werte[i] : l.praeparat ? 0 : null));
    neu.eigene[id] = {
      name: String(l.name), art: 'v', namen: [], versteckt: !!l.versteckt, praeparat: !!l.praeparat, werte,
      vorgabe: [Number(l.vorgabe[0]) || 1, String(l.vorgabe[1])],
      ...(/^\d{8,14}$/.test(l.code) ? {
        code: String(l.code), wie: String(l.wie || ''),
        geschaetzt: NAEHRSTOFFE.map((n) => n.id).filter((n) => Array.isArray(l.geschaetzt) && l.geschaetzt.includes(n)),
      } : {}),
      gewichte: Object.fromEntries(Object.entries(l.gewichte).map(([k, x]) => [k, Number(x) || 0])),
    };
  }
  for (const [tag, liste] of Object.entries(daten.tage)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(tag) || !Array.isArray(liste)) continue;
    const gut = liste.filter((e) => objekt(e) && typeof e.f === 'string' && Number(e.m) > 0)
      .map((e) => ({ f: e.f, m: Number(e.m), u: String(e.u), ...(e.v ? { v: 1 } : {}) }));
    if (gut.length) neu.tage[tag] = gut;
  }
  for (const tag of Object.keys(daten.ohne || {})) if (/^\d{4}-\d\d-\d\d$/.test(tag)) neu.ohne[tag] = 1;
  return neu;
}

export function lade() {
  let roh = null;
  try { roh = localStorage.getItem(ORT); } catch { speicherbar = false; }
  if (!roh) return leer();
  try {
    return pruefe(JSON.parse(roh));
  } catch {
    // Unlesbares nicht überschreiben, sondern beiseitelegen
    try { localStorage.setItem(`${ORT}-defekt-${Date.now()}`, roh); } catch { /* voll */ }
    return leer();
  }
}

export function sichere(daten) {
  try {
    localStorage.setItem(ORT, JSON.stringify(daten));
    speicherbar = true;
  } catch { speicherbar = false; }
  return speicherbar;
}

export const istSpeicherbar = () => speicherbar;
