// Colore e visibilità del menu in basso: li decide la pagina che si sta guardando.
import { useSyncExternalStore } from 'react';

import type { Fondo } from '@/theme';

type Stato = { fondo: Fondo; visibile: boolean };
let stato: Stato = { fondo: 'notte', visibile: true };
const ascolta = new Set<() => void>();

export function impostaMenu(fondo: Fondo, visibile: boolean) {
  if (stato.fondo === fondo && stato.visibile === visibile) return;
  stato = { fondo, visibile };
  ascolta.forEach((f) => f());
}
const iscrivi = (f: () => void) => { ascolta.add(f); return () => { ascolta.delete(f); }; };
export const useMenu = () => useSyncExternalStore(iscrivi, () => stato, () => stato);
