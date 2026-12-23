// Zielwerte: Referenzwerte der DGE für beide Geschlechter, abgerufen am 22.12.2026.
// https://www.dge.de/wissenschaft/referenzwerte/
// w = Mädchen und Frauen, m = Jungen und Männer. Eisen bei w: mit Menstruation. Vitamin D: gilt, wenn die Haut keins bildet.

// Omega-3: DGE-Schätzwert für ALA, 0,5 % der Energie, umgerechnet mit dem Energie-Richtwert bei PAL 1,6.
// Ballaststoffe: DGE-Richtwert für Erwachsene, mindestens 30 g. Für Kinder und Jugendliche nennt die DGE keinen eigenen Wert.
// Kupfer: unterer Wert der Spanne 1,0 bis 1,5 mg.

// Die Reihenfolge ist fest: So stehen die Werte bei jedem Lebensmittel, auch bei selbst angelegten.
// Neues nur hinten anhängen. haupt = eigener Balken auf der Startseite, ruhig = mehr ist nicht besser.
export const NAEHRSTOFFE = [
  { id: 'protein', name: 'Protein', einheit: 'g', stellen: 0, haupt: true, wofuer: 'Baut Zellen und Gewebe auf und erneuert sie.', beachten: 'Getreide und Hülsenfrüchte zusammen ergeben besonders gutes Eiweiß, zum Beispiel Linsen mit Reis oder Hummus mit Brot.' },
  { id: 'calcium', name: 'Calcium', einheit: 'mg', stellen: 0, haupt: true, wofuer: 'Für Knochen und Zähne, Blutgerinnung und Nerven.', beachten: 'Vitamin D hilft dem Körper, Calcium aufzunehmen.' },
  { id: 'eisen', name: 'Eisen', einheit: 'mg', stellen: 1, haupt: true, wofuer: 'Für die Blutbildung und den Sauerstofftransport.', beachten: 'Eisen aus Pflanzen nimmt der Körper schwerer auf. Vitamin C dazu hilft, zum Beispiel Paprika, Kiwi oder Orangensaft. Milch bremst die Aufnahme.' },
  { id: 'zink', name: 'Zink', einheit: 'mg', stellen: 1, haupt: true, wofuer: 'Für Immunsystem, Haut, Haare und Wachstum.', beachten: 'Eiweiß und Zitronensäure, zum Beispiel aus Beeren und Zitrusfrüchten, verbessern die Aufnahme. Einweichen, Keimen und Fermentieren auch.' },
  { id: 'b2', name: 'Vitamin B2', einheit: 'mg', stellen: 2, haupt: true, wofuer: 'Für die Energiegewinnung aus dem Essen.' },
  { id: 'jod', name: 'Jod', einheit: 'µg', stellen: 0, haupt: true, wofuer: 'Für die Schilddrüse und den Stoffwechsel.', beachten: 'Hauptquelle ist Jodsalz. Es zählt nur, wenn du es einträgst. Von Algen besser nur wenig, sie können sehr viel Jod enthalten.' },
  { id: 'b12', name: 'Vitamin B12', einheit: 'µg', stellen: 1, haupt: true, wofuer: 'Für Nerven und Blutbildung.', beachten: 'Wer rein pflanzlich isst, braucht B12 als Präparat. Algen sind keine verlässliche Quelle.' },
  { id: 'd', name: 'Vitamin D', einheit: 'µg', stellen: 1, haupt: true, wofuer: 'Hilft, Calcium aufzunehmen und in die Knochen einzubauen.', beachten: 'Essen allein reicht fast nie. Vitamin D bildet vor allem die Haut in der Sonne. Im Winter kann ein Präparat sinnvoll sein.' },
  { id: 'omega3', name: 'Omega-3', einheit: 'g', stellen: 2, haupt: true, wofuer: 'Für Zellen, Nerven, Gehirn und Augen.', beachten: 'In Pflanzen steckt die Form ALA, vor allem in Lein-, Hanf-, Walnuss- und Rapsöl. DHA und EPA liefern Fisch und Algenöl. Leinöl kühl und dunkel lagern und nicht erhitzen.' },
  { id: 'selen', name: 'Selen', einheit: 'µg', stellen: 0, haupt: true, wofuer: 'Für Immunsystem und Zellschutz.', beachten: 'Der Gehalt hängt stark vom Boden ab, deshalb fehlen für viele Lebensmittel Werte. Paranüsse enthalten oft viel, die App rechnet mit einem vorsichtigen Wert. Sie sind aber leicht radioaktiv belastet: höchstens zwei am Tag, Kinder und Jugendliche besser keine.' },
  { id: 'a', name: 'Vitamin A', einheit: 'µg', stellen: 0, haupt: true, wofuer: 'Für das Sehen, die Haut und die Schleimhäute.', beachten: 'Etwas Öl oder Fett dazu hilft bei der Aufnahme.' },
  { id: 'b1', name: 'Vitamin B1', einheit: 'mg', stellen: 2, wofuer: 'Für die Nerven und die Energiegewinnung.' },
  { id: 'b6', name: 'Vitamin B6', einheit: 'mg', stellen: 2, wofuer: 'Für den Eiweißstoffwechsel und die Blutbildung.', beachten: 'Steckt in fast allen Lebensmitteln, ein Mangel ist selten.' },
  { id: 'c', name: 'Vitamin C', einheit: 'mg', stellen: 0, wofuer: 'Für Bindegewebe, Wundheilung und Immunsystem.', beachten: 'Hilft außerdem, Eisen aus Pflanzen aufzunehmen.' },
  { id: 'e', name: 'Vitamin E', einheit: 'mg', stellen: 1, wofuer: 'Schützt die Zellen.', beachten: 'Steckt vor allem in Pflanzenölen, Nüssen und Samen.' },
  { id: 'k', name: 'Vitamin K', einheit: 'µg', stellen: 0, wofuer: 'Für die Blutgerinnung und die Knochen.', beachten: 'Etwas Öl oder Fett dazu hilft bei der Aufnahme.' },
  { id: 'folat', name: 'Folsäure', einheit: 'µg', stellen: 0, wofuer: 'Für Zellteilung und Blutbildung.', beachten: 'Pflanzliches Essen liefert meist genug davon.' },
  { id: 'niacin', name: 'Niacin', einheit: 'mg', stellen: 1, wofuer: 'Für den Stoffwechsel und die Zellteilung.' },
  { id: 'panto', name: 'Pantothensäure', einheit: 'mg', stellen: 1, wofuer: 'Für den Stoffwechsel von Kohlenhydraten und Fett.' },
  { id: 'biotin', name: 'Biotin', einheit: 'µg', stellen: 0, wofuer: 'Für den Stoffwechsel, Haut und Haare.' },
  { id: 'mg', name: 'Magnesium', einheit: 'mg', stellen: 0, wofuer: 'Für Muskeln, Nerven und Knochen.' },
  { id: 'kalium', name: 'Kalium', einheit: 'mg', stellen: 0, wofuer: 'Für Nerven, Blutdruck und Wasserhaushalt.' },
  { id: 'kupfer', name: 'Kupfer', einheit: 'mg', stellen: 2, wofuer: 'Für das Immunsystem und den Eisenstoffwechsel.', beachten: 'Die DGE nennt 1,0 bis 1,5 mg. Die App rechnet mit 1,0 mg.' },
  { id: 'phosphor', name: 'Phosphor', einheit: 'mg', stellen: 0, wofuer: 'Für Knochen und Zähne.' },
  { id: 'natrium', name: 'Natrium', einheit: 'mg', stellen: 0, ruhig: true, wofuer: 'Für den Wasserhaushalt.', beachten: 'Kommt vor allem aus Salz. Mehr ist hier nicht besser. Salz beim Kochen zählt nur, wenn du es einträgst.' },
  { id: 'chlorid', name: 'Chlorid', einheit: 'mg', stellen: 0, ruhig: true, wofuer: 'Für den Wasserhaushalt und die Magensäure.', beachten: 'Kommt wie Natrium vor allem aus Salz. Mehr ist hier nicht besser.' },
  { id: 'ballast', name: 'Ballaststoffe', einheit: 'g', stellen: 0, haupt: true, wofuer: 'Für die Verdauung. Sie machen außerdem lange satt.', beachten: 'Trink genug dazu, besonders bei Flohsamenschalen und Kleie. Wer bisher wenig davon isst, steigert die Menge besser langsam. Das Ziel ist der Richtwert für Erwachsene, für Jugendliche gibt es keinen eigenen.' },
];

