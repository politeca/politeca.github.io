import { router, useLocalSearchParams } from 'expo-router';

import { CosaCambia } from '@/components/Spiegazione';
import { Back, Button, Condividi, Note, Screen, T, Title } from '@/components/ui';
import { trovaLegge } from '@/data/parlamento';
import { trovaSpiegazione, votoSpiegazione } from '@/data/spiegazioni';

export default function Spiegata() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sp = trovaSpiegazione(id);
  if (!sp) {
    return (
      <Screen fondo="chiaro">
        <Back />
        <T size={18} weight="xbold">Spiegazione non trovata</T>
        <Button label="Vedi tutte le leggi spiegate" variant="outline" onPress={() => router.replace('/spiegate')} />
      </Screen>
    );
  }
  const voto = votoSpiegazione(sp);
  const legge = trovaLegge(sp.ddl);
  return (
    <Screen fondo="chiaro" gap={14}>
      <Back right={<Condividi testo={`${sp.titolo}: cosa cambia per te, spiegato semplice.`} percorso={`/spiegata/${sp.id}`} />} />
      <Title>{sp.titolo}</Title>
      <CosaCambia sp={sp} />
      {voto ? <Button label="Chi l'ha votata al Senato" onPress={() => router.push(`/voto/${voto.id}`)} /> : null}
      {legge ? <Button label="A che punto è" variant="outline" onPress={() => router.push(`/legge/${legge.id}`)} /> : null}
      <Note>Scritta da Politeca controllando le fonti qui sopra. Non diciamo cosa pensare: spieghiamo cosa cambia e gli argomenti di chi è a favore e di chi è contrario. Trovi un errore? Scrivici su TikTok, @politeca_.</Note>
    </Screen>
  );
}
