import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Tappe } from '@/components/charts';
import { Back, Button, Card, Chip, NessunDato, Note, Screen, SearchBox, T, Title, s } from '@/components/ui';
import { LEGGI, dataIt, normalizza, percorsoLegge } from '@/data/parlamento';
import { inBreveDi } from '@/data/spiegazioni';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

type Filtro = 'tutte' | 'leggi' | 'aula' | 'governo' | 'seguite';
const PASSO = 30;

export default function Leggi() {
  const [filtro, setFiltro] = useState<Filtro>('tutte');
  const [cerca, setCerca] = useState('');
  const [quante, setQuante] = useState(PASSO);
  const seg = useSeguiti();
  const lista = useMemo(() => {
    const q = normalizza(cerca.trim());
    return LEGGI.filter((l) =>
      (filtro === 'tutte' || (filtro === 'leggi' && l.tappa === 4) || (filtro === 'aula' && l.tappa === 2) || (filtro === 'governo' && l.governo) || (filtro === 'seguite' && seg.segueLegge(l.id))) &&
      (!q || normalizza(`${l.titoloCompleto} ${l.titolo} ${inBreveDi(l.id) ?? ''}`).includes(q)));
  }, [filtro, cerca, seg]);

  return (
    <Screen gap={12}>
      <Back />
      <Title>Leggi in corso</Title>
      {LEGGI.length === 0 ? <NessunDato /> : (
        <>
          <SearchBox value={cerca} onChange={setCerca} placeholder="Cerca (es. scuola, sicurezza)" />
          <View style={[s.row, { gap: 6, flexWrap: 'wrap' }]}>
            {([['tutte', 'Tutte'], ['aula', 'In Aula'], ['leggi', 'Diventate legge'], ['governo', 'Del Governo'], ['seguite', 'Seguite']] as [Filtro, string][]).map(([k, l]) => <Chip key={k} label={l} on={filtro === k} onPress={() => { setFiltro(k); setQuante(PASSO); }} />)}
          </View>
          <T size={11} color={C.grey}>{lista.length} testi · dal più recente</T>
          {lista.slice(0, quante).map((l) => (
            <Card key={l.id} style={{ gap: 10 }} onPress={() => router.push(`/legge/${l.id}`)}>
              <View style={s.rowBetween}>
                <T size={10} weight="xbold" color={C.grey} style={{ letterSpacing: 0.8 }}>{l.fase} · {percorsoLegge(l).breve.toUpperCase()}</T>
                <T size={10} weight="xbold" color={seg.segueLegge(l.id) ? C.yellow : C.grey}>{seg.segueLegge(l.id) ? '★ SEGUITA' : dataIt(l.data, { day: 'numeric', month: 'short' })}</T>
              </View>
              <T size={14} weight="xbold" lines={3}>{l.titolo}</T>
              {inBreveDi(l.id) ? <T size={12} weight="semi" color={C.greyLight} lines={3}>{inBreveDi(l.id)}</T> : null}
              <Tappe current={l.tappa} prima={percorsoLegge(l).prima} />
            </Card>
          ))}
          {lista.length > quante ? <Button label={`Mostra altre (${lista.length - quante})`} variant="outline" onPress={() => setQuante(quante + PASSO)} /> : null}
          {lista.length === 0 ? <T size={13} color={C.grey}>{filtro === 'seguite' ? 'Non segui ancora nessuna legge: apri una legge e tocca "Segui".' : 'Nessuna legge con questi filtri.'}</T> : null}
          <Note>Fonte: dati.senato.it. Comprende i testi che sono passati o passeranno dal Senato e si sono mossi negli ultimi quattro mesi.</Note>
        </>
      )}
    </Screen>
  );
}
