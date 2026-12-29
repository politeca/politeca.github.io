import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Emiciclo } from '@/components/charts';
import { VotoInArrivo } from '@/components/VotoInArrivo';
import { Button, Card, Chip, FilaChip, GruppoChip, LinkPagina, NessunDato, Note, PersonRow, Presenze, Screen, SearchBox, Segmented, StackBar, T, Title, s } from '@/components/ui';
import { HA_DATI, PRESENZE_CAMERA_AL, SEGGI, VOTI_SENATO, coloreDi, dataIt, gruppiDi, iniziali, membriDi, nomeVoto, normalizza, settoriDi, votiInArrivo, type Ramo } from '@/data/parlamento';
import { fraseChiara, titoloSemplice } from '@/data/spiegazioni';
import { C } from '@/theme';

type Vista = 'comp' | 'membri' | 'voti';
const PASSO = 40;

export default function Parlamento() {
  const params = useLocalSearchParams<{ vista?: string; ramo?: string }>();
  const [ramo, setRamo] = useState<Ramo>('senato');
  const [vista, setVista] = useState<Vista>('comp');
  const [sel, setSel] = useState<number | null>(null);
  const [filtro, setFiltro] = useState<string | null>(null);
  const [cerca, setCerca] = useState('');
  const [cercaVoto, setCercaVoto] = useState('');
  const [quanti, setQuanti] = useState(30);
  const [quantiMembri, setQuantiMembri] = useState(PASSO);
  const [soloFiducia, setSoloFiducia] = useState(false);
  // Dalla pagina Oggi si può aprire direttamente l'elenco delle votazioni, il Senato o la Camera.
  useEffect(() => {
    if (params.vista === 'voti') { setRamo('senato'); setSel(null); setFiltro(null); setVista('voti'); } else if (params.ramo === 'camera' || params.ramo === 'senato') { setRamo(params.ramo); setSel(null); setFiltro(null); setVista('comp'); } else return;
    router.setParams({ vista: undefined, ramo: undefined });
  }, [params.vista, params.ramo]);
  const votiFiltrati = useMemo(
    () => VOTI_SENATO.filter((v) => (!soloFiducia || v.tipo === 'fiducia' || v.tipo === 'sfiducia') && (!cercaVoto.trim() || normalizza(`${v.titolo} ${v.titoloCompleto ?? ''} ${titoloSemplice(v.ddl, '')}`).includes(normalizza(cercaVoto.trim())))),
    [cercaVoto, soloFiducia],
  );

  const gruppi = useMemo(() => gruppiDi(ramo), [ramo]);
  const membri = useMemo(() => membriDi(ramo), [ramo]);
  const settori = useMemo(() => settoriDi(ramo), [ramo]);
  const selNome = sel === null ? null : gruppi[sel]?.nome;
  const selSettori = useMemo(() => settori.map((x) => selNome === null || x.gruppo === selNome), [settori, selNome]);
  const totale = membri.length;
  const filtrati = useMemo(() => {
    const q = normalizza(cerca.trim());
    return membri.filter((m) => (!filtro || (filtro === 'Misto' ? m.gruppo.startsWith('Misto') : m.gruppo === filtro)) && (!q || normalizza(m.nome).includes(q)));
  }, [membri, filtro, cerca]);

  const cambiaRamo = (r: Ramo) => { setRamo(r); setSel(null); setFiltro(null); setQuantiMembri(PASSO); };
  const etichetta = ramo === 'camera' ? 'Deputati' : 'Senatori';

  return (
    <Screen gap={12}>
      <Title>Parlamento</Title>
      {!HA_DATI ? <NessunDato /> : (
        <>
          <Segmented options={[['senato', 'Senato'], ['camera', 'Camera']]} value={ramo} onChange={cambiaRamo} />
          <GruppoChip>
            {([['comp', 'Gruppi'], ['membri', etichetta], ['voti', 'Votazioni']] as [Vista, string][]).map(([k, label]) => <Chip key={k} label={label} on={vista === k} onPress={() => setVista(k)} />)}
          </GruppoChip>

          {vista === 'comp' && (
            <>
              <Card tono="scuro" style={{ gap: 14 }}>
                <Emiciclo gruppi={settori} accesi={selSettori}><T size={34} weight="display">{sel === null ? totale : gruppi[sel].seggi}</T></Emiciclo>
                <T size={15} weight="xbold" style={{ textAlign: 'center' }}>{selNome ?? (ramo === 'camera' ? `deputati in carica su ${SEGGI.camera}` : 'senatori in carica')}</T>
                <View style={s.rowBetween}><T size={11} color={C.grey}>← sinistra</T><T size={11} color={C.grey}>destra →</T></View>
              </Card>
              {gruppi.map((g, i) => (
                <Card key={g.nome} padding={14} tono={sel === i ? 'scuro' : undefined} style={s.row} onPress={() => setSel(sel === i ? null : i)}>
                  <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: g.colore, borderWidth: 1.5, borderColor: C.navy }} />
                  <View style={{ flex: 1 }}>
                    <T size={14} weight="xbold">{g.nome}</T>
                    {g.componenti && g.componenti.length > 0 ? <T size={12} weight="semi" color={C.grey}>{g.componenti.join(', ')}</T> : null}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T size={18} weight="display">{g.seggi}</T>
                    <T size={11} weight="semi" color={C.grey}>{((g.seggi / totale) * 100).toFixed(1).replace('.', ',')}%</T>
                  </View>
                </Card>
              ))}
              <LinkPagina label="Costruisci la tua maggioranza" sub="Un gioco con i seggi veri" onPress={() => router.push('/maggioranza')} />
              <Note>Ogni pallino è un seggio. Gruppi in ordine di posto in Aula, da sinistra a destra, secondo la pianta ufficiale &quot;Dove siedono&quot;. {ramo === 'senato' ? 'Al Senato sono compresi i senatori a vita. ' : ''}Fonte: {ramo === 'camera' ? 'camera.it' : 'dati.senato.it e senato.it'}.</Note>
            </>
          )}

          {vista === 'membri' && (
            <>
              <SearchBox value={cerca} onChange={(t) => { setCerca(t); setQuantiMembri(PASSO); }} placeholder="Cerca per nome" />
              <FilaChip>
                <Chip label="Tutti" on={filtro === null} onPress={() => setFiltro(null)} />
                {gruppi.map((g) => <Chip key={g.nome} label={g.sigla} on={filtro === g.nome} onPress={() => { setFiltro(g.nome); setQuantiMembri(PASSO); }} />)}
              </FilaChip>
              <T size={13} style={{ paddingHorizontal: 4 }}>{filtrati.length} {etichetta.toLowerCase()}</T>
              {filtrati.slice(0, quantiMembri).map((m) => (
                <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={m.gruppo} right={<Presenze p={m.presenze} />} href={`/politico/${m.id}`} />
              ))}
              {filtrati.length > quantiMembri ? <Button label={`Mostra altri (${filtrati.length - quantiMembri})`} onPress={() => setQuantiMembri(quantiMembri + PASSO)} /> : null}
              {ramo === 'camera' && PRESENZE_CAMERA_AL ? <Note>Presenze: votazioni a cui ha partecipato, dati della Camera aggiornati al {dataIt(PRESENZE_CAMERA_AL)}.</Note> : null}
            </>
          )}

          {vista === 'voti' && (
            ramo === 'senato' ? (
              <>
                <SearchBox value={cercaVoto} onChange={(t) => { setCercaVoto(t); setQuanti(30); }} placeholder="Cerca una legge votata" />
                {VOTI_SENATO.some((v) => v.tipo === 'fiducia') ? (
                  <FilaChip>
                    <Chip label="Tutte" on={!soloFiducia} onPress={() => { setSoloFiducia(false); setQuanti(30); }} />
                    <Chip label="Solo voti di fiducia" on={soloFiducia} onPress={() => { setSoloFiducia(true); setQuanti(30); }} />
                  </FilaChip>
                ) : null}
                <T size={13} style={{ paddingHorizontal: 4 }}>{votiFiltrati.length.toLocaleString('it-IT')} votazioni. Tocca per vedere chi ha votato come</T>
                {cercaVoto || soloFiducia ? null : votiInArrivo().map((a) => <VotoInArrivo key={a.ddl} a={a} titolo />)}
                {votiFiltrati.slice(0, quanti).map((v) => (
                  <Card key={v.id} tono="scuro" style={{ gap: 10 }} onPress={() => router.push(`/voto/${v.id}`)}>
                    <T size={15} weight="xbold" lines={4}>{fraseChiara(v.ddl, v.titolo)}</T>
                    <StackBar parts={[{ value: v.favorevoli, color: C.yellow }, { value: v.contrari, color: C.coral }, { value: v.astenuti, color: C.greyLight }]} />
                    <View style={s.rowBetween}>
                      <T size={13} weight="xbold">{v.favorevoli} sì, {v.contrari} no{v.astenuti ? `, ${v.astenuti} astenuti` : ''}</T>
                      <T size={12} weight="semi" color={C.grey}>{dataIt(v.data, { day: 'numeric', month: 'short', year: 'numeric' })}</T>
                    </View>
                    <T size={12} weight="semi" color={C.grey}>{v.esito.charAt(0).toUpperCase() + v.esito.slice(1)}{v.tipo && v.tipo !== 'finale' ? `, ${nomeVoto(v).toLowerCase()}` : v.fase ? `, ${v.fase}` : ''}</T>
                  </Card>
                ))}
                {votiFiltrati.length > quanti ? <Button label="Mostra altre" onPress={() => setQuanti(quanti + 30)} /> : null}
                <Note>Voti finali sulle leggi e voti di fiducia in Aula al Senato in questa legislatura. Fonte: dati.senato.it.</Note>
              </>
            ) : (
              <Card style={{ gap: 10 }}>
                <T size={19} weight="display">Voti della Camera in arrivo</T>
                <T size={14} weight="semi" color={C.greyLight}>L&apos;archivio dati della Camera è in manutenzione: i voti dei deputati arriveranno quando riaprirà, previsto entro fine gennaio 2027.</T>
                <Pressable onPress={() => cambiaRamo('senato')} accessibilityRole="button" hitSlop={8}><T size={14} weight="xbold" style={{ textDecorationLine: 'underline' }}>Intanto guarda i voti del Senato</T></Pressable>
              </Card>
            )
          )}
        </>
      )}
    </Screen>
  );
}
