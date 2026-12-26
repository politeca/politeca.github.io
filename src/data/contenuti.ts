// Contenuti scritti da Politeca: glossario, quiz, sondaggi ed elezioni.
// Glossario e quiz: regole stabili, con l'articolo della Costituzione quando c'è.
// Sondaggi ed elezioni: dati con fonte e data, da aggiornare a mano finché non arriva il server.

export type Voce = { parola: string; definizione: string; fonte?: string };

export const GLOSSARIO: Voce[] = [
  { parola: 'Bicameralismo perfetto', definizione: "Camera e Senato hanno gli stessi poteri: una legge passa solo se entrambi approvano lo stesso identico testo. Se una Camera cambia anche una virgola, il testo torna all'altra (la cosiddetta navetta).", fonte: 'Costituzione, art. 70' },
  { parola: 'Camera dei deputati', definizione: 'Uno dei due rami del Parlamento. Dal 2022 ha 400 deputati, eletti per cinque anni.', fonte: 'Costituzione, art. 56' },
  { parola: 'Senato della Repubblica', definizione: "L'altro ramo del Parlamento. Dal 2022 ha 200 senatori eletti, più i senatori a vita.", fonte: 'Costituzione, art. 57' },
  { parola: 'Senatore a vita', definizione: 'Sono senatori a vita gli ex Presidenti della Repubblica e fino a cinque cittadini nominati dal Presidente della Repubblica per altissimi meriti.', fonte: 'Costituzione, art. 59' },
  { parola: 'Legislatura', definizione: 'Il periodo in cui resta in carica un Parlamento: cinque anni, salvo scioglimento anticipato. Quella attuale è la XIX, iniziata il 13 ottobre 2022.', fonte: 'Costituzione, art. 60' },
  { parola: 'Gruppo parlamentare', definizione: "L'insieme dei parlamentari che fanno riferimento allo stesso partito o alla stessa area. Chi non entra in nessun gruppo finisce nel Gruppo misto." },
  { parola: 'Gruppo misto', definizione: 'Il gruppo che raccoglie i parlamentari che non aderiscono a nessun altro gruppo. Al suo interno possono esserci "componenti politiche" più piccole.' },
  { parola: 'Commissione parlamentare', definizione: 'Un gruppo ristretto di parlamentari specializzato su un tema (bilancio, giustizia, esteri…). Esamina le leggi prima che arrivino in Aula e a volte può approvarle da sola.', fonte: 'Costituzione, art. 72' },
  { parola: 'Aula (Assemblea)', definizione: 'La riunione di tutti i membri di una Camera. È lì che si votano le leggi in modo definitivo.' },
  { parola: 'Disegno di legge (ddl)', definizione: 'Un testo di legge presentato per essere discusso e votato. Al Senato si chiamano tutti così; alla Camera si parla di "proposta di legge" quando la presentano i parlamentari.' },
  { parola: 'Emendamento', definizione: 'Una proposta di modifica a un testo di legge: aggiunge, toglie o cambia una parte. Si vota prima del testo intero.' },
  { parola: 'Decreto-legge', definizione: "Un atto del Governo che vale subito come una legge, ma solo in casi straordinari di necessità e urgenza. Il Parlamento deve convertirlo in legge entro 60 giorni, altrimenti perde efficacia dall'inizio.", fonte: 'Costituzione, art. 77' },
  { parola: 'Decreto legislativo', definizione: 'Una legge scritta dal Governo su delega del Parlamento, che con una "legge delega" fissa principi, criteri e tempi.', fonte: 'Costituzione, art. 76' },
  { parola: 'Legge di bilancio (manovra)', definizione: "La legge che decide entrate e spese dello Stato per l'anno successivo. Va approvata entro il 31 dicembre; se non succede, scatta l'esercizio provvisorio.", fonte: 'Costituzione, art. 81' },
  { parola: 'Fiducia', definizione: "Il Governo, per restare in carica, deve avere la fiducia di entrambe le Camere. Appena nato, si presenta in Parlamento entro dieci giorni per ottenerla.", fonte: 'Costituzione, art. 94' },
  { parola: 'Questione di fiducia', definizione: "Il Governo lega la propria sopravvivenza all'approvazione di un testo: se il voto va male, deve dimettersi. Serve anche ad accelerare, perché fa decadere gli emendamenti." },
  { parola: 'Mozione di sfiducia', definizione: 'La richiesta di far cadere il Governo. Deve essere firmata da almeno un decimo dei componenti di una Camera e non può essere votata prima di tre giorni.', fonte: 'Costituzione, art. 94' },
  { parola: 'Numero legale', definizione: 'Il numero minimo di presenti perché un voto sia valido: la maggioranza dei componenti della Camera.', fonte: 'Costituzione, art. 64' },
  { parola: 'Maggioranza e opposizione', definizione: "La maggioranza è l'insieme dei parlamentari che sostengono il Governo; l'opposizione è chi non lo sostiene e ne controlla l'operato." },
  { parola: 'Ostruzionismo', definizione: "Tecniche per rallentare l'approvazione di una legge: tantissimi emendamenti, interventi lunghissimi, richieste di verifica del numero legale." },
  { parola: 'Interrogazione', definizione: 'Una domanda scritta o orale che un parlamentare rivolge al Governo per sapere se un fatto è vero e cosa intende fare.' },
  { parola: 'Question time', definizione: 'Le sedute in cui i ministri rispondono in diretta, in pochi minuti, alle domande dei parlamentari.' },
  { parola: 'Missione (parlamentare)', definizione: "L'assenza giustificata di un parlamentare impegnato in attività istituzionali, per esempio come membro del Governo. Nelle statistiche di presenza è separata dalle assenze." },
  { parola: 'Consiglio dei ministri', definizione: 'La riunione del Presidente del Consiglio e dei ministri: lì il Governo approva decreti, disegni di legge e nomine.', fonte: 'Costituzione, art. 92' },
  { parola: 'Ministro senza portafoglio', definizione: 'Un ministro che non guida un ministero con un proprio bilancio, ma si occupa di un tema (per esempio sport o riforme) con il supporto della Presidenza del Consiglio.' },
  { parola: 'Sottosegretario', definizione: 'Un membro del Governo che aiuta un ministro o il Presidente del Consiglio su compiti specifici. Il viceministro è un sottosegretario con più deleghe.' },
  { parola: 'Presidente del Consiglio', definizione: 'Il capo del Governo. Viene nominato dal Presidente della Repubblica, che su sua proposta nomina anche i ministri. Non è eletto direttamente dai cittadini.', fonte: 'Costituzione, art. 92' },
  { parola: 'Presidente della Repubblica', definizione: "Il capo dello Stato. Lo elegge il Parlamento in seduta comune, con tre delegati per ogni Regione (uno per la Valle d'Aosta). Resta in carica sette anni.", fonte: 'Costituzione, artt. 83 e 85' },
  { parola: 'Referendum abrogativo', definizione: 'I cittadini votano per cancellare in tutto o in parte una legge. Lo chiedono 500.000 elettori o cinque Consigli regionali. È valido solo se vota la maggioranza degli aventi diritto.', fonte: 'Costituzione, art. 75' },
  { parola: 'Referendum costituzionale', definizione: 'Si vota per confermare o respingere una modifica della Costituzione approvata senza la maggioranza dei due terzi. Non serve un quorum: vince chi prende più voti.', fonte: 'Costituzione, art. 138' },
  { parola: 'Revisione costituzionale', definizione: 'Per cambiare la Costituzione servono due voti in ciascuna Camera, a distanza di almeno tre mesi, e nella seconda votazione la maggioranza assoluta.', fonte: 'Costituzione, art. 138' },
  { parola: 'Immunità parlamentare', definizione: 'I parlamentari non possono essere perseguiti per le opinioni espresse e i voti dati nel loro lavoro; per arresti, perquisizioni e intercettazioni serve l\'autorizzazione della loro Camera.', fonte: 'Costituzione, art. 68' },
  { parola: 'Corte costituzionale', definizione: 'Controlla che le leggi rispettino la Costituzione. È composta da 15 giudici: un terzo nominati dal Presidente della Repubblica, un terzo dal Parlamento, un terzo dalle magistrature.', fonte: 'Costituzione, art. 135' },
  { parola: 'Collegio uninominale', definizione: 'Una zona elettorale in cui si elegge un solo parlamentare: vince il candidato che prende più voti.' },
  { parola: 'Collegio plurinominale', definizione: 'Una zona elettorale in cui si eleggono più parlamentari, divisi tra le liste in proporzione ai voti.' },
  { parola: 'Ballottaggio', definizione: 'Il secondo turno tra i due candidati più votati. Si usa per esempio per eleggere i sindaci dei comuni sopra i 15.000 abitanti, se nessuno supera il 50% al primo turno.' },
  { parola: 'Sondaggio', definizione: 'Una stima delle opinioni fatta intervistando un campione di persone. Ha sempre un margine di errore e nei 15 giorni prima del voto non si può pubblicare.' },
];

