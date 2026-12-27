import { router, usePathname, type Href } from 'expo-router';
import { Platform, Pressable, View, useWindowDimensions, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMenu } from '@/menuStato';
import { C, LARGHEZZA_MAX, SFONDO, eScuro, type Fondo } from '@/theme';
import { conTransizione } from '@/transizioni';
import { Su, T, alCambioSezione, alToccoSezione } from './ui';

const VOCI: { nome: string; href: string; anche: RegExp }[] = [
  { nome: 'Oggi', href: '/', anche: /^\/?$/ },
  { nome: 'Leggi', href: '/leggi', anche: /^\/(leggi|legge|spiegat)/ },
  { nome: 'Parlamento', href: '/parlamento', anche: /^\/(parlamento|voto|politic|confronto|tuo-parlamentare)/ },
  { nome: 'Notizie', href: '/notizie', anche: /^\/notizie/ },
  { nome: 'Altro', href: '/altro', anche: /./ },
];

/** Il menu in basso: è uno solo e resta fermo mentre le pagine cambiano. */
export function Menu() {
  const percorso = usePathname();
  const { fondo, visibile } = useMenu();
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  if (!visibile) return null;
  // Bianco sui fondi scuri e sul corallo, blu notte su bianco e giallo.
  const mio: Fondo = eScuro(fondo) || fondo === 'corallo' ? 'chiaro' : 'notte';
  const acceso: Fondo = mio === 'chiaro' ? 'notte' : 'giallo';
  const attiva = VOCI.findIndex((v) => v.anche.test(percorso));

  const vai = (href: string) => {
    if (percorso === href) { alToccoSezione.forEach((f) => f()); return; }
    conTransizione('sezione', () => { alCambioSezione.forEach((f) => f()); router.dismissTo(href as Href); });
  };
  const web = Platform.OS === 'web'
    ? ({ bottom: 'max(16px, calc(var(--basso, 0px) - 6px))', viewTransitionName: 'menu' } as unknown as ViewStyle)
    : { bottom: Math.max(16, bottom - 6) };

  return (
    <View pointerEvents="box-none" style={[{ position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16, zIndex: 40 }, web]}>
      <Su value={mio}>
        <View accessibilityRole="tablist" style={{ width: '100%', maxWidth: LARGHEZZA_MAX - 32, height: 68, borderRadius: 34, padding: 7, flexDirection: 'row', backgroundColor: SFONDO[mio], boxShadow: `0px 0px 0px 7px ${SFONDO[fondo]}` }}>
          {VOCI.map((v, i) => {
            const on = i === attiva;
            return (
              <Su key={v.nome} value={on ? acceso : mio}>
                <Pressable onPress={() => vai(v.href)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flexGrow: 1, flexBasis: 'auto', paddingHorizontal: 2, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? SFONDO[acceso] : 'transparent' }}>
                  <T size={width < 350 ? 11 : 13} weight="xbold" color={C.white} lines={1}>{v.nome}</T>
                </Pressable>
              </Su>
            );
          })}
        </View>
      </Su>
    </View>
  );
}
