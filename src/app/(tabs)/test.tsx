import Feather from '@expo/vector-icons/Feather';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Card, Pill, Screen, T, Title, s } from '@/components/ui';
import { PROPOSTE, RISPOSTE } from '@/data/test';
import { caricaPunto, caricaRisposte, salvaRisposte } from '@/data/testStato';
import { C } from '@/theme';

const NESSUNA = PROPOSTE.map(() => null);
const MINIMO = 5; // risposte necessarie per un risultato sensato

export default function Test() {
  const [inizio, setInizio] = useState(true);
  const [i, setI] = useState(0);
  const [risposte, setRisposte] = useState<(number | null)[]>(NESSUNA);
  const [punto, setPunto] = useState<number | null>(null);
  const attesa = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ogni volta che si torna sulla scheda rileggiamo le risposte salvate (possono essere state cancellate dal risultato).
  useFocusEffect(useCallback(() => {
    if (!inizio) return;
    caricaRisposte().then((r) => setRisposte([...r]));
    caricaPunto().then(setPunto);
  }, [inizio]));

  const domanda = PROPOSTE[i];
  const scelta = risposte[i];
  const ultima = i === PROPOSTE.length - 1;
  const fatte = risposte.filter((x) => x !== null).length;

  const rispondi = (r: number | null) => {
    if (attesa.current) return; // doppio tocco
    const nuove = [...risposte];
    nuove[i] = r;
    setRisposte(nuove);
    salvaRisposte(nuove, ultima ? null : i + 1);
    attesa.current = setTimeout(() => {
      attesa.current = null;
      if (ultima) { setPunto(null); setInizio(true); router.push('/risultato'); }
      else setI(i + 1);
    }, 220);
  };
  const daCapo = () => { setRisposte(NESSUNA); setI(0); setInizio(false); };

  if (inizio) {
    return (
      <Screen fissa gap={14}>
        <Title>Test</Title>
        <Card padding={20} style={{ gap: 12, backgroundColor: C.card2 }}>
          <Pill label={`${PROPOSTE.length} PROPOSTE CONCRETE`} bg={C.coral} style={{ alignSelf: 'flex-start' }} />
          <T size={22} weight="display">Quale partito la pensa come te?</T>
          <T size={14} weight="semi" color={C.greyLight}>Salario minimo, nucleare, cittadinanza, Ucraina: dici se sei d'accordo su {PROPOSTE.length} proposte di cui si discute oggi. Alla fine vedi quanto sei vicino a ogni partito, frase per frase, con le fonti.</T>
          <T size={12} weight="semi" color={C.grey}>Nessuno ti dice chi votare: il test mostra solo dove sei tu rispetto alle posizioni documentate dei partiti.</T>
        </Card>
        {punto !== null ? <Button label={`Continua dalla domanda ${punto + 1}`} onPress={() => { setI(punto); setInizio(false); }} /> : null}
        {punto === null && fatte >= MINIMO ? <Button label="Vedi il tuo risultato" onPress={() => router.push('/risultato')} /> : null}
        <Button label={punto !== null || fatte >= MINIMO ? 'Ricomincia da capo' : 'Inizia il test'} variant={punto !== null || fatte >= MINIMO ? 'outline' : 'primary'} onPress={daCapo} />
        <View style={[s.row, { justifyContent: 'center', gap: 8 }]}>
          <Feather name="lock" size={14} color={C.grey} />
          <T size={12} weight="semi" color={C.grey}>Le tue risposte restano solo su questo dispositivo</T>
        </View>
      </Screen>
    );
  }

  return (
    <Screen fissa gap={14}>
      <View style={s.rowBetween}>
        <Pressable onPress={() => (i === 0 ? setInizio(true) : setI(i - 1))} accessibilityLabel="Indietro" style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="chevron-left" size={20} color={C.white} />
        </Pressable>
        <Pressable onPress={() => { caricaPunto().then(setPunto); setInizio(true); }} hitSlop={10}><T size={13} color={C.grey}>Esci e continua dopo</T></Pressable>
        <T size={14} weight="xbold" color={C.yellow} style={{ width: 50, textAlign: 'right' }}>{i + 1}/{PROPOSTE.length}</T>
      </View>
      <View style={{ height: 6, borderRadius: 99, backgroundColor: C.card }}>
        <View style={{ width: `${((i + 1) / PROPOSTE.length) * 100}%`, height: 6, borderRadius: 99, backgroundColor: C.yellow }} />
      </View>

      <Card padding={22} style={{ gap: 14 }}>
        <Pill label={domanda.tema} bg={C.coral} style={{ alignSelf: 'flex-start' }} />
        <T size={22} weight="xbold" style={{ lineHeight: 29 }}>{domanda.testo}</T>
      </Card>

      <View style={{ gap: 10 }}>
        {RISPOSTE.map((r, k) => {
          const on = scelta === k;
          return (
            <Pressable key={r} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => rispondi(k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 16, borderRadius: 16, borderWidth: 2, borderColor: on ? C.yellow : C.card, backgroundColor: on ? 'rgba(250,204,21,0.12)' : C.card }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: on ? 6 : 2, borderColor: on ? C.yellow : '#475569' }} />
              <T size={15}>{r}</T>
            </Pressable>
          );
        })}
        <Pressable onPress={() => rispondi(null)} style={{ alignItems: 'center', paddingVertical: 10 }}>
          <T size={13} color={C.grey}>Non so, salta</T>
        </Pressable>
      </View>
    </Screen>
  );
}
