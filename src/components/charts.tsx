import { useMemo, type ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { dettaglioVoto, perc, type Presenze } from '@/data/parlamento';
import { C } from '@/theme';
import { Card, Pill, T, useFondo } from './ui';

/** I posti di un'aula a semicerchio, ordinati da sinistra a destra. Il raggio dei pallini si adatta a quanti sono. */
function posti(tot: number, larghezza: number) {
  const file = tot > 300 ? 10 : tot > 150 ? 7 : tot > 90 ? 6 : 5;
  const r1 = larghezza / 2 - 6;
  const r0 = r1 * (tot > 300 ? 0.4 : 0.45);
  const raggi = Array.from({ length: file }, (_, i) => r0 + ((r1 - r0) * i) / (file - 1));
  const somma = raggi.reduce((a, b) => a + b, 0);
  const passo = Math.min((Math.PI * somma) / Math.max(1, tot - file), (r1 - r0) / (file - 1));
  const r = Math.max(2, Math.min(6.4, passo * 0.41));
  const punti: { a: number; x: number; y: number }[] = [];
  let messi = 0;
  raggi.forEach((raggio, i) => {
    const n = i === file - 1 ? tot - messi : Math.round((tot * raggio) / somma);
    messi += n;
    for (let j = 0; j < n; j++) {
      const a = Math.PI - Math.PI * (n === 1 ? 0.5 : j / (n - 1));
      punti.push({ a, x: larghezza / 2 + raggio * Math.cos(a), y: r1 + 6 - raggio * Math.sin(a) });
    }
  });
  punti.sort((p, q) => q.a - p.a);
  return { punti, r, altezza: r1 + 6 + r + 1, dentro: r0 };
}

/** Un'aula a pallini: un colore per ogni posto, da sinistra a destra. Al centro ci sta un numero. */
export function Aula({ colori, larghezza: massima = 318, children, etichetta }: { colori: string[]; larghezza?: number; children?: ReactNode; etichetta: string }) {
  const larghezza = Math.min(massima, useWindowDimensions().width - 72);
  const { punti, r, altezza } = useMemo(() => posti(colori.length, larghezza), [colori.length, larghezza]);
  if (!colori.length) return null;
  return (
    <View style={{ width: larghezza, height: altezza, alignSelf: 'center' }} accessibilityRole="image" accessibilityLabel={etichetta}>
      <Svg width={larghezza} height={altezza}>
        {punti.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={r} fill={colori[i]} />)}
      </Svg>
      {children ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>{children}</View> : null}
    </View>
  );
}

/** Emiciclo per gruppi: ogni pallino è un seggio. */
export function Emiciclo({ gruppi, accesi, children }: { gruppi: { seggi: number; colore: string }[]; accesi?: boolean[]; children?: ReactNode }) {
  const colori = useMemo(() => gruppi.flatMap((g, i) => Array<string>(g.seggi).fill(!accesi || accesi[i] ? g.colore : C.assente)), [gruppi, accesi]);
  return <Aula colori={colori} etichetta={`Emiciclo con ${colori.length} seggi divisi per gruppo`}>{children}</Aula>;
}

/** I nomi delle tappe di una legge: se si sa da dove è partita, compaiono Camera e Senato. */
export const nomiTappe = (prima?: 'Camera' | 'Senato' | null) =>
  prima ? ['Proposta', 'Commissione', `Aula ${prima}`, prima === 'Camera' ? 'Al Senato' : 'Alla Camera', 'Legge'] : ['Proposta', 'Commissione', 'Aula', 'Altra Camera', 'Legge'];

