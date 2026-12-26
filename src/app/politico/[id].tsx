import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { AnelloPresenze } from '@/components/charts';
import { Avatar, Back, Badge, Button, Card, Chip, Condividi, LinkEsterno, Note, Screen, SearchBox, Section, Segmented, StackBar, T, VotoPill, s } from '@/components/ui';
import {
  DETTAGLIO_COMPLETO, GOVERNI, LEGGI, PRESENZE_CAMERA_AL, VOTI_SENATO, type Esito4, type VotoEspresso, coerenzaGruppo, coloreDi, contaVoti, dataIt, esito4, incaricoDiGoverno, iniziali, luogoElezione,
  nomeVoto, normalizza, perc, ruolo, trovaMembro, votiDi,
} from '@/data/parlamento';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

type Tab = 'chi' | 'voti' | 'att';
type Periodo = 'tutto' | '12' | '3';
const PERIODI: [Periodo, string][] = [['tutto', 'Tutto'], ['12', 'Ultimi 12 mesi'], ['3', 'Ultimi 3 mesi']];
const indiciDi = (governo: string, periodo: Periodo) => {
  const g = GOVERNI.find((x) => x.id === governo) ?? GOVERNI[0];
  const da = periodo === 'tutto' ? g.dal : new Date(Date.now() - Number(periodo) * 30.44 * 864e5).toISOString().slice(0, 10);
  const inizio = da > g.dal ? da : g.dal;
  return VOTI_SENATO.map((v, i) => (v.data >= inizio && (!g.al || v.data <= g.al) ? i : -1)).filter((i) => i >= 0);
};
const FILTRI: [string, Esito4 | null][] = [['Tutti', null], ['Sì', 'SÌ'], ['No', 'NO'], ['Astenuto', 'ASTENUTO'], ['Non ha votato', 'NON HA VOTATO']];
const PERCHE: [VotoEspresso, string][] = [['IN MISSIONE', 'in missione o in congedo'], ['ASSENTE', 'assente'], ['PRESIEDEVA', 'presiedeva la seduta'], ['PRESENTE', 'presente senza votare']];

const eta = (iso?: string | null) => {
  if (!iso) return null;
  const [a, m, g] = iso.split('-').map(Number); const o = new Date();
  return o.getFullYear() - a - (o.getMonth() + 1 < m || (o.getMonth() + 1 === m && o.getDate() < g) ? 1 : 0);
};
const maiuscola = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function Numero({ n, label }: { n: number | string; label: string }) {
  return (
    <View style={{ flex: 1, borderRadius: 18, padding: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.hair, gap: 2 }}>
      <T size={24} weight="display" color={C.yellow}>{n}</T>
      <T size={11} weight="semi" color={C.greyLight}>{label}</T>
    </View>
  );
}

