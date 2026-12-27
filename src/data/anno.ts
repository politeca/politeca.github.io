// "Il 2026 al Senato": i numeri si calcolano dai voti ufficiali, quindi si aggiornano da soli fino a fine anno.
import { VOTI_SENATO, type VotoFinale } from './parlamento';

export const ANNO = '2026';
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export type Riepilogo = {
  voti: number; giornate: number; ultimo: string;
  mesi: number[]; mesePieno: string; massimoMese: number;
  fiducie: number; decreti: number;
  combattuto: VotoFinale; distacco: number;
  concorde: VotoFinale | null; senzaNo: number;
};

export function riepilogoAnno(): Riepilogo | null {
  const v = VOTI_SENATO.filter((x) => x.data.startsWith(ANNO) && x.tipo !== 'sfiducia');
  if (v.length < 10) return null;
  const mesi = MESI.map((_, i) => v.filter((x) => Number(x.data.slice(5, 7)) === i + 1).length);
  const massimoMese = Math.max(...mesi);
  const distanza = (x: VotoFinale) => Math.abs(x.favorevoli - x.contrari);
  const combattuto = [...v].sort((a, b) => distanza(a) - distanza(b))[0];
  const senza = v.filter((x) => x.contrari === 0);
  return {
    voti: v.length, giornate: new Set(v.map((x) => x.data)).size, ultimo: v.map((x) => x.data).sort().at(-1)!,
    mesi, massimoMese, mesePieno: MESI.filter((_, i) => mesi[i] === massimoMese).join(' e '),
    fiducie: v.filter((x) => x.tipo === 'fiducia').length,
    decreti: v.filter((x) => /^decreto-legge/i.test(x.titolo) || /^conversione in legge/i.test(x.titoloCompleto ?? '')).length,
    combattuto, distacco: distanza(combattuto),
    concorde: senza.sort((a, b) => b.favorevoli - a.favorevoli)[0] ?? null, senzaNo: senza.length,
  };
}
