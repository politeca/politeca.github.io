// Cerca da solo i sondaggi nuovi. Parte da quelli controllati a mano (src/data/sondaggi.json) e aggiunge
// i più recenti dalla tabella di Wikipedia (licenza CC BY-SA), un sondaggio per istituto.
// Ogni riga passa dei controlli: se qualcosa non torna, la riga si scarta. Se Wikipedia non risponde, restano quelli controllati.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGINA = 'Opinion_polling_for_the_2027_Italian_general_election';
const URL_API = `https://en.wikipedia.org/w/api.php?action=parse&page=${PAGINA}&prop=text&redirects=1&format=json&formatversion=2`;
const PARTITI = ['FdI', 'PD', 'M5S', 'FI', 'FN', 'AVS', 'Lega', 'A', 'IV', '+E', 'NM', 'ScN'];
const MESI = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const GIORNI_MAX = 45; // più vecchi di così non li mostriamo

const testo = (h) => h.replace(/<(sup|style)[\s\S]*?<\/\1>/gi, '').replace(/<br[^>]*>/gi, ' ').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

/** "30 Nov–1 Dec" + 2026 → { dal, al } */
export function leggiDate(t, anno) {
  const m = t.match(/^(?:(\d{1,2})(?:\s+([A-Z][a-z]{2})[a-z]*)?(?:\s+(\d{4}))?\s*[–—-]\s*)?(\d{1,2})\s+([A-Z][a-z]{2})[a-z]*(?:\s+(\d{4}))?$/);
  if (!m) return null;
  const mf = MESI[m[5].toLowerCase()]; const mi = m[2] ? MESI[m[2].toLowerCase()] : mf;
  if (!mf || !mi) return null;
  const y = Number(m[6] ?? anno); const iso = (a, me, g) => `${a}-${String(me).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
  const al = iso(y, mf, m[4]);
  return { dal: m[1] ? iso(mi > mf ? y - 1 : y, mi, m[1]) : al, al };
}

export function leggiTabelle(html) {
  const trovati = []; let anno = null;
  for (const pezzo of html.match(/<h[2-4][\s\S]*?<\/h[2-4]>|<table[\s\S]*?<\/table>/gi) ?? []) {
    if (/^<h/i.test(pezzo)) { anno = testo(pezzo).match(/\b(20\d\d)\b/)?.[1] ?? (/^<h2/i.test(pezzo) ? null : anno); continue; }
    if (!anno) continue;
    const righe = (pezzo.match(/<tr[\s\S]*?<\/tr>/gi) ?? []).map((r) => [...r.matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/\1>/gi)].map((c) => ({ t: testo(c[3]), html: c[3], span: Number(c[2].match(/colspan="?(\d+)/i)?.[1] ?? 1), th: c[1].toLowerCase() === 'th' })));
    const testa = righe.find((r) => r.some((c) => c.t === 'FdI') && r.some((c) => c.t === 'PD') && r.some((c) => /firm|institute|poll/i.test(c.t)));
    if (!testa) continue;
    const col = testa.flatMap((c) => Array(c.span).fill(c.t));
    if (!['FdI', 'PD', 'M5S', 'FN'].every((x) => col.includes(x))) continue;
    for (const r of righe) {
      if (r === testa || r.some((c) => c.span > 1) || r.length !== col.length) continue;
      const date = leggiDate(r[0].t, anno); if (!date) continue;
      const cella = (n) => { const i = col.indexOf(n); const v = i < 0 ? '' : r[i].t; return /^\d{1,2}(\.\d)?$/.test(v) ? Number(v) : null; };
      const partiti = Object.fromEntries(PARTITI.map((p) => [p, cella(p)]).filter(([, v]) => v !== null));
      const iF = col.findIndex((x) => /firm|institute/i.test(x)); const iS = col.findIndex((x) => /sample/i.test(x));
      const link = r[iF >= 0 ? iF : 1].html.match(/href="(https?:\/\/[^"]+)"/)?.[1]?.replace(/&amp;/g, '&');
      trovati.push({ istituto: r[iF >= 0 ? iF : 1].t, committente: null, ...date, campione: Number((r[iS]?.t ?? '').replace(/[^\d]/g, '')) || null, partiti, campoLargo: cella('CSX'), centrodestra: cella('CDX'), fonte: 'Wikipedia', link: link ?? `https://en.wikipedia.org/wiki/${PAGINA}` });
    }
  }
  return trovati;
}

const nome = (i) => i.toLowerCase().replace(/[^a-z0-9]/g, '').replace('quorumyoutrend', 'youtrend').replace(/^quorum$/, 'youtrend').replace('ixe', 'ix').replace('ixè', 'ix');
const mediana = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** Un sondaggio per istituto, il più recente; scarta righe incomplete, vecchie o con numeri fuori scala. */
export function unisci(base, nuovi, oggi = new Date()) {
  const giorno = oggi.toISOString().slice(0, 10); const limite = new Date(oggi - GIORNI_MAX * 86400000).toISOString().slice(0, 10);
  const grandi = ['FdI', 'PD', 'M5S', 'FI', 'FN', 'AVS', 'Lega'];
  const med = Object.fromEntries(grandi.map((p) => [p, mediana(base.map((s) => s.partiti[p]))]));
  const buono = (s) => {
    const somma = Object.values(s.partiti).reduce((a, b) => a + b, 0);
    return s.istituto && s.al <= giorno && s.dal <= s.al && somma > 85 && somma <= 100.5 && grandi.every((p) => s.partiti[p] !== undefined && Math.abs(s.partiti[p] - med[p]) <= 5);
  };
  const per = new Map();
  for (const s of [...base, ...nuovi.filter(buono)]) { const k = nome(s.istituto); if (!per.has(k) || s.al > per.get(k).al) per.set(k, { ...s, istituto: per.get(k)?.istituto ?? s.istituto }); }
  const tutti = [...per.values()].sort((a, b) => b.al.localeCompare(a.al));
  const recenti = tutti.filter((s) => s.al >= limite);
  return (recenti.length ? recenti : tutti.slice(0, 3)).slice(0, 10);
}

export async function scriviSondaggi(uscita) {
  const base = JSON.parse(await readFile(fileURLToPath(new URL('../src/data/sondaggi.json', import.meta.url)), 'utf8'));
  let nuovi = [];
  try {
    const r = await fetch(URL_API, { signal: AbortSignal.timeout(30000), headers: { 'User-Agent': 'Politeca/1.0 (https://politeca.github.io)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    nuovi = leggiTabelle((await r.json()).parse.text);
    console.log(`Sondaggi: ${nuovi.length} righe lette da Wikipedia`);
  } catch (e) { console.warn('! Sondaggi da Wikipedia non letti, tengo quelli controllati:', e.message); }
  const sondaggi = unisci(base.sondaggi, nuovi);
  await mkdir(dirname(uscita), { recursive: true });
  await writeFile(uscita, JSON.stringify({ controllato: new Date().toISOString(), sondaggi }));
  console.log(`Sondaggi: ${sondaggi.length} istituti, il più recente è ${sondaggi[0].istituto} (${sondaggi[0].al})`);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await scriviSondaggi(process.argv[2] ?? 'dist/dati/sondaggi.json');
