import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Back, Button, Card, Screen, T, Title, s } from '@/components/ui';
import { condividi } from '@/condividi';
import { QUIZ, type Domanda } from '@/data/contenuti';
import { C } from '@/theme';

const mescola = <X,>(a: X[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const nuovaPartita = (): Domanda[] => mescola(QUIZ.domande).slice(0, QUIZ.quante);

export default function Quiz() {
  const [domande, setDomande] = useState(nuovaPartita);
  const [i, setI] = useState(0);
  const [scelta, setScelta] = useState<number | null>(null);
  const [punti, setPunti] = useState(0);
  const [copiato, setCopiato] = useState(false);
  const tot = domande.length;
  const finito = i >= tot;
  const d = domande[i];

  const rispondi = (k: number) => {
    if (scelta !== null) return;
    setScelta(k);
    if (k === d.giusta) setPunti(punti + 1);
  };
  const avanti = () => { setScelta(null); setI(i + 1); };
  const ricomincia = () => { setDomande(nuovaPartita()); setI(0); setScelta(null); setPunti(0); };
  const manda = async () => { if ((await condividi(`Ho fatto ${punti} su ${tot} al quiz di Politeca sul Parlamento. Fai di meglio?`, '/quiz')) === 'copiato') { setCopiato(true); setTimeout(() => setCopiato(false), 2000); } };

  return (
    <Screen fissa gap={14}>
      <Back label="Scopri" />
      <Title>{QUIZ.titolo}</Title>

      {finito ? (
        <Card style={{ gap: 12, alignItems: 'center', paddingVertical: 28 }}>
          <T size={14} color={C.grey}>Il tuo punteggio</T>
          <T size={48} weight="display" color={C.yellow}>{punti}/{tot}</T>
          <T size={14} style={{ textAlign: 'center' }}>{punti === tot ? 'Perfetto: conosci il Parlamento come le tue tasche.' : punti >= tot / 2 ? 'Bene! Qualche dettaglio da ripassare nel glossario.' : 'Nessun problema: il glossario è fatto apposta.'}</T>
          <Button label="Altre domande" onPress={ricomincia} style={{ alignSelf: 'stretch' }} />
          <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
            <Button label={copiato ? 'Link copiato' : 'Sfida un amico'} variant="outline" onPress={manda} style={{ flex: 1 }} />
            <Button label="Glossario" variant="outline" onPress={() => router.push('/glossario')} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <>
          <View style={s.rowBetween}>
            <T size={13} color={C.grey}>Domanda {i + 1} di {tot}</T>
            <T size={13} color={C.yellow}>{punti} {punti === 1 ? 'punto' : 'punti'}</T>
          </View>
          <View style={{ height: 6, borderRadius: 99, backgroundColor: C.card }}>
            <View style={{ width: `${((i + 1) / tot) * 100}%`, height: 6, borderRadius: 99, backgroundColor: C.yellow }} />
          </View>
          <Card padding={20}><T size={20} weight="xbold">{d.domanda}</T></Card>
          {d.opzioni.map((o, k) => {
            const giusta = scelta !== null && k === d.giusta;
            const sbagliata = scelta === k && k !== d.giusta;
            return (
              <Pressable key={o} accessibilityRole="button" disabled={scelta !== null} onPress={() => rispondi(k)} style={{ minHeight: 52, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderColor: giusta ? C.teal : sbagliata ? C.coral : C.card, backgroundColor: giusta ? 'rgba(45,212,191,0.12)' : sbagliata ? 'rgba(251,113,133,0.12)' : C.card }}>
                <T size={15} style={{ flex: 1 }}>{o}</T>
                {giusta || sbagliata ? <T size={15} weight="xbold" color={giusta ? C.teal : C.coral}>{giusta ? '✓' : '✕'}</T> : null}
              </Pressable>
            );
          })}
          {scelta !== null && (
            <Card style={{ gap: 10 }}>
              <T size={14} weight="xbold" color={scelta === d.giusta ? C.teal : C.coral}>{scelta === d.giusta ? 'Esatto!' : 'Non proprio.'}</T>
              <T size={13} weight="semi" color={C.greyLight}>{d.spiegazione}</T>
              <Button label={i === tot - 1 ? 'Vedi il risultato' : 'Avanti'} onPress={avanti} />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
