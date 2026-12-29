// "Cosa cambia per te": spiegazioni semplici delle leggi più importanti.
// Scritte a mano e verificate su fonti ufficiali e grandi testate (link in "fonti").
// Ogni spiegazione si aggancia alla legge con il suo codice ("ddl") e, in più, con il numero del decreto nel titolo ("cerca").
// Regola del canale: niente opinioni nostre. Nel "dibattito" riportiamo, con lo stesso spazio,
// gli argomenti di chi è a favore e di chi è contrario.

import { trovaLegge, votiDellaLegge } from '@/data/parlamento';
import brevi from './brevi.json';

export type Spiegazione = {
  id: string;
  ddl: string; // codice della legge nei dati del Senato
  cerca?: RegExp;
  titolo: string;
  stato: 'È LEGGE' | 'IN PARLAMENTO'; // com'era quando abbiamo scritto; se i dati dicono altro, vale quello dei dati
  inBreve: string;
  punti: string[];
  perTe?: string;
  dibattito?: { favore: string; contro: string };
  aggiornata: string; // data in cui abbiamo controllato le fonti
  fonti: { nome: string; url: string }[];
};

export const SPIEGAZIONI: Spiegazione[] = [
  {
    id: 'manovra-2027',
    ddl: '55761',
    cerca: /bilancio di previsione dello Stato per l'anno finanziario 2027|legge di bilancio 2027/i,
    titolo: 'Legge di bilancio 2027 (la "manovra")',
    stato: 'È LEGGE',
    inBreve: "È la legge con cui ogni anno lo Stato decide come prendere e spendere i soldi dell'anno dopo. Quella per il 2027 vale circa 26 miliardi. La Camera l'ha approvata il 22 dicembre, il Senato ha dato l'ultimo sì il 29 senza cambiarla. Vale dal 1° gennaio 2027.",
    punti: [
      "Irpef: solo per il 2027, la parte di reddito tra 50 e 55 mila euro è tassata al 33% invece che al 43%. Il risparmio massimo è di 500 euro.",
      'Bollo auto: dal 2027 non si paga per un solo veicolo a persona, fino a 80 kW (benzina, diesel o ibrido).',
      'Under 30: chi firma il primo contratto a tempo indeterminato paga l\'Irpef sul 70% dello stipendio, entro 40 mila euro.',
      'Pensioni: in via sperimentale può andare in pensione chi entro il 2026 ha compiuto 64 anni e ha 39 anni di contributi (38 per le donne), con l\'assegno calcolato sui contributi versati.',
      'Edilizia: chi ha una vecchia domanda di condono del 1985, 1994 o 2003 ancora in sospeso può chiedere al Comune di chiuderla. Non è un condono nuovo.',
    ],
    perTe: 'Se hai meno di 30 anni e stai per firmare il primo contratto stabile, o se in casa c\'è un\'auto piccola, sono le due novità che potresti notare di più.',
    dibattito: {
      favore: 'Per la maggioranza la manovra abbassa le tasse a lavoratori e famiglie tenendo in ordine i conti pubblici.',
      contro: 'Per le opposizioni sono misure pensate per le elezioni, con troppo poco per salari e sanità; criticano anche la parte sul condono.',
    },
    aggiornata: '2026-12-29',
    fonti: [
      { nome: 'Lentepubblica, il voto del Senato e le misure', url: 'https://lentepubblica.it/contabilita-bilancio-tasse-tributi/legge-di-bilancio-2027-approvata-senato/' },
      { nome: 'TGcom24, le misure approvate dalla Camera', url: 'https://www.tgcom24.mediaset.it/politica/manovra-2027-via-libera-camera-misure_120415868-202602k.shtml' },
      { nome: 'Sky TG24, il voto alla Camera', url: 'https://tg24.sky.it/politica/2026/12/22/legge-di-bilancio-voto-camera-oggi-diretta' },
    ],
  },
  {
    id: 'decreto-sicurezza-minori-2026',
    ddl: '55733',
    cerca: /decreto-legge 22 ottobre 2026, n\. 190/i,
    titolo: 'Decreto sicurezza e criminalità minorile',
    stato: 'È LEGGE',
    inBreve: "Un decreto del Governo di ottobre 2026 su reati commessi dai ragazzi, violenze ai cortei e social. È diventato legge il 16 dicembre, quando il Senato lo ha approvato con il voto di fiducia.",
    punti: [
      'Social: un account personale solo dai 15 anni; dai 13 si può con un account collegato a quello di un genitore. Non vale da subito: servono prima la notifica all\'Unione europea e le regole dell\'Agcom.',
      'Tra i 14 e i 18 anni si presume che un ragazzo sia capace di capire cosa fa: in caso di reato, è la difesa a dover dimostrare il contrario.',
      'Se un minorenne commette certi reati, i genitori possono ricevere una multa da 500 a 1.000 euro, a meno che dimostrino di non aver potuto impedirlo.',
      'Nasce un reato per le violenze commesse in gruppo, da almeno cinque persone: da 2 a 7 anni di carcere.',
      'Chi ferisce un agente in servizio viene perseguito anche senza denuncia.',
    ],
    perTe: 'Riguarda chi ha tra 13 e 18 anni, le famiglie e chi partecipa a manifestazioni pubbliche.',
    dibattito: {
      favore: 'Per il Governo servono regole più severe per fermare la violenza giovanile e gli scontri in piazza, e per proteggere i più piccoli online.',
      contro: "Per le opposizioni e una parte dei giuristi le pene da sole non bastano: servirebbero più risorse per la prevenzione e l'educazione.",
    },
    aggiornata: '2026-12-26',
    fonti: [
      { nome: 'Camera dei deputati, dossier', url: 'https://temi.camera.it/leg19/temi/d-l-190-2026-disposizioni-urgenti-in-materia-di-sicurezza-pubblica-e-contrasto-alla-criminalit-minorile-1.html' },
      { nome: 'Il Sole 24 Ore, NT+ Diritto', url: 'https://ntplusdiritto.ilsole24ore.com/art/decreto-cortei-e-legge-novita-dall-arresto-differito-violenza-organizzata-AJ0UhpnC' },
    ],
  },
  {
    id: 'caregiver',
    ddl: '55153',
    titolo: 'Legge sui caregiver familiari',
    stato: 'È LEGGE',
    inBreve: 'Il caregiver familiare è chi si prende cura ogni giorno di un parente non autosufficiente. Questa legge, approvata in via definitiva dal Senato il 23 dicembre 2026, lo riconosce per la prima volta con un contributo economico.',
    punti: [
      'Chi vive con la persona assistita e se ne occupa per almeno 91 ore a settimana può ricevere fino a 400 euro al mese.',
      'Servono altri requisiti: nessun lavoro (o un reddito fino a 3.000 euro lordi l\'anno) e un ISEE fino a 25.000 euro.',
      'Ci sono tutele anche per chi studia o lavora, per esempio su lavoro agile e part-time.',
    ],
    perTe: 'Se in famiglia qualcuno assiste ogni giorno un nonno o un parente con disabilità grave, vale la pena controllare i requisiti.',
    dibattito: {
      favore: 'Per il Governo è un riconoscimento atteso da anni, con fondi certi.',
      contro: 'Per le opposizioni, che hanno votato no, e per diverse associazioni i requisiti sono così stretti che ne resta fuori la gran parte dei caregiver.',
    },
    aggiornata: '2026-12-26',
    fonti: [
      { nome: 'Il Fatto Quotidiano, il voto del Senato', url: 'https://www.ilfattoquotidiano.it/2026/12/23/ddl-caregiver-approvato-senato-notizie/8612094/' },
      { nome: 'Informazione Fiscale', url: 'https://www.informazionefiscale.it/Bonus-400-euro-DdL-caregiver-novita' },
    ],
  },
  {
    id: 'inno-costituzione',
    ddl: '55387',
    titolo: "L'inno di Mameli in Costituzione",
    stato: 'IN PARLAMENTO',
    inBreve: "Una proposta per scrivere nella Costituzione, accanto al Tricolore, che l'inno d'Italia è il \"Canto degli Italiani\". Il Senato l'ha approvata il 17 dicembre 2026 all'unanimità, con 108 sì: è il primo dei quattro voti necessari.",
    punti: [
      "Si modifica l'articolo 12 della Costituzione, quello sulla bandiera.",
      "L'inno è già ufficiale per legge dal 2017: la proposta lo porta nella Costituzione.",
      'Per cambiare la Costituzione servono due voti in ciascuna Camera, con almeno tre mesi tra il primo e il secondo (articolo 138). Ora tocca alla Camera.',
    ],
    perTe: 'Non cambia nulla nella vita di tutti i giorni: è una scelta simbolica. Ma è un buon esempio di quanto sia lungo cambiare la Costituzione.',
    aggiornata: '2026-12-26',
    fonti: [
      { nome: 'AGI, il voto del Senato', url: 'https://www.agi.it/politica/news/2026-12-17/inno-nazionale-costituzione-senato-40459825/' },
      { nome: 'Costituzione, art. 138', url: 'https://www.senato.it/istituzione/la-costituzione/parte-ii/titolo-vi/sezione-ii/articolo-138' },
    ],
  },
  {
    id: 'decreto-scuola-2026',
    ddl: '55686',
    cerca: /decreto-legge 30 settembre 2026, n\. 170/i,
    titolo: 'Decreto scuola',
    stato: 'È LEGGE',
    inBreve: 'Un decreto del Governo con nuove regole per la scuola, dalle classi alle assunzioni dei docenti. La Camera lo ha approvato in via definitiva il 26 novembre 2026.',
    punti: [
      "Dall'anno scolastico 2027/2028, nelle classi prime gli alunni stranieri che non hanno certi requisiti di permanenza in Italia non possono superare il 30%.",
      'A scuola è vietato entrare con il volto coperto (per esempio burqa o niqab), salvo eccezioni.',
      'Il latino diventa una materia facoltativa dalla seconda media.',
      'I libri digitali devono costare almeno il 50% in meno di quelli di carta.',
      'Cambiano alcune regole per il sostegno agli studenti con disabilità (il PEI) e per assumere i docenti precari.',
    ],
    perTe: 'Se vai a scuola o hai fratelli più piccoli, le novità più vicine sono i libri digitali scontati e, dal 2027, come si formano le classi prime.',
    dibattito: {
      favore: "Per il Governo sono regole che aiutano l'integrazione e mettono tutti gli studenti nelle condizioni di partire alla pari.",
      contro: 'Per le opposizioni e parte dei sindacati della scuola il tetto e il divieto rischiano di creare problemi organizzativi e non affrontano le vere difficoltà delle scuole.',
    },
    aggiornata: '2026-12-26',
    fonti: [
      { nome: 'Gazzetta Ufficiale, D.L. 170/2026', url: 'https://www.gazzettaufficiale.it/eli/id/2026/09/30/26G00190/SG' },
      { nome: 'Geopop, cosa prevede', url: 'https://www.geopop.it/approvato-decreto-scuola-170-2026-tetto-stranieri-niqab-cosa-prevede-quando/' },
    ],
  },
  {
    id: 'ex-ilva-2026',
    ddl: '55717',
    cerca: /decreto-legge 16 ottobre 2026, n\. 185/i,
    titolo: 'Decreto ex Ilva',
    stato: 'È LEGGE',
    inBreve: "Misure per i lavoratori dell'acciaieria ex Ilva di Taranto e delle aziende che lavorano per lei (l'indotto). È legge dal 10 dicembre 2026.",
    punti: [
      'Chi lavora nell\'indotto riceve un\'integrazione dello stipendio dal 1° ottobre 2026 al 30 giugno 2027.',
      'Viene integrata la cassa integrazione dei dipendenti di Acciaierie d\'Italia.',
      'Le aziende che assumono ex lavoratori dell\'Ilva ricevono incentivi.',
      'Il piano di investimenti si allarga a tutta la provincia di Taranto.',
    ],
    perTe: "Riguarda migliaia di famiglie del Tarantino e il futuro della più grande acciaieria d'Italia.",
    aggiornata: '2026-12-26',
    fonti: [
      { nome: 'Camera dei deputati, dossier', url: 'https://temi.camera.it/leg19/temi/dl-185-2026-misure-urgenti-a-sostegno-dei-lavoratori-dell-ex-ilva-e-dell-indotto-e-per-il-rilancio-industriale-del-territorio.html' },
      { nome: 'INPS', url: 'https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.10.crisi-industriali-nuove-tutele-e-incentivi-per-le-assunzioni.html' },
    ],
  },
];

