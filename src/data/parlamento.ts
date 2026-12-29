// Dati VERI di Camera e Senato.
// Il file parlamento.json viene creato da "npm run dati" (scripts/aggiorna-dati.mjs).

import { ANTICIPI, type Anticipo } from './anticipi';
import raw from './parlamento.json';

export type Presenze = { presente: number; missione: number; assente: number; votazioni: number; base?: string };
export type Ramo = 'camera' | 'senato';

export type Proposta = { id: string; fase: string; scheda?: string; titolo: string; data: string | null; stato: string | null };
export type Attivita = { firmate: number | null; ultime: Proposta[]; commissioni: { nome: string; carica: string | null }[] | null; interventi: number | null };

export type Membro = {
  id: string;
  nome: string;
  cognome: string;
  camera: Ramo;
  gruppo: string;
  sigla: string;
  presenze: Presenze | null;
  // solo Senato
  genere?: string | null;
  tipo?: 'elettivo' | 'a vita';
  collegio?: string | null;
  regione?: string | null;
  nascita?: string | null;
  luogoNascita?: string | null;
  dal?: string | null; // giorno di ingresso in Senato
  voti?: string; // una lettera per votazione (vedi LETTERA)
  attivita?: Attivita | null;
};

export type VotoFinale = {
  id: string;
  tipo?: 'finale' | 'fiducia' | 'sfiducia'; // manca nei dati scaricati prima del 26/12/2026
  data: string;
  titolo: string;
  titoloCompleto: string | null;
  fase: string | null;
  ddl?: string | null;
  scheda?: string | null;
  esito: string;
  favorevoli: number;
  contrari: number;
  astenuti: number;
};

export type Ministro = { dicastero: string; nome: string; portafoglio: boolean };
export type Eurodeputato = { id: string; nome: string; cognome: string; gruppo: string };
export type Legge = {
  id: string; fase: string; scheda?: string; titolo: string; titoloCompleto: string; stato: string; data: string;
  presentato: string | null; natura: string | null; iniziativa: string | null; governo: boolean;
  ramo: 'Camera' | 'Senato'; tappa: number; trasmesso?: boolean;
};

type Dati = {
  aggiornato: string | null;
  camera: { membri: Membro[]; presenzeAl: string | null } | null;
  senato: { membri: Membro[]; voti: VotoFinale[] } | null;
  governo?: { presidente: string; vicepresidenti: string[]; ministri: Ministro[] } | null;
  europa?: { membri: Eurodeputato[] } | null;
  leggi?: Legge[] | null;
};

// I dati possono cambiare mentre l'app è aperta (arrivano dal server): per questo sono "let"
// e vengono reimpostati da impostaDati(). Chi li importa vede sempre la versione aggiornata.
export type DatiParlamento = Dati;
const perCognome = (a: Membro, b: Membro) => a.cognome.localeCompare(b.cognome, 'it') || a.nome.localeCompare(b.nome, 'it');

export let HA_DATI = false;
export let AGGIORNATO: string | null = null;
export let PRESENZE_CAMERA_AL: string | null = null;
export let MEMBRI: Membro[] = [];
export let VOTI_SENATO: VotoFinale[] = [];
/** true se i dati distinguono assenti, in missione e chi presiede la seduta. */
export let DETTAGLIO_COMPLETO = false;
export let GOVERNO: Dati['governo'] = null;
export let EURODEPUTATI: Eurodeputato[] = [];
export let LEGGI: Legge[] = [];
const cacheGruppi = new Map<string, unknown>();

