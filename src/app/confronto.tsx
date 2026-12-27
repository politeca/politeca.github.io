import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar, Back, Button, Card, Chip, Icona, NessunDato, Note, Screen, SearchBox, Section, StackBar, T, Title, VotoPill, s } from '@/components/ui';
import { HA_DATI, MEMBRI, coloreDi, dataIt, haVotato, iniziali, normalizza, ruolo, trovaMembro, votiDi, type Membro } from '@/data/parlamento';
import { fraseChiara } from '@/data/spiegazioni';
import { C, type Fondo } from '@/theme';

function Scelta({ membro, onCambia, fondo }: { membro?: Membro; onCambia: () => void; fondo: Fondo }) {
  return (
    <Card tono={fondo} padding={18} onPress={onCambia} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 170, borderRadius: 32 }}>
      {membro ? (
        <>
          <Avatar initials={iniziali(membro)} ring={coloreDi(membro)} size={60} nome={membro.nome} />
          <T size={15} weight="xbold" style={{ textAlign: 'center' }} lines={2}>{membro.nome}</T>
          <T size={11} weight="semi" style={{ textAlign: 'center' }} lines={2}>{membro.gruppo}</T>
          <T size={12} weight="xbold" style={{ textDecorationLine: 'underline' }}>Cambia</T>
        </>
      ) : (
        <>
          <Icona name="plus" size={34} />
          <T size={16} weight="xbold">Scegli</T>
        </>
      )}
    </Card>
  );
}

function Sfida({ label, a, b, fmt = (x: number) => `${x.toFixed(1).replace('.', ',')}%` }: { label: string; a: number | null; b: number | null; fmt?: (x: number) => string }) {
  const max = Math.max(a ?? 0, b ?? 0) || 1;
  return (
    <View style={{ gap: 8, paddingVertical: 14 }}>
      <View style={s.rowBetween}>
        <T size={18} weight="display" color={C.yellow}>{a === null ? '—' : fmt(a)}</T>
        <T size={13} weight="semi" color={C.grey} style={{ flex: 1, textAlign: 'center' }}>{label}</T>
        <T size={18} weight="display" color={C.coral}>{b === null ? '—' : fmt(b)}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <View style={{ flex: 1, alignItems: 'flex-end' }}><View style={{ width: `${((a ?? 0) / max) * 100}%`, height: 12, borderRadius: 6, backgroundColor: C.yellow }} /></View>
        <View style={{ flex: 1 }}><View style={{ width: `${((b ?? 0) / max) * 100}%`, height: 12, borderRadius: 6, backgroundColor: C.coral }} /></View>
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

  if (!HA_DATI) return <Screen fondo="chiaro"><Back /><Title>Confronto</Title><NessunDato /></Screen>;

  return (
    <Screen fondo="chiaro" gap={12}>
      <Back />
      <Title>Confronto</Title>
      <View style={[s.row, { alignItems: 'stretch' }]}>
        <Scelta membro={A} fondo="giallo" onCambia={() => { setScegli(0); setCerca(''); }} />
        <Scelta membro={B} fondo="corallo" onCambia={() => { setScegli(1); setCerca(''); }} />
      </View>

      {scegli !== null && (
        <Card style={{ gap: 10 }}>
          <T size={13} weight="xbold">Scegli il {scegli === 0 ? 'primo' : 'secondo'} parlamentare</T>
          <SearchBox value={cerca} onChange={setCerca} placeholder="Scrivi almeno 2 lettere del nome" autoFocus />
          {risultati.map((m) => (
            <Pressable key={m.id} onPress={() => { const n: [string | undefined, string | undefined] = [...ids]; n[scegli] = m.id; setIds(n); setScegli(scegli === 0 && !ids[1] ? 1 : null); setCerca(''); }} style={[s.row, { paddingVertical: 6 }]}>
              <Avatar initials={iniziali(m)} ring={coloreDi(m)} size={40} nome={m.nome} />
              <View style={{ flex: 1 }}>
                <T size={13}>{m.nome}</T>
                <T size={11} weight="semi" color={C.grey} lines={1}>{ruolo(m)}, {m.gruppo}</T>
              </View>
            </Pressable>
          ))}
        </Card>
      )}

      {A && B && (
        <>
          <Card tono="scuro" style={{ paddingVertical: 6 }}>
            <Sfida label="Presenze alle votazioni" a={A.presenze?.presente ?? null} b={B.presenze?.presente ?? null} />
            <View style={s.divider} />
            <Sfida label="In missione" a={A.presenze?.missione ?? null} b={B.presenze?.missione ?? null} />
            <View style={s.divider} />
            <Sfida label="Assenze" a={A.presenze?.assente ?? null} b={B.presenze?.assente ?? null} />
          </Card>
          {(!A.presenze || !B.presenze) && <Note>Dove vedi una lineetta la percentuale non c'è: succede per chi presiede le sedute, per i senatori a vita e per chi è entrato da poco.</Note>}
          {A.camera !== B.camera && <Note>Attenzione: uno siede alla Camera e uno al Senato. Le presenze sono calcolate su votazioni diverse.</Note>}

          {stessi.length > 0 ? (
            <>
              <Section title="Sulle stesse leggi" />
              {entrambi.length > 0 ? (
                <Card tono="scuro" style={{ gap: 12 }}>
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
                <Card key={v.id} tono="scuro" padding={16} style={{ gap: 10 }} onPress={() => router.push(`/voto/${v.id}`)}>
                  <T size={14} weight="xbold" lines={3}>{fraseChiara(v.ddl, v.titolo)}</T>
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
