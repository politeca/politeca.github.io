// Raccoglie le notizie di politica dai feed RSS delle testate e le salva in un file JSON
// che il sito di Politeca legge (il browser non può leggere i feed direttamente).
// Gira su GitHub ogni 15 minuti circa. Uso: node scripts/notizie.mjs [file di uscita]
// Le fonti sono le stesse di src/data/notizie.ts: se ne cambi una, cambiala in tutti e due i posti.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const USCITA = process.argv[2] ?? 'dist/dati/notizie.json';
const FONTI = [
  { nome: 'ANSA', url: 'https://www.ansa.it/sito/notizie/politica/politica_rss.xml' },
  { nome: 'AGI', url: 'https://www.agi.it/politica/rss' },
  { nome: 'Adnkronos', url: 'https://www.adnkronos.com/RSS_Politica.xml' },
  { nome: 'Il Sole 24 Ore', url: 'https://www.ilsole24ore.com/rss/italia--politica.xml' },
  { nome: 'Il Post', url: 'https://www.ilpost.it/politica/feed/' },
  { nome: 'Sky TG24', url: 'https://tg24.sky.it/rss/tg24_flipboard.politica.xml' },
  { nome: 'TGcom24', url: 'https://www.tgcom24.mediaset.it/rss/politica.xml' },
  { nome: 'ANSA Europa', url: 'https://www.ansa.it/europa/notizie/rss.xml', categoria: 'Europa' },
  { nome: 'Governo.it', url: 'https://www.governo.it/it/rss.xml', categoria: 'Governo' },
];
const ENTITA = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodifica = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&(\w+);/g, (m, e) => ENTITA[e] ?? m).replace(/\s+/g, ' ').trim();
const tag = (b, nome) => { const m = b.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`, 'i')); return m ? decodifica(m[1]) : ''; };
// Sky TG24 scrive le date in italiano ("ven, 25 dic 2026 19:41:37 GMT"): i programmi le vogliono in inglese.
const MESI = { gen: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', mag: 'May', giu: 'Jun', lug: 'Jul', ago: 'Aug', set: 'Sep', ott: 'Oct', nov: 'Nov', dic: 'Dec' };
export const leggiData = (s) => new Date(s.replace(/^\D*,\s*/, '').replace(/^(\d{1,2}) ([a-z]{3})[a-z]*/i, (m, g, x) => (MESI[x.toLowerCase()] ? `${g} ${MESI[x.toLowerCase()]}` : m)));
const PAROLE = [
  ['Europa', /\b(ue|unione europea|bruxelles|strasburgo|commissione europea|europarlament|von der leyen|eurozona)\b/i],
  ['Parlamento', /\b(camera|senato|aula|ddl|disegno di legge|emendament|commissione|parlament|deputat|senator|fiducia)\w*/i],
  ['Governo', /\b(governo|ministr|palazzo chigi|consiglio dei ministri|cdm|premier|presidente del consiglio|decreto)\w*/i],
];
const categoriaDi = (t) => PAROLE.find(([, re]) => re.test(t))?.[0] ?? 'Politica';

async function leggi(f) {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(f.url, { signal: ctrl.signal, headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': 'Mozilla/5.0 (Politeca; +https://politeca.github.io)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const xml = await r.text();
    return (xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? []).map((b) => {
      const titolo = tag(b, 'title'); const link = tag(b, 'link') || tag(b, 'guid');
      const d = leggiData(tag(b, 'pubDate') || tag(b, 'dc:date'));
      return { id: link || titolo, titolo, link, fonte: f.nome, data: isNaN(d) ? new Date(0).toISOString() : d.toISOString(), categoria: f.categoria ?? categoriaDi(titolo) };
    }).filter((n) => n.titolo && n.link.startsWith('http')).slice(0, 30);
  } finally { clearTimeout(timer); }
}

const ris = await Promise.allSettled(FONTI.map(leggi));
const visti = new Set(); const notizie = [];
ris.forEach((r, i) => {
  if (r.status !== 'fulfilled') { console.warn(`! ${FONTI[i].nome}: ${r.reason?.message ?? r.reason}`); return; }
  if (!r.value.length) console.warn(`! ${FONTI[i].nome}: il feed è vuoto o è cambiato`);
  else if (r.value.every((n) => Date.now() - new Date(n.data) > 15 * 86400000)) console.warn(`! ${FONTI[i].nome}: niente di nuovo da 15 giorni o date illeggibili`);
  for (const n of r.value) {
    const k = n.titolo.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
    if (visti.has(n.id) || visti.has(k)) continue; visti.add(n.id); visti.add(k); notizie.push(n);
  }
});
notizie.sort((a, b) => b.data.localeCompare(a.data));
if (!notizie.length) { console.error('Nessuna fonte ha risposto: tengo le notizie di prima.'); process.exit(process.env.GITHUB_JOB === 'sito' ? 0 : 1); }
const fontiOk = ris.filter((r) => r.status === 'fulfilled' && r.value.length).length;
await mkdir(dirname(USCITA), { recursive: true });
await writeFile(USCITA, JSON.stringify({ aggiornato: new Date().toISOString(), fontiOk, notizie: notizie.slice(0, 150) }));
console.log(`Notizie: ${notizie.length} da ${fontiOk}/${FONTI.length} fonti → ${USCITA}`);
