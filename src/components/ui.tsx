import Feather from '@expo/vector-icons/Feather';
import { router, useNavigation, type Href } from 'expo-router';
import { useEffect, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Image, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { condividi } from '@/condividi';
import { aggiornaTutto } from '@/data/aggiornaTutto';
import { useFoto } from '@/data/foto';
import type { Presenze as DatiPresenze, VotoEspresso } from '@/data/parlamento';
import { C, F, LARGHEZZA_MAX } from '@/theme';
import { schermataPronta } from '@/transizioni';
import { TiraPerAggiornare } from './TiraPerAggiornare';

export type IconName = keyof typeof Feather.glyphMap;

/** Testo con il font di Politeca. */
export function T({ children, size = 14, weight = 'bold', color = C.white, style, lines, titolo }: {
  children: ReactNode; size?: number; weight?: keyof typeof F; color?: string; style?: StyleProp<TextStyle>; lines?: number; titolo?: boolean;
}) {
  return (
    <Text numberOfLines={lines} accessibilityRole={titolo ? 'header' : undefined} style={[{ fontFamily: F[weight], fontSize: size, color, lineHeight: Math.round(size * (weight.startsWith('display') ? 1.15 : 1.3)), letterSpacing: weight.startsWith('display') ? -0.4 : 0 }, style]}>
      {children}
    </Text>
  );
}

/** Chi vuole sapere che si sta cambiando sezione dalla barra in basso. */
export const alCambioSezione = new Set<() => void>();

// Sul sito la misura della tacca la dà il CSS (scripts/prepara-web.mjs): quella calcolata da
// react-native-safe-area-context nel browser resta a zero e la testata finirebbe sotto l'orario.
export const Bordo = (Platform.OS === 'web' ? View : SafeAreaView) as typeof SafeAreaView;
export const ALTO_WEB = Platform.OS === 'web' ? ({ paddingTop: 'var(--alto, 0px)' } as unknown as ViewStyle) : null;

/** Contenitore di ogni schermata: sfondo blu notte e scorrimento. */
export function Screen({ children, gap = 16, onRefresh, fissa }: {
  children: ReactNode; gap?: number;
  onRefresh?: () => unknown; // cosa riscaricare in questa pagina quando la si tira giù (oltre ai dati comuni)
  fissa?: boolean; // niente "tira per aggiornare": serve nel test e nel quiz, per non perdere le risposte
}) {
  const [gira, setGira] = useState(false);
  const aggiorna = () => aggiornaTutto(onRefresh);
  useLayoutEffect(() => { schermataPronta(); }, []);
  // Toccando un'icona della barra in basso si riparte sempre dall'inizio della pagina:
  // con uno scorrimento morbido se ci sei già sopra, subito se arrivi da un'altra sezione.
  const scorri = useRef<ComponentRef<typeof ScrollView>>(null);
  const nav = useNavigation();
  useEffect(() => {
    const eventi = nav as unknown as { addListener: (e: string, f: () => void) => () => void; isFocused: () => boolean };
    const via = eventi.addListener('tabPress', () => { if (eventi.isFocused()) scorri.current?.scrollTo({ y: 0, animated: true }); });
    // Si sta passando a un'altra sezione: riportiamo in cima questa prima che si nasconda.
    const esci = () => scorri.current?.scrollTo({ y: 0, animated: false });
    alCambioSezione.add(esci);
    return () => { via(); alCambioSezione.delete(esci); };
  }, [nav]);
  return (
    <Bordo {...(Platform.OS === 'web' ? {} : { edges: ['top'] as const })} style={[s.screen, ALTO_WEB]}>
      {Platform.OS === 'web' && !fissa ? <TiraPerAggiornare nodo={() => (scorri.current?.getScrollableNode?.() ?? null) as unknown as HTMLElement | null} azione={aggiorna} /> : null}
      <ScrollView
        ref={scorri}
        contentContainerStyle={[s.scroll, { gap }]}
        showsVerticalScrollIndicator={false}
        refreshControl={Platform.OS !== 'web' && !fissa ? <RefreshControl refreshing={gira} onRefresh={() => { setGira(true); aggiorna().finally(() => setGira(false)); }} tintColor={C.yellow} colors={[C.yellow]} /> : undefined}
      >
        {children}
      </ScrollView>
    </Bordo>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M18 8h44a32 32 0 0 1 0 64H36v20H18z" fill={C.white} />
      <Path d="M28 54V44a26 24 0 0 1 52 0v10z" fill={C.bg} />
      {[[40, 44], [47, 34], [54, 31], [61, 34], [68, 44]].map(([cx, cy]) => (
        <Circle key={cx} cx={cx} cy={cy} r={3.2} fill={C.yellow} />
      ))}
      <Path d="M18 92l18-18v18z" fill={C.coral} />
    </Svg>
  );
}

export function Badge({ label }: { label: string }) {
  return <Pill label={label} />;
}

export function Pill({ label, bg = C.yellow, color = C.navy, outline, style }: {
  label: string; bg?: string; color?: string; outline?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.pill, { backgroundColor: outline ? 'transparent' : bg, borderWidth: outline ? 1.5 : 0, borderColor: C.line }, style]}>
      <T size={10} weight="xbold" color={color}>{label}</T>
    </View>
  );
}

