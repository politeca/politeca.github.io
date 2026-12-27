import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Image, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';

import { condividiImmagine, disegnaCartolina } from '@/cartolina';
import { ArcoVoto } from '@/components/charts';
import { ALTO_WEB, Back, Bordo, Button, Condividi, NessunDato, Screen, T } from '@/components/ui';
import { ANNO, riepilogoAnno, type Riepilogo } from '@/data/anno';
import { dataIt } from '@/data/parlamento';
import { C, LARGHEZZA_MAX } from '@/theme';
import { schermataPronta } from '@/transizioni';

/** Numero che sale da zero al valore finale, rallentando. Senza animazioni se il telefono chiede di ridurle. */
function useSalita(fine: number, ms: number, fermo: boolean) {
  const [n, setN] = useState(fermo ? fine : 0);
  useEffect(() => {
    if (fermo) { setN(fine); return; }
    let id = 0;
    const t0 = Date.now();
    const passo = () => {
      const p = Math.min(1, (Date.now() - t0) / ms);
      setN(Math.round(fine * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  }, [fine, ms, fermo]);
  return n;
}

/** Entra dal basso con una dissolvenza. */
function Entra({ children, dopo = 0, fermo }: { children: ReactNode; dopo?: number; fermo: boolean }) {
  const [v] = useState(() => new Animated.Value(fermo ? 1 : 0));
  useEffect(() => {
    if (fermo) { v.setValue(1); return; }
    const a = Animated.timing(v, { toValue: 1, duration: 450, delay: dopo, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [v, dopo, fermo]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }}>{children}</Animated.View>;
}

type P = { r: Riepilogo; fermo: boolean };
const Occhiello = ({ children, colore = C.yellow }: { children: string; colore?: string }) => <T size={12} weight="xbold" color={colore} style={{ letterSpacing: 1.6, textAlign: 'center' }}>{children}</T>;
const Frase = ({ children }: { children: ReactNode }) => <T size={16} weight="semi" color={C.greyLight} style={{ textAlign: 'center', lineHeight: 24 }}>{children}</T>;
const Grande = ({ children, colore = C.white, size = 34 }: { children: ReactNode; colore?: string; size?: number }) => <T size={size} weight="display" color={colore} titolo style={{ textAlign: 'center', letterSpacing: -1.2 }}>{children}</T>;

function Inizio({ fermo }: P) {
  return (
    <>
      <Entra fermo={fermo}><Grande size={64} colore={C.yellow}>{ANNO}</Grande></Entra>
      <Entra fermo={fermo} dopo={250}><Grande>Un anno{'\n'}al Senato</Grande></Entra>
      <Entra fermo={fermo} dopo={550}><Frase>Quante leggi votate, il voto più combattuto e quello che ha messo quasi tutti d&apos;accordo.</Frase></Entra>
    </>
  );
}

function Quanti({ r, fermo }: P) {
  const n = useSalita(r.voti, 1300, fermo);
  const alto = useSalita(100, 1100, fermo);
  return (
    <>
      <Occhiello>LE VOTAZIONI DELL&apos;ANNO</Occhiello>
      <Grande size={92} colore={C.yellow}>{n}</Grande>
      <Entra fermo={fermo} dopo={500}><Frase>voti finali e di fiducia, in {r.giornate} giornate diverse.</Frase></Entra>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 5, marginTop: 10 }} accessibilityLabel={`Mese con più votazioni: ${r.mesePieno}`}>
        {r.mesi.map((m, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 5 }}>
            <T size={10} weight="xbold" color={m === r.massimoMese ? C.yellow : C.grey}>{m}</T>
            <View style={{ width: '100%', height: Math.max(3, (m / r.massimoMese) * 90 * (alto / 100)), borderRadius: 5, backgroundColor: m === r.massimoMese ? C.yellow : C.assente }} />
            <T size={10} weight="semi" color={C.grey}>{'GFMAMGLASOND'[i]}</T>
          </View>
        ))}
      </View>
      <Entra fermo={fermo} dopo={1000}><Frase>{r.mesePieno.includes(' e ') ? 'I mesi più pieni' : 'Il mese più pieno'}: <T size={16} weight="xbold">{r.mesePieno}</T>.</Frase></Entra>
    </>
  );
}

function Decreti({ r, fermo }: P) {
  const n = useSalita(r.decreti, 1300, fermo);
  return (
    <>
      <Occhiello>I DECRETI-LEGGE</Occhiello>
      <Grande><Grande colore={C.yellow}>{n}</Grande> votazioni{'\n'}su {r.voti}</Grande>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, justifyContent: 'center', maxWidth: 290, alignSelf: 'center', marginVertical: 6 }}>
        {Array.from({ length: r.voti }, (_, i) => <View key={i} style={{ width: 17, height: 17, borderRadius: 9, backgroundColor: i < n ? C.yellow : C.assente }} />)}
      </View>
      <Entra fermo={fermo} dopo={900}><Frase>Il decreto-legge lo scrive il Governo per i casi urgenti e vale subito. Il Parlamento ha 60 giorni per trasformarlo in legge, altrimenti decade.</Frase></Entra>
    </>
  );
}

