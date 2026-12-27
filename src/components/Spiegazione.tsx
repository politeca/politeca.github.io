import Feather from '@expo/vector-icons/Feather';
import { Linking, Pressable, View } from 'react-native';

import { Badge, Card, T, s } from '@/components/ui';
import { dataIt, trovaLegge } from '@/data/parlamento';
import { BREVI_AL, breveDi, statoSpiegazione, type Breve, type Spiegazione } from '@/data/spiegazioni';
import { C } from '@/theme';

const BASE: Record<Breve['f'], string> = {
  testo: 'Scritta leggendo il testo ufficiale pubblicato dal Senato.',
  camera: 'Scritta sui documenti ufficiali della Camera e su articoli di stampa.',
  titolo: 'Scritta sul titolo ufficiale: per i dettagli apri la scheda in fondo alla pagina.',
};
function InBreve({ x, mossaIl }: { x: Breve; mossaIl?: string }) {
  return (
    <Card style={{ gap: 12, borderWidth: 1.5, borderColor: C.yellow }}>
      <T size={16} weight="displayBold" titolo>In parole semplici</T>
      <T size={14} weight="semi">{x.b}</T>
      <View style={{ gap: 8 }}>
        {x.p.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.yellow, marginTop: 6 }} />
            <T size={13} weight="semi" color={C.greyLight} style={{ flex: 1 }}>{p}</T>
          </View>
        ))}
      </View>
      <View style={{ backgroundColor: 'rgba(250,204,21,0.12)', borderRadius: 12, padding: 12, gap: 4 }}>
        <T size={11} weight="xbold" color={C.yellow} style={{ letterSpacing: 1 }}>CHI RIGUARDA</T>
        <T size={13}>{x.c}</T>
      </View>
      <T size={11} weight="semi" color={C.grey}>{BASE[x.f]} Preparata con l'aiuto dell'intelligenza artificiale il {dataIt(BREVI_AL)}.{mossaIl && mossaIl > BREVI_AL ? ' Da allora la legge è andata avanti: qualche dettaglio può essere cambiato.' : ''}</T>
    </Card>
  );
}

/** La scheda "Cosa cambia per te" (in breve, punti, per te, dibattito, fonti); per le altre leggi la versione breve. */
export function CosaCambia({ sp, legge = true, ddl }: { sp?: Spiegazione; legge?: boolean; ddl?: string | null }) {
  const breve = sp ? undefined : breveDi(ddl);
  if (breve) return <InBreve x={breve} mossaIl={trovaLegge(ddl ?? undefined)?.data} />;
  if (!sp && !legge) return null;
  if (!sp) {
    return (
      <Card style={{ gap: 6, borderWidth: 1.5, borderColor: C.line }}>
        <T size={15} weight="xbold">In parole semplici</T>
        <T size={12} weight="semi" color={C.greyLight}>Per questa legge non c'è ancora una spiegazione. Intanto puoi aprire la scheda ufficiale in fondo alla pagina.</T>
      </Card>
    );
  }
  return (
    <Card style={{ gap: 12, borderWidth: 1.5, borderColor: C.yellow }}>
      <View style={s.rowBetween}>
        <T size={16} weight="displayBold" titolo>Cosa cambia per te</T>
        <Badge label={statoSpiegazione(sp)} />
      </View>
      <T size={14} weight="semi">{sp.inBreve}</T>
      <View style={{ gap: 8 }}>
        {sp.punti.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.yellow, alignItems: 'center', justifyContent: 'center' }}>
              <T size={11} weight="xbold" color={C.navy}>{i + 1}</T>
            </View>
            <T size={13} color={C.greyLight} style={{ flex: 1 }}>{p}</T>
          </View>
        ))}
      </View>
      {sp.perTe ? (
        <View style={{ backgroundColor: 'rgba(250,204,21,0.12)', borderRadius: 12, padding: 12, gap: 4 }}>
          <T size={11} weight="xbold" color={C.yellow} style={{ letterSpacing: 1 }}>E TU?</T>
          <T size={13}>{sp.perTe}</T>
        </View>
      ) : null}
      {sp.dibattito ? (
        <View style={{ gap: 8 }}>
          <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>IL DIBATTITO</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 }}>
              <T size={11} weight="xbold" color={C.yellow}>CHI È A FAVORE</T>
              <T size={12} color={C.greyLight}>{sp.dibattito.favore}</T>
            </View>
            <View style={{ flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 }}>
              <T size={11} weight="xbold" color={C.coral}>CHI È CONTRARIO</T>
              <T size={12} color={C.greyLight}>{sp.dibattito.contro}</T>
            </View>
          </View>
        </View>
      ) : null}
      <View style={{ gap: 8 }}>
        <T size={11} weight="semi" color={C.grey}>Fonti controllate il {dataIt(sp.aggiornata)}:</T>
        {sp.fonti.map((f) => (
          <Pressable key={f.url} onPress={() => Linking.openURL(f.url)} style={[s.row, { gap: 6 }]} hitSlop={6}>
            <Feather name="external-link" size={12} color={C.yellow} />
            <T size={12} color={C.yellow} style={{ flexShrink: 1 }}>{f.nome}</T>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}
