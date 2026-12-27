import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';

import { Back, Card, Icona, LinkEsterno, Note, Pill, Screen, Section, T, Title, s, type IconName } from '@/components/ui';
import { ELEZIONI } from '@/data/contenuti';
import { dataIt } from '@/data/parlamento';
import { C } from '@/theme';

const COME: { icon: IconName; titolo: string; sub: string }[] = [
  { icon: 'credit-card', titolo: 'Tessera elettorale', sub: "Se l'hai persa o è piena, la richiedi all'ufficio elettorale del tuo Comune" },
  { icon: 'user', titolo: "Documento d'identità", sub: 'Carta d\'identità, patente o passaporto' },
  { icon: 'map-pin', titolo: 'Dove voto', sub: 'Il numero e l\'indirizzo del seggio sono scritti sulla tessera elettorale' },
  { icon: 'clock', titolo: 'Quando', sub: 'Giorni e orari vengono fissati per ogni elezione con un decreto' },
];

function Cifra({ n, label }: { n: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T size={34} weight="display" color={C.yellow}>{n}</T>
      <T size={13} weight="semi">{label}</T>
    </View>
  );
}

export default function Elezioni() {
  const [ora, setOra] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setOra(Date.now()), 60000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(ELEZIONI.fineLegislatura + 'T00:00:00').getTime() - ora);
  const giorni = Math.floor(ms / 86400000);
  const ore = Math.floor((ms % 86400000) / 3600000);
  const minuti = Math.floor((ms % 3600000) / 60000);

  return (
    <Screen fondo="corallo" gap={12}>
      <Back label="Scopri" />
      <Title>Elezioni e referendum</Title>

      <Card tono="scuro" style={{ gap: 14 }}>
        <View style={{ gap: 2 }}>
        <T size={14} weight="semi">Il Parlamento scade tra</T>
        <T size={17} weight="xbold">{dataIt(ELEZIONI.fineLegislatura)}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Cifra n={String(giorni)} label="giorni" />
          <Cifra n={String(ore).padStart(2, '0')} label="ore" />
          <Cifra n={String(minuti).padStart(2, '0')} label="minuti" />
        </View>
        <T size={13} weight="semi">Le elezioni politiche si terranno al più tardi entro il {dataIt(ELEZIONI.votoEntro)}.</T>
      </Card>

      <Section title="Prossimi appuntamenti" />
      {ELEZIONI.appuntamenti.map((a) => (
        <Card key={a.titolo} style={{ gap: 6 }}>
          <View style={s.rowBetween}>
            <T size={17} weight="xbold" style={{ flexShrink: 1 }}>{a.titolo}</T>
            <Pill label={a.quando} bg={C.bg} />
          </View>
          <T size={14} weight="semi" color={C.greyLight}>{a.nota}</T>
        </Card>
      ))}

      <Card tono="giallo" style={{ paddingBottom: 10 }}>
        <T size={19} weight="display" titolo>Come si vota</T>
        {COME.map((c, i) => (
          <View key={c.titolo} style={[s.row, { paddingVertical: 10 }, i < COME.length - 1 && s.divider]}>
            <Icona name={c.icon} size={24} />
            <View style={{ flex: 1 }}>
              <T size={15} weight="xbold">{c.titolo}</T>
              <T size={13} weight="semi">{c.sub}</T>
            </View>
          </View>
        ))}
      </Card>

      <Section title="Risultati ufficiali" />
      <LinkEsterno label="Eligendo, il portale delle elezioni" sub="Ministero dell'Interno: risultati, affluenza e archivio storico" onPress={() => Linking.openURL('https://elezioni.interno.gov.it/')} />
      <Note>Scadenze dalla Costituzione (artt. 60 e 61). Aggiornato al {dataIt(ELEZIONI.aggiornato)}: quando verrà fissata la data del voto la aggiungiamo qui.</Note>
    </Screen>
  );
}
