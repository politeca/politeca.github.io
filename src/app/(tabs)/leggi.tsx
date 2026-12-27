import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Tappe } from '@/components/charts';
import { Button, Card, Chip, FilaChip, Icona, NessunDato, Note, Screen, SearchBox, T, Title, s } from '@/components/ui';
import { LEGGI, dataIt, normalizza, percorsoLegge, tappaBreve } from '@/data/parlamento';
import { SPIEGAZIONI, breveDi, inBreveDi, titoloSemplice } from '@/data/spiegazioni';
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
      (!q || normalizza(`${l.titoloCompleto} ${l.titolo} ${titoloSemplice(l.id, '')} ${inBreveDi(l.id) ?? ''}`).includes(q)));
  }, [filtro, cerca, seg]);

  return (
    <Screen fondo="chiaro" gap={12}>
      <Title>Leggi, dette semplici</Title>
      {LEGGI.length === 0 ? <NessunDato /> : (
        <>
          <SearchBox value={cerca} onChange={setCerca} placeholder="Cerca (es. scuola, casa)" />
          {!cerca ? (
            <Card tono="giallo" style={s.row} onPress={() => router.push('/spiegate')}>
              <View style={{ flex: 1, gap: 4 }}>
                <T size={20} weight="display">Cosa cambia per te</T>
                <T size={14}>Le {SPIEGAZIONI.length} leggi più discusse, spiegate per bene</T>
              </View>
              <Icona name="arrow-right" size={26} />
            </Card>
          ) : null}
          <FilaChip>
            {([['tutte', 'Tutte'], ['aula', 'In Aula'], ['leggi', 'Diventate legge'], ['governo', 'Del Governo'], ['seguite', 'Seguite']] as [Filtro, string][]).map(([k, l]) => <Chip key={k} label={l} on={filtro === k} onPress={() => { setFiltro(k); setQuante(PASSO); }} />)}
          </FilaChip>
          <T size={13} weight="semi" color={C.grey} style={{ paddingHorizontal: 4 }}>{lista.length} testi, dal più recente</T>
          {lista.slice(0, quante).map((l) => {
            const via = percorsoLegge(l);
            const breve = breveDi(l.id)?.b;
            const nostro = titoloSemplice(l.id, l.titolo);
            return (
              <Card key={l.id} style={{ gap: 12 }} onPress={() => router.push(`/legge/${l.id}`)}>
                <T size={17} weight="xbold" lines={5}>{breve ?? nostro}</T>
                {breve || nostro !== l.titolo ? <T size={12} weight="semi" color={C.grey} lines={2}>{l.titolo}</T> : null}
                <Tappe current={l.tappa} prima={via.prima} compatta />
                <View style={s.rowBetween}>
                  <T size={13} weight="xbold" style={{ flex: 1 }}>{tappaBreve(l)}</T>
                  {seg.segueLegge(l.id) ? <Icona name="star" size={16} /> : null}
                  <T size={12} weight="semi" color={C.grey}>{l.fase}, {dataIt(l.data, { day: 'numeric', month: 'short' })}</T>
                </View>
              </Card>
            );
          })}
          {lista.length > quante ? <Button label={`Mostra altre (${lista.length - quante})`} onPress={() => setQuante(quante + PASSO)} /> : null}
          {lista.length === 0 ? <T size={14} color={C.grey}>{filtro === 'seguite' ? 'Non segui ancora nessuna legge: apri una legge e tocca "Segui".' : 'Nessuna legge con questi filtri.'}</T> : null}
          <Note>Fonte: dati.senato.it. Comprende i testi che sono passati o passeranno dal Senato e si sono mossi negli ultimi quattro mesi.</Note>
        </>
      )}
    </Screen>
  );
}
