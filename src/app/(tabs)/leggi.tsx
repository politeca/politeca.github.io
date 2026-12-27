import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { SchedaLegge } from '@/components/SchedaLegge';
import { Button, Card, Chip, FilaChip, Icona, NessunDato, Note, Screen, SearchBox, Segmented, T, Title, s } from '@/components/ui';
import { LEGGI, doveOra, inAula, inDiscussione, normalizza, type Legge } from '@/data/parlamento';
import { SPIEGAZIONI, inBreveDi, titoloSemplice } from '@/data/spiegazioni';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

type Filtro = 'tutte' | 'senato' | 'camera' | 'aula' | 'governo' | 'seguite';
const PASSO = 30;

export default function Leggi() {
  const [vista, setVista] = useState<'corso' | 'fatte'>('corso');
  const [filtro, setFiltro] = useState<Filtro>('tutte');
  const [cerca, setCerca] = useState('');
  const [quante, setQuante] = useState(PASSO);
  const seg = useSeguiti();
  const q = normalizza(cerca.trim());
  const base = useMemo(() => LEGGI.filter((l) => inDiscussione(l) === (vista === 'corso')), [vista]);
  const lista = useMemo(() => {
    const passa: Record<Filtro, (l: Legge) => boolean> = {
      tutte: () => true, senato: (l) => doveOra(l) === 'Senato', camera: (l) => doveOra(l) === 'Camera', aula: inAula, governo: (l) => l.governo, seguite: (l) => seg.segueLegge(l.id),
    };
    // Cercando si guarda dappertutto, senza dover indovinare la sezione giusta.
    return q ? LEGGI.filter((l) => normalizza(`${l.titoloCompleto} ${l.titolo} ${titoloSemplice(l.id, '')} ${inBreveDi(l.id) ?? ''}`).includes(q)) : base.filter(passa[filtro]);
  }, [base, filtro, q, seg]);
  const filtri: [Filtro, string][] = vista === 'corso'
    ? [['tutte', 'Tutte'], ['senato', 'Al Senato'], ['camera', 'Alla Camera'], ['aula', 'In Aula'], ['governo', 'Del Governo'], ['seguite', 'Seguite']]
    : [['tutte', 'Tutte'], ['governo', 'Del Governo'], ['seguite', 'Seguite']];

  return (
    <Screen fondo="chiaro" gap={12}>
      <Title>Leggi</Title>
      {LEGGI.length === 0 ? <NessunDato /> : (
        <>
          <SearchBox value={cerca} onChange={(t) => { setCerca(t); setQuante(PASSO); }} placeholder="Cerca (es. scuola, casa)" />
          {q ? null : (
            <>
              <Segmented options={[['corso', 'In discussione'], ['fatte', 'Diventate legge']]} value={vista} onChange={(v) => { setVista(v); setFiltro('tutte'); setQuante(PASSO); }} />
              <FilaChip>{filtri.map(([k, l]) => <Chip key={k} label={l} on={filtro === k} onPress={() => { setFiltro(k); setQuante(PASSO); }} />)}</FilaChip>
              {filtro === 'tutte' ? (
                <Card tono="giallo" padding={18} style={[s.row, { borderRadius: 32 }]} onPress={() => router.push('/spiegate')}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T size={17} weight="xbold">Le {SPIEGAZIONI.length} leggi più importanti</T>
                    <T size={13} weight="semi">Cosa cambia per te, spiegato per bene</T>
                  </View>
                  <Icona name="arrow-right" size={24} />
                </Card>
              ) : null}
            </>
          )}
          <T size={13} weight="semi" color={C.grey} style={{ paddingHorizontal: 4 }}>{lista.length} {q ? 'leggi trovate' : vista === 'corso' ? 'leggi in discussione' : 'leggi approvate negli ultimi mesi'}, dalla più recente</T>
          {lista.slice(0, quante).map((l) => <SchedaLegge key={l.id} l={l} />)}
          {lista.length > quante ? <Button label={`Mostra altre (${lista.length - quante})`} onPress={() => setQuante(quante + PASSO)} /> : null}
          {lista.length === 0 ? <T size={14} color={C.grey} style={{ paddingHorizontal: 4 }}>{filtro === 'seguite' && !q ? 'Non segui ancora nessuna legge qui: apri una legge e tocca "Segui".' : 'Nessuna legge trovata.'}</T> : null}
          <Note>Fonte: dati.senato.it. Comprende i testi che sono passati o passeranno dal Senato e si sono mossi negli ultimi quattro mesi.</Note>
        </>
      )}
    </Screen>
  );
}
