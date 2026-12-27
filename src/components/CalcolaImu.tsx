import { createElement, useState } from 'react';
import { Platform, View } from 'react-native';

import { C } from '@/theme';
import { Button, Card, T, s } from './ui';

/** La legge a cui si riferisce (S.1736, casa in Italia di chi vive all'estero). */
export const DDL_IMU = '52386';
const MIN = 50; const MAX = 700; const PASSO = 10;

// Le soglie sono quelle scritte nel testo approvato dal Senato il 23 dicembre 2026.
const quota = (r: number): [string, string] =>
  r <= 200 ? ['0%', 'Fino a 200 euro di rendita non si paga niente.']
    : r <= 300 ? ['40%', 'Da 201 a 300 euro si paga il 40 per cento.']
      : r <= 500 ? ['67%', 'Da 301 a 500 euro si paga il 67 per cento.']
        : ['100%', "Sopra i 500 euro lo sconto non c'è."];

/** Un cursore per vedere quanto cambia l'Imu al variare della rendita catastale. */
export function CalcolaImu() {
  const [r, setR] = useState(260);
  const [perc, nota] = quota(r);
  const cambia = (n: number) => setR(Math.max(MIN, Math.min(MAX, n)));
  return (
    <Card tono="giallo" style={{ gap: 14 }}>
      <T size={16} weight="xbold" titolo>Prova con la tua casa</T>
      <View style={[s.rowBetween, { alignItems: 'flex-end' }]}>
        <View><T size={13} weight="semi">Rendita catastale</T><T size={22} weight="xbold">{r} euro</T></View>
        <View style={{ alignItems: 'flex-end' }}><T size={13} weight="semi">Imu da pagare</T><T size={44} weight="display">{perc}</T></View>
      </View>
      {Platform.OS === 'web'
        ? createElement('input', { type: 'range', min: MIN, max: MAX, step: PASSO, value: r, 'aria-label': 'Rendita catastale in euro', onChange: (e: { target: { value: string } }) => cambia(Number(e.target.value)), style: { width: '100%', height: 36, margin: 0, accentColor: C.navy } })
        : <View style={{ flexDirection: 'row', gap: 10 }}><Button label="Meno" style={{ flex: 1 }} onPress={() => cambia(r - 50)} /><Button label="Più" style={{ flex: 1 }} onPress={() => cambia(r + 50)} /></View>}
      <T size={14} weight="semi">{nota} Vale solo se la legge viene approvata così e se ci sono gli altri requisiti qui sotto.</T>
    </Card>
  );
}
