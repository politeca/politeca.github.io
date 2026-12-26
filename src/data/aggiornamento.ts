import AsyncStorage from '@react-native-async-storage/async-storage';

import { URL_DATI, URL_VERSIONE } from '@/config';
import { AGGIORNATO, type DatiParlamento, impostaDati } from '@/data/parlamento';

const CHIAVE = 'politeca:dati:v1';
const PAUSA = 15 * 60 * 1000; // non ricontrolliamo il server più spesso di così
let ultimoControllo = 0;

const piuRecente = (data?: string | null) => Boolean(data && (!AGGIORNATO || data > AGGIORNATO));
const valido = (d: unknown): d is DatiParlamento =>
  typeof d === 'object' && d !== null && 'aggiornato' in d && Boolean((d as DatiParlamento).camera || (d as DatiParlamento).senato);

/** All'avvio: se sul telefono ci sono dati più nuovi di quelli inclusi nell'app, usa quelli. */
export async function caricaDatiSalvati() {
  try {
    const t = await AsyncStorage.getItem(CHIAVE);
    const d = t ? JSON.parse(t) : null;
    if (valido(d) && piuRecente(d.aggiornato)) impostaDati(d);
  } catch {
    // dati salvati illeggibili: restano quelli inclusi
  }
}

async function scarica(url: string, ms: number) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    return r.ok ? await r.json() : null;
  } finally {
    clearTimeout(timer);
  }
}

/** Chiede al server se ci sono dati più nuovi (poche lettere) e solo in quel caso li scarica tutti. */
export async function scaricaDatiNuovi(forza = false): Promise<boolean> {
  if (!URL_DATI || (!forza && Date.now() - ultimoControllo < PAUSA)) return false;
  ultimoControllo = Date.now();
  try {
    const versione = await scarica(`${URL_VERSIONE}?t=${Date.now()}`, 10000);
    if (!piuRecente(versione?.aggiornato)) return false;
    const d = await scarica(`${URL_DATI}?v=${encodeURIComponent(versione.aggiornato)}`, 30000);
    if (!valido(d) || !piuRecente(d.aggiornato)) return false;
    impostaDati(d);
    await AsyncStorage.setItem(CHIAVE, JSON.stringify(d)).catch(() => {});
    return true;
  } catch {
    ultimoControllo = 0; // senza rete: riprova alla prossima occasione
    return false;
  }
}
