import { router } from 'expo-router';

import { Back, Card, Pill, Screen, T, Title } from '@/components/ui';
import { SPIEGAZIONI, statoSpiegazione } from '@/data/spiegazioni';
import { C } from '@/theme';

export default function Spiegate() {
  return (
    <Screen fondo="chiaro" gap={12}>
      <Back label="Scopri" />
      <Title>Leggi spiegate</Title>
      <T size={14} weight="semi" color={C.greyLight} style={{ paddingHorizontal: 4 }}>Le leggi di cui si parla di più, senza parole difficili: cosa cambia, per chi, e cosa dice chi è a favore e chi è contrario.</T>
      {SPIEGAZIONI.map((sp, i) => {
        const stato = statoSpiegazione(sp);
        return (
          <Card key={sp.id} tono={(['giallo', 'grigio', 'corallo', 'notte'] as const)[i % 4]} style={{ gap: 12 }} onPress={() => router.push(`/spiegata/${sp.id}`)}>
            <Pill label={stato === 'È LEGGE' ? 'È legge' : 'In Parlamento'} outline style={{ alignSelf: 'flex-start' }} />
            <T size={21} weight="display">{sp.titolo}</T>
            <T size={14} weight="semi" lines={3}>{sp.inBreve}</T>
          </Card>
        );
      })}
      <Card tono="scuro" style={{ gap: 8 }} onPress={() => router.dismissTo('/leggi')}>
        <T size={19} weight="display">Tutte le altre leggi</T>
        <T size={13} weight="semi" color={C.greyLight}>Ogni legge in corso ha la sua spiegazione breve: cosa prevede e chi riguarda.</T>
      </Card>
    </Screen>
  );
}
