import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Back, Barra, Button, Card, Icona, Pill, Screen, T, Title, Tondo, s } from '@/components/ui';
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
      <Screen fondo="giallo" fissa gap={14}>
        <Back />
        <Card tono="scuro" style={{ gap: 14 }}>
          <Pill label={`${PROPOSTE.length} proposte concrete`} bg={C.coral} style={{ alignSelf: 'flex-start' }} />
          <T size={27} weight="display">Quale partito la pensa come te?</T>
          <T size={14} weight="semi" color={C.greyLight}>Salario minimo, nucleare, cittadinanza, Ucraina: dici se sei d'accordo su {PROPOSTE.length} proposte di cui si discute oggi. Alla fine vedi quanto sei vicino a ogni partito, frase per frase, con le fonti.</T>
          <T size={12} weight="semi" color={C.grey}>Nessuno ti dice chi votare: il test mostra solo dove sei tu rispetto alle posizioni documentate dei partiti.</T>
        </Card>
        {punto !== null ? <Button label={`Continua dalla domanda ${punto + 1}`} onPress={() => { setI(punto); setInizio(false); }} /> : null}
        {punto === null && fatte >= MINIMO ? <Button label="Vedi il tuo risultato" onPress={() => router.push('/risultato')} /> : null}
        <Button label={punto !== null || fatte >= MINIMO ? 'Ricomincia da capo' : 'Inizia il test'} variant={punto !== null || fatte >= MINIMO ? 'outline' : 'primary'} onPress={daCapo} />
        <View style={[s.row, { justifyContent: 'center', gap: 8 }]}>
          <Icona name="lock" size={14} color={C.grey} />
          <T size={12} weight="semi" color={C.grey}>Le tue risposte restano solo su questo dispositivo</T>
        </View>
      </Screen>
    );
  }

  return (
    <Screen fondo="giallo" fissa gap={14}>
      <View style={s.rowBetween}>
        <Tondo icona="chevron-left" etichetta="Indietro" pieno onPress={() => (i === 0 ? setInizio(true) : setI(i - 1))} />
        <Pressable onPress={() => { caricaPunto().then(setPunto); setInizio(true); }} hitSlop={10}><T size={13} color={C.grey}>Esci e continua dopo</T></Pressable>
        <T size={14} weight="xbold" color={C.yellow} style={{ width: 50, textAlign: 'right' }}>{i + 1}/{PROPOSTE.length}</T>
      </View>
      <Barra quota={((i + 1) / PROPOSTE.length) * 100} />

      <View style={{ gap: 12, paddingHorizontal: 4, paddingVertical: 8 }}>
        <Pill label={domanda.tema.charAt(0) + domanda.tema.slice(1).toLowerCase()} bg={C.bg} style={{ alignSelf: 'flex-start' }} />
        <T size={24} weight="display">{domanda.testo}</T>
      </View>

      <View style={{ gap: 10 }}>
        {RISPOSTE.map((r, k) => {
          const on = scelta === k;
          return (
            <Pressable key={r} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => rispondi(k)}>
              <Card tono={on ? 'notte' : 'chiaro'} padding={18} style={[s.rowBetween, { minHeight: 60 }]}>
                <T size={16} weight="xbold" color={on ? C.yellow : C.white}>{r}</T>
                {on ? <Icona name="check" size={22} color={C.yellow} /> : null}
              </Card>
            </Pressable>
          );
        })}
        <Pressable onPress={() => rispondi(null)} style={{ alignItems: 'center', paddingVertical: 10 }}>
          <T size={15} weight="xbold" style={{ textDecorationLine: 'underline' }}>Non so, salta</T>
        </Pressable>
      </View>
    </Screen>
  );
}
