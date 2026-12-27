import { useCallback, useEffect, useState } from 'react';
import { Linking, View } from 'react-native';

import { Back, Barra, Card, Chip, FilaChip, LinkEsterno, Note, Screen, T, Title, s } from '@/components/ui';
import { URL_SONDAGGI } from '@/config';
import inclusi from '@/data/sondaggi.json';
import { SONDAGGI, sondaggiVietati } from '@/data/contenuti';
import { dataIt } from '@/data/parlamento';
import { C } from '@/theme';

const fmt = (v: number) => v.toFixed(1).replace('.', ',');

const NOMI: Record<string, string> = {
  FdI: "Fratelli d'Italia", PD: 'Partito Democratico', M5S: 'Movimento 5 Stelle', FI: 'Forza Italia', FN: 'Futuro Nazionale', AVS: 'Alleanza Verdi e Sinistra',
  Lega: 'Lega', A: 'Azione', IV: 'Italia Viva', '+E': '+Europa', NM: 'Noi Moderati', ScN: 'Sud chiama Nord',
};
type Sondaggio = { istituto: string; committente: string | null; dal: string; al: string; campione: number | null; partiti: Record<string, number>; campoLargo: number | null; centrodestra: number | null; fonte: string; link: string };
/** "https://www.ansa.it/..." -> "ansa.it" */
const sito = (link: string) => link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
type Vista = { titolo: string; sotto: string; partiti: { nome: string; valore: number; variazione: number | null }[]; coalizioni: { nome: string; valore: number }[]; nota: string; link: string; fonte: string };
const breve = (iso: string) => dataIt(iso, { day: 'numeric', month: 'short' });

const vistaMedia: Vista = {
  titolo: SONDAGGI.fonte, sotto: `${dataIt(SONDAGGI.data)}, ${SONDAGGI.periodo}`, partiti: SONDAGGI.partiti, coalizioni: SONDAGGI.coalizioni,
  nota: `Media di più istituti: ${SONDAGGI.istituti}. Il numero piccolo è la variazione rispetto alla Supermedia ${SONDAGGI.confronto}.`, link: SONDAGGI.link, fonte: 'AGI',
};
const vistaDi = (x: Sondaggio): Vista => ({
  titolo: x.committente ? `${x.istituto} per ${x.committente}` : x.istituto,
  sotto: `Interviste ${x.dal === x.al ? `del ${dataIt(x.al)}` : `dal ${breve(x.dal)} al ${dataIt(x.al)}`}${x.campione ? `, ${x.campione.toLocaleString('it-IT')} persone` : ''}`,
  partiti: Object.entries(x.partiti).map(([k, valore]) => ({ nome: NOMI[k] ?? k, valore, variazione: null })).sort((a, b) => b.valore - a.valore),
  coalizioni: [...(x.campoLargo ? [{ nome: 'Campo largo', valore: x.campoLargo }] : []), ...(x.centrodestra ? [{ nome: 'Centrodestra', valore: x.centrodestra }] : [])].sort((a, b) => b.valore - a.valore),
  nota: 'Sondaggio di un solo istituto: confrontalo con gli altri qui sopra prima di trarre conclusioni.', link: x.link, fonte: x.fonte === 'Wikipedia' ? `${sito(x.link)} (dati raccolti da Wikipedia)` : x.fonte,
});

