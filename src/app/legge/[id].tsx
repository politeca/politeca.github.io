import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { CalcolaImu, DDL_IMU } from '@/components/CalcolaImu';
import { Tappe } from '@/components/charts';
import { VotoInArrivo } from '@/components/VotoInArrivo';
import { CosaCambia } from '@/components/Spiegazione';
import { Back, Button, Card, Condividi, LinkEsterno, Note, Screen, Section, StackBar, T, s } from '@/components/ui';
import { inAula, votiInArrivo, statoLegge, dataIt, nomeVoto, trovaLegge, votiDellaLegge, percorsoLegge } from '@/data/parlamento';
import { spiegazioneDi } from '@/data/spiegazioni';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

const COSA_VUOL_DIRE = [
  ['Proposta', 'Il testo viene presentato alla Camera o al Senato: si può partire da una o dall\'altro.'],
  ['Commissione', 'Un gruppo ristretto di parlamentari che si occupa di quel tema studia il testo e può modificarlo.'],
  ['Aula', 'Il testo arriva davanti a tutti i deputati o a tutti i senatori, che lo discutono e lo votano.'],
  ['L\'altra Camera', 'Il testo rifà lo stesso percorso nell\'altro ramo del Parlamento. Se viene cambiato, torna indietro: Camera e Senato devono approvare lo stesso identico testo.'],
  ['Legge', 'Il Presidente della Repubblica la promulga e viene pubblicata in Gazzetta Ufficiale.'],
];

export default function Legge() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const l = trovaLegge(id);
  const seg = useSeguiti();
  const [aiuto, setAiuto] = useState(false);

  if (!l) {
    return (
      <Screen>
        <Back />
        <T size={24} weight="display">Legge non trovata</T>
        <Button label="Vedi tutte le leggi in corso" onPress={() => router.dismissTo('/leggi')} />
      </Screen>
    );
  }
  const segue = seg.segueLegge(l.id);
  const voti = votiDellaLegge(l.id);
  const inArrivo = votiInArrivo(l.id);
  const via = percorsoLegge(l);
  const sp = spiegazioneDi(l.id, l.titoloCompleto);
  const imu = l.id === DDL_IMU;
  const titolo = sp?.titolo ?? l.titolo;

  return (
    <Screen>
      <Back right={
        <View style={[s.row, { gap: 8 }]}>
          <Condividi testo={`${l.titolo}: a che punto è la legge e cosa cambia.`} percorso={`/legge/${l.id}`} />
          <Button label={segue ? 'La segui' : 'Segui'} icona={segue ? 'check' : 'plus'} variant={segue ? 'outline' : 'primary'} style={{ minHeight: 44, borderRadius: 22, paddingHorizontal: 18 }} onPress={() => seg.alternaLegge(l.id)} />
        </View>
      } />
      <View style={{ gap: 8, paddingHorizontal: 4 }}>
        <T size={titolo.length > 90 ? 20 : 24} weight="display" titolo>{titolo}</T>
        <T size={13} weight="semi" color={C.grey}>{l.fase}{l.natura && l.natura !== 'ordinaria' ? `, legge ${l.natura}` : ''}. {statoLegge(l)}, {dataIt(l.data)}</T>
      </View>

      {imu ? <CalcolaImu /> : null}
      <CosaCambia sp={sp} ddl={l.id} tono={imu ? 'scuro' : 'giallo'} />

      <Card style={{ gap: 14 }}>
        <T size={19} weight="display" titolo>A che punto è</T>
        <Tappe current={l.tappa} prima={via.prima} torna={/con modificaz/.test(l.stato)} />
        <T size={14} weight="semi">{via.testo}</T>
        <Pressable onPress={() => setAiuto(!aiuto)} accessibilityRole="button" accessibilityState={{ expanded: aiuto }} hitSlop={10}>
          <T size={14} weight="xbold" style={{ textDecorationLine: 'underline' }}>{aiuto ? 'Chiudi la spiegazione' : 'Cosa vogliono dire queste tappe?'}</T>
        </Pressable>
        {aiuto ? COSA_VUOL_DIRE.map(([nome, testo]) => (
          <View key={nome} style={{ gap: 2 }}>
            <T size={14} weight="xbold">{nome}</T>
            <T size={13} weight="semi" color={C.greyLight}>{testo}</T>
          </View>
        )) : null}
      </Card>

      <View style={{ gap: 12, paddingTop: 6 }}>
        <Section title="Chi l'ha votata al Senato" />
        {inArrivo.map((a) => <VotoInArrivo key={a.ddl} a={a} />)}
        {voti.length ? voti.map((v) => (
          <Card key={v.id} tono="scuro" style={{ gap: 12 }} onPress={() => router.push(`/voto/${v.id}`)}>
            <View style={{ flexDirection: 'row', gap: 22 }}>
              {([[v.favorevoli, 'sì', C.yellow], [v.contrari, 'no', C.coral], [v.astenuti, 'astenuti', C.greyLight]] as const).map(([n, nome, col]) => (
                <View key={nome} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}><T size={26} weight="display" color={col}>{n}</T><T size={13}>{nome}</T></View>
              ))}
            </View>
            <StackBar parts={[{ value: v.favorevoli, color: C.yellow }, { value: v.contrari, color: C.coral }, { value: v.astenuti, color: C.greyLight }]} />
            <View style={s.rowBetween}>
              <T size={12} weight="semi" color={C.grey} style={{ flex: 1 }}>{nomeVoto(v)}, {dataIt(v.data)}: {v.esito}</T>
              <T size={13} weight="xbold" color={C.yellow}>Chi ha votato</T>
            </View>
          </Card>
        )) : inArrivo.length ? null : (
          <T size={14} weight="semi" color={C.greyLight} style={{ paddingHorizontal: 4 }}>{l.tappa === 4 ? 'Il dettaglio del voto al Senato su questa legge non è disponibile.' : 'Il Senato non ha ancora votato questa legge in Aula. Quando succede, qui vedi chi ha votato sì, no o si è astenuto.'}{inAula(l) ? " Se l'Aula ha votato da poco, l'esito compare appena il Senato lo pubblica: può volerci qualche ora." : ''}</T>
        )}
      </View>

      <Card padding={0} style={{ paddingHorizontal: 20, paddingVertical: 8, borderRadius: 32 }}>
        {[
          ['Titolo ufficiale', l.titoloCompleto],
          ['Chi l\'ha proposta', l.iniziativa ?? '—'],
          ['Presentata il', l.presentato ? dataIt(l.presentato) : '—'],
          ['Origine', l.governo ? 'Governo' : 'Parlamentari'],
        ].map(([k, v], i) => (
          <View key={k} style={[{ paddingVertical: 12, gap: 2 }, i < 3 && s.divider]}>
            <T size={12} weight="semi" color={C.grey}>{k}</T>
            <T size={14}>{v}</T>
          </View>
        ))}
      </Card>

      <LinkEsterno label="Scheda ufficiale e testo sul sito del Senato" onPress={() => Linking.openURL(`https://www.senato.it/leggi-e-documenti/disegni-di-legge/scheda-ddl?did=${l.scheda ?? ''}`)} />
      <Note>Fonte: dati.senato.it. Il voto della Camera arriverà quando il suo archivio dati, ora in manutenzione, riaprirà.</Note>
    </Screen>
  );
}
