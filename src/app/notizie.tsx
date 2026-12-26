import { useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { NotiziaCard } from '@/components/NotiziaCard';
import { Back, Button, Card, Chip, FilaChip, Note, Screen, T, Title } from '@/components/ui';
import { FONTI, quanto, useNotizie, type Categoria } from '@/data/notizie';
import { C } from '@/theme';

const FILTRI: ('Tutte' | Categoria)[] = ['Tutte', 'Governo', 'Parlamento', 'Europa', 'Politica'];

export default function Notizie() {
  const news = useNotizie();
  const [filtro, setFiltro] = useState<(typeof FILTRI)[number]>('Tutte');
  const [quante, setQuante] = useState(40);
  const [fonte, setFonte] = useState<string | null>(null);
  const lista = news.notizie.filter((n) => (filtro === 'Tutte' || n.categoria === filtro) && (!fonte || n.fonte === fonte));

  return (
    <Screen gap={12} refreshing={news.caricamento && news.notizie.length > 0} onRefresh={news.aggiorna}>
      <Back label="Oggi" />
      <Title>Notizie</Title>
      <FilaChip>
        {FILTRI.map((f) => <Chip key={f} label={f} on={filtro === f} onPress={() => setFiltro(f)} />)}
      </FilaChip>
      <FilaChip>
        <Chip label="Tutte le fonti" on={fonte === null} onPress={() => setFonte(null)} />
        {FONTI.map((f) => <Chip key={f.nome} label={f.nome} on={fonte === f.nome} onPress={() => setFonte(f.nome)} />)}
      </FilaChip>
      <T size={11} color={C.grey}>{lista.length} notizie{news.quando ? ` · controllate ${quanto(news.quando)}` : ''}</T>

      {news.caricamento && news.notizie.length === 0 ? <ActivityIndicator color={C.yellow} style={{ marginVertical: 30 }} /> : null}
      {lista.slice(0, quante).map((n) => <NotiziaCard key={n.id} n={n} />)}
      {lista.length > quante ? <Button label="Mostra altre" variant="outline" onPress={() => setQuante(quante + 40)} /> : null}
      {!news.caricamento && lista.length === 0 ? (
        <Card><T size={13} color={C.greyLight}>{news.errore ? 'Le fonti non rispondono: controlla la connessione e riprova.' : 'Nessuna notizia con questi filtri.'}</T></Card>
      ) : null}

      <Note>Notizie dai feed pubblici di {FONTI.map((f) => f.nome).join(', ')}. Mostriamo solo il titolo: l'articolo si apre sul sito della fonte. La categoria è assegnata in automatico dalle parole del titolo.</Note>
    </Screen>
  );
}