function Indovina({ r, fermo }: P) {
  const [scelta, setScelta] = useState<number | null>(null);
  const opzioni = useMemo(() => [Math.max(1, Math.round(r.fiducie / 3)), r.fiducie, r.fiducie * 2].sort((a, b) => a - b), [r.fiducie]);
  return (
    <>
      <Occhiello colore={C.coral}>INDOVINA</Occhiello>
      <Grande size={27}>Quante volte il Senato ha votato la fiducia al Governo?</Grande>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
        {opzioni.map((o) => {
          const giusta = scelta !== null && o === r.fiducie;
          const sbagliata = scelta === o && o !== r.fiducie;
          return (
            <Pressable key={o} disabled={scelta !== null} onPress={() => setScelta(o)} accessibilityRole="button" accessibilityLabel={`${o} volte`}
              style={{ flex: 1, height: 88, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: giusta ? C.yellow : C.card2, borderWidth: 2, borderColor: giusta ? C.yellow : sbagliata ? C.coral : C.line, opacity: scelta !== null && !giusta && !sbagliata ? 0.45 : 1 }}>
              <T size={30} weight="display" color={giusta ? C.navy : C.white}>{o}</T>
            </Pressable>
          );
        })}
      </View>
      {scelta === null ? <Frase>Tocca un numero.</Frase> : (
        <Entra fermo={fermo}>
          <View style={{ gap: 10 }}>
            <Grande size={22} colore={scelta === r.fiducie ? C.yellow : C.coral}>{scelta === r.fiducie ? 'Esatto!' : `Sono ${r.fiducie}`}</Grande>
            <Frase>Quando il Governo mette la fiducia su un testo, il voto diventa un sì o un no al Governo stesso: se la perde, deve dimettersi.</Frase>
          </View>
        </Entra>
      )}
    </>
  );
}

function Combattuto({ r, fermo }: P) {
  const v = r.combattuto;
  const p = useSalita(100, 2200, fermo);
  const tot = v.favorevoli + v.contrari;
  return (
    <>
      <Occhiello colore={C.coral}>IL VOTO PIÙ COMBATTUTO</Occhiello>
      <ArcoVoto idVoto={v.id} larghezza={290} favorevoli={v.favorevoli} contrari={v.contrari} astenuti={v.astenuti} accesi={p / 100} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <View style={{ alignItems: 'center' }}><T size={42} weight="display" color={C.yellow}>{Math.round((v.favorevoli * p) / 100)}</T><T size={11} color={C.grey}>SÌ</T></View>
        <View style={{ alignItems: 'center' }}><T size={42} weight="display" color={C.coral}>{Math.round((v.contrari * p) / 100)}</T><T size={11} color={C.grey}>NO</T></View>
      </View>
      <Entra fermo={fermo} dopo={2100}>
        <View style={{ gap: 8 }}>
          <T size={16} weight="xbold" lines={3} style={{ textAlign: 'center' }}>{v.titolo}</T>
          <Frase>{dataIt(v.data)}. Solo {r.distacco} voti di differenza su {tot}.</Frase>
          <View style={{ alignItems: 'center' }}><Collega id={v.id} /></View>
        </View>
      </Entra>
    </>
  );
}
const Collega = ({ id }: { id: string }) => (
  <Pressable onPress={() => router.push(`/voto/${id}`)} accessibilityRole="link" hitSlop={10}><T size={13} weight="xbold" color={C.yellow}>Guarda chi ha votato come →</T></Pressable>
);

function Concorde({ r, fermo }: P) {
  const v = r.concorde!;
  const n = useSalita(v.favorevoli, 1400, fermo);
  return (
    <>
      <Occhiello colore={C.teal}>NESSUN VOTO CONTRARIO</Occhiello>
      <Grande size={72} colore={C.teal}>{n} a 0</Grande>
      <Entra fermo={fermo} dopo={700}>
        <View style={{ gap: 8 }}>
          <T size={16} weight="xbold" lines={4} style={{ textAlign: 'center' }}>{v.titolo}</T>
          <View style={{ alignItems: 'center' }}><Collega id={v.id} /></View>
        </View>
      </Entra>
      <Entra fermo={fermo} dopo={1300}><Frase>E non è l&apos;unica: in <T size={16} weight="xbold">{r.senzaNo} votazioni su {r.voti}</T> nessun senatore ha votato no. In alcune, però, c&apos;è chi si è astenuto.</Frase></Entra>
    </>
  );
}

