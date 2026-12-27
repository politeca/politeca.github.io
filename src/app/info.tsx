import { Linking, Pressable, View } from 'react-native';

import { Back, Card, LinkEsterno, Screen, Section, T, Title, s } from '@/components/ui';
import { GOATCOUNTER } from '@/config';
import { AGGIORNATO, PRESENZE_CAMERA_AL, dataIt } from '@/data/parlamento';
import { FONTI } from '@/data/notizie';
import { C } from '@/theme';

const DATI: [string, string, string][] = [
  ['Senatori, voti e leggi', 'Archivio dati del Senato (dati.senato.it)', 'https://dati.senato.it'],
  ['Deputati e presenze', 'Sito della Camera (camera.it)', 'https://www.camera.it/deputati/statistiche_voto'],
  ['Governo', 'governo.it', 'https://www.governo.it/it/ministri-e-sottosegretari'],
  ['Eurodeputati', 'Open data del Parlamento europeo', 'https://data.europarl.europa.eu'],
  ['Sondaggi', 'Istituti, stampa e Wikipedia', 'https://en.wikipedia.org/wiki/Opinion_polling_for_the_2027_Italian_general_election'],
];

function Punto({ titolo, testo }: { titolo: string; testo: string }) {
  return (
    <View style={{ gap: 3 }}>
      <T size={16} weight="xbold">{titolo}</T>
      <T size={14} weight="semi" color={C.greyLight}>{testo}</T>
    </View>
  );
}

export default function Info() {
  return (
    <Screen fondo="chiaro" gap={14}>
      <Back />
      <Title>Come funziona Politeca</Title>
      <T size={15} weight="semi" style={{ paddingHorizontal: 4 }}>Politeca spiega la politica italiana in modo semplice. È un progetto indipendente: non è legato a partiti, istituzioni o testate, e non dice a nessuno cosa pensare.</T>

      <Section title="Da dove vengono i dati" />
      <Card tono="giallo" style={{ paddingVertical: 8 }}>
        {DATI.map(([cosa, fonte, url], i) => (
          <Pressable key={cosa} accessibilityRole="link" onPress={() => Linking.openURL(url)} style={[{ paddingVertical: 10, gap: 2 }, i < DATI.length - 1 && s.divider]}>
            <T size={15} weight="xbold">{cosa}</T>
            <T size={12} weight="semi" color={C.yellow}>{fonte} ↗</T>
          </Pressable>
        ))}
      </Card>
      {AGGIORNATO ? <T size={12} weight="semi" color={C.grey} style={{ paddingHorizontal: 4 }}>Ultimo aggiornamento: {dataIt(AGGIORNATO, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}.{PRESENZE_CAMERA_AL ? ` Presenze della Camera al ${dataIt(PRESENZE_CAMERA_AL)}.` : ''}</T> : null}
      <T size={12} weight="semi" color={C.grey} style={{ paddingHorizontal: 4 }}>Le notizie arrivano dai feed pubblici di {FONTI.map((f) => f.nome).join(', ')}: mostriamo il titolo, l'articolo si legge sul sito della fonte.</T>

      <Section title="Come leggere i numeri" />
      <Card style={{ gap: 14 }}>
        <Punto titolo="Presenze" testo="Per i deputati usiamo le statistiche ufficiali della Camera. Per i senatori le calcoliamo sui voti finali e di fiducia, dal giorno in cui sono entrati in Senato. Per il Presidente e i vicepresidenti del Senato non le mostriamo: guidano le sedute e spesso non votano." />
        <Punto titolo="Missione" testo="È un'assenza giustificata, per esempio per un incarico di governo o un impegno istituzionale. Al Senato comprende anche i congedi." />
        <Punto titolo="Voto di fiducia" testo="Quando il Governo chiede la fiducia su una legge, chi vota sì approva insieme il testo e il Governo. Per questo lo contiamo tra i voti sulle leggi." />
        <Punto titolo="Test" testo="Confronta le tue risposte con posizioni documentate dei partiti: voti, proposte e dichiarazioni, ognuna con la sua fonte. Misura la vicinanza su quei temi, non dice chi votare." />
        <Punto titolo="Vota tu" testo="Sono i voti finali veri del Senato, sulle leggi per cui abbiamo una spiegazione. I voti di fiducia non ci sono, perché lì si vota anche il Governo. Prima trovi le leggi su cui l'Aula si è divisa di più." />
        <Punto titolo="Leggi spiegate" testo="Preparate con l'aiuto dell'intelligenza artificiale e controllate sulle fonti indicate in fondo a ogni spiegazione. Per chi è a favore e chi è contrario usiamo lo stesso spazio. Le leggi in corso hanno una spiegazione breve, scritta sul testo ufficiale quando è disponibile; quando ci basiamo solo sul titolo, lo diciamo." />
      </Card>

      <Section title="Privacy" />
      <Card tono="scuro" style={{ gap: 14 }}>
        <Punto titolo="Niente account" testo="Non chiediamo nome, email o altri dati, e non mostriamo pubblicità." />
        <Punto titolo="Le tue scelte restano da te" testo="Le risposte del test, le scelte di Vota tu e l'elenco di chi segui sono salvati solo su questo dispositivo. Noi non li vediamo. Puoi cancellarli dalle pagine in cui li trovi." />
        <Punto titolo="Statistiche" testo={GOATCOUNTER ? 'Contiamo quante volte viene aperta ogni pagina con GoatCounter, senza cookie e senza riconoscere le persone.' : 'Non usiamo cookie né strumenti che seguono le persone.'} />
        <Punto titolo="Il sito" testo="È ospitato da GitHub, che come ogni servizio di questo tipo registra per sicurezza gli indirizzi IP dei visitatori." />
      </Card>

      <Section title="Hai trovato un errore?" />
      <LinkEsterno label="Scrivici su TikTok, @politeca_" sub="Correggiamo appena possibile" onPress={() => Linking.openURL('https://www.tiktok.com/@politeca_')} />
    </Screen>
  );
}
