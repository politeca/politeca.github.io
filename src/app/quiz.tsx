import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { Back, Barra, Button, Card, Icona, Screen, T, Title, s } from '@/components/ui';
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
    <Screen fondo="giallo" fissa gap={14}>
      <Back label="Scopri" />
      <Title>{QUIZ.titolo}</Title>

      {finito ? (
        <Card tono="scuro" style={{ gap: 14, alignItems: 'center', paddingVertical: 30 }}>
          <T size={14} color={C.grey}>Il tuo punteggio</T>
          <T size={64} weight="display" color={C.yellow}>{punti}/{tot}</T>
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
            <T size={14}>Domanda {i + 1} di {tot}</T>
            <T size={14} weight="xbold">{punti} {punti === 1 ? 'punto' : 'punti'}</T>
          </View>
          <Barra quota={((i + 1) / tot) * 100} />
          <T size={24} weight="display" style={{ paddingHorizontal: 4, paddingVertical: 6 }}>{d.domanda}</T>
          {d.opzioni.map((o, k) => {
            const giusta = scelta !== null && k === d.giusta;
            const sbagliata = scelta === k && k !== d.giusta;
            return (
              <Pressable key={o} accessibilityRole="button" disabled={scelta !== null} onPress={() => rispondi(k)} style={{ opacity: scelta !== null && !giusta && !sbagliata ? 0.6 : 1 }}>
                <Card tono={giusta ? 'notte' : sbagliata ? 'corallo' : 'chiaro'} padding={18} style={[s.rowBetween, { minHeight: 60 }]}>
                  <T size={16} weight="xbold" style={{ flex: 1 }}>{o}</T>
                  {giusta || sbagliata ? <Icona name={giusta ? 'check' : 'x'} size={22} color={C.yellow} /> : null}
                </Card>
              </Pressable>
            );
          })}
          {scelta !== null && (
            <Card tono="scuro" style={{ gap: 12 }}>
              <T size={20} weight="display" color={scelta === d.giusta ? C.yellow : C.coral}>{scelta === d.giusta ? 'Esatto!' : 'Non proprio.'}</T>
              <T size={15} weight="semi">{d.spiegazione}</T>
              <Button label={i === tot - 1 ? 'Vedi il risultato' : 'Avanti'} onPress={avanti} />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