/**
 * Spiegazione breve di ogni legge in corso (src/data/brevi.json). "f" dice su cosa si basa:
 * il testo ufficiale del Senato, i documenti della Camera oppure solo il titolo ufficiale.
 */
export type Breve = { b: string; c: string; p: string[]; f: 'testo' | 'camera' | 'titolo' };
const BREVI = brevi.leggi as unknown as Record<string, Breve>;
export const BREVI_AL = brevi.aggiornata;
export const breveDi = (ddl?: string | null): Breve | undefined => (ddl ? BREVI[ddl] : undefined);
/** La frase che riassume una legge, per gli elenchi: dalla spiegazione completa o da quella breve. */
export const inBreveDi = (ddl?: string | null) => SPIEGAZIONI.find((x) => x.ddl === ddl)?.inBreve ?? breveDi(ddl)?.b ?? null;

export const trovaSpiegazione = (id?: string) => SPIEGAZIONI.find((x) => x.id === id);

/** La spiegazione di una legge: prima per codice, poi per numero del decreto nel titolo. */
export const spiegazioneDi = (ddl: string | null | undefined, ...testi: (string | null | undefined)[]) => {
  const t = testi.filter(Boolean).join(' ');
  return SPIEGAZIONI.find((x) => x.ddl === ddl) ?? SPIEGAZIONI.find((x) => x.cerca?.test(t));
};

/** Il nome semplice di una legge spiegata da noi; per le altre il titolo dei dati. */
export const titoloSemplice = (ddl: string | null | undefined, titolo: string) => SPIEGAZIONI.find((x) => x.ddl === ddl)?.titolo ?? titolo;

/** Una frase che si capisce al volo: il nome dato da noi, il titolo se è già corto, altrimenti la spiegazione breve. */
export const fraseChiara = (ddl: string | null | undefined, titolo: string) =>
  SPIEGAZIONI.find((x) => x.ddl === ddl)?.titolo ?? (titolo.length <= 48 ? titolo : breveDi(ddl)?.b.replace(/\.$/, '') ?? titolo);

/** Lo stato vero, preso dai dati se la legge è tra quelle in movimento. */
export const statoSpiegazione = (sp: Spiegazione) => {
  const l = trovaLegge(sp.ddl);
  return l ? (l.tappa === 4 ? 'È LEGGE' : 'IN PARLAMENTO') : sp.stato;
};
export const votoSpiegazione = (sp: Spiegazione) => votiDellaLegge(sp.ddl)[0];
