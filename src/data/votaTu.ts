// "Vota tu": i voti veri del Senato riproposti come domande. Le risposte restano solo su questo dispositivo.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';

import { VOTI_SENATO, dettaglioVoto, type VotoFinale } from './parlamento';
import { SPIEGAZIONI, breveDi } from './spiegazioni';

export type Scelta = 'si' | 'no' | 'ast';
export type Quesito = { voto: VotoFinale; titolo: string; punti: string[] };

const CHIAVE = 'politeca:vota:v1';
// Un punto che racconta com'è finita toglierebbe il gusto (e condizionerebbe la risposta).
const SVELA = /ha approvat|approvata (in via )?definitiv|è diventat|ha votato/i;

let fatti: VotoFinale[] | null = null;
let elenco: Quesito[] = [];
/**
 * Le leggi votate al Senato per cui abbiamo una spiegazione. Prima quelle su cui l'Aula si è divisa
 * (almeno un voto su cinque contrario), poi le altre; dentro ogni gruppo, dalla più recente.
 * I voti di fiducia non ci sono: lì si vota anche il Governo, non solo il testo.
 */
export function quesiti(): Quesito[] {
  if (fatti === VOTI_SENATO) return elenco;
  fatti = VOTI_SENATO;
  const viste = new Set<string>();
  const tutti: Quesito[] = [];
  for (const v of VOTI_SENATO) {
    if (v.tipo !== 'finale' || !v.ddl || viste.has(v.ddl)) continue;
    const sp = SPIEGAZIONI.find((x) => x.ddl === v.ddl);
    const b = breveDi(v.ddl);
    if (!sp && !b) continue;
    viste.add(v.ddl);
    tutti.push({ voto: v, titolo: sp ? sp.titolo : b!.b.replace(/\.$/, ''), punti: (sp ? [sp.inBreve.split(/(?<=\.) /)[0], ...sp.punti] : b!.p).filter((p) => !SVELA.test(p)).slice(0, 3) });
  }
  const diviso = (q: Quesito) => q.voto.contrari >= (q.voto.favorevoli + q.voto.contrari + q.voto.astenuti) / 5;
  elenco = [...tutti.filter(diviso), ...tutti.filter((q) => !diviso(q))];
  return elenco;
}

let scelte: Record<string, Scelta> = {};
let caricate = false;
const ascolta = new Set<() => void>();
const avvisa = () => ascolta.forEach((f) => f());
const salva = () => { AsyncStorage.setItem(CHIAVE, JSON.stringify(scelte)).catch(() => {}); };

export function scegli(id: string, s: Scelta | null) {
  const nuove = { ...scelte };
  if (s) nuove[id] = s; else delete nuove[id];
  scelte = nuove;
  salva(); avvisa();
}
export function cancellaScelte() { scelte = {}; AsyncStorage.removeItem(CHIAVE).catch(() => {}); avvisa(); }

/** Le scelte fatte finora, più la prossima legge ancora da votare. */
export function useVotaTu() {
  const mie = useSyncExternalStore((f) => { ascolta.add(f); return () => { ascolta.delete(f); }; }, () => scelte, () => scelte);
  useEffect(() => {
    if (caricate) return;
    caricate = true;
    AsyncStorage.getItem(CHIAVE).then((t) => {
      const r = t ? JSON.parse(t) : null;
      if (r && typeof r === 'object') { scelte = { ...r, ...scelte }; avvisa(); }
    }).catch(() => {});
  }, []);
  const tutte = quesiti();
  return { tutte, mie, prossima: tutte.find((q) => !mie[q.voto.id]) ?? null, fatte: tutte.filter((q) => mie[q.voto.id]).length };
}

/** Quante volte hai scelto come il Senato e come la maggioranza di ogni gruppo. */
export function bilancio(mie: Record<string, Scelta>) {
  const conta = new Map<string, { nome: string; uguali: number; su: number }>();
  let fatte = 0; let comeSenato = 0;
  for (const { voto } of quesiti()) {
    const mia = mie[voto.id];
    if (!mia) continue;
    fatte++;
    // Il Senato approva con la maggioranza dei sì: chi ha detto sì ha scelto come l'Aula.
    if ((mia === 'si') === (voto.favorevoli > voto.contrari) && mia !== 'ast') comeSenato++;
    for (const { gruppo, conta: c } of dettaglioVoto(voto.id).perGruppo) {
      const max = Math.max(c['SÌ'], c.NO, c.ASTENUTO);
      if (!max || [c['SÌ'], c.NO, c.ASTENUTO].filter((x) => x === max).length > 1) continue; // gruppo diviso a metà
      const suo: Scelta = c['SÌ'] === max ? 'si' : c.NO === max ? 'no' : 'ast';
      const r = conta.get(gruppo.nome) ?? { nome: gruppo.nome, uguali: 0, su: 0 };
      r.su++; if (suo === mia) r.uguali++;
      conta.set(gruppo.nome, r);
    }
  }
  return { fatte, comeSenato, gruppi: [...conta.values()].sort((a, b) => b.uguali / b.su - a.uguali / a.su) };
}