export const ALTERSGRUPPEN = {
  10: {
    name: '10 bis 12 Jahre',
    w: [38, 1100, 14, 8, 1.0, 120, 3.5, 20, 1.1, 45, 600, 0.9, 1.2, 65, 8, 40, 240, 11, 5, 35, 230, 2900, 1.0, 610, 1100, 1700, 30],
    m: [37, 1100, 14, 9, 1.1, 120, 3.5, 20, 1.2, 45, 600, 1.0, 1.2, 65, 8, 40, 240, 13, 5, 35, 260, 2900, 1.0, 610, 1100, 1700, 30],
  },
  13: {
    name: '13 bis 14 Jahre',
    w: [49, 1200, 16, 10, 1.1, 150, 4, 20, 1.2, 60, 700, 1.0, 1.4, 85, 8, 50, 300, 13, 5, 35, 240, 3600, 1.0, 660, 1400, 2150, 30],
    m: [50, 1200, 11, 12, 1.4, 150, 4, 20, 1.4, 60, 800, 1.2, 1.5, 85, 8, 50, 300, 15, 5, 35, 280, 3600, 1.0, 660, 1400, 2150, 30],
  },
  15: {
    name: '15 bis 18 Jahre',
    w: [48, 1200, 16, 11, 1.2, 150, 4, 20, 1.3, 60, 800, 1.1, 1.4, 90, 8, 60, 300, 13, 5, 40, 260, 4000, 1.0, 660, 1500, 2300, 30],
    m: [62, 1200, 11, 14, 1.6, 150, 4, 20, 1.7, 70, 950, 1.4, 1.6, 105, 8, 70, 300, 17, 5, 40, 330, 4000, 1.0, 660, 1500, 2300, 30],
  },
  19: {
    name: '19 bis 24 Jahre',
    w: [48, 1000, 16, 10, 1.1, 150, 4, 20, 1.2, 60, 700, 1.0, 1.4, 95, 8, 60, 300, 13, 5, 40, 300, 4000, 1.0, 550, 1500, 2300, 30],
    m: [57, 1000, 11, 16, 1.4, 150, 4, 20, 1.6, 70, 850, 1.3, 1.6, 110, 8, 70, 300, 16, 5, 40, 350, 4000, 1.0, 550, 1500, 2300, 30],
  },
  25: {
    name: '25 bis 50 Jahre',
    w: [48, 1000, 16, 10, 1.1, 150, 4, 20, 1.2, 60, 700, 1.0, 1.4, 95, 8, 60, 300, 12, 5, 40, 300, 4000, 1.0, 550, 1500, 2300, 30],
    m: [57, 1000, 11, 16, 1.4, 150, 4, 20, 1.5, 70, 850, 1.2, 1.6, 110, 8, 70, 300, 15, 5, 40, 350, 4000, 1.0, 550, 1500, 2300, 30],
  },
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
  omega3: [['leinoel', 1, 'TL'], ['walnuesse', 1, 'Handvoll'], ['chiasamen', 1, 'EL'], ['rapsoel', 1, 'EL'], ['lachs', 1, 'Portion']],
  selen: [['linsen', 1, 'Portion'], ['champignons', 1, 'Portion'], ['naturreis', 1, 'Portion'], ['ei', 2, 'Stk'], ['hering', 1, 'Portion']],
  ballast: [['linsen', 1, 'Portion'], ['chiasamen', 1, 'EL'], ['vollkornbrot', 2, 'Scheibe'], ['himbeeren', 1, 'Portion'], ['haferflocken', 5, 'EL']],
  a: [['moehre', 1, 'Stk'], ['suesskartoffel', 1, 'Portion'], ['spinat', 1, 'Portion'], ['gruenkohl', 1, 'Portion'], ['ei', 2, 'Stk']],
};
