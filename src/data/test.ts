// Test di Politeca, parte 2: 15 proposte concrete e le posizioni documentate dei partiti.
// Fonte: documento di progetto "posizioni-partiti.md", aggiornato all'11 dicembre 2026.
// Legenda: S = favorevole, N = contrario, ~ = posizione non netta, ? = non trovata (non conta).

export const PARTITI = [
  "Fratelli d'Italia", 'Partito Democratico', 'Movimento 5 Stelle', 'Lega', 'Forza Italia', 'Alleanza Verdi e Sinistra',
  'Azione', 'Italia Viva', '+Europa', 'Noi Moderati', 'Futuro Nazionale', 'Sud chiama Nord',
] as const;

type Pos = 'S' | 'N' | '~' | '?';

export type Proposta = {
  n: number;
  tema: string;
  testo: string;
  // posizione e numero della fonte, nell'ordine di PARTITI
  posizioni: [Pos, number | null][];
  note: Partial<Record<(typeof PARTITI)[number], string>>;
};

const p = (s: string): [Pos, number | null][] =>
  s.split(' ').map((x) => {
    const m = x.match(/^([SN~?])(\d+)?$/)!;
    return [m[1] as Pos, m[2] ? Number(m[2]) : null];
  });

export const PROPOSTE: Proposta[] = [
  { n: 1, tema: 'LAVORO', testo: "Serve un salario minimo fissato per legge, per esempio 9 euro lordi l'ora.", posizioni: p('N1 S1 S1 N1 N1 S1 S1 ~2 S1 N1 ? ?'),
    note: { "Fratelli d'Italia": 'La maggioranza ha tolto la soglia dei 9 euro e approvato una delega al governo', 'Partito Democratico': 'Ha firmato la proposta unitaria delle opposizioni', 'Movimento 5 Stelle': 'Ha firmato la proposta unitaria delle opposizioni', Lega: 'La maggioranza ha tolto la soglia dei 9 euro', 'Forza Italia': 'La maggioranza ha tolto la soglia dei 9 euro', 'Alleanza Verdi e Sinistra': 'Ha firmato la proposta unitaria delle opposizioni', Azione: 'Ha firmato la proposta unitaria delle opposizioni', 'Italia Viva': 'Non ha firmato la proposta unitaria delle opposizioni', '+Europa': 'Ha firmato la proposta unitaria delle opposizioni', 'Noi Moderati': 'La maggioranza ha tolto la soglia dei 9 euro' } },
  { n: 2, tema: 'TASSE', testo: 'In Italia bisogna introdurre una tassa sui grandi patrimoni (patrimoniale).', posizioni: p('N5 S54 ~54 N5 N5 S7 N4 N3 ~3 N5 ? ?'),
    note: { "Fratelli d'Italia": 'I partiti di governo sono contrari', 'Partito Democratico': 'Propone una tassa minima del 2% sui patrimoni oltre 100 milioni', 'Movimento 5 Stelle': 'Propone un prelievo solo sulle rendite finanziarie, non su tutto il patrimonio', Lega: 'I partiti di governo sono contrari', 'Forza Italia': 'I partiti di governo sono contrari', 'Alleanza Verdi e Sinistra': 'Propone di tassare i patrimoni sopra 5,4 milioni', Azione: 'Calenda si è detto contrario', 'Italia Viva': 'Renzi è contrario', '+Europa': 'Il partito ha espresso perplessità', 'Noi Moderati': 'I partiti di governo sono contrari' } },
  { n: 3, tema: 'INFRASTRUTTURE', testo: 'Il Ponte sullo Stretto di Messina va costruito.', posizioni: p('S8 N9 N9 S8 S8 N9 S8 S8 ? S8 S9 S55'),
    note: { Azione: 'Favorevole, con critiche su come viene finanziato', 'Noi Moderati': 'I partiti della maggioranza sono favorevoli', 'Futuro Nazionale': 'Vannacci è tra i favorevoli', 'Sud chiama Nord': 'De Luca: «Viva il Ponte», ma chiede opere collegate e risorse certe' } },
  { n: 4, tema: 'CITTADINANZA', testo: 'I figli di stranieri che hanno studiato in Italia dovrebbero poter diventare cittadini prima dei 18 anni (ius scholae).', posizioni: p('N11 S10 S10 N11 S11 S10 S10 S10 S10 S12 N13 ?'),
    note: { 'Partito Democratico': 'Disponibile; il suo obiettivo dichiarato resta lo ius soli', 'Forza Italia': "Proposta 'Ius Italiae': cittadinanza dopo 10 anni di scuola", 'Noi Moderati': 'Lupi ha sostenuto la proposta', 'Futuro Nazionale': 'Esclude ius soli e ius scholae; chiede 20 anni di residenza' } },
  { n: 5, tema: 'DIRITTI', testo: 'Serve una legge sul suicidio medicalmente assistito che lo garantisca anche attraverso il Servizio sanitario nazionale.', posizioni: p('N15 S14 S14 ~53 N15 S14 S14 S14 S14 ? N16 ?'),
    note: { "Fratelli d'Italia": 'Il testo di maggioranza esclude un ruolo pieno del Servizio sanitario', 'Partito Democratico': 'Ddl Bazoli, firmato da tutte le opposizioni', 'Movimento 5 Stelle': 'Ha firmato il ddl delle opposizioni', Lega: 'Libertà di coscienza; il partito è diviso', 'Forza Italia': 'Il testo di maggioranza esclude un ruolo pieno del Servizio sanitario', 'Alleanza Verdi e Sinistra': 'Ha firmato il ddl delle opposizioni', Azione: 'Ha firmato il ddl delle opposizioni', 'Italia Viva': 'Ha firmato il ddl delle opposizioni', '+Europa': 'Ha firmato il ddl delle opposizioni', 'Futuro Nazionale': 'Vannacci si è detto contrario al suicidio assistito' } },
  { n: 6, tema: 'DIRITTI', testo: 'La cannabis per uso personale dovrebbe essere legale.', posizioni: p('N17 S17 S19 N17 N17 S47 ~17 N18 S19 N17 ? ?'),
    note: { 'Partito Democratico': 'Ha presentato una mozione per la legalizzazione', 'Movimento 5 Stelle': 'Programma 2022: regolamentare la coltivazione per uso personale', 'Alleanza Verdi e Sinistra': 'Sinistra Italiana ha sostenuto il referendum sulla cannabis legale', Azione: 'Propone la depenalizzazione, non la legalizzazione', '+Europa': 'È una battaglia storica del partito', 'Noi Moderati': 'Il centrodestra è contrario' } },
  { n: 7, tema: 'DIRITTI', testo: "È giusto punire la gestazione per altri anche quando viene fatta all'estero (reato universale).", posizioni: p('S20 N20 N20 S20 S20 N20 ~21 N20 N21 S20 ? ?'),
    note: { "Fratelli d'Italia": 'Ha proposto e votato la legge', Azione: 'Alla Camera una parte del gruppo ha votato a favore', '+Europa': 'Ha votato contro e proposto la gestazione per altri solidale', 'Noi Moderati': 'Votata dalla maggioranza' } },
  { n: 8, tema: 'IMMIGRAZIONE', testo: "I centri per migranti costruiti dall'Italia in Albania vanno mantenuti.", posizioni: p('S22 N22 N22 S23 S23 N23 N49 N24 ? S23 ? ?'),
    note: { "Fratelli d'Italia": 'Progetto del governo Meloni', Lega: 'Partito di governo', 'Forza Italia': 'Partito di governo', Azione: 'Calenda: «un fallimento», «pura propaganda»', 'Italia Viva': 'Ha criticato i costi', 'Noi Moderati': 'Partito di governo' } },
  { n: 9, tema: 'SICUREZZA', testo: 'È giusto punire come reato chi blocca strade o ferrovie durante una protesta.', posizioni: p('S25 N25 N25 S25 S27 N25 N50 N26 ? S25 ? ?'),
    note: { "Fratelli d'Italia": 'Decreto del governo', Lega: 'Decreto del governo', Azione: 'Calenda ha definito il decreto «antiliberale»', 'Italia Viva': 'Renzi: «lontano dalla nostra cultura»', 'Noi Moderati': 'Votato dalla maggioranza' } },
  { n: 10, tema: 'ISTITUZIONI', testo: 'Il Presidente del Consiglio dovrebbe essere eletto direttamente dai cittadini (premierato).', posizioni: p('S28 N29 N28 S28 S28 N29 N48 N28 N29 S28 ? ?'),
    note: { Azione: 'Ha votato contro al Senato', 'Italia Viva': 'Ha votato contro al Senato', 'Noi Moderati': 'Votata dalla maggioranza' } },
  { n: 11, tema: 'ISTITUZIONI', testo: 'Le Regioni che lo chiedono dovrebbero avere più poteri su materie come sanità e scuola (autonomia differenziata).', posizioni: p('S31 N30 N30 S30 S31 N30 N30 N30 N31 S31 S52 ~56'),
    note: { Lega: 'È una storica proposta della Lega', '+Europa': 'Le opposizioni hanno votato unite contro', 'Noi Moderati': 'Approvata dalla maggioranza', 'Futuro Nazionale': 'Vannacci: «Autonomia vuol dire responsabilità»', 'Sud chiama Nord': "Non contrario all'autonomia, ma critico verso questa legge" } },
  { n: 12, tema: 'EUROPA', testo: "L'Unione Europea dovrebbe avere un esercito comune.", posizioni: p('~33 S32 ~32 N32 S32 ~32 S32 S32 S32 ? ? ?'),
    note: { "Fratelli d'Italia": 'Nessuna posizione ufficiale; il ministro Crosetto lo ha definito una «stupidaggine»', 'Partito Democratico': 'Chiede una difesa europea integrata con comando comune', 'Movimento 5 Stelle': 'Difesa comune solo come strumento di pace', 'Alleanza Verdi e Sinistra': 'Non sostiene un esercito europeo in quanto tale', Azione: 'Proposta: esercito unico europeo entro 10 anni', 'Italia Viva': "Programma Stati Uniti d'Europa 2024", '+Europa': "Programma Stati Uniti d'Europa 2024" } },
  { n: 13, tema: 'ESTERI', testo: "L'Italia dovrebbe continuare a inviare aiuti militari all'Ucraina.", posizioni: p('S35 S34 N34 ~37 S35 N34 S35 S35 S51 S35 N36 ?'),
    note: { "Fratelli d'Italia": 'Decreto del governo', 'Partito Democratico': 'Ha votato a favore del decreto alla Camera', Lega: 'Ha votato il decreto, ma con forti critiche interne', 'Forza Italia': 'Decreto del governo', Azione: 'Ha sempre sostenuto anche gli aiuti militari', 'Italia Viva': 'Ha sempre sostenuto anche gli aiuti militari', '+Europa': 'Ha criticato la riduzione della parte militare degli aiuti', 'Noi Moderati': 'Decreto del governo' } },
  { n: 14, tema: 'DIFESA', testo: "L'Italia dovrebbe aumentare la spesa militare verso l'obiettivo NATO del 5% del PIL entro il 2035.", posizioni: p('S38 N39 N39 N38 S38 N39 S38 N39 ? ? N40 ?'),
    note: { 'Partito Democratico': "Mozione contro l'obiettivo del 5%", Azione: "Unica mozione dell'opposizione a favore", 'Italia Viva': "Mozione contro l'obiettivo del 5%" } },
  { n: 15, tema: 'ENERGIA', testo: "L'Italia dovrebbe tornare a produrre energia nucleare.", posizioni: p('S41 N42 N44 S41 S41 N43 S41 ~46 ? S41 S45 ?'),
    note: { 'Movimento 5 Stelle': 'Ha presentato pregiudiziali contro la legge', 'Italia Viva': 'Si è astenuta', 'Noi Moderati': 'Votata dalla maggioranza' } },
];

