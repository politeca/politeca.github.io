import { router, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card, Icona, PersonRow, Pill, Screen, SearchBox, Section, Su, T, Title, s, useFondo } from '@/components/ui';
import { ANNO } from '@/data/anno';
import { GLOSSARIO } from '@/data/contenuti';
import { LEGGI, MEMBRI, coloreDi, iniziali, normalizza } from '@/data/parlamento';
import { fraseChiara, inBreveDi, titoloSemplice } from '@/data/spiegazioni';
import { C, SFONDO, type Fondo } from '@/theme';

type Voce = [nome: string, href: Href, anche?: string];
const BLOCCHI: { titolo: string; fondo: Fondo; voci: Voce[] }[] = [
  { titolo: 'Cosa succede', fondo: 'notte', voci: [['Notizie', '/notizie'], ['Sondaggi', '/sondaggi'], ['Elezioni', '/elezioni', 'referendum voto tessera'], [`Il ${ANNO} al Senato`, '/anno', 'riepilogo cartolina'], ['Leggi in corso', '/leggi']] },
  { titolo: 'Chi decide', fondo: 'corallo', voci: [['Politici', '/politici', 'deputati senatori'], ['Parlamento', '/parlamento', 'camera senato aula gruppi votazioni maggioranza'], ['Governo', '/governo', 'ministri premier presidente del consiglio'], ['Europa', '/europa', 'eurodeputati unione commissione'], ['Confronto', '/confronto', 'confronta due politici'], ['I tuoi parlamentari', '/tuo-parlamentare', 'regione eletti']] },
  { titolo: 'Impara e gioca', fondo: 'giallo', voci: [['Vota tu', '/vota'], ['Test dei partiti', '/test', 'quale partito la pensa come te'], ['Quiz', '/quiz'], ['Glossario', '/glossario', 'parole'], ['Leggi spiegate', '/spiegate', 'cosa cambia per te']] },
  { titolo: 'Per te', fondo: 'grigio', voci: [['Chi e cosa segui', '/notifiche', 'seguiti campanella novità'], ['Info e privacy', '/info', 'fonti dati come funziona']] },
];

function Voci({ voci }: { voci: Voce[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {voci.map(([nome, href]) => <VoceChip key={nome} nome={nome} href={href} />)}
    </View>
  );
}
const TASTO: Record<Fondo, Fondo> = { notte: 'blu', blu: 'notte', corallo: 'notte', giallo: 'notte', chiaro: 'notte', grigio: 'chiaro' };
function VoceChip({ nome, href }: { nome: string; href: Href }) {
  const fondo = TASTO[useFondo()];
  return (
    <Su value={fondo}>
      <Pressable onPress={() => router.push(href)} accessibilityRole="link" style={({ pressed }) => ({ minHeight: 46, borderRadius: 23, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: SFONDO[fondo], opacity: pressed ? 0.8 : 1 })}>
        <T size={14} weight="xbold">{nome}</T>
      </Pressable>
    </Su>
  );
}

export default function Altro() {
  const [cerca, setCerca] = useState('');
  const q = normalizza(cerca.trim());
  const trovati = useMemo(() => {
    if (q.length < 2) return null;
    const c = (t: string) => normalizza(t).includes(q);
    return {
      pagine: BLOCCHI.flatMap((b) => b.voci).filter(([n, , anche]) => c(`${n} ${anche ?? ''}`)),
      politici: MEMBRI.filter((m) => c(m.nome)).slice(0, 8),
      leggi: LEGGI.filter((l) => c(`${titoloSemplice(l.id, l.titolo)} ${inBreveDi(l.id) ?? ''}`)).slice(0, 8),
      parole: GLOSSARIO.filter((g) => c(g.parola)).slice(0, 6),
    };
  }, [q]);
  const vuoto = trovati && !trovati.pagine.length && !trovati.politici.length && !trovati.leggi.length && !trovati.parole.length;

  return (
    <Screen fondo="chiaro" gap={12}>
      <Title>Tutto Politeca</Title>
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
        <Card key={b.titolo} tono={b.fondo} padding={20} style={{ gap: 14 }}>
          <T size={18} weight="display" titolo>{b.titolo}</T>
          <Voci voci={b.voci} />
        </Card>
      ))}
    </Screen>
  );
}
