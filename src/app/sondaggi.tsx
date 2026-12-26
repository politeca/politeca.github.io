import Feather from '@expo/vector-icons/Feather';
import { Linking, View } from 'react-native';

import { Back, Card, LinkEsterno, Note, Screen, Section, T, Title, s } from '@/components/ui';
import { SONDAGGI, sondaggiVietati } from '@/data/contenuti';
import { dataIt } from '@/data/parlamento';
import { C } from '@/theme';

const fmt = (v: number) => v.toFixed(1).replace('.', ',');

export default function Sondaggi() {
  if (sondaggiVietati()) {
    return (
      <Screen gap={12}>
        <Back label="Scopri" />
        <Title>Sondaggi</Title>
        <Card style={{ gap: 8 }}>
          <T size={16} weight="xbold">Pausa fino alla chiusura dei seggi</T>
          <T size={13} weight="semi" color={C.greyLight}>Nei 15 giorni prima di un voto la legge vieta di pubblicare sondaggi. Questa pagina torna dopo le elezioni.</T>
        </Card>
      </Screen>
    );
  }
  const max = Math.max(...SONDAGGI.partiti.map((x) => x.valore));
  const altri = Math.max(0, 100 - SONDAGGI.partiti.reduce((a, x) => a + x.valore, 0));

  return (
    <Screen gap={12}>
      <Back label="Scopri" />
      <Title>Sondaggi</Title>

      <Card style={{ gap: 10 }}>
        <View>
          <T size={15} weight="xbold">{SONDAGGI.fonte}</T>
          <T size={11} weight="semi" color={C.grey}>{dataIt(SONDAGGI.data)} · {SONDAGGI.periodo}</T>
        </View>
        {SONDAGGI.partiti.map((x) => (
          <View key={x.nome} style={[s.row, { gap: 8 }]}>
            <T size={12} style={{ width: 150 }} lines={1}>{x.nome}</T>
            <View style={{ flex: 1, height: 12, borderRadius: 6, backgroundColor: C.bg }}>
              <View style={{ width: `${(x.valore / max) * 100}%`, height: 12, borderRadius: 6, backgroundColor: C.yellow }} />
            </View>
            <T size={12} weight="xbold" style={{ width: 40, textAlign: 'right' }}>{fmt(x.valore)}%</T>
            <T size={10} color={!x.variazione ? C.grey : x.variazione > 0 ? C.teal : C.coral} style={{ width: 34, textAlign: 'right' }}>
              {x.variazione === null ? '' : x.variazione === 0 ? '=' : `${x.variazione > 0 ? '+' : '−'}${fmt(Math.abs(x.variazione))}`}
            </T>
          </View>
        ))}
        <View style={[s.row, { gap: 8 }]}>
          <T size={12} color={C.grey} style={{ width: 150 }}>Altri</T>
          <View style={{ flex: 1 }} />
          <T size={12} weight="xbold" color={C.grey} style={{ width: 40, textAlign: 'right' }}>{fmt(altri)}%</T>
          <View style={{ width: 34 }} />
        </View>
        <T size={10} weight="semi" color={C.grey}>Il numero piccolo è la variazione rispetto alla Supermedia {SONDAGGI.confronto}. Istituti: {SONDAGGI.istituti}.</T>
      </Card>

      <Card style={{ gap: 10 }}>
        <Section title="Le coalizioni" />
        {SONDAGGI.coalizioni.map((x) => (
          <View key={x.nome} style={s.rowBetween}>
            <T size={13}>{x.nome}</T>
            <T size={13} weight="xbold">{fmt(x.valore)}%</T>
          </View>
        ))}
        <T size={10} weight="semi" color={C.grey}>{SONDAGGI.notaCoalizioni}</T>
      </Card>

      <Card padding={14} style={{ gap: 6 }}>
        <T size={13} weight="xbold">Come si legge un sondaggio</T>
        <T size={12} weight="semi" color={C.greyLight}>È una stima, non un risultato. Ogni sondaggio ha un margine di errore di qualche punto: due partiti più vicini di così sono di fatto alla pari. Per questo usiamo una media di più istituti invece di un sondaggio solo.</T>
      </Card>

      <View style={[s.row, { alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(251,113,133,0.12)', borderWidth: 1.5, borderColor: C.coral, borderRadius: 16, padding: 14 }]}>
        <Feather name="alert-circle" size={18} color={C.coral} />
        <T size={12} weight="semi" style={{ flex: 1 }}>Nei 15 giorni prima di un voto la legge vieta di pubblicare sondaggi: in quel periodo questa pagina si nasconde.</T>
      </View>

      <LinkEsterno label="Leggi l'analisi completa su AGI" onPress={() => Linking.openURL(SONDAGGI.link)} />
      <Note>I sondaggi ufficiali si possono consultare anche sul sito sondaggipoliticoelettorali.it della Presidenza del Consiglio.</Note>
    </Screen>
  );
}
