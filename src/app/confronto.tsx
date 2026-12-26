import Feather from '@expo/vector-icons/Feather';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar, Back, Button, Card, Chip, NessunDato, Note, Screen, SearchBox, Section, StackBar, T, Title, VotoPill, s } from '@/components/ui';
import { HA_DATI, MEMBRI, coloreDi, dataIt, haVotato, iniziali, normalizza, ruolo, trovaMembro, votiDi, type Membro } from '@/data/parlamento';
import { C } from '@/theme';

function Scelta({ membro, onCambia, colore }: { membro?: Membro; onCambia: () => void; colore: string }) {
  return (
    <Pressable onPress={onCambia} style={{ flex: 1, alignItems: 'center', gap: 4, backgroundColor: C.card, borderRadius: 16, padding: 12, borderWidth: 1.5, borderColor: colore }}>
      {membro ? (
        <>
          <Avatar initials={iniziali(membro)} ring={coloreDi(membro)} size={52} nome={membro.nome} />
          <T size={13} weight="xbold" style={{ textAlign: 'center' }} lines={2}>{membro.nome}</T>
          <T size={10} weight="semi" color={C.grey} style={{ textAlign: 'center' }} lines={2}>{membro.gruppo}</T>
          <T size={11} color={colore}>Cambia</T>
        </>
      ) : (
        <>
          <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 2, borderStyle: 'dashed', borderColor: colore, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="plus" size={22} color={colore} />
          </View>
          <T size={13} color={colore}>Scegli</T>
        </>
      )}
    </Pressable>
  );
}

function Barra({ label, a, b, fmt = (x: number) => `${x.toFixed(1).replace('.', ',')}%` }: { label: string; a: number | null; b: number | null; fmt?: (x: number) => string }) {
  const max = Math.max(a ?? 0, b ?? 0) || 1;
  return (
    <View style={{ gap: 6, paddingVertical: 10 }}>
      <T size={11} color={C.grey} style={{ textAlign: 'center' }}>{label}</T>
      <View style={[s.row, { gap: 8 }]}>
        <T size={14} weight="xbold" color={C.yellow} style={{ width: 52 }}>{a === null ? '—' : fmt(a)}</T>
        <View style={{ flex: 1, alignItems: 'flex-end' }}><View style={{ width: `${((a ?? 0) / max) * 100}%`, height: 8, borderRadius: 99, backgroundColor: C.yellow }} /></View>
        <View style={{ flex: 1 }}><View style={{ width: `${((b ?? 0) / max) * 100}%`, height: 8, borderRadius: 99, backgroundColor: C.coral }} /></View>
        <T size={14} weight="xbold" color={C.coral} style={{ width: 52, textAlign: 'right' }}>{b === null ? '—' : fmt(b)}</T>
      </View>
    </View>
  );
}

