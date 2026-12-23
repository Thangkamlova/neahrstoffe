// Verpackte Produkte aus Open Food Facts (https://world.openfoodfacts.org, Lizenz ODbL).
import { NAEHRSTOFFE, ALTERSGRUPPEN } from './naehrstoffe.js';
import { suche } from './eingabe.js';
import { GROSS } from './gross.js';

const ORT = 'https://world.openfoodfacts.org';
const SUCHE = 'https://search.openfoodfacts.org';
const FELDER = 'code,product_name,product_name_de,brands,quantity,product_quantity,product_quantity_unit,serving_quantity,categories_tags,nutriments';

// Name bei Open Food Facts. Dort stehen alle Mengen in g je 100 g oder 100 ml.
const NAMEN = {
  protein: ['proteins'], calcium: ['calcium'], eisen: ['iron'], zink: ['zinc'], b2: ['vitamin-b2'], jod: ['iodine'], b12: ['vitamin-b12'], d: ['vitamin-d'],
  omega3: ['omega-3-fat', 'alpha-linolenic-acid'], selen: ['selenium'], a: ['vitamin-a'], b1: ['vitamin-b1'], b6: ['vitamin-b6'], c: ['vitamin-c'], e: ['vitamin-e'],
  k: ['vitamin-k'], folat: ['vitamin-b9', 'folates'], niacin: ['vitamin-pp'], panto: ['pantothenic-acid'], biotin: ['biotin'], mg: ['magnesium'], kalium: ['potassium'],
  kupfer: ['copper'], phosphor: ['phosphorus'], natrium: ['sodium'], chlorid: ['chloride'], ballast: ['fiber'],
};
const MAL = { g: 1, mg: 1e3, 'µg': 1e6 };

/* Womit Lücken gefüllt werden, das Genaueste zuerst. Bei Pflanzendrinks und Joghurts absichtlich die Fassung ohne
   Zusätze: Was angereichert ist, steht auf der Packung. Trockenes bleibt trocken, denn so gelten auch die Packungswerte. */
export const ART = Object.entries({
  'oat-based-drinks': 'haferdrink', 'soy-based-drinks': 'bls-H841100', 'almond-based-drinks': 'bls-H800000', 'rice-based-drinks': 'bls-C650000', 'coconut-milks': 'kokosmilch',
  'soy-based-yogurts': 'bls-H844000', 'soy-milk-yogurts': 'bls-H844000', 'soy-yogurts': 'bls-H844000',
  'silken-tofu': 'bls-H861100', tofu: 'tofu', tempeh: 'tempeh', seitan: 'seitan', hummus: 'hummus',
  'chocolate-spreads': 'bls-S145000', 'hazelnut-spreads': 'bls-S145000', 'peanut-butters': 'erdnussmus', 'almond-butters': 'mandelmus', tahini: 'tahini',
  'vegan-cheeses': 'bls-Q590000', 'cheese-substitutes': 'bls-Q590000', margarines: 'bls-Q400000',
  'vegetarian-sausages': 'bls-H910300', 'vegan-sausages': 'bls-H930000', 'vegetable-based-spreads': 'bls-G940100',
  'rolled-oats': 'haferflocken', 'oat-flakes': 'haferflocken', 'crunchy-mueslis': 'knuspermuesli', granolas: 'knuspermuesli', mueslis: 'muesli', 'corn-flakes': 'cornflakes',
  'canned-lentils': 'linsen', 'canned-chickpeas': 'bls-H720902', 'canned-kidney-beans': 'bls-H742902', 'baked-beans': 'weisse-bohnen',
  'red-lentils': 'bls-H730000', lentils: 'bls-H725100', chickpeas: 'bls-G770400', 'kidney-beans': 'bls-H742100',
  'whole-wheat-pastas': 'bls-E510000', 'whole-grain-pastas': 'bls-E510000', pastas: 'bls-E401000', couscous: 'bls-C119200', bulgur: 'bls-C119100', quinoa: 'bls-C118000',
  'brown-rices': 'bls-C351000', rices: 'bls-C352000', 'crisp-breads': 'knaeckebrot', crispbreads: 'knaeckebrot', 'wholemeal-breads': 'vollkornbrot', 'rye-breads': 'vollkornbrot',
  'white-breads': 'toast', toasts: 'toast', breads: 'roggenmischbrot',
  skyrs: 'skyr', yogurts: 'joghurt', quarks: 'quark', mozzarella: 'mozzarella', feta: 'feta', 'cream-cheeses': 'frischkaese', goudas: 'gouda', 'hard-cheeses': 'gouda', 'cow-milks': 'milch', butters: 'butter',
  'dark-chocolates': 'schokolade', 'milk-chocolates': 'milchschokolade', 'cereal-bars': 'bls-S830000', gummies: 'gummibaerchen', 'potato-crisps': 'chips', 'ice-creams': 'eis',
  'orange-juices': 'bls-F603600', 'apple-juices': 'bls-F110600', 'tomato-ketchup': 'ketchup', ketchup: 'ketchup', 'tomato-sauces': 'tomatensauce', 'tomato-pastes': 'tomatenmark',
  'apple-compotes': 'apfelmus', 'fish-fingers': 'bls-Y695112', 'canned-tunas': 'thunfisch', 'frozen-pizzas': 'pizza', pizzas: 'pizza', 'cocoa-powders': 'kakaopulver', jams: 'marmelade',
});