export default function Sondaggi() {
  const [elenco, setElenco] = useState<Sondaggio[]>(inclusi.sondaggi as unknown as Sondaggio[]);
  const [scelto, setScelto] = useState<string | null>(null); // null = il più recente
  const carica = useCallback((ogni = 600000) =>
    fetch(`${URL_SONDAGGI}?t=${Math.floor(Date.now() / ogni)}`).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (Array.isArray(d?.sondaggi) && d.sondaggi.length && d.sondaggi[0].al >= inclusi.sondaggi[0].al) setElenco(d.sondaggi);
    }).catch(() => { /* senza rete restano quelli inclusi */ }), []);
  useEffect(() => { carica(); }, [carica]);
  if (sondaggiVietati()) {
    return (
      <Screen fondo="chiaro" gap={12}>
        <Back label="Scopri" />
        <Title>Sondaggi</Title>
        <Card style={{ gap: 8 }}>
          <T size={16} weight="xbold">Pausa fino alla chiusura dei seggi</T>
          <T size={13} weight="semi" color={C.greyLight}>Nei 15 giorni prima di un voto la legge vieta di pubblicare sondaggi. Questa pagina torna dopo le elezioni.</T>
        </Card>
      </Screen>
    );
  }
  const attivo = scelto ?? elenco[0].istituto;
  const v = attivo === 'media' ? vistaMedia : vistaDi(elenco.find((x) => x.istituto === attivo) ?? elenco[0]);
  const max = Math.max(...v.partiti.map((x) => x.valore));
  const altri = Math.max(0, 100 - v.partiti.reduce((a, x) => a + x.valore, 0));

  return (
    <Screen fondo="chiaro" gap={12} onRefresh={() => carica(10000)}>
      <Back label="Scopri" />
      <Title>Sondaggi</Title>
      <T size={13} weight="semi" color={C.greyLight} style={{ paddingHorizontal: 4 }}>Scegli l'istituto: il primo è sempre il più recente.</T>
      <FilaChip>
        {elenco.map((x) => <Chip key={x.istituto} label={x.istituto} extra={breve(x.al)} on={attivo === x.istituto} onPress={() => setScelto(x.istituto)} />)}
        <Chip label="Media" extra={breve(SONDAGGI.data)} on={attivo === 'media'} onPress={() => setScelto('media')} />
      </FilaChip>

      <Card style={{ gap: 13 }}>
        <View style={{ gap: 2 }}>
          <T size={17} weight="xbold">{v.titolo}</T>
          <T size={12} weight="semi" color={C.grey}>{v.sotto}</T>
        </View>
        {v.partiti.map((x) => (
          <View key={x.nome} style={{ gap: 6 }}>
            <View style={s.rowBetween}>
              <T size={14} weight="xbold" style={{ flex: 1 }} lines={1}>{x.nome}</T>
              {attivo === 'media' && x.variazione !== null ? <T size={12} weight="semi" color={C.grey}>{x.variazione === 0 ? 'stabile' : `${x.variazione > 0 ? '+' : '−'}${fmt(Math.abs(x.variazione))}`}</T> : null}
              <T size={17} weight="display">{fmt(x.valore)}%</T>
            </View>
            <Barra quota={(x.valore / max) * 93} height={14} />
          </View>
        ))}
        <View style={s.rowBetween}>
          <T size={13} weight="semi" color={C.grey}>Altri o non indicati</T>
          <T size={14} weight="xbold" color={C.grey}>{fmt(altri)}%</T>
        </View>
        <T size={12} weight="semi" color={C.grey}>{v.nota}</T>
      </Card>

      {v.coalizioni.length ? (
        <Card style={{ gap: 12 }}>
          <T size={19} weight="display" titolo>Le coalizioni</T>
          {v.coalizioni.map((x) => (
            <View key={x.nome} style={s.rowBetween}>
              <T size={15} weight="xbold">{x.nome}</T>
              <T size={20} weight="display">{fmt(x.valore)}%</T>
            </View>
          ))}
          <T size={12} weight="semi" color={C.grey}>Sono alleanze ipotizzate dagli istituti, non liste ufficiali.</T>
        </Card>
      ) : null}

      <Card style={{ gap: 8 }}>
        <T size={19} weight="display">Come si legge un sondaggio</T>
        <T size={14} weight="semi">È una stima, non un risultato. Ogni sondaggio ha un margine di errore di qualche punto: due partiti più vicini di così sono di fatto alla pari. Per questo conviene guardare più istituti, o la media, invece di un numero solo.</T>
      </Card>

      <Note>Nei 15 giorni prima di un voto la legge vieta di pubblicare sondaggi: in quel periodo questa pagina si nasconde.</Note>

      <LinkEsterno label={`Leggi la fonte: ${v.fonte}`} onPress={() => Linking.openURL(v.link)} />
      <Note>Si aggiornano da soli più volte al giorno, un sondaggio per istituto. I dati raccolti da Wikipedia sono opera di chi la scrive (licenza CC BY-SA) e passano un controllo automatico. I sondaggi ufficiali si possono consultare anche sul sito sondaggipoliticoelettorali.it della Presidenza del Consiglio.</Note>
    </Screen>
  );
}
