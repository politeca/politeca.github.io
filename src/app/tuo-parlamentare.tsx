import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Back, Card, Chip, NessunDato, Note, PersonRow, Presenze, Screen, Section, T, Title, s } from '@/components/ui';
import { HA_DATI, coloreDi, iniziali, membriDi } from '@/data/parlamento';
import { C } from '@/theme';

export default function TuoParlamentare() {
  const senatori = membriDi('senato');
  const regioni = useMemo(() => [...new Set(senatori.map((m) => m.regione).filter(Boolean) as string[])].sort((a, b) => Number(a === a.toUpperCase()) - Number(b === b.toUpperCase()) || a.localeCompare(b, 'it')), [senatori]);
  const etichetta = (r: string) => (r === r.toUpperCase() ? 'Estero, ' + r.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()).replace(' E ', ' e ') : r.replace("D'Aosta", "d'Aosta"));
  const [regione, setRegione] = useState<string | null>(null);
  const eletti = regione ? senatori.filter((m) => m.regione === regione) : [];
  const uninominali = eletti.filter((m) => /- U\d/.test(m.collegio ?? ''));
  const proporzionali = eletti.filter((m) => !/- U\d/.test(m.collegio ?? ''));

  return (
    <Screen fondo="corallo" gap={12}>
      <Back label="Politici" />
      <Title>I tuoi parlamentari</Title>
      <T size={15} weight="semi" style={{ paddingHorizontal: 4 }}>Scegli la tua regione e scopri chi è stato eletto lì al Senato.</T>
      {!HA_DATI ? <NessunDato /> : (
        <>
          <View style={[s.row, { gap: 8, flexWrap: 'wrap' }]}>
            {regioni.map((r) => <Chip key={r} label={etichetta(r)} on={regione === r} onPress={() => setRegione(r)} />)}
          </View>

          {regione && (
            <>
              {uninominali.length > 0 && <Section title="Collegi uninominali" />}
              {uninominali.map((m) => (
                <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={`${(m.collegio ?? '').replace(/^.*- /, 'Collegio ')}, ${m.gruppo}`} right={<Presenze p={m.presenze} />} href={`/politico/${m.id}`} />
              ))}
              {proporzionali.length > 0 && <Section title="Eletti con il proporzionale" />}
              {proporzionali.map((m) => (
                <PersonRow key={m.id} initials={iniziali(m)} ring={coloreDi(m)} name={m.nome} meta={m.gruppo} right={<Presenze p={m.presenze} />} href={`/politico/${m.id}`} />
              ))}
              <Card style={{ gap: 4 }}>
                <T size={14} weight="xbold">E i deputati?</T>
                <T size={12} weight="semi" color={C.greyLight}>Il collegio di elezione dei deputati arriverà quando l'archivio dati della Camera tornerà disponibile. Allora potrai cercare anche per comune.</T>
              </Card>
            </>
          )}
          <Note>Il nome del collegio uninominale è quello del comune principale della zona. Fonte: dati.senato.it.</Note>
        </>
      )}
    </Screen>
  );
}
