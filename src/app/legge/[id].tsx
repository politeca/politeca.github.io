import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Tappe } from '@/components/charts';
import { CosaCambia } from '@/components/Spiegazione';
import { Back, Button, Card, Condividi, LinkEsterno, Note, Pill, Screen, Section, StackBar, T, s } from '@/components/ui';
import { STATO_LEGGE, approvato, dataIt, nomeVoto, trovaLegge, votiDellaLegge, percorsoLegge } from '@/data/parlamento';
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
        <T size={18} weight="xbold">Legge non trovata</T>
        <Button label="Vedi tutte le leggi in corso" variant="outline" onPress={() => router.replace('/leggi')} />
      </Screen>
    );
  }
  const segue = seg.segueLegge(l.id);
  const voti = votiDellaLegge(l.id);
  const via = percorsoLegge(l);
  const sp = spiegazioneDi(l.id, l.titoloCompleto);

  return (
    <Screen gap={12}>
      <Back right={<Condividi testo={`${l.titolo}: a che punto è la legge e cosa cambia.`} percorso={`/legge/${l.id}`} />} />
      <View style={{ gap: 8 }}>
        <View style={[s.row, { gap: 6 }]}>
          <Pill label={l.fase} bg={C.coral} />
          {l.natura ? <Pill label={l.natura.toUpperCase()} bg={C.line} color={C.white} /> : null}
        </View>
        <T size={21} weight="displayBold" titolo style={{ lineHeight: 28 }}>{l.titolo}</T>
        <T size={12} color={C.grey}>{STATO_LEGGE[l.stato] ?? l.stato} · {dataIt(l.data)}</T>
      </View>

      <Card style={{ gap: 12 }}>
        <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>A CHE PUNTO È</T>
        <Tappe current={l.tappa} prima={via.prima} />
        <T size={13} weight="semi" color={C.greyLight}>{via.testo}</T>
        <Pressable onPress={() => setAiuto(!aiuto)} accessibilityRole="button" accessibilityState={{ expanded: aiuto }} style={{ paddingVertical: 6 }}>
          <T size={12} weight="xbold" color={C.yellow}>{aiuto ? 'Chiudi la spiegazione' : 'Cosa vogliono dire queste tappe?'}</T>
        </Pressable>
        {aiuto ? COSA_VUOL_DIRE.map(([nome, testo]) => (
          <View key={nome} style={{ gap: 2 }}>
            <T size={12} weight="xbold">{nome}</T>
            <T size={12} weight="semi" color={C.greyLight}>{testo}</T>
          </View>
        )) : null}
      </Card>

      <Button label={segue ? '★ La segui · tocca per smettere' : '+ Segui questa legge'} variant={segue ? 'outline' : 'primary'} onPress={() => seg.alternaLegge(l.id)} />

      <CosaCambia sp={sp} />

      <View style={{ gap: 8 }}>
        <Section title="Chi l'ha votata al Senato" />
        {voti.length ? voti.map((v) => (
          <Card key={v.id} padding={14} style={{ gap: 8 }} onPress={() => router.push(`/voto/${v.id}`)}>
            <View style={s.rowBetween}>
              <T size={11} color={C.grey}>{dataIt(v.data)} · {nomeVoto(v)}</T>
              <T size={11} weight="xbold" color={approvato(v) ? C.yellow : C.coral}>{v.esito.toUpperCase()}</T>
            </View>
            <StackBar height={8} parts={[{ value: v.favorevoli, color: C.yellow }, { value: v.contrari, color: C.coral }, { value: v.astenuti, color: C.greyLight }]} />
            <View style={s.rowBetween}>
              <T size={12} color={C.greyLight}>Sì {v.favorevoli} · No {v.contrari} · Astenuti {v.astenuti}</T>
              <T size={12} color={C.yellow}>Chi ha votato →</T>
            </View>
          </Card>
        )) : (
          <T size={12} weight="semi" color={C.greyLight}>{l.tappa === 4 ? 'Il dettaglio del voto al Senato su questa legge non è disponibile.' : 'Il Senato non ha ancora votato questa legge in Aula. Quando succede, qui vedi chi ha votato sì, no o si è astenuto.'}</T>
        )}
      </View>

      <Card style={{ gap: 6 }}>
        <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>TITOLO UFFICIALE</T>
        <T size={13} weight="semi" color={C.greyLight}>{l.titoloCompleto}</T>
      </Card>

      <Card padding={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
        {[
          ['Chi l\'ha proposta', l.iniziativa ?? '—'],
          ['Presentata il', l.presentato ? dataIt(l.presentato) : '—'],
          ['Origine', l.governo ? 'Governo' : 'Parlamentari'],
        ].map(([k, v], i) => (
          <View key={k} style={[{ paddingVertical: 10, gap: 2 }, i < 2 && s.divider]}>
            <T size={11} weight="semi" color={C.grey}>{k}</T>
            <T size={13}>{v}</T>
          </View>
        ))}
      </Card>


      <LinkEsterno label="Scheda ufficiale e testo sul sito del Senato" onPress={() => Linking.openURL(`https://www.senato.it/leggi-e-documenti/disegni-di-legge/scheda-ddl?did=${l.scheda ?? ''}`)} />
      <Note>Fonte: dati.senato.it. Il voto della Camera arriverà quando il suo archivio dati, ora in manutenzione, riaprirà.</Note>
    </Screen>
  );
}