export const FONTI_TEST: Record<number, [string, string]> = {
  1: ['Il Post – lo scontro sul salario minimo', 'https://www.ilpost.it/2023/12/06/salario-minimo-rizzetto-delega/'],
  2: ['Agenzia Nova – sospensiva sul salario minimo', 'https://www.agenzianova.com/news/salario-minimo-si-della-camera-alla-sospensiva/'],
  3: ['Pagella Politica – patrimoniale nel centrosinistra', 'https://pagellapolitica.it/articoli/campo-largo-accordo-patrimoniale'],
  4: ['Pagella Politica – Schlein e la patrimoniale', 'https://pagellapolitica.it/articoli/schlein-patrimoniale'],
  5: ['Pagella Politica – il dibattito sulla patrimoniale', 'https://pagellapolitica.it/articoli/dibattito-patrimoniale-divisioni-partiti'],
  7: ['Affaritaliani – le soglie di AVS e PD', 'https://www.affaritaliani.it/politica/patrimoniale-il-campo-largo-trova-laccordo-sulla-manovra-ma-litiga-sulle-tasse-schlein-stretta-tra-conte-avs-e-renzi.html'],
  8: ['Pagella Politica – le posizioni sul Ponte', 'https://pagellapolitica.it/articoli/posizioni-partiti-ponte-sullo-stretto'],
  9: ['La Sicilia – pro e contro il Ponte', 'https://www.lasicilia.it/news/politica/3047525/ponte-l-inchiesta-riapre-il-dibattito-tra-contro-e-pro-e-tra-questi-ultimi-c-e-vannacci.html'],
  10: ['Avvenire – riforma della cittadinanza', 'https://www.avvenire.it/attualita/riforma-della-cittadinanza-nuovi-si-cose-il-lodo-ciani-polverini_80029'],
  11: ['LaPresse – ius scholae', 'https://www.lapresse.it/politica/2025/07/04/ius-scholae-forza-italia-apre-opposizioni-solo-nostra-proposta/'],
  12: ['Avvenire – ius scholae, partiti in ordine sparso', 'https://www.avvenire.it/attualita/ius-scholae-la-legge-a-portata-di-mano-e-i-partiti-in-ordine-sparso_79966'],
  13: ['Open – programma di Futuro Nazionale', 'https://www.open.online/2026/08/11/vannacci-programma-futuro-nazionale-violenza-donne-prima-parte/'],
  14: ['Il Sole 24 Ore NT+ – fine vita al Senato', 'https://ntplusdiritto.ilsole24ore.com/art/fine-vita-senato-rinvia-tutto-commissione--opposizioni-affossata-legge-AIJaqZSD'],
  15: ['Open – fine vita, la posizione di FI', 'https://www.open.online/2026/05/12/fine-vita-senato-forza-italia-pd-scontro/'],
  16: ['Sky TG24 – il programma di Futuro Nazionale', 'https://tg24.sky.it/politica/2026/06/15/roberto-vannacci-futuro-nazionale-programma-reazioni'],
  17: ['Fanpage – le mozioni sulla cannabis', 'https://www.fanpage.it/politica/la-destra-continua-la-guerra-alla-cannabis-bocciate-tutte-le-mozioni-in-parlamento-cosa-chiedevano/'],
  18: ['Il Foglio – il no di Italia Viva sulla cannabis', 'https://www.ilfoglio.it/en/politics/2026/11/24/news/the-broad-coalition-is-also-at-loggerheads-over-cannabis-italia-vivas-opposition-and-pressure-from-piu-europa--414650'],
  19: ['Sky TG24 – cannabis nei programmi elettorali', 'https://tg24.sky.it/politica/2022/09/22/cannabis-programmi-elettorali-confronto'],
  20: ['Pagella Politica – GPA reato universale', 'https://pagellapolitica.it/articoli/la-legge-che-rende-la-gestazione-per-altri-reato-universale-e-stata-approvata'],
  21: ['Avvenire – il voto alla Camera sulla GPA', 'https://www.avvenire.it/attualita/pagine/via-libera-maternita-surrogata'],
  22: ['Il Fatto Quotidiano – centri in Albania', 'https://www.ilfattoquotidiano.it/2025/11/13/centri-migranti-albania-meloni-opposizioni-notizie/8195119/'],
  23: ['AGI – il Cpr in Albania', 'https://www.agi.it/politica/news/2025-03-29/decreto-trasferimento-migranti-cpr-albania-30654234/'],
  24: ['Pagella Politica – i costi dei centri in Albania', 'https://pagellapolitica.it/articoli/centri-albania-costo-milione-euro-migrante'],
  25: ['Domani – il decreto sicurezza al Senato', 'https://www.editorialedomani.it/politica/italia/decreto-sicurezza-senato-approvazione-definitiva-governo-pone-fiducia-protesta-opposizione-ultime-notizie-oggi-rzifhqyv'],
  26: ['Il Foglio – Renzi sul decreto sicurezza', 'https://www.ilfoglio.it/politica/2025/06/04/video/il-senato-vota-il-decreto-sicurezza-tra-le-proteste-delle-opposizioni-7794665/'],
  27: ['Il Fatto Quotidiano – il voto sul decreto sicurezza', 'https://www.ilfattoquotidiano.it/live-post/2025/05/29/dl-sicurezza-voto-news-aggiornamenti-diretta-aula-semideserta/8007341/'],
  28: ['Domani – il voto sul premierato al Senato', 'https://www.editorialedomani.it/politica/italia/premierato-approvato-senato-voto-testo-passa-camera-elezione-diretta-premier-ctuct06p'],
  29: ['LaPresse – premierato e piazza delle opposizioni', 'https://www.lapresse.it/politica/2024/06/18/premierato-al-via-in-aula-senato-le-dichiarazioni-di-voto/'],
  30: ["Il Sussidiario – l'autonomia differenziata è legge", 'https://www.ilsussidiario.net/news/autonomia-differenziata-e-legge-cosa-prevede-e-cosa-cambia-sanita-lep-e-spesa-sussidiarieta-e-coesione/2720351/amp/'],
  31: ["QuiFinanza – il voto sull'autonomia", 'https://quifinanza.it/economia/autonomia-differenziata-approvazione-camera/827550/amp/'],
  32: ['Pagella Politica – la difesa nei programmi per le europee 2024', 'https://pagellapolitica.it/articoli/difesa-confronto-programmi-elezioni-europee-2024'],
  33: ["Pagella Politica – i partiti e l'esercito comune", 'https://pagellapolitica.it/articoli/posizioni-partiti-esercito-comune-europeo'],
  34: ['Il Foglio – il decreto Ucraina alla Camera', 'https://www.ilfoglio.it/politica/2026/02/11/video/la-camera-vota-la-fiducia-al-dl-ucraina-la-diretta-8646028/'],
  35: ['Il Giornale – il decreto Ucraina al Senato', 'https://www.ilgiornale.it/news/politica-internazionale/libera-definitivo-dl-ucraina-senato-fiducia-legge-2626118.html'],
  36: ['Open – Futuro Nazionale e il decreto Ucraina', 'https://www.open.online/2026/02/11/decreto-ucraina-governo-fiducia-voto-vannacciani/'],
  37: ["Avvenire – la Lega e le armi all'Ucraina", 'https://www.avvenire.it/politica/sulle-armi-allucraina-la-lega-rischia-la-scissione_103310'],
  38: ['Open – le mozioni sulle spese militari', 'https://www.open.online/2025/09/10/aumento-spese-militari-mozioni-discusse-oggi-camera/'],
  39: ['Avvenire – bocciate 5 mozioni sulle spese militari', 'https://www.avvenire.it/attualita/no-allaumento-delle-spese-militari-laula-boccia-5-mozioni_95425'],
  40: ['Avvenire – programma di Futuro Nazionale', 'https://www.avvenire.it/politica/vannacci-stretta-sullaborto-e-poi-stop-alle-unioni-civili_112296'],
  41: ['PMI.it – il voto sul nucleare', 'https://www.pmi.it/impresa/normativa/491902/ddl-nucleare-pichetto-decreti-attuativi-entro-fine-2026.html'],
  42: ['Astrid – dossier PD sul nucleare', 'https://astrid-online.it/static/upload/pd_2/pd_212_ddl-delega-nucleare.pdf'],
  43: ['La Nazione – i contrari al nucleare', 'https://www.lanazione.it/economia/legge-nucleare-italia-piccoli-reattori-bc6e398d'],
  44: ['Il Fatto Quotidiano – nucleare, le pregiudiziali', 'https://www.ilfattoquotidiano.it/2026/06/04/nucleare-la-camera-approva-la-legge-delega-pichetto-scelta-di-concretezza-non-ideologica-opposizioni-di-traverso/8408721/'],
  45: ['Quotidiano.net – il documento di Futuro Nazionale', 'https://www.quotidiano.net/politica/documento-programmatico-vannacci-cef777c5'],
  46: ['Il Sole 24 Ore Radiocor – astensione di IV sul nucleare', 'https://en.ilsole24ore.com/radiocor/nRC_04.06.2026_11.34_26310263'],
  47: ['Pagella Politica – i partiti e i referendum su cannabis ed eutanasia', 'https://pagellapolitica.it/blog/show/1234/s%C3%AC-no-forse-boh-le-posizioni-dei-partiti-sui-referendum'],
  48: ['Open – il voto sul premierato al Senato', 'https://www.open.online/2024/06/18/premierato-voto-senato'],
  49: ['Agenzia Nova – Calenda sui centri in Albania', 'https://www.agenzianova.com/en/news/migranti-calenda-propaganda-dal-governo-su-schengen-e-albania/'],
  50: ['Agenzia Nova – Calenda: decreto sicurezza «antiliberale»', 'https://www.agenzianova.com/es/news/El-decreto-de-seguridad-es-antiliberal/'],
  51: ['Camera, commissioni Esteri e Difesa – decreto Ucraina', 'https://documenti.camera.it/leg19/resoconti/commissioni/bollettini/pdf/2026/01/28/leg.19.bol0621.data20260128.com0304.pdf'],
  52: ["L'Espresso – intervista a Vannacci", 'https://lespresso.it/c/politica/2026/07/24/vannacci-roberto-intervista-futuro-nazionale-parlamento-europeo-renzi-salis-di-battista/63666'],
  53: ['Open – la Lega e la libertà di coscienza sul fine vita', 'https://www.open.online/2024/09/24/lega-salvini-concede-liberta-coscienza-fine-vita/'],
  54: ['Open – le proposte di patrimoniale nel centrosinistra', 'https://www.open.online/2026/11/16/campo-largo-tassa-patrimoniale-m5s-pd-avs/'],
  55: ['BlogSicilia – De Luca sul Ponte', 'https://www.blogsicilia.it/palermo/cateno-de-luca-ponte-stretto-messina-lego/854398/'],
  56: ["Italpress – De Luca sull'autonomia", 'https://www.italpress.com/?p=350710'],
};

