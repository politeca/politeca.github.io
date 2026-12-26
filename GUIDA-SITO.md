# Mettere online il sito di Politeca (gratis, con GitHub)

Indirizzo finale: https://politeca.github.io

## Una volta sola
1. Nella cartella Politeca-app rinomina la cartella `_github` in `.github` (con il punto davanti).
2. Apri GitHub Desktop (accesso con l'account **politeca**).
   File › Add local repository › scegli la cartella Politeca-app.
   Se dice che non è un repository: clicca "create a repository", lascia il nome com'è e premi Create repository.
3. Clicca **Publish repository**. Qui nel campo **Name** scrivi **politeca.github.io** (esattamente così)
   e TOGLI la spunta "Keep this code private". Poi Publish.
4. Su github.com apri il repository › scheda **Actions**: "Sito e dati" è già partito da solo.
   La prima volta ci mette 10-15 minuti, perché scarica con calma tutti i voti della legislatura; poi 3-5.
   Se diventa rosso: Settings › Actions › General › in fondo "Workflow permissions": scegli
   **Read and write permissions** › Save. Poi Actions › "Sito e dati" › Run workflow.
5. Quando è verde: **Settings** › **Pages** › Source: "Deploy from a branch" › Branch: **gh-pages** / (root) › Save.
6. Dopo un paio di minuti apri https://politeca.github.io

## Contatore visite (facoltativo, consigliato)
Registrati gratis su https://www.goatcounter.com con il codice **politeca**.
Poi scrivi il codice in `src/config.ts` (riga GOATCOUNTER = 'politeca') e fai Commit + Push da GitHub Desktop.

## Da lì in poi è tutto automatico
- Dati del Parlamento: ogni 6 ore.
- Notizie: ogni 15 minuti circa.
- Ogni modifica che carichi con GitHub Desktop (Commit + Push) ripubblica il sito.
  Prima premi sempre **Fetch origin** e, se compare, **Pull origin**: GitHub nel frattempo ha salvato dati nuovi.
- Se un sito ufficiale non risponde, restano i dati dell'ultima volta e si riprova al giro dopo.

## Da aggiornare a mano (in `src/data`)
- `contenuti.ts`: sondaggi (SONDAGGI) e, quando sarà ufficiale, la data del voto (ELEZIONI.dataVoto).
- `spiegazioni.ts`: le leggi spiegate. `test.ts`: le posizioni dei partiti.

## Sul telefono
- iPhone: apri il link con Safari › Condividi › Aggiungi alla schermata Home.
- Android: apri con Chrome › menu ⋮ › Installa app (o Aggiungi a schermata Home).
