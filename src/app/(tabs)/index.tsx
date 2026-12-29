import { router } from 'expo-router';
import { ActivityIndicator, Pressable, View, useWindowDimensions } from 'react-native';

import { NotiziaRiga } from '@/components/NotiziaCard';
import { SchedaLegge } from '@/components/SchedaLegge';
import { VotoInArrivo } from '@/components/VotoInArrivo';
import { Button, Card, Icona, Logo, NessunDato, Screen, Section, StackBar, Su, T, Tondo, s } from '@/components/ui';
import { quanto, useNotizie } from '@/data/notizie';
import { AGGIORNATO, LEGGI, VOTI_SENATO, approvato, dataIt, inDiscussione, membriDi, votiInArrivo, type Legge } from '@/data/parlamento';
import { useSeguiti } from '@/data/seguiti';
import { SPIEGAZIONI, breveDi, fraseChiara } from '@/data/spiegazioni';
import { C } from '@/theme';

/** Le leggi in discussione da mettere in evidenza: prima quelle spiegate per esteso, poi le più vicine all'ultimo sì. */
function inEvidenza(quante: number): Legge[] {
  const peso = (l: Legge) => (SPIEGAZIONI.some((x) => x.ddl === l.id) ? 0 : l.tappa === 3 && breveDi(l.id) ? 1 : breveDi(l.id) ? 2 : 3);
  return LEGGI.filter(inDiscussione).map((l, i) => ({ l, i })).sort((a, b) => peso(a.l) - peso(b.l) || a.i - b.i).slice(0, quante).map((x) => x.l);
}

const GIOCHI = [['Vota tu', '/vota'], ['Test dei partiti', '/test'], ['Quiz', '/quiz']] as const;

export default function Oggi() {
  const { width } = useWindowDimensions();
  const news = useNotizie();
  const seg = useSeguiti();
  const oggi = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  // Qui solo Parlamento e Governo; se sono poche, si completa con le altre notizie di politica.
  const dalPalazzo = news.notizie.filter((n) => n.categoria === 'Parlamento' || n.categoria === 'Governo');
  const notizie = (dalPalazzo.length >= 4 ? dalPalazzo : news.notizie).slice(0, 4);
  const senzaNotizie = Boolean(news.errore) && !news.notizie.length;

  return (
    <Screen onRefresh={news.aggiorna}>
      <View style={[s.rowBetween, { paddingHorizontal: 4 }]}>
        <View style={{ gap: 2, flex: 1 }}>
          <View style={[s.row, { gap: 6 }]}><Logo size={20} /><T size={13} weight="semi" color={C.grey}>{oggi.charAt(0).toUpperCase() + oggi.slice(1)}</T></View>
          <T size={width < 375 ? 20 : 23} weight="display" titolo>Oggi in Parlamento</T>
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
      </View>

      {!LEGGI.length && !VOTI_SENATO.length ? <NessunDato /> : null}

      {LEGGI.length ? (
        <View style={{ gap: 12, paddingTop: 6 }}>
          <Section title="Leggi in discussione" link="Tutte" onLink={() => router.push('/leggi')} />
          {inEvidenza(3).map((l, i) => <SchedaLegge key={l.id} l={l} tono={i === 0 ? 'giallo' : undefined} />)}
        </View>
      ) : null}

      {VOTI_SENATO.length ? (
        <View style={{ gap: 12, paddingTop: 12 }}>
          <Section title="Appena votate" link="Tutte" onLink={() => router.push('/parlamento?vista=voti')} />
          {votiInArrivo().map((a) => <VotoInArrivo key={a.ddl} a={a} titolo />)}
          <Card tono="scuro" style={{ paddingVertical: 8 }}>
            {VOTI_SENATO.slice(0, 3).map((v, i) => (
              <Pressable key={v.id} accessibilityRole="link" onPress={() => router.push(`/voto/${v.id}`)} style={({ pressed }) => [{ gap: 9, paddingVertical: 14, opacity: pressed ? 0.7 : 1 }, i < 2 && s.divider]}>
                <T size={15} weight="xbold" lines={3}>{fraseChiara(v.ddl, v.titolo)}</T>
                <StackBar height={9} parts={[{ value: v.favorevoli, color: C.yellow }, { value: v.contrari, color: C.coral }, { value: v.astenuti, color: C.greyLight }]} />
                <T size={12} weight="semi" color={C.grey}><T size={12} weight="xbold">{approvato(v) ? 'Sì' : 'No'} del Senato</T>, {dataIt(v.data, { day: 'numeric', month: 'long' })}: {v.favorevoli} sì, {v.contrari} no{v.astenuti ? `, ${v.astenuti} astenuti` : ''}</T>
              </Pressable>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={{ gap: 12, paddingTop: 12 }}>
        <Section title="Chi c'è in Parlamento" />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {([['senato', 'Senato', 'senatori'], ['camera', 'Camera', 'deputati']] as const).map(([r, nome, chi]) => (
            <Card key={r} style={{ flex: 1, gap: 2 }} onPress={() => router.push(`/parlamento?ramo=${r}`)}>
              <T size={20} weight="display">{nome}</T>
              <T size={13} weight="semi" color={C.grey}>{membriDi(r).length} {chi}</T>
            </Card>
          ))}
        </View>
      </View>

      <View style={{ gap: 12, paddingTop: 12 }}>
        <Section title="Notizie" link="Tutte" onLink={() => router.push('/notizie')} />
        <Card style={{ paddingVertical: 8 }}>
          {news.caricamento && !news.notizie.length ? <ActivityIndicator color={C.yellow} style={{ marginVertical: 24 }} /> : null}
          {notizie.map((n, i) => <NotiziaRiga key={n.id} n={n} ultima={i === notizie.length - 1} />)}
          {!news.caricamento && !news.notizie.length ? <T size={14} weight="semi" style={{ paddingVertical: 14 }}>{news.errore ? 'Le notizie non si caricano: controlla la connessione.' : 'Nessuna notizia in questo momento.'}</T> : null}
          {senzaNotizie ? <Button label="Riprova" variant="outline" style={{ marginBottom: 10 }} onPress={news.aggiorna} /> : null}
          {news.quando ? <T size={11} weight="semi" color={C.grey} style={{ paddingVertical: 10 }}>Notizie controllate {quanto(news.quando)}</T> : null}
        </Card>
      </View>

      <View style={{ gap: 10, paddingTop: 14, paddingHorizontal: 4 }}>
        <T size={14} color={C.grey}>Hai due minuti? Mettiti alla prova</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GIOCHI.map(([nome, href]) => <Button key={nome} label={nome} variant="outline" style={{ minHeight: 44, borderRadius: 22, paddingHorizontal: 16 }} onPress={() => router.push(href)} />)}
        </View>
      </View>

      <Pressable onPress={() => router.push('/info')} accessibilityRole="link" style={{ alignItems: 'center', gap: 4, paddingVertical: 10 }}>
        {AGGIORNATO ? <T size={11} weight="semi" color={C.grey}>Dati ufficiali aggiornati al {dataIt(AGGIORNATO, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</T> : null}
        <View style={[s.row, { gap: 6 }]}><Icona name="info" size={15} color={C.grey} /><T size={13} color={C.grey} style={{ textDecorationLine: 'underline' }}>Fonti e privacy</T></View>
      </Pressable>
    </Screen>
  );
}