export default function SchedaPolitico() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = trovaMembro(id);
  const [tab, setTab] = useState<Tab>('chi');
  const [filtro, setFiltro] = useState<Esito4 | null>(null);
  const [governo, setGoverno] = useState(GOVERNI[0].id);
  const [periodo, setPeriodo] = useState<Periodo>('tutto');
  const [quanti, setQuanti] = useState(20);
  const [cerca, setCerca] = useState('');
  const seg = useSeguiti();
  const calcoli = useMemo(() => {
    if (!m?.voti) return null;
    const indici = indiciDi(governo, periodo);
    const tutti = votiDi(m);
    return { tutti: indici.map((i) => tutti[i]), conta: contaVoti(m, indici), coerenza: coerenzaGruppo(m, indici) };
  }, [m, governo, periodo]);

  if (!m) {
    return (
      <Screen>
        <Back />
        <T size={18} weight="xbold">Parlamentare non trovato</T>
        <T size={13} color={C.grey}>Potrebbe non essere più in carica.</T>
        <Button label="Cerca un politico" variant="outline" onPress={() => router.replace('/politici')} />
      </Screen>
    );
  }

  const senato = m.camera === 'senato';
  const q = normalizza(cerca.trim());
  const voti = (calcoli?.tutti ?? []).flatMap((v) => (v.voto && (filtro === null || esito4(v.voto) === filtro) && (!q || normalizza(`${v.titolo} ${v.titoloCompleto ?? ''}`).includes(q)) ? [{ ...v, voto: v.voto }] : []));
  const conta = calcoli?.conta;
  const coerenza = calcoli?.coerenza;
  const incarico = incaricoDiGoverno(m);
  const att = m.attivita;
  const fatti: [string, string][] = [
    ...(incarico ? [['Incarico nel Governo', incarico] as [string, string]] : []),
    ['Gruppo parlamentare', m.gruppo],
    ...(m.nascita ? [['Nascita', `${m.luogoNascita ? m.luogoNascita + ', ' : ''}${dataIt(m.nascita)} (${eta(m.nascita)} anni)`] as [string, string]] : []),
    ...(m.regione ? [['Eletto in', luogoElezione(m)] as [string, string]] : []),
    ...(m.dal ? [['In questa legislatura dal', dataIt(m.dal)] as [string, string]] : []),
    ...(m.tipo === 'a vita' ? [['Mandato', 'A vita: nominato dal Presidente della Repubblica o ex Presidente'] as [string, string]] : []),
  ].map(([k, v]) => [k === 'Eletto in' && m.genere === 'F' ? 'Eletta in' : k, v]);
  const fonte = senato ? `https://www.senato.it/composizione/senatori/elenco-alfabetico/scheda-attivita?did=${m.id.replace('s-', '')}` : 'https://www.camera.it/deputati/elenco';
  const cambia = (f: () => void) => { f(); setQuanti(20); };

  return (
    <Screen gap={14}>
      <Back right={<Condividi testo={`${m.nome} (${m.gruppo}): presenze${senato ? ', voti e proposte' : ''} su Politeca.`} percorso={`/politico/${m.id}`} />} />

      <View style={[s.row, { gap: 14 }]}>
        <Avatar initials={iniziali(m)} ring={coloreDi(m)} size={68} nome={m.nome} />
        <View style={{ flex: 1, gap: 2 }}>
          <T size={21} weight="display" titolo>{m.nome}</T>
          <T size={13} color={C.yellow}>{ruolo(m)}</T>
          <T size={12} weight="semi" color={C.grey} lines={2}>{m.gruppo}</T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button label={seg.seguePolitico(m.id) ? '★ Lo segui' : '+ Segui'} onPress={() => seg.alternaPolitico(m.id)} style={{ flex: 1 }} variant={seg.seguePolitico(m.id) ? 'outline' : 'primary'} />
        <Button label="Confronta" variant="outline" style={{ flex: 1 }} onPress={() => router.push(`/confronto?a=${m.id}`)} />
      </View>

      <Segmented options={[['chi', 'Chi è'], ['voti', 'Voti'], ['att', 'Attività']]} value={tab} onChange={setTab} />

      {tab === 'chi' && (
        <>
          <Card padding={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
            {fatti.map(([k, v], i) => (
              <View key={k} style={[{ paddingVertical: 10, gap: 2 }, i < fatti.length - 1 && s.divider]}>
                <T size={11} weight="semi" color={C.grey}>{k}</T>
                <T size={13}>{v}</T>
              </View>
            ))}
          </Card>
          {m.presenze ? (
            <Card padding={14} style={[s.row, { gap: 14 }]} onPress={() => setTab('voti')}>
              <T size={26} weight="display" color={C.yellow}>{Math.round(m.presenze.presente)}%</T>
              <T size={12} weight="semi" color={C.greyLight} style={{ flex: 1 }}>presente alle votazioni. Tocca per vedere missioni e assenze{senato ? ' e come ha votato' : ''}.</T>
              <T size={14} color={C.yellow}>→</T>
            </Card>
          ) : null}
          {!senato && <Note>Data di nascita, collegio e commissioni dei deputati arriveranno quando l'archivio dati della Camera, ora in manutenzione, riaprirà.</Note>}
          <LinkEsterno label={senato ? 'Scheda ufficiale sul sito del Senato' : 'Elenco ufficiale sul sito della Camera'} onPress={() => Linking.openURL(fonte)} />
        </>
      )}

      {tab === 'voti' && (
        <>
          <Card style={{ gap: 10 }}>
            <View style={s.rowBetween}>
              <T size={15} weight="xbold">Presenze alle votazioni</T>
              {m.presenze ? <T size={11} weight="semi" color={C.grey}>{m.presenze.votazioni.toLocaleString('it-IT')} {m.presenze.base === 'voti finali' ? 'voti sulle leggi' : 'votazioni'}</T> : null}
            </View>
            {m.presenze ? (
              <>
                <View style={{ alignItems: 'center', paddingVertical: 6 }}>
                  <AnelloPresenze presente={m.presenze.presente} missione={m.presenze.missione} />
                </View>
                <View style={[s.rowBetween, { flexWrap: 'wrap', gap: 6 }]}>
                  <T size={12} color={C.yellow}>Presente {perc(m.presenze.presente)}</T>
                  <T size={12} color={C.sky}>Missione {perc(m.presenze.missione)}</T>
                  <T size={12} color={C.coral}>Assente {perc(m.presenze.assente)}</T>
                </View>
                <Note>
                  {!senato
                    ? `Votazioni elettroniche in Aula, dati della Camera al ${dataIt(PRESENZE_CAMERA_AL)}. La missione è un'assenza giustificata, per esempio per incarichi di governo.`
                    : m.presenze.base === 'voti finali'
                      ? `Calcolate da Politeca sui voti finali e di fiducia in Aula${m.dal ? ` dal ${dataIt(m.dal)}` : ''} (dati del Senato). Chi presiede la seduta conta come presente. Missioni e congedi sono assenze giustificate, per esempio per incarichi di governo o motivi di salute.`
                      : 'Votazioni elettroniche in Aula, dati del Senato. Missioni e congedi sono assenze giustificate.'}
                </Note>
              </>
            ) : (
              <T size={12} weight="semi" color={C.greyLight}>
                {!senato
                  ? 'Non disponibili: le statistiche ufficiali non comprendono il Presidente della Camera e chi è entrato da poco.'
                  : !DETTAGLIO_COMPLETO
                    ? 'In aggiornamento: tornano con il prossimo scaricamento dei dati ufficiali.'
                    : m.tipo === 'a vita'
                      ? 'Per i senatori a vita non calcoliamo una percentuale: per prassi partecipano solo ad alcune votazioni. I singoli voti sono qui sotto.'
                      : (conta?.perche.PRESIEDEVA ?? 0) >= 10
                        ? 'Per il Presidente e i vicepresidenti del Senato non calcoliamo una percentuale: guidano le sedute e spesso non votano anche quando ci sono. Neanche le statistiche ufficiali li comprendono.'
                        : 'Non calcolabili: i voti dal suo ingresso in Senato sono ancora troppo pochi.'}
              </T>
            )}
          </Card>

          {senato && conta ? (
            <>
              <Section title="Come ha votato sulle leggi" />
              <View style={{ gap: 6 }}>
                <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>GOVERNO DI RIFERIMENTO E PERIODO</T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {GOVERNI.map((g) => <Chip key={g.id} label={`${g.nome} · dal ${dataIt(g.dal, { month: 'short', year: 'numeric' })}`} on={governo === g.id} onPress={() => cambia(() => setGoverno(g.id))} />)}
                  {PERIODI.map(([k, label]) => <Chip key={k} label={label} on={periodo === k} onPress={() => cambia(() => setPeriodo(k))} />)}
                </View>
              </View>
              <Card style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row' }}>
                  {([['SÌ', 'Sì', C.yellow], ['NO', 'No', C.coral], ['ASTENUTO', 'Astenuto', C.greyLight], ['NON HA VOTATO', 'Non ha votato', C.grey]] as const).map(([k, label, col]) => (
                    <Pressable key={k} accessibilityRole="button" onPress={() => cambia(() => setFiltro(filtro === k ? null : k))} style={{ alignItems: 'center', flex: 1 }}>
                      <T size={24} weight="display" color={col}>{conta[k]}</T>
                      <T size={11} weight="semi" color={filtro === k ? C.yellow : C.grey} style={{ textAlign: 'center' }}>{label}</T>
                    </Pressable>
                  ))}
                </View>
                <StackBar parts={[{ value: conta['SÌ'], color: C.yellow }, { value: conta.NO, color: C.coral }, { value: conta.ASTENUTO, color: C.greyLight }, { value: conta['NON HA VOTATO'], color: C.line }]} />
                <T size={12} color={C.greyLight}>Su {conta.totale.toLocaleString('it-IT')} voti sulle leggi nel periodo scelto{PERCHE.some(([k]) => conta.perche[k]) ? `. Quando non ha votato: ${PERCHE.filter(([k]) => conta.perche[k]).map(([k, t]) => `${conta.perche[k]} volte ${t}`).join(', ')}` : ''}.</T>
                {coerenza ? (
                  <View style={{ backgroundColor: 'rgba(250,204,21,0.10)', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <T size={26} weight="display" color={C.yellow}>{Math.round(coerenza.perc)}%</T>
                    <T size={12} weight="semi" color={C.greyLight} style={{ flex: 1 }}>delle volte ha votato come la maggioranza del gruppo in cui siede oggi ({coerenza.uguali} su {coerenza.totale})</T>
                  </View>
                ) : null}
              </Card>
              <SearchBox value={cerca} onChange={(t) => cambia(() => setCerca(t))} placeholder="Cerca una legge" />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {FILTRI.map(([label, v]) => <Chip key={label} label={label} on={filtro === v} onPress={() => cambia(() => setFiltro(v))} />)}
              </View>
              {voti.slice(0, quanti).map((v) => (
                <Card key={v.id} padding={12} style={s.row} onPress={() => router.push(`/voto/${v.id}`)}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <T size={13} lines={3}>{v.titolo}</T>
                    <T size={11} weight="semi" color={C.grey}>{dataIt(v.data)} · {v.tipo && v.tipo !== 'finale' ? `${nomeVoto(v)}, ` : ''}{v.esito}</T>
                  </View>
                  <VotoPill voto={v.voto} />
                </Card>
              ))}
              {voti.length > quanti ? <Button label={`Mostra altri (${voti.length - quanti})`} variant="outline" onPress={() => setQuanti(quanti + 20)} /> : null}
              {voti.length === 0 && <T size={13} color={C.grey}>Nessun voto di questo tipo nel periodo scelto.</T>}
            </>
          ) : !senato ? (
            <Card style={{ gap: 6 }}>
              <View style={s.rowBetween}><T size={15} weight="xbold">Come ha votato</T><Badge label="IN ARRIVO" /></View>
              <T size={13} weight="semi" color={C.greyLight}>L'archivio dati della Camera è in manutenzione: i voti dei singoli deputati arriveranno quando riaprirà.</T>
            </Card>
          ) : null}
        </>
      )}

      {tab === 'att' && (
        att ? (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {att.firmate !== null ? <Numero n={att.firmate} label={att.firmate === 1 ? 'proposta di legge come primo firmatario' : 'proposte di legge come primo firmatario'} /> : null}
              {att.interventi !== null ? <Numero n={att.interventi} label={att.interventi === 1 ? 'intervento registrato' : 'interventi registrati'} /> : null}
            </View>
            {att.commissioni?.length ? (
              <>
                <Section title="Commissioni" />
                <Card padding={0} style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
                  {att.commissioni.map((c, i) => (
                    <View key={c.nome} style={[{ paddingVertical: 10, gap: 2 }, i < (att.commissioni?.length ?? 0) - 1 && s.divider]}>
                      <T size={13}>{maiuscola(c.nome)}</T>
                      {c.carica ? <T size={11} color={C.yellow}>{c.carica}</T> : null}
                    </View>
                  ))}
                </Card>
              </>
            ) : null}
            {att.ultime.length > 0 ? (
              <>
                <Section title="Ultime proposte di legge" />
                {att.ultime.map((p) => {
                  const inCorso = LEGGI.some((l) => l.id === p.id);
                  return (
                    <Card key={p.id} padding={14} style={{ gap: 4 }} onPress={() => (inCorso ? router.push(`/legge/${p.id}`) : Linking.openURL(`https://www.senato.it/leggi-e-documenti/disegni-di-legge/scheda-ddl?did=${p.scheda ?? ''}`))}>
                      <T size={11} weight="semi" color={C.grey}>{p.fase}{p.data ? ` · ${dataIt(p.data)}` : ''}</T>
                      <T size={13} lines={4}>{maiuscola(p.titolo)}</T>
                    </Card>
                  );
                })}
              </>
            ) : null}
            <Note>Fonte: dati.senato.it, legislatura in corso. Il numero di proposte o interventi non dice da solo quanto un senatore lavora: c'è chi si dedica alle commissioni o a incarichi di governo.</Note>
            <LinkEsterno label="Tutta l'attività sul sito del Senato" onPress={() => Linking.openURL(fonte)} />
          </>
        ) : (
          <>
            <Card style={{ gap: 6 }}>
              <View style={s.rowBetween}><T size={15} weight="xbold">Proposte e commissioni</T><Badge label="IN ARRIVO" /></View>
              <T size={13} weight="semi" color={C.greyLight}>{senato ? 'Arrivano con il prossimo aggiornamento dei dati ufficiali.' : "Arrivano quando l'archivio dati della Camera, ora in manutenzione, riaprirà."}</T>
            </Card>
            <LinkEsterno label={senato ? 'Attività sul sito del Senato' : 'Cerca sul sito della Camera'} onPress={() => Linking.openURL(fonte)} />
          </>
        )
      )}
    </Screen>
  );
}
