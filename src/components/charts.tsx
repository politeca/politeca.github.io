import { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { dettaglioVoto } from '@/data/parlamento';
import { C } from '@/theme';
import { T } from './ui';

const BASE = ['Proposta', 'Commissione', 'Aula', 'Altra Camera', 'Legge'];

const W = 314;
const H = 162;
const DOT = 10;
const RADII = [64, 86, 108, 130, 152];
const COUNTS = [12, 16, 20, 24, 28]; // 100 pallini in tutto

/** Emiciclo a pallini: ogni pallino è una quota dei seggi. */
export function Emiciclo({ quote, colori, accesi }: { quote: number[]; colori: string[]; accesi?: boolean[] }) {
  const scala = Math.min(1, (useWindowDimensions().width - 76) / W); // telefoni piccoli
  const seats: { phi: number; x: number; y: number }[] = [];
  RADII.forEach((r, i) => {
    const n = COUNTS[i];
    for (let k = 0; k < n; k++) {
      const phi = Math.PI - (Math.PI * k) / (n - 1);
      seats.push({ phi, x: W / 2 + r * Math.cos(phi) - DOT / 2, y: H - 5 - r * Math.sin(phi) - DOT / 2 });
    }
  });
  seats.sort((a, b) => b.phi - a.phi);

  let g = 0;
  let used = 0;
  return (
    <View style={{ width: W * scala, height: H * scala, alignSelf: 'center' }}>
      {seats.map((seat, i) => {
        while (used >= quote[g] && g < quote.length - 1) { g++; used = 0; }
        used++;
        const on = !accesi || accesi[g];
        return (
          <View key={i} style={{ position: 'absolute', left: seat.x * scala, top: seat.y * scala, width: DOT * scala, height: DOT * scala, borderRadius: DOT / 2, backgroundColor: colori[g], opacity: on ? 1 : 0.18 }} />
        );
      })}
    </View>
  );
}

/** Le tappe di una legge, con quella attuale evidenziata. "compatta" scrive solo il nome della tappa attuale. */
export function Tappe({ current, compatta, prima }: { current: number; compatta?: boolean; prima?: 'Camera' | 'Senato' | null }) {
  // Se si sa da dove è partita la legge, "Aula" e "Altra Camera" prendono il nome vero.
  const altra = prima === 'Camera' ? 'Al Senato' : 'Alla Camera';
  const nomi = prima ? ['Proposta', 'Commissione', `Aula\n${prima}`, altra, 'Legge'] : BASE;
  const passi = nomi.length - 1;
  return (
    <View style={{ gap: 6 }} accessibilityLabel={`Tappa ${current + 1} di ${nomi.length}: ${nomi[current].replace('\n', ' ')}`}>
      <View style={{ height: 16, justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: '10%', right: '10%', height: 2, backgroundColor: C.line }} />
        <View style={{ position: 'absolute', left: '10%', width: `${(current / passi) * 80}%`, height: 2, backgroundColor: C.yellow }} />
        <View style={{ flexDirection: 'row' }}>
          {nomi.map((nome, i) => (
            <View key={nome} style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: i < current ? C.yellow : C.bg, borderWidth: i === current ? 4 : i < current ? 0 : 2, borderColor: i === current ? C.yellow : C.line }} />
            </View>
          ))}
        </View>
      </View>
      {compatta ? <T size={11} color={C.greyLight} style={{ textAlign: 'center' }}>{nomi[current].replace('\n', ' ')}</T> : (
        <View style={{ flexDirection: 'row' }}>
          {nomi.map((nome, i) => <T key={nome} size={9} weight={i === current ? 'xbold' : 'semi'} color={i <= current ? C.white : C.grey} lines={nome.includes('\n') ? 2 : 1} style={{ flex: 1, textAlign: 'center', letterSpacing: -0.2 }}>{nome}</T>)}
        </View>
      )}
    </View>
  );
}

/**
 * L'aula del Senato a pallini per una votazione: ogni pallino è un senatore,
 * colorato con il suo voto, nell'ordine in cui siedono i gruppi (sinistra → destra).
 */