// Dieselbe Art gibt es trocken und fertig gekocht, etwa Linsen in der Dose. Das Eiweiß verrät, was in der Packung ist.
const FERTIG = {
  'bls-H725100': 'linsen', 'bls-H730000': 'linsen', 'bls-G770400': 'bls-H720902', 'bls-H742100': 'bls-H742902', 'bls-E401000': 'nudeln', 'bls-E510000': 'vollkornnudeln',
  'bls-C352000': 'reis', 'bls-C351000': 'naturreis', 'bls-C119200': 'couscous', 'bls-C119100': 'bulgur', 'bls-C118000': 'quinoa-gekocht',
};

/** Nur Ziffern in üblicher Länge und mit richtiger Prüfziffer. */
export function istStrichcode(text) {
  const z = text.replace(/[\s-]/g, '');
  if (!/^(\d{8}|\d{12,14})$/.test(z)) return false;
  const n = [...z].reverse().map(Number);
  return n.reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0) % 10 === 0;
}
export const nurZiffern = (text) => text.replace(/\D/g, '').replace(/^0+(?=\d{13}$)/, '').replace(/^(\d{12})$/, '0$1');

async function frage(pfad, ort = ORT) {
  // Es geht nur der Strichcode oder der Suchtext hinaus, keine Angaben aus der App.
  const antwort = await fetch(ort + pfad, { referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout(10000) });
  if (antwort.status === 404) return {};
  if (!antwort.ok) throw new Error(String(antwort.status));
  return antwort.json();
}
/** Ein Produkt, oder null, wenn es die Datenbank nicht kennt. */
export async function hole(code) {
  if (/^2\d{12}$/.test(code)) return null; // vergibt jeder Laden selbst, etwa an der Käsetheke
  const { product } = await frage(`/api/v2/product/${code}.json?fields=${FELDER}`);
  return product && titel(product) ? product : null;
}
/** Sucht zuerst in Deutschland, dann überall. Die Treffer haben nur Name und Strichcode, die Werte kommen mit `hole`. */
export async function finde(text) {
  const worte = text.replace(/[^\p{L}\p{N} ]+/gu, ' ').trim(); // Sonderzeichen hätten in der Suche eine eigene Bedeutung
  const neu = async (land) => (await frage(`/search?${new URLSearchParams({
    q: worte + land, langs: 'de,en', sort_by: '-unique_scans_n', page_size: 12, fields: 'code,product_name,product_name_de,brands,quantity',
  })}`, SUCHE)).hits || [];
  // Die ältere Suche findet manchmal mehr, ist aber oft überlastet.
  const alt = async () => (await frage(`/cgi/search.pl?${new URLSearchParams({
    search_terms: worte, search_simple: 1, action: 'process', json: 1, page_size: 12, sort_by: 'unique_scans_n', fields: 'code,product_name,product_name_de,brands,quantity',
    tagtype_0: 'countries', tag_contains_0: 'contains', tag_0: 'germany',
  })}`)).products || [];
  let fehler = null, geklappt = false;
  for (const versuch of [() => neu(' countries:"en:germany"'), alt, () => neu('')]) {
    try {
      const treffer = (await versuch()).filter((p) => istStrichcode(String(p.code)) && titel(p));
      if (treffer.length) return treffer;
      geklappt = true;
    } catch (e) { fehler = e; }
  }
  if (!geklappt) throw fehler;
  return [];
}

