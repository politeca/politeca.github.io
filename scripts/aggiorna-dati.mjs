// Scarica i dati ufficiali di Camera e Senato e li salva in src/data/parlamento.json.
// Uso:  npm run dati
//
// Fonti (tutte pubbliche):
//  - Camera: elenco dei deputati (camera.it, formato JSON) e statistiche di partecipazione al voto
//  - Senato: dati.senato.it (endpoint SPARQL); le presenze si calcolano dai voti, vedi partecipazione()

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/data/parlamento.json', import.meta.url));
// Alcuni siti istituzionali rispondono in modo diverso ai programmi: ci presentiamo come un browser.
const UA = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8',
  'Accept-Language': 'it-IT,it;q=0.9',
};
const MINUTI_VOTI = 20; // oltre questo tempo si salva quello che c'è: il resto arriva al giro dopo
const MAX_VOTI = 1500; // votazioni finali del Senato da salvare (tutta la legislatura)

// ---------- strumenti ----------
async function get(url, tipo = 'text') {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(90000) }); // se il server non risponde non restiamo appesi
  if (!r.ok) throw Object.assign(new Error(`${r.status} su ${url.slice(0, 120)}`), { stato: r.status });
  return tipo === 'json' ? r.json() : r.text();
}
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
let ultimaRichiesta = 0;
/** Interroga l'archivio del Senato, una richiesta per volta e con calma: se si corre, il server ci blocca. */
async function sparqlSenato(q, tentativi = 4) {
  const url = 'https://dati.senato.it/sparql?query=' + encodeURIComponent(q) + '&format=' + encodeURIComponent('application/sparql-results+json');
  for (let giro = 1; ; giro++) {
    await pausa(Math.max(0, ultimaRichiesta + 800 - Date.now()));
    ultimaRichiesta = Date.now();
    try {
      const j = await get(url, 'json');
      return j.results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
    } catch (e) {
      // 403/429: ci sta chiedendo di smettere, non insistiamo. Con gli altri errori (server lento) si riprova dopo un po'.
      if (e.stato === 403 || e.stato === 429 || giro >= tentativi) throw e;
      console.warn(`  (il server del Senato è lento: ${e.message.slice(0, 40)}… riprovo)`);
      await pausa(5000 * giro);
    }
  }
}
const chiave = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const ACCENTI = { a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù' };
// La Camera scrive i nomi in maiuscolo con l'apostrofo al posto dell'accento (BONAFE' → Bonafè).
const titolo = (s) => s.toLowerCase().replace(/([aeiou])'(?=\s|$)/g, (m, v) => ACCENTI[v]).replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const pulisci = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#039;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const pct = (s) => parseFloat(String(s).replace(',', '.').replace(/[^\d.]/g, '')) || 0;
const num = (s) => Number(String(s).replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')) || 0;

/** Righe di una tabella HTML come array di celle di testo. */
export function righeTabella(html) {
  const out = [];
  for (const tr of html.match(/<tr[\s\S]*?<\/tr>/gi) ?? []) {
    const celle = [...tr.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => pulisci(m[1]));
    if (celle.length) out.push(celle);
  }
  return out;
}

// Sigle brevi per i gruppi (solo per i filtri: il nome completo resta sempre visibile).
const SIGLE = [
  [/fratelli d'italia/i, 'FdI'], [/partito democratico/i, 'PD'], [/movimento 5 stelle/i, 'M5S'], [/^lega/i, 'Lega'],
  [/forza italia/i, 'FI'], [/alleanza verdi/i, 'AVS'], [/^azione/i, 'Azione'], [/italia viva/i, 'IV'],
  [/noi moderati|civici d'italia/i, 'NM'], [/autonomie/i, 'Aut'], [/^misto/i, 'Misto'],
];
const sigla = (nome) => SIGLE.find(([re]) => re.test(nome))?.[1] ?? nome.split(/[\s-]/)[0];

// ---------- CAMERA ----------
/** Statistiche di partecipazione al voto: una riga per deputato. */
export function parseCameraPresenze(html) {
  const mappa = {};
  for (const c of righeTabella(html)) {
    if (c.length < 12 || !/%/.test(c[3])) continue;
    // Deputato, Gruppo, voti n, %, missioni n, %, totale n, %, non partecipato n, %, ...
    mappa[chiave(c[0])] = {
      presente: pct(c[3]),
      missione: pct(c[5]),
      assente: pct(c[9]),
      votazioni: num(c[6]) + num(c[8]),
    };
  }
  return mappa;
}

async function camera() {
  console.log('Camera: elenco dei deputati…');
  const elenco = await get('https://www.camera.it/deputati/ws/elenco_deputati?_format=json&leg=19', 'json');
  const inCarica = elenco.filter((d) => !d.data_cessazione);

  console.log('Camera: partecipazione al voto…');
  const pagina = await get('https://www.camera.it/deputati/statistiche_voto');
  const mese = pagina.match(/riepil_mese_end=(\d{4}-\d{2}-\d{2})/)?.[1];
  let presenze = {};
  if (mese) {
    presenze = parseCameraPresenze(await get(`https://www.camera.it/deputati/statistiche_voto/vista?leg=19&type=deputati&riepil_mese_end=${mese}`));
  } else console.warn('  ! mese delle statistiche non trovato: presenze Camera saltate');

  const membri = inCarica.map((d) => {
    const nome = `${titolo(d.nome)} ${titolo(d.cognome)}`;
    const gruppo = d.gruppo.replace(/^MISTO-/, 'Misto · ').replace(/^MISTO$/, 'Misto');
    return {
      id: 'c-' + chiave(d.cognome + d.nome),
      nome,
      cognome: titolo(d.cognome),
      camera: 'camera',
      gruppo,
      sigla: sigla(d.gruppo),
      presenze: presenze[chiave(`${d.cognome} ${d.nome}`)] ?? null,
    };
  });
  const conPresenze = membri.filter((m) => m.presenze).length;
  console.log(`  ${membri.length} deputati in carica, ${conPresenze} con le presenze (dati al ${mese ?? '?'})`);
  return { membri, presenzeAl: mese ?? null };
}

// ---------- SENATO ----------
// Tante richieste piccole invece di una grande: quella unica a volte supera il tempo massimo del server (errore 502).
const Q_SENATORI = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX foaf: <http://xmlns.com/foaf/0.1/>
SELECT DISTINCT ?s ?nome ?cognome ?genere ?tipo ?dal ?collegio ?regione WHERE {
 ?s a osr:Senatore; foaf:firstName ?nome; foaf:lastName ?cognome; osr:mandato ?m.
 ?m osr:legislatura 19; osr:tipoMandato ?tipo.
 FILTER NOT EXISTS { ?m osr:fine ?f }
 OPTIONAL { ?m osr:inizio ?dal }
 OPTIONAL { ?s foaf:gender ?genere }
 OPTIONAL { ?m osr:collegioElezione ?collegio }
 OPTIONAL { ?m osr:regioneElezione ?regione }
}`;
const Q_GRUPPI = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX ocd: <http://dati.camera.it/ocd/>
SELECT DISTINCT ?s ?gruppo WHERE {
 ?s ocd:aderisce ?a . ?a osr:legislatura 19; osr:gruppo ?g . FILTER NOT EXISTS { ?a osr:fine ?af }
 ?g osr:denominazione ?d . ?d osr:titolo ?gruppo . FILTER NOT EXISTS { ?d osr:fine ?df }
}`;
const Q_NASCITE = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX bio: <http://purl.org/vocab/bio/0.1/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT DISTINCT ?s ?nascita ?luogo WHERE {
 ?s osr:mandato ?m . ?m osr:legislatura 19 .
 ?s bio:birth ?b . ?b bio:date ?nascita . OPTIONAL { ?b bio:place ?pl . ?pl rdfs:label ?luogo }
}`;

// Voti finali sulle leggi e voti di fiducia. Quando il Governo pone la fiducia su un testo,
// il voto di fiducia vale come approvazione: senza, mancherebbero molti decreti importanti.
const Q_VOTI = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT DISTINCT ?v ?lab ?esito ?fav ?con ?ast ?data WHERE {
 ?v a osr:Votazione; osr:legislatura 19; rdfs:label ?lab; osr:esito ?esito; osr:favorevoli ?fav; osr:contrari ?con; osr:seduta ?sed .
 FILTER(STR(?lab) IN ("Votazione finale", "Votazione finale.") || REGEX(STR(?lab), "fiducia", "i"))
 OPTIONAL { ?v osr:astenuti ?ast } ?sed osr:dataSeduta ?data .
} LIMIT 9000`;
// A quali testi si riferisce ogni voto finale.
const Q_TESTI = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT DISTINCT ?v ?ddl ?idDdl ?titolo ?breve ?fase ?stato WHERE {
 ?v a osr:Votazione; osr:legislatura 19; rdfs:label ?lab; osr:oggetto ?o .
 FILTER(STR(?lab) IN ("Votazione finale", "Votazione finale."))
 ?o osr:relativoA ?ddl . ?ddl osr:titolo ?titolo .
 OPTIONAL { ?ddl osr:titoloBreve ?breve } OPTIONAL { ?ddl osr:fase ?fase } OPTIONAL { ?ddl osr:idDdl ?idDdl } OPTIONAL { ?ddl osr:statoDdl ?stato }
} LIMIT 9000`;

// I voti di fiducia non hanno il collegamento alla legge: il numero del ddl è scritto nel titolo del voto.
const Q_APPROVATI = `PREFIX osr: <http://dati.senato.it/osr/>
SELECT DISTINCT ?ddl ?idDdl ?titolo ?breve ?fase ?dataPres WHERE {
 ?ddl a osr:Ddl; osr:legislatura 19; osr:fase ?fase; osr:titolo ?titolo; osr:idDdl ?idDdl; osr:statoDdl ?stato .
 FILTER(REGEX(STR(?stato), "^appr") && REGEX(STR(?fase), "^S"))
 OPTIONAL { ?ddl osr:titoloBreve ?breve } OPTIONAL { ?ddl osr:dataPresentazione ?dataPres }
} LIMIT 5000`;
export const numeroDdl = (etichetta) => etichetta.match(/(?:legge|ddl|a\.?\s?s)\.?\s*(?:n\.?)?\s*(\d{1,4})\b/i)?.[1] ?? null;
const maiuscola = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/** Titoli più leggibili: "d-l 190/2026 - …" e "Conversione in legge… del decreto-legge … n. 190, recante …" → "Decreto-legge 190/2026: …". */
export function titoloChiaro(t) {
  t = t.replace(/\s+/g, ' ').trim();
  let m = t.match(/^d\.?\s?-?\s?l\.?\s*(?:n\.?\s*)?(\d+)\s?\/\s?(\d{2,4})\s*[-–:]\s*(.+)$/i);
  if (m) return `Decreto-legge ${m[1]}/${m[2].length === 2 ? '20' + m[2] : m[2]}: ${/^[A-ZÀ-Ù][a-zà-ù]/.test(m[3]) ? m[3].charAt(0).toLowerCase() + m[3].slice(1) : m[3]}`;
  m = t.match(/^Conversione in legge(?:, con modificazioni,)? del decreto-legge \d{1,2}°? \w+ (\d{4}), n\. (\d+),? (?:recante|concernente|in materia di)?\s*(.+)$/i);
  if (m) return `Decreto-legge ${m[2]}/${m[1]}: ${m[3]}`;
  return maiuscola(t);
}
const titoloDaEtichetta = (lab) => {
  const t = lab.replace(/\s+/g, ' ').replace(/\.$/, '').trim();
  return /fiducia Governo (\w+)/i.test(t) ? t.replace(/^.*Governo (\w+).*$/i, 'Fiducia al Governo $1') : t;
};
export const tipoVoto = (etichetta) => (/sfiducia/i.test(etichetta) ? 'sfiducia' : /fiducia/i.test(etichetta) ? 'fiducia' : 'finale');

/**
 * Un voto può essere collegato a più testi: quello approvato e quelli "assorbiti" (proposte simili messe
 * da parte) o documenti. Il titolo giusto è quello del testo approvato.
 */
export const punteggioTesto = (r) =>
  (/\/ddl\//.test(r.ddl ?? '') ? 4 : 0) + (/^appr/.test(r.stato ?? '') ? 2 : 0) - (/assorbito/.test(r.stato ?? '') ? 3 : 0) + (r.fase ? 1 : 0);

// Attività dei senatori: leggi di cui sono primi firmatari, commissioni, interventi.
const qFirme = (senatore) => `PREFIX osr: <http://dati.senato.it/osr/>
SELECT DISTINCT ?s ?d ?id ?titolo ?breve ?data ?stato ?fase WHERE {
 ${senatore ? `?i osr:senatore <${senatore}>; osr:primoFirmatario ?pf . BIND(<${senatore}> AS ?s)` : '?i a osr:Iniziativa; osr:primoFirmatario ?pf; osr:senatore ?s .'} FILTER(STR(?pf) = "1")
 ?d osr:iniziativa ?i; osr:legislatura 19; osr:titolo ?titolo; osr:idDdl ?id; osr:fase ?fase .
 OPTIONAL { ?d osr:titoloBreve ?breve } OPTIONAL { ?d osr:dataPresentazione ?data } OPTIONAL { ?d osr:statoDdl ?stato }
} LIMIT 9000`;
const Q_COMMISSIONI = `PREFIX osr: <http://dati.senato.it/osr/>
SELECT ?s ?c ?titolo ?breve ?carica WHERE {
 ?s osr:afferisce ?a . ?a osr:legislatura 19; osr:commissione ?c . FILTER NOT EXISTS { ?a osr:fine ?f }
 ?c osr:titolo ?titolo . OPTIONAL { ?c osr:titoloBreve ?breve } OPTIONAL { ?a osr:carica ?carica }
} LIMIT 9000`;
const Q_INTERVENTI = `PREFIX osr: <http://dati.senato.it/osr/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?s (COUNT(DISTINCT ?i) AS ?n) WHERE { ?s osr:interviene ?i . ?i rdfs:label ?l . FILTER(REGEX(STR(?l), "XIX Leg")) } GROUP BY ?s`;

/**
 * Partecipazione ai voti di un senatore, contando solo quelli dal suo ingresso in Senato.
 * Chi presiede la seduta è al lavoro anche se per prassi non vota: conta come presente.
 */
export function partecipazione(codice) {
  const c = [...codice].filter((x) => x !== 'X' && x !== '?');
  if (c.length < 10) return null; // troppo pochi per una percentuale onesta
  // Presidente e vicepresidenti: guidano le sedute e spesso non votano anche quando ci sono.
  // Anche le statistiche ufficiali del Senato li lasciano fuori: una percentuale sarebbe ingiusta.
  if (c.filter((x) => x === 'P').length >= 10 || (c.includes('P') && !c.some((x) => 'FCA'.includes(x)))) return null;
  const quota = (lettere) => (c.filter((x) => lettere.includes(x)).length / c.length) * 100;
  const r1 = (x) => Math.round(x * 10) / 10;
  const presente = r1(quota('FCAPN')); const missione = r1(quota('M'));
  return { presente, missione, assente: Math.max(0, r1(100 - presente - missione)), votazioni: c.length, base: 'voti finali' };
}

async function senato(vecchio) {
  console.log('Senato: senatori in carica…');
  const righe = await sparqlSenato(Q_SENATORI);
  const visti = new Map();
  for (const r of righe) if (!visti.has(r.s)) visti.set(r.s, r);
  if (visti.size < 150) throw new Error(`solo ${visti.size} senatori: elenco incompleto`);
  const membroVecchio = new Map((vecchio?.membri ?? []).map((m) => [m.id, m]));
  const vecchioDi = (s) => membroVecchio.get('s-' + s.split('/').pop());
  const gruppiVisti = new Set();
  for (const g of await sparqlSenato(Q_GRUPPI)) if (visti.has(g.s) && !gruppiVisti.has(g.s)) { gruppiVisti.add(g.s); visti.get(g.s).gruppo = g.gruppo; }
  if (gruppiVisti.size < visti.size * 0.8) throw new Error('gruppi dei senatori incompleti');
  let nascite = [];
  try { nascite = await sparqlSenato(Q_NASCITE); } catch (e) { console.warn('  ! date di nascita non scaricate, tengo quelle di prima:', e.message); }
  for (const n of nascite) if (visti.has(n.s)) Object.assign(visti.get(n.s), { nascita: n.nascita, luogo: n.luogo ?? visti.get(n.s).luogo });
  for (const [s, v] of visti) { const m = vecchioDi(s); v.nascita ??= m?.nascita ?? undefined; v.luogo ??= m?.luogoNascita ?? undefined; }

  console.log('Senato: voti finali e di fiducia della legislatura…');
  const grezzi = await sparqlSenato(Q_VOTI);
  const perVoto = new Map();
  for (const v of grezzi) if (!perVoto.has(v.v)) perVoto.set(v.v, v);
  if (!perVoto.size) throw new Error('nessuna votazione ricevuta');
  const testi = new Map();
  for (const x of await sparqlSenato(Q_TESTI)) if (!testi.has(x.v) || punteggioTesto(x) > punteggioTesto(testi.get(x.v))) testi.set(x.v, x);
  for (const [k, x] of testi) if (perVoto.has(k)) Object.assign(perVoto.get(k), x);
  // Dal più recente: per data, poi per numero di seduta e di votazione (19-488-14 viene dopo 19-488-8).
  const numeroVoto = (v) => { const [, s, n] = v.v.split('/').pop().split('-').map(Number); return s * 10000 + n; };
  const elenco = [...perVoto.values()].sort((a, b) => b.data.localeCompare(a.data) || numeroVoto(b) - numeroVoto(a)).slice(0, MAX_VOTI);

  // Collega i voti di fiducia alla loro legge.
  if (elenco.some((v) => !v.ddl && numeroDdl(v.lab))) {
    try {
      const approvati = await sparqlSenato(Q_APPROVATI);
      for (const v of elenco) {
        const n = v.ddl ? null : numeroDdl(v.lab);
        if (!n) continue;
        const d = approvati.filter((x) => new RegExp(`^S\\.${n}(-|$)`).test(x.fase) && (!x.dataPres || x.dataPres <= v.data))
          .sort((x, y) => String(y.dataPres ?? '').localeCompare(String(x.dataPres ?? '')))[0];
        if (d) Object.assign(v, { ddl: d.ddl, idDdl: d.idDdl, titolo: d.titolo, breve: d.breve, fase: d.fase });
      }
    } catch (e) { console.warn('  ! leggi dei voti di fiducia non scaricate:', e.message); }
    // Se la richiesta non riesce, riprendiamo il collegamento dall'ultima volta.
    const prima = new Map((vecchio?.voti ?? []).filter((v) => v.ddl).map((v) => [v.id, v]));
    for (const v of elenco) {
      const p = v.ddl ? null : prima.get(v.v.split('/').pop());
      if (p) Object.assign(v, { ddl: p.scheda ? `/ddl/${p.scheda}` : null, idDdl: p.ddl, titolo: p.titoloCompleto, breve: p.titolo, fase: p.fase });
    }
    const senza = elenco.filter((v) => !v.ddl && numeroDdl(v.lab)).length;
    if (senza) console.warn(`  ! ${senza} voti di fiducia senza la loro legge`);
  }
  const voti = elenco.map((v) => ({
    id: v.v.split('/').pop(),
    tipo: tipoVoto(v.lab),
    data: v.data,
    titolo: titoloChiaro(v.breve || v.titolo || titoloDaEtichetta(v.lab)),
    titoloCompleto: v.titolo ?? null,
    fase: v.fase ?? null,
    ddl: v.idDdl ?? null, // stesso codice delle "leggi in corso"
    scheda: /\/ddl\//.test(v.ddl ?? '') ? v.ddl.split('/').pop() : null,
    esito: v.esito,
    favorevoli: Number(v.fav), contrari: Number(v.con), astenuti: Number(v.ast ?? 0),
  }));

  console.log('Senato: attività dei senatori…');
  // Tre richieste indipendenti: se una non riesce le altre valgono lo stesso, e per quella restano i dati di prima.
  const prova = async (nome, q) => {
    try { return await sparqlSenato(q, 2); } catch (e) { console.warn(`  ! ${nome} non scaricate (${e.stato ?? e.message})`); return null; }
  };
  const corto = (t) => (t.length > 150 ? t.slice(0, 147).replace(/\s\S*$/, '') + '…' : t);
  const oggi = new Date().toISOString().slice(0, 10);
  const riassumi = (righeFirme) => {
    const viste = new Map();
    for (const x of righeFirme.sort((a, b) => String(b.data ?? '').localeCompare(String(a.data ?? '')))) if (!viste.has(x.id)) viste.set(x.id, x);
    const l = [...viste.values()];
    return { firmate: l.length, firmeAl: oggi, ultime: l.slice(0, 6).map((x) => ({ id: x.id, fase: x.fase, scheda: x.d.split('/').pop(), titolo: corto(titoloChiaro(x.breve || x.titolo)), data: x.data ?? null, stato: x.stato ?? null })) };
  };
  const attivita = new Map([...visti.keys()].map((k) => [k, { firmate: null, ultime: [], commissioni: null, interventi: null, ...(vecchioDi(k)?.attivita ?? {}) }]));

  const firme = await prova('proposte di legge', qFirme());
  if (firme) {
    const per = new Map([...visti.keys()].map((k) => [k, []]));
    for (const x of firme) per.get(x.s)?.push(x);
    for (const [k, l] of per) Object.assign(attivita.get(k), riassumi(l));
  } else {
    // Richiesta unica troppo pesante: un senatore per volta, prima chi manca e poi i meno aggiornati. In un giorno si fa il giro di tutti.
    const ordine = [...attivita].sort((x, y) => String(x[1].firmeAl ?? '').localeCompare(String(y[1].firmeAl ?? '')));
    const quanti = Math.max(35, Math.min(110, ordine.filter(([, x]) => x.firmate === null).length));
    let ok = 0; let errori = 0;
    for (const [k, x] of ordine.slice(0, quanti)) {
      try { Object.assign(x, riassumi(await sparqlSenato(qFirme(k), 1))); ok++; } catch (e) { if (e.stato === 403 || e.stato === 429 || ++errori >= 5) break; }
    }
    console.log(`  proposte di legge: ${ok} senatori aggiornati uno per volta`);
  }
  const comm = await prova('commissioni', Q_COMMISSIONI);
  if (comm) {
    for (const x of attivita.values()) x.commissioni = [];
    for (const x of comm) {
      const a = attivita.get(x.s); if (!a) continue;
      const nome = x.breve && !x.titolo.toLowerCase().includes(x.breve.toLowerCase()) ? `${x.titolo} (${x.breve})` : x.titolo;
      if (!a.commissioni.some((c) => c.nome === nome)) a.commissioni.push({ nome, carica: x.carica && x.carica !== 'Membro' ? x.carica : null });
    }
  }
  const interventi = await prova('interventi', Q_INTERVENTI);
  for (const x of interventi ?? []) { const a = attivita.get(x.s); if (a) a.interventi = Number(x.n); }

  // Come ha votato ogni senatore: una lettera per votazione.
  // F = sì, C = no, A = astenuto, P = presiedeva la seduta, N = presente ma non ha votato,
  // M = in missione o congedo, - = assente, X = non era ancora senatore, ? = dato non scaricato.
  // Una richiesta per votazione (quella unica e grande il Senato la rifiuta con errore 502), ma solo per i voti
  // nuovi: quelli già scaricati non cambiano e si riprendono dal file dell'ultima volta.
  const FORZA = { F: 6, C: 6, A: 6, P: 5, M: 4, N: 3 };
  const LETTERE = { favorevole: 'F', contrario: 'C', astenuto: 'A', presidente: 'P', inCongedoMissione: 'M', presenteNonVotante: 'N' };
  const codici = new Map([...visti.keys()].map((k) => [k, Array(voti.length).fill('?')]));
  const daRileggere = new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10); // gli ultimi giorni possono avere correzioni
  const posVecchia = new Map((vecchio?.voti ?? []).map((v, i) => [v.id, v.tipo && v.data < daRileggere ? i : -1]));
  const coda = [];
  voti.forEach((v, i) => {
    const j = posVecchia.get(v.id) ?? -1;
    let completo = j >= 0;
    for (const [k, arr] of codici) {
      const dal = visti.get(k).dal;
      if (dal && v.data < dal) { arr[i] = 'X'; continue; }
      const l = j >= 0 ? membroVecchio.get('s-' + k.split('/').pop())?.voti?.[j] : undefined;
      if (l && l !== '?' && l !== 'X') arr[i] = l; else completo = false;
    }
    if (!completo) coda.push([elenco[i], i]);
  });
  let fatte = 0; let saltate = 0; let motivo = '';
  const scadenza = Date.now() + MINUTI_VOTI * 60000;
  for (const [v, i] of coda) {
    for (let giro = 1; giro <= 3; giro++) {
      try {
        const r = await sparqlSenato(`PREFIX osr: <http://dati.senato.it/osr/>
SELECT ?p ?s WHERE { <${v.v}> ?p ?s . FILTER(?p IN (${Object.keys(LETTERE).map((k) => 'osr:' + k).join(', ')})) }`, 1);
        if (!r.length) throw new Error('nessun nome');
        for (const arr of codici.values()) if (arr[i] !== 'X') arr[i] = '-';
        for (const y of r) {
          const arr = codici.get(y.s); const l = LETTERE[y.p.split('/').pop()];
          if (arr && arr[i] !== 'X' && l && FORZA[l] > (FORZA[arr[i]] ?? 0)) arr[i] = l;
        }
        fatte++;
        break;
      } catch (e) {
        if (e.stato === 403 || e.stato === 429) { motivo = 'il Senato ha chiesto una pausa'; break; }
        if (giro === 3) saltate++; else await pausa(2000 * giro);
      }
    }
    process.stdout.write(`  voti dei senatori: ${fatte + saltate}/${coda.length} da scaricare\r`);
    if (!motivo && Date.now() > scadenza) motivo = 'tempo massimo raggiunto';
    if (motivo && fatte < coda.length) { saltate = coda.length - fatte; break; } // non insistiamo: il resto arriva al prossimo giro
  }
  console.log(`\n  ${fatte} votazioni nuove lette, ${voti.length - coda.length} già in archivio${saltate ? `, ${saltate} rimandate al prossimo aggiornamento${motivo ? ` (${motivo})` : ''}` : ''}`);
  // Con troppi buchi una percentuale di presenze non sarebbe onesta.
  const copertura = voti.length ? 1 - saltate / voti.length : 0;

  const membri = [...visti.values()].map((r) => {
    const num = r.s.split('/').pop();
    const codice = codici.get(r.s).join('');
    const att = attivita.get(r.s);
    const aVita = /vita/i.test(r.tipo);
    // Per i senatori a vita, che per prassi partecipano di rado, non calcoliamo percentuali.
    const pres = aVita || copertura < 0.8 ? null : partecipazione(codice);
    return {
      id: 's-' + num,
      nome: `${r.nome} ${r.cognome}`,
      cognome: r.cognome,
      camera: 'senato',
      genere: r.genere ?? null,
      gruppo: r.gruppo ?? 'Misto',
      sigla: sigla(r.gruppo ?? 'Misto'),
      tipo: aVita ? 'a vita' : 'elettivo',
      collegio: r.collegio ?? null,
      regione: r.regione ?? null,
      nascita: r.nascita ?? null,
      luogoNascita: r.luogo ?? null,
      dal: r.dal ?? null,
      presenze: pres,
      voti: codice,
      attivita: att.firmate === null && att.commissioni === null ? null : att,
    };
  });
  console.log(`  ${membri.length} senatori, ${membri.filter((m) => m.presenze).length} con le presenze, ${voti.length} votazioni finali`);
  return { membri, voti };
}


// ---------- GOVERNO ----------
/** Pagina "Vice Presidenti, Ministri e Sottosegretari" di governo.it → testo a righe. */
function testoRighe(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '')
    .replace(/<(br|\/p|\/div|\/h\d|\/li|\/a|\/span|\/strong|\/td|\/tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#039;|&#39;|&rsquo;/g, "'").replace(/&amp;/g, '&')
    .split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean);
}
export function parseGoverno(html) {
  const r = testoRighe(html);
  const i0 = r.findIndex((x) => x === 'Presidente del Consiglio dei Ministri');
  if (i0 < 0) return null;
  const out = { presidente: r[i0 + 1], vicepresidenti: [], ministri: [] };
  let sezione = null;
  for (let i = i0 + 2; i < r.length; i++) {
    const x = r[i];
    if (/^(Seguici|Iscriviti|Newsletter|Note legali|Privacy)/i.test(x)) break;
    if (r[i + 1] === 'Vice Presidente') { out.vicepresidenti.push(x); i++; continue; }
    if (/^(Ministero |Ministro per )/.test(x)) { sezione = x; continue; }
    if (/^Sottosegretari alla Presidenza/.test(x)) { sezione = null; continue; }
    if (sezione && r[i + 1] === 'Ministro') { out.ministri.push({ dicastero: sezione, nome: x, portafoglio: sezione.startsWith('Ministero') }); i++; }
  }
  return out;
}
async function governo() {
  console.log('Governo: ministri…');
  const g = parseGoverno(await get('https://www.governo.it/it/ministri-e-sottosegretari'));
  if (!g || !g.ministri.length) throw new Error('pagina dei ministri non riconosciuta');
  console.log(`  ${g.presidente}, ${g.vicepresidenti.length} vicepresidenti, ${g.ministri.length} ministri`);
  return g;
}

// ---------- EUROPA ----------
async function europa() {
  console.log('Europa: eurodeputati italiani…');
  const j = await get('https://data.europarl.europa.eu/api/v2/meps/show-current?country-of-representation=IT&format=application%2Fld%2Bjson&offset=0&limit=200', 'json');
  const membri = j.data.map((d) => ({
    id: d.identifier,
    nome: `${d.givenName} ${d.familyName}`,
    cognome: d.familyName,
    gruppo: d['api:political-group'] ?? 'NI',
  }));
  console.log(`  ${membri.length} eurodeputati`);
  return { membri };
}

// ---------- LEGGI (disegni di legge che passano dal Senato) ----------
const Q_DDL = `PREFIX osr: <http://dati.senato.it/osr/>
SELECT ?d ?id ?fase ?breve ?titolo ?stato ?dataStato ?dataPres ?natura ?iniz ?ramo ?pt WHERE {
 ?d a osr:Ddl; osr:legislatura 19; osr:statoDdl ?stato; osr:dataStatoDdl ?dataStato; osr:titolo ?titolo; osr:fase ?fase; osr:ramo ?ramo; osr:idDdl ?id .
 OPTIONAL { ?d osr:titoloBreve ?breve } OPTIONAL { ?d osr:natura ?natura } OPTIONAL { ?d osr:descrIniziativa ?iniz }
 OPTIONAL { ?d osr:presentatoTrasmesso ?pt } OPTIONAL { ?d osr:dataPresentazione ?dataPres }
 FILTER(STR(?dataStato) >= "__DAL__")
 FILTER(STR(?stato) IN ("esame in comm.", "all'esame assemblea", "approvato", "appr. definit. Legge", "appr. def. non pubbl", "appr. con modificaz", "in relazione", "concluso l'esame"))
} ORDER BY DESC(?dataStato) LIMIT 1500`;

// Tappe: 0 presentato, 1 commissione, 2 Aula, 3 all'altra Camera, 4 legge
function tappaDi(stato, trasmesso) {
  if (/definit|def\. non pubbl/.test(stato)) return 4;
  if (trasmesso) return 3;
  if (/approvato|con modificaz/.test(stato)) return 3;
  if (/assemblea/.test(stato)) return 2;
  return 1;
}
async function leggi() {
  console.log('Leggi: disegni di legge degli ultimi mesi…');
  const dal = new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
  const righe = await sparqlSenato(Q_DDL.replace('__DAL__', dal));
  const perId = new Map();
  for (const r of righe) {
    const prima = perId.get(r.id);
    if (prima && prima.dataStato >= r.dataStato) continue;
    perId.set(r.id, r);
  }
  const lista = [...perId.values()].map((r) => ({
    id: r.id,
    fase: r.fase,
    scheda: r.d.split('/').pop(),
    titolo: titoloChiaro(r.breve || r.titolo),
    titoloCompleto: r.titolo,
    stato: r.stato,
    data: r.dataStato,
    presentato: r.dataPres ?? null,
    natura: r.natura ?? null,
    iniziativa: r.iniz ?? null,
    governo: /^Gov\.|Ministro/.test(r.iniz ?? ''),
    ramo: r.ramo === 'C' ? 'Camera' : 'Senato',
    tappa: tappaDi(r.stato, r.pt === 'trasmesso'),
    trasmesso: r.pt === 'trasmesso', // è già passata dall'altro ramo
  })).sort((a, b) => b.data.localeCompare(a.data));
  console.log(`  ${lista.length} disegni di legge`);
  return lista;
}

// ---------- tutto insieme ----------
/** Con --se-vecchi: non scarica nulla se i dati sono già completi e hanno meno di due ore e mezza. */
async function recenti() {
  try {
    const d = JSON.parse(await readFile(OUT, 'utf8'));
    const s = d.senato;
    const completi = s?.voti?.[0]?.tipo && s.membri.every((m) => !m.voti.includes('?')) && s.membri.every((m) => m.attivita?.commissioni && m.attivita.firmate !== null) && !s.voti.some((v) => v.tipo === 'fiducia' && !v.ddl && numeroDdl(v.titolo));
    return Boolean(completi) && Date.now() - new Date(d.aggiornato).getTime() < 2.5 * 3600000;
  } catch { return false; }
}
async function main() {
  if (process.argv.includes('--se-vecchi') && (await recenti())) { console.log('Dati già aggiornati: niente da scaricare.'); return; }
  const dati = { aggiornato: new Date().toISOString(), camera: null, senato: null, governo: null, europa: null, leggi: null };
  let vecchi = {};
  try { vecchi = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
  const passi = [['camera', camera], ['senato', senato], ['governo', governo], ['europa', europa], ['leggi', leggi]];
  for (const [chiaveDato, fn] of passi) {
    try { dati[chiaveDato] = await fn(vecchi[chiaveDato]); } catch (e) {
      console.error(`ERRORE ${chiaveDato}:`, e.message);
      if (vecchi[chiaveDato]) { dati[chiaveDato] = vecchi[chiaveDato]; console.error(`  → tengo i dati di ${chiaveDato} dell'ultimo aggiornamento`); }
    }
  }
  if (!passi.some(([k]) => dati[k])) { console.error('Nessun dato scaricato: file non modificato.'); process.exit(1); }
  await writeFile(OUT, JSON.stringify(dati));
  console.log('\nFatto! Dati salvati in src/data/parlamento.json');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
