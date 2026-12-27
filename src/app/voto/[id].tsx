import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, View } from 'react-native';

import { ArcoVoto } from '@/components/charts';
import { CosaCambia } from '@/components/Spiegazione';
import { Back, Button, Card, Chip, Condividi, LinkEsterno, Note, PersonRow, Pill, Screen, SearchBox, Section, StackBar, T, VotoPill, s } from '@/components/ui';
import { type Esito4, approvato, coloreDi, dataIt, dettaglioVoto, iniziali, nomeVoto, normalizza, trovaLegge, trovaVoto } from '@/data/parlamento';
import { spiegazioneDi, fraseChiara } from '@/data/spiegazioni';
import { C } from '@/theme';

const COLORE: Record<Esito4, string> = { 'SÌ': C.yellow, NO: C.coral, ASTENUTO: C.greyLight, 'NON HA VOTATO': C.assente };
const ORDINE: Esito4[] = ['SÌ', 'NO', 'ASTENUTO', 'NON HA VOTATO'];
const NOME: Record<Esito4, string> = { 'SÌ': 'Sì', NO: 'No', ASTENUTO: 'Astenuti', 'NON HA VOTATO': 'Non hanno votato' };
const PASSO = 40;

export default function DettaglioVoto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const v = trovaVoto(id);
  const [scelta, setScelta] = useState<Esito4>('SÌ');
  const [cerca, setCerca] = useState('');
  const [quanti, setQuanti] = useState(PASSO);
  const { perVoto, perGruppo } = useMemo(() => dettaglioVoto(id ?? ''), [id]);

  if (!v) {
    return (
      <Screen fondo="chiaro">
        <Back />
        <T size={24} weight="display">Votazione non trovata</T>
        <T size={13} color={C.grey}>Forse i dati sono stati aggiornati.</T>
        <Button label="Vedi tutti i voti" variant="outline" onPress={() => router.replace('/parlamento?vista=voti')} />
      </Screen>
    );
  }

  const haNomi = perVoto['SÌ'].length + perVoto.NO.length + perVoto.ASTENUTO.length > 0;
  const legge = v.ddl ? trovaLegge(v.ddl) : undefined;
  const sp = spiegazioneDi(v.ddl, v.titolo, v.titoloCompleto);
  const q = normalizza(cerca.trim());
  const nomi = perVoto[scelta].filter(({ m }) => !q || normalizza(`${m.nome} ${m.gruppo}`).includes(q));
  const missione = perVoto['NON HA VOTATO'].filter((x) => x.voto === 'IN MISSIONE').length;
  const assenti = perVoto['NON HA VOTATO'].filter((x) => x.voto === 'ASSENTE').length;
  const ok = approvato(v);
  const titolo = fraseChiara(v.ddl, v.titolo);
  const scegli = (k: Esito4) => { setScelta(k); setQuanti(PASSO); };

  return (
    <Screen fondo="chiaro" gap={14}>
      <Back right={<Condividi testo={`${v.titolo}: ${v.esito} al Senato con ${v.favorevoli} sì, ${v.contrari} no e ${v.astenuti} astenuti. Guarda chi ha votato come.`} percorso={`/voto/${v.id}`} />} />
      <View style={{ gap: 10 }}>
        <View style={[s.row, { gap: 8, flexWrap: 'wrap' }]}>
          <Pill label={`Senato, ${nomeVoto(v).toLowerCase()}`} outline />
          <Pill label={v.esito.charAt(0).toUpperCase() + v.esito.slice(1)} bg={ok ? C.yellow : C.coral} />
        </View>
        <T size={titolo.length > 90 ? 19 : 24} weight="display" titolo>{titolo}</T>
        {titolo !== v.titolo ? <T size={13} weight="semi" color={C.grey}>{v.titolo}</T> : null}
        <T size={13} weight="semi" color={C.grey}>{dataIt(v.data)}{v.fase ? `, ${v.fase}` : ''}</T>
      </View>

      <Card tono="scuro" style={{ gap: 14 }}>
      <ArcoVoto idVoto={v.id} larghezza={318} favorevoli={v.favorevoli} contrari={v.contrari} astenuti={v.astenuti} />
      {haNomi ? <View style={s.rowBetween}><T size={10} color={C.grey}>← sinistra</T><T size={10} color={C.grey}>come siedono i gruppi in Aula</T><T size={10} color={C.grey}>destra →</T></View> : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {([
          [v.favorevoli, 'Sì', C.yellow],
          [v.contrari, 'No', C.coral],
          [v.astenuti, 'Astenuti', C.greyLight],
        ] as const).map(([n, label, col]) => (
          <View key={label} style={{ flex: 1, alignItems: 'center' }}>
            <T size={34} weight="display" color={col}>{n}</T>
            <T size={14}>{label}</T>
          </View>
        ))}
      </View>
      </Card>
      {v.tipo === 'fiducia' ? <Note>Il Governo ha posto la questione di fiducia: chi vota sì approva il testo e conferma la fiducia al Governo. Se vince il no, il Governo deve dimettersi.</Note> : null}

      <CosaCambia sp={sp} ddl={v.ddl} legge={v.tipo !== 'sfiducia' && Boolean(v.ddl)} />

      {haNomi ? (
        <>
          <Section title="Come hanno votato i gruppi" />
          <Card tono="scuro" padding={0} style={{ paddingHorizontal: 20, paddingVertical: 8, borderRadius: 32 }}>
            {perGruppo.map(({ gruppo, conta }, i) => {
              const parti = ([['SÌ', 'sì'], ['NO', 'no'], ['ASTENUTO', 'astenuti'], ['NON HA VOTATO', 'non votanti']] as const).filter(([k]) => conta[k] > 0);
              return (
                <View key={gruppo.nome} style={[{ paddingVertical: 11, gap: 7 }, i < perGruppo.length - 1 && s.divider]}>
                  <View style={[s.rowBetween, { gap: 8 }]}>
                    <T size={14} weight="xbold">{gruppo.sigla}</T>
                    <T size={11} weight="semi" color={C.greyLight} style={{ flex: 1, textAlign: 'right' }}>
                      {parti.map(([k, nome]) => `${conta[k]} ${nome}`).join(', ')}
                    </T>
                  </View>
                  <StackBar height={9} parts={ORDINE.map((k) => ({ value: conta[k], color: COLORE[k] }))} />
                </View>
              );
            })}
          </Card>

          <Section title="Senatore per senatore" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ORDINE.map((k) => <Chip key={k} label={`${NOME[k]} (${perVoto[k].length})`} on={scelta === k} onPress={() => scegli(k)} />)}
          </View>
          {scelta === 'NON HA VOTATO' && missione + assenti > 0 ? <T size={12} weight="semi" color={C.greyLight}>{missione} in missione o in congedo (assenza giustificata), {assenti} assenti</T> : null}
          <SearchBox value={cerca} onChange={setCerca} placeholder="Cerca un senatore o un gruppo" />
          <View style={{ gap: 8 }}>
            {nomi.slice(0, quanti).map(({ m, voto }) => (
              <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={m.gruppo} href={`/politico/${m.id}`} right={scelta === 'NON HA VOTATO' ? <VotoPill voto={voto} /> : undefined} />
            ))}
            {nomi.length > quanti ? <Button label={`Mostra altri (${nomi.length - quanti})`} variant="outline" onPress={() => setQuanti(quanti + PASSO)} /> : null}
            {nomi.length === 0 && <T size={13} color={C.grey}>Nessun senatore in questo elenco.</T>}
          </View>
          <Note>I numeri in alto sono quelli ufficiali. L'elenco dei nomi può differire di poco: comprende solo chi è senatore oggi, nel gruppo in cui siede oggi.</Note>
        </>
      ) : (
        <Note>Il dettaglio senatore per senatore di questa votazione non è ancora disponibile.</Note>
      )}

      {legge ? <Button label="A che punto è questa legge" variant="outline" onPress={() => router.push(`/legge/${legge.id}`)} /> : null}
      {v.scheda ? <LinkEsterno label="Scheda ufficiale sul sito del Senato" onPress={() => Linking.openURL(`https://www.senato.it/leggi-e-documenti/disegni-di-legge/scheda-ddl?did=${v.scheda}`)} /> : null}
      <Note>Fonte: dati.senato.it.</Note>
    </Screen>
  );
}
