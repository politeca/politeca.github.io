import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Badge, Button, Card, Chip, NessunDato, Note, PersonRow, Presenze, Screen, SearchBox, Segmented, StackBar, T, Title, s } from '@/components/ui';
import { Emiciclo } from '@/components/charts';
import { HA_DATI, PRESENZE_CAMERA_AL, SEGGI, VOTI_SENATO, approvato, coloreDi, dataIt, gruppiDi, iniziali, membriDi, nomeVoto, normalizza, quotePallini, settoriDi, type Ramo } from '@/data/parlamento';
import { C } from '@/theme';

type Vista = 'comp' | 'membri' | 'voti';
const PASSO = 40;

export default function Parlamento() {
  const params = useLocalSearchParams<{ vista?: string }>();
  const [ramo, setRamo] = useState<Ramo>('camera');
  const [vista, setVista] = useState<Vista>('comp');
  // Il tasto "Tutti i voti" della pagina Oggi apre direttamente l'elenco delle votazioni.
  useEffect(() => { if (params.vista === 'voti') { setRamo('senato'); setVista('voti'); setSel(null); setFiltro(null); router.setParams({ vista: undefined }); } }, [params.vista]);
  const [sel, setSel] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<string | null>(null);
  const [cerca, setCerca] = useState('');
  const [cercaVoto, setCercaVoto] = useState('');
  const [quanti, setQuanti] = useState(30);
  const [quantiMembri, setQuantiMembri] = useState(PASSO);
  const [soloFiducia, setSoloFiducia] = useState(false);
  const votiFiltrati = useMemo(
    () => VOTI_SENATO.filter((v) => (!soloFiducia || v.tipo === 'fiducia' || v.tipo === 'sfiducia') && (!cercaVoto.trim() || normalizza(`${v.titolo} ${v.titoloCompleto ?? ''}`).includes(normalizza(cercaVoto.trim())))),
    [cercaVoto, soloFiducia],
  );

  const gruppi = useMemo(() => gruppiDi(ramo), [ramo]);
  const membri = useMemo(() => membriDi(ramo), [ramo]);
  const settori = useMemo(() => settoriDi(ramo), [ramo]);
  const quote = useMemo(() => quotePallini(settori), [settori]);
  const selNome = sel === null ? null : gruppi[sel]?.nome;
  const selSettori = settori.map((x) => selNome === null || x.gruppo === selNome);
  const totale = membri.length;
  const filtrati = useMemo(() => {
    const q = normalizza(cerca.trim());
    return membri.filter((m) => (!filtro || (filtro === 'Misto' ? m.gruppo.startsWith('Misto') : m.gruppo === filtro)) && (!q || normalizza(m.nome).includes(q)));
  }, [membri, filtro, cerca]);

  const cambiaRamo = (r: Ramo) => { setRamo(r); setSel(null); setFiltro(null); setQuantiMembri(PASSO); };
  const etichetta = ramo === 'camera' ? 'Deputati' : 'Senatori';

  return (
    <Screen gap={14}>
      <Title>Parlamento</Title>
      {!HA_DATI ? <NessunDato /> : (
        <>
          <Segmented options={[['camera', 'Camera'], ['senato', 'Senato']]} value={ramo} onChange={cambiaRamo} />

          <View style={{ flexDirection: 'row', gap: 18, borderBottomWidth: 1, borderBottomColor: C.card }}>
            {([['comp', 'Composizione'], ['membri', etichetta], ['voti', 'Votazioni']] as [Vista, string][]).map(([k, label]) => (
              <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: vista === k }} onPress={() => setVista(k)} style={{ height: 40, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: vista === k ? C.yellow : 'transparent', marginBottom: -1 }}>
                <T size={14} weight="xbold" color={vista === k ? C.white : C.grey}>{label}</T>
              </Pressable>
            ))}
          </View>

          {vista === 'comp' && (
            <>
              <Card style={{ gap: 10 }}>
                <View style={[s.row, { alignItems: 'baseline', gap: 6 }]}>
                  <T size={30} weight="xbold">{totale}</T>
                  <T size={14} color={C.grey}>{ramo === 'camera' ? `deputati in carica su ${SEGGI.camera}` : 'senatori in carica'}</T>
                </View>
                <Emiciclo quote={quote} colori={settori.map((x) => x.colore)} accesi={selSettori} />
                <View style={s.rowBetween}><T size={10} color={C.grey}>← sinistra</T><T size={10} color={C.grey}>destra →</T></View>
                <StackBar parts={gruppi.map((g, i) => ({ value: g.seggi, color: g.colore, opacity: sel === null || sel === i ? 1 : 0.25 }))} />
                <T size={11} weight="semi" color={C.grey} style={{ textAlign: 'center' }}>I gruppi sono disposti come siedono in Aula · ogni pallino è circa l'1% dei seggi</T>
              </Card>
              {gruppi.map((g, i) => (
                <Pressable key={g.nome} onPress={() => setSel(sel === i ? null : i)} style={{ backgroundColor: C.card, borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: sel === i ? g.colore : 'transparent' }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: g.colore }} />
                  <View style={{ flex: 1 }}>
                    <T size={13}>{g.nome}</T>
                    {g.componenti && g.componenti.length > 0 ? <T size={11} weight="semi" color={C.grey}>{g.componenti.join(' · ')}</T> : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T size={15} weight="xbold">{g.seggi}</T>
                    <T size={10} color={C.grey}>{((g.seggi / totale) * 100).toFixed(1).replace('.', ',')}%</T>
                  </View>
                </Pressable>
              ))}
              <Note>Gruppi in ordine di posto in Aula, da sinistra a destra, secondo la pianta ufficiale "Dove siedono". {ramo === 'senato' ? 'Al Senato sono compresi i senatori a vita. ' : ''}Fonte: {ramo === 'camera' ? 'camera.it' : 'dati.senato.it e senato.it'}.</Note>
            </>
          )}

          {vista === 'membri' && (
            <>
              <SearchBox value={cerca} onChange={(t) => { setCerca(t); setQuantiMembri(PASSO); }} placeholder="Cerca per nome" />
              <View style={[s.row, { gap: 6, flexWrap: 'wrap' }]}>
                <Chip label="Tutti" on={filtro === null} onPress={() => setFiltro(null)} />
                {gruppi.map((g) => <Chip key={g.nome} label={g.sigla} on={filtro === g.nome} onPress={() => { setFiltro(g.nome); setQuantiMembri(PASSO); }} />)}
              </View>
              <T size={11} color={C.grey}>{filtrati.length} {etichetta.toLowerCase()}</T>
              {filtrati.slice(0, quantiMembri).map((m) => (
                <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={m.gruppo} right={<Presenze p={m.presenze} />} href={`/politico/${m.id}`} />
              ))}
              {filtrati.length > quantiMembri ? <Button label={`Mostra altri (${filtrati.length - quantiMembri})`} variant="outline" onPress={() => setQuantiMembri(quantiMembri + PASSO)} /> : null}
              {ramo === 'camera' && PRESENZE_CAMERA_AL ? <Note>Presenze: votazioni a cui ha partecipato, dati della Camera aggiornati al {dataIt(PRESENZE_CAMERA_AL)}.</Note> : null}
            </>
          )}

          {vista === 'voti' && (
            ramo === 'senato' ? (
              <>
                <SearchBox value={cercaVoto} onChange={(t) => { setCercaVoto(t); setQuanti(30); }} placeholder="Cerca una legge votata" />
                <T size={12} weight="semi" color={C.grey}>{votiFiltrati.length.toLocaleString('it-IT')} votazioni · tocca per vedere chi ha votato come</T>
                {VOTI_SENATO.some((v) => v.tipo === 'fiducia') ? (
                  <View style={[s.row, { gap: 6 }]}>
                    <Chip label="Tutte" on={!soloFiducia} onPress={() => { setSoloFiducia(false); setQuanti(30); }} />
                    <Chip label="Solo voti di fiducia" on={soloFiducia} onPress={() => { setSoloFiducia(true); setQuanti(30); }} />
                  </View>
                ) : null}
                {votiFiltrati.slice(0, quanti).map((v) => (
                  <Card key={v.id} padding={14} style={{ gap: 8 }} onPress={() => router.push(`/voto/${v.id}`)}>
                    <View style={s.rowBetween}>
                      <T size={11} color={C.grey}>{dataIt(v.data)}{v.tipo && v.tipo !== 'finale' ? ` · ${nomeVoto(v)}` : v.fase ? ` · ${v.fase}` : ''}</T>
                      <T size={11} weight="xbold" color={approvato(v) ? C.yellow : C.coral}>{v.esito.toUpperCase()}</T>
                    </View>
                    <T size={14} lines={3}>{v.titolo}</T>
                    <StackBar height={8} parts={[{ value: v.favorevoli, color: C.yellow }, { value: v.contrari, color: C.coral }, { value: v.astenuti, color: C.greyLight }]} />
                    <T size={11} color={C.greyLight}>Sì {v.favorevoli} · No {v.contrari} · Astenuti {v.astenuti}</T>
                  </Card>
                ))}
                {votiFiltrati.length > quanti ? <Button label="Mostra altre" variant="outline" onPress={() => setQuanti(quanti + 30)} /> : null}
                <Note>Voti finali sulle leggi e voti di fiducia in Aula al Senato in questa legislatura. Fonte: dati.senato.it.</Note>
              </>
            ) : (
              <Card style={{ gap: 6 }}>
                <View style={s.rowBetween}><T size={15} weight="xbold">Voti della Camera</T><Badge label="IN ARRIVO" /></View>
                <T size={13} weight="semi" color={C.greyLight}>L'archivio dati della Camera è in manutenzione: i voti dei deputati arriveranno quando riaprirà, previsto entro fine gennaio 2027.</T>
                <Pressable onPress={() => cambiaRamo('senato')}><T size={13} color={C.yellow}>Intanto guarda i voti del Senato →</T></Pressable>
              </Card>
            )
          )}
        </>
      )}
    </Screen>
  );
}

