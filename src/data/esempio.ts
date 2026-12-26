// DATI DI ESEMPIO.
// Servono solo a vedere l'app funzionare: nella fase 3 verranno sostituiti
// dai dati ufficiali di Camera e Senato, aggiornati in automatico.

export type Voto = 'SÌ' | 'NO' | 'ASTENUTO' | 'ASSENTE';

export type Gruppo = { id: number; nome: string; quota: number };

// quota = percentuale dei seggi (la somma fa 100)
export const GRUPPI: Gruppo[] = [
  { id: 0, nome: 'Gruppo A', quota: 30 },
  { id: 1, nome: 'Gruppo B', quota: 20 },
  { id: 2, nome: 'Gruppo C', quota: 16 },
  { id: 3, nome: 'Gruppo D', quota: 14 },
  { id: 4, nome: 'Gruppo E', quota: 10 },
  { id: 5, nome: 'Gruppo F', quota: 10 },
];

export const CAMERE = {
  camera: { totale: 400, chi: 'deputati', perPallino: 4, maggioranza: 236, donne: '33%' },
  senato: { totale: 200, chi: 'senatori elettivi', perPallino: 2, maggioranza: 118, donne: '35%' },
};

export type Parlamentare = {
  id: string;
  iniziali: string;
  nome: string;
  ruolo: string;
  camera: 'camera' | 'senato';
  gruppo: number;
  regione: string;
  presenze: number;
  missioni: number;
  assenze: number;
};

export const PARLAMENTARI: Parlamentare[] = [
  { id: 'p1', iniziali: 'NC', nome: 'Nome Cognome', ruolo: 'Deputato', camera: 'camera', gruppo: 0, regione: 'Campania', presenze: 82, missioni: 10, assenze: 8 },
  { id: 'p2', iniziali: 'MR', nome: 'Nome Cognome', ruolo: 'Deputata', camera: 'camera', gruppo: 2, regione: 'Lombardia', presenze: 91, missioni: 4, assenze: 5 },
  { id: 'p3', iniziali: 'AB', nome: 'Nome Cognome', ruolo: 'Deputato', camera: 'camera', gruppo: 1, regione: 'Lazio', presenze: 91, missioni: 2, assenze: 7 },
  { id: 'p4', iniziali: 'LP', nome: 'Nome Cognome', ruolo: 'Deputata', camera: 'camera', gruppo: 3, regione: 'Sicilia', presenze: 88, missioni: 5, assenze: 7 },
  { id: 'p5', iniziali: 'GF', nome: 'Nome Cognome', ruolo: 'Deputato', camera: 'camera', gruppo: 4, regione: 'Veneto', presenze: 85, missioni: 3, assenze: 12 },
  { id: 'p6', iniziali: 'SD', nome: 'Nome Cognome', ruolo: 'Senatrice', camera: 'senato', gruppo: 2, regione: 'Campania', presenze: 89, missioni: 6, assenze: 5 },
  { id: 'p7', iniziali: 'RT', nome: 'Nome Cognome', ruolo: 'Senatore', camera: 'senato', gruppo: 0, regione: 'Piemonte', presenze: 93, missioni: 3, assenze: 4 },
  { id: 'p8', iniziali: 'EV', nome: 'Nome Cognome', ruolo: 'Senatrice', camera: 'senato', gruppo: 5, regione: 'Puglia', presenze: 79, missioni: 8, assenze: 13 },
];

export const trovaParlamentare = (id?: string) => PARLAMENTARI.find((p) => p.id === id) ?? PARLAMENTARI[0];

