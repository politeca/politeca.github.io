import { Platform } from 'react-native';

import { scaricaDatiNuovi } from './aggiornamento';

/** Avvisa chi mostra i dati del Parlamento che ne sono arrivati di nuovi. */
export const alDatiNuovi = new Set<() => void>();

/** Il file principale del programma, per capire se il sito è stato ripubblicato dopo che lo hai aperto. */
const principale = (html: string) => html.match(/entry-[0-9a-f]+\.js/)?.[0] ?? null;

async function sitoNuovo(): Promise<boolean> {
  const mio = principale(Array.from(document.scripts, (x) => x.src).join(' '));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(`/?t=${Date.now()}`, { signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error(String(r.status));
    const suo = principale(await r.text());
    return Boolean(mio && suo && mio !== suo);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Quando si tira giù la pagina: controlla notizie o sondaggi della schermata, dati del Parlamento
 * e versione del sito. Se c'è qualcosa di nuovo nel sito o nei dati, la pagina si ricarica da sola.
 */
export async function aggiornaTutto(dellaPagina?: () => unknown): Promise<boolean> {
  const [dati, sito] = await Promise.allSettled([
    scaricaDatiNuovi(true),
    Platform.OS === 'web' ? sitoNuovo() : Promise.resolve(false),
    Promise.resolve(dellaPagina?.()),
  ]);
  const datiNuovi = dati.status === 'fulfilled' && dati.value;
  if (Platform.OS === 'web' && (datiNuovi || (sito.status === 'fulfilled' && sito.value))) {
    window.location.reload();
    return true;
  }
  if (datiNuovi) alDatiNuovi.forEach((f) => f());
  return sito.status === 'fulfilled';
}
