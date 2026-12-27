// Colori e font di Politeca: blocchi di colore pieno, blu notte, giallo e corallo.
export const C = {
  bg: '#0F172A',
  card: '#26334D',
  card2: '#26334D',
  line: '#3A4967',
  /** Riga sottile tra due voci: si vede sia sul chiaro sia sullo scuro. */
  hair: 'rgba(130,147,176,0.38)',
  white: '#F8FAFC',
  grigio: '#E2E8F0',
  grey: '#B6C2D4',
  greyLight: '#CBD5E1',
  yellow: '#FACC15',
  coral: '#FB7185',
  sky: '#38BDF8',
  violet: '#A78BFA',
  teal: '#2DD4BF',
  navy: '#0F172A',
  assente: '#3A4967',
};

/**
 * I colori su cui si può scrivere. Ogni pagina e ogni riquadro dichiara il suo: testi, icone, tasti e filtri
 * si adattano da soli (vedi tinta), così lo stesso componente si legge bene ovunque.
 */
export type Fondo = 'notte' | 'blu' | 'chiaro' | 'grigio' | 'giallo' | 'corallo';
export const SFONDO: Record<Fondo, string> = { notte: C.bg, blu: C.card, chiaro: C.white, grigio: C.grigio, giallo: C.yellow, corallo: C.coral };
export const eScuro = (f: Fondo) => f === 'notte' || f === 'blu';
/** Il colore dei riquadri, dei filtri e dei tasti secondari appoggiati su un fondo. */
export const SOPRA: Record<Fondo, Fondo> = { notte: 'blu', blu: 'notte', chiaro: 'grigio', grigio: 'chiaro', giallo: 'chiaro', corallo: 'chiaro' };

/** Da un colore di sfondo al fondo corrispondente (null se è trasparente o sconosciuto). */
export function fondoDi(colore: unknown): Fondo | null {
  switch (colore) {
    case C.bg: return 'notte';
    case C.card: case C.line: return 'blu';
    case C.white: return 'chiaro';
    case C.grigio: case C.greyLight: return 'grigio';
    case C.yellow: case C.teal: case C.sky: return 'giallo';
    case C.coral: return 'corallo';
    default: return null;
  }
}

// Versioni più scure, leggibili su bianco e grigio chiaro.
const SU_CHIARO: Record<string, string> = {
  [C.white]: C.navy, [C.grey]: '#475569', [C.greyLight]: '#334155', [C.yellow]: C.navy,
  [C.coral]: '#BE123C', [C.sky]: '#075985', [C.violet]: '#5B21B6', [C.teal]: '#115E59',
};
/** Il colore di un testo o di un'icona, corretto in base a dove si trova. */
export function tinta(colore: string, f: Fondo): string {
  if (eScuro(f)) return colore;
  if (f === 'giallo' || f === 'corallo') return C.navy;
  return SU_CHIARO[colore] ?? colore;
}

// Colori dei gruppi negli esempi (non legati a partiti reali).
export const GROUP_COLORS = [C.yellow, C.coral, C.sky, C.violet, C.teal, C.greyLight];

/** Larghezza massima dei contenuti: su tablet e computer l'app resta una colonna leggibile al centro. */
export const LARGHEZZA_MAX = 640;

export const F = {
  semi: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  xbold: 'Inter_800ExtraBold',
  display: 'Unbounded_800ExtraBold',
  displayBold: 'Unbounded_700Bold',
};
