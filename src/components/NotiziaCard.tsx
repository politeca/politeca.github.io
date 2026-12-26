import { Linking, View } from 'react-native';

import { Card, T, s } from './ui';
import { quanto, type Notizia } from '@/data/notizie';
import { C } from '@/theme';

const COLORE: Record<Notizia['categoria'], string> = { Governo: C.sky, Parlamento: C.yellow, Europa: C.violet, Politica: C.greyLight };

/** Una notizia: titolo, fonte e ora. Il tocco apre l'articolo originale sul sito della testata. */
export function NotiziaCard({ n }: { n: Notizia }) {
  return (
    <Card padding={14} style={{ gap: 6 }} onPress={() => Linking.openURL(n.link)}>
      <View style={s.rowBetween}>
        <View style={[s.row, { gap: 6 }]}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: COLORE[n.categoria] }} />
          <T size={11} color={C.grey}>{[n.fonte, quanto(n.data)].filter(Boolean).join(' · ')}</T>
        </View>
        <T size={10} weight="xbold" color={COLORE[n.categoria]}>{n.categoria.toUpperCase()}</T>
      </View>
      <T size={15} lines={4}>{n.titolo}</T>
    </Card>
  );
}
