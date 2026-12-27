import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { ArcoVoto } from '@/components/charts';
import { Barra, Button, Card, Icona, NessunDato, Screen, Su, T, Tondo, s } from '@/components/ui';
import { dataIt } from '@/data/parlamento';
import { bilancio, cancellaScelte, scegli, useVotaTu, type Quesito, type Scelta } from '@/data/votaTu';
import { C, type Fondo } from '@/theme';

const FONDI: Record<Scelta, Fondo> = { si: 'giallo', no: 'corallo', ast: 'grigio' };
const MINIMO = 5; // leggi votate prima di mostrare il confronto con i gruppi

function esito({ voto: v }: Quesito, mia: Scelta): [string, string] {
  const tot = v.favorevoli + v.contrari + v.astenuti;
  if (mia === 'si') return ['Hai votato come il Senato', `Come te hanno votato ${v.favorevoli} senatori su ${tot}: il testo è passato.`];
  if (mia === 'no') {
    if (!v.contrari) return ['Nessun senatore ha votato no', `Il testo è passato con ${v.favorevoli} sì${v.astenuti ? ` e ${v.astenuti} astenuti` : ' e nessun contrario'}.`];
    return [v.contrari === 1 ? 'Hai votato come un solo senatore' : `Hai votato come ${v.contrari} senatori`, `La maggioranza però ha detto sì: con ${v.favorevoli} voti su ${tot} il testo è passato.`];
  }
  if (!v.astenuti) return ['Nessuno si è astenuto', `Quel giorno tutti hanno scelto: ${v.favorevoli} sì e ${v.contrari} no.`];
  return [v.astenuti === 1 ? 'Come te, un solo senatore' : `Come te, ${v.astenuti} senatori`, `Si ${v.astenuti === 1 ? 'è astenuto uno solo' : `sono astenuti in ${v.astenuti}`} su ${tot}. Il testo è passato con ${v.favorevoli} sì.`];
}

function Bilancio({ mie, aperto = false }: { mie: Record<string, Scelta>; aperto?: boolean }) {
  const [apri, setApri] = useState(aperto);
  const b = bilancio(mie);
  if (b.fatte < MINIMO && !aperto) return null;
  return (
    <Card tono="scuro" style={{ gap: 14 }}>
      <Pressable onPress={() => setApri(!apri)} accessibilityRole="button" accessibilityState={{ expanded: apri }} style={s.rowBetween}>
        <T size={16} weight="xbold" style={{ flex: 1 }}>{b.comeSenato} volte su {b.fatte} hai scelto come il Senato</T>
        <Icona name={apri ? 'chevron-up' : 'chevron-down'} color={C.yellow} />
      </Pressable>
      {apri ? (
        <>
          <T size={13} weight="semi" color={C.greyLight}>Quante volte hai scelto come la maggioranza di ogni gruppo del Senato, sulle stesse leggi:</T>
          {b.gruppi.map((g) => (
            <View key={g.nome} style={{ gap: 6 }}>
              <View style={s.rowBetween}><T size={13} style={{ flex: 1 }}>{g.nome}</T><T size={14} weight="xbold">{g.uguali} su {g.su}</T></View>
              <Barra quota={(g.uguali / g.su) * 100} />
            </View>
          ))}
          <T size={12} weight="semi" color={C.grey}>È un gioco su poche leggi, non un consiglio di voto. Le tue scelte restano solo su questo dispositivo.</T>
          {aperto ? null : <Pressable onPress={cancellaScelte} accessibilityRole="button" hitSlop={10}><T size={13} style={{ textDecorationLine: 'underline' }}>Cancella le mie scelte</T></Pressable>}
        </>
      ) : null}
    </Card>
  );
}

