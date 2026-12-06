# Cozy Coloring Chaos

Vetrina statica multilingue: libri da colorare, quaderni/agende e libri-gioco.

## Anteprima della riorganizzazione

La nuova interfaccia è locale, in attesa di revisione. Avviare con `npm start` e aprire l’indirizzo indicato dal server. Non pubblicare prima della revisione di Marco.

- `preferences.js`: lingua del sito, lingua dei libri e marketplace salvati separatamente. I primi valori sono suggeriti dal paese IP tramite `https://api.country.is/`; se il servizio non risponde, si usa il paese della lingua del browser. Le scelte esplicite hanno sempre precedenza.
- `studio.js`, `studio.css`, `design-system.css`: quattro ingressi per tipo di libro, traduzioni, componenti pubblici e interfaccia responsive. Il selettore lingua mobile resta collassato.
- `catalog.js`: unica fonte pubblica delle edizioni e delle offerte Amazon verificate. Gli store senza offerta verificata sono dichiarati; il pulsante indica lo store effettivo. `purchase.js` è condiviso da schede, anteprime e conferme campione.
- `script.js`: catalogo interattivo e finestre esistenti, con i medesimi identificativi per tutti i sample e video.
- `campaign.js`: banner originali, con edizione del quaderno risolta dalla lingua dei libri e testi dalla lingua del sito.
- `assets/editorial`: quattro allegati forniti da Marco, ottimizzati in due risoluzioni per categoria. Nessuna immagine generata sostituita è rimasta nel repository.
- Le copie WebP delle copertine servono al catalogo; originali e PDF sono mantenuti per i flussi già pubblicati.

## Flussi da preservare

Invio sample: endpoint, template, allegati e servizio Brevo in `api/send-free-sample.js` invariati. Non usare dati reali per prove automatiche.

Video TikTok: logica admin, autenticazione, importazione e API invariati; nella pagina admin cambiano solo i riferimenti al catalogo condiviso. Non caricare o modificare video per un controllo visivo.

Fascicoli dei lettori: mantenere integralmente la cartella dedicata e il suo registro di route permanenti. Nessun collegamento pubblico ai fascicoli, anche nella scheda commerciale del libro.

## Verifiche

- `npm run test:storefront`: preferenze, paese, integrità dei flussi rispetto alla versione pubblicata e richieste dei 16 sample con provider email simulato.
- Anteprima campioni senza invii: `/?simulateSample=success` oppure `/?simulateSample=error`, solo localhost. Il banner dichiara sempre la simulazione.
- Prova admin senza pubblicazioni: `/__preview/videos/start`, solo sul server locale. Login e servizi sono simulati in memoria; il pulsante «Termina test» elimina la sessione di prova. `tests/preview-videos.js` non è caricato dal sito pubblico.
- Suite dei minisiti: vedere la documentazione della cartella dedicata.

La documentazione tecnica storica in `ARCHITECTURE.md` descrive il servizio di invio esistente.

Il resoconto del collaudo, i riferimenti grafici e i limiti delle prove sono in [DESIGN.md](DESIGN.md).
