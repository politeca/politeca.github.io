import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card, Icona, PersonRow, Pill, Screen, SearchBox, Section, T, Title, s, type IconName } from '@/components/ui';
import { ANNO } from '@/data/anno';
import { GLOSSARIO } from '@/data/contenuti';
import { LEGGI, MEMBRI, coloreDi, iniziali, normalizza } from '@/data/parlamento';
import { fraseChiara, inBreveDi, titoloSemplice } from '@/data/spiegazioni';
import { C } from '@/theme';

type Voce = { nome: string; sub: string; icona: IconName; href: Href; anche?: string };
const BLOCCHI: { titolo: string; voci: Voce[] }[] = [
  { titolo: 'Politici e istituzioni', voci: [
    { nome: 'Cerca un politico', sub: 'Presenze, voti e proposte', icona: 'user', href: '/politici', anche: 'deputati senatori' },
    { nome: 'I tuoi parlamentari', sub: 'Chi è stato eletto nella tua regione', icona: 'map-pin', href: '/tuo-parlamentare', anche: 'regione eletti' },
    { nome: 'Confronto', sub: 'Due politici, uno accanto all\'altro', icona: 'sliders', href: '/confronto' },
    { nome: 'Governo', sub: 'Presidente del Consiglio e ministri', icona: 'briefcase', href: '/governo', anche: 'premier' },
    { nome: 'Europa', sub: 'Eurodeputati italiani e come funziona l\'Unione', icona: 'globe', href: '/europa', anche: 'commissione parlamento europeo' },
  ] },
  { titolo: 'Per capire meglio', voci: [
    { nome: 'Leggi spiegate', sub: 'Le più importanti: cosa cambia per te', icona: 'file-text', href: '/spiegate' },
    { nome: 'Glossario', sub: 'Le parole della politica in due righe', icona: 'book-open', href: '/glossario', anche: 'parole significato' },
    { nome: 'Elezioni', sub: 'Scadenze e come si vota', icona: 'check-square', href: '/elezioni', anche: 'referendum tessera' },
    { nome: 'Sondaggi', sub: 'Gli ultimi, istituto per istituto', icona: 'bar-chart-2', href: '/sondaggi' },
  ] },
  { titolo: 'Mettiti alla prova', voci: [
    { nome: 'Vota tu', sub: 'Voti una legge vera, poi scopri com\'è andata', icona: 'thumbs-up', href: '/vota' },
    { nome: 'Test dei partiti', sub: 'Chi la pensa più come te', icona: 'compass', href: '/test', anche: 'quale partito' },
    { nome: 'Quiz', sub: 'Quanto ne sai del Parlamento?', icona: 'help-circle', href: '/quiz' },
    { nome: 'Costruisci la tua maggioranza', sub: 'Un gioco con i seggi veri', icona: 'pie-chart', href: '/maggioranza' },
    { nome: `Il ${ANNO} al Senato`, sub: 'L\'anno in un minuto, da condividere', icona: 'play-circle', href: '/anno', anche: 'riepilogo cartolina' },
  ] },
  { titolo: 'Politeca', voci: [
    { nome: 'Chi e cosa segui', sub: 'I politici e le leggi che hai scelto', icona: 'bell', href: '/notifiche', anche: 'seguiti novità' },
    { nome: 'Fonti e privacy', sub: 'Da dove vengono i dati e come funziona', icona: 'info', href: '/info' },
  ] },
];

/** Un riquadro con le voci una sotto l'altra, ognuna con la sua spiegazione. */
function Voci({ voci }: { voci: Voce[] }) {
  return (
    <Card style={{ paddingVertical: 6 }}>
      {voci.map((v, i) => (
        <Pressable key={v.nome} onPress={() => router.push(v.href)} accessibilityRole="link" style={({ pressed }) => [s.row, { gap: 14, paddingVertical: 13, opacity: pressed ? 0.6 : 1 }, i < voci.length - 1 && s.divider]}>
          <Icona name={v.icona} size={22} />
          <View style={{ flex: 1 }}>
            <T size={15} weight="xbold">{v.nome}</T>
            <T size={12} weight="semi" color={C.grey}>{v.sub}</T>
          </View>
          <Icona name="chevron-right" size={20} color={C.grey} />
        </Pressable>
      ))}
    </Card>
  );
}

export default function Altro() {
  const [cerca, setCerca] = useState('');
  const q = normalizza(cerca.trim());
  const trovati = useMemo(() => {
    if (q.length < 2) return null;
    const c = (t: string) => normalizza(t).includes(q);
    return {
      pagine: BLOCCHI.flatMap((b) => b.voci).filter((v) => c(`${v.nome} ${v.sub} ${v.anche ?? ''}`)),
      politici: MEMBRI.filter((m) => c(m.nome)).slice(0, 8),
      leggi: LEGGI.filter((l) => c(`${titoloSemplice(l.id, l.titolo)} ${inBreveDi(l.id) ?? ''}`)).slice(0, 8),
      parole: GLOSSARIO.filter((g) => c(g.parola)).slice(0, 6),
    };
  }, [q]);
  const vuoto = trovati && !trovati.pagine.length && !trovati.politici.length && !trovati.leggi.length && !trovati.parole.length;

  return (
    <Screen fondo="chiaro" gap={12}>
      <Title>Altro</Title>
      <SearchBox value={cerca} onChange={setCerca} placeholder="Una pagina, un nome, una legge" />
      {trovati ? (
        <>
          {trovati.pagine.length ? <><Section title="Pagine" /><Voci voci={trovati.pagine} /></> : null}
          {trovati.politici.length ? <><Section title="Politici" />{trovati.politici.map((m) => <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={`${m.camera === 'camera' ? 'Camera' : 'Senato'}, ${m.gruppo}`} href={`/politico/${m.id}`} />)}</> : null}
          {trovati.leggi.length ? <><Section title="Leggi" />{trovati.leggi.map((l) => (
            <Card key={l.id} padding={16} style={s.row} onPress={() => router.push(`/legge/${l.id}`)}>
              <T size={14} weight="xbold" lines={3} style={{ flex: 1 }}>{fraseChiara(l.id, l.titolo)}</T><Icona name="chevron-right" />
            </Card>
          ))}</> : null}
          {trovati.parole.length ? <><Section title="Parole" /><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{trovati.parole.map((g) => <Pressable key={g.parola} accessibilityRole="link" hitSlop={4} onPress={() => router.push(`/glossario?parola=${encodeURIComponent(g.parola)}`)}><Pill label={g.parola} outline style={{ paddingVertical: 11, paddingHorizontal: 16 }} /></Pressable>)}</View></> : null}
          {vuoto ? <T size={14} weight="semi" color={C.grey} style={{ paddingHorizontal: 4 }}>Non ho trovato niente con &quot;{cerca.trim()}&quot;.</T> : null}
        </>
      ) : BLOCCHI.map((b) => (
        <View key={b.titolo} style={{ gap: 10, paddingTop: 6 }}>
          <Section title={b.titolo} />
          <Voci voci={b.voci} />
        </View>
      ))}
    </Screen>
  );
}
