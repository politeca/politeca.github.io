import Feather from '@expo/vector-icons/Feather';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';

import { Back, Card, LinkEsterno, Note, Screen, Section, T, Title, s, type IconName } from '@/components/ui';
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
    <View style={{ flex: 1, backgroundColor: C.navy, borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
      <T size={24} weight="xbold">{n}</T>
      <T size={10} color={C.greyLight}>{label}</T>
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
    <Screen gap={12}>
      <Back label="Scopri" />
      <Title>Elezioni e referendum</Title>

      <Card style={{ backgroundColor: C.coral, gap: 10 }}>
        <T size={11} weight="xbold" color={C.navy} style={{ letterSpacing: 1 }}>FINE NATURALE DELLA LEGISLATURA</T>
        <T size={18} weight="xbold" color={C.navy}>{dataIt(ELEZIONI.fineLegislatura)}</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Cifra n={String(giorni)} label="giorni" />
          <Cifra n={String(ore).padStart(2, '0')} label="ore" />
          <Cifra n={String(minuti).padStart(2, '0')} label="minuti" />
        </View>
        <T size={12} color={C.navy}>Le elezioni politiche si terranno al più tardi entro il {dataIt(ELEZIONI.votoEntro)}.</T>
      </Card>

      <Section title="Prossimi appuntamenti" />
      {ELEZIONI.appuntamenti.map((a) => (
        <Card key={a.titolo} padding={14} style={{ gap: 4 }}>
          <View style={s.rowBetween}>
            <T size={15} weight="xbold" style={{ flexShrink: 1 }}>{a.titolo}</T>
            <T size={12} color={C.yellow}>{a.quando}</T>
          </View>
          <T size={12} weight="semi" color={C.greyLight}>{a.nota}</T>
        </Card>
      ))}

      <Card padding={0} style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>COME SI VOTA</T>
        {COME.map((c, i) => (
          <View key={c.titolo} style={[s.row, { paddingVertical: 10 }, i < COME.length - 1 && s.divider]}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(250,204,21,0.15)', alignItems: 'center', justifyContent: 'center' }}>
              <Feather name={c.icon} size={14} color={C.yellow} />
            </View>
            <View style={{ flex: 1 }}>
              <T size={13}>{c.titolo}</T>
              <T size={11} weight="semi" color={C.grey}>{c.sub}</T>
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
