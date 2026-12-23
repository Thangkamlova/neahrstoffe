import { LEBENSMITTEL } from './lebensmittel.js';
import { GROSS } from './gross.js';
import { NAEHRSTOFFE, ALTERSGRUPPEN, IDEEN, ziele } from './naehrstoffe.js';
import { SICHER, lies, liesListe, ergaenze, gramm, mengeText } from './eingabe.js';
import { hole, finde, titel, aehnlich, baue, istStrichcode, nurZiffern } from './produkt.js';
import { starte, liesFoto } from './kamera.js';
import { lade, sichere, pruefe, istSpeicherbar } from './speicher.js';

const $ = (id) => document.getElementById(id);
const esc = (x) => String(x).replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);
const zahl = (x, stellen = 1) => x.toLocaleString('de-DE', { maximumFractionDigits: stellen });

/* ---------- Datum ---------- */
const alsTag = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const alsDatum = (tag) => { const [j, m, t] = tag.split('-').map(Number); return new Date(j, m - 1, t, 12); };
const plus = (tag, n) => { const d = alsDatum(tag); d.setDate(d.getDate() + n); return alsTag(d); };
const heute = () => alsTag(new Date());
const montag = (tag) => plus(tag, -((alsDatum(tag).getDay() + 6) % 7));
const datumText = (tag, art) => alsDatum(tag).toLocaleDateString('de-DE', art);

/* ---------- Zustand ---------- */
let daten = lade();
if (globalThis.BEISPIELDATEN && !Object.keys(daten.tage).length && !daten.vorlage) daten = pruefe(globalThis.BEISPIELDATEN(alsTag, plus));
let seite = 'tag';
let tag = heute();
let bekannterTag = heute();
let gewaehlt = null; // in der Vorschau angetippte Alternative

const alle = () => ({ ...LEBENSMITTEL, ...daten.eigene });
const essen = (id) => daten.eigene[id] || LEBENSMITTEL[id] || GROSS[id];
const feldzahl = (x, stellen) => zahl(x, stellen).replace(/\./g, '');
const HAUPT = NAEHRSTOFFE.map((n, i) => i).filter((i) => NAEHRSTOFFE[i].haupt);
const WEITERE = NAEHRSTOFFE.map((n, i) => i).filter((i) => !NAEHRSTOFFE[i].haupt);
const eintraege = (t) => (daten.tage[t] || []).filter((e) => essen(e.f));
const hatWas = (t) => eintraege(t).length > 0;

function speichere() {
  if (!sichere(daten)) melde('Dieses Gerät speichert gerade nichts. Bitte unter Einstellungen sichern.');
}
function setze(t, liste) {
  if (liste.length) { daten.tage[t] = liste; delete daten.ohne[t]; } else delete daten.tage[t];
  speichere();
}
function summe(liste) {
  const s = NAEHRSTOFFE.map(() => 0);
  for (const e of liste) {
    const l = essen(e.f), g = gramm(e, l) / 100;
    l.werte.forEach((w, i) => { s[i] += (w ?? 0) * g; });
  }
  return s;
}
/** Lebensmittel ohne Wert für diesen Nährstoff, wenn sie zusammen ins Gewicht fallen. Getränke zählen beim Vergleich nicht, sonst verdeckt ein Glas Wasser jede Lücke. */
function luecke(liste, i) {
  const g = (e) => gramm(e, essen(e.f));
  const ohne = liste.filter((e) => essen(e.f).werte[i] === null);
  const fest = liste.filter((e) => essen(e.f).vorgabe[1] !== 'ml' || ohne.includes(e));
  const summeG = (l) => l.reduce((a, e) => a + g(e), 0);
  return ohne.length && summeG(ohne) >= summeG(fest) * 0.1 ? [...new Set(ohne.map((e) => essen(e.f).name))] : [];
}

/* ---------- Meldung mit Rückgängig ---------- */
let uhr;
function melde(text, zurueck) {
  clearTimeout(uhr);
  const m = $('meldung');
  m.innerHTML = `<span>${esc(text)}</span>${zurueck ? '<button>Rückgängig</button>' : ''}`;
  if (zurueck) m.querySelector('button').onclick = () => { m.innerHTML = ''; zurueck(); };
  uhr = setTimeout(() => { m.innerHTML = ''; }, 8000);
}
const zutatenZu = () => { for (const n of [...offen]) if (n.startsWith('z-')) offen.delete(n); };
function aendere(t, liste, text) {
  const vorher = daten.tage[t] || [];
  const ohne = daten.ohne[t];
  zuletzt = null;
  // Nach dem Löschen rutschen die Zutaten nach, sonst wäre plötzlich eine andere aufgeklappt.
  if (liste.length < vorher.length) zutatenZu();
  setze(t, liste);
  zeige();
  melde(text, () => { zuletzt = null; zutatenZu(); setze(t, vorher); if (ohne) { daten.ohne[t] = 1; speichere(); } zeige(); });
}
/** Der letzte Eintrag, damit die Balken zeigen, was er gebracht hat. Gilt bis zur nächsten Änderung oder bis zum Neustart. */
let zuletzt = null;
const prozent = (s, z, i) => Math.round((s[i] / z[i]) * 100);
function trageEin(neu, was) {
  $('text').blur(); // sonst verdeckt die Tastatur die Balken und die Meldung
  const vorher = summe(eintraege(tag)), z = ziele(daten.profil);
  const nachher = summe([...eintraege(tag), ...neu]);
  const plusse = HAUPT.map((i) => ({ i, p: prozent(nachher, z, i) - prozent(vorher, z, i) })).filter((x) => x.p >= 1).sort((a, b) => b.p - a.p);
  const text = plusse.length ? plusse.slice(0, 3).map(({ i, p }) => `${NAEHRSTOFFE[i].name}\u00a0+${zahl(p)}\u00a0%`).join(', ') : 'Die Balken ändern sich dadurch kaum.';
  aendere(tag, [...(daten.tage[tag] || []), ...neu], `${was}: ${text}`);
  zuletzt = { tag, was, vorher };
  zeige();
}

/* ---------- Kopf ---------- */
function zeigeKopf() {
  const wo = $('titel');
  const jetzt = heute();
  $('zurueck').hidden = $('vor').hidden = seite === 'mehr';
  for (const id of ['frage', 'eingabe', 'vorschau', 'scannen', 'morgens', 'knoepfe']) $(id).hidden = seite !== 'tag';
  if (seite === 'mehr') { wo.textContent = 'Einstellungen'; return; }
  if (seite === 'woche') {
    const mo = montag(tag);
    const diese = mo === montag(jetzt);
    wo.innerHTML = `${diese ? 'Diese Woche' : mo === plus(montag(jetzt), -7) ? 'Letzte Woche' : 'Woche'}<small>${datumText(mo, { day: 'numeric', month: 'long' })} bis ${datumText(plus(mo, 6), { day: 'numeric', month: 'long' })}</small>`;
    $('vor').disabled = diese;
    return;
  }
  const name = tag === jetzt ? 'Heute' : tag === plus(jetzt, -1) ? 'Gestern' : datumText(tag, { weekday: 'long' });
  wo.innerHTML = `${name}<small>${datumText(tag, name === 'Heute' || name === 'Gestern' ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' })}</small>`;
  $('vor').disabled = tag >= jetzt;

  const schon = eintraege(tag).some((e) => e.v);
  $('fruehstueck-weg').hidden = !schon;
  $('fruehstueck').className = schon ? 'fertig' : '';
  $('fruehstueck').textContent = !daten.vorlage.trim() ? 'Mein Frühstück einrichten' : schon ? 'Frühstück eingetragen ✓' : 'Mein Frühstück eintragen';

  $('knoepfe').innerHTML = oft().map((e, i) => `<button type="button" data-oft="${i}">${esc(`${mengeText(e)} ${essen(e.f).name.split(',')[0]}`)}</button>`).join('');
}