export function titel(p) {
  const name = String(p.product_name_de || p.product_name || '').replace(/\s+/g, ' ').trim();
  const marke = String(p.brands || '').split(',')[0].replace(/^\w\w:/, '').replace(/-/g, ' ').trim();
  if (!name) return '';
  return (marke && !name.toLowerCase().includes(marke.toLowerCase()) ? `${name} (${marke})` : name).slice(0, 70);
}

/** Werte von der Packung in der Reihenfolge von NAEHRSTOFFE. null = steht nicht drauf. */
export function packung(p) {
  const n = p.nutriments || {};
  const roh = (feld) => { const x = n[`${feld}_100g`]; return x === '' || x === null || x === undefined || !(Number(x) >= 0) ? null : Number(x); };
  return NAEHRSTOFFE.map(({ id, einheit }, i) => {
    let g = NAMEN[id].map(roh).find((x) => x !== null) ?? null;
    if (id === 'natrium' && g === null && roh('salt') !== null) g = roh('salt') / 2.5;
    if (g === null) return null;
    const wert = Number((g * MAL[einheit]).toPrecision(4));
    // Freiwillige tragen die Werte ein, dabei wird mg und g verwechselt. Unmögliches gilt als unbekannt.
    return g > 100 || wert > ALTERSGRUPPEN[19].m[i] * 50 ? null : wert;
  });
}

/** Das allgemeine Lebensmittel, das dem Produkt am ähnlichsten ist. */
export function aehnlich(p, lebensmittel) {
  const arten = new Set((p.categories_tags || []).map((t) => t.replace(/^\w\w:/, '')));
  const treffer = ART.find(([k]) => arten.has(k));
  if (treffer) {
    const id = treffer[1], eiweiss = packung(p)[0];
    return FERTIG[id] && eiweiss !== null && eiweiss < GROSS[id].werte[0] * 0.6 ? FERTIG[id] : id;
  }
  const name = String(p.product_name_de || p.product_name || '');
  const t = suche(name, lebensmittel, 1)[0];
  return t?.punkte >= 60 ? t.id : null;
}

/** Baut daraus ein eigenes Lebensmittel. `vorbild` füllt, was nicht auf der Packung steht. */
export function baue(p, vorbild) {
  const drauf = packung(p);
  const fluessig = /ml|cl|\bl\b/i.test(p.product_quantity_unit || String(p.quantity || '').replace(/[\d.,\s]+/g, ' '));
  const u = fluessig ? 'ml' : 'g';
  const menge = Number(p.product_quantity) || 0;
  let portion = Number(p.serving_quantity) || 0;
  if (portion > 250 && portion >= menge) portion = 0; // da steht die ganze Packung als Portion
  const passt = (x) => x >= 1 && x <= 2000;
  return {
    name: titel(p), art: 'v', namen: [], code: nurZiffern(String(p.code)),
    vorgabe: [fluessig ? 200 : passt(portion) ? portion : 100, u],
    gewichte: {
      ...(fluessig ? { Glas: 200, Tasse: 150, EL: 15, TL: 5 } : { EL: vorbild?.gewichte.EL ?? 15, TL: vorbild?.gewichte.TL ?? 5, ...(vorbild?.gewichte.Scheibe ? { Scheibe: vorbild.gewichte.Scheibe } : {}) }),
      ...(passt(portion) ? { Portion: portion } : {}),
      ...(passt(menge) ? { Packung: menge } : {}),
    },
    werte: drauf.map((x, i) => x ?? vorbild?.werte[i] ?? null),
    geschaetzt: NAEHRSTOFFE.filter((n, i) => drauf[i] === null && (vorbild?.werte[i] ?? null) !== null).map((n) => n.id),
    wie: vorbild?.name ?? '',
  };
}
