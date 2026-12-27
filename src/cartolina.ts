// Disegna nel browser l'immagine 1080x1920 da mettere nelle storie, e la condivide o la scarica.
import type { Riepilogo } from '@/data/anno';
import { ANNO } from '@/data/anno';
import { C, F } from '@/theme';

export async function disegnaCartolina(r: Riepilogo): Promise<Blob | null> {
  const L = 1080, A = 1920;
  const tela = document.createElement('canvas');
  tela.width = L; tela.height = A;
  const g = tela.getContext('2d');
  if (!g) return null;
  const testo = (t: string, x: number, y: number, px: number, font: string, colore: string, allinea: CanvasTextAlign = 'center', spazio = 0) => {
    g.font = `${px}px ${font}`; g.fillStyle = colore; g.textAlign = allinea; g.textBaseline = 'alphabetic';
    (g as unknown as { letterSpacing: string }).letterSpacing = `${spazio}px`;
    g.fillText(t, x, y);
  };
  const riquadro = (x: number, y: number, l: number, a: number, raggio: number, colore: string, bordo?: string) => {
    g.beginPath(); g.roundRect(x, y, l, a, raggio); g.fillStyle = colore; g.fill();
    if (bordo) { g.lineWidth = 3; g.strokeStyle = bordo; g.stroke(); }
  };
  g.fillStyle = C.bg; g.fillRect(0, 0, L, A);
  const alone = g.createRadialGradient(L / 2, 620, 0, L / 2, 620, 900);
  alone.addColorStop(0, 'rgba(30,41,75,0.95)'); alone.addColorStop(1, 'rgba(5,7,13,0)');
  g.fillStyle = alone; g.fillRect(0, 0, L, A);

  // Logo e nome
  g.save(); g.translate(318, 178); g.scale(0.82, 0.82);
  g.fillStyle = C.white; g.fill(new Path2D('M18 8h44a32 32 0 0 1 0 64H36v20H18z'));
  g.fillStyle = C.bg; g.fill(new Path2D('M28 54V44a26 24 0 0 1 52 0v10z'));
  g.fillStyle = C.yellow;
  for (const [x, y] of [[40, 44], [47, 34], [54, 31], [61, 34], [68, 44]]) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); }
  g.fillStyle = C.coral; g.fill(new Path2D('M18 92l18-18v18z'));
  g.restore();
  testo('POLITECA', 418, 236, 52, F.xbold, C.white, 'left', 6);

  testo(`Il ${ANNO}`, L / 2, 420, 118, F.display, C.white, 'center', -4);
  testo('al Senato', L / 2, 550, 118, F.display, C.yellow, 'center', -4);

  // Emiciclo: un pallino per ogni votazione, in giallo quelle sui decreti-legge.
  const file = 5, r0 = 150, r1 = 370, raggi = Array.from({ length: file }, (_, i) => r0 + ((r1 - r0) * i) / (file - 1));
  const somma = raggi.reduce((a, b) => a + b, 0);
  const punti: { a: number; x: number; y: number }[] = [];
  let messi = 0;
  raggi.forEach((raggio, i) => {
    const n = i === file - 1 ? r.voti - messi : Math.round((r.voti * raggio) / somma);
    messi += n;
    for (let j = 0; j < n; j++) { const a = Math.PI - (Math.PI * j) / Math.max(1, n - 1); punti.push({ a, x: L / 2 + raggio * Math.cos(a), y: 1020 - raggio * Math.sin(a) }); }
  });
  punti.sort((p, q) => q.a - p.a).forEach((p, i) => { g.beginPath(); g.arc(p.x, p.y, 19, 0, 7); g.fillStyle = i < r.decreti ? C.yellow : '#33415c'; g.fill(); });
  testo(String(r.voti), L / 2, 1000, 110, F.display, C.white, 'center', -4);
  testo('votazioni registrate nome per nome', L / 2, 1100, 40, F.bold, C.greyLight);

  const celle: [string, string, string, string][] = [
    [String(r.decreti), 'su decreti-legge', '', C.yellow],
    [String(r.fiducie), 'voti di fiducia', '', C.coral],
    [String(r.senzaNo), 'senza nessun', 'voto contrario', C.teal],
    [`${r.combattuto.favorevoli}-${r.combattuto.contrari}`, 'il voto più', 'combattuto', C.white],
  ];
  celle.forEach(([n, a, b, colore], i) => {
    const x = 90 + (i % 2) * 460, y = 1170 + Math.floor(i / 2) * 250;
    riquadro(x, y, 440, 230, 36, C.card2, C.line);
    testo(n, x + 220, y + 108, 84, F.display, colore, 'center', -3);
    testo(a, x + 220, y + (b ? 158 : 172), 34, F.bold, C.greyLight);
    if (b) testo(b, x + 220, y + 200, 34, F.bold, C.greyLight);
  });
  testo('politeca.github.io', L / 2, 1752, 44, F.xbold, C.yellow);
  testo('Dati: dati.senato.it', L / 2, 1806, 30, F.semi, C.grey);
  return new Promise((ok) => tela.toBlob(ok, 'image/png'));
}

/** Apre il menu di condivisione con l'immagine; se il browser non lo permette, la scarica. */
export async function condividiImmagine(immagine: Blob, nome: string, testo: string): Promise<'fatto' | 'scaricata' | 'no'> {
  const file = new File([immagine], nome, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: testo }); return 'fatto'; } catch (e) {
      if ((e as Error).name === 'AbortError') return 'no';
    }
  }
  const url = URL.createObjectURL(immagine);
  const a = document.createElement('a');
  a.href = url; a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'scaricata';
}
