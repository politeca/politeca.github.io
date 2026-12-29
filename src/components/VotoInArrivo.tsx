import { router } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';

import type { Anticipo } from '@/data/anticipi';
import { dataIt, trovaLegge } from '@/data/parlamento';
import { fraseChiara } from '@/data/spiegazioni';
import { C } from '@/theme';
import { Card, StackBar, T, s } from './ui';

/** Un voto già avvenuto di cui il Senato non ha ancora pubblicato i dati: i numeri vengono dalle agenzie. */
export function VotoInArrivo({ a, titolo }: { a: Anticipo; titolo?: boolean }) {
  return (
    <Card tono="scuro" style={{ gap: 12 }}>
      {titolo ? (
        <Pressable accessibilityRole="link" onPress={() => router.push(`/legge/${a.ddl}`)}>
          <T size={16} weight="xbold">{fraseChiara(a.ddl, trovaLegge(a.ddl)?.titolo ?? '')}</T>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 22 }}>
        {([[a.favorevoli, 'sì', C.yellow], [a.contrari, 'no', C.coral], [a.astenuti, 'astenuti', C.greyLight]] as const).map(([n, nome, col]) => (
          <View key={nome} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5 }}><T size={26} weight="display" color={col}>{n}</T><T size={13}>{nome}</T></View>
        ))}
      </View>
      <StackBar parts={[{ value: a.favorevoli, color: C.yellow }, { value: a.contrari, color: C.coral }, { value: a.astenuti, color: C.greyLight }]} />
      <T size={12} weight="semi" color={C.grey}>Voto finale del Senato, {dataIt(a.data)}. Sono i numeri dati dalle agenzie: chi ha votato sì e chi no comparirà qui appena il Senato pubblica il dettaglio.</T>
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(a.fonte.url)} hitSlop={10} style={s.row}><T size={13} weight="xbold" color={C.yellow}>Fonte: {a.fonte.nome}</T></Pressable>
    </Card>
  );
}
