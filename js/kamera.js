// Liest Strichcodes mit der Kamera oder aus einem Foto. Alles läuft auf dem Gerät, kein Bild verlässt es.
let leser;
/** Der Leser ist rund 1 MB groß und wird erst geladen, wenn man ihn braucht. */
function lade() {
  leser ??= import('./zxing.js').then(async (z) => {
    const antwort = await fetch(new URL('zxing_reader.wasm', import.meta.url));
    if (!antwort.ok) throw new Error('Leser fehlt');
    await z.prepareZXingModule({ overrides: { wasmBinary: await antwort.arrayBuffer() }, fireImmediately: true });
    return (bild) => z.readBarcodes(bild, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1 });
  });
  leser.catch(() => { leser = null; });
  return leser;
}

const flaeche = document.createElement('canvas');
// Je nach Schärfe und Neigung klappt es mal in der einen, mal in der anderen Größe. Deshalb kommen mehrere dran.
const GROESSEN = [1000, 1280, 800, 640, 1600, 480];
function bildAus(quelle, b, h, groesse) {
  const mass = Math.min(1, groesse / Math.max(b, h));
  flaeche.width = Math.round(b * mass); flaeche.height = Math.round(h * mass);
  const stift = flaeche.getContext('2d', { willReadFrequently: true });
  stift.drawImage(quelle, 0, 0, flaeche.width, flaeche.height);
  return stift.getImageData(0, 0, flaeche.width, flaeche.height);
}

/** Sucht im laufenden Bild, bis ein Strichcode da ist. Gibt eine Funktion zurück, die die Kamera ausschaltet. */
export function starte(video, gefunden, fehler) {
  let an = true, strom;
  const aus = () => { an = false; strom?.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
  (async () => {
    strom = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (!an) { aus(); return; }
    video.srcObject = strom;
    await video.play();
    const lies = await lade();
    for (let i = 0; an; i++) {
      if (video.videoWidth) {
        const [t] = await lies(bildAus(video, video.videoWidth, video.videoHeight, GROESSEN[i % 4]));
        if (an && t?.text) { aus(); gefunden(t.text); return; }
      }
      await new Promise((r) => { setTimeout(r, 60); });
    }
  })().catch((e) => { if (an) { aus(); fehler(e); } });
  return aus;
}

export async function liesFoto(datei) {
  const url = URL.createObjectURL(datei);
  try {
    const bild = new Image();
    bild.src = url;
    await bild.decode();
    const lies = await lade();
    for (const groesse of GROESSEN) {
      const [t] = await lies(bildAus(bild, bild.naturalWidth, bild.naturalHeight, groesse));
      if (t?.text) return t.text;
    }
    return null;
  } finally { URL.revokeObjectURL(url); }
}
