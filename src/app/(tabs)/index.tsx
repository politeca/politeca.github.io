import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { ArcoVoto } from '@/components/charts';
import { NotiziaCard } from '@/components/NotiziaCard';
import { Button, Card, Chip, FilaChip, Logo, NessunDato, Pill, Screen, Section, T, s } from '@/components/ui';
import { ANNO, riepilogoAnno } from '@/data/anno';
import { AGGIORNATO, LEGGI, tappaBreve, VOTI_SENATO, approvato, dataIt, nomeVoto } from '@/data/parlamento';
import { quanto, useNotizie } from '@/data/notizie';
import { useSeguiti } from '@/data/seguiti';
import { SPIEGAZIONI, statoSpiegazione, titoloSemplice } from '@/data/spiegazioni';
import { C } from '@/theme';

const FILTRI = ['Tutte', 'Governo', 'Parlamento', 'Europa', 'Politica'];

export default function Oggi() {
  const [filtro, setFiltro] = useState('Tutte');
  const ultimo = VOTI_SENATO[0];
  const news = useNotizie();
  const seg = useSeguiti();
  const notizie = news.notizie.filter((n) => filtro === 'Tutte' || n.categoria === filtro);
  const oggi = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  const statoNews = news.caricamento ? 'Aggiorno…' : news.errore ? 'Non raggiungibili' : news.quando ? `Controllate ${quanto(news.quando)}` : 'Controllate';

  return (
    <Screen onRefresh={news.aggiorna}>
      <View style={s.rowBetween}>
        <View style={s.row}>
          <Logo />
          <T size={16} weight="xbold" style={{ letterSpacing: 1.5 }}>POLITECA</T>
        </View>
        <Pressable onPress={() => router.push('/notifiche')} accessibilityRole="button" accessibilityLabel={seg.quanteNovita ? `Seguiti, ${seg.quanteNovita} novità` : 'Politici e leggi che segui'} style={[s.tasto, { width: 44, paddingHorizontal: 0 }]}>
          <Feather name="bell" size={20} color={C.white} />
          {seg.quanteNovita > 0 ? (
            <View style={{ position: 'absolute', top: -5, right: -5, minWidth: 20, height: 20, paddingHorizontal: 5, borderRadius: 10, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}>
              <T size={11} weight="xbold" color={C.navy}>{seg.quanteNovita > 9 ? '9+' : seg.quanteNovita}</T>
            </View>
          ) : null}
        </Pressable>
      </View>

      <View>
        <T size={12} color={C.grey} style={{ letterSpacing: 1.2 }}>{oggi}</T>
        <T size={38} weight="display" titolo style={{ letterSpacing: -1.4 }}>Oggi in{'\n'}<T size={38} weight="display" color={C.yellow} style={{ letterSpacing: -1.4 }}>politica.</T></T>
      </View>

      {new Date() < new Date('2027-02-01') && riepilogoAnno() ? (
        <Card style={{ backgroundColor: C.yellow, flexDirection: 'row', alignItems: 'center', gap: 14 }} onPress={() => router.push('/anno')}>
          <View style={{ flex: 1 }}>
            <T size={11} weight="xbold" color={C.navy} style={{ letterSpacing: 1.2 }}>NOVITÀ</T>
            <T size={18} weight="displayBold" color={C.navy}>Il {ANNO} al Senato</T>
            <T size={12} weight="semi" color={C.navy}>Un anno di voti in un minuto, da condividere.</T>
          </View>
          <Feather name="play-circle" size={34} color={C.navy} />
        </Card>
      ) : null}

      {ultimo ? (
        <View style={{ gap: 10 }}>
          <Card padding={20} style={{ gap: 14, backgroundColor: C.card2, borderRadius: 28 }} onPress={() => router.push(`/voto/${ultimo.id}`)}>
            <View style={s.rowBetween}>
              <T size={11} weight="xbold" color={C.yellow} style={{ letterSpacing: 1.6 }}>{ultimo.tipo === 'fiducia' ? 'ULTIMA FIDUCIA' : 'ULTIMO VOTO'} · SENATO</T>
              <T size={11} weight="semi" color={C.grey}>{dataIt(ultimo.data, { day: 'numeric', month: 'short' }).toUpperCase()}</T>
            </View>
            <ArcoVoto idVoto={ultimo.id} larghezza={290} favorevoli={ultimo.favorevoli} contrari={ultimo.contrari} astenuti={ultimo.astenuti} />
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 26 }}>
              {([[ultimo.favorevoli, 'SÌ', C.yellow], [ultimo.contrari, 'NO', C.coral], [ultimo.astenuti, 'ASTENUTI', C.greyLight]] as const).map(([n, label, col]) => (
                <View key={label} style={{ alignItems: 'center' }}><T size={32} weight="display" color={col}>{n}</T><T size={10} weight="bold" color={C.grey} style={{ letterSpacing: 2 }}>{label}</T></View>
              ))}
            </View>
            <T size={17} weight="bold" lines={4}>{titoloSemplice(ultimo.ddl, ultimo.titolo)}</T>
            <View style={s.rowBetween}>
              <View style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, backgroundColor: approvato(ultimo) ? 'rgba(250,204,21,0.14)' : 'rgba(251,113,133,0.14)' }}>
                <T size={12} weight="bold" color={approvato(ultimo) ? C.yellow : C.coral}>● {ultimo.esito.charAt(0).toUpperCase() + ultimo.esito.slice(1)}</T>
              </View>
              <T size={13} weight="semi">Chi ha votato come →</T>
            </View>
          </Card>
          {VOTI_SENATO.slice(1, 3).map((v) => (
            <Card key={v.id} padding={12} style={s.row} onPress={() => router.push(`/voto/${v.id}`)}>
              <View style={{ flex: 1, gap: 2 }}>
                <T size={13} lines={2}>{titoloSemplice(v.ddl, v.titolo)}</T>
                <T size={11} weight="semi" color={C.grey}>{dataIt(v.data, { day: 'numeric', month: 'long' })} · {nomeVoto(v)}</T>
              </View>
              <T size={13} weight="xbold"><T size={13} weight="xbold" color={C.yellow}>{v.favorevoli}</T> – <T size={13} weight="xbold" color={C.coral}>{v.contrari}</T></T>
            </Card>
          ))}
          <Button label="Tutti i voti del Senato" variant="outline" onPress={() => router.push('/parlamento?vista=voti')} />
        </View>
      ) : <NessunDato />}

      <View style={{ gap: 10 }}>
        <Section title="Cosa cambia per te" link="Tutte" onLink={() => router.push('/spiegate')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 20 }} style={{ marginRight: -20 }}>
          {SPIEGAZIONI.map((sp) => {
            const stato = statoSpiegazione(sp);
            return (
              <Card key={sp.id} padding={16} style={{ width: 232, gap: 10, justifyContent: 'space-between' }} onPress={() => router.push(`/spiegata/${sp.id}`)}>
                <Pill label={stato} bg={stato === 'È LEGGE' ? C.yellow : C.line} color={stato === 'È LEGGE' ? C.navy : C.white} style={{ alignSelf: 'flex-start' }} />
                <T size={15} weight="xbold" lines={3} style={{ flex: 1 }}>{sp.titolo}</T>
                <T size={12} color={C.yellow}>Leggi in un minuto →</T>
              </Card>
            );
          })}
        </ScrollView>
      </View>

      {LEGGI.length > 0 && (
        <View style={{ gap: 10 }}>
          <Section title="Leggi che si muovono" link="Tutte" onLink={() => router.push('/leggi')} />
          {LEGGI.slice(0, 3).map((l) => (
            <Card key={l.id} padding={12} style={s.row} onPress={() => router.push(`/legge/${l.id}`)}>
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
                <T size={9} color={C.grey}>{dataIt(l.data, { month: 'short' }).toUpperCase()}</T>
                <T size={16} weight="xbold">{dataIt(l.data, { day: 'numeric' })}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T size={13} lines={2}>{titoloSemplice(l.id, l.titolo)}</T>
                <T size={11} weight="semi" color={C.grey}>{tappaBreve(l)} · {l.fase}</T>
              </View>
              {l.tappa === 4 ? <Pill label="LEGGE" bg={C.teal} /> : <Feather name="chevron-right" size={18} color={C.grey} />}
            </Card>
          ))}
        </View>
      )}

      <View style={{ gap: 10 }}>
        <View style={s.rowBetween}>
          <T size={16} weight="displayBold" titolo>Notizie</T>
          <View style={[s.row, { gap: 6 }]}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: news.errore ? C.coral : C.teal }} />
            <T size={11} color={news.errore ? C.coral : C.teal}>{statoNews}</T>
          </View>
        </View>
        <FilaChip>{FILTRI.map((f) => <Chip key={f} label={f} on={filtro === f} onPress={() => setFiltro(f)} />)}</FilaChip>
        {news.caricamento && news.notizie.length === 0 ? <ActivityIndicator color={C.yellow} style={{ marginVertical: 20 }} /> : null}
        {notizie[0] && Date.now() - notizie[0].data.getTime() > 6 * 3600000 ? <T size={11} weight="semi" color={C.grey}>Le fonti non hanno pubblicato altro nelle ultime ore: succede di notte e nei giorni festivi.</T> : null}
        {notizie.slice(0, 6).map((n) => <NotiziaCard key={n.id} n={n} />)}
        {!news.caricamento && notizie.length === 0 ? (
          <Card style={{ gap: 10 }}>
            <T size={13} color={C.greyLight}>{news.errore ? 'Le notizie non si caricano: controlla la connessione.' : 'Nessuna notizia in questa categoria.'}</T>
            {news.errore ? <Button label="Riprova" variant="outline" onPress={news.aggiorna} /> : null}
          </Card>
        ) : null}
        {notizie.length > 6 ? <Button label={`Tutte le notizie (${news.notizie.length})`} variant="outline" onPress={() => router.push('/notizie')} /> : null}
      </View>

      <Pressable onPress={() => router.push('/info')} accessibilityRole="link" style={{ alignItems: 'center', gap: 4, paddingVertical: 8 }}>
        {AGGIORNATO ? <T size={11} weight="semi" color={C.grey}>Dati ufficiali aggiornati al {dataIt(AGGIORNATO, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</T> : null}
        <T size={12} color={C.greyLight} style={{ textDecorationLine: 'underline' }}>Fonti, privacy e come funziona Politeca</T>
      </Pressable>
    </Screen>
  );
}