/** Die häufigsten Einträge der letzten Wochen, ohne Frühstück und ohne das, was heute schon da ist. */
function oft() {
  const zaehler = new Map();
  for (const t of Object.keys(daten.tage).sort().slice(-30)) {
    for (const e of eintraege(t)) if (!e.v) zaehler.set(e.f, { ...e, n: (zaehler.get(e.f)?.n || 0) + 1 });
  }
  const da = new Set(eintraege(tag).map((e) => e.f));
  const liste = [...zaehler.values()].sort((a, b) => b.n - a.n);
  for (const f of ['vollkornbrot', 'linsen', 'tofu', 'kartoffeln', 'brokkoli', 'apfel', 'hummus', 'nudeln']) {
    if (!zaehler.has(f)) liste.push({ f, ...ergaenze(null, null, LEBENSMITTEL[f]) });
  }
  return liste.filter((e) => !da.has(e.f)).slice(0, 8);
}

/* ---------- Eingabe ---------- */
const mehrteilig = (text) => liesListe(text, alle()).length > 1;

function zeigeVorschau() {
  const text = $('text').value.trim();
  const v = $('vorschau');
  if (!text) { v.innerHTML = ''; return; }
  if (mehrteilig(text)) {
    const e = liesListe(text, alle());
    v.innerHTML = e.map((x) => (x.treffer.length ? `<b>${esc(mengeText(x))} ${esc(essen(x.treffer[0].id).name)}</b>` : `${esc(x.eingabe)} (kenne ich nicht)`)).join('<br>');
    return;
  }
  const e = lies(text, alle());
  if (!e.treffer.length) {
    v.innerHTML = e.text.length > 2 ? `„${esc(e.text)}“ kenne ich noch nicht.<div class="auswahl"><button type="button" data-neu>Selbst anlegen</button></div>` : '';
    return;
  }
  const id = auswahl(e);
  const knopf = (t) => `<button type="button" data-statt="${esc(t.id)}">${esc(essen(t.id).name)}</button>`;
  const neu = '<button type="button" data-neu>Selbst anlegen</button>';
  if (!id) {
    v.innerHTML = `„${esc(e.text)}“ kenne ich nicht genau. Passt etwas davon?<div class="auswahl">${e.treffer.slice(0, 3).map(knopf).join('')}${neu}</div>`;
    return;
  }
  const eintrag = { f: id, ...ergaenze(e.wert, e.einheit, essen(id)) };
  const andere = e.treffer.filter((t) => t.id !== id).slice(0, 3);
  v.innerHTML = `<b>${esc(mengeText(eintrag))} ${esc(essen(id).name)}</b>, etwa ${zahl(gramm(eintrag, essen(id)))} ${eintrag.u === 'ml' ? 'ml' : 'g'}<div class="auswahl">${andere.map(knopf).join('')}${neu}</div>`;
}
/** Was nur entfernt passt, wird nicht einfach eingetragen, sondern erst angeboten. */
const auswahl = (e) => (e.treffer.some((t) => t.id === gewaehlt) ? gewaehlt : e.treffer[0]?.punkte >= SICHER ? e.treffer[0].id : null);

$('text').addEventListener('input', () => { gewaehlt = null; zeigeVorschau(); });
$('vorschau').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  if ('neu' in b.dataset) { eigenesBlatt(lies($('text').value, alle()).text); return; }
  gewaehlt = b.dataset.statt;
  zeigeVorschau();
});
$('eingabe').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const text = $('text').value.trim();
  if (!text) { $('text').focus(); return; }
  const leeren = (rest = '') => { $('text').value = rest; gewaehlt = null; zeigeVorschau(); };
  if (mehrteilig(text)) {
    const e = liesListe(text, alle());
    const gut = e.filter((x) => x.treffer.length && x.m > 0);
    leeren(e.filter((x) => !x.treffer.length).map((x) => x.eingabe).join(', '));
    if (gut.length) trageEin(gut.map((x) => ({ f: x.treffer[0].id, m: x.m, u: x.u })), gut.length === 1 ? essen(gut[0].treffer[0].id).name : `${gut.length} Sachen`);
    return;
  }
  const e = lies(text, alle());
  const id = auswahl(e);
  if (!id) {
    if (e.treffer.length) melde('Wähl bitte eins aus oder leg es selbst an.'); else eigenesBlatt(e.text);
    return;
  }
  const neu = { f: id, ...ergaenze(e.wert, e.einheit, essen(id)) };
  if (!(neu.m > 0)) { melde('Die Menge muss größer als 0 sein.'); return; }
  leeren();
  trageEin([neu], essen(id).name);
});
$('knoepfe').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  const { f, m, u } = oft()[b.dataset.oft];
  trageEin([{ f, m, u }], essen(f).name);
});
$('fruehstueck').addEventListener('click', () => {
  if (!daten.vorlage.trim()) { vorlageBlatt(); return; }
  if (eintraege(tag).some((e) => e.v)) { offen.add('zutaten'); zeigeTag(); $('zutaten')?.scrollIntoView({ block: 'center' }); return; }
  const neu = liesListe(daten.vorlage, alle()).filter((e) => e.treffer.length && e.m > 0).map((e) => ({ f: e.treffer[0].id, m: e.m, u: e.u, v: 1 }));
  if (neu.length) trageEin(neu, 'Mein Frühstück');
  else vorlageBlatt();
});

const ohneFruehstueck = () => aendere(tag, daten.tage[tag].filter((e) => !e.v), 'Frühstück entfernt');
$('fruehstueck-weg').addEventListener('click', ohneFruehstueck);

/* ---------- Tag ---------- */
let offen = new Set();
function zeigeTag() {
  const liste = eintraege(tag);
  const s = summe(liste), z = ziele(daten.profil);
  const gestern = plus(heute(), -1);
  const fragen = tag === heute() && !hatWas(gestern) && !daten.ohne[gestern];
  const erreicht = HAUPT.filter((i) => s[i] >= z[i]).length;

  $('inhalt').innerHTML = `
${fragen ? `<section class="gestern"><b>Gestern ist noch leer</b>Weißt du noch, was es gab?
  <div class="reihe"><button class="knopf haupt" data-tat="gestern">Gestern nachtragen</button><button class="knopf" data-tat="ohne">Überspringen</button></div></section>` : ''}
<h2>${liste.length ? `${erreicht} von ${HAUPT.length} Zielen erreicht` : 'Noch nichts eingetragen'}</h2>
${liste.length ? '' : '<p class="leise">Trag nach und nach alles ein, was du am Tag isst. Das Frühstück ist nur eine Abkürzung und muss nicht dabei sein.</p>'}
${zuletzt?.tag === tag ? `<p class="leise neu-dazu">Neu durch: ${esc(zuletzt.was)}</p>` : ''}
${balken(HAUPT, liste, s, z)}
<details class="mehr" data-n="weitere" ${offen.has('weitere') ? 'open' : ''}><summary>Alle Nährstoffe: ${WEITERE.length} weitere</summary>
${balken(WEITERE, liste, s, z)}</details>
<p class="leise">Tippe auf einen Balken, um zu sehen, wofür der Nährstoff da ist und woher er heute kommt. Löffel und Stücke sind Schätzwerte.</p>
${ideen(s, z, liste)}
${liste.length ? `<h2 id="gegessen">Gegessen</h2><p class="leise">Tippe auf eine Zutat, um ihre Nährstoffe zu sehen. Drück lange darauf, um sie zu ändern.</p>${gegessen(liste)}` : ''}`;
}

