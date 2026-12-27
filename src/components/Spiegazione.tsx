import { Linking, Pressable, View } from 'react-native';

import { Card, Icona, Pill, Riquadro, T, s } from '@/components/ui';
import { dataIt, trovaLegge } from '@/data/parlamento';
import { BREVI_AL, breveDi, statoSpiegazione, type Breve, type Spiegazione } from '@/data/spiegazioni';
import { C, type Fondo } from '@/theme';

const BASE: Record<Breve['f'], string> = {
  testo: 'Scritta leggendo il testo ufficiale pubblicato dal Senato.',
  camera: 'Scritta sui documenti ufficiali della Camera e su articoli di stampa.',
  titolo: 'Scritta sul titolo ufficiale: per i dettagli apri la scheda in fondo alla pagina.',
};
type Tono = Fondo | 'scuro';

function Punti({ punti }: { punti: string[] }) {
  return (
    <View style={{ gap: 10 }}>
      {punti.map((p, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          <T size={16} weight="display" color={C.yellow} style={{ width: 18 }}>{i + 1}</T>
          <T size={14} weight="semi" style={{ flex: 1 }}>{p}</T>
        </View>
      ))}
    </View>
  );
}

function InBreve({ x, mossaIl, tono }: { x: Breve; mossaIl?: string; tono: Tono }) {
  return (
    <Card tono={tono} style={{ gap: 14 }}>
      <T size={19} weight="display" titolo>In parole semplici</T>
      <T size={17} weight="xbold">{x.b}</T>
      <Punti punti={x.p} />
      <Riquadro>
        <T size={12} weight="xbold" color={C.grey}>Chi riguarda</T>
        <T size={15} weight="xbold">{x.c}</T>
      </Riquadro>
      <T size={11} weight="semi" color={C.grey}>{BASE[x.f]} Preparata con l&apos;aiuto dell&apos;intelligenza artificiale il {dataIt(BREVI_AL)}.{mossaIl && mossaIl > BREVI_AL ? ' Da allora la legge è andata avanti: qualche dettaglio può essere cambiato.' : ''}</T>
    </Card>
  );
}

/** La scheda "Cosa cambia per te" (in breve, punti, per te, dibattito, fonti); per le altre leggi la versione breve. */
export function CosaCambia({ sp, legge = true, ddl, tono = 'giallo' }: { sp?: Spiegazione; legge?: boolean; ddl?: string | null; tono?: Tono }) {
  const breve = sp ? undefined : breveDi(ddl);
  if (breve) return <InBreve x={breve} mossaIl={trovaLegge(ddl ?? undefined)?.data} tono={tono} />;
  if (!sp && !legge) return null;
  if (!sp) {
    return (
      <Card style={{ gap: 6 }}>
        <T size={17} weight="xbold">In parole semplici</T>
        <T size={13} weight="semi" color={C.greyLight}>Per questa legge non c&apos;è ancora una spiegazione. Intanto puoi aprire la scheda ufficiale in fondo alla pagina.</T>
      </Card>
    );
  }
  return (
    <>
      <Card tono={tono} style={{ gap: 14 }}>
        <Pill label={statoSpiegazione(sp) === 'È LEGGE' ? 'È legge' : 'In Parlamento'} bg={C.bg} style={{ alignSelf: 'flex-start' }} />
        <T size={21} weight="display" titolo>Cosa cambia per te</T>
        <T size={16} weight="xbold">{sp.inBreve}</T>
        <Punti punti={sp.punti} />
        {sp.perTe ? (
          <Riquadro>
            <T size={12} weight="xbold" color={C.grey}>E tu?</T>
            <T size={15} weight="xbold">{sp.perTe}</T>
          </Riquadro>
        ) : null}
      </Card>
      {sp.dibattito ? (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Card tono="scuro" padding={18} style={{ flex: 1, gap: 8 }}>
            <T size={15} weight="xbold" color={C.yellow}>Chi è a favore</T>
            <T size={13} weight="semi">{sp.dibattito.favore}</T>
          </Card>
          <Card tono="scuro" padding={18} style={{ flex: 1, gap: 8 }}>
            <T size={15} weight="xbold" color={C.coral}>Chi è contrario</T>
            <T size={13} weight="semi">{sp.dibattito.contro}</T>
          </Card>
        </View>
      ) : null}
      <Card padding={16} style={{ gap: 10 }}>
        <T size={12} weight="semi" color={C.grey}>Fonti controllate il {dataIt(sp.aggiornata)}</T>
        {sp.fonti.map((f) => (
          <Pressable key={f.url} accessibilityRole="link" onPress={() => Linking.openURL(f.url)} style={[s.row, { gap: 8 }]} hitSlop={8}>
            <Icona name="external-link" size={16} color={C.yellow} />
            <T size={13} weight="xbold" color={C.yellow} style={{ flexShrink: 1 }}>{f.nome}</T>
          </Pressable>
        ))}
      </Card>
    </>
  );
}