export const SCHEDA = {
  fatti: [
    ['Nato a', '[Città], [anno]'],
    ['Professione', '[Professione]'],
    ['Partito', '[Partito]'],
    ['Legislature', '2 (XVIII e XIX)'],
    ['Titolo di studio', '[Laurea]'],
  ],
  incarichi: ['Commissione Bilancio · membro', 'Giunta per le elezioni', "Delegazione Consiglio d'Europa"],
  voti: [
    { titolo: 'Disegno di legge di esempio', meta: 'Voto finale · 15 dic', voto: 'SÌ' as Voto },
    { titolo: 'Mozione di esempio', meta: 'Aula · 11 dic', voto: 'NO' as Voto },
    { titolo: 'Emendamento di esempio', meta: 'Aula · 10 dic', voto: 'ASTENUTO' as Voto },
    { titolo: 'Decreto legge di esempio', meta: 'Fiducia · 4 dic', voto: 'ASSENTE' as Voto },
    { titolo: 'Ordine del giorno di esempio', meta: 'Aula · 2 dic', voto: 'SÌ' as Voto },
  ],
  attivita: [
    { valore: '12', label: 'Proposte di legge', sub: '4 come primo firmatario' },
    { valore: '37', label: 'Interventi', sub: 'in Aula e in commissione' },
    { valore: '21', label: 'Emendamenti', sub: 'presentati' },
    { valore: '3%', label: 'Voti diversi', sub: 'dal suo gruppo' },
  ],
  proposte: [
    { titolo: 'Proposta di legge di esempio', meta: 'Primo firmatario · 3 dic', stato: 'IN COMMISSIONE' },
    { titolo: 'Seconda proposta di esempio', meta: 'Cofirmatario · 14 ott', stato: 'APPROVATA' },
  ],
};

export const TAPPE = ['Proposta', 'Commissione', 'Camera', 'Senato', 'Legge'];

export type Legge = { id: string; tipo: string; titolo: string; tappa: number; stato: string };
export const LEGGI: Legge[] = [
  { id: 'l1', tipo: 'DISEGNO DI LEGGE', titolo: 'Disegno di legge di esempio', tappa: 2, stato: 'Approvato alla Camera · ora al Senato' },
  { id: 'l2', tipo: 'PROPOSTA DI LEGGE', titolo: 'Proposta di legge di esempio', tappa: 1, stato: 'In commissione' },
  { id: 'l3', tipo: 'DECRETO LEGGE', titolo: 'Decreto legge di esempio', tappa: 3, stato: 'Da convertire entro 60 giorni' },
];
export const trovaLegge = (id?: string) => LEGGI.find((l) => l.id === id) ?? LEGGI[0];

export const AGENDA = [
  { giorno: 'MER', num: '16', titolo: 'Aula della Camera', sub: 'Votazione finale · ore 15:00', tag: 'CAMERA' },
  { giorno: 'GIO', num: '17', titolo: 'Consiglio dei ministri', sub: 'Ordine del giorno da pubblicare', tag: 'GOVERNO' },
  { giorno: 'VEN', num: '18', titolo: 'Aula del Senato', sub: 'Discussione generale · ore 9:30', tag: 'SENATO' },
];

export const NOTIZIE = [
  { fonte: '[TESTATA]', quando: '3 minuti fa', titolo: "Titolo della notizia, con il link all'articolo originale", categoria: 'Parlamento' },
  { fonte: '[TESTATA]', quando: '1 ora fa', titolo: 'Seconda notizia del giorno', categoria: 'Governo' },
  { fonte: '[TESTATA]', quando: '2 ore fa', titolo: 'Una notizia che arriva da Bruxelles', categoria: 'Europa' },
];

// Le frasi vengono dalla parte 2 del test di Politeca (posizioni-partiti.md).
export const DOMANDE_TEST = [
  { tema: 'LAVORO', testo: "Serve un salario minimo fissato per legge, per esempio 9 euro lordi l'ora." },
  { tema: 'TASSE', testo: 'In Italia bisogna introdurre una tassa sui grandi patrimoni (patrimoniale).' },
  { tema: 'ISTITUZIONI', testo: 'Il Presidente del Consiglio dovrebbe essere eletto direttamente dai cittadini.' },
  { tema: 'ENERGIA', testo: "L'Italia dovrebbe tornare a produrre energia nucleare." },
  { tema: 'EUROPA', testo: "L'Unione Europea dovrebbe avere un esercito comune." },
];
export const RISPOSTE = ["Molto d'accordo", "D'accordo", 'Neutrale', 'In disaccordo', 'Molto in disaccordo'];

export const MINISTRI = [
  { iniziali: 'MR', ruolo: 'Economia e finanze' },
  { iniziali: 'AB', ruolo: 'Interno' },
  { iniziali: 'LP', ruolo: 'Istruzione e merito' },
  { iniziali: 'GF', ruolo: 'Salute' },
];

export const SONDAGGI = [
  { nome: 'Partito A', valore: 28.0 },
  { nome: 'Partito B', valore: 22.5 },
  { nome: 'Partito C', valore: 12.4 },
  { nome: 'Partito D', valore: 8.9 },
  { nome: 'Partito E', valore: 6.3 },
  { nome: 'Altri', valore: 21.9 },
];