function balken(auswahl, liste, s, z) {
  return `<ul class="balken">${auswahl.map((i) => {
    const n = NAEHRSTOFFE[i];
    const p = Math.round((s[i] / z[i]) * 100);
    const da = s[i] >= z[i];
    const vorher = zuletzt?.tag === tag ? zuletzt.vorher : s;
    const dazu = p - prozent(vorher, z, i);
    const alt = Math.min(prozent(vorher, z, i), 100);
    const fehlt = luecke(liste, i);
    // Jedes Lebensmittel einmal, auch wenn es mehrmals am Tag vorkommt
    const woher = [...new Set(liste.map((e) => e.f))].map((f) => ({ f, x: summe(liste.filter((e) => e.f === f))[i] })).filter((q) => q.x > 0).sort((a, b) => b.x - a.x);
    const zeile = ({ f, x }) => {
      const kleinstes = 10 ** -(n.stellen + 1);
      return `<div><span>${esc(essen(f).name)}${essen(f).geschaetzt?.includes(n.id) ? ' (geschätzt)' : ''}</span><span>${x < kleinstes ? `unter ${zahl(kleinstes, 3)}` : zahl(x, n.stellen + 1)} ${n.einheit}</span></div>`;
    };
    // Höchstens sechs auf einmal, der Rest ist einen Tipp entfernt. Ein einzelner Rest passt noch dazu.
    const vorne = woher.length <= 7 ? woher : woher.slice(0, 6), rest = woher.slice(vorne.length);
    return `<li class="${n.ruhig ? 'ruhig' : da ? 'erreicht' : ''}"><details data-n="${n.id}" ${offen.has(n.id) ? 'open' : ''}><summary>
<div class="kopf"><b>${n.name}</b><span class="leise">${dazu >= 1 ? `<span class="plus">+${zahl(dazu)} %</span> ` : ''}${da && !n.ruhig ? '✓ ' : fehlt.length && !da ? 'mind. ' : ''}<strong>${da ? Math.max(p, 100) : Math.min(p, 99)} %</strong></span></div>
<div class="bahn"><i style="width:${alt}%"></i>${dazu >= 1 && alt < 100 ? `<i class="neu" style="width:${Math.min(p, 100) - alt}%"></i>` : ''}</div></summary>
<div class="quellen"><div><span>Bisher ${zahl(s[i], n.stellen)} ${n.einheit}</span><span>${n.ruhig ? 'Richtwert' : 'Ziel'} ${zahl(z[i], n.stellen)} ${n.einheit}</span></div>
${vorne.map(zeile).join('')}
${rest.length ? `<details class="mehr" data-n="${n.id}-rest" ${offen.has(`${n.id}-rest`) ? 'open' : ''}><summary>Kleinere Mengen aus ${rest.length} weiteren Lebensmitteln</summary>${rest.map(zeile).join('')}</details>` : ''}
${fehlt.length ? `<p>Kein Wert bekannt für: ${esc(fehlt.slice(0, 4).join(', '))}${fehlt.length > 4 ? ` und ${fehlt.length - 4} weitere` : ''}. Du hast also vielleicht mehr davon gegessen.</p>` : ''}
<p><b>Wofür?</b> ${n.wofuer}</p>${n.beachten ? `<p><b>Gut zu wissen:</b> ${n.beachten}</p>` : ''}</div></details></li>`;
  }).join('')}</ul>`;
}

/** Was in einer Zutat steckt, in der eingetragenen Menge und als Anteil am Tagesziel. */
function inhaltsstoffe(e, i) {
  const l = essen(e.f), z = ziele(daten.profil), s = summe([e]);
  const stoffe = NAEHRSTOFFE.map((n, k) => ({ n, x: s[k], p: (s[k] / z[k]) * 100 })).filter((q) => q.x > 0).sort((a, b) => b.p - a.p);
  const deutlich = stoffe.filter((q) => q.p >= 1).length;
  const vorne = stoffe.slice(0, Math.max(deutlich, 3)), rest = stoffe.slice(vorne.length);
  const unbekannt = NAEHRSTOFFE.filter((n, k) => l.werte[k] === null);
  const zeile = ({ n, x, p }) => {
    const kleinstes = 10 ** -(n.stellen + 1);
    return `<div><span>${n.name}${l.geschaetzt?.includes(n.id) ? ' (geschätzt)' : ''}</span><span>${x < kleinstes ? `unter ${zahl(kleinstes, 3)}` : zahl(x, n.stellen + 1)} ${n.einheit}</span><b>${p < 1 ? 'unter 1' : zahl(p, 0)} %</b></div>`;
  };
  return `<div class="stoffe">${stoffe.length ? `<p>Das steckt darin, die Prozente gelten für dein Tagesziel:</p>${vorne.map(zeile).join('')}` : '<p>Dafür sind keine Nährstoffe bekannt.</p>'}
${rest.length ? `<details class="mehr" data-n="z-${tag}-${i}-rest" ${offen.has(`z-${tag}-${i}-rest`) ? 'open' : ''}><summary>${rest.length} weitere mit unter 1 %</summary>${rest.map(zeile).join('')}</details>` : ''}
${unbekannt.length && stoffe.length ? `<p>Kein Wert bekannt für: ${unbekannt.map((n) => n.name).join(', ')}.</p>` : ''}
<div class="reihe"><button class="knopf" data-eintrag="${i}">Bearbeiten</button></div></div>`;
}

function gegessen(liste) {
  const zeilen = (auswahl) => `<ul class="liste">${(daten.tage[tag] || []).map((e, i) => (essen(e.f) && auswahl(e)
    ? `<li><details class="zutat" data-n="z-${tag}-${i}" data-zutat="${i}" ${offen.has(`z-${tag}-${i}`) ? 'open' : ''}><summary><span>${esc(essen(e.f).name)}</span><span>${esc(mengeText(e))}</span></summary>${inhaltsstoffe(e, i)}</details></li>` : '')).join('')}</ul>`;
  const fruehstueck = liste.filter((e) => e.v).length;
  return `${zeilen((e) => !e.v)}${fruehstueck ? `<details class="mehr" id="zutaten" ${offen.has('zutaten') ? 'open' : ''}><summary>Mein Frühstück, ${fruehstueck} ${fruehstueck === 1 ? 'Zutat' : 'Zutaten'}</summary>
${zeilen((e) => e.v)}<div class="reihe"><button class="knopf" data-tat="ohne-fruehstueck">Frühstück entfernen</button></div></details>` : ''}`;
}

