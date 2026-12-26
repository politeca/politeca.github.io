import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, NessunDato, PersonRow, Presenze, Screen, SearchBox, Section, T, Title, s } from '@/components/ui';
import { HA_DATI, MEMBRI, coloreDi, iniziali, normalizza, type Ramo } from '@/data/parlamento';
import { useSeguiti } from '@/data/seguiti';
import { C } from '@/theme';

const PASSO = 40;

export default function Politici() {
  const [ramo, setRamo] = useState<Ramo | null>(null);
  const [cerca, setCerca] = useState('');
  const [quanti, setQuanti] = useState(PASSO);
  const seg = useSeguiti();

  const lista = useMemo(() => {
    const q = normalizza(cerca.trim());
    return MEMBRI.filter((m) => (!ramo || m.camera === ramo) && (!q || normalizza(`${m.nome} ${m.gruppo} ${m.regione ?? ''}`).includes(q)));
  }, [ramo, cerca]);

  return (
    <Screen gap={14}>
      <Title>Politici</Title>
      <SearchBox value={cerca} onChange={(t) => { setCerca(t); setQuanti(PASSO); }} placeholder="Cerca per nome, gruppo o regione" />

      {!cerca && (
        <>
          <Card style={[s.row, { backgroundColor: C.yellow, gap: 14 }]} onPress={() => router.push('/tuo-parlamentare')}>
            <Feather name="map-pin" size={30} color={C.navy} />
            <View style={{ flex: 1 }}>
              <T size={17} weight="xbold" color={C.navy}>I tuoi parlamentari</T>
              <T size={12} color={C.navy}>Scegli la tua regione e scopri chi è stato eletto lì</T>
            </View>
            <Feather name="chevron-right" size={22} color={C.navy} />
          </Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Card style={{ flex: 1, gap: 6 }} padding={14} onPress={() => router.push('/confronto')}>
              <Feather name="sliders" size={22} color={C.coral} />
              <T size={14} weight="xbold">Confronta</T>
              <T size={11} weight="semi" color={C.grey}>Due politici a confronto</T>
            </Card>
            <Card style={{ flex: 1, gap: 6 }} padding={14} onPress={() => router.push('/notifiche')}>
              <Feather name="star" size={22} color={C.sky} />
              <T size={14} weight="xbold">Seguiti</T>
              <T size={11} weight="semi" color={C.grey}>{seg.politici.length} politici · {seg.leggi.length} leggi</T>
            </Card>
          </View>
        </>
      )}

      {!HA_DATI ? <NessunDato /> : (
        <>
          <Section title={cerca ? 'Risultati' : 'Tutti i parlamentari'} />
          <View style={[s.row, { gap: 6 }]}>
            <Chip label="Tutti" on={ramo === null} onPress={() => setRamo(null)} />
            <Chip label="Camera" on={ramo === 'camera'} onPress={() => { setRamo('camera'); setQuanti(PASSO); }} />
            <Chip label="Senato" on={ramo === 'senato'} onPress={() => { setRamo('senato'); setQuanti(PASSO); }} />
          </View>
          <T size={11} color={C.grey}>{lista.length} parlamentari · in ordine alfabetico</T>
          {lista.slice(0, quanti).map((m) => (
            <PersonRow
              key={m.id}
              initials={iniziali(m)}
              ring={coloreDi(m)}
              name={m.nome}
              meta={`${m.camera === 'camera' ? 'Camera' : 'Senato'} · ${m.gruppo}`}
              right={<Presenze p={m.presenze} />}
              href={`/politico/${m.id}`}
            />
          ))}
          {lista.length > quanti ? <Button label={`Mostra altri (${lista.length - quanti})`} variant="outline" onPress={() => setQuanti(quanti + PASSO)} /> : null}
          {lista.length === 0 && <T size={13} color={C.grey}>Nessun parlamentare trovato.</T>}
        </>
      )}
    </Screen>
  );
}