export function ArcoVoto({ idVoto, larghezza: massima = 330, favorevoli = 0, contrari = 0, astenuti = 0, accesi = 1 }: {
  idVoto: string; accesi?: number; /* 0-1: quanta parte dell'aula si è già accesa */ larghezza?: number; favorevoli?: number; contrari?: number; astenuti?: number;
}) {
  const { perGruppo } = useMemo(() => dettaglioVoto(idVoto), [idVoto]);
  const larghezza = Math.min(massima, useWindowDimensions().width - 80);
  const colori: string[] = [];
  if (perGruppo.some((g) => g.conta['SÌ'] + g.conta.NO + g.conta.ASTENUTO > 0)) {
    for (const { conta } of perGruppo) {
      for (let i = 0; i < conta.NO; i++) colori.push(C.coral);
      for (let i = 0; i < conta.ASTENUTO; i++) colori.push(C.greyLight);
      for (let i = 0; i < conta['NON HA VOTATO']; i++) colori.push(C.assente);
      for (let i = 0; i < conta['SÌ']; i++) colori.push(C.yellow);
    }
  } else {
    // Senza il dettaglio per nome: solo i numeri ufficiali.
    for (let i = 0; i < contrari; i++) colori.push(C.coral);
    for (let i = 0; i < astenuti; i++) colori.push(C.greyLight);
    for (let i = 0; i < favorevoli; i++) colori.push(C.yellow);
  }
  const tot = colori.length;
  if (!tot) return null;
  const rows = 7;
  const r1 = larghezza / 2 - 6;
  const r0 = r1 * 0.45;
  const dot = Math.max(5, Math.min(10, Math.round(larghezza / 34)));
  const raggi = Array.from({ length: rows }, (_, i) => r0 + ((r1 - r0) * i) / (rows - 1));
  const somma = raggi.reduce((a, b) => a + b, 0);
  const punti: { a: number; x: number; y: number }[] = [];
  let dati = 0;
  raggi.forEach((r, i) => {
    const n = i === rows - 1 ? tot - dati : Math.round((tot * r) / somma);
    dati += n;
    for (let j = 0; j < n; j++) {
      const a = Math.PI - Math.PI * (n === 1 ? 0.5 : j / (n - 1));
      punti.push({ a, x: larghezza / 2 + r * Math.cos(a), y: r1 + 4 - r * Math.sin(a) });
    }
  });
  punti.sort((p, q) => q.a - p.a);
  return (
    <View style={{ width: larghezza, height: r1 + 4 + dot / 2, alignSelf: 'center' }} accessibilityRole="image" accessibilityLabel={`Aula: ${favorevoli} sì, ${contrari} no`}>
      {punti.map((p, i) => (
        <View key={i} style={{ position: 'absolute', left: p.x - dot / 2, top: p.y - dot / 2, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: i < tot * accesi ? colori[i] : C.assente }} />
      ))}
    </View>
  );
}

/** Anello delle presenze: giallo presente, azzurro missione, corallo assente. */
export function AnelloPresenze({ presente, missione, dimensione = 168 }: { presente: number; missione: number; dimensione?: number }) {
  const sp = 12;
  const r = (dimensione - sp) / 2;
  const circ = 2 * Math.PI * r;
  const tratto = (da: number, quanto: number, colore: string) => (
    <Circle cx={dimensione / 2} cy={dimensione / 2} r={r} stroke={colore} strokeWidth={sp} fill="none"
      strokeDasharray={`${(quanto / 100) * circ} ${circ}`} strokeDashoffset={-(da / 100) * circ}
      transform={`rotate(-90 ${dimensione / 2} ${dimensione / 2})`} />
  );
  return (
    <View style={{ width: dimensione, height: dimensione, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={dimensione} height={dimensione} style={{ position: 'absolute' }}>
        {tratto(0, 100, C.coral)}
        {tratto(presente, missione, C.sky)}
        {tratto(0, presente, C.yellow)}
      </Svg>
      <T size={34} weight="display">{Math.round(presente)}<T size={18} weight="display">%</T></T>
      <T size={10} weight="bold" color={C.grey} style={{ letterSpacing: 1.5, marginTop: 4 }}>PRESENTE</T>
    </View>
  );
}
