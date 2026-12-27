import { useMemo, useState } from 'react';

import { SEGGI, gruppiDi, membriDi, type GruppoInfo, type Ramo } from '@/data/parlamento';
import { C } from '@/theme';
import { Aula } from './charts';
import { Button, Card, Chip, GruppoChip, Note, T } from './ui';

const CORTI: Record<string, string> = { FdI: "Fratelli d'Italia", PD: 'Pd', FI: 'Forza Italia', IV: 'Italia Viva', Aut: 'Autonomie', AVS: 'Verdi e Sinistra' };
const nome = (g: GruppoInfo) => (/^Civici/.test(g.nome) ? 'Civici' : g.sigla === 'NM' ? 'Noi Moderati' : CORTI[g.sigla] ?? g.sigla);

/** Tocchi i gruppi e vedi se insieme arrivano alla metà più uno dei seggi. */
export function Maggioranza({ ramo }: { ramo: Ramo }) {
  const [scelti, setScelti] = useState<Record<string, boolean>>({});
  const gruppi = useMemo(() => [...gruppiDi(ramo)].sort((a, b) => b.seggi - a.seggi), [ramo]);
  const inCarica = membriDi(ramo).length;
  // Alla Camera i seggi sono sempre 400, anche quando uno è vuoto; al Senato contano anche i senatori a vita.
  const seggi = ramo === 'camera' ? SEGGI.camera : inCarica;
  const soglia = Math.floor(seggi / 2) + 1;
  const tot = gruppi.reduce((a, g) => a + (scelti[g.nome] ? g.seggi : 0), 0);
  const ok = tot >= soglia;
  const manca = soglia - tot;
  const colori = Array.from({ length: inCarica }, (_, i) => (i < tot ? C.yellow : C.assente));
  return (
    <>
      <Card tono="scuro" style={{ gap: 12 }}>
        <Aula colori={colori} etichetta={`${tot} seggi scelti su ${seggi}`}><T size={ramo === 'camera' ? 32 : 42} weight="display" color={ok ? C.yellow : C.white}>{tot}</T></Aula>
        <T size={17} weight="xbold" style={{ textAlign: 'center' }}>{ok ? "Ce l'hai fatta: hai la maggioranza" : tot === 0 ? 'Ancora nessun gruppo scelto' : manca === 1 ? 'Manca un solo seggio' : `Mancano ${manca} seggi`}</T>
      </Card>
      <T size={14} style={{ paddingHorizontal: 4 }}>Tocca i gruppi: ti servono {soglia} seggi su {seggi}</T>
      <GruppoChip>
        {gruppi.map((g) => <Chip key={g.nome} label={nome(g)} extra={String(g.seggi)} on={Boolean(scelti[g.nome])} onPress={() => setScelti({ ...scelti, [g.nome]: !scelti[g.nome] })} />)}
      </GruppoChip>
      {tot > 0 ? <Button label="Ricomincia" variant="outline" onPress={() => setScelti({})} /> : null}
      <Note>È un gioco con i seggi veri di oggi. La maggioranza assoluta è la metà più uno dei seggi: per la maggior parte delle leggi basta invece la maggioranza di chi vota quel giorno.</Note>
    </>
  );
}