function Fine({ r }: P) {
  const { height } = useWindowDimensions();
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [attesa, setAttesa] = useState(Platform.OS === 'web');
  const [nota, setNota] = useState('');
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let url = '', vivo = true;
    disegnaCartolina(r).then((blob) => { if (blob && vivo) { url = URL.createObjectURL(blob); setImg({ blob, url }); } }).catch(() => {}).finally(() => { if (vivo) setAttesa(false); });
    return () => { vivo = false; if (url) URL.revokeObjectURL(url); };
  }, [r]);
  const alto = Math.max(230, Math.min(470, height * 0.48));
  return (
    <>
      <Grande size={24}>{attesa ? 'Preparo la tua cartolina…' : 'La tua cartolina\nè pronta'}</Grande>
      {img ? <Image source={{ uri: img.url }} accessibilityLabel="Cartolina con i numeri dell'anno" resizeMode="contain" style={{ height: alto, width: (alto * 9) / 16, borderRadius: 16, alignSelf: 'center', borderWidth: 1, borderColor: C.line }} /> : attesa ? (
        <View style={{ height: alto, width: (alto * 9) / 16, borderRadius: 16, alignSelf: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center' }}><ActivityIndicator color={C.yellow} /></View>
      ) : null}
      {attesa ? null : img ? <Button label="Condividi nelle storie" onPress={() => condividiImmagine(img.blob, `politeca-${ANNO}.png`, `Il ${ANNO} al Senato, in breve: politeca.github.io/anno`).then((x) => setNota(x === 'scaricata' ? 'Immagine scaricata: ora puoi pubblicarla.' : ''))} /> : (
        <View style={{ alignItems: 'center' }}><Condividi testo={`Il ${ANNO} al Senato, in breve`} percorso="/anno" /></View>
      )}
      {nota ? <T size={12} color={C.yellow} style={{ textAlign: 'center' }}>{nota}</T> : null}
      <T size={11} weight="semi" color={C.grey} style={{ textAlign: 'center' }}>Fonte: dati.senato.it, voti fino al {dataIt(r.ultimo)}. Contiamo i voti finali sulle leggi e quelli di fiducia registrati nome per nome.</T>
    </>
  );
}

export default function Anno() {
  const r = useMemo(() => riepilogoAnno(), []);
  const [i, setI] = useState(0);
  const [fermo, setFermo] = useState(false);
  const scorri = useRef<ComponentRef<typeof ScrollView>>(null);
  useLayoutEffect(() => { schermataPronta(); }, []);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setFermo).catch(() => {}); }, []);
  if (!r) return <Screen><Back /><NessunDato /></Screen>;

  const pagine = [Inizio, Quanti, Decreti, Indovina, Combattuto, ...(r.concorde ? [Concorde] : []), Fine];
  const Pagina = pagine[i];
  const ultima = i === pagine.length - 1;
  const vai = (n: number) => { setI(Math.max(0, Math.min(pagine.length - 1, n))); scorri.current?.scrollTo({ y: 0, animated: false }); };
  const chiudi = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Bordo style={[{ flex: 1, backgroundColor: C.bg }, ALTO_WEB]}>
      <View style={{ flex: 1, width: '100%', maxWidth: LARGHEZZA_MAX, alignSelf: 'center' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 5 }} accessibilityLabel={`Pagina ${i + 1} di ${pagine.length}`}>
            {pagine.map((_, k) => <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: k <= i ? C.yellow : C.line }} />)}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T size={12} weight="xbold" color={C.grey} style={{ letterSpacing: 1.4 }}>POLITECA · {ANNO}</T>
            <Pressable onPress={chiudi} accessibilityRole="button" accessibilityLabel="Chiudi" hitSlop={8} style={{ width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}><Feather name="x" size={24} color={C.white} /></Pressable>
          </View>
        </View>
        <ScrollView ref={scorri} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 12, gap: 16 }} showsVerticalScrollIndicator={false}>
          <Pagina key={i} r={r} fermo={fermo} />
        </ScrollView>
        <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }, Platform.OS === 'web' ? ({ paddingBottom: 'max(20px, var(--basso, 0px))' } as object) : null]}>
          {i > 0 ? <Pressable onPress={() => vai(i - 1)} accessibilityRole="button" accessibilityLabel="Indietro" style={{ width: 54, height: 46, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Feather name="arrow-left" size={20} color={C.white} /></Pressable> : null}
          <Button style={{ flex: 1 }} variant={ultima ? 'outline' : 'primary'} label={ultima ? 'Rivedi dall\'inizio' : i === 0 ? 'Inizia' : 'Avanti'} onPress={() => vai(ultima ? 0 : i + 1)} />
        </View>
      </View>
    </Bordo>
  );
}
