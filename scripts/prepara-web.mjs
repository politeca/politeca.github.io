// Rifinisce il sito dopo "expo export --platform web":
// icona e nome per "Aggiungi alla schermata Home", colori, dati del Parlamento,
// pagina 404 per i link diretti e (se configurato) il contatore di visite senza cookie.
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

import { scriviSondaggi } from './sondaggi.mjs';

const DIST = 'dist';
const config = await readFile('src/config.ts', 'utf8');
const goat = (config.match(/GOATCOUNTER\s*=\s*'([^']*)'/) ?? [])[1] ?? '';

const manifest = {
  name: 'Politeca',
  short_name: 'Politeca',
  description: 'La politica, finalmente chiara. Voti, presenze e leggi del Parlamento, spiegati semplici.',
  lang: 'it',
  start_url: '/?origine=home',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#0F172A',
  theme_color: '#0F172A',
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
await writeFile(`${DIST}/manifest.webmanifest`, JSON.stringify(manifest, null, 2));

const testa = `
<meta name="description" content="${manifest.description}">
<meta name="theme-color" content="#0F172A">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Politeca">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:title" content="Politeca">
<meta property="og:description" content="${manifest.description}">
<meta property="og:image" content="https://politeca.github.io/icons/icon-512.png">
<style>
html,body{background:#0F172A}
/* Spazio da lasciare sopra (tacca, Dynamic Island, orario) e sotto (barretta di iPhone). Lo misura il telefono. */
:root{--alto:env(safe-area-inset-top,0px);--basso:env(safe-area-inset-bottom,0px)}
/* iPhone con la tacca, aperta dalla Home: se il telefono non desse la misura, lasciamo comunque lo spazio minimo. */
@supports (-webkit-touch-callout:none){@media (display-mode:standalone) and (max-aspect-ratio:1/2){:root{--alto:max(env(safe-area-inset-top,0px),50px)}}}
/* Passaggio tra le pagine (src/transizioni.ts): quella nuova scorre sopra, quella vecchia si sposta e si scurisce. */
::view-transition{background:#0F172A}
::view-transition-old(root),::view-transition-new(root){mix-blend-mode:normal;animation:.38s cubic-bezier(.22,.8,.24,1) both}
/* Il menu in basso resta fermo mentre le pagine scorrono. */
::view-transition-group(menu){animation-duration:.2s;z-index:2}
[data-verso=avanti]::view-transition-new(root){animation-name:pol-da-destra}
[data-verso=avanti]::view-transition-old(root){animation-name:pol-sotto}
[data-verso=indietro]::view-transition-old(root){animation-name:pol-a-destra;z-index:1}
[data-verso=indietro]::view-transition-new(root){animation-name:pol-da-sotto}
[data-verso=sezione]::view-transition-new(root){animation:pol-appare .2s ease-out both}
[data-verso=sezione]::view-transition-old(root){animation:none}
@keyframes pol-da-destra{from{transform:translateX(100%)}}
@keyframes pol-a-destra{to{transform:translateX(100%)}}
@keyframes pol-sotto{to{transform:translateX(-25%);filter:brightness(.45)}}
@keyframes pol-da-sotto{from{transform:translateX(-25%);filter:brightness(.45)}}
@keyframes pol-appare{from{opacity:0}}
</style>
${goat ? `<script data-goatcounter="https://${goat}.goatcounter.com/count" data-goatcounter-settings='{"no_onload": true}' async src="//gc.zgo.at/count.js"></script>` : ''}
`;
let html = await readFile(`${DIST}/index.html`, 'utf8');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Politeca · La politica, finalmente chiara</title>');
html = html.replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
html = html.replace('</head>', `${testa}</head>`);
html = html.replace('<html lang="en">', '<html lang="it">');
await writeFile(`${DIST}/index.html`, html);
await writeFile(`${DIST}/404.html`, html); // GitHub Pages: gli indirizzi sconosciuti aprono comunque l'app
await writeFile(`${DIST}/.nojekyll`, ''); // senza, GitHub nasconderebbe la cartella _expo

// Dati per l'app, più un file minuscolo con la sola data: l'app controlla quello e scarica il resto solo se serve.
await mkdir(`${DIST}/dati`, { recursive: true });
await copyFile('src/data/parlamento.json', `${DIST}/dati/parlamento.json`);
const dati = JSON.parse(await readFile('src/data/parlamento.json', 'utf8'));
await writeFile(`${DIST}/dati/versione.json`, JSON.stringify({ aggiornato: dati.aggiornato ?? null }));

await scriviSondaggi(`${DIST}/dati/sondaggi.json`);
// Foto aggiunte a mano in public/foto (nome-cognome.jpg): l'app legge questo elenco e usa le iniziali per chi non c'è.
const foto = (await readdir('public/foto').catch(() => [])).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
await writeFile(`${DIST}/dati/foto.json`, JSON.stringify(foto));

// Una paginetta per ogni indirizzo: così un link mandato su WhatsApp o Telegram mostra il titolo giusto
// e si apre al primo colpo. Il contenuto è sempre la stessa app.
const pulito = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/\s+/g, ' ').trim();
const taglia = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : s);
let pagine = 0;
async function pagina(percorso, titolo, descrizione) {
  const t = pulito(taglia(titolo, 90)); const d = pulito(taglia(descrizione, 180));
  const file = `${DIST}/${percorso}.html`;
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await writeFile(file, html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${t} · Politeca</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, x) => x + t)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, x) => x + d)
    .replace(/(<meta name="description" content=")[^"]*/, (_, x) => x + d));
  pagine++;
}
const FISSE = [
  ['parlamento', 'Il Parlamento', 'Chi siede in Aula, come si dividono i gruppi e tutte le votazioni del Senato.'],
  ['politici', 'I politici', 'Deputati e senatori: presenze, voti e attività.'],
  ['test', 'Quale partito la pensa come te?', '15 proposte concrete, le posizioni documentate dei partiti e le fonti.'],
  ['vota', 'Vota tu', 'Le leggi votate davvero dal Senato: scegli tu, poi scopri com\'è andata.'],
  ['maggioranza', 'Costruisci la tua maggioranza', 'Un gioco con i seggi veri di Camera e Senato.'],
  ['altro', 'Tutto Politeca', 'Governo, Europa, elezioni, sondaggi, glossario e quiz.'],
  ['scopri', 'Tutto Politeca', 'Governo, Europa, elezioni, sondaggi, glossario e quiz.'],
  ['spiegate', 'Leggi spiegate', 'Cosa cambia per te, senza parole difficili.'],
  ['anno', 'Il 2026 al Senato', 'Un anno di voti in un minuto: il più combattuto, il più condiviso, i numeri.'],
  ['leggi', 'Leggi in corso', 'A che punto sono le leggi in Parlamento.'],
  ['governo', 'Il Governo', 'Presidente del Consiglio e ministri.'],
  ['europa', "L'Italia in Europa", 'Gli eurodeputati italiani e come funziona l\'Unione europea.'],
  ['elezioni', 'Elezioni e referendum', 'Scadenze e come si vota.'],
  ['sondaggi', 'Sondaggi', 'Gli ultimi sondaggi, istituto per istituto.'],
  ['glossario', 'Glossario della politica', 'Le parole della politica, spiegate in due righe.'],
  ['quiz', 'Quanto ne sai del Parlamento?', 'Il quiz di Politeca: 8 domande, 2 minuti.'],
  ['notizie', 'Notizie di politica', 'I titoli da 9 fonti diverse, sempre aggiornati.'],
  ['confronto', 'Confronta due politici', 'Presenze e voti a confronto.'],
  ['tuo-parlamentare', 'I tuoi parlamentari', 'Chi è stato eletto nella tua regione.'],
  ['info', 'Come funziona Politeca', 'Fonti, metodo e privacy.'],
  ['notifiche', 'Seguiti', 'Politici e leggi che segui.'],
  ['risultato', 'Il risultato del test', 'Quanto sei vicino a ogni partito.'],
];
for (const f of FISSE) await pagina(...f);
for (const v of dati.senato?.voti ?? []) await pagina(`voto/${v.id}`, v.titolo, `Senato: ${v.esito} con ${v.favorevoli} sì, ${v.contrari} no e ${v.astenuti} astenuti. Guarda chi ha votato come.`);
for (const m of [...(dati.camera?.membri ?? []), ...(dati.senato?.membri ?? [])]) await pagina(`politico/${m.id}`, m.nome, `${m.camera === 'camera' ? 'Camera dei deputati' : 'Senato'} · ${m.gruppo}. Presenze${m.camera === 'camera' ? '' : ', voti'} e attività.`);
for (const l of dati.leggi ?? []) await pagina(`legge/${l.id}`, l.titolo, 'A che punto è la legge e cosa cambia.');
const spiegazioni = await readFile('src/data/spiegazioni.ts', 'utf8');
for (const [, id, , titolo] of spiegazioni.matchAll(/^    id: '([\w-]+)',[\s\S]*?^    titolo: (['"])(.*)\2,$/gm)) await pagina(`spiegata/${id}`, titolo, 'Cosa cambia per te, spiegato semplice.');

console.log(`Sito pronto in ${DIST}/ con ${pagine} pagine ${goat ? `(contatore: ${goat})` : '(contatore non attivo)'}`);