const STILE_VOTO: Record<VotoEspresso, [string, string]> = {
  'SÌ': [C.yellow, C.navy], NO: [C.coral, C.navy], ASTENUTO: [C.greyLight, C.navy],
  'IN MISSIONE': ['transparent', C.sky], PRESIEDEVA: ['transparent', C.greyLight], PRESENTE: ['transparent', C.greyLight],
  ASSENTE: ['transparent', C.grey], 'NON HA VOTATO': ['transparent', C.grey],
};
export function VotoPill({ voto }: { voto: VotoEspresso }) {
  const [bg, fg] = STILE_VOTO[voto];
  return <Pill label={voto === 'PRESENTE' ? 'PRESENTE, NON VOTA' : voto} bg={bg} color={fg} outline={bg === 'transparent'} />;
}

export function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={s.rowBetween}>
      <T size={26} weight="display" style={{ flexShrink: 1 }} titolo>{children}</T>
      {right}
    </View>
  );
}

export function Section({ title, link, onLink }: { title: string; link?: string; onLink?: () => void }) {
  return (
    <View style={s.rowBetween}>
      <T size={16} weight="displayBold" titolo style={{ flexShrink: 1 }}>{title}</T>
      {link ? <Pressable onPress={onLink} hitSlop={12} accessibilityRole="link"><T size={13} color={C.yellow}>{link}</T></Pressable> : null}
    </View>
  );
}

/** Riga in alto con la freccia per tornare indietro (e, se serve, il tasto Condividi). */
export function Back({ label = 'Indietro', right }: { label?: string; right?: ReactNode }) {
  return (
    <View style={s.rowBetween}>
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.back} accessibilityRole="button" accessibilityLabel="Torna indietro">
        <Feather name="chevron-left" size={22} color={C.white} />
        <T size={15}>{label}</T>
      </Pressable>
      {right}
    </View>
  );
}

export function Card({ children, style, onPress, padding = 16 }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; padding?: number }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.card, { padding, opacity: pressed ? 0.8 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, { padding }, style]}>{children}</View>;
}

/** Foto se c'è (cartella public/foto), altrimenti le iniziali. */
export function Avatar({ initials, ring = C.yellow, size = 40, nome }: { initials: string; ring?: string; size?: number; nome?: string }) {
  const foto = useFoto(nome);
  if (foto) return <Image source={{ uri: foto }} accessibilityLabel={nome} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: ring, backgroundColor: C.line }} />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: ring, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
      <T size={size > 50 ? 20 : 13} weight="xbold">{initials}</T>
    </View>
  );
}

export function PersonRow({ initials, ring, name, meta, right, href }: {
  initials: string; ring?: string; name: string; meta: string; right?: ReactNode; href: Href;
}) {
  return (
    <Card padding={12} onPress={() => router.push(href)} style={s.row}>
      <Avatar initials={initials} ring={ring} nome={name} />
      <View style={{ flex: 1 }}>
        <T size={14}>{name}</T>
        <T size={11} weight="semi" color={C.grey} lines={2}>{meta}</T>
      </View>
      {right}
    </Card>
  );
}

/** Presenze in una riga d'elenco. Se le missioni sono tante (per esempio per i ministri) lo diciamo, per non trarre in inganno. */
export function Presenze({ p }: { p: DatiPresenze | null }) {
  if (!p) return null;
  return (
    <View style={{ alignItems: 'flex-end' }}>
      <T size={14} weight="xbold" color={C.yellow}>{Math.round(p.presente)}%</T>
      <T size={10} weight="semi" color={C.grey}>presenze</T>
      {p.missione >= 20 ? <T size={10} weight="semi" color={C.sky}>{Math.round(p.missione)}% missione</T> : null}
    </View>
  );
}

/** Fila di filtri su una riga sola, che scorre di lato. */
export function FilaChip({ children }: { children: ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }} style={{ marginHorizontal: -20, flexGrow: 0 }}>{children}</ScrollView>;
}

