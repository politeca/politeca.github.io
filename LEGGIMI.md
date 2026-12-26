# Politeca – app

App di Politeca: la politica, finalmente chiara.
Fatta con Expo (React Native): un solo codice per Android e iPhone.

## Come avviarla sul telefono

1. Apri questa cartella in Visual Studio Code.
2. Apri il terminale: menu **Terminale → Nuovo terminale**.
   Se in basso a destra del terminale c'è scritto "powershell", clicca la freccetta accanto al **+** e scegli **Command Prompt**.
3. La prima volta (e ogni volta che aggiungiamo un pacchetto) scrivi:

   ```
   npm install
   ```

4. Poi avvia l'app:

   ```
   npx expo start
   ```

5. Compare un QR code:
   - **Android**: apri Expo Go e tocca "Scan QR code";
   - **iPhone**: inquadralo con la Fotocamera.

PC e telefono devono essere sullo **stesso Wi-Fi**. Se non si collega, chiudi con Ctrl+C e prova:

```
npx expo start --tunnel
```

Ogni volta che salvi un file, l'app sul telefono si aggiorna da sola.

## Aggiornare i dati di Camera e Senato

```
npm run dati
```

Scarica dai siti ufficiali deputati, senatori, gruppi, presenze, ultimi voti finali del Senato,
ministri, eurodeputati italiani e leggi in corso, e li salva in `src/data/parlamento.json`.
Se una fonte non risponde, tiene i dati dell'aggiornamento precedente. Ci mette circa un minuto (il sito della Camera è lento).
Poi l'app sul telefono si aggiorna da sola.

Fonti: camera.it, dati.senato.it, senato.it, governo.it, data.europarl.europa.eu.

Da aggiornare a mano (in `src/data/contenuti.ts`): sondaggi (Supermedia YouTrend/AGI) e scadenze elettorali.
Le notizie invece arrivano da sole, dai feed RSS elencati in `src/data/notizie.ts`.

## Com'è organizzata

```
src/
  app/                  le schermate (ogni file è una pagina)
    (tabs)/             le 5 schede della barra in basso
      index.tsx         Oggi
      parlamento.tsx    Parlamento
      politici.tsx      Politici
      test.tsx          Test
      scopri.tsx        Scopri
    politico/[id].tsx   scheda di un politico
    legge/[id].tsx      legge spiegata
    tuo-parlamentare.tsx, confronto.tsx, notifiche.tsx, risultato.tsx,
    governo.tsx, europa.tsx, elezioni.tsx, sondaggi.tsx
  components/           pezzi riusabili (card, pulsanti, emiciclo…)
  data/parlamento.json  DATI VERI (creati da npm run dati)
  data/parlamento.ts    legge i dati veri e prepara gruppi, colori, voti
  data/contenuti.ts     glossario, quiz, sondaggi, elezioni
  data/test.ts          le 15 proposte del test e le posizioni dei partiti, con le fonti
  data/notizie.ts       le fonti delle notizie (RSS)
scripts/aggiorna-dati.mjs   lo script che scarica i dati ufficiali
  theme.ts              colori e font di Politeca
```

## A che punto siamo

- [x] Fase 1 – Preparazione
- [x] Fase 2 – Tutte le schermate, con dati di esempio
- [x] Fase 3 – Dati veri: Parlamento, Governo, Europa, leggi in corso, notizie, sondaggi, test
- [ ] Voti e collegi dei deputati (quando torna l'archivio SPARQL della Camera)
- [ ] Server: aggiornamento automatico dei dati e notifiche push
- [ ] Fase 4 – Notizie automatiche e notifiche
- [ ] Fase 5 – Test completo, Governo, Europa, Elezioni, Sondaggi con dati veri
- [ ] Fase 6 – Pubblicazione (prima Google Play, poi App Store)

## Aggiornamento automatico (anche a PC spento)

- Le **notizie** si aggiornano da sole: le scarica direttamente il telefono.
- **Parlamento, Governo ed Europa**: il file `.github/workflows/aggiorna-dati.yml` fa girare lo stesso script di `npm run dati` sui server di GitHub ogni 6 ore, gratis. Basta caricare il progetto su GitHub e scrivere in `src/config.ts` l'indirizzo del file `parlamento.json` (inizia con `https://raw.githubusercontent.com/...`). L'app lo scarica a ogni apertura.