function ideen(s, z, liste) {
  const erlaubt = { v: 'v', e: 've', a: 'vea' }[daten.profil.art];
  const luecken = HAUPT.map((i) => ({ n: NAEHRSTOFFE[i], i, p: s[i] / z[i], unklar: luecke(liste, i).length > 0 }))
    .filter((l) => l.p < 1 && l.n.id !== 'd').sort((a, b) => a.unklar - b.unklar || a.p - b.p).slice(0, 3);
  if (!luecken.length || !s.some((x) => x > 0)) return '';
  return `<h2>Das passt noch dazu</h2>${luecken.map(({ n, i }) => {
    const passt = IDEEN[n.id].filter(([id]) => erlaubt.includes(LEBENSMITTEL[id].art)).slice(0, 3).map(([f, m, u]) => {
      const e = { f, m, u };
      return `${esc(LEBENSMITTEL[f].name)} (${mengeText(e)}: +${Math.round((summe([e])[i] / z[i]) * 100)} %)`;
    });
    const dazu = n.id === 'b12' && daten.profil.art === 'v' ? ' Wer ganz pflanzlich isst, braucht B12 als Präparat.' : '';
    return `<div class="idee"><b>${n.name}</b><p>${passt.join(', ')}.${dazu}</p></div>`;
  }).join('')}`;
}

/* ---------- Woche ---------- */
function zeigeWoche() {
  const mo = montag(tag), jetzt = heute(), z = ziele(daten.profil);
  const tage = Array.from({ length: 7 }, (_, i) => plus(mo, i));
  const s = tage.map((t) => (hatWas(t) ? summe(eintraege(t)) : null));
  // Der laufende Tag ist noch nicht fertig und zählt deshalb nicht im Durchschnitt.
  const fertig = s.filter((x, i) => x && tage[i] < jetzt);
  const leereTage = tage.filter((t, i) => !s[i] && t < jetzt && !daten.ohne[t]);
  const reihen = (auswahl) => `<ul class="woche">${auswahl.map((i) => {
    const n = NAEHRSTOFFE[i];
    const schnitt = fertig.length ? fertig.reduce((a, x) => a + x[i], 0) / fertig.length / z[i] : null;
    const mind = schnitt !== null && schnitt < 1 && tage.some((t) => t < jetzt && luecke(eintraege(t), i).length);
    const oftDa = fertig.filter((x) => x[i] >= z[i]).length;
    return `<li><div><b>${n.name}</b>${schnitt === null ? '' : `<strong>${mind ? 'mind. ' : ''}${Math.round(schnitt * 100)} %</strong>${n.ruhig ? '' : `<div class="leise">Ziel an ${oftDa} von ${fertig.length} ${fertig.length === 1 ? 'Tag' : 'Tagen'}</div>`}`}</div>
<div class="tage">${tage.map((t, k) => {
      const p = s[k] ? s[k][i] / z[i] : 0;
      const text = `${datumText(t, { weekday: 'long' })}: ${s[k] ? `${Math.round(p * 100)} %` : 'nichts eingetragen'}`;
      return `<button data-tag="${t}" class="${t === jetzt ? 'heute' : ''}" title="${text}" aria-label="${n.name}, ${text}" ${t > jetzt ? 'disabled' : ''}>
<div class="saeule"><i class="${n.ruhig ? 'ruhig' : p >= 1 ? 'erreicht' : ''}" style="height:${s[k] ? Math.max(2, Math.min(p, 1.25) * 48) : 0}px"></i></div><span>${datumText(t, { weekday: 'short' }).slice(0, 2)}</span></button>`;
    }).join('')}</div></li>`;
  }).join('')}</ul>`;

  $('inhalt').innerHTML = `
<h2>${fertig.length ? `Durchschnitt aus ${fertig.length} ${fertig.length === 1 ? 'Tag' : 'Tagen'}` : 'Noch kein ganzer Tag eingetragen'}</h2>
<p class="leise">${tage.includes(jetzt) && s[tage.indexOf(jetzt)] ? 'Heute zählt erst morgen mit. ' : ''}Ein einzelner Tag darf ruhig mal niedriger sein, die Woche zählt.</p>
<div class="zeichen leise"><span>noch unter dem Ziel</span><span class="ja">Ziel erreicht</span><span class="ziel">100 %</span></div>
${reihen(HAUPT)}
<details class="mehr" data-n="weitere" ${offen.has('weitere') ? 'open' : ''}><summary>Alle Nährstoffe: ${WEITERE.length} weitere</summary>
${reihen(WEITERE)}</details>
${leereTage.length ? `<h2>Tage zum Nachtragen</h2><div class="reihe">${leereTage.map((t) => `<button class="knopf" data-tag="${t}">${datumText(t, { weekday: 'long' })}</button>`).join('')}</div>` : ''}`;
}