export default function Confronto() {
  const { a: aParam } = useLocalSearchParams<{ a?: string }>();
  const [ids, setIds] = useState<[string | undefined, string | undefined]>([aParam, undefined]);
  const [scegli, setScegli] = useState<0 | 1 | null>(aParam ? 1 : 0);
  const [cerca, setCerca] = useState('');
  const [quanti, setQuanti] = useState(15);
  const [soloDiversi, setSoloDiversi] = useState(false);
  const A = trovaMembro(ids[0]);
  const B = trovaMembro(ids[1]);

  const risultati = useMemo(() => {
    const q = normalizza(cerca.trim());
    if (q.length < 2) return [];
    return MEMBRI.filter((m) => normalizza(m.nome).includes(q) && !ids.includes(m.id)).slice(0, 12);
  }, [cerca, ids]);

  // Le leggi votate mentre erano entrambi senatori.
  const stessi = useMemo(() => {
    if (!A?.voti || !B?.voti) return [];
    const vb = votiDi(B);
    return votiDi(A).flatMap((v, i) => { const a = v.voto; const b = vb[i].voto; return a && b ? [{ ...v, a, b }] : []; });
  }, [A, B]);
  const entrambi = stessi.filter((v) => haVotato(v.a) && haVotato(v.b));
  const uguali = entrambi.filter((v) => v.a === v.b).length;
  const mostrati = soloDiversi ? entrambi.filter((v) => v.a !== v.b) : stessi;

  if (!HA_DATI) return <Screen><Back /><Title>Confronto</Title><NessunDato /></Screen>;

  return (
    <Screen gap={12}>
      <Back />
      <Title>Confronto</Title>
      <View style={[s.row, { alignItems: 'stretch' }]}>
        <Scelta membro={A} colore={C.yellow} onCambia={() => { setScegli(0); setCerca(''); }} />
        <T size={13} weight="xbold" color={C.grey} style={{ alignSelf: 'center' }}>VS</T>
        <Scelta membro={B} colore={C.coral} onCambia={() => { setScegli(1); setCerca(''); }} />
      </View>

      {scegli !== null && (
        <Card style={{ gap: 8, borderWidth: 1.5, borderColor: scegli === 0 ? C.yellow : C.coral }}>
          <T size={13} weight="xbold">Scegli il {scegli === 0 ? 'primo' : 'secondo'} parlamentare</T>
          <SearchBox value={cerca} onChange={setCerca} placeholder="Scrivi almeno 2 lettere del nome" autoFocus scuro />
          {risultati.map((m) => (
            <Pressable key={m.id} onPress={() => { const n: [string | undefined, string | undefined] = [...ids]; n[scegli] = m.id; setIds(n); setScegli(scegli === 0 && !ids[1] ? 1 : null); setCerca(''); }} style={[s.row, { paddingVertical: 6 }]}>
              <Avatar initials={iniziali(m)} ring={coloreDi(m)} size={34} nome={m.nome} />
              <View style={{ flex: 1 }}>
                <T size={13}>{m.nome}</T>
                <T size={11} weight="semi" color={C.grey} lines={1}>{ruolo(m)} · {m.gruppo}</T>
              </View>
            </Pressable>
          ))}
        </Card>
      )}

      {A && B && (
        <>
          <Card padding={14} style={{ paddingVertical: 4 }}>
            <Barra label="Presenze alle votazioni" a={A.presenze?.presente ?? null} b={B.presenze?.presente ?? null} />
            <View style={s.divider} />
            <Barra label="In missione" a={A.presenze?.missione ?? null} b={B.presenze?.missione ?? null} />
            <View style={s.divider} />
            <Barra label="Assenze" a={A.presenze?.assente ?? null} b={B.presenze?.assente ?? null} />
          </Card>
          {(!A.presenze || !B.presenze) && <Note>Dove vedi una lineetta la percentuale non c'è: succede per chi presiede le sedute, per i senatori a vita e per chi è entrato da poco.</Note>}
          {A.camera !== B.camera && <Note>Attenzione: uno siede alla Camera e uno al Senato. Le presenze sono calcolate su votazioni diverse.</Note>}

          {stessi.length > 0 ? (
            <>
              <Section title="Sulle stesse leggi" />
              {entrambi.length > 0 ? (
                <Card style={{ gap: 10 }}>
                  <View style={[s.row, { gap: 14 }]}>
                    <T size={30} weight="display" color={C.yellow}>{Math.round((uguali / entrambi.length) * 100)}%</T>
                    <T size={13} weight="semi" color={C.greyLight} style={{ flex: 1 }}>Quando hanno votato entrambi, hanno votato allo stesso modo {uguali} volte su {entrambi.length}.</T>
                  </View>
                  <StackBar parts={[{ value: uguali, color: C.yellow }, { value: entrambi.length - uguali, color: C.line }]} />
                </Card>
              ) : <T size={12} color={C.greyLight}>Non hanno mai votato entrambi sulla stessa legge.</T>}
              {entrambi.length > uguali ? (
                <View style={[s.row, { gap: 6 }]}>
                  <Chip label={`Tutte (${stessi.length})`} on={!soloDiversi} onPress={() => { setSoloDiversi(false); setQuanti(15); }} />
                  <Chip label={`Voto diverso (${entrambi.length - uguali})`} on={soloDiversi} onPress={() => { setSoloDiversi(true); setQuanti(15); }} />
                </View>
              ) : null}
              {mostrati.slice(0, quanti).map((v) => (
                <Card key={v.id} padding={12} style={{ gap: 8 }} onPress={() => router.push(`/voto/${v.id}`)}>
                  <T size={13} lines={2}>{v.titolo}</T>
                  <View style={s.rowBetween}>
                    <VotoPill voto={v.a} />
                    <T size={10} weight="semi" color={C.grey}>{dataIt(v.data)}</T>
                    <VotoPill voto={v.b} />
                  </View>
                </Card>
              ))}
              {mostrati.length > quanti ? <Button label={`Mostra altre (${mostrati.length - quanti})`} variant="outline" onPress={() => setQuanti(quanti + 30)} /> : null}
            </>
          ) : (
            <Note>Il confronto voto per voto per ora è disponibile tra due senatori: i voti dei deputati arriveranno quando l'archivio dati della Camera, ora in manutenzione, riaprirà.</Note>
          )}
        </>
      )}
    </Screen>
  );
}