export const RISPOSTE = ["Molto d'accordo", "D'accordo", 'Neutrale', 'In disaccordo', 'Molto in disaccordo'];
const VALORE = [1, 0.5, 0, -0.5, -1]; // dall'accordo pieno al disaccordo pieno
const POS: Record<Pos, number | null> = { S: 1, N: -1, '~': 0, '?': null };
export const MIN_POSIZIONI = 5;

export type Risultato = { partito: string; percentuale: number; confronti: number };

/** Vicinanza a ogni partito: 100% = stessa posizione su tutte le proposte in cui il partito si è espresso. */
export function calcolaRisultato(risposte: (number | null)[]): Risultato[] {
  return PARTITI.map((partito, ip) => {
    let somma = 0;
    let n = 0;
    PROPOSTE.forEach((pr, i) => {
      const r = risposte[i];
      const pos = POS[pr.posizioni[ip][0]];
      if (r === null || r === undefined || pos === null) return;
      somma += 1 - Math.abs(VALORE[r] - pos) / 2;
      n++;
    });
    return { partito, percentuale: n ? Math.round((somma / n) * 100) : 0, confronti: n };
  })
    .filter((x) => x.confronti >= MIN_POSIZIONI)
    .sort((a, b) => b.percentuale - a.percentuale);
}

export const ETICHETTA: Record<Pos, string> = { S: 'Favorevole', N: 'Contrario', '~': 'Posizione non netta', '?': 'Non trovata' };
