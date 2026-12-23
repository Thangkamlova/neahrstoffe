# Nährstoffe

Eine einfache Web-App: eintragen, was man isst (zum Beispiel „1 TL Amaranth“), und sehen, ob das Nährstoffziel am Tag und in der Woche erreicht ist.

Alle Einträge und Angaben bleiben im Speicher des eigenen Geräts. Die App schickt sie nicht ins Internet. Beim Scannen oder Suchen eines Produkts geht nur der Strichcode oder der Suchtext an Open Food Facts, das Kamerabild bleibt auf dem Gerät.

## Quellen

- **Zielwerte:** [DGE-Referenzwerte](https://www.dge.de/wissenschaft/referenzwerte/) nach Alter und Geschlecht
- **Nährwerte:** Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de), [DOI 10.25826/Data20251217-134202-0](https://doi.org/10.25826/Data20251217-134202-0). Auswahl, gerundet und ergänzt.
- **Ergänzungen:** Hanfsamen, Tempeh und Zimt aus USDA FoodData Central. Ballaststoffe der Flohsamenschalen aus Packungsangaben. Selen fehlt im BLS: Für einige Lebensmittel stammen die Werte aus dem DGE-FAQ zu Selen und von onmeda.de, für die übrigen gelten sie als unbekannt.
- **Verpackte Produkte:** [Open Food Facts](https://de.openfoodfacts.org), Lizenz [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)
- **Strichcode-Leser:** [zxing-wasm](https://github.com/Sec-ant/zxing-wasm) (MIT) mit zxing-cpp (Apache-2.0)

Löffel- und Stückgewichte sowie einige Lebensmittel sind geschätzt. Die App ersetzt keine Beratung.
