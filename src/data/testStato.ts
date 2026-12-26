// Risposte del test: restano solo sul telefono.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PROPOSTE } from './test';

const CHIAVE = 'politeca:test:v1';
export let risposteTest: (number | null)[] = PROPOSTE.map(() => null);

export async function caricaRisposte() {
  try {
    const raw = await AsyncStorage.getItem(CHIAVE);
    if (raw) {
      const r = JSON.parse(raw);
      if (Array.isArray(r) && r.length === PROPOSTE.length) risposteTest = r;
    }
  } catch {}
  return risposteTest;
}
const CHIAVE_PUNTO = 'politeca:test:punto:v1';
/** A quale domanda sei arrivato: null = test non iniziato o già finito. */
export async function caricaPunto(): Promise<number | null> {
  try {
    const n = Number(await AsyncStorage.getItem(CHIAVE_PUNTO));
    return n > 0 && n < PROPOSTE.length ? n : null;
  } catch { return null; }
}
export function salvaRisposte(r: (number | null)[], punto: number | null) {
  risposteTest = r;
  AsyncStorage.setItem(CHIAVE, JSON.stringify(r)).catch(() => {});
  (punto === null ? AsyncStorage.removeItem(CHIAVE_PUNTO) : AsyncStorage.setItem(CHIAVE_PUNTO, String(punto))).catch(() => {});
}
/** Cancella tutto dal dispositivo (tasto nel risultato). */
export function cancellaRisposte() {
  risposteTest = PROPOSTE.map(() => null);
  AsyncStorage.removeItem(CHIAVE).catch(() => {});
  AsyncStorage.removeItem(CHIAVE_PUNTO).catch(() => {});
}
