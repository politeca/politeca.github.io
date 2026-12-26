// Condivisione di una pagina: menu del telefono quando c'è, altrimenti copia il link.
import { Platform, Share } from 'react-native';

import { SITO } from '@/config';

/** Restituisce 'copiato' quando ha potuto solo copiare il link. */
export async function condividi(testo: string, percorso: string): Promise<'fatto' | 'copiato' | 'no'> {
  const url = `${SITO}${percorso}`;
  if (Platform.OS !== 'web') {
    await Share.share({ message: `${testo}\n${url}` });
    return 'fatto';
  }
  const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string; url?: string }) => Promise<void> };
  if (nav.share) {
    try { await nav.share({ title: 'Politeca', text: testo, url }); return 'fatto'; } catch (e) {
      if ((e as Error).name === 'AbortError') return 'no'; // l'utente ha chiuso il menu
    }
  }
  try { await nav.clipboard.writeText(`${testo}\n${url}`); return 'copiato'; } catch { return 'no'; }
}
