import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Tappe } from '@/components/charts';
import { NotiziaRiga } from '@/components/NotiziaCard';
import { Button, Card, Icona, Logo, NessunDato, Pill, Screen, Section, Su, T, Tondo, s } from '@/components/ui';
import { ANNO, riepilogoAnno } from '@/data/anno';
import { sondaggiVietati } from '@/data/contenuti';
import { quanto, useNotizie } from '@/data/notizie';
import { AGGIORNATO, LEGGI, VOTI_SENATO, dataIt, percorsoLegge, tappaBreve, type Legge } from '@/data/parlamento';
import { useSeguiti } from '@/data/seguiti';
import { SPIEGAZIONI, breveDi, fraseChiara, statoSpiegazione } from '@/data/spiegazioni';
import { useVotaTu, type Scelta } from '@/data/votaTu';
import { C } from '@/theme';

const fraseLegge = (l: Legge) => breveDi(l.id)?.b ?? fraseChiara(l.id, l.titolo);
const RISPOSTE: [Scelta, string][] = [['si', 'Sì'], ['no', 'No'], ['ast', 'Mi astengo']];

export default function Oggi() {
  const { width } = useWindowDimensions();
  const news = useNotizie();
  const seg = useSeguiti();
  const vota = useVotaTu();
  const oggi = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  const statoNews = news.caricamento ? 'Aggiorno…' : news.errore ? 'Non raggiungibili' : news.quando ? `controllate ${quanto(news.quando)}` : '';
  const legge = LEGGI.find((l) => breveDi(l.id));
  const annoVisibile = new Date() < new Date('2027-02-01') && Boolean(riepilogoAnno());
  const q = vota.prossima;

  return (
    <Screen onRefresh={news.aggiorna} gap={12}>
      <View style={[s.rowBetween, { paddingHorizontal: 4, paddingBottom: 4 }]}>
        <View style={{ gap: 2, flex: 1 }}>
          <T size={13} weight="semi" color={C.grey}>{oggi.charAt(0).toUpperCase() + oggi.slice(1)}</T>
          <T size={width < 375 ? 21 : 24} weight="display" titolo>Oggi in 4 mosse</T>
        </View>
        <Tondo icona="bell" etichetta={seg.quanteNovita ? `Seguiti, ${seg.quanteNovita} novità` : 'Politici e leggi che segui'} onPress={() => router.push('/notifiche')}>
          {seg.quanteNovita > 0 ? (
            <Su value="corallo">
              <View style={{ position: 'absolute', top: -4, right: -4, minWidth: 22, height: 22, paddingHorizontal: 5, borderRadius: 11, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}>
                <T size={11} weight="xbold">{seg.quanteNovita > 9 ? '9+' : seg.quanteNovita}</T>
              </View>
            </Su>
          ) : null}
        </Tondo>
        {width >= 345 ? <Logo size={42} /> : null}
      </View>

      {!VOTI_SENATO.length ? <NessunDato /> : q ? (
        <Card tono="giallo" style={{ gap: 14 }}>
          <T size={14} weight="xbold">Vota tu</T>
          <Pressable onPress={() => router.push(`/vota?v=${q.voto.id}`)} accessibilityRole="link" style={{ gap: 12 }}>
            <T size={q.titolo.length > 80 ? 21 : 26} weight="display">{q.titolo}</T>
            {q.punti[0] ? <T size={15} weight="semi" lines={3}>{q.punti[0]}</T> : null}
            <T size={14} weight="semi">Il Senato l&apos;ha votata davvero. Scegli prima tu, poi scopri com&apos;è andata.</T>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {RISPOSTE.map(([k, nome]) => <Button key={k} label={nome} style={{ flex: k === 'ast' ? 1.25 : 1, borderRadius: 18, paddingHorizontal: 4 }} onPress={() => router.push(`/vota?v=${q.voto.id}&s=${k}`)} />)}
          </View>
        </Card>
      ) : (
        <Card tono="giallo" style={{ gap: 12 }} onPress={() => router.push('/vota')}>
          <T size={14} weight="xbold">Vota tu</T>
          <T size={24} weight="display">Hai votato tutte le {vota.fatte} leggi</T>
          <T size={15} weight="semi">Guarda quante volte hai scelto come il Senato.</T>
        </Card>
      )}

      {legge ? (
        <Card tono="chiaro" style={[s.row, { gap: 16 }]} onPress={() => router.push(`/legge/${legge.id}`)}>
          <View style={{ flex: 1, gap: 6 }}>
            <T size={13} color={C.grey}>Una legge in dieci secondi</T>
            <T size={18} weight="xbold" lines={5}>{fraseLegge(legge)}</T>
          </View>
          <Su value="giallo"><View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' }}><Icona name="file-text" size={25} /></View></Su>
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card tono="corallo" padding={18} style={{ flex: 1, minHeight: 158, justifyContent: 'space-between', gap: 10, borderRadius: 32 }} onPress={() => router.push('/parlamento?vista=magg')}>
          <Svg width={104} height={54} viewBox="0 0 104 54">
            <Path d="M8 50a44 44 0 0 1 88 0" fill="none" stroke={C.navy} strokeWidth={13} strokeDasharray="6 6" />
            <Path d="M30 50a22 22 0 0 1 44 0" fill="none" stroke={C.navy} strokeWidth={11} strokeDasharray="6 6" />
          </Svg>
          <T size={17} weight="xbold">Costruisci la tua maggioranza</T>
        </Card>
        <Card padding={18} style={{ flex: 1, minHeight: 158, justifyContent: 'space-between', gap: 10, borderRadius: 32 }} onPress={() => router.push(annoVisibile ? '/anno' : '/quiz')}>
          <T size={width < 375 ? 30 : 36} weight="display" color={C.yellow}>{annoVisibile ? ANNO : 'Quiz'}</T>
          <T size={17} weight="xbold">{annoVisibile ? 'Un anno al Senato, in un minuto' : 'Quanto ne sai del Parlamento?'}</T>
        </Card>
      </View>

      <Card tono="chiaro" style={{ paddingBottom: 14 }}>
        <View style={s.rowBetween}>
          <T size={20} weight="display" titolo>Notizie</T>
          <T size={12} weight="semi" color={news.errore ? C.coral : C.grey}>{statoNews}</T>
        </View>
        {news.caricamento && news.notizie.length === 0 ? <ActivityIndicator color={C.navy} style={{ marginVertical: 24 }} /> : null}
        {news.notizie.slice(0, 5).map((n, i, a) => <NotiziaRiga key={n.id} n={n} ultima={i === a.length - 1} />)}
        {!news.caricamento && news.notizie.length === 0 ? <T size={14} weight="semi" style={{ paddingVertical: 14 }}>{news.errore ? 'Le notizie non si caricano: controlla la connessione.' : 'Nessuna notizia in questo momento.'}</T> : null}
        <Button label={news.errore && !news.notizie.length ? 'Riprova' : 'Tutte le notizie'} variant="outline" style={{ marginTop: 12 }} onPress={() => (news.errore && !news.notizie.length ? news.aggiorna() : router.push('/notizie'))} />
      </Card>

      {VOTI_SENATO.length ? (
        <Card style={{ gap: 6 }}>
          <T size={20} weight="display" titolo style={{ paddingBottom: 4 }}>Ultimi voti al Senato</T>
          {VOTI_SENATO.slice(0, 4).map((v) => (
            <Pressable key={v.id} accessibilityRole="link" onPress={() => router.push(`/voto/${v.id}`)} style={({ pressed }) => [s.row, { gap: 14, paddingVertical: 8, opacity: pressed ? 0.7 : 1 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T size={14} weight="xbold" lines={3}>{fraseChiara(v.ddl, v.titolo)}</T>
                <T size={11} weight="semi" color={C.grey}>{dataIt(v.data, { day: 'numeric', month: 'long' })}{v.tipo === 'fiducia' ? ', voto di fiducia' : ''}</T>
              </View>
              <T size={19} weight="display" color={C.yellow}>{v.favorevoli}<T size={13} weight="display" style={{ letterSpacing: 1 }}> a </T><T size={19} weight="display" color={C.coral}>{v.contrari}</T></T>
            </Pressable>
          ))}
          <Button label="Tutti i voti" variant="outline" style={{ marginTop: 8 }} onPress={() => router.push('/parlamento?vista=voti')} />
        </Card>
      ) : null}

      <View style={{ gap: 12, paddingTop: 10 }}>
        <Section title="Cosa cambia per te" link="Tutte" onLink={() => router.push('/spiegate')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }} style={{ marginHorizontal: -16 }}>
          {SPIEGAZIONI.map((sp, i) => (
            <Card key={sp.id} tono={(['corallo', 'chiaro', 'giallo'] as const)[i % 3]} style={{ width: 226, minHeight: 170, gap: 14, justifyContent: 'space-between' }} onPress={() => router.push(`/spiegata/${sp.id}`)}>
              <T size={19} weight="display" lines={4}>{sp.titolo}</T>
              <Pill label={statoSpiegazione(sp) === 'È LEGGE' ? 'È legge' : 'In Parlamento'} bg={C.bg} style={{ alignSelf: 'flex-start' }} />
            </Card>
          ))}
        </ScrollView>
      </View>

      {LEGGI.length > 0 ? (
        <View style={{ gap: 12, paddingTop: 10 }}>
          <Section title="Leggi che si muovono" link="Tutte" onLink={() => router.push('/leggi')} />
          {LEGGI.filter((l) => l !== legge).slice(0, 3).map((l) => (
            <Card key={l.id} style={{ gap: 12 }} onPress={() => router.push(`/legge/${l.id}`)}>
              <T size={16} weight="xbold" lines={3}>{fraseLegge(l)}</T>
              <Tappe current={l.tappa} prima={percorsoLegge(l).prima} compatta />
              <T size={12} weight="semi" color={C.grey}>{tappaBreve(l)}, {dataIt(l.data, { day: 'numeric', month: 'long' })}</T>
            </Card>
          ))}
        </View>
      ) : null}

      {!sondaggiVietati() ? (
        <Card tono="giallo" style={s.row} onPress={() => router.push('/sondaggi')}>
          <View style={{ flex: 1, gap: 4 }}>
            <T size={20} weight="display">Sondaggi</T>
            <T size={14}>Istituto per istituto, dal più recente</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5 }}>
            {[36, 24, 15].map((h) => <View key={h} style={{ width: 12, height: h, borderRadius: 5, backgroundColor: C.navy }} />)}
          </View>
        </Card>
      ) : null}

      <Pressable onPress={() => router.push('/info')} accessibilityRole="link" style={{ alignItems: 'center', gap: 4, paddingVertical: 10 }}>
        {AGGIORNATO ? <T size={11} weight="semi" color={C.grey}>Dati ufficiali aggiornati al {dataIt(AGGIORNATO, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</T> : null}
        <T size={13} color={C.greyLight} style={{ textDecorationLine: 'underline', textAlign: 'center' }}>Fonti, privacy e come funziona Politeca</T>
      </Pressable>
    </Screen>
  );
}
