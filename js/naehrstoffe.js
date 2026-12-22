// Zielwerte: Referenzwerte der DGE für beide Geschlechter, abgerufen am 22.12.2026.
// https://www.dge.de/wissenschaft/referenzwerte/
// w = Mädchen und Frauen, m = Jungen und Männer. Eisen bei w: mit Menstruation. Vitamin D: gilt, wenn die Haut keins bildet.

export const NAEHRSTOFFE = [
  { id: 'protein', name: 'Protein', einheit: 'g', stellen: 0 },
  { id: 'calcium', name: 'Calcium', einheit: 'mg', stellen: 0 },
  { id: 'eisen', name: 'Eisen', einheit: 'mg', stellen: 1 },
  { id: 'zink', name: 'Zink', einheit: 'mg', stellen: 1 },
  { id: 'b2', name: 'Vitamin B2', einheit: 'mg', stellen: 2 },
  { id: 'jod', name: 'Jod', einheit: 'µg', stellen: 0, hinweis: 'Jod ist nur grob geschätzt. Jodsalz zählt nur, wenn du es einträgst.' },
  { id: 'b12', name: 'Vitamin B12', einheit: 'µg', stellen: 1 },
  { id: 'd', name: 'Vitamin D', einheit: 'µg', stellen: 1, hinweis: 'Essen allein reicht hier fast nie. Vitamin D bildet vor allem die Haut in der Sonne.' },
];

export const ALTERSGRUPPEN = {
  10: { name: '10 bis 12 Jahre', w: [38, 1100, 14, 8, 1.0, 120, 3.5, 20], m: [37, 1100, 14, 9, 1.1, 120, 3.5, 20] },
  13: { name: '13 bis 14 Jahre', w: [49, 1200, 16, 10, 1.1, 150, 4, 20], m: [50, 1200, 11, 12, 1.4, 150, 4, 20] },
  15: { name: '15 bis 18 Jahre', w: [48, 1200, 16, 11, 1.2, 150, 4, 20], m: [62, 1200, 11, 14, 1.6, 150, 4, 20] },
  19: { name: '19 bis 24 Jahre', w: [48, 1000, 16, 10, 1.1, 150, 4, 20], m: [57, 1000, 11, 16, 1.4, 150, 4, 20] },
  25: { name: '25 bis 50 Jahre', w: [48, 1000, 16, 10, 1.1, 150, 4, 20], m: [57, 1000, 11, 16, 1.4, 150, 4, 20] },
};
// Ab 19 hängt das Zinkziel von der Phytatmenge ab (w: 7, 8 oder 10 mg, m: 11, 14 oder 16 mg). Hier steht der Wert für
// viel Phytat, weil Haferflocken, Samen und Vollkorn viel davon enthalten.

export function ziele(profil) {
  const mann = profil.geschlecht === 'm'; // ohne Angabe gelten die Werte für w
  const basis = (ALTERSGRUPPEN[profil.alter] || ALTERSGRUPPEN[19])[mann ? 'm' : 'w'];
  // Protein je kg Körpergewicht: 0,9 g bis 14 Jahre (m: bis 18), danach 0,8 g (DGE)
  const protein = profil.gewicht > 0 ? Math.round(profil.gewicht * (Number(profil.alter) < (mann ? 19 : 15) ? 0.9 : 0.8)) : basis[0];
  return NAEHRSTOFFE.map((n, i) => (profil.ziele[n.id] > 0 ? profil.ziele[n.id] : i === 0 ? protein : basis[i]));
}

// Vorschläge je Nährstoff: Lebensmittel, Menge, Einheit
export const IDEEN = {
  protein: [['linsen', 1, 'Portion'], ['tofu', 1, 'Portion'], ['quark', 1, 'Portion'], ['kichererbsen', 1, 'Portion'], ['haehnchen', 1, 'Portion']],
  calcium: [['tofu', 1, 'Portion'], ['gruenkohl', 1, 'Portion'], ['haferdrink-ca', 200, 'ml'], ['gouda', 2, 'Scheibe'], ['tahini', 1, 'EL']],
  eisen: [['linsen', 1, 'Portion'], ['kichererbsen', 1, 'Portion'], ['spinat', 1, 'Portion'], ['kuerbiskerne', 2, 'EL']],
  zink: [['linsen', 1, 'Portion'], ['kuerbiskerne', 2, 'EL'], ['vollkornnudeln', 1, 'Portion'], ['gouda', 2, 'Scheibe'], ['cashews', 1, 'Handvoll']],
  b2: [['champignons', 1, 'Portion'], ['mandeln', 1, 'Handvoll'], ['spinat', 1, 'Portion'], ['ei', 2, 'Stk'], ['tempeh', 1, 'Portion']],
  jod: [['seelachs', 1, 'Portion'], ['brokkoli', 1, 'Portion'], ['champignons', 1, 'Portion'], ['feldsalat', 1, 'Portion'], ['jodsalz', 2, 'g']],
  b12: [['lachs', 1, 'Portion'], ['ei', 2, 'Stk'], ['gouda', 2, 'Scheibe'], ['haferdrink-ca', 200, 'ml']],
  d: [],
};
