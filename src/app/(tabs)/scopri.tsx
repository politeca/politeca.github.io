import Feather from '@expo/vector-icons/Feather';
import { router, type Href } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Tappe } from '@/components/charts';
import { Button, Card, Pill, Screen, Section, T, Title, type IconName } from '@/components/ui';
import { QUIZ } from '@/data/contenuti';
import { LEGGI, percorsoLegge } from '@/data/parlamento';
import { C } from '@/theme';

const SEZIONI: { titolo: string; sub: string; icon: IconName; color: string; href: Href }[] = [
  { titolo: 'Il 2026 al Senato', sub: 'L\'anno in un minuto', icon: 'play-circle', color: C.yellow, href: '/anno' },
  { titolo: 'Leggi spiegate', sub: 'Cosa cambia per te', icon: 'zap', color: C.coral, href: '/spiegate' },
  { titolo: 'Governo', sub: 'Premier e ministri', icon: 'briefcase', color: C.yellow, href: '/governo' },
  { titolo: 'Leggi in corso', sub: 'A che punto sono', icon: 'file-text', color: C.teal, href: '/leggi' },
  { titolo: 'Europa', sub: 'Eurodeputati italiani', icon: 'globe', color: C.sky, href: '/europa' },
  { titolo: 'Elezioni', sub: 'Scadenze e come si vota', icon: 'check-square', color: C.teal, href: '/elezioni' },
  { titolo: 'Sondaggi', sub: 'I più recenti, con le fonti', icon: 'bar-chart-2', color: C.violet, href: '/sondaggi' },
  { titolo: 'Glossario', sub: 'Le parole della politica', icon: 'book-open', color: C.greyLight, href: '/glossario' },
  { titolo: 'Notizie', sub: 'Da 9 fonti diverse', icon: 'rss', color: C.yellow, href: '/notizie' },
  { titolo: 'Seguiti', sub: 'Politici e leggi che segui', icon: 'star', color: C.yellow, href: '/notifiche' },
  { titolo: 'Info e privacy', sub: 'Da dove vengono i dati', icon: 'info', color: C.greyLight, href: '/info' },
];

export default function Scopri() {
  const ultime = LEGGI.filter((l) => l.tappa >= 2).slice(0, 6);
  return (
    <Screen gap={14}>
      <Title>Scopri</Title>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SEZIONI.map((x) => (
          <Card key={x.titolo} padding={14} style={{ flexBasis: '47%', flexGrow: 1, minHeight: 96, gap: 6 }} onPress={() => router.push(x.href)}>
            <Feather name={x.icon} size={22} color={x.color} />
            <T size={14} weight="xbold">{x.titolo}</T>
            <T size={11} weight="semi" color={C.grey}>{x.sub}</T>
          </Card>
        ))}
      </View>

      {ultime.length > 0 && (
        <>
          <Section title="Leggi che si muovono" link="Tutte" onLink={() => router.push('/leggi')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 20 }} style={{ marginRight: -20 }}>
            {ultime.map((l) => (
              <Card key={l.id} padding={14} style={{ width: 240, gap: 10, justifyContent: 'space-between' }} onPress={() => router.push(`/legge/${l.id}`)}>
                <Pill label={l.fase} bg={C.coral} style={{ alignSelf: 'flex-start' }} />
                <T size={14} weight="xbold" lines={3}>{l.titolo}</T>
                <Tappe current={l.tappa} prima={percorsoLegge(l).prima} compatta />
              </Card>
            ))}
          </ScrollView>
        </>
      )}

      <Card style={{ backgroundColor: C.coral, flexDirection: 'row', alignItems: 'center', gap: 14 }} onPress={() => router.push('/quiz')}>
        <View style={{ flex: 1 }}>
          <T size={11} weight="xbold" color={C.navy} style={{ letterSpacing: 1.2 }}>QUIZ</T>
          <T size={16} weight="xbold" color={C.navy}>Quanto ne sai del Parlamento?</T>
          <T size={12} color={C.navy}>{QUIZ.quante} domande · 2 minuti</T>
        </View>
        <Button label="Gioca" variant="dark" onPress={() => router.push('/quiz')} />
      </Card>
    </Screen>
  );
}