export default function Vota() {
  const p = useLocalSearchParams<{ v?: string; s?: Scelta }>();
  const { tutte, mie, prossima, fatte } = useVotaTu();
  const [id, setId] = useState<string | null>(null);

  // Dalla pagina Oggi si arriva con la legge (e magari anche la risposta) già scelta.
  useEffect(() => {
    if (!p.v) return;
    setId(p.v);
    if (p.s === 'si' || p.s === 'no' || p.s === 'ast') scegli(p.v, p.s);
    router.setParams({ v: undefined, s: undefined });
  }, [p.v, p.s]);

  const chiudi = <Tondo icona="x" etichetta="Chiudi" pieno onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
  const testa = (
    <View style={[s.rowBetween, { paddingHorizontal: 4 }]}>
      <T size={16} weight="xbold">Vota tu</T>
      <View style={[s.row, { gap: 12 }]}>{fatte ? <T size={14} weight="semi">{fatte} di {tutte.length}</T> : null}{chiudi}</View>
    </View>
  );
  const q = tutte.find((x) => x.voto.id === id) ?? prossima;

  if (!q) {
    return (
      <Screen fondo="giallo" fissa senzaMenu piede={tutte.length ? <Button label="Ricomincia da capo" onPress={() => { cancellaScelte(); setId(null); }} /> : null}>
        {testa}
        {tutte.length ? <><T size={32} weight="display" titolo>Le hai votate tutte</T><T size={16} weight="semi">Quando il Senato vota una nuova legge, la trovi qui.</T><Bilancio mie={mie} aperto /></> : <NessunDato />}
      </Screen>
    );
  }

  const mia = mie[q.voto.id];
  const vota = (x: Scelta) => () => { setId(q.voto.id); scegli(q.voto.id, x); };

  if (!mia) {
    return (
      <Screen key={q.voto.id} fondo="giallo" fissa senzaMenu gap={18} piede={
        <View style={{ gap: 10 }}>
          <T size={16} style={{ textAlign: 'center', paddingBottom: 2 }}>Se fossi in Senato, cosa voteresti?</T>
          <Su value="notte">
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {([['si', 'Sì', C.yellow], ['no', 'No', '#FDA4AF']] as const).map(([k, nome, col]) => (
                <Pressable key={k} onPress={vota(k)} accessibilityRole="button" style={({ pressed }) => ({ flex: 1, height: 84, borderRadius: 30, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }] })}>
                  <T size={28} weight="display" color={col}>{nome}</T>
                </Pressable>
              ))}
            </View>
          </Su>
          <Button label="Mi astengo" variant="outline" onPress={vota('ast')} />
        </View>
      }>
        {testa}
        <T size={q.titolo.length > 90 ? 23 : q.titolo.length > 55 ? 27 : 33} weight="display" titolo style={{ paddingHorizontal: 4 }}>{q.titolo}</T>
        <Card style={{ gap: 14 }}>
          {q.punti.length ? q.punti.map((x) => <T key={x} size={16} weight="semi">{x}</T>) : <T size={16} weight="semi">Il Senato ha votato questo testo il {dataIt(q.voto.data)}.</T>}
        </Card>
      </Screen>
    );
  }

  const [titolo, frase] = esito(q, mia);
  return (
    <Screen key={`${q.voto.id}-esito`} fondo={FONDI[mia]} fissa senzaMenu piede={
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label="Cambio idea" variant="outline" style={{ flex: 1 }} onPress={() => { setId(q.voto.id); scegli(q.voto.id, null); }} />
        <Button label="Prossima" style={{ flex: 1 }} onPress={() => setId(null)} />
      </View>
    }>
      {testa}
      <T size={28} weight="display" titolo style={{ paddingHorizontal: 4 }}>{titolo}</T>
      <Card tono="notte" style={{ gap: 14 }}>
        <ArcoVoto idVoto={q.voto.id} larghezza={314} favorevoli={q.voto.favorevoli} contrari={q.voto.contrari} astenuti={q.voto.astenuti} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          {([[q.voto.favorevoli, 'sì', C.yellow], [q.voto.contrari, 'no', C.coral], ...(q.voto.astenuti ? [[q.voto.astenuti, 'astenuti', C.greyLight] as const] : [])] as const).map(([n, nome, col]) => (
            <View key={nome} style={{ alignItems: 'center' }}><T size={36} weight="display" color={col}>{n}</T><T size={14}>{nome}</T></View>
          ))}
        </View>
      </Card>
      <Card><T size={16} weight="semi">{frase}</T></Card>
      <View style={{ gap: 8, paddingHorizontal: 4 }}>
        <T size={14} weight="xbold">{q.titolo}</T>
        <T size={12} weight="semi">Senato, {dataIt(q.voto.data)}. Fonte: dati.senato.it</T>
      </View>
      <Button label="Chi ha votato come" variant="outline" onPress={() => router.push(`/voto/${q.voto.id}`)} />
      <Bilancio mie={mie} />
    </Screen>
  );
}
