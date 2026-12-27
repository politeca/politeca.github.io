import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { T } from '@/components/ui';
import { C } from '@/theme';

// Solo sul sito: invita ad aggiungere Politeca alla schermata Home.
// Non compare se è già aperta dall'icona sulla Home, né dopo che l'utente l'ha chiusa.
const CHIAVE = 'politeca:banner-home:v1';

type EventoInstalla = Event & { prompt: () => Promise<void> };

export function InstallaBanner() {
  const [visibile, setVisibile] = useState(false);
  const [ios, setIos] = useState(false);
  const [dentroApp, setDentroApp] = useState(false);
  const [evento, setEvento] = useState<EventoInstalla | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const giaInstallata = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
    let chiuso = false;
    try { chiuso = localStorage.getItem(CHIAVE) === '1'; } catch { /* storage non disponibile */ }
    if (giaInstallata || chiuso) return;
    const ua = navigator.userAgent;
    const telefono = /iphone|ipad|ipod|android/i.test(ua);
    setIos(/iphone|ipad|ipod/i.test(ua));
    // Aperto dentro TikTok, Instagram, Facebook…: da lì non si può aggiungere alla Home.
    setDentroApp(/musical_ly|bytedance|tiktok|instagram|fban|fbav|fb_iab|snapchat|linkedinapp/i.test(ua));
    const t = setTimeout(() => setVisibile(telefono), 2500);
    const prendi = (e: Event) => { e.preventDefault(); setEvento(e as EventoInstalla); };
    window.addEventListener('beforeinstallprompt', prendi);
    return () => { clearTimeout(t); window.removeEventListener('beforeinstallprompt', prendi); };
  }, []);

  if (!visibile) return null;
  const chiudi = () => { setVisibile(false); try { localStorage.setItem(CHIAVE, '1'); } catch { /* niente */ } };

  return (
    <View style={{ position: 'absolute', left: 12, right: 12, bottom: 'calc(max(14px, var(--basso, 0px) - 8px) + 82px)' as unknown as number, maxWidth: 520, marginHorizontal: 'auto', zIndex: 50, backgroundColor: C.card2, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(250,204,21,0.35)', padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 24 }}>
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' }}>
        <Feather name="plus-square" size={22} color={C.navy} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T size={14} weight="bold">{dentroApp ? 'Tieni Politeca sul telefono' : 'Aggiungi Politeca alla Home'}</T>
        {dentroApp ? (
          <T size={12} color={C.greyLight}>Tocca <T size={12} weight="bold">⋯</T> in alto e scegli <T size={12} weight="bold">Apri nel browser</T>: da lì puoi aggiungerla alla schermata Home.</T>
        ) : ios ? (
          <T size={12} color={C.greyLight}>Tocca <T size={12} weight="bold">Condividi</T> (se non lo vedi, è nel menu <T size={12} weight="bold">⋯</T>), poi <T size={12} weight="bold">Aggiungi alla schermata Home</T>.</T>
        ) : evento ? (
          <T size={12} color={C.greyLight}>La apri come un'app, a tutto schermo.</T>
        ) : (
          <T size={12} color={C.greyLight}>Apri il menu ⋮ del browser e scegli <T size={12} weight="bold">Aggiungi a schermata Home</T>.</T>
        )}
      </View>
      {evento && !dentroApp ? (
        <Pressable accessibilityRole="button" onPress={async () => { await evento.prompt(); chiudi(); }} style={{ backgroundColor: C.yellow, borderRadius: 12, paddingHorizontal: 14, height: 40, justifyContent: 'center' }}>
          <T size={13} weight="bold" color={C.navy}>Installa</T>
        </Pressable>
      ) : null}
      <Pressable accessibilityLabel="Chiudi" onPress={chiudi} hitSlop={10} style={{ padding: 4 }}>
        <Feather name="x" size={18} color={C.grey} />
      </Pressable>
    </View>
  );
}
