# ALIBI PER DUE · Minisito Investigativo

Modulo autonomo integrato nel sito **Cozy Coloring Chaos** (`https://cozycoloringchaos.com`) dedicato ai lettori di **ALIBI PER DUE – Il libro-gioco investigativo per coppie** (Lucas C. Morica).

---

## 1. Vincolo di Immutabilità degli Indirizzi (Contratto Permanente)

> **ATTENZIONE CRITICA:** I dieci URL dell'edizione italiana sono stampati nei QR code fisici del libro cartaceo.  
> **NON rigenerare MAI il codice segreto presente in `config/permanent-routes.json` durante build, deploy o refactoring futuri.**

- Il codice dell'edizione italiana (`it`) è stato generato una sola volta con `crypto.randomInt` su alfabeto alfanumerico minuscolo ad alta leggibilità da 8 caratteri (~40 bit di entropia, privo di caratteri ambigui `0/o`, `1/i/l` per facilitare la digitazione dal libro stampato).
- Le pagine sono servite come route statiche pulite su GitHub Pages al percorso:
  `https://cozycoloringchaos.com/alibi-per-due/it/<CODICE>/01` ... `/10`
- Gli indirizzi sono intenzionalmente esclusi dalla navigazione pubblica, da `index.html`, `authors.html`, `fan-videos.html`, dalle sitemap e da qualsiasi script di analytics (`gtag.js` assente).
- Ogni pagina include `<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">` e `<meta name="referrer" content="no-referrer">`.

### Migrazione futura senza rompere i QR code
Se in futuro dovesse cambiare la struttura interna dell'applicazione o il dominio/framework:
1. Conservare i file o configurare redirect HTTP `301 Moved Permanently` dalle esatte route originarie `/alibi-per-due/it/<CODICE>/01` ... `10` verso le nuove destinazioni.
2. Non inserire mai `Disallow: /alibi-per-due/` in `robots.txt` per evitare di impedire ai motori di ricerca la lettura del tag `noindex`.

---

## 2. Architettura del Modulo

```text
alibi-per-due/
├── app/
│   ├── main.js                   # Entry point e lazy loading della soluzione
│   ├── i18n.js                   # Motore di localizzazione rigoroso (nessun fallback silenzioso)
│   ├── router.js                 # Gestione viste interne (#menu, #mara, #elias, #spoiler-check, #solution, #epilogue)
│   ├── components/               # Componenti UI riutilizzabili per tutti i 10 casi
│   └── diagrams/                 # Diagrammi vettoriali HTML/SVG per ciascun caso + convergenza finale
├── assets/shared/                # Immagini WebP ottimizzate e condivise fra tutte le lingue
├── config/
│   ├── permanent-routes.json     # Registro immutabile dei codici permanenti e degli URL
│   ├── asset-manifest.json       # Mappa logica asset <-> file WebP condivisi
│   └── supported-locales.json    # Registro delle edizioni linguistiche e stato ready/validated
├── data/cases/                   # Dati matematici/strutturali indipendenti dalla lingua (01..10.solution.json)
├── it/<CODICE>/01..10.html       # Entry shell minimali identiche (prive di spoiler)
├── locales/it/
│   ├── common.json               # Stringhe UI globali
│   └── cases/01..10.{public,secret}.json
├── scripts/
│   ├── generate-routes.mjs       # Genera entry shell (preserva sempre i codici esistenti)
│   ├── optimize-assets.py        # Converte e ottimizza le immagini in WebP condiviso
│   ├── validate-i18n.mjs         # Blocca edizioni incomplete o con traduzioni parziali
│   └── generate-qrcodes.mjs      # Genera QR SVG/PNG >=1200x1200 + CSV + verifica decodifica
├── styles/alibi.css              # Design system noir (Roboto, #171614, #26231F, #F2EDE3, #8F2424)
└── tests/run-tests.mjs           # Suite automatica di collaudo
```

---

## 3. Posizione di Contenuti, Traduzioni e Asset

- **Contenuti pubblici (senza spoiler):** `alibi-per-due/locales/<lang>/cases/XX.public.json` (titolo, ambientazione, introduzione, aiuti progressivi a 3 livelli).
- **Contenuti riservati (caricati on-demand dopo la conferma anti-spoiler):**
  - `alibi-per-due/locales/<lang>/cases/XX.secret.json` (colpevole, fasi B–E, etichette dei diagrammi, epilogo integrale).
  - `alibi-per-due/data/cases/XX.solution.json` (valori numerici, coordinate, orari e matrici condivise).
- **Asset grafici:** `alibi-per-due/assets/shared/*.webp`, mappati in `config/asset-manifest.json`. Non duplicare immagini per nuove lingue.

---

## 4. Procedura per Modificare Aiuti o Soluzioni

1. Modificare il file JSON del caso interessato in `alibi-per-due/locales/it/cases/XX.public.json` (aiuti/introduzione) o `XX.secret.json` (soluzione/epilogo).
2. Verificare che non vi siano anticipazioni tra Mara ed Elias e che i codici indizio (`M1..M7`, `E1..E4`) corrispondano al manoscritto.
3. Eseguire i test di validazione:
   ```bash
   node alibi-per-due/scripts/validate-i18n.mjs
   node alibi-per-due/tests/run-tests.mjs
   ```
4. Incrementare `?v=...` in `scripts/generate-routes.mjs` / `app/main.js` se necessario per invalidare la cache CDN, rigenerare gli shell HTML con `node alibi-per-due/scripts/generate-routes.mjs`, committare e fare push su `main`.

---

## 5. Procedura per Aggiungere una Nuova Lingua (es. `en`, `fr`, `es`)

1. Creare `alibi-per-due/locales/<lang>/common.json` traducendo tutte le chiavi di `locales/it/common.json`.
2. Per ciascuno dei dieci casi (`01`..`10`), creare `locales/<lang>/cases/XX.public.json` e `locales/<lang>/cases/XX.secret.json`.
   - **Nota sui cifrari:** cifrari verbali, griglie alfabetiche, esergo (Caso 05), griglia 5×5 (Caso 03 e 10) e frase di Lena (Caso 01) **devono essere ricalcolati e collaudati sull'edizione cartacea tradotta**, non tradotti letteralmente.
3. Generare il codice permanente univoco per la nuova lingua in `config/permanent-routes.json` (con entropia ≥ 128 bit) ed eseguire `node alibi-per-due/scripts/generate-routes.mjs` solo dopo aver impostato `"ready": true` e `"editionValidated": true` in `config/supported-locales.json`.
4. Eseguire `node alibi-per-due/scripts/validate-i18n.mjs`: lo script blocca automaticamente qualsiasi lingua dichiarata pronta ma incompleta, con chiavi mancanti, stringhe vuote o segnaposti.
5. Non inserire selettori di lingua pubblici che espongano gli URL delle altre edizioni.

---

## 6. Deployment, Collaudo e Backup

- **Sviluppo locale:** `npm start` (oppure `node local-server.js`) e aprire `http://localhost:3000/alibi-per-due/it/<CODICE>/01`.
- **Collaudo automatico:** `node alibi-per-due/tests/run-tests.mjs` e `npm test`.
- **Produzione:** GitHub Pages pubblica automaticamente dal branch `main` su `https://cozycoloringchaos.com`.
- **Backup:** conservare una copia di `config/permanent-routes.json`, dell'intero repository GitHub, del manifest CSV dei QR e dei file SVG/PNG generati nella cartella locale del libro (`C:\Users\Marco\Desktop\LIBRI\Books\Lucas.C.Morica\Trivia\`).