export type Domanda = { domanda: string; opzioni: string[]; giusta: number; spiegazione: string };

export const QUIZ: { titolo: string; quante: number; domande: Domanda[] } = {
  titolo: 'Quanto ne sai del Parlamento?',
  quante: 8, // domande per partita, scelte a caso da quelle qui sotto
  domande: [
    { domanda: 'Quanti deputati ci sono alla Camera?', opzioni: ['630', '400', '315', '200'], giusta: 1, spiegazione: 'Dalla riforma del 2020, in vigore dal 2022, sono 400 (prima erano 630).' },
    { domanda: 'Quanti senatori vengono eletti?', opzioni: ['315', '100', '200', '400'], giusta: 2, spiegazione: 'Sono 200 senatori eletti (prima 315). A questi si aggiungono i senatori a vita.' },
    { domanda: 'Entro quanti giorni il Parlamento deve convertire un decreto-legge?', opzioni: ['30 giorni', '60 giorni', '90 giorni', 'Un anno'], giusta: 1, spiegazione: 'Se non viene convertito entro 60 giorni, il decreto perde efficacia dall\'inizio (art. 77).' },
    { domanda: 'Quanto dura una legislatura?', opzioni: ['4 anni', '5 anni', '6 anni', '7 anni'], giusta: 1, spiegazione: 'Cinque anni, salvo scioglimento anticipato delle Camere (art. 60).' },
    { domanda: 'Chi nomina il Presidente del Consiglio?', opzioni: ['I cittadini con il voto', 'Il Parlamento in seduta comune', 'Il Presidente della Repubblica', 'Il partito più votato'], giusta: 2, spiegazione: 'Lo nomina il Presidente della Repubblica (art. 92); poi il Governo deve ottenere la fiducia delle Camere.' },
    { domanda: 'Per quanti anni resta in carica il Presidente della Repubblica?', opzioni: ['5', '6', '7', '9'], giusta: 2, spiegazione: 'Sette anni (art. 85), più di una legislatura.' },
    { domanda: 'Quando è valido un referendum abrogativo?', opzioni: ['Sempre', 'Se vota la maggioranza degli aventi diritto', 'Se vota almeno il 30%', 'Se lo approva il Parlamento'], giusta: 1, spiegazione: 'Serve il quorum: deve votare la maggioranza degli aventi diritto (art. 75).' },
    { domanda: 'Cosa vuol dire "bicameralismo perfetto"?', opzioni: ['Che il Senato conta più della Camera', 'Che le due Camere devono approvare lo stesso testo', 'Che si vota in due giorni', 'Che ci sono due Governi'], giusta: 1, spiegazione: 'Camera e Senato hanno gli stessi poteri: una legge deve essere approvata da entrambe nello stesso identico testo.' },
    { domanda: 'Quanti giudici ha la Corte costituzionale?', opzioni: ['9', '12', '15', '21'], giusta: 2, spiegazione: 'Sono 15: un terzo nominati dal Presidente della Repubblica, un terzo dal Parlamento, un terzo dalle magistrature (art. 135).' },
    { domanda: 'Entro quando va approvata la legge di bilancio?', opzioni: ['30 giugno', '1° ottobre', '15 novembre', '31 dicembre'], giusta: 3, spiegazione: "Entro il 31 dicembre. Se non succede scatta l'esercizio provvisorio, cioè lo Stato spende un mese alla volta (art. 81)." },
    { domanda: 'Quante votazioni servono per cambiare la Costituzione?', opzioni: ['Una per Camera', 'Due per Camera', 'Una sola, tutti insieme', 'Tre per Camera'], giusta: 1, spiegazione: 'Due in ciascuna Camera, con almeno tre mesi tra la prima e la seconda (art. 138).' },
    { domanda: 'Quante firme servono per chiedere un referendum abrogativo?', opzioni: ['50.000', '100.000', '500.000', '1.000.000'], giusta: 2, spiegazione: 'Servono 500.000 elettori oppure cinque Consigli regionali (art. 75).' },
    { domanda: 'Chi scioglie le Camere?', opzioni: ['Il Presidente del Consiglio', 'Il Presidente della Repubblica', 'La Corte costituzionale', 'Il Presidente del Senato'], giusta: 1, spiegazione: 'Il Presidente della Repubblica, dopo aver sentito i Presidenti delle due Camere (art. 88).' },
    { domanda: 'Che cosa succede se il Governo perde un voto di fiducia?', opzioni: ['Niente', 'Si rivota dopo un mese', 'Deve dimettersi', 'Paga una multa'], giusta: 2, spiegazione: 'Senza la fiducia di una delle due Camere il Governo deve dimettersi (art. 94).' },
    { domanda: "Quanti eurodeputati elegge l'Italia?", opzioni: ['50', '76', '100', '120'], giusta: 1, spiegazione: "Sono 76 su 720. Li eleggiamo ogni cinque anni." },
    { domanda: 'Quanti anni bisogna avere per essere eletti senatori?', opzioni: ['18', '25', '30', '40'], giusta: 3, spiegazione: 'Quaranta (art. 58). Per diventare deputati ne bastano 25 (art. 56).' },
  ],
};