export function impostaDati(d: Dati) {
  HA_DATI = Boolean(d.camera || d.senato);
  AGGIORNATO = d.aggiornato;
  PRESENZE_CAMERA_AL = d.camera?.presenzeAl ?? null;
  MEMBRI = [...(d.camera?.membri ?? []), ...(d.senato?.membri ?? [])]
    // La Camera scrive un gruppo tutto in maiuscolo.
    .map((m) => (/^NOI MODERATI/.test(m.gruppo) ? { ...m, gruppo: 'Noi Moderati - MAIE - Centro Popolare' } : m)).sort(perCognome);
  VOTI_SENATO = d.senato?.voti ?? [];
  DETTAGLIO_COMPLETO = VOTI_SENATO.some((v) => v.tipo);
  // Nei dati scaricati prima del 26/12/2026 le presenze del Senato contavano come assente anche chi
  // presiedeva la seduta o non era ancora senatore: finché non arrivano quelli nuovi non le mostriamo.
  if (!DETTAGLIO_COMPLETO) MEMBRI = MEMBRI.map((m) => (m.presenze?.base === 'voti finali' ? { ...m, presenze: null } : m));
  GOVERNO = d.governo ?? null;
  EURODEPUTATI = [...(d.europa?.membri ?? [])].sort((a, b) => a.cognome.localeCompare(b.cognome, 'it'));
  // Un voto già certo vale subito, finché l'archivio ufficiale non arriva allo stesso punto.
  LEGGI = (d.leggi ?? []).map((l) => {
    const a = ANTICIPI.find((x) => x.ddl === l.id && l.tappa <= x.tappa && l.stato !== x.stato && l.data <= x.data && !/^appr/.test(l.stato));
    return a ? { ...l, stato: a.stato, tappa: a.tappa, data: a.data } : l;
  }).sort((a, b) => b.data.localeCompare(a.data));
  cacheGruppi.clear();
}
export const DATI_INCLUSI = raw as unknown as Dati;
impostaDati(DATI_INCLUSI);

/** Lo stato di una legge, tradotto dalle sigle del Senato. */
const STATO_LEGGE: Record<string, string> = {
  'esame in comm.': 'In esame in commissione',
  'in relazione': 'La commissione ha concluso e prepara la relazione',
  "concluso l'esame": 'Esame in commissione concluso',
  "all'esame assemblea": "In discussione nell'Aula",
  approvato: 'Approvato da un ramo del Parlamento',
  'appr. con modificaz': 'Approvato con modifiche',
  'appr. definit. Legge': 'Approvato definitivamente: è legge',
  'appr. def. non pubbl': 'Approvato definitivamente, in attesa di pubblicazione',
};

type Ramo2 = 'Camera' | 'Senato';
const altroRamo = (r: Ramo2): Ramo2 => (r === 'Camera' ? 'Senato' : 'Camera');
const DAL = { Camera: 'dalla Camera', Senato: 'dal Senato' };
const AL = { Camera: 'alla Camera', Senato: 'al Senato' };
const IL = { Camera: 'La Camera', Senato: 'Il Senato' };

