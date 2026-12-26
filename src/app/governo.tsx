import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';

import { NotiziaCard } from '@/components/NotiziaCard';
import { Avatar, Back, Card, LinkEsterno, NessunDato, Note, Screen, Section, T, Title, s } from '@/components/ui';
import { GOVERNI, GOVERNO, dataIt, membroPerNome, type Ministro } from '@/data/parlamento';
import { useNotizie } from '@/data/notizie';
import { C } from '@/theme';

const iniz = (nome: string) => nome.split(' ').filter(Boolean).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
const breve = (d: string) => d.replace(/^Ministero (dell'|della |delle |del |degli |dei )?/i, '').replace(/^Ministro per (il |la |lo |le |gli |i |l')?/i, '')
  .replace(/(,| e) (?:dell'|della |delle |del |dei |degli |la |le |il |l')/g, '$1 ');

function RigaMinistro({ m, ultimo }: { m: Ministro; ultimo: boolean }) {
  const membro = membroPerNome(m.nome);
  return (
    <Pressable onPress={membro ? () => router.push(`/politico/${membro.id}`) : undefined} style={[s.row, { paddingVertical: 10 }, !ultimo && s.divider]}>
      <Avatar initials={iniz(m.nome)} ring={m.portafoglio ? C.sky : C.violet} size={36} nome={m.nome} />
      <View style={{ flex: 1 }}>
        <T size={13}>{breve(m.dicastero).replace(/^./, (c) => c.toUpperCase())}</T>
        <T size={11} weight="semi" color={C.grey}>{m.nome}{membro ? ` · ${membro.camera === 'camera' ? 'siede alla Camera' : 'siede al Senato'}` : ''}</T>
      </View>
      {membro ? <Feather name="chevron-right" size={18} color={C.grey} /> : null}
    </Pressable>
  );
}

export default function Governo() {
  const news = useNotizie();
  const dalGoverno = news.notizie.filter((n) => n.fonte === 'Governo.it').slice(0, 4);
  if (!GOVERNO) return <Screen><Back label="Scopri" /><Title>Governo</Title><NessunDato /></Screen>;

  const conPortafoglio = GOVERNO.ministri.filter((m) => m.portafoglio);
  const senza = GOVERNO.ministri.filter((m) => !m.portafoglio);
  // La data di inizio vale solo se il presidente è quello del governo che conosciamo.
  const gov = GOVERNI.find((g) => !g.al && GOVERNO!.presidente.includes(g.nome.replace('Governo ', '')));
  const giorni = gov ? Math.floor((Date.now() - new Date(gov.dal).getTime()) / 86400000) : 0;
  const premier = membroPerNome(GOVERNO.presidente);

  return (
    <Screen gap={12}>
      <Back label="Scopri" />
      <Title>Governo</Title>

      <Card style={[s.row, { backgroundColor: C.yellow, gap: 14 }]} onPress={premier ? () => router.push(`/politico/${premier.id}`) : undefined}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
          <T size={18} weight="xbold" color={C.yellow}>{iniz(GOVERNO.presidente)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T size={11} weight="xbold" color={C.navy} style={{ letterSpacing: 1 }}>PRESIDENTE DEL CONSIGLIO</T>
          <T size={18} weight="xbold" color={C.navy}>{GOVERNO.presidente}</T>
          {gov ? <T size={12} color={C.navy}>In carica dal {dataIt(gov.dal)} · {giorni.toLocaleString('it-IT')} giorni</T> : null}
        </View>
      </Card>

      {GOVERNO.vicepresidenti.length > 0 && (
        <Card padding={14} style={{ gap: 4 }}>
          <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>VICEPRESIDENTI DEL CONSIGLIO</T>
          <T size={14}>{GOVERNO.vicepresidenti.join(' · ')}</T>
        </Card>
      )}

      <Card padding={0} style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>MINISTRI CON PORTAFOGLIO · {conPortafoglio.length}</T>
        {conPortafoglio.map((m, i) => <RigaMinistro key={m.dicastero} m={m} ultimo={i === conPortafoglio.length - 1} />)}
      </Card>
      <Card padding={0} style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <T size={11} weight="xbold" color={C.grey} style={{ letterSpacing: 1 }}>MINISTRI SENZA PORTAFOGLIO · {senza.length}</T>
        {senza.map((m, i) => <RigaMinistro key={m.dicastero} m={m} ultimo={i === senza.length - 1} />)}
      </Card>
      <Note>Senza portafoglio: guidano un dipartimento della Presidenza del Consiglio invece di un ministero con bilancio proprio. Tocca un ministro che è anche parlamentare per aprire la sua scheda.</Note>

      {dalGoverno.length > 0 && (
        <>
          <Section title="Ultime da Palazzo Chigi" />
          {dalGoverno.map((n) => <NotiziaCard key={n.id} n={n} />)}
        </>
      )}

      <LinkEsterno label="Tutti i ministri e i sottosegretari su governo.it" onPress={() => Linking.openURL('https://www.governo.it/it/ministri-e-sottosegretari')} />
    </Screen>
  );
}
