import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Back, Button, Card, Chip, Note, Screen, Section, T, s } from '@/components/ui';
import { ETICHETTA, FONTI_TEST, MIN_POSIZIONI, PARTITI, PROPOSTE, RISPOSTE, calcolaRisultato } from '@/data/test';
import { condividi } from '@/condividi';
import { cancellaRisposte, caricaRisposte, risposteTest } from '@/data/testStato';
import { C } from '@/theme';

const COLORE_POS = { S: C.teal, N: C.coral, '~': C.greyLight, '?': C.grey } as const;

export default function Risultato() {
  const [risposte, setRisposte] = useState(risposteTest);
  const [aperta, setAperta] = useState<number | null>(null);
  const [copiato, setCopiato] = useState(false);
  const [partito, setPartito] = useState<string | null>(null);
  useEffect(() => { caricaRisposte().then((r) => setRisposte([...r])); }, []);

  const risultato = calcolaRisultato(risposte);
  const date = risposte.filter((r) => r !== null).length;
  const primo = risultato[0];
  const primi = risultato.filter((r) => r.percentuale === primo?.percentuale).map((r) => r.partito);
  const elenco = primi.length > 1 ? `${primi.slice(0, -1).join(', ')} e ${primi[primi.length - 1]}` : primi[0];
  const vicini = risultato.filter((r) => primo && r.percentuale < primo.percentuale && primo.percentuale - r.percentuale <= 3).map((r) => r.partito);
  const manda = async () => { if ((await condividi(primi.length > 1 ? `Ho fatto il test di Politeca: i partiti più vicini a me sono ${elenco} (${primo.percentuale}%). E tu?` : `Ho fatto il test di Politeca: il partito più vicino a me è ${elenco} (${primo.percentuale}%). E tu?`, '/test')) === 'copiato') { setCopiato(true); setTimeout(() => setCopiato(false), 2000); } };

  if (date < 5 || !primo) {
    return (
      <Screen>
        <Back label="Test" />
        <T size={22} weight="xbold">Rispondi ad almeno 5 domande</T>
        <T size={13} weight="semi" color={C.greyLight}>Con meno risposte il confronto con i partiti non sarebbe affidabile. Finora ne hai date {date}.</T>
        <Button label="Torna al test" onPress={() => router.replace('/test')} />
      </Screen>
    );
  }

  return (
    <Screen gap={12}>
      <Back label="Test" />
      <View>
        <T size={12} color={C.grey} style={{ letterSpacing: 1.2 }}>IL TUO RISULTATO · {date} RISPOSTE SU {PROPOSTE.length}</T>
        <T size={23} weight="display" titolo style={{ marginTop: 4 }}>{primi.length > 1 ? 'I partiti più vicini a te sono ' : 'Il partito più vicino a te è '}<T size={23} weight="display" color={C.yellow}>{elenco}</T></T>
        {vicini.length ? <T size={13} weight="semi" color={C.greyLight} style={{ marginTop: 6 }}>Quasi alla pari: {vicini.join(', ')}. Con differenze così piccole l'ordine conta poco.</T> : null}
      </View>

      <Card style={{ gap: 10 }}>
        <Section title="Quanto sei vicino a ogni partito" />
        {risultato.map((r) => (
          <Pressable key={r.partito} onPress={() => setPartito(partito === r.partito ? null : r.partito)} style={[s.row, { gap: 10 }]}>
            <T size={12} style={{ width: 150 }} lines={1} color={partito === r.partito ? C.yellow : C.white}>{r.partito}</T>
            <View style={{ flex: 1, height: 10, borderRadius: 99, backgroundColor: C.bg }}>
              <View style={{ width: `${r.percentuale}%`, height: 10, borderRadius: 99, backgroundColor: C.yellow }} />
            </View>
            <T size={12} weight="xbold" style={{ width: 38, textAlign: 'right' }}>{r.percentuale}%</T>
          </Pressable>
        ))}
        <T size={10} weight="semi" color={C.grey}>Tocca un partito per vedere le sue posizioni qui sotto. Mostriamo solo i partiti con almeno {MIN_POSIZIONI} posizioni documentate sui temi a cui hai risposto.</T>
      </Card>

      <View style={[s.row, { gap: 6, flexWrap: 'wrap' }]}>
        <Chip label="Tutti i partiti" on={partito === null} onPress={() => setPartito(null)} />
        {risultato.slice(0, 4).map((r) => <Chip key={r.partito} label={r.partito} on={partito === r.partito} onPress={() => setPartito(r.partito)} />)}
      </View>

      <Section title="Frase per frase" />
      {PROPOSTE.map((p, i) => {
        const tua = risposte[i];
        const open = aperta === i;
        return (
          <Card key={p.n} padding={14} style={{ gap: 8 }} onPress={() => setAperta(open ? null : i)}>
            <T size={10} weight="xbold" color={C.coral}>{p.tema}</T>
            <T size={14} weight="xbold">{p.testo}</T>
            <T size={12} color={C.yellow}>Tu: {tua === null ? 'non hai risposto' : RISPOSTE[tua]}</T>
            {PARTITI.map((nome, ip) => {
              if (partito && partito !== nome) return null;
              if (!open && !partito) return null;
              const [pos, fonte] = p.posizioni[ip];
              const nota = p.note[nome];
              return (
                <View key={nome} style={{ gap: 2, paddingTop: 6, borderTopWidth: 1, borderTopColor: C.line }}>
                  <View style={s.rowBetween}>
                    <T size={12}>{nome}</T>
                    <T size={11} weight="xbold" color={COLORE_POS[pos]}>{ETICHETTA[pos]}</T>
                  </View>
                  {nota ? <T size={11} weight="semi" color={C.grey}>{nota}</T> : null}
                  {fonte && FONTI_TEST[fonte] ? (
                    <Pressable onPress={() => Linking.openURL(FONTI_TEST[fonte][1])}><T size={11} color={C.sky}>Fonte: {FONTI_TEST[fonte][0]} ↗</T></Pressable>
                  ) : null}
                </View>
              );
            })}
            {!open && !partito ? <T size={11} color={C.grey}>Tocca per vedere le posizioni dei partiti</T> : null}
          </Card>
        );
      })}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label={copiato ? 'Link copiato' : 'Condividi'} style={{ flex: 1 }} onPress={manda} />
        <Button label="Rifai il test" variant="outline" style={{ flex: 1 }} onPress={() => router.replace('/test')} />
      </View>
      <Pressable onPress={() => { cancellaRisposte(); router.replace('/test'); }} accessibilityRole="button" style={{ alignItems: 'center', paddingVertical: 6 }}>
        <T size={12} color={C.grey} style={{ textDecorationLine: 'underline' }}>Cancella le mie risposte da questo dispositivo</T>
      </Pressable>
      <Note>Calcolo: per ogni proposta confrontiamo la tua risposta con la posizione del partito (favorevole, contraria o non netta) e facciamo la media. Le posizioni non trovate non contano. Posizioni aggiornate all'11 dicembre 2026.</Note>
      <View style={[s.row, { justifyContent: 'center', gap: 8 }]}>
        <Feather name="lock" size={14} color={C.grey} />
        <T size={12} weight="semi" color={C.grey}>Le tue risposte restano solo su questo dispositivo</T>
      </View>
    </Screen>
  );
}
