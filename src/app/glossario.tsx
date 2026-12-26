import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Back, Card, Screen, SearchBox, T, Title, s } from '@/components/ui';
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
    <Screen gap={10}>
      <Back label="Scopri" />
      <Title>Glossario</Title>
      <T size={13} weight="semi" color={C.greyLight}>Le parole della politica, spiegate in due righe.</T>
      <SearchBox value={cerca} onChange={setCerca} placeholder="Cerca una parola" />
      {voci.map((v) => {
        const on = aperta === v.parola || Boolean(q);
        return (
          <Card key={v.parola} padding={0}>
            <Pressable onPress={() => setAperta(aperta === v.parola ? null : v.parola)} style={[s.rowBetween, { padding: 14 }]}>
              <T size={15} weight="xbold" style={{ flex: 1 }}>{v.parola}</T>
              <Feather name={on ? 'chevron-up' : 'chevron-down'} size={18} color={C.yellow} />
            </Pressable>
            {on && (
              <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 6 }}>
                <T size={13} weight="semi" color={C.greyLight} style={{ lineHeight: 19 }}>{v.definizione}</T>
                {v.fonte ? <T size={11} color={C.yellow}>{v.fonte}</T> : null}
              </View>
            )}
          </Card>
        );
      })}
      {voci.length === 0 && <T size={13} color={C.grey}>Nessuna parola trovata.</T>}
    </Screen>
  );
}
