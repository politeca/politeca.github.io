import { router } from 'expo-router';
import { View } from 'react-native';

import { dataIt, percorsoLegge, tappaBreve, type Legge } from '@/data/parlamento';
import { useSeguiti } from '@/data/seguiti';
import { SPIEGAZIONI, breveDi, fraseChiara } from '@/data/spiegazioni';
import { C, type Fondo } from '@/theme';
import { Tappe } from './charts';
import { Card, Icona, T, s } from './ui';

/** Una legge in un elenco: prima dove si trova, poi cosa fa in una frase, poi a che punto è. */
export function SchedaLegge({ l, tono }: { l: Legge; tono?: Fondo }) {
  const seg = useSeguiti();
  const completa = SPIEGAZIONI.find((x) => x.ddl === l.id);
  return (
    <Card tono={tono} style={{ gap: 10 }} onPress={() => router.push(`/legge/${l.id}`)}>
      <View style={s.rowBetween}>
        <T size={13} weight="xbold" style={{ flex: 1 }}>{tappaBreve(l)}</T>
        {seg.segueLegge(l.id) ? <Icona name="star" size={15} /> : null}
        <T size={12} weight="semi" color={C.grey}>{dataIt(l.data, { day: 'numeric', month: 'short' })}</T>
      </View>
      <T size={18} weight="xbold" lines={5}>{breveDi(l.id)?.b.replace(/\.$/, '') ?? fraseChiara(l.id, l.titolo)}</T>
      {completa ? <T size={14} weight="semi" lines={3}>{completa.inBreve.split(/(?<=\.) /)[0]}</T> : null}
      {l.tappa < 4 ? <Tappe current={l.tappa} prima={percorsoLegge(l).prima} compatta /> : null}
    </Card>
  );
}