/** A che punto è una legge. "compatta": solo la barra e il nome della tappa di adesso. */
export function Tappe({ current: tappa, compatta, prima, torna }: { current: number; compatta?: boolean; prima?: 'Camera' | 'Senato' | null; torna?: boolean /* il secondo ramo ha cambiato il testo: si rivota nel primo */ }) {
  const nomi = nomiTappe(prima);
  const current = torna && prima && !compatta ? tappa + 1 : tappa;
  if (current > tappa) nomi.splice(3, 1, `Aula ${prima === 'Camera' ? 'Senato' : 'Camera'}`, `Di nuovo ${prima === 'Camera' ? 'alla Camera' : 'al Senato'}`);
  const qui = useFondo();
  const scuro = qui === 'notte' || qui === 'blu';
  const fatta = scuro ? C.yellow : C.navy;
  const futura = scuro ? C.line : qui === 'chiaro' ? C.greyLight : '#B9C5D6';
  const etichetta = `Tappa ${current + 1} di ${nomi.length}: ${nomi[current]}`;
  if (compatta) {
    return (
      <View style={{ gap: 6 }} accessibilityLabel={etichetta}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {nomi.map((n, i) => <View key={n} style={{ flex: 1, height: 9, borderRadius: 5, backgroundColor: i < current || tappa === 4 ? fatta : i === current ? C.coral : futura }} />)}
        </View>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }} accessibilityLabel={etichetta}>
      {nomi.map((n, i) => (i < current || tappa === 4 ? <Pill key={n} label={n} bg={scuro ? C.yellow : C.bg} /> : i === current ? <Pill key={n} label={`${n}: ora`} bg={C.coral} /> : <Pill key={n} label={n} outline />))}
    </View>
  );
}

/**
 * L'aula del Senato a pallini per una votazione: ogni pallino è un senatore,
 * colorato con il suo voto, nell'ordine in cui siedono i gruppi (sinistra → destra).
 */
export function ArcoVoto({ idVoto, larghezza = 318, favorevoli = 0, contrari = 0, astenuti = 0, accesi = 1 }: {
  idVoto: string; accesi?: number; /* 0-1: quanta parte dell'aula si è già accesa */ larghezza?: number; favorevoli?: number; contrari?: number; astenuti?: number;
}) {
  const { perGruppo } = useMemo(() => dettaglioVoto(idVoto), [idVoto]);
  const colori: string[] = [];
  const metti = (n: number, c: string) => { for (let i = 0; i < n; i++) colori.push(c); };
  if (perGruppo.some((g) => g.conta['SÌ'] + g.conta.NO + g.conta.ASTENUTO > 0)) {
    for (const { conta } of perGruppo) {
      metti(conta.NO, C.coral); metti(conta.ASTENUTO, C.greyLight); metti(conta['NON HA VOTATO'], C.assente); metti(conta['SÌ'], C.yellow);
    }
  } else {
    // Senza il dettaglio per nome: solo i numeri ufficiali.
    metti(contrari, C.coral); metti(astenuti, C.greyLight); metti(favorevoli, C.yellow);
  }
  const visti = colori.length * accesi;
  return <Aula colori={colori.map((c, i) => (i < visti ? c : C.assente))} larghezza={larghezza} etichetta={`Aula: ${favorevoli} sì, ${contrari} no, ${astenuti} astenuti`} />;
}

/** Il numerone delle presenze: quanto c'era, quanto era in missione, quanto è mancato. */
export function CartaPresenze({ p, di }: { p: Presenze; di: string }) {
  return (
    <Card tono="giallo" style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 }}>
        <T size={56} weight="display" style={{ lineHeight: 58 }}>{Math.round(p.presente)}%</T>
        <T size={14} style={{ flex: 1, textAlign: 'right' }}>presente a {p.votazioni.toLocaleString('it-IT')} {di}</T>
      </View>
      <View style={{ flexDirection: 'row', height: 22, gap: 4 }}>
        {([[p.presente, C.navy], [p.missione, C.white], [p.assente, '#BE123C']] as const).map(([v, col]) => (v > 0 ? <View key={col} style={{ flex: v, minWidth: 8, borderRadius: 11, backgroundColor: col }} /> : null))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <T size={13}>In missione {perc(p.missione)}</T>
        <T size={13}>Assente {perc(p.assente)}</T>
      </View>
    </Card>
  );
}
