import { useState } from 'react';

import { Maggioranza } from '@/components/Maggioranza';
import { Back, NessunDato, Screen, Segmented, Title } from '@/components/ui';
import { HA_DATI, type Ramo } from '@/data/parlamento';

export default function PaginaMaggioranza() {
  const [ramo, setRamo] = useState<Ramo>('senato');
  return (
    <Screen fondo="giallo" gap={12}>
      <Back />
      <Title>Costruisci la tua maggioranza</Title>
      {HA_DATI ? <><Segmented options={[['senato', 'Senato'], ['camera', 'Camera']]} value={ramo} onChange={setRamo} /><Maggioranza key={ramo} ramo={ramo} /></> : <NessunDato />}
    </Screen>
  );
}
