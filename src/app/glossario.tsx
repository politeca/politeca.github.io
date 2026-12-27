import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Back, Card, Icona, Screen, SearchBox, T, Title, s } from '@/components/ui';
import { GLOSSARIO } from '@/data/contenuti';
import { normalizza } from '@/data/parlamento';
import { C } from '@/theme';

export default function Glossario() {
  const { parola } = useLocalSearchParams<{ parola?: string }>();
  const [cerca, setCerca] = useState('');
  const [aperta, setAperta] = useState<string | null>(parola ?? null);
  const q = normalizza(cerca.trim());
  const voci = [...GLOSSARIO]
    .sort((a, b) => a.parola.localeCompare(b.parola, 'it'))
    .filter((v) => !q || normalizza(v.parola + ' ' + v.definizione).includes(q));

  return (
    <Screen fondo="giallo" gap={10}>
      <Back label="Scopri" />
      <Title>Glossario</Title>
      <T size={15} weight="semi" style={{ paddingHorizontal: 4 }}>Le parole della politica, spiegate in due righe.</T>
      <SearchBox value={cerca} onChange={setCerca} placeholder="Cerca una parola" />
      {voci.map((v) => {
        const on = aperta === v.parola || Boolean(q);
        return (
          <Card key={v.parola} padding={0} tono={aperta === v.parola ? 'scuro' : undefined}>
            <Pressable onPress={() => setAperta(aperta === v.parola ? null : v.parola)} accessibilityRole="button" accessibilityState={{ expanded: on }} style={[s.rowBetween, { padding: 18 }]}>
              <T size={17} weight="xbold" style={{ flex: 1 }}>{v.parola}</T>
              <Icona name={on ? 'chevron-up' : 'chevron-down'} size={22} color={C.yellow} />
            </Pressable>
            {on && (
              <View style={{ paddingHorizontal: 18, paddingBottom: 18, gap: 8 }}>
                <T size={14} weight="semi">{v.definizione}</T>
                {v.fonte ? <T size={12} color={C.grey}>{v.fonte}</T> : null}
              </View>
            )}
          </Card>
        );
      })}
      {voci.length === 0 && <T size={13} color={C.grey}>Nessuna parola trovata.</T>}
    </Screen>
  );
}
