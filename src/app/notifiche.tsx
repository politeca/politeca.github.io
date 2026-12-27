import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Back, Button, Card, Icona, Note, PersonRow, Pill, Presenze, Screen, Section, T, Title, s } from '@/components/ui';
import { statoLegge, tappaBreve, VOTI_SENATO, coloreDi, dataIt, iniziali, trovaLegge, trovaMembro, votiDi } from '@/data/parlamento';
import { titoloSemplice } from '@/data/spiegazioni';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

export default function Seguiti() {
  const seg = useSeguiti();
  const [novita, setNovita] = useState(seg.novita);
  // Mostriamo le novità trovate entrando, poi le segniamo come viste (il pallino sulla campanella si spegne).
  useEffect(() => {
    setNovita((n) => (n.voti + n.leggi.length ? n : seg.novita));
    const t = setTimeout(seg.segnaVisto, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seg.politici.length, seg.leggi.length]);

  const politici = seg.politici.map((id) => ({ id, m: trovaMembro(id) }));
  const leggi = seg.leggi.map((id) => ({ id, l: trovaLegge(id), vista: seg.visteLeggi[id] }))
    .sort((a, b) => (b.l?.data ?? '').localeCompare(a.l?.data ?? ''));
  const nuoviVoti = VOTI_SENATO.slice(0, novita.voti);

  return (
    <Screen fondo="chiaro" gap={12}>
      <Back />
      <Title>Chi e cosa segui</Title>
      <T size={13} weight="semi" color={C.greyLight} style={{ paddingHorizontal: 4 }}>I politici e le leggi che segui, con le ultime novità. L'elenco è salvato solo su questo dispositivo.</T>

      <Section title={`Politici (${politici.length})`} />
      {politici.length === 0 && (
        <Card style={{ gap: 14 }}>
          <T size={14} weight="semi" color={C.greyLight}>Non segui ancora nessun politico. Apri la scheda di un parlamentare e tocca "Segui".</T>
          <Button label="Cerca un politico" variant="outline" onPress={() => router.push('/politici')} />
        </Card>
      )}
      {nuoviVoti.length > 0 ? <T size={12} color={C.yellow} style={{ paddingHorizontal: 4 }}>{nuoviVoti.length === 1 ? "C'è un nuovo voto" : `Ci sono ${nuoviVoti.length} nuovi voti`} al Senato dalla tua ultima visita.</T> : null}
      {politici.map(({ id, m }) => {
        if (!m) return (
          <Card key={id} padding={12} style={s.rowBetween}>
            <T size={12} color={C.grey} style={{ flex: 1 }}>Un parlamentare che seguivi non è più in carica.</T>
            <Pressable onPress={() => seg.alternaPolitico(id)} hitSlop={10}><T size={12} color={C.yellow}>Togli</T></Pressable>
          </Card>
        );
        const voti = m.voti ? votiDi(m) : [];
        return (
          <View key={id} style={{ gap: 4 }}>
            <PersonRow initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={m.gruppo} right={<Presenze p={m.presenze} />} href={`/politico/${m.id}`} />
            {nuoviVoti.slice(0, 3).map((v, i) => voti[i]?.voto ? (
              <Pressable key={v.id} onPress={() => router.push(`/voto/${v.id}`)} style={{ paddingHorizontal: 14, paddingVertical: 3 }}>
                <T size={11} weight="semi" color={C.greyLight} lines={1}><T size={11} weight="xbold" color={C.yellow}>{voti[i].voto.charAt(0) + voti[i].voto.slice(1).toLowerCase()}</T>, {v.titolo}</T>
              </Pressable>
            ) : null)}
          </View>
        );
      })}

      <Section title={`Leggi (${leggi.length})`} />
      {leggi.length === 0 && (
        <Card style={{ gap: 14 }}>
          <T size={14} weight="semi" color={C.greyLight}>Non segui ancora nessuna legge.</T>
          <Button label="Guarda le leggi in corso" variant="outline" onPress={() => router.push('/leggi')} />
        </Card>
      )}
      {leggi.map(({ id, l, vista }) => l ? (
        <Card key={id} style={{ gap: 8 }} onPress={() => router.push(`/legge/${id}`)}>
          {novita.leggi.includes(id) ? <Pill label="Novità" bg={C.coral} style={{ alignSelf: 'flex-start' }} /> : null}
          <T size={16} weight="xbold" lines={3}>{titoloSemplice(l.id, l.titolo)}</T>
          <View style={s.rowBetween}>
            <T size={13} weight="xbold" style={{ flex: 1 }}>{tappaBreve(l)}</T>
            <T size={12} weight="semi" color={C.grey}>{l.fase}, {dataIt(l.data, { day: 'numeric', month: 'short' })}</T>
          </View>
          <T size={11} weight="semi" color={C.grey}>{statoLegge(l)}</T>
        </Card>
      ) : (
        <Card key={id} padding={14} style={{ gap: 8 }}>
          <T size={13} weight="xbold" lines={2}>{vista?.titolo ?? 'Una legge che segui'}</T>
          <T size={11} weight="semi" color={C.grey}>Ferma da più di quattro mesi: qui torna da sola se si muove di nuovo.</T>
          <View style={[s.row, { gap: 18 }]}>
            {vista ? <Pressable onPress={() => Linking.openURL("https://www.senato.it/leggi-e-documenti/disegni-di-legge")} hitSlop={8}><T size={12} color={C.yellow}>Cerca sul sito del Senato</T></Pressable> : null}
            <Pressable onPress={() => seg.alternaLegge(id)} hitSlop={8}><T size={12} color={C.grey}>Non seguire più</T></Pressable>
          </View>
        </Card>
      ))}

      <View style={[s.row, { alignItems: 'flex-start', paddingTop: 4 }]}>
        <Icona name="bell" size={16} color={C.grey} style={{ marginTop: 2 }} />
        <T size={12} weight="semi" color={C.grey} style={{ flex: 1 }}>Quando qualcosa si muove, sulla campanella nella pagina Oggi compare un pallino con il numero delle novità.</T>
      </View>
      <Note>I dati si aggiornano da soli più volte al giorno.</Note>
    </Screen>
  );
}
