# Redesign e collaudo — 6 dicembre 2026

## Stato della consegna

Anteprima per revisione: http://localhost:3001/. Branch `codex/editorial-redesign`. Nessun push, merge o deploy. Il sito pubblico conserva l'interfaccia precedente. Il connettore GitHub conferma `main` a `bd3c2ed4cb4ca66b00bb064f62770d8ad3b5cbcc`; il dominio non espone un identificativo di deploy verificabile separatamente. La versione locale attende approvazione visiva.

## Direzione applicata

Avorio #f7f1e7, inchiostro #24201e, testo secondario #695e58, vino #792f40, hover #5c2030, righe #d5c7bb. Titoli Georgia, interfaccia Plus Jakarta Sans, marchio Bricolage Grotesque. Scala spazi 4/8/12/16/24/32/48. Pulsanti sobri, campi con label, focus visibile, modali della stessa famiglia. Nessun bottone d'acquisto verde o gradiente ornamentale.

Ultima indicazione applicata: ripristinate le immagini dei banner originali, con titoli e testi descrittivi ricavati dal catalogo al posto degli slogan; sostituite le quattro immagini di categoria con gli allegati di Marco. Ingressi e filtri per tipo: libri da colorare illustrati (8), pixel art/color by number (4), quaderni/agende (4 edizioni), libri-gioco (1). Nessun autore nei nomi delle categorie. Le immagini generate sostituite sono state eliminate dal repository; restano otto WebP responsive derivati dagli allegati. Gli originali sul Desktop non sono stati modificati.

Alibi: copertina autentica orizzontale 11:8, due pagine autentiche dal manoscritto definitivo (personaggi e schema di lettura), nessuna soluzione o collegamento ai fascicoli. L'anteprima si apre anche se il catalogo è filtrato sui libri inglesi, senza cambiare la preferenza del lettore.

## Skill e riferimenti consultati

- [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design): gerarchia compatta, contenuto reale, copertine nel formato originale; quattro ingressi con soggetti distinti, niente titoloni o slogan aggiunti.
- [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines): controlli con label, focus visibile e contenuto nelle finestre, chiusura con Escape, ritorno al controllo di apertura, immagini responsive.
- Principi Impeccable consultati come riferimento; il suo motore non è stato installato o eseguito.

