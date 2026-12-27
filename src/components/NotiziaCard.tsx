import { Linking, Pressable, View } from 'react-native';

import { Card, T, s } from './ui';
import { quanto, type Notizia } from '@/data/notizie';
import { C } from '@/theme';

function Testo({ n }: { n: Notizia }) {
  return (
    <>
      <T size={17} weight="xbold" lines={4}>{n.titolo}</T>
      <T size={12} weight="semi" color={C.grey}>{[n.fonte, quanto(n.data)].filter(Boolean).join(', ')}{n.categoria !== 'Politica' ? `, ${n.categoria}` : ''}</T>
    </>
  );
}

/** Una notizia: titolo, fonte e ora. Il tocco apre l'articolo originale sul sito della testata. */
export function NotiziaCard({ n }: { n: Notizia }) {
  return <Card padding={18} style={{ gap: 6 }} onPress={() => Linking.openURL(n.link)}><Testo n={n} /></Card>;
}

/** La stessa notizia come riga di un riquadro più grande. */
export function NotiziaRiga({ n, ultima }: { n: Notizia; ultima?: boolean }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => Linking.openURL(n.link)} style={({ pressed }) => [{ gap: 5, paddingVertical: 14, opacity: pressed ? 0.7 : 1 }, ultima ? { paddingBottom: 2 } : s.divider]}><Testo n={n} /></Pressable>
  );
}
