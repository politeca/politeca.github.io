// "Segui": politici e leggi che segui, salvati sul telefono (niente account, niente server).
// Ricordiamo anche com'erano l'ultima volta che hai aperto la pagina Seguiti, per mostrarti le novità.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { VOTI_SENATO, trovaLegge, trovaMembro } from '@/data/parlamento';

const CHIAVE = 'politeca:seguiti:v1';
type Vista = { titolo: string; fase: string; stato: string };
type Seguiti = { politici: string[]; leggi: string[]; visteLeggi: Record<string, Vista>; ultimoVoto: string | null };

const VUOTO: Seguiti = { politici: [], leggi: [], visteLeggi: {}, ultimoVoto: null };
let stato: Seguiti = VUOTO;
let caricato = false;
const ascoltatori = new Set<(s: Seguiti) => void>();
const lista = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y) => typeof y === 'string') : []);

async function carica() {
  if (caricato) return;
  caricato = true;
  try {
    const raw = await AsyncStorage.getItem(CHIAVE);
    if (raw) { const j = JSON.parse(raw); stato = { ...VUOTO, ...j, politici: lista(j.politici), leggi: lista(j.leggi) }; }
  } catch { /* salvataggio illeggibile: si riparte da zero */ }
  ascoltatori.forEach((f) => f(stato));
}

function salva(nuovo: Seguiti) {
  stato = nuovo;
  ascoltatori.forEach((f) => f(stato));
  AsyncStorage.setItem(CHIAVE, JSON.stringify(stato)).catch(() => {});
}

const vistaDi = (id: string): Record<string, Vista> => {
  const l = trovaLegge(id);
  return l ? { [id]: { titolo: l.titolo, fase: l.fase, stato: l.stato } } : {};
};

/** Leggi che hanno cambiato stato e votazioni nuove dall'ultima visita alla pagina Seguiti. */
function novitaDi(s: Seguiti) {
  const leggi = s.leggi.filter((id) => { const l = trovaLegge(id); const v = s.visteLeggi[id]; return Boolean(l && v && (l.stato !== v.stato || l.fase !== v.fase)); });
  const segueSenatori = s.politici.some((id) => trovaMembro(id)?.voti);
  const i = s.ultimoVoto ? VOTI_SENATO.findIndex((v) => v.id === s.ultimoVoto) : -1;
  return { leggi, voti: segueSenatori && i > 0 ? i : 0 };
}

export function useSeguiti() {
  const [s, setS] = useState(stato);
  useEffect(() => {
    ascoltatori.add(setS);
    carica();
    setS(stato);
    return () => { ascoltatori.delete(setS); };
  }, []);
  const novita = novitaDi(s);
  return {
    ...s,
    novita,
    quanteNovita: novita.leggi.length + novita.voti,
    seguePolitico: (id: string) => s.politici.includes(id),
    segueLegge: (id: string) => s.leggi.includes(id),
    alternaPolitico: (id: string) => {
      const via = stato.politici.includes(id);
      salva({ ...stato, politici: via ? stato.politici.filter((x) => x !== id) : [...stato.politici, id], ultimoVoto: stato.ultimoVoto ?? VOTI_SENATO[0]?.id ?? null });
    },
    alternaLegge: (id: string) => {
      const via = stato.leggi.includes(id);
      salva({ ...stato, leggi: via ? stato.leggi.filter((x) => x !== id) : [...stato.leggi, id], visteLeggi: { ...stato.visteLeggi, ...vistaDi(id) } });
    },
    /** Da chiamare quando l'utente ha visto la pagina Seguiti. */
    segnaVisto: () => {
      const viste = { ...stato.visteLeggi };
      for (const id of stato.leggi) Object.assign(viste, vistaDi(id));
      salva({ ...stato, visteLeggi: viste, ultimoVoto: VOTI_SENATO[0]?.id ?? stato.ultimoVoto });
    },
  };
}