Siti aperti nel browser: [Fitzcarraldo Editions](https://www.fitzcarraldoeditions.com/) per la gerarchia delle copertine; [Chronicle Books](https://www.chroniclebooks.com/) per gli ingressi editoriali; [Persephone Books](https://persephonebooks.co.uk/) per fotografia e accento caldo. Nessun marchio, asset o codice copiato.

Scelte visibili risultanti: categorie prima degli slogan; copertine autentiche senza deformazioni; sistema vino/avorio condiviso da acquisti, anteprime, moduli, conferme ed errori. Biografie e video seguono lo stesso sistema, eliminando sfumature e accenti diversi per autore.

## Architettura e protezioni

`catalog.js` contiene le 17 edizioni pubbliche e l'elenco esplicito delle offerte Amazon verificate. Tutti i 16 oggetti preesistenti sono invariati. `purchase.js` genera lo stesso componente in schede, anteprime e conferme campione. Le offerte attualmente verificate sono 30, su Amazon.com/.it/.fr/.es; Lulu resta disponibile per Cozy Terror, Crazy Cozy e Italian Girls. La verifica riguarda la pagina del prodotto, non giacenza, prezzi o spedizioni. Negli altri marketplace il sito dichiara l'assenza di un link verificato e mostra esplicitamente lo store del collegamento alternativo, senza cambiare la preferenza. Alibi ha esclusivamente Amazon.it B0HTYGJWXG.

`preferences.js` salva separatamente lingua interfaccia, lingua libri e marketplace. Il paese IP suggerisce i valori iniziali; se la ricerca del paese fallisce, si usa il paese della lingua del browser. Le scelte esplicite prevalgono su risposte tardive della geolocalizzazione. Anche il banner risolve l'edizione dell'agenda dalla lingua dei libri e i testi dalla lingua dell'interfaccia. Categorie e navigazione non modificano queste scelte.

Email: validazione → endpoint esistente → Brevo → conferma/errore, PDF per ID libro invariati. TikTok: admin-auth → admin-import (URL) → metadati nel form → admin-videos per salvataggio/pubblicazione. API, configurazioni, dati video e `admin.js` sono identici alla baseline; in `admin.html` sono stati aggiunti soltanto i due script condivisi del catalogo/acquisti.

L'intera cartella dei minisiti è identica alla baseline. Nessuna modifica a codice, URL, redirect o contenuti. Le pagine pubbliche non contengono il codice privato o collegamenti ai fascicoli.

## Esiti del collaudo

| Verifica | Esito e perimetro |
|---|---|
| Produzione e anteprima | Aperte realmente desktop e mobile durante l'analisi iniziale. Il pubblico non è stato aggiornato. |
| Home e immagini finali | Browser desktop 1440 px e mobile 375 px; banner originali, allegati, rapporti delle immagini e assenza di overflow controllati. |
| Quattro ingressi e filtri | 8/4/4/1 edizioni con tutte le lingue; ricerca, cancellazione e stato senza risultati provati. |
| Nove lingue | Home e categorie renderizzate in IT/EN/DE/FR/ES/NL/PL/SV/JA, anche a 375 px, senza overflow orizzontale. |
| Preferenze | Default USA EN/EN/com nei test; selezione UI EN/libri IT/Amazon.es, passaggio UI FR, navigazione e reload nel browser: IT/es conservati. Banner tedesco con agenda italiana verificato. |
| Anteprime | Pagine, colore, navigazione, lente, Escape e ritorno focus verificati; copertina e pagine autentiche di Alibi controllate. |
| Campioni nel browser | Modulo, campi obbligatori, primo campo errato focalizzato, conferma e errore/retry verificati con simulazione dichiarata locale. Nessuna email reale spedita. |
| Campioni nel backend | Tutte le 16 richieste attraversano l'handler originale con Brevo simulato; allegati originali verificati. La consegna reale in casella non è stata provata. |
| Acquisti | Componente identico in scheda/anteprima/conferma; Amazon.it Alibi e pagine prodotto delle altre offerte controllati. Lulu conservato in tutte e tre le superfici. Nessun acquisto eseguito. |
| TikTok admin | UI reale del pannello provata con servizi locali simulati: import URL → metadati → salvataggio nascosto → pubblicazione simulata → reload. Nessuna scrittura sul database reale. |
| TikTok reale | Pannello raggiungibile ma senza sessione admin autenticata: importazione reale e scrittura remota non eseguite. Integrità del codice verificata. |
| Video pubblici | Galleria, filtri, popup, chiusura e rimozione iframe provati. L'embed TikTok risponde ma propone l'apertura nell'app; riproduzione completa non verificabile in questo browser. |
| Dieci QR | Visitati sul dominio prima e dopo l'intervento: tutti i casi corretti, URL conservati, nessun verdetto all'apertura. |
| Regressioni automatiche | `npm run test:storefront` superato; suite minisiti 9/9; confronto API/video/QR con baseline superato; nessun errore JavaScript nella verifica finale desktop. |

Le simulazioni sono attivabili soltanto in localhost, documentate nel README e separate dalle integrazioni di produzione. `tests/preview-videos.js` tiene dati solo in memoria; il pulsante “Termina test” elimina la sessione di prova. Il messaggio di conferma campioni è quello originale, ma il banner locale rende esplicito che l'invio è simulato.

Screenshot fuori dal repository, nella cartella delle visualizzazioni di questa chat: `home-desktop.jpg`, `home-mobile.jpg`, `categories-mobile.jpg`, `catalog-desktop.jpg`, `preview-mobile.jpg`, `sample-mobile.jpg`, `sample-confirmation-mobile.jpg`. Nessun file temporaneo o manoscritto completo nel repository.

## Passo successivo

Revisione visiva di Marco nell'anteprima locale. Prima di pubblicare: approvazione del risultato e, con sessione autorizzata, eventuale prova di consegna reale del sample e importazione TikTok reale. Nessun deploy automatico fa parte di questa consegna.

## Correzione: libri internazionali

Gli 11 titoli di Isaac McClour e Lucia C. Marcos restano visibili con qualsiasi paese, lingua dell'interfaccia e lingua dei libri. La stessa regola centralizzata in `catalog.js` vale per catalogo, conteggi e banner. La lingua dei libri continua a selezionare le edizioni dei titoli non internazionali; marketplace e lingua dell'interfaccia restano indipendenti. Nessuna traduzione o offerta commerciale aggiunta.