/* ---------- Einstellungen ---------- */
/** Ein Feld je Nährstoff, die selteneren eingeklappt. */
function felder(feld, kennung) {
  const gitter = (auswahl) => `<div class="zwei">${auswahl.map((i) => `<label>${NAEHRSTOFFE[i].name} <span class="leise">${NAEHRSTOFFE[i].einheit}</span>${feld(NAEHRSTOFFE[i], i)}</label>`).join('')}</div>`;
  return `${gitter(HAUPT)}<details class="mehr" id="${kennung}" ${offen.has(kennung) ? 'open' : ''}><summary>Weitere Nährstoffe</summary>${gitter(WEITERE)}</details>`;
}
function zeigeMehr() {
  const p = daten.profil, z = ziele(p);
  const eigene = Object.entries(daten.eigene).filter(([, l]) => !l.versteckt);
  $('inhalt').innerHTML = `
<h2>Mein Frühstück</h2>
<p class="leise">${daten.vorlage.trim() ? `${liesListe(daten.vorlage, alle()).length} Zutaten, mit einem Tipp eingetragen.` : 'Einmal einrichten, danach reicht ein Tipp.'}</p>
<div class="reihe"><button class="knopf haupt" data-tat="vorlage">${daten.vorlage.trim() ? 'Frühstück ändern' : 'Frühstück einrichten'}</button></div>

<h2>Meine Ziele</h2>
<label>Alter<select id="alter">${Object.entries(ALTERSGRUPPEN).map(([k, a]) => `<option value="${k}" ${k === p.alter ? 'selected' : ''}>${a.name}</option>`).join('')}</select></label>
<label>Geschlecht<select id="geschlecht">${geschlechtWahl(p.geschlecht)}</select></label>
<label>Gewicht in kg <span class="leise">freiwillig, nur für das Proteinziel</span><input id="gewicht" inputmode="decimal" value="${p.gewicht ? zahl(p.gewicht) : ''}"></label>
<label>Vorschläge<select id="art">${[['v', 'nur pflanzlich'], ['e', 'auch Milch und Eier'], ['a', 'auch Fisch und Fleisch']].map(([k, n]) => `<option value="${k}" ${k === p.art ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<details class="mehr" id="zielwerte" ${offen.has('zielwerte') ? 'open' : ''}><summary>Zielwerte ansehen oder ändern</summary>
<p class="leise">Referenzwerte der Deutschen Gesellschaft für Ernährung für ${p.geschlecht === 'm' ? 'Jungen und Männer' : 'Mädchen und Frauen'}. Hat euch eine Ärztin oder ein Arzt andere Werte genannt, tragt sie hier ein.</p>
${felder((n, i) => `<input id="ziel-${n.id}" data-ziel="${n.id}" inputmode="decimal" value="${feldzahl(z[i], 2)}">`, 'zielwerte-weitere')}
<div class="reihe"><button class="knopf" data-tat="ziele-zurueck">Zurück zu den DGE-Werten</button></div></details>

<h2>Produkte, eigene Lebensmittel und Präparate</h2>
<p class="leise">Hier stehen gescannte Produkte und alles, was du selbst angelegt hast, zum Beispiel Tabletten.</p>
${eigene.length ? `<ul class="liste">${eigene.map(([id, l]) => `<li><button data-eigen="${esc(id)}"><span>${esc(l.name)}</span><span>ändern</span></button></li>`).join('')}</ul>` : ''}
<div class="reihe"><button class="knopf haupt" data-tat="eigenes">Neu anlegen</button></div>

<h2>Erinnerung am Abend</h2>
<ol><li>Öffne auf dem iPhone die App „Erinnerungen“.</li><li>Neue Erinnerung: „Essen eintragen“.</li><li>Tippe auf das ⓘ, stell eine Uhrzeit ein, etwa 20:00, und wähle „Wiederholen: Täglich“.</li></ol>
<p class="leise">Vergisst du es trotzdem, fragt die App am nächsten Tag nach.</p>

<h2>Sicherung</h2>
<p class="leise">${istSpeicherbar() ? 'Deine Einträge liegen nur auf diesem Gerät. Mit einer Sicherung sind sie auch nach einem Handywechsel noch da.' : 'Achtung: Dieses Gerät speichert gerade nichts dauerhaft.'}</p>
<div class="reihe"><button class="knopf haupt" data-tat="sichern">Sicherung speichern</button><label class="knopf" style="margin:0;display:grid;place-items:center">Sicherung laden<input id="laden" type="file" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0;padding:0"></label></div>

<h2>Woher die Zahlen kommen</h2>
<p class="leise">Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS), Version 4.0, <a href="https://creativecommons.org/licenses/by/4.0/deed.de" target="_blank" rel="noopener">CC BY 4.0</a>, <a href="https://doi.org/10.25826/Data20251217-134202-0" target="_blank" rel="noopener">DOI 10.25826/Data20251217-134202-0</a>, Auswahl und gerundet.</p>
<p class="leise">Selen steht dort nicht. Für einige Lebensmittel kommen die Werte aus Übersichten der DGE und von onmeda.de, bei den übrigen fehlen sie. Hanfsamen, Tempeh und Zimt stammen aus der US-Datenbank des USDA. Für Flohsamenschalen sind nur Eiweiß und Ballaststoffe bekannt, aus Packungsangaben. Steht vor einer Zahl „mind.“, fehlen bei einem Teil des Essens Werte.</p>
<p class="leise">Gescannte Produkte: <a href="https://de.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, Lizenz <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>. Freiwillige tragen die Daten dort ein, Fehler sind möglich. Beim Scannen oder Suchen geht nur der Strichcode oder der Suchtext an Open Food Facts, nichts von deinen Einträgen.</p>
<p class="leise">Zielwerte: Deutsche Gesellschaft für Ernährung (DGE). Die Gewichte für Löffel, Stücke und Portionen sind geschätzt. Die App ersetzt keine Beratung.</p>`;
}

$('inhalt').addEventListener('change', async (ev) => {
  const f = ev.target;
  if (f.id === 'alter' || f.id === 'art' || (f.id === 'geschlecht' && f.value)) { daten.profil[f.id] = f.value; speichere(); zeige(); }
  if (f.id === 'gewicht') {
    const kg = Number(f.value.replace(',', '.'));
    daten.profil.gewicht = kg >= 20 && kg <= 250 ? kg : 0;
    speichere(); zeige();
  }
  if (f.dataset.ziel) {
    const x = Number(f.value.replace(',', '.'));
    if (x > 0) daten.profil.ziele[f.dataset.ziel] = x; else delete daten.profil.ziele[f.dataset.ziel];
    speichere(); zeige();
  }
  if (f.id === 'laden' && f.files[0]) {
    try {
      const neu = pruefe(JSON.parse(await f.files[0].text()));
      const vorher = daten;
      neu.profil.geschlecht ||= daten.profil.geschlecht; // ältere Sicherungen kennen die Angabe nicht
      daten = neu; speichere(); zeige();
      melde(`Sicherung mit ${Object.keys(neu.tage).length} Tagen geladen`, () => { daten = vorher; speichere(); zeige(); });
    } catch { melde('Diese Datei ist keine Sicherung dieser App.'); }
  }
});

async function sichern() {
  if (globalThis.BEISPIELDATEN) { melde('Die Sicherung geht erst in der fertigen App.'); return; }
  const name = `naehrstoffe-${heute()}.json`;
  const text = JSON.stringify(daten, null, 1);
  const datei = new File([text], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(datei);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/* ---------- Blätter von unten ---------- */
const blatt = $('blatt');
let kameraAus = () => {};
blatt.addEventListener('close', () => { kameraAus(); suchlauf += 1; });
let suchlauf = 0; // eine Antwort, die nach dem Schließen kommt, soll nichts mehr öffnen
blatt.addEventListener('click', (ev) => { if (ev.target === blatt || ev.target.closest('[data-zu]')) blatt.close(); });
function oeffne(html) { kameraAus(); blatt.innerHTML = html; blatt.scrollTop = 0; if (!blatt.open) blatt.showModal(); }

function eintragBlatt(i) {
  const e = daten.tage[tag][i], l = essen(e.f);
  const einheiten = [...new Set([e.u, ...Object.keys(l.gewichte), l.vorgabe[1] === 'ml' ? 'ml' : 'g'])];
  oeffne(`<form method="dialog"><h2>${esc(l.name)}</h2>
<div class="menge"><button type="button" data-schritt="-1" aria-label="Weniger">−</button>
<input id="menge" inputmode="decimal" aria-label="Menge" value="${feldzahl(e.m, 2)}">
<select id="einheit" aria-label="Einheit">${einheiten.map((u) => `<option value="${esc(u)}" ${u === e.u ? 'selected' : ''}>${u === 'Stk' ? 'Stück' : esc(u)}</option>`).join('')}</select>
<button type="button" data-schritt="1" aria-label="Mehr">+</button></div>
<div class="reihe"><button class="knopf haupt" id="ok">Fertig</button><button type="button" class="knopf" id="weg">Löschen</button></div></form>`);
  const feld = $('menge');
  const wert = () => Number(feld.value.replace(',', '.')) || 0;
  blatt.querySelectorAll('[data-schritt]').forEach((b) => {
    b.onclick = () => {
      const u = $('einheit').value, m = wert();
      const schritt = u === 'g' || u === 'ml' ? 10 : m < 1 || (m === 1 && b.dataset.schritt < 0) ? 0.25 : m <= 3 ? 0.5 : 1;
      feld.value = zahl(Math.max(schritt, m + schritt * b.dataset.schritt), 2).replace(/\./g, '');
    };
  });
  blatt.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    if (!(wert() > 0)) { feld.focus(); return; }
    const liste = [...daten.tage[tag]];
    liste[i] = { ...e, m: wert(), u: $('einheit').value };
    blatt.close();
    aendere(tag, liste, `${l.name} geändert`);
  };
  $('weg').onclick = () => { blatt.close(); aendere(tag, daten.tage[tag].filter((_, k) => k !== i), `${l.name} gelöscht`); };
}

const bitteWaehlen = (gewaehlt) => (gewaehlt ? '' : '<option value="" selected disabled>Bitte wählen</option>');
const geschlechtWahl = (g) => bitteWaehlen(g) + [['w', 'weiblich'], ['m', 'männlich']].map(([k, n]) => `<option value="${k}" ${k === g ? 'selected' : ''}>${n}</option>`).join('');

/** Beim ersten Start, und einmal bei allen, die die App schon ohne diese Frage benutzt haben. */
function startBlatt() {
  const p = daten.profil;
  const neu = p.alter === '19' && !daten.vorlage && !Object.keys(daten.tage).length;
  oeffne(`<form><h2>Kurz zu dir</h2><p class="leise">Danach richten sich deine Ziele. Beides bleibt auf diesem Gerät und lässt sich unter Einstellungen ändern.</p>
<label>Alter<select id="s-alter" required>${bitteWaehlen(!neu)}${Object.entries(ALTERSGRUPPEN).map(([k, a]) => `<option value="${k}" ${!neu && k === p.alter ? 'selected' : ''}>${a.name}</option>`).join('')}</select></label>
<label>Geschlecht<select id="s-geschlecht" required>${geschlechtWahl('')}</select></label>
<div class="reihe"><button class="knopf haupt">Fertig</button></div></form>`);
  blatt.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    p.alter = $('s-alter').value;
    p.geschlecht = $('s-geschlecht').value;
    speichere(); blatt.close(); zeige();
  };
}

function vorlageBlatt() {
  oeffne(`<form><h2>Mein Frühstück</h2><p class="leise">Schreib jede Zutat in eine Zeile oder füg eine fertige Liste ein.</p>
<label>Zutaten<textarea id="vorlage" autocapitalize="off" spellcheck="false" placeholder="5 EL Haferflocken&#10;1 Kiwi&#10;200 ml Haferdrink">${esc(daten.vorlage)}</textarea></label>
<div id="erkannt" class="leise" style="margin-top:10px" aria-live="polite"></div>
<div class="reihe"><button class="knopf haupt">Speichern</button><button type="button" class="knopf" data-zu>Abbrechen</button></div></form>`);
  const feld = $('vorlage');
  const pruefen = () => {
    const e = liesListe(feld.value, alle());
    const fremd = e.filter((x) => !x.treffer.length);
    const unsicher = e.filter((x) => x.treffer.length && x.treffer[0].punkte < 60);
    $('erkannt').innerHTML = !e.length ? '' : `${e.length - fremd.length} von ${e.length} erkannt.${
      fremd.length ? `<br>Kenne ich nicht, wird ausgelassen: ${esc(fremd.map((x) => x.eingabe).join(', '))}` : ''}${
      unsicher.map((x) => `<br>„${esc(x.eingabe)}“ zählt als ${esc(essen(x.treffer[0].id).name)}`).join('')}`;
  };
  feld.oninput = pruefen;
  pruefen();
  blatt.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    daten.vorlage = feld.value.trim();
    speichere(); blatt.close(); zeige();
    melde('Frühstück gespeichert');
  };
}

/* ---------- Produkt scannen ---------- */
const mitCode = (code) => Object.keys(daten.eigene).find((id) => daten.eigene[id].code === code);

function scanBlatt(hinweis = '', mitKamera = true) {
  oeffne(`<h2 tabindex="-1" autofocus>Produkt scannen</h2>
<div id="s-bild"><p class="leise">Halte den Strichcode mit etwas Abstand in den Rahmen.</p><div class="sucher"><video muted playsinline></video></div></div>
<div class="reihe" id="s-kamera" hidden><button type="button" class="knopf haupt">Nochmal scannen</button></div>
<p id="s-stand" class="hinweis" role="status">${esc(hinweis)}</p>
<form id="s-suche"><label>Oder Name oder Nummer eingeben<input id="s-text" enterkeyhint="search" autocorrect="off" placeholder="z. B. Alpro Sojadrink"></label>
<div class="reihe"><button class="knopf haupt">Suchen</button><label class="knopf">Foto nehmen<input class="datei" id="s-foto" type="file" accept="image/*"></label><button type="button" class="knopf" data-zu>Abbrechen</button></div></form>
<ul class="liste" id="s-treffer"></ul>`);
  const stand = (text) => { if ($('s-stand')) $('s-stand').textContent = text; };
  const kamera = () => {
    kameraAus = starte(blatt.querySelector('video'), (code) => ladeProdukt(nurZiffern(code)), (e) => {
      const s = $('s-bild');
      if (s) s.hidden = true;
      stand(e.name === 'NotAllowedError' ? 'Die Kamera ist nicht erlaubt. Mach stattdessen ein Foto vom Strichcode oder gib den Namen ein.'
        : 'Die Kamera geht hier gerade nicht. Mach stattdessen ein Foto vom Strichcode oder gib den Namen ein.');
    });
  };
  // Nach einem Fehler nicht von selbst weiterscannen, sonst fragt die App dasselbe Produkt endlos ab.
  if (!mitKamera) {
    $('s-bild').hidden = true;
    $('s-kamera').hidden = false;
    $('s-kamera').onclick = () => scanBlatt();
  } else if (navigator.mediaDevices?.getUserMedia) kamera();
  else { $('s-bild').hidden = true; stand('Mach ein Foto vom Strichcode oder gib den Namen ein.'); }

  $('s-foto').onchange = async (ev) => {
    const datei = ev.target.files[0];
    if (!datei) return;
    stand('Ich lese das Foto …');
    const lauf = suchlauf;
    const code = await liesFoto(datei).catch(() => null);
    if (lauf !== suchlauf) return;
    if (code) ladeProdukt(nurZiffern(code)); else stand('Auf dem Foto finde ich keinen Strichcode. Geh etwas näher heran und halte ihn gerade.');
    ev.target.value = '';
  };
  $('s-suche').onsubmit = async (ev) => {
    ev.preventDefault();
    const text = $('s-text').value.trim();
    if (!text) { $('s-text').focus(); return; }
    $('s-text').blur();
    if (/^[\d\s-]{8,}$/.test(text)) {
      if (istStrichcode(text)) ladeProdukt(nurZiffern(text)); else stand('In der Nummer steckt ein Tippfehler. Bitte vergleich sie mit der Packung.');
      return;
    }
    kameraAus();
    $('s-bild').hidden = true;
    stand('Ich suche …');
    const lauf = suchlauf;
    try {
      const treffer = await finde(text);
      if (lauf !== suchlauf || !$('s-treffer')) return;
      stand(treffer.length ? 'Welches ist es?' : 'Dazu finde ich nichts. Versuch es mit weniger Wörtern oder dem Strichcode.');
      $('s-treffer').innerHTML = treffer.map((p, i) => `<li><button type="button" data-treffer="${i}"><span>${esc(titel(p))}</span><span>${esc(String(p.quantity || '').slice(0, 14))}</span></button></li>`).join('');
      $('s-treffer').onclick = (e2) => {
        const b = e2.target.closest('[data-treffer]');
        if (b) ladeProdukt(nurZiffern(String(treffer[b.dataset.treffer].code)));
      };
    } catch { if (lauf === suchlauf) stand(ohneNetz()); }
  };
}
const ohneNetz = () => (navigator.onLine === false ? 'Neue Produkte finde ich nur mit Internet. Schon gescannte gehen auch ohne.' : 'Open Food Facts antwortet gerade nicht. Versuch es gleich noch einmal.');

async function ladeProdukt(code) {
  const da = mitCode(code);
  if (da) {
    const lauf = suchlauf;
    await ergaenzeNeues(da);
    if (lauf !== suchlauf) return;
    mengenBlatt(daten.eigene[da], da);
    return;
  }
  oeffne('<h2>Produkt scannen</h2><p role="status">Ich schaue nach …</p><div class="reihe"><button type="button" class="knopf" data-zu>Abbrechen</button></div>');
  const lauf = suchlauf;
  try {
    const p = await hole(code);
    if (lauf !== suchlauf) return;
    if (p) { zeigeProdukt(p); return; }
    oeffne(`<h2>Noch nicht bekannt</h2><p>Das Produkt mit der Nummer ${esc(code)} steht nicht bei Open Food Facts. Leg es einmal selbst an, dann erkennt die App es beim nächsten Scan.</p>
<div class="reihe"><button type="button" class="knopf haupt" id="p-neu">Selbst anlegen</button><button type="button" class="knopf" id="p-nochmal">Anders suchen</button><button type="button" class="knopf" data-zu>Abbrechen</button></div>`);
    $('p-neu').onclick = () => eigenesBlatt('', null, code);
    $('p-nochmal').onclick = () => scanBlatt('', false);
  } catch { if (lauf === suchlauf) scanBlatt(ohneNetz(), false); }
}
/** Vor dem 23.12.2026 gescannte Produkte haben noch keine Ballaststoffe. Beim nächsten Scan kommen sie dazu. */
async function ergaenzeNeues(id) {
  const l = daten.eigene[id], i = NAEHRSTOFFE.findIndex((n) => n.id === 'ballast');
  if (l.werte[i] !== null || !l.wie || navigator.onLine === false) return;
  const p = await hole(l.code).catch(() => null);
  if (!p) return;
  const vorbild = aehnlich(p, LEBENSMITTEL);
  const neu = baue(p, vorbild && essen(vorbild));
  l.werte[i] = neu.werte[i];
  if (neu.geschaetzt.includes('ballast')) l.geschaetzt = [...l.geschaetzt, 'ballast'];
  speichere();
}
function zeigeProdukt(p) {
  const da = mitCode(nurZiffern(String(p.code)));
  if (da) { mengenBlatt(daten.eigene[da], da); return; }
  const vorbild = aehnlich(p, LEBENSMITTEL);
  mengenBlatt(baue(p, vorbild && essen(vorbild)), null, p);
}

/** Fragt nur noch die Menge. Ohne `id` ist das Produkt neu und wird beim Eintragen gemerkt. */
function mengenBlatt(l, id, p) {
  const namen = (ids) => ids.map((x) => NAEHRSTOFFE.find((n) => n.id === x).name).join(', ');
  const drauf = NAEHRSTOFFE.filter((n, i) => l.werte[i] !== null && !l.geschaetzt?.includes(n.id)).map((n) => n.id);
  const einheiten = [...Object.keys(l.gewichte), l.vorgabe[1] === 'Stk' ? 'g' : l.vorgabe[1]].filter((u, i, a) => a.indexOf(u) === i);
  const start = l.gewichte.Portion ? [1, 'Portion'] : l.vorgabe;
  oeffne(`<form><h2 tabindex="-1" autofocus>${esc(l.name)}</h2>
<div class="menge zweier"><input id="menge" inputmode="decimal" aria-label="Menge" value="${feldzahl(start[0], 2)}">
<select id="einheit" aria-label="Einheit">${einheiten.map((u) => `<option value="${esc(u)}" ${u === start[1] ? 'selected' : ''}>${u === 'Stk' ? 'Stück' : esc(u)}${['g', 'ml'].includes(u) || l.vorgabe[1] === 'Stk' ? '' : ` (${zahl(l.gewichte[u])} ${l.vorgabe[1]})`}</option>`).join('')}</select></div>
<div class="reihe"><button class="knopf haupt">Eintragen</button><button type="button" class="knopf" data-zu>Abbrechen</button></div>
<p class="hinweis leise"><b>Von der Packung:</b> ${esc(namen(drauf)) || 'keine Werte'}.</p>
${p ? `<label>Den Rest schätzen wie<input id="p-wie" autocorrect="off" value="${esc(l.wie)}" placeholder="z. B. Haferdrink"></label><p id="p-wie-stand" class="hinweis leise" role="status"></p>`
    : l.geschaetzt?.length ? `<p class="hinweis leise"><b>Geschätzt wie ${esc(l.wie)}:</b> ${esc(namen(l.geschaetzt))}.</p>` : ''}
</form>`);
  let fertig = l;
  if (p) {
    const zeigeWie = () => {
      $('p-wie-stand').textContent = fertig.wie ? `Geschätzt wie „${fertig.wie}“: ${namen(fertig.geschaetzt)}.` : 'Ohne ein ähnliches Lebensmittel gelten die übrigen Werte als unbekannt.';
    };
    $('p-wie').oninput = () => {
      const text = $('p-wie').value.trim();
      const t = text ? lies(text, LEBENSMITTEL).treffer[0] : null;
      fertig = baue(p, t?.punkte >= SICHER ? essen(t.id) : null);
      zeigeWie();
    };
    zeigeWie();
  }
  blatt.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    const m = Number($('menge').value.replace(',', '.'));
    if (!(m > 0)) { $('menge').focus(); return; }
    const kennung = id || `eigen-${fertig.code}`;
    const u = $('einheit').value;
    daten.eigene[kennung] = { ...fertig, versteckt: false };
    blatt.close();
    trageEin([{ f: kennung, m, u }], fertig.name);
  };
}
$('scannen').addEventListener('click', () => scanBlatt());

function eigenesBlatt(name = '', id = null, code = '') {
  const l = id && daten.eigene[id];
  const je100 = l ? l.vorgabe[1] === 'ml' || l.vorgabe[1] === 'g' : false;
  const je = l && je100 ? l.vorgabe[1] : 'Stk';
  oeffne(`<form><h2>${l ? 'Ändern' : 'Neu anlegen'}</h2>
<label>Name<input id="e-name" required maxlength="60" value="${esc(l ? l.name : name)}"></label>
<label>Die Werte gelten für<select id="e-je">${[['Stk', '1 Stück, Tablette oder Portion'], ['g', '100 g'], ['ml', '100 ml']].map(([k, n]) => `<option value="${k}" ${k === je ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
<label class="haken"><input type="checkbox" id="e-praeparat" ${l?.praeparat ? 'checked' : ''}> Das ist ein Präparat, zum Beispiel eine Tablette</label>
<p class="leise" style="margin-top:14px">Trag ein, was auf der Packung steht. Leere Felder gelten als unbekannt, bei einem Präparat als 0.</p>
${felder((n, i) => `<input id="e-${n.id}" inputmode="decimal" value="${l && l.werte[i] !== null && !(l.praeparat && !l.werte[i]) ? feldzahl(l.werte[i], 3) : ''}">`, 'eigen-weitere')}
<div class="reihe"><button class="knopf haupt">Speichern</button>${l ? '<button type="button" class="knopf" id="e-weg">Entfernen</button>' : ''}<button type="button" class="knopf" data-zu>Abbrechen</button></div></form>`);
  blatt.querySelector('form').onsubmit = (ev) => {
    ev.preventDefault();
    const neuerName = $('e-name').value.trim();
    if (!neuerName) return;
    const u = $('e-je').value;
    const kennung = id || `eigen-${code || Date.now().toString(36)}`;
    const werte = NAEHRSTOFFE.map((n) => {
        const text = $(`e-${n.id}`).value.trim().replace(',', '.');
        return text && Number(text) >= 0 ? Number(text) : $('e-praeparat').checked ? 0 : null;
      });
    // Bei gescannten Produkten bleiben die Packungsgrößen, und was sie selbst einträgt, ist nicht mehr geschätzt.
    const wieVorher = l && l.vorgabe[1] === u;
    daten.eigene[kennung] = {
      name: neuerName, art: 'v', namen: [],
      ...(l?.code ? { code: l.code, wie: l.wie, geschaetzt: l.geschaetzt.filter((id2) => { const i = NAEHRSTOFFE.findIndex((n) => n.id === id2); return werte[i] !== null && feldzahl(werte[i], 3) === feldzahl(l.werte[i], 3); }) } : {}),
      vorgabe: wieVorher ? l.vorgabe : u === 'Stk' ? [1, 'Stk'] : [u === 'ml' ? 200 : 100, u],
      gewichte: wieVorher ? l.gewichte : u === 'Stk' ? { Stk: 100, Portion: 100 } : u === 'ml' ? { Glas: 200, Tasse: 150, EL: 15 } : { Portion: 100, EL: 15, TL: 5 },
      ...(code ? { code, wie: '', geschaetzt: [] } : {}),
      praeparat: $('e-praeparat').checked,
      werte,
    };
    speichere(); blatt.close(); gewaehlt = null; zeige();
    if (seite === 'tag') { zeigeVorschau(); melde('Angelegt. Tippe auf „Eintragen“.'); } else melde(`${neuerName} gespeichert`);
  };
  // Alte Einträge brauchen die Werte noch, deshalb nur ausblenden.
  if (l) $('e-weg').onclick = () => { l.versteckt = true; speichere(); blatt.close(); zeige(); melde(`${l.name} entfernt`, () => { l.versteckt = false; speichere(); zeige(); }); };
}

/* ---------- Bedienung ---------- */
$('inhalt').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.eintrag) eintragBlatt(Number(d.eintrag));
  if (d.tag) { tag = d.tag; wechsle('tag'); }
  if (d.eigen) eigenesBlatt('', d.eigen);
  const gestern = plus(heute(), -1);
  ({
    gestern: () => { tag = gestern; wechsle('tag'); },
    ohne: () => { daten.ohne[gestern] = 1; speichere(); zeige(); },
    'ohne-fruehstueck': ohneFruehstueck,
    vorlage: vorlageBlatt,
    eigenes: () => eigenesBlatt(),
    sichern,
    'ziele-zurueck': () => { daten.profil.ziele = {}; speichere(); zeige(); },
  })[d.tat]?.();
});
/* Langes Drücken auf eine Zutat öffnet das Bearbeiten. Wer dabei scrollt oder den Finger bewegt, meint etwas anderes. */
let druck = null, ausgeloest = false;
const loslassen = () => { clearTimeout(druck?.uhr); druck?.ziel.classList.remove('gedrueckt'); druck = null; };
$('inhalt').addEventListener('pointerdown', (ev) => {
  loslassen();
  ausgeloest = false;
  const ziel = ev.target.closest('.zutat > summary');
  if (!ziel || !ev.isPrimary || ev.button > 0) return;
  ziel.classList.add('gedrueckt');
  druck = { ziel, x: ev.clientX, y: ev.clientY, uhr: setTimeout(() => {
    const i = Number(ziel.parentElement.dataset.zutat);
    loslassen();
    ausgeloest = true;
    eintragBlatt(i);
  }, 500) };
});
addEventListener('pointermove', (ev) => { if (druck && Math.hypot(ev.clientX - druck.x, ev.clientY - druck.y) > 10) loslassen(); });
for (const art of ['pointerup', 'pointercancel']) addEventListener(art, loslassen);
addEventListener('scroll', loslassen, { passive: true });
$('inhalt').addEventListener('contextmenu', (ev) => { if (ev.target.closest('.zutat > summary')) ev.preventDefault(); });
// Das Loslassen nach langem Drücken ist kein Tipp, weder auf die Zutat noch auf das Blatt, das jetzt darüberliegt.
addEventListener('pointerdown', (ev) => { if (!$('inhalt').contains(ev.target)) ausgeloest = false; }, true);
addEventListener('click', (ev) => { if (ausgeloest) { ausgeloest = false; ev.preventDefault(); ev.stopPropagation(); } }, true);

