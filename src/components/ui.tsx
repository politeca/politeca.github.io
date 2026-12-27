import Feather from '@expo/vector-icons/Feather';
import { router, useFocusEffect, useNavigation, type Href } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Image, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { condividi } from '@/condividi';
import { aggiornaTutto } from '@/data/aggiornaTutto';
import { useFoto } from '@/data/foto';
import type { Presenze as DatiPresenze, VotoEspresso } from '@/data/parlamento';
import { impostaMenu } from '@/menuStato';
import { C, F, LARGHEZZA_MAX, SFONDO, SOPRA, eScuro, fondoDi, tinta, type Fondo } from '@/theme';
import { schermataPronta } from '@/transizioni';
import { TiraPerAggiornare } from './TiraPerAggiornare';

export type IconName = keyof typeof Feather.glyphMap;

const ContestoFondo = createContext<Fondo>('notte');
/** Su quale colore ci si trova: testi e icone qui dentro si adattano. */
export const useFondo = () => useContext(ContestoFondo);
export const Su = ContestoFondo.Provider;

// I testi piccoli del vecchio stile erano troppo piccoli: qui crescono di un punto, mai sotto i 12.
const misura = (n: number, display: boolean) => (display || n >= 16 ? n : Math.max(12, n + 1));

/** Testo con il font di Politeca. */
export function T({ children, size = 14, weight = 'bold', color = C.white, style, lines, titolo }: {
  children: ReactNode; size?: number; weight?: keyof typeof F; color?: string; style?: StyleProp<TextStyle>; lines?: number; titolo?: boolean;
}) {
  const fondo = useFondo();
  const display = weight.startsWith('display');
  const px = misura(size, display);
  return (
    <Text numberOfLines={lines} accessibilityRole={titolo ? 'header' : undefined} style={[{ fontFamily: F[weight], fontSize: px, color: tinta(color, fondo), lineHeight: Math.round(px * (display ? 1.15 : 1.34)), letterSpacing: display ? -px * 0.04 : px >= 16 ? -0.2 : 0 }, style]}>
      {children}
    </Text>
  );
}

