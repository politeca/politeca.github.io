import Feather from '@expo/vector-icons/Feather';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C } from '@/theme';
import { T } from './ui';

const SCATTO = 70; // quanto bisogna tirare (in punti) perché parta
const MAX = 100;

type Fase = 'ferma' | 'tira' | 'pronta' | 'gira' | 'fatto' | 'errore';
const TESTO: Record<Fase, string> = { ferma: '', tira: 'Tira per aggiornare', pronta: 'Lascia per aggiornare', gira: 'Aggiorno…', fatto: 'Aggiornato', errore: 'Nessuna connessione' };

/**
 * Sul sito il gesto "tira giù per aggiornare" non esiste (nemmeno aprendo Politeca dalla schermata Home):
 * qui lo aggiungiamo ascoltando il dito sulla pagina. Parte solo se si è già in cima.
 */
export function TiraPerAggiornare({ nodo, azione }: { nodo: () => HTMLElement | null; azione: () => Promise<boolean> }) {
  const [fase, setFase] = useState<Fase>('ferma');
  const [y, setY] = useState(0);
  const alto = useSafeAreaInsets().top; // sotto la tacca dell'iPhone
  const fai = useRef(azione);
  useEffect(() => { fai.current = azione; });

  useEffect(() => {
    const el = nodo();
    if (!el) return;
    // Spegne il "tira e ricarica" del browser, che altrimenti si sommerebbe al nostro.
    el.style.overscrollBehaviorY = 'none';
    document.documentElement.style.overscrollBehaviorY = 'none';
    let x0 = 0, y0 = 0, tirata = 0, attiva = false, occupata = false, vivo = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const giu = (e: TouchEvent) => {
      attiva = !occupata && e.touches.length === 1 && el.scrollTop <= 0;
      tirata = 0;
      if (attiva) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }
    };
    const muovi = (e: TouchEvent) => {
      if (!attiva) return;
      const dx = Math.abs(e.touches[0].clientX - x0);
      const dy = e.touches[0].clientY - y0;
      if (e.touches.length > 1 || el.scrollTop > 0 || dy < -5 || (tirata === 0 && dx > 10 && dx > dy)) {
        attiva = false; tirata = 0; setFase('ferma'); setY(0);
        return;
      }
      if (dy < 10) { if (tirata) { tirata = 0; setFase('ferma'); setY(0); } return; }
      tirata = Math.min(MAX, (dy - 10) * 0.55);
      setY(tirata);
      setFase(tirata >= SCATTO ? 'pronta' : 'tira');
    };
    const su = () => {
      if (!attiva) return;
      attiva = false;
      if (tirata < SCATTO) { setFase('ferma'); setY(0); return; }
      occupata = true;
      setFase('gira'); setY(SCATTO);
      // Almeno mezzo secondo, altrimenti non si capisce che è successo qualcosa.
      Promise.all([fai.current().catch(() => false), new Promise((r) => setTimeout(r, 500))]).then(([ok]) => {
        occupata = false;
        if (!vivo) return;
        setFase(ok ? 'fatto' : 'errore');
        timer = setTimeout(() => { setFase('ferma'); setY(0); }, ok ? 900 : 1800);
      });
    };
    const annulla = () => { if (attiva) { attiva = false; setFase('ferma'); setY(0); } };
    el.addEventListener('touchstart', giu, { passive: true });
    el.addEventListener('touchmove', muovi, { passive: true });
    el.addEventListener('touchend', su);
    el.addEventListener('touchcancel', annulla);
    return () => {
      vivo = false;
      clearTimeout(timer);
      el.removeEventListener('touchstart', giu);
      el.removeEventListener('touchmove', muovi);
      el.removeEventListener('touchend', su);
      el.removeEventListener('touchcancel', annulla);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fase === 'ferma') return null;
  return (
    <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', top: alto, left: 0, right: 0, alignItems: 'center', zIndex: 20, transform: [{ translateY: y - 44 }], opacity: Math.min(1, y / 40) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: C.card, borderWidth: 1, borderColor: fase === 'pronta' ? C.yellow : C.line }}>
        {fase === 'gira' ? <ActivityIndicator size="small" color={C.yellow} /> : (
          <View style={{ transform: [{ rotate: fase === 'pronta' ? '180deg' : '0deg' }] }}>
            <Feather name={fase === 'fatto' ? 'check' : fase === 'errore' ? 'wifi-off' : 'arrow-down'} size={16} color={fase === 'errore' ? C.coral : C.yellow} />
          </View>
        )}
        <T size={12} weight="xbold">{TESTO[fase]}</T>
      </View>
    </View>
  );
}
