// Die große Lebensmittelliste. Sie springt ein, wenn die eigene Liste mit Löffelgewichten nichts Passendes hat.
import { KLASSEN, ZEILEN } from './lebensmittel-gross.js';

const klassen = KLASSEN.map((text) => {
  const g = Object.fromEntries(text.split(',').map((p) => p.split(':')).map(([e, x]) => [e, Number(x)]));
  const vorgabe = 'ml' in g ? [g.ml, 'ml'] : [1, Object.keys(g)[0]];
  delete g.ml;
  return { gewichte: g, vorgabe };
});

export const GROSS = Object.fromEntries(ZEILEN.split('\n').map((zeile) => {
  const [code, name, klasse, werte] = zeile.split('|');
  return [`bls-${code}`, {
    name, ...klassen[klasse], geschaetzt: true, roh: werte,
    // Erst beim Gebrauch zerlegen, das spart beim Start Zeit.
    get werte() { return this.zerlegt ??= this.roh.split(',').map((x) => (x === '' ? null : Number(x))); },
  }];
}));