/** Icona che cambia colore insieme ai testi. */
export function Icona({ name, size = 20, color = C.white, style }: { name: IconName; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  return <Feather name={name} size={size} color={tinta(color, useFondo())} style={style} />;
}

/** Chi vuole sapere che si sta cambiando sezione dal menu in basso. */
export const alCambioSezione = new Set<() => void>();
/** Chi vuole sapere che si è toccata nel menu la sezione in cui si è già. */
export const alToccoSezione = new Set<() => void>();

// Sul sito la misura della tacca la dà il CSS (scripts/prepara-web.mjs): quella calcolata da
// react-native-safe-area-context nel browser resta a zero e la testata finirebbe sotto l'orario.
export const Bordo = (Platform.OS === 'web' ? View : SafeAreaView) as typeof SafeAreaView;
export const ALTO_WEB = Platform.OS === 'web' ? ({ paddingTop: 'var(--alto, 0px)' } as unknown as ViewStyle) : null;

/**
 * Contenitore di ogni schermata: colore di fondo, scorrimento e menu in basso.
 * Dietro l'orario del telefono resta sempre il blu notte, perché su iPhone quelle scritte sono bianche.
 */
export function Screen({ children, gap = 14, onRefresh, fissa, fondo = 'notte', senzaMenu, piede }: {
  children: ReactNode; gap?: number; fondo?: Fondo;
  onRefresh?: () => unknown; // cosa riscaricare in questa pagina quando la si tira giù (oltre ai dati comuni)
  fissa?: boolean; // niente "tira per aggiornare": serve nel test e nel quiz, per non perdere le risposte
  senzaMenu?: boolean; // pagina a tutto schermo
  piede?: ReactNode; // tasti sempre visibili in fondo (solo senza menu)
}) {
  const [gira, setGira] = useState(false);
  const aggiorna = () => aggiornaTutto(onRefresh);
  useLayoutEffect(() => { schermataPronta(); }, []);
  // Il menu prende i colori della pagina che si sta guardando.
  useFocusEffect(useCallback(() => { impostaMenu(fondo, !senzaMenu); }, [fondo, senzaMenu]));
  // Toccando una voce del menu si riparte sempre dall'inizio della pagina:
  // con uno scorrimento morbido se ci sei già sopra, subito se arrivi da un'altra sezione.
  const scorri = useRef<ComponentRef<typeof ScrollView>>(null);
  const nav = useNavigation();
  useEffect(() => {
    const tocco = () => { if (nav.isFocused()) scorri.current?.scrollTo({ y: 0, animated: true }); };
    const esci = () => scorri.current?.scrollTo({ y: 0, animated: false });
    alToccoSezione.add(tocco); alCambioSezione.add(esci);
    return () => { alToccoSezione.delete(tocco); alCambioSezione.delete(esci); };
  }, [nav]);
  return (
    <Bordo {...(Platform.OS === 'web' ? {} : { edges: ['top'] as const })} style={[s.screen, ALTO_WEB]}>
      {Platform.OS === 'web' && !fissa ? <TiraPerAggiornare nodo={() => (scorri.current?.getScrollableNode?.() ?? null) as unknown as HTMLElement | null} azione={aggiorna} /> : null}
      <Su value={fondo}>
        <View style={[s.foglio, { backgroundColor: SFONDO[fondo] }]}>
          <ScrollView
            ref={scorri}
            contentContainerStyle={[s.scroll, { gap }, senzaMenu ? s.scrollSenzaMenu : null]}
            showsVerticalScrollIndicator={false}
            refreshControl={Platform.OS !== 'web' && !fissa ? <RefreshControl refreshing={gira} onRefresh={() => { setGira(true); aggiorna().finally(() => setGira(false)); }} tintColor={C.yellow} colors={[C.yellow]} /> : undefined}
          >
            {children}
          </ScrollView>
          {piede ? <View style={[s.piede, PIEDE_WEB]}>{piede}</View> : null}
        </View>
      </Su>
    </Bordo>
  );
}
const PIEDE_WEB = Platform.OS === 'web' ? ({ paddingBottom: 'max(16px, var(--basso, 0px))' } as unknown as ViewStyle) : null;

export function Logo({ size = 30 }: { size?: number }) {
  const fondo = useFondo();
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M18 8h44a32 32 0 0 1 0 64H36v20H18z" fill={tinta(C.white, fondo)} />
      <Path d="M28 54V44a26 24 0 0 1 52 0v10z" fill={SFONDO[fondo]} />
      {[[40, 44], [47, 34], [54, 31], [61, 34], [68, 44]].map(([cx, cy]) => (
        <Circle key={cx} cx={cx} cy={cy} r={3.4} fill={tinta(C.yellow, fondo)} />
      ))}
      <Path d="M18 92l18-18v18z" fill={C.coral} />
    </Svg>
  );
}

export function Badge({ label }: { label: string }) {
  return <Pill label={label} />;
}

/** Etichetta piccola. Senza colore prende quello dei riquadri della pagina. */
export function Pill({ label, bg = C.yellow, color, outline, style }: {
  label: string; bg?: string; color?: string; outline?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const qui = useFondo();
  const fondo = outline ? SOPRA[qui] : fondoDi(bg) ?? qui;
  return (
    <Su value={fondo}>
      <View style={[s.pill, { backgroundColor: outline ? SFONDO[fondo] : bg }, style]}>
        <T size={12} weight="xbold" color={outline && color ? color : C.white}>{label}</T>
      </View>
    </Su>
  );
}

const STILE_VOTO: Record<VotoEspresso, [string, string]> = {
  'SÌ': [C.yellow, 'Sì'], NO: [C.coral, 'No'], ASTENUTO: [C.greyLight, 'Astenuto'],
  'IN MISSIONE': ['', 'In missione'], PRESIEDEVA: ['', 'Presiedeva'], PRESENTE: ['', 'Presente, non vota'],
  ASSENTE: ['', 'Assente'], 'NON HA VOTATO': ['', 'Non ha votato'],
};
export function VotoPill({ voto }: { voto: VotoEspresso }) {
  const [bg, nome] = STILE_VOTO[voto];
  return <Pill label={nome} bg={bg || undefined} outline={!bg} />;
}

export function Title({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={[s.rowBetween, { paddingHorizontal: 4, paddingTop: 4, minHeight: 44 }]}>
      <T size={28} weight="display" style={{ flexShrink: 1 }} titolo>{children}</T>
      {right}
    </View>
  );
}

export function Section({ title, link, onLink }: { title: string; link?: string; onLink?: () => void }) {
  return (
    <View style={[s.rowBetween, { paddingHorizontal: 4 }]}>
      <T size={20} weight="display" titolo style={{ flexShrink: 1 }}>{title}</T>
      {link ? <Pressable onPress={onLink} hitSlop={14} accessibilityRole="link"><T size={14} weight="xbold" color={C.yellow} style={{ textDecorationLine: 'underline' }}>{link}</T></Pressable> : null}
    </View>
  );
}

/** Tasto tondo con una sola icona. */
export function Tondo({ icona, etichetta, onPress, size = 44, pieno, children }: { icona: IconName; etichetta: string; onPress?: () => void; size?: number; pieno?: boolean; children?: ReactNode }) {
  const qui = useFondo();
  const fondo: Fondo = pieno && !eScuro(qui) ? 'notte' : SOPRA[qui];
  return (
    <Su value={fondo}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={etichetta} style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: SFONDO[fondo], alignItems: 'center', justifyContent: 'center' }, premuto(pressed)]}>
        <Icona name={icona} size={Math.round(size * 0.45)} />
        {children}
      </Pressable>
    </Su>
  );
}
const premuto = (p: boolean): ViewStyle | null => (p ? { transform: [{ scale: 0.97 }], opacity: 0.88 } : null);

