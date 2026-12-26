// Indirizzi del sito di Politeca su GitHub Pages (repository "politeca.github.io" dell'account "politeca").
// I file li aggiornano da soli i lavori automatici di GitHub: dati del Parlamento ogni 6 ore,
// notizie ogni 15 minuti circa. Se l'indirizzo non risponde, l'app usa i dati inclusi.
export const SITO = 'https://politeca.github.io';
export const URL_DATI = `${SITO}/dati/parlamento.json`;
export const URL_VERSIONE = `${SITO}/dati/versione.json`; // solo la data dei dati: si controlla in un attimo
export const URL_FOTO = `${SITO}/dati/foto.json`;
export const URL_SONDAGGI = `${SITO}/dati/sondaggi.json`;
export const URL_NOTIZIE = `${SITO}/dati/notizie.json`;

// Contatore di visite senza cookie (GoatCounter). Scrivi qui il codice scelto alla registrazione,
// per esempio 'politeca' se la tua pagina è politeca.goatcounter.com. Vuoto = nessun conteggio.
export const GOATCOUNTER = 'politeca';