// Sondaggi: Supermedia YouTrend per AGI del 17 dicembre 2026, l'ultima dell'anno.
// Da aggiornare a mano: ogni volta controllare i numeri sulla pagina di AGI (link).
export const SONDAGGI = {
  fonte: 'Supermedia YouTrend per AGI',
  data: '2026-12-17',
  periodo: 'sondaggi dal 3 al 16 dicembre 2026',
  confronto: 'del 3 dicembre',
  istituti: 'EMG, Ixè, Noto, Only Numbers, SWG, Tecnè, YouTrend',
  link: 'https://www.agi.it/politica/news/2026-12-17/supermedia-agi-youtrend-sondaggi-40457644/',
  partiti: [
    { nome: "Fratelli d'Italia", valore: 27.5, variazione: 0 },
    { nome: 'Partito Democratico', valore: 20.2, variazione: 0 },
    { nome: 'Movimento 5 Stelle', valore: 12.9, variazione: -0.5 },
    { nome: 'Forza Italia', valore: 7.1, variazione: 0.1 },
    { nome: 'Futuro Nazionale', valore: 6.4, variazione: -0.1 },
    { nome: 'Alleanza Verdi e Sinistra', valore: 6.1, variazione: -0.2 },
    { nome: 'Lega', valore: 5.9, variazione: 0.5 },
    { nome: 'Azione', valore: 3.0, variazione: -0.4 },
    { nome: 'Italia Viva', valore: 2.4, variazione: 0.1 },
    { nome: 'Altri del Campo largo', valore: 1.8, variazione: 0.3 },
    { nome: '+Europa', valore: 1.2, variazione: -0.1 },
    { nome: 'Noi Moderati', valore: 1.1, variazione: 0 },
    { nome: 'Sud chiama Nord', valore: 0.9, variazione: 0 },
  ] as { nome: string; valore: number; variazione: number | null }[],
  coalizioni: [
    { nome: 'Campo largo', valore: 44.6 },
    { nome: 'Centrodestra', valore: 42.5 },
    { nome: 'Futuro Nazionale', valore: 6.4 },
    { nome: 'Area di centro', valore: 3.0 },
  ],
  notaCoalizioni: 'Le coalizioni sono quelle ipotizzate dalla Supermedia: non sono liste ufficiali.',
};

