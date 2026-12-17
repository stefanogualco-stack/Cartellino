# Turni Gualco su Cloudflare

Calendario personale dei turni. Le pagine sono statiche; un piccolo Worker (`src/worker.js`) conserva i dati in Cloudflare, così si vedono da ogni dispositivo. Non servono chiavi né password: la sincronizzazione è automatica.

## Struttura
- `public/`: l'app (`index.html`, `style.css`, `app.js`, `sw.js` per l'uso offline, `_headers`)
- `src/worker.js`: rotta `/api/data` con archiviazione in un Durable Object
- `wrangler.jsonc`: configurazione Cloudflare

## Sviluppo in locale
1. `npm install`
2. `npm run dev` e apri l'indirizzo mostrato (di solito http://localhost:8787)

## Pubblicazione (una volta sola, poi tutto è automatico)
1. `npx wrangler login`
2. `npm run deploy`
3. Cloudflare mostra l'indirizzo `turni-gualco-0xw6jajp.<tuo-nome>.workers.dev`. Aprilo sui tuoi dispositivi e usa "Aggiungi a Home" da Safari. Da quel momento i dati si sincronizzano da soli.

## Come funziona la sincronizzazione
- Ogni giorno ha l'ora dell'ultima modifica: unendo due dispositivi vince, giorno per giorno, la modifica più recente.
- La prima volta i dati già presenti sul dispositivo vengono uniti a quelli del server, senza cancellare nulla.
- Si aggiorna da sola a ogni modifica, quando riapri l'app, quando torna la connessione e ogni minuto con l'app aperta.
- Senza rete puoi lavorare normalmente: i dati restano sul dispositivo e si sincronizzano appena possibile.
- Se due dispositivi modificano lo stesso giorno nello stesso momento, resta l'ultima modifica.

## Privacy
Non c'è nessuna password: chi conosce l'indirizzo esatto dell'app può leggere e modificare i dati. Per questo il nome del Worker contiene un suffisso casuale, la pagina è esclusa dai motori di ricerca e l'indirizzo va tenuto per te. Se in futuro vuoi un accesso con account, puoi attivare Cloudflare Access davanti all'indirizzo dal pannello Cloudflare: non serve cambiare il codice.

## Aggiornamenti dell'app
Dopo un deploy chiudi e riapri l'app una volta per vedere le modifiche. Se aggiungi file a `public/`, inseriscili anche nell'elenco `F` di `sw.js`.

## Backup
Dal pannello "Impostazioni e backup" puoi esportare e importare un file `.json`: fallo ogni tanto.
