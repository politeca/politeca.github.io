import { router } from 'expo-router';
import { View } from 'react-native';

import { Back, Card, Pill, Screen, T, Title, s } from '@/components/ui';
import { SPIEGAZIONI, statoSpiegazione } from '@/data/spiegazioni';
import { C } from '@/theme';

export default function Spiegate() {
  return (
    <Screen gap={12}>
      <Back label="Scopri" />
      <Title>Leggi spiegate</Title>
      <T size={13} weight="semi" color={C.greyLight}>Le leggi di cui si parla di più, senza parole difficili: cosa cambia, per chi, e cosa dice chi è a favore e chi è contrario.</T>
      {SPIEGAZIONI.map((sp) => {
        const stato = statoSpiegazione(sp);
        return (
          <Card key={sp.id} style={{ gap: 8 }} onPress={() => router.push(`/spiegata/${sp.id}`)}>
            <View style={[s.rowBetween, { alignItems: 'flex-start' }]}>
              <T size={16} weight="displayBold" style={{ flex: 1 }}>{sp.titolo}</T>
              <Pill label={stato} bg={stato === 'È LEGGE' ? C.yellow : C.line} color={stato === 'È LEGGE' ? C.navy : C.white} />
            </View>
            <T size={13} weight="semi" color={C.greyLight} lines={3}>{sp.inBreve}</T>
            <T size={12} color={C.yellow}>Cosa cambia per te →</T>
          </Card>
        );
      })}
    </Screen>
  );
}
