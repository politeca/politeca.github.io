// Passaggio morbido tra le pagine del sito. Il browser "fotografa" la pagina di prima, aspetta che quella
// nuova sia pronta e poi le anima insieme (gli stili sono in scripts/prepara-web.mjs): niente schermo vuoto in mezzo.
// Nell'app vera ci pensa già il telefono.
import { router } from 'expo-router';
import { Platform } from 'react-native';

type Verso = 'avanti' | 'indietro' | 'sezione';
type Transizione = { finished: Promise<void>; ready: Promise<void>; updateCallbackDone: Promise<void> };
type Documento = Document & { startViewTransition?: (f: () => Promise<void>) => Transizione };

const ATTESA_MAX = 600; // oltre questo tempo si cambia pagina comunque
let inAttesa: { verso: Verso; pronta: () => void } | null = null;

/** Da chiamare quando una schermata nuova è comparsa. */
export function schermataPronta() { inAttesa?.pronta(); }
/** Da chiamare quando cambia l'indirizzo: tornando indietro la schermata esiste già, andando avanti si aspetta quella nuova. */
export function indirizzoCambiato() {
  const a = inAttesa;
  if (a) setTimeout(a.pronta, a.verso === 'avanti' ? 250 : 0);
}

export function conTransizione(verso: Verso, cambia: () => void) {
  const doc = Platform.OS === 'web' ? (document as Documento) : null;
  if (!doc?.startViewTransition || inAttesa || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { cambia(); return; }
  doc.documentElement.dataset.verso = verso;
  const t = doc.startViewTransition(() => new Promise<void>((ok) => {
    const mia = { verso, pronta: () => { if (inAttesa === mia) inAttesa = null; ok(); } };
    inAttesa = mia;
    setTimeout(mia.pronta, ATTESA_MAX);
    cambia();
  }));
  // Se il browser salta l'animazione (per esempio perché cambi app) la pagina cambia lo stesso.
  for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {});
}

type Metodo = ((...a: unknown[]) => void) & { animato?: true };
/**
 * Da qui in poi ogni router.push/replace/back del sito passa con l'animazione. Expo Router collega questi
 * comandi solo dopo la prima comparsa della pagina (e può ricollegarli): per questo si può chiamare più volte.
 */
export function attivaTransizioni() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const r = router as unknown as Record<string, Metodo>;
  for (const [nome, verso] of [['push', 'avanti'], ['replace', 'avanti'], ['back', 'indietro'], ['dismissTo', 'indietro']] as const) {
    const originale = r[nome];
    if (typeof originale !== 'function' || originale.animato) continue;
    const nuovo: Metodo = (...a) => conTransizione(verso, () => originale(...a));
    nuovo.animato = true;
    r[nome] = nuovo;
  }
}