/** Riga in alto con la freccia per tornare indietro (e, se serve, altri tasti a destra). */
export function Back({ right }: { label?: string; right?: ReactNode }) {
  return (
    <View style={[s.rowBetween, { minHeight: 44, paddingHorizontal: 4 }]}>
      <Tondo icona="chevron-left" etichetta="Torna indietro" pieno onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      {right}
    </View>
  );
}

/**
 * Riquadro. Di base prende il colore giusto per la pagina; con "tono" se ne sceglie un altro
 * ("scuro" va bene ovunque: serve dove ci sono grafici in giallo e corallo).
 */
export function Card({ children, style, onPress, padding = 20, tono }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; padding?: number; tono?: Fondo | 'scuro' }) {
  const qui = useFondo();
  const fondo: Fondo = tono === 'scuro' ? (qui === 'notte' ? 'blu' : 'notte') : tono ?? SOPRA[qui];
  const base = [s.card, { padding, backgroundColor: SFONDO[fondo], borderRadius: padding < 18 ? 24 : 32 }];
  return (
    <Su value={fondo}>
      {onPress
        ? <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [...base, style, premuto(pressed)]}>{children}</Pressable>
        : <View style={[...base, style]}>{children}</View>}
    </Su>
  );
}

/** Riquadro dentro un riquadro, per mettere in evidenza un pezzo di testo. */
export function Riquadro({ children, style, tono }: { children: ReactNode; style?: StyleProp<ViewStyle>; tono?: Fondo }) {
  const qui = useFondo();
  const fondo = tono ?? (qui === 'giallo' ? 'notte' : SOPRA[qui]);
  return <Su value={fondo}><View style={[{ backgroundColor: SFONDO[fondo], borderRadius: 20, padding: 16, gap: 4 }, style]}>{children}</View></Su>;
}

/** Foto se c'è (cartella public/foto), altrimenti le iniziali. */
export function Avatar({ initials, ring = C.yellow, size = 44, nome }: { initials: string; ring?: string; size?: number; nome?: string }) {
  const foto = useFoto(nome);
  const qui = useFondo();
  const cerchio: ViewStyle = { width: size, height: size, borderRadius: size / 2, borderWidth: size > 60 ? 5 : 3, borderColor: ring };
  if (foto) return <Image source={{ uri: foto }} accessibilityLabel={nome} style={{ ...(cerchio as object), backgroundColor: C.line }} />;
  return (
    <Su value="notte">
      <View style={[cerchio, { backgroundColor: qui === 'notte' ? C.card : C.bg, alignItems: 'center', justifyContent: 'center' }]}>
        <T size={Math.round(size * 0.3)} weight="display">{initials}</T>
      </View>
    </Su>
  );
}

