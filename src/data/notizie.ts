// Notizie automatiche: l'app legge i feed RSS delle fonti qui sotto ogni volta che apri
// la schermata (e ogni 5 minuti). Mostriamo solo titolo, fonte, ora e link all'articolo originale:
// il testo resta sul sito della testata.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { URL_NOTIZIE } from '@/config';

export type Categoria = 'Governo' | 'Parlamento' | 'Europa' | 'Politica';

export type Notizia = {
  id: string;
  titolo: string;
  link: string;
  fonte: string;
  data: Date;
  categoria: Categoria;
};

// Agenzie di stampa, quotidiani e telegiornali di editori diversi, più il sito del Governo:
// fonti generaliste, per non pendere da nessuna parte. Ogni feed è stato provato il 15/12/2026.
export const FONTI: { nome: string; url: string; categoria?: Categoria }[] = [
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

const ENTITA: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodifica = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&(\w+);/g, (m, e) => ENTITA[e] ?? m)
    .replace(/\s+/g, ' ')
    .trim();

const tag = (blocco: string, nome: string) => {
  const m = blocco.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`, 'i'));
  return m ? decodifica(m[1]) : '';
};

// Sky TG24 scrive le date in italiano ("ven, 25 dic 2026 19:41:37 GMT"): le traduciamo.
const MESI: Record<string, string> = { gen: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', mag: 'May', giu: 'Jun', lug: 'Jul', ago: 'Aug', set: 'Sep', ott: 'Oct', nov: 'Nov', dic: 'Dec' };
const leggiData = (s: string) => new Date(s.replace(/^\D*,\s*/, '').replace(/^(\d{1,2}) ([a-z]{3})[a-z]*/i, (m, g, x) => (MESI[x.toLowerCase()] ? `${g} ${MESI[x.toLowerCase()]}` : m)));

const PAROLE: [Categoria, RegExp][] = [
  ['Europa', /\b(ue|unione europea|bruxelles|strasburgo|commissione europea|europarlament|von der leyen|eurozona)\b/i],
  ['Parlamento', /\b(camera|senato|aula|ddl|disegno di legge|emendament|commissione|parlament|deputat|senator|fiducia)\w*/i],
  ['Governo', /\b(governo|ministr|palazzo chigi|consiglio dei ministri|cdm|premier|presidente del consiglio|decreto)\w*/i],
];
const categoriaDi = (titolo: string): Categoria => PAROLE.find(([, re]) => re.test(titolo))?.[0] ?? 'Politica';

export function leggiRss(xml: string, fonte: (typeof FONTI)[number]): Notizia[] {
  const blocchi = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
  return blocchi
    .map((b) => {
      const titolo = tag(b, 'title');
      const link = tag(b, 'link') || tag(b, 'guid');
      const data = leggiData(tag(b, 'pubDate') || tag(b, 'dc:date'));
      return {
        id: link || titolo,
        titolo,
        link,
        fonte: fonte.nome,
        data: isNaN(data.getTime()) ? new Date(0) : data,
        categoria: fonte.categoria ?? categoriaDi(titolo),
      };
    })
    .filter((n) => n.titolo && n.link.startsWith('http'))
    .slice(0, 30);
}

/**
 * Sul sito (versione web) il browser non può leggere i feed dei giornali: le notizie le raccoglie
 * GitHub ogni 15 minuti circa (scripts/notizie.mjs) e il sito le legge da un file già pronto.
 */
type Raccolta = { notizie: Notizia[]; fontiOk: number; quando: Date };
async function scaricaNotizieWeb(): Promise<Raccolta> {
  const r = await fetch(`${URL_NOTIZIE}?t=${Math.floor(Date.now() / 60000)}`);
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as { aggiornato?: string; fontiOk: number; notizie: (Omit<Notizia, 'data'> & { data: string })[] };
  return { quando: new Date(j.aggiornato ?? Date.now()), fontiOk: j.fontiOk, notizie: j.notizie.map((n) => ({ ...n, data: new Date(n.data) })) };
}

/** Scarica tutte le fonti in parallelo. Se una fonte non risponde, le altre arrivano lo stesso. */
export async function scaricaNotizie(): Promise<Raccolta> {
  if (Platform.OS === 'web') return scaricaNotizieWeb();
  const risultati = await Promise.allSettled(
    FONTI.map(async (f) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const r = await fetch(f.url, { signal: ctrl.signal, headers: { Accept: 'application/rss+xml, application/xml, text/xml' } });
        if (!r.ok) throw new Error(String(r.status));
        return leggiRss(await r.text(), f);
      } finally {
        clearTimeout(timer);
      }
    }),
  );
  const visti = new Set<string>();
  const notizie: Notizia[] = [];
  for (const r of risultati) {
    if (r.status !== 'fulfilled') continue;
    for (const n of r.value) {
      const chiave = n.titolo.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
      if (visti.has(n.id) || visti.has(chiave)) continue;
      visti.add(n.id);
      visti.add(chiave);
      notizie.push(n);
    }
  }
  notizie.sort((a, b) => b.data.getTime() - a.data.getTime());
  return { quando: new Date(), notizie, fontiOk: risultati.filter((r) => r.status === 'fulfilled').length };
}

/** "3 minuti fa", "2 ore fa", "ieri"… */
export function quanto(data: Date) {
  if (data.getTime() < 1e11) return ''; // data mancante nel feed
  const min = Math.round((Date.now() - data.getTime()) / 60000);
  if (min < 1) return 'adesso';
  if (min < 60) return `${min} min fa`;
  const ore = Math.round(min / 60);
  if (ore < 24) return `${ore} ${ore === 1 ? 'ora' : 'ore'} fa`;
  const giorni = Math.round(ore / 24);
  return giorni === 1 ? 'ieri' : `${giorni} giorni fa`;
}

// Memoria condivisa tra le schermate, così la home e la pagina "Notizie" non scaricano due volte.
let cache: (Raccolta & { letta: number }) | null = null;
const OGNI = 5 * 60 * 1000;

export function useNotizie() {
  const [stato, setStato] = useState({ notizie: cache?.notizie ?? [], caricamento: !cache, errore: false, fontiOk: cache?.fontiOk ?? 0, quando: cache?.quando ?? null as Date | null });
  const vivo = useRef(true);

  const aggiorna = useCallback(async (forza = false) => {
    if (!forza && cache && Date.now() - cache.letta < OGNI) {
      setStato({ notizie: cache.notizie, caricamento: false, errore: false, fontiOk: cache.fontiOk, quando: cache.quando });
      return;
    }
    setStato((s) => ({ ...s, caricamento: true }));
    try {
      const r = await scaricaNotizie();
      const { notizie, fontiOk, quando } = r;
      cache = { ...r, letta: Date.now() };
      if (vivo.current) setStato({ notizie, caricamento: false, errore: notizie.length === 0, fontiOk, quando });
    } catch {
      if (vivo.current) setStato((s) => ({ ...s, caricamento: false, errore: true }));
    }
  }, []);

  useEffect(() => {
    vivo.current = true;
    aggiorna();
    const t = setInterval(() => aggiorna(true), OGNI);
    return () => { vivo.current = false; clearInterval(t); };
  }, [aggiorna]);

  return { ...stato, aggiorna: () => aggiorna(true) };
}
