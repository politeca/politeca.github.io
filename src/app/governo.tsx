import { router } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';

import { NotiziaCard } from '@/components/NotiziaCard';
import { Avatar, Back, Card, Icona, LinkEsterno, NessunDato, Note, Screen, Section, T, Title, s } from '@/components/ui';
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
      <Avatar initials={iniz(m.nome)} ring={m.portafoglio ? C.yellow : C.coral} size={42} nome={m.nome} />
      <View style={{ flex: 1 }}>
        <T size={14} weight="xbold">{breve(m.dicastero).replace(/^./, (c) => c.toUpperCase())}</T>
        <T size={11} weight="semi" color={C.grey}>{m.nome}{membro ? `, ${membro.camera === 'camera' ? 'siede alla Camera' : 'siede al Senato'}` : ''}</T>
      </View>
      {membro ? <Icona name="chevron-right" size={18} color={C.grey} /> : null}
    </Pressable>
  );
}

export default function Governo() {
  const news = useNotizie();
  const dalGoverno = news.notizie.filter((n) => n.fonte === 'Governo.it').slice(0, 4);
  if (!GOVERNO) return <Screen fondo="chiaro"><Back label="Scopri" /><Title>Governo</Title><NessunDato /></Screen>;

  const conPortafoglio = GOVERNO.ministri.filter((m) => m.portafoglio);
  const senza = GOVERNO.ministri.filter((m) => !m.portafoglio);
  // La data di inizio vale solo se il presidente è quello del governo che conosciamo.
  const gov = GOVERNI.find((g) => !g.al && GOVERNO!.presidente.includes(g.nome.replace('Governo ', '')));
  const giorni = gov ? Math.floor((Date.now() - new Date(gov.dal).getTime()) / 86400000) : 0;
  const premier = membroPerNome(GOVERNO.presidente);

  return (
    <Screen fondo="chiaro" gap={12}>
      <Back label="Scopri" />
      <Title>Governo</Title>

      <Card tono="giallo" style={[s.row, { gap: 16 }]} onPress={premier ? () => router.push(`/politico/${premier.id}`) : undefined}>
        <Avatar initials={iniz(GOVERNO.presidente)} size={72} ring={C.white} nome={GOVERNO.presidente} />
        <View style={{ flex: 1 }}>
          <T size={13} weight="semi">Presidente del Consiglio</T>
          <T size={22} weight="display">{GOVERNO.presidente}</T>
          {gov ? <T size={13} weight="semi">In carica dal {dataIt(gov.dal)}, {giorni.toLocaleString('it-IT')} giorni</T> : null}
        </View>
      </Card>

      {GOVERNO.vicepresidenti.length > 0 && (
        <Card style={{ gap: 4 }}>
          <T size={13} weight="semi">Vicepresidenti del Consiglio</T>
          <T size={18} weight="xbold">{GOVERNO.vicepresidenti.join(' e ')}</T>
        </Card>
      )}

      <Card style={{ paddingBottom: 10 }}>
        <T size={19} weight="display" titolo style={{ paddingBottom: 6 }}>{conPortafoglio.length} ministri con portafoglio</T>
        {conPortafoglio.map((m, i) => <RigaMinistro key={m.dicastero} m={m} ultimo={i === conPortafoglio.length - 1} />)}
      </Card>
      <Card style={{ paddingBottom: 10 }}>
        <T size={19} weight="display" titolo style={{ paddingBottom: 6 }}>{senza.length} ministri senza portafoglio</T>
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
