// Un file per volta: importando tutto il pacchetto, nell'app finirebbero anche i caratteri che non usiamo.
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold';
import { Unbounded_700Bold } from '@expo-google-fonts/unbounded/700Bold';
import { Unbounded_800ExtraBold } from '@expo-google-fonts/unbounded/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, Platform, View } from 'react-native';

import { InstallaBanner } from '@/components/InstallaBanner';
import { Menu } from '@/components/Menu';
import { caricaDatiSalvati, scaricaDatiNuovi } from '@/data/aggiornamento';
import { alDatiNuovi } from '@/data/aggiornaTutto';
import { C } from '@/theme';
import { attivaTransizioni, indirizzoCambiato } from '@/transizioni';

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold, Unbounded_700Bold, Unbounded_800ExtraBold });
  const [pronto, setPronto] = useState(false);
  const [versione, setVersione] = useState(0);
  const [inAttesa, setInAttesa] = useState(false);
  const percorso = usePathname();

  useEffect(() => {
    indirizzoCambiato();
    const t = setTimeout(attivaTransizioni, 0);
    return () => clearTimeout(t);
  }, [percorso, loaded, pronto]);

  // Sito: conta le pagine viste (contatore senza cookie, attivo solo se configurato in src/config.ts).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const w = window as unknown as { goatcounter?: { count: (o: object) => void } };
    const conta = () => {
      const home = window.matchMedia?.('(display-mode: standalone)').matches;
      w.goatcounter?.count({ path: percorso || '/', title: home ? 'app dalla Home' : 'sito' });
      try {
        if (home && !sessionStorage.getItem('politeca:home')) {
          sessionStorage.setItem('politeca:home', '1');
          w.goatcounter?.count({ path: 'aperta-dalla-home', event: true });
        }
      } catch { /* memoria del browser bloccata */ }
    };
    if (w.goatcounter) conta(); else { const t = setTimeout(conta, 1500); return () => clearTimeout(t); }
  }, [percorso]);

  useEffect(() => {
    caricaDatiSalvati().finally(() => setPronto(true));
    const controlla = () => scaricaDatiNuovi().then((nuovi) => { if (nuovi) setInAttesa(true); });
    controlla();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') controlla(); });
    const nuovi = () => setInAttesa(true);
    alDatiNuovi.add(nuovi);
    return () => { sub.remove(); alDatiNuovi.delete(nuovi); };
  }, []);

  // I dati nuovi si vedono subito se sei nella pagina Oggi; altrimenti aspettiamo che ci torni,
  // per non riportarti all'inizio mentre stai leggendo o facendo il test.
  useEffect(() => {
    if (inAttesa && (percorso === '/' || percorso === '')) { setInAttesa(false); setVersione((v) => v + 1); }
  }, [inAttesa, percorso]);

  // Finché font e dati non sono pronti mostriamo solo lo sfondo, per evitare il "salto" dei testi.
  if (!loaded || !pronto) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <>
      <StatusBar style="light" />
      {Platform.OS === 'web' ? <InstallaBanner /> : null}
      <Stack key={versione} screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }} />
      <Menu />
    </>
  );
}