// Elezioni: scadenze certe (Costituzione) e appuntamenti senza data ufficiale.
export const ELEZIONI = {
  aggiornato: '2026-12-26',
  // Quando la data del voto è ufficiale scrivila qui (es. '2027-05-30'): nei 15 giorni prima
  // la pagina dei sondaggi si nasconde da sola, come chiede la legge.
  dataVoto: null as string | null,
  fineLegislatura: '2027-10-13',
  votoEntro: '2027-12-22',
  appuntamenti: [
    { titolo: 'Elezioni politiche', quando: 'Entro il 22 dicembre 2027', nota: 'La legislatura scade il 13 ottobre 2027 e si vota entro 70 giorni (art. 61). La data ufficiale non c\'è ancora: si parla anche di un voto anticipato in primavera.' },
    { titolo: 'Elezioni comunali', quando: 'Primavera 2027', nota: 'In una domenica tra il 15 aprile e il 15 giugno, anche a Roma, Milano, Napoli, Torino, Bologna e Trieste. La data la fissa un decreto del Ministero dell\'Interno.' },
  ],
};

/** Dal quindicesimo giorno prima del voto (compreso) alla chiusura dei seggi i sondaggi non si possono pubblicare. */
export function sondaggiVietati(oggi = new Date()) {
  if (!ELEZIONI.dataVoto) return false;
  const voto = new Date(ELEZIONI.dataVoto + 'T00:00:00').getTime();
  return oggi.getTime() >= voto - 15 * 86400000 && oggi.getTime() < voto + 2 * 86400000;
}
