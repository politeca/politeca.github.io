import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Emiciclo } from '@/components/charts';
import { NotiziaCard } from '@/components/NotiziaCard';
import { Avatar, Back, Card, Chip, NessunDato, Note, Screen, Segmented, T, Title, s } from '@/components/ui';
import { EURODEPUTATI, GRUPPI_UE } from '@/data/parlamento';
import { useNotizie } from '@/data/notizie';
import { C } from '@/theme';

const COLORI_UE = ['#FB7185', '#F97316', '#2DD4BF', '#FACC15', '#38BDF8', '#A78BFA', '#60A5FA', '#E879F9', '#CBD5E1'];

const ISTITUZIONI = [
  { nome: 'Parlamento europeo', testo: 'Lo eleggono direttamente i cittadini dei 27 Paesi ogni cinque anni. Insieme al Consiglio approva le leggi europee e il bilancio dell\'Unione. L\'Italia elegge 76 eurodeputati.' },
  { nome: 'Commissione europea', testo: 'È il "governo" dell\'Unione: propone le leggi europee e controlla che i Paesi le rispettino. Ha un commissario per ogni Paese.' },
  { nome: "Consiglio dell'Unione europea", testo: 'Riunisce i ministri dei 27 Paesi, divisi per materia. Insieme al Parlamento approva le leggi europee.' },
  { nome: 'Consiglio europeo', testo: "Riunisce i capi di Stato o di governo: per l'Italia il Presidente del Consiglio. Decide le priorità politiche dell'Unione, ma non fa le leggi." },
];

const TONI = ['giallo', 'chiaro', 'corallo', 'blu'] as const;

export default function Europa() {
  const [vista, setVista] = useState<'pe' | 'news' | 'come'>('pe');
  const [filtro, setFiltro] = useState<string | null>(null);
  const news = useNotizie();

  const gruppi = useMemo(
    () => GRUPPI_UE.map((g, i) => ({ ...g, colore: COLORI_UE[i], seggi: EURODEPUTATI.filter((m) => m.gruppo === g.sigla).length })).filter((g) => g.seggi > 0),
    [],
  );
  const lista = EURODEPUTATI.filter((m) => !filtro || m.gruppo === filtro);
  const notizieUe = news.notizie.filter((n) => n.categoria === 'Europa').slice(0, 12);

  return (
    <Screen gap={12}>
      <Back label="Scopri" />
      <Title>Europa</Title>
      <Segmented options={[['pe', 'Eurodeputati'], ['news', 'Notizie UE'], ['come', 'Come funziona']]} value={vista} onChange={setVista} />

      {vista === 'pe' && (EURODEPUTATI.length === 0 ? <NessunDato /> : (
        <>
          <Card style={{ gap: 14 }}>
            <Emiciclo gruppi={gruppi} accesi={gruppi.map((g) => !filtro || g.sigla === filtro)}><T size={38} weight="display">{filtro ? lista.length : EURODEPUTATI.length}</T></Emiciclo>
            <T size={15} weight="xbold" style={{ textAlign: 'center' }}>{filtro ? gruppi.find((g) => g.sigla === filtro)?.nome : 'eurodeputati eletti in Italia'}</T>
            <T size={11} weight="semi" color={C.grey} style={{ textAlign: 'center' }}>Gruppi europei nell'ordine in cui siedono a Strasburgo</T>
          </Card>
          {gruppi.map((g) => (
            <Card key={g.sigla} padding={14} tono={filtro === g.sigla ? 'chiaro' : undefined} style={s.row} onPress={() => setFiltro(filtro === g.sigla ? null : g.sigla)}>
              <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: g.colore }} />
              <View style={{ flex: 1 }}>
                <T size={14} weight="xbold">{g.nome}</T>
                <T size={11} weight="semi" color={C.grey}>{g.sigla}</T>
              </View>
              <T size={18} weight="display">{g.seggi}</T>
            </Card>
          ))}
          <View style={[s.row, { gap: 8, flexWrap: 'wrap' }]}>
            <Chip label="Tutti" on={filtro === null} onPress={() => setFiltro(null)} />
            {gruppi.map((g) => <Chip key={g.sigla} label={g.sigla} on={filtro === g.sigla} onPress={() => setFiltro(g.sigla)} />)}
          </View>
          {lista.map((m) => {
            const g = gruppi.find((x) => x.sigla === m.gruppo);
            return (
              <Card key={m.id} padding={12} style={s.row}>
                <Avatar initials={(m.nome[0] + m.cognome[0]).toUpperCase()} ring={g?.colore ?? C.grey} nome={m.nome} />
                <View style={{ flex: 1 }}>
                  <T size={15} weight="xbold">{m.nome}</T>
                  <T size={11} weight="semi" color={C.grey}>{g?.nome ?? m.gruppo}</T>
                </View>
              </Card>
            );
          })}
          <Note>Fonte: open data del Parlamento europeo (data.europarl.europa.eu).</Note>
        </>
      ))}

      {vista === 'news' && (
        <>
          {notizieUe.map((n) => <NotiziaCard key={n.id} n={n} />)}
          {notizieUe.length === 0 && <Card><T size={13} color={C.greyLight}>{news.caricamento ? 'Carico le notizie…' : 'Nessuna notizia europea in questo momento.'}</T></Card>}
        </>
      )}

      {vista === 'come' && ISTITUZIONI.map((x, i) => (
        <Card key={x.nome} tono={TONI[i % 4]} style={{ gap: 8 }}>
          <T size={19} weight="display">{x.nome}</T>
          <T size={14} weight="semi">{x.testo}</T>
        </Card>
      ))}
    </Screen>
  );
}