// Es ist immer nur ein Balken aufgeklappt. Der angetippte bleibt dabei unter dem Finger, auch wenn darüber etwas zuklappt.
const BALKEN = NAEHRSTOFFE.map((n) => `details[data-n="${n.id}"]`).join();
$('inhalt').addEventListener('click', (ev) => {
  const kopf = ev.target.closest('summary');
  if (!kopf?.parentElement.matches(BALKEN) || kopf.parentElement.open) return;
  const vorher = kopf.getBoundingClientRect().top;
  for (const d of $('inhalt').querySelectorAll(BALKEN)) d.open = false;
  scrollBy(0, kopf.getBoundingClientRect().top - vorher);
});
$('inhalt').addEventListener('toggle', (ev) => {
  const n = ev.target.dataset.n || ev.target.id;
  if (ev.target.open) offen.add(n); else offen.delete(n);
}, true);
const blaettere = (n) => {
  tag = plus(tag, n * (seite === 'woche' ? 7 : 1));
  if (tag > heute()) tag = heute();
  zeige();
};
$('zurueck').onclick = () => blaettere(-1);
$('vor').onclick = () => blaettere(1);
document.querySelector('nav').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.dataset.seite === seite || seite === 'mehr') tag = heute();
  wechsle(b.dataset.seite);
});
function wechsle(neu) { seite = neu; zeige(); scrollTo(0, 0); }

function zeige() {
  zeigeKopf();
  ({ tag: zeigeTag, woche: zeigeWoche, mehr: zeigeMehr })[seite]();
  document.querySelectorAll('nav button').forEach((b) => {
    if (b.dataset.seite === seite) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

// Liegt die App über Nacht offen, soll "Heute" wieder heute sein.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || heute() === bekannterTag) return;
  if (tag === bekannterTag) tag = heute();
  bekannterTag = heute();
  if (!blatt.open) zeige();
});

zeige();
if (!daten.profil.geschlecht && !globalThis.BEISPIELDATEN) startBlatt();
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && !globalThis.BEISPIELDATEN) navigator.serviceWorker.register('sw.js').catch(() => {});
