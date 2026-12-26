// Foto dei politici: i file messi in public/foto con il nome "nome-cognome.jpg". Senza foto si vedono le iniziali.
import { useSyncExternalStore } from 'react';

import { SITO, URL_FOTO } from '@/config';

const chiave = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
let elenco = new Map<string, string>();
let chiesto = false;
const ascolta = new Set<() => void>();

function iscrivi(f: () => void) {
  ascolta.add(f);
  if (!chiesto) {
    chiesto = true;
    fetch(URL_FOTO).then((r) => (r.ok ? r.json() : [])).then((l: unknown) => {
      if (!Array.isArray(l) || !l.length) return;
      elenco = new Map(l.map((x) => [chiave(String(x).replace(/\.\w+$/, '')), `${SITO}/foto/${encodeURIComponent(String(x))}`]));
      ascolta.forEach((g) => g());
    }).catch(() => { chiesto = false; });
  }
  return () => { ascolta.delete(f); };
}
export const useFoto = (nome?: string) => { const m = useSyncExternalStore(iscrivi, () => elenco, () => elenco); return nome ? m.get(chiave(nome)) : undefined; };