/** Interruttore a pillole (Camera/Senato, Chi è/Voti/Attività...). */
export function Segmented<K extends string>({ options, value, onChange }: { options: [K, string][]; value: K; onChange: (k: K) => void }) {
  return (
    <View style={s.segment}>
      {options.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable key={k} onPress={() => onChange(k)} style={[s.segItem, on && { backgroundColor: C.yellow }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <T size={13} weight="xbold" color={on ? C.navy : C.grey}>{label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.chip, on && { borderColor: C.yellow, backgroundColor: 'rgba(250,204,21,0.14)' }]}>
      <T size={12} color={on ? C.yellow : C.greyLight}>{label}</T>
    </Pressable>
  );
}

export function SearchBox({ placeholder, value, onChange, autoFocus, scuro }: { placeholder: string; value?: string; onChange?: (t: string) => void; autoFocus?: boolean; scuro?: boolean }) {
  return (
    <View style={[s.search, scuro && { backgroundColor: C.bg }]}>
      <Feather name="search" size={18} color={C.grey} />
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.grey} style={s.input} autoCorrect={false} autoFocus={autoFocus} accessibilityLabel={placeholder} />
      {value ? <Pressable onPress={() => onChange?.('')} hitSlop={12} accessibilityLabel="Cancella la ricerca"><Feather name="x" size={18} color={C.grey} /></Pressable> : null}
    </View>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <View style={[s.row, { alignItems: 'flex-start', gap: 8 }]}>
      <Feather name="info" size={15} color={C.grey} style={{ marginTop: 1 }} />
      <T size={11} weight="semi" color={C.grey} style={{ flex: 1, lineHeight: 16 }}>{children}</T>
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', style }: { label: string; onPress?: () => void; variant?: 'primary' | 'outline' | 'dark'; style?: StyleProp<ViewStyle> }) {
  const bg = variant === 'primary' ? C.yellow : variant === 'dark' ? C.navy : 'transparent';
  const fg = variant === 'primary' ? C.navy : C.white;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.button, { backgroundColor: bg, borderWidth: variant === 'outline' ? 1.5 : 0, opacity: pressed ? 0.8 : 1 }, style]}>
      <T size={14} weight="xbold" color={fg}>{label}</T>
    </Pressable>
  );
}

/** Barra divisa in parti colorate (voti, presenze, seggi). */
export function StackBar({ parts, height = 10 }: { parts: { value: number; color: string; opacity?: number }[]; height?: number }) {
  return (
    <View style={{ flexDirection: 'row', height, borderRadius: 99, overflow: 'hidden', gap: 2 }}>
      {parts.filter((p) => p.value > 0).map((p, i) => <View key={i} style={{ flex: p.value, backgroundColor: p.color, opacity: p.opacity ?? 1 }} />)}
    </View>
  );
}

/** Messaggio quando i dati ufficiali non sono ancora arrivati. */
export function NessunDato() {
  return (
    <Card style={{ gap: 8, borderWidth: 1.5, borderColor: C.yellow }}>
      <T size={15} weight="xbold">Sto aspettando i dati ufficiali</T>
      <T size={13} weight="semi" color={C.greyLight}>Deputati, senatori, voti e leggi arrivano da Camera e Senato. Controlla la connessione e riapri Politeca tra poco.</T>
    </Card>
  );
}

/** Riga che apre una pagina ufficiale fuori dall'app. */
export function LinkEsterno({ label, sub, onPress }: { label: string; sub?: string; onPress: () => void }) {
  return (
    <Card padding={14} style={s.rowBetween} onPress={onPress}>
      <View style={{ flex: 1, gap: 2 }}>
        <T size={13}>{label}</T>
        {sub ? <T size={11} weight="semi" color={C.grey}>{sub}</T> : null}
      </View>
      <Feather name="external-link" size={18} color={C.yellow} />
    </Card>
  );
}

/** Tasto tondo per condividere la pagina, da mettere in alto a destra. */
export function Condividi({ testo, percorso }: { testo: string; percorso: string }) {
  const [copiato, setCopiato] = useState(false);
  const tocca = async () => {
    if ((await condividi(testo, percorso)) === 'copiato') { setCopiato(true); setTimeout(() => setCopiato(false), 2000); }
  };
  return (
    <Pressable onPress={tocca} accessibilityRole="button" accessibilityLabel="Condividi questa pagina" style={({ pressed }) => [s.tasto, { opacity: pressed ? 0.7 : 1 }]}>
      <Feather name={copiato ? 'check' : 'share-2'} size={17} color={copiato ? C.teal : C.white} />
      {copiato ? <T size={12} color={C.teal}>Link copiato</T> : null}
    </Pressable>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 120, width: '100%', maxWidth: LARGHEZZA_MAX, alignSelf: 'center' },
  tasto: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 44, height: 44, paddingHorizontal: 13, borderRadius: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.hair },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, marginLeft: -6 },
  pill: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99 },
  card: { backgroundColor: C.card, borderRadius: 22, borderWidth: 1, borderColor: C.hair },
  segment: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 16, padding: 4, gap: 4, borderWidth: 1, borderColor: C.hair },
  segItem: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  chip: { height: 36, paddingHorizontal: 12, borderRadius: 99, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingHorizontal: 14, borderRadius: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.hair },
  // 16 px: sotto, Safari su iPhone ingrandisce la pagina quando si tocca il campo.
  input: { flex: 1, minWidth: 0, color: C.white, fontFamily: F.semi, fontSize: 16, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  button: { height: 46, borderRadius: 14, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  divider: { borderBottomWidth: 1, borderBottomColor: C.line },
});