/** Da quale ramo è partita una legge e dove si trova ora. "prima" è null quando i passaggi sono stati più di due e non si può dire con certezza. */
export function percorsoLegge(l: Legge): { prima: Ramo2 | null; breve: string; testo: string } {
  const qui = l.ramo as Ramo2;
  const altro = altroRamo(qui);
  const giri = /-B/.test(l.fase); // "-B": il testo è tornato indietro almeno una volta
  const costituzionale = /costituzionale/i.test(l.natura ?? '');
  const approvataQui = /^appr/.test(l.stato);
  const modificata = /con modificaz/.test(l.stato);
  // Il testo arriva dall'altro ramo se è già all'ultima tappa, se è lì in esame o se è stato modificato rispetto a quello ricevuto.
  const arrivata = l.trasmesso ?? (l.tappa === 4 || (l.tappa === 3 && (!approvataQui || modificata)));
  const prima = giri ? null : arrivata ? altro : qui;
  const breve = prima ? `Partita ${DAL[prima]}` : `Tornata ${AL[qui]}`;
  const due = costituzionale ? ' Cambia la Costituzione, quindi Camera e Senato devono votarla due volte ciascuno.' : '';

  const manca = l.stato === 'appr. def. non pubbl' ? ' Per entrare in vigore serve ancora la firma del Presidente della Repubblica e la pubblicazione in Gazzetta Ufficiale.' : '';
  if (l.tappa === 4) return { prima, breve, testo: (prima ? `È partita ${DAL[prima]}. ${IL[qui]} ha dato l'ultimo sì.` : `È passata più volte tra Camera e Senato. ${IL[qui]} ha dato l'ultimo sì.`) + manca };
  if (giri) return { prima, breve, testo: approvataQui ? `È già passata più volte tra Camera e Senato. L'ultimo sì è arrivato ${DAL[qui]}.${due}` : `Era già passata ${DAL[qui]} ed è tornata qui dopo il voto ${qui === 'Camera' ? 'del Senato' : 'della Camera'}.${due}` };
  if (modificata) return { prima, breve, testo: `È partita ${DAL[altro]}. ${IL[qui]} l'ha approvata cambiando il testo: ora torna ${AL[altro]}, che deve votare le modifiche.${due}` };
  if (approvataQui) return { prima, breve, testo: arrivata ? `È partita ${DAL[altro]} e l'ha approvata anche ${IL[qui].toLowerCase().replace(/camera|senato/, (x) => x[0].toUpperCase() + x.slice(1))}.${due}` : `È partita ${DAL[qui]}, che l'ha approvata. Ora tocca ${AL[altro]}.${due}` };
  if (arrivata) return { prima, breve, testo: `È partita ${DAL[altro]}, che l'ha già approvata. Ora la esamina ${qui === 'Camera' ? 'la Camera' : 'il Senato'}, ${l.stato === "all'esame assemblea" ? 'in Aula' : 'in commissione'}.${due}` };
  return { prima, breve, testo: `Parte ${DAL[qui]}. Se viene approvata, passa ${AL[altro]}.${due}` };
}

/** Dove si trova adesso una legge non ancora approvata: dopo il sì di un ramo passa all'altro. */
export const doveOra = (l: Legge): Ramo2 => (/^appr/.test(l.stato) ? altroRamo(l.ramo) : l.ramo);
export const inAula = (l: Legge) => l.stato === "all'esame assemblea";
export const inDiscussione = (l: Legge) => l.tappa < 4;

/** Lo stato in una frase, con il nome della Camera: "In discussione nell'Aula del Senato". */
export function statoLegge(l: Legge): string {
  const del = l.ramo === 'Camera' ? 'della Camera' : 'del Senato';
  switch (l.stato) {
    case 'esame in comm.': return `In esame in commissione ${AL[l.ramo]}`;
    case 'in relazione': return `La commissione ${del} ha concluso e prepara la relazione`;
    case "concluso l'esame": return `Esame in commissione concluso ${AL[l.ramo]}`;
    case "all'esame assemblea": return `In discussione nell'Aula ${del}`;
    case 'approvato': return `Approvato ${DAL[l.ramo]}`;
    case 'appr. con modificaz': return `Approvato con modifiche ${DAL[l.ramo]}`;
    default: return STATO_LEGGE[l.stato] ?? l.stato;
  }
}
/** La tappa in poche parole: "In Aula al Senato". */
export function tappaBreve(l: Legge): string {
  if (l.stato === 'appr. def. non pubbl') return 'Approvata definitivamente';
  if (l.tappa === 4) return 'È legge';
  if (l.tappa === 0) return `Presentata ${AL[l.ramo]}`;
  if (l.stato === 'approvato') return `Approvata ${DAL[l.ramo]}`;
  if (l.stato === 'appr. con modificaz') return `Torna ${AL[altroRamo(l.ramo)]}`;
  return `${l.stato === "all'esame assemblea" ? 'In Aula' : 'In commissione'} ${AL[l.ramo]}`;
}