export function PersonRow({ initials, ring, name, meta, right, href }: {
  initials: string; ring?: string; name: string; meta: string; right?: ReactNode; href: Href;
}) {
  return (
    <Card padding={12} onPress={() => router.push(href)} style={s.row}>
      <Avatar initials={initials} ring={ring} nome={name} />
      <View style={{ flex: 1 }}>
        <T size={15} weight="xbold">{name}</T>
        <T size={12} weight="semi" color={C.grey} lines={2}>{meta}</T>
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
      <T size={17} weight="display" color={C.yellow}>{Math.round(p.presente)}%</T>
      <T size={11} weight="semi" color={C.grey}>presenze</T>
      {p.missione >= 20 ? <T size={11} weight="semi" color={C.sky}>{Math.round(p.missione)}% missione</T> : null}
    </View>
  );
}

/** Fila di filtri su una riga sola, che scorre di lato. */
export function FilaChip({ children }: { children: ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} style={{ marginHorizontal: -16, flexGrow: 0 }}>{children}</ScrollView>;
}
/** Filtri che vanno a capo. */
export function GruppoChip({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

/** Come si vede una scelta attiva: giallo sullo scuro, blu notte sui colori chiari. */
const ACCESO = (f: Fondo): Fondo => (eScuro(f) ? 'giallo' : 'notte');

/** Interruttore a pillole (Camera/Senato, Chi è/Voti/Attività...). */
export function Segmented<K extends string>({ options, value, onChange }: { options: [K, string][]; value: K; onChange: (k: K) => void }) {
  const qui = useFondo();
  return (
    <View style={[s.segment, { backgroundColor: SFONDO[SOPRA[qui]] }]}>
      {options.map(([k, label]) => {
        const on = k === value;
        const fondo = on ? ACCESO(qui) : SOPRA[qui];
        return (
          <Su key={k} value={fondo}>
            <Pressable onPress={() => onChange(k)} style={[s.segItem, on && { backgroundColor: SFONDO[fondo] }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
              <T size={14} weight="xbold" color={on ? C.yellow : C.white} lines={1}>{label}</T>
            </Pressable>
          </Su>
        );
      })}
    </View>
  );
}

export function Chip({ label, on, onPress, extra }: { label: string; on: boolean; onPress: () => void; extra?: string }) {
  const qui = useFondo();
  const fondo = on ? ACCESO(qui) : SOPRA[qui];
  return (
    <Su value={fondo}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={({ pressed }) => [s.chip, { backgroundColor: SFONDO[fondo] }, premuto(pressed)]}>
        <T size={14} weight="xbold" color={on ? C.yellow : C.white}>{label}</T>
        {extra ? <T size={14} weight="semi" color={on ? C.yellow : C.white}>{extra}</T> : null}
      </Pressable>
    </Su>
  );
}

export function SearchBox({ placeholder, value, onChange, autoFocus }: { placeholder: string; value?: string; onChange?: (t: string) => void; autoFocus?: boolean }) {
  const fondo = SOPRA[useFondo()];
  return (
    <Su value={fondo}>
      <View style={[s.search, { backgroundColor: SFONDO[fondo] }]}>
        <Icona name="search" size={20} color={C.grey} />
        <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={tinta(C.grey, fondo)} style={[s.input, { color: tinta(C.white, fondo) }]} autoCorrect={false} autoFocus={autoFocus} accessibilityLabel={placeholder} />
        {value ? <Pressable onPress={() => onChange?.('')} hitSlop={14} accessibilityRole="button" accessibilityLabel="Cancella la ricerca"><Icona name="x" size={20} color={C.grey} /></Pressable> : null}
      </View>
    </Su>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <View style={[s.row, { alignItems: 'flex-start', gap: 8, paddingHorizontal: 4 }]}>
      <Icona name="info" size={16} color={C.grey} style={{ marginTop: 1 }} />
      <T size={12} weight="semi" color={C.grey} style={{ flex: 1 }}>{children}</T>
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', style, icona }: { label: string; onPress?: () => void; variant?: 'primary' | 'outline' | 'dark'; style?: StyleProp<ViewStyle>; icona?: IconName }) {
  const qui = useFondo();
  const fondo: Fondo = variant === 'primary' ? ACCESO(qui) : variant === 'dark' ? 'notte' : SOPRA[qui];
  return (
    <Su value={fondo}>
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.button, { backgroundColor: SFONDO[fondo] }, style, premuto(pressed)]}>
        {icona ? <Icona name={icona} size={18} color={variant === 'primary' ? C.yellow : C.white} /> : null}
        <T size={15} weight="xbold" color={variant === 'outline' ? C.white : C.yellow} style={{ textAlign: 'center' }}>{label}</T>
      </Pressable>
    </Su>
  );
}

/** Barra divisa in parti colorate (voti, presenze, seggi). */
export function StackBar({ parts, height = 10 }: { parts: { value: number; color: string; opacity?: number }[]; height?: number }) {
  return (
    <View style={{ flexDirection: 'row', height, gap: 3 }}>
      {parts.filter((p) => p.value > 0).map((p, i) => <View key={i} style={{ flex: p.value, minWidth: 3, borderRadius: height / 2, backgroundColor: p.color, opacity: p.opacity ?? 1 }} />)}
    </View>
  );
}

/** Barra che si riempie: percentuali e avanzamento. */
export function Barra({ quota, height = 12 }: { quota: number; height?: number }) {
  const qui = useFondo();
  const vuoto = eScuro(qui) ? C.line : qui === 'chiaro' ? C.grigio : qui === 'grigio' ? C.greyLight : 'rgba(15,23,42,0.18)';
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: vuoto, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, quota))}%`, height, borderRadius: height / 2, backgroundColor: eScuro(qui) ? C.yellow : C.navy }} />
    </View>
  );
}

/** Messaggio quando i dati ufficiali non sono ancora arrivati. */
export function NessunDato() {
  return (
    <Card style={{ gap: 8 }}>
      <T size={17} weight="xbold">Sto aspettando i dati ufficiali</T>
      <T size={14} weight="semi" color={C.greyLight}>Deputati, senatori, voti e leggi arrivano da Camera e Senato. Controlla la connessione e riapri Politeca tra poco.</T>
    </Card>
  );
}

/** Riga che porta a un'altra pagina dell'app, con una spiegazione di cosa si trova. */
export function LinkPagina({ label, sub, icona, onPress }: { label: string; sub?: string; icona?: IconName; onPress: () => void }) {
  return (
    <Card padding={16} style={s.row} onPress={onPress}>
      {icona ? <Icona name={icona} size={22} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <T size={15} weight="xbold">{label}</T>
        {sub ? <T size={12} weight="semi" color={C.grey}>{sub}</T> : null}
      </View>
      <Icona name="chevron-right" size={20} color={C.grey} />
    </Card>
  );
}

/** Riga che apre una pagina ufficiale fuori dall'app. */
export function LinkEsterno({ label, sub, onPress }: { label: string; sub?: string; onPress: () => void }) {
  return (
    <Card padding={16} style={s.rowBetween} onPress={onPress}>
      <View style={{ flex: 1, gap: 2 }}>
        <T size={14} weight="xbold">{label}</T>
        {sub ? <T size={12} weight="semi" color={C.grey}>{sub}</T> : null}
      </View>
      <Icona name="external-link" size={20} color={C.yellow} />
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
    <View style={[s.row, { gap: 8 }]}>
      {copiato ? <T size={13} weight="xbold">Link copiato</T> : null}
      <Tondo icona={copiato ? 'check' : 'share-2'} etichetta="Condividi questa pagina" onPress={tocca} />
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  foglio: { flex: 1, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  scroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 124, width: '100%', maxWidth: LARGHEZZA_MAX, alignSelf: 'center' },
  scrollSenzaMenu: { flexGrow: 1, paddingBottom: 16 },
  piede: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16, width: '100%', maxWidth: LARGHEZZA_MAX, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  card: { borderRadius: 32 },
  segment: { flexDirection: 'row', borderRadius: 27, padding: 5, gap: 4 },
  segItem: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  chip: { minHeight: 44, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 22, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 54, paddingHorizontal: 18, borderRadius: 27 },
  // 16 px: sotto, Safari su iPhone ingrandisce la pagina quando si tocca il campo.
  input: { flex: 1, minWidth: 0, fontFamily: F.bold, fontSize: 16, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  button: { minHeight: 54, borderRadius: 27, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 8 },
  divider: { borderBottomWidth: 1.5, borderBottomColor: C.hair },
});