export const SEGGI = { camera: 400, senato: 200 };
export const trovaLegge = (id?: string) => LEGGI.find((l) => l.id === id);
export const trovaVoto = (id?: string) => VOTI_SENATO.find((v) => v.id === id);
/** Votazioni finali al Senato che riguardano una legge (stesso codice ddl). */
export const votiDellaLegge = (idDdl?: string) => (idDdl ? VOTI_SENATO.filter((v) => v.ddl === idDdl) : []);

/** I voti finali già avvenuti ma non ancora presenti nei dati ufficiali. */
export const votiInArrivo = (idDdl?: string): Anticipo[] =>
  ANTICIPI.filter((a) => (!idDdl || a.ddl === idDdl) && !VOTI_SENATO.some((v) => v.ddl === a.ddl && v.data >= a.data && (v.tipo ?? 'finale') === 'finale'));

/** Cerca un parlamentare con lo stesso nome (per collegare ministri e scheda). */
export const membroPerNome = (nome: string) => {
  const n = normalizza(nome).replace(/[^a-z]/g, '');
  return MEMBRI.find((m) => normalizza(m.nome).replace(/[^a-z]/g, '') === n);
};

const maiuscoleGiuste = (t: string) => t.toLowerCase().replace(/(^|[\s'(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (Di|Del|Della|Dei|Degli|In|E|Al|Con) /g, (x) => x.toLowerCase());
/** "Lombardia, collegio di Pavia" oppure "Lombardia, con il proporzionale". */
export function luogoElezione(m: Membro) {
  const regione = (m.regione === m.regione?.toUpperCase() ? 'Estero, ' + maiuscoleGiuste(m.regione ?? '') : m.regione ?? '').replace("D'Aosta", "d'Aosta");
  const uni = m.collegio?.match(/- U\d+ \((.+)\)/)?.[1];
  if (uni) return `${regione}, collegio uninominale di ${maiuscoleGiuste(uni)}`;
  return m.tipo === 'elettivo' && !regione.startsWith('Estero') ? `${regione}, con il proporzionale` : regione;
}

/** L'incarico di governo di un parlamentare, se ce l'ha ("Ministro…", "Presidente del Consiglio"). */
export function incaricoDiGoverno(m: Membro): string | null {
  if (!GOVERNO) return null;
  const n = (x: string) => normalizza(x).replace(/[^a-z]/g, '');
  const io = n(m.nome);
  if (n(GOVERNO.presidente) === io) return 'Presidente del Consiglio';
  const parti = GOVERNO.ministri.filter((x) => n(x.nome) === io).map((x) => (x.portafoglio ? x.dicastero.replace(/^Ministero/, 'Alla guida del Ministero') : x.dicastero));
  if (GOVERNO.vicepresidenti.some((x) => n(x) === io)) parti.unshift('Vicepresidente del Consiglio');
  return parti.length ? parti.join(' · ') : null;
}

// Gruppi del Parlamento europeo, nell'ordine in cui siedono a Strasburgo (da sinistra a destra).
export const GRUPPI_UE: { sigla: string; nome: string }[] = [
  { sigla: 'The Left', nome: 'La Sinistra' },
  { sigla: 'S&D', nome: 'Socialisti e Democratici' },
  { sigla: 'Verts/ALE', nome: 'Verdi/Alleanza libera europea' },
  { sigla: 'Renew', nome: 'Renew Europe' },
  { sigla: 'PPE', nome: 'Partito Popolare Europeo' },
  { sigla: 'ECR', nome: 'Conservatori e Riformisti Europei' },
  { sigla: 'PfE', nome: "Patrioti per l'Europa" },
  { sigla: 'ESN', nome: 'Europa delle Nazioni Sovrane' },
  { sigla: 'NI', nome: 'Non iscritti' },
];

export const membriDi = (ramo: Ramo) => MEMBRI.filter((m) => m.camera === ramo);
export const trovaMembro = (id?: string) => MEMBRI.find((m) => m.id === id);

export const iniziali = (m: Membro) => {
  const parti = m.nome.split(' ');
  return ((parti[0]?.[0] ?? '') + (m.cognome[0] ?? '')).toUpperCase();
};

export const ruolo = (m: Membro) => {
  if (m.camera === 'camera') return 'Camera dei deputati';
  const s = m.genere === 'F' ? 'Senatrice' : 'Senatore';
  return m.tipo === 'a vita' ? `${s} a vita` : s;
};

// Colori dei gruppi: assegnati per numero di seggi, non per orientamento politico.
const PALETTE = ['#FACC15', '#FB7185', '#38BDF8', '#A78BFA', '#2DD4BF', '#F97316', '#84CC16', '#E879F9', '#60A5FA', '#CBD5E1'];

// Ordine dei posti in Aula, da sinistra a destra, misurato sulle piante ufficiali
// "Dove siedono" di camera.it e senato.it (dicembre 2026). Le componenti del Misto
// alla Camera siedono in punti diversi, quindi compaiono separate nell'emiciclo.
const ORDINE: Record<Ramo, RegExp[]> = {
  camera: [/^Alleanza Verdi/i, /^Partito Democratico/i, /movimento 5 stelle/i, /^Misto$/, /^Azione/i, /^Italia Viva/i, /\+Europa/i, /Minoranze/i, /^Forza Italia/i, /Futuro Nazionale/i, /noi moderati/i, /^Lega/i, /^Fratelli d'Italia/i, /Sud chiama Nord/i],
  senato: [/^Partito Democratico/i, /^Misto/, /Autonomie/i, /movimento 5 stelle/i, /^Italia Viva/i, /^Forza Italia/i, /^Lega/i, /civici d'italia|noi moderati/i, /^Fratelli d'Italia/i],
};
const posto = (ramo: Ramo, nome: string) => {
  const i = ORDINE[ramo].findIndex((re) => re.test(nome));
  return i === -1 ? 99 : i;
};

export type GruppoInfo = { nome: string; sigla: string; seggi: number; colore: string; componenti?: string[] };

const baseDi = (g: string) => (g.startsWith('Misto') ? 'Misto' : g);

/** Gruppi di un ramo, nell'ordine in cui siedono in Aula (da sinistra a destra). Il Misto è un gruppo solo. */
export function gruppiDi(ramo: Ramo): GruppoInfo[] {
  const c = cacheGruppi.get('g' + ramo) as GruppoInfo[] | undefined;
  if (c) return c;
  const r = calcolaGruppi(ramo);
  cacheGruppi.set('g' + ramo, r);
  return r;
}
function calcolaGruppi(ramo: Ramo): GruppoInfo[] {
  const conta = new Map<string, { sigla: string; seggi: number; componenti: Set<string>; posto: number }>();
  for (const m of membriDi(ramo)) {
    const base = baseDi(m.gruppo);
    const g = conta.get(base) ?? { sigla: base === 'Misto' ? 'Misto' : m.sigla, seggi: 0, componenti: new Set<string>(), posto: posto(ramo, base) };
    g.seggi++;
    if (m.gruppo.startsWith('Misto · ')) g.componenti.add(m.gruppo.replace('Misto · ', ''));
    conta.set(base, g);
  }
  const perSeggi = [...conta.entries()].sort((a, b) => b[1].seggi - a[1].seggi);
  const colori = new Map(perSeggi.map(([nome], i) => [nome, PALETTE[i % PALETTE.length]]));
  return [...conta.entries()]
    .sort((a, b) => a[1].posto - b[1].posto || b[1].seggi - a[1].seggi)
    .map(([nome, g]) => ({ nome, sigla: g.sigla, seggi: g.seggi, colore: colori.get(nome)!, componenti: [...g.componenti] }));
}

/** Settori dell'emiciclo, da sinistra a destra: come i gruppi, ma con le componenti del Misto al loro posto. */
export function settoriDi(ramo: Ramo): { nome: string; seggi: number; colore: string; gruppo: string }[] {
  const gruppi = gruppiDi(ramo);
  const colore = new Map(gruppi.map((g) => [g.nome, g.colore]));
  const conta = new Map<string, number>();
  for (const m of membriDi(ramo)) conta.set(m.gruppo, (conta.get(m.gruppo) ?? 0) + 1);
  return [...conta.entries()]
    .map(([nome, seggi]) => {
      const chiaveOrdine = nome.startsWith('Misto · ') ? nome.replace('Misto · ', '') : nome;
      const p = ramo === 'camera' && nome.startsWith('Misto · ') ? posto(ramo, chiaveOrdine) : posto(ramo, baseDi(nome));
      return { nome, seggi, colore: colore.get(baseDi(nome)) ?? '#CBD5E1', gruppo: baseDi(nome), p };
    })
    .sort((a, b) => a.p - b.p || b.seggi - a.seggi)
    .map(({ p: _p, ...x }) => x);
}

export const coloreDi = (m: Membro) => gruppiDi(m.camera).find((g) => g.nome === baseDi(m.gruppo))?.colore ?? '#CBD5E1';

/** Ripartisce 100 pallini in proporzione ai seggi (metodo dei resti più alti). */
export function quotePallini(gruppi: { seggi: number }[], totale = 100): number[] {
  const somma = gruppi.reduce((a, g) => a + g.seggi, 0) || 1;
  const esatte = gruppi.map((g) => (g.seggi / somma) * totale);
  const base = esatte.map(Math.floor);
  let resto = totale - base.reduce((a, b) => a + b, 0);
  const ordine = esatte.map((e, i) => [e - Math.floor(e), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of ordine) { if (resto-- <= 0) break; base[i]++; }
  return base;
}

/** Come si è espresso un senatore in una votazione. Gli ultimi cinque sono modi diversi di non aver votato. */
export type VotoEspresso = 'SÌ' | 'NO' | 'ASTENUTO' | 'IN MISSIONE' | 'PRESIEDEVA' | 'PRESENTE' | 'ASSENTE' | 'NON HA VOTATO';
/** I quattro gruppi usati nei conteggi e nei filtri. */
export type Esito4 = 'SÌ' | 'NO' | 'ASTENUTO' | 'NON HA VOTATO';

const LETTERA: Record<string, VotoEspresso> = { F: 'SÌ', C: 'NO', A: 'ASTENUTO', M: 'IN MISSIONE', P: 'PRESIEDEVA', N: 'PRESENTE' };
/** null = non era ancora senatore, oppure il dato di quella votazione non è disponibile. */
const leggiLettera = (l: string | undefined): VotoEspresso | null => {
  if (!l || l === 'X' || l === '?') return null;
  return LETTERA[l] ?? (DETTAGLIO_COMPLETO ? 'ASSENTE' : 'NON HA VOTATO');
};
export const esito4 = (v: VotoEspresso): Esito4 => (v === 'SÌ' || v === 'NO' || v === 'ASTENUTO' ? v : 'NON HA VOTATO');
export const haVotato = (v: VotoEspresso) => esito4(v) !== 'NON HA VOTATO';

/** Il voto di un senatore in ogni votazione caricata, nello stesso ordine di VOTI_SENATO. */
export function votiDi(m: Membro): (VotoFinale & { voto: VotoEspresso | null })[] {
  if (!m.voti) return [];
  return VOTI_SENATO.map((v, i) => ({ ...v, voto: leggiLettera(m.voti![i]) }));
}

const tutti = () => VOTI_SENATO.map((_, k) => k);

/** Quante volte ha votato sì, no, astenuto o non ha votato (e perché). */
export function contaVoti(m: Membro, indici?: number[]) {
  const c: Record<Esito4, number> = { 'SÌ': 0, NO: 0, ASTENUTO: 0, 'NON HA VOTATO': 0 };
  const perche: Partial<Record<VotoEspresso, number>> = {};
  let totale = 0;
  for (const i of indici ?? tutti()) {
    const v = leggiLettera(m.voti?.[i]);
    if (!v) continue;
    totale++;
    c[esito4(v)]++;
    if (!haVotato(v)) perche[v] = (perche[v] ?? 0) + 1;
  }
  return { ...c, perche, totale };
}

/** Governi della legislatura: i voti caricati appartengono a questi periodi. */
export const GOVERNI = [{ id: 'meloni', nome: 'Governo Meloni', dal: '2022-10-22', al: null as string | null }];

/** Su quante votazioni ha votato come la maggioranza del suo gruppo (contando solo quelle in cui ha votato). Il gruppo è quello di oggi. */
export function coerenzaGruppo(m: Membro, indici?: number[]) {
  if (!m.voti) return null;
  const compagni = membriDi(m.camera).filter((x) => x.gruppo === m.gruppo && x.id !== m.id && x.voti);
  if (!compagni.length) return null;
  let uguali = 0; let totale = 0;
  for (const i of indici ?? tutti()) {
    const mio = m.voti[i];
    if (!mio || !'FCA'.includes(mio)) continue;
    const conta: Record<string, number> = { F: 0, C: 0, A: 0 };
    for (const c of compagni) { const x = c.voti![i]; if (x && 'FCA'.includes(x)) conta[x]++; }
    const max = Math.max(conta.F, conta.C, conta.A);
    if (!max) continue;
    totale++;
    if (conta[mio] === max) uguali++;
  }
  return totale ? { uguali, totale, perc: Math.round((uguali / totale) * 1000) / 10 } : null;
}

/** Chi ha votato cosa in una votazione del Senato, diviso per voto e per gruppo. */
export function dettaglioVoto(idVoto: string) {
  const i = VOTI_SENATO.findIndex((v) => v.id === idVoto);
  const vuoto = (): Record<Esito4, number> => ({ 'SÌ': 0, NO: 0, ASTENUTO: 0, 'NON HA VOTATO': 0 });
  const perVoto: Record<Esito4, { m: Membro; voto: VotoEspresso }[]> = { 'SÌ': [], NO: [], ASTENUTO: [], 'NON HA VOTATO': [] };
  if (i < 0) return { perVoto, perGruppo: [] as { gruppo: GruppoInfo; conta: Record<Esito4, number> }[] };
  const contaGruppo = new Map<string, Record<Esito4, number>>();
  for (const m of membriDi('senato')) {
    const voto = leggiLettera(m.voti?.[i]);
    if (!voto) continue;
    const e = esito4(voto);
    perVoto[e].push({ m, voto });
    const g = baseDi(m.gruppo);
    if (!contaGruppo.has(g)) contaGruppo.set(g, vuoto());
    contaGruppo.get(g)![e]++;
  }
  const perGruppo = gruppiDi('senato').map((g) => ({ gruppo: g, conta: contaGruppo.get(g.nome) ?? vuoto() }));
  return { perVoto, perGruppo };
}

/** "Voto finale", "Voto di fiducia"… */
export const nomeVoto = (v: VotoFinale) => (v.tipo === 'fiducia' ? 'Voto di fiducia' : v.tipo === 'sfiducia' ? 'Mozione di sfiducia' : 'Voto finale');
export const approvato = (v: { esito: string }) => /approv/i.test(v.esito) && !/non approv/i.test(v.esito);

/** Data in italiano. Le date senza ora ("2026-12-23") restano lo stesso giorno in ogni fuso orario. */
export const dataIt = (iso: string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('it-IT', iso.length === 10 ? { ...opts, timeZone: 'UTC' } : opts);
};
/** "87,3%" */
export const perc = (x: number, decimali = 1) => `${x.toFixed(decimali).replace('.', ',')}%`;

export const normalizza = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
