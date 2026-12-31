# HANDOFF

## Istruzioni per chi prende in carico il lavoro

- **Prima di iniziare:** leggi questo file e le regole del repository. Controlla branch, `git status --short`, diff e ultimi commit. Apri i file indicati e verifica i risultati rilevanti prima di dare per buono lo stato annotato. Se il file è vuoto e il compito è nuovo, compila il piano prima di modificare il codice. Se devi riprendere ma manca l'obiettivo, chiedilo: non dedurlo dal solo diff.
- **Mentre lavori:** assegna ID stabili ai punti del piano (`P1`, `P2`…). Aggiorna lo stato e la prossima azione dopo ogni blocco significativo, anche se non è ancora verificato. Non aspettare la fine della sessione: potrebbe interrompersi. Segna un punto come completato solo quando soddisfa il suo criterio e hai annotato la verifica; separa «implementato» da «verificato».
- **Al cambio di agente:** tratta la seconda parte come una fotografia da aggiornare, non come un diario da allungare. Mantieni nel piano i punti chiusi e le decisioni che servono ancora. Se il codice e la nota non coincidono, verifica lo stato effettivo e correggi la nota; non sovrascrivere modifiche altrui. Cambia agente sullo stesso checkout e lascia un solo agente scrivere sullo stesso branch alla volta.
- Questo file documenta il lavoro: non concede permessi per commit, push, deploy, spese o azioni esterne. Non includere segreti, dati privati o trascrizioni integrali. Le richieste più recenti dell'utente prevalgono sulle note storiche. **Il file è pubblico** (il sito serve tutto il repository): niente percorsi locali né dati personali.

## 1. Piano di implementazione

**Obiettivo del progetto o della fase:** integrare `origin/main` con gli audit di settembre (software, RAM, schermi, prezzi), rendere leggibili le tabelle su telefono e computer e pubblicare su `main`.
**Vincoli e fuori ambito:** push su `main` autorizzato dal proprietario quando test e prova nel browser passano; mai force né riscrittura della storia. Nessuna aggiunta o correzione di dati di prodotto in questa fase (spetta ai lavori paralleli).
**Criteri di riuscita:** tabelle leggibili e scorrevoli a 320, 390, 768 e 1440 px nei due temi; `validate.py`, `test-derived.mjs` e prova nel browser superati; Actions verdi e sito online aggiornato.
**Decisioni da preservare e perché:**

- La scheda modello dice "Periodo di vendita"; "Commercializzato" è solo l'intestazione della tabella di categoria (eccezione in `js/views/model.js`).
- La tabella di categoria scorre in un riquadro proprio (`.category-wrap`), così intestazioni e barra orizzontale restano visibili.
- Computer e tablet: casella e nome del modello fissi. Fino a 600 px è fisso solo il nome, compatto e su più righe, e la casella scorre via: con entrambi restavano 74–147 px per i dati.
- Ogni cella è racchiusa in `.cell`, che limita la larghezza delle colonne; sui telefoni nessuna colonna supera lo spazio libero.
- Confronto sui telefoni: colonna delle caratteristiche fissa e stretta.

| ID | Punto del piano | Stato | Criterio di completamento / prova |
| --- | --- | --- | --- |
| P1 | Copia di sicurezza fuori dal repo | Verificato | Ripristino di prova: checksum identici 19/19 |
| P2 | Branch, commit locale, merge di `origin/main` | Verificato | Audit `cdb2a81`, merge `e527a3d` |
| P3 | Risoluzione conflitti e controllo dei merge automatici | Verificato | Tre conflitti (`columns.js`, `category.js`, `styles.css`) più l'etichetta in `model.js` |
| P4 | Validazione, test e prova nel browser dopo il merge | Verificato | Nessun errore |
| P5 | Tabelle per telefono e computer | Verificato | Vedi "Ultima verifica" |
| P6 | Pubblicazione su `main` | Implementato, da verificare | Actions verdi e https://apple.byluke.org aggiornato |

Stati: Da fare · In corso · Implementato, da verificare · Verificato · Bloccato.

## 2. Stato dei lavori e ripresa

- **Ultimo aggiornamento, branch e commit di riferimento:** 30/12/2026, `integrazione/catalogo-2026-12`, poi portato su `main` in fast-forward.
- **Ultima richiesta dell'utente:** sistemare le tabelle per telefono e computer e, se i test passano, pubblicare su `main`.
- **Punto del piano su cui stavi lavorando:** P6.
- **Cosa è stato salvato e dove:** tutto nei commit di `integrazione/catalogo-2026-12` e `main`.
- **Ultima verifica eseguita:** `python3 tools/validate.py --warnings` senza errori (7 avvisi per `fonti` vuote); `node --test tools/test-derived.mjs` 7/7 (Node 26); Chrome headless a 320, 390, 768 e 1440 px: geometria delle 5 tabelle nei due temi, 139 schede, confronto, ricerca e statistiche, 3056 controlli superati, nessun errore in console. Non provati: Safari e dispositivi reali.
- **Blocchi, tentativi da non ripetere o decisioni aperte:** nessun blocco. Preesistenti e non toccati: a 320 px il testo segnaposto della ricerca è troncato; la ricerca trova anche testo negli URL delle fonti; il contatore del confronto include modelli salvati che non esistono più (conta se un modello viene rinominato); `setup-node` resta `@v4`.
- **Prossima azione concreta:** controllare le Actions dell'ultimo commit di `main` e il sito online; poi i lavori paralleli (copertura prodotti e fonti; categoria Mac) integrano `main` nei propri branch, rieseguendo `validate.py` e il test.

## 3. Categoria Mac (branch `dati/categoria-mac`)

- **Aggiornato:** 31/12/2026. Include `origin/main` fino a `bfccc1c` (copertura e fonti).
- **Obiettivo:** Mac con chip M (M1 → M6) e MacBook Neo in vendita; niente Intel. Ultimo incarico: verificare sulle pagine di Apple Store Italia i 56 prezzi che venivano solo da EveryMac. Pubblicazione su `main` autorizzata dal proprietario a controlli superati, con push normale.
- **Stato:** fatto. 56 prezzi confermati, nessuno da correggere; aggiunte 3 configurazioni di serie mancanti (MacBook Pro 14" M2 Max; iMac M6 12 core 16/512 e 24/512 GB): 42 modelli, 118 configurazioni. Fonti Apple Store aggiunte ai modelli verificati. Dettaglio in `data/MAC-PREZZI-AUDIT.md`.
- **Decisioni:** una riga = configurazione standard al lancio; le opzioni su ordinazione sono solo i massimi in `modelli.json`; le modifiche di listino successive al lancio non sono righe (regole complete in `data/SCHEMA.md`). Restano in catalogo i due MacBook Air 13" M5 che in Italia avevano codice su richiesta e negli USA erano di serie. Cambio di 04/2021 e 03/2026 allineato a quello già usato nelle altre categorie (0,84 e 0,86), anche se la media BCE arrotonda a 0,83 e 0,87.
- **Da decidere:** tre configurazioni 2026 con codice articolo italiano ma non di serie negli USA (tabella nell'audit), non inserite.
- **Ultima verifica:** `validate.py` senza errori (1 avviso noto, iPhone 5c); `test-derived.mjs` 8/8; Chrome headless a 320, 390 e 1440 px: pagine Mac senza errori del sito né scorrimento orizzontale, pagine delle altre categorie con testo identico a `bfccc1c` (i pochi caricamenti caduti per il server locale sono riusciti alla ripetizione). Non provati: Safari e dispositivi reali.
- **Prossima azione:** dopo il push controllare le Actions e https://apple.byluke.org; se sono a posto, nessuna.

## 4. Copertura, fonti e prezzi (branch `dati/copertura-e-fonti`)

- **Aggiornato:** 31/12/2026. Include `origin/main` fino a `bfccc1c` (copertura e fonti già pubblicate).
- **Obiettivo:** completare iPhone, iPad, Apple Watch, Apple TV e cuffie con i prodotti usciti fino al 30/12/2026, le fonti mancanti e le specifiche documentabili. `data/mac/` non è stato toccato. Pubblicazione su `main` autorizzata dal proprietario a controlli superati, con push normale.
- **Stato:** fatto. Aggiunti iPad mini (A20 Pro), Apple TV 4K (4ª gen), AirPods Max 2 e i tagli mancanti; rimosso un 17 Pro da 2 TB mai esistito; corretti i prezzi di lancio degli iPad; fonti per tutti i modelli; batteria di iPhone Duo. Dettaglio e fonti in `data/COPERTURA-AUDIT.md`.
- **Decisioni:** colonna facoltativa `variante_aggiunta` per i tagli arrivati dopo il lancio, esclusi da fasce di prezzo del confronto, aumento medio e prezzo di partenza nei grafici; il cambio resta quello del modello.
- **Prezzi italiani degli iPhone (31/12/2026):** richiesta del proprietario. Verificati tutti i 55 modelli sulle copie dell'Apple Store italiano in Internet Archive: 139 prezzi confermati, 33 corretti, nessuno non confermato. Tabelle e fonti in `data/COPERTURA-AUDIT.md`. Criterio: prezzo senza operatore al lancio; i ritocchi successivi non contano. Non riverificati i prezzi in dollari.
- **Avviso noto del validatore:** iPhone 5c 8 GB, scarto Italia/teorico +41% (motivo in `data/COPERTURA-AUDIT.md`).
- **Ultima verifica:** sul risultato unito con la verifica dei prezzi Mac (`0ba220b`): `validate.py` senza errori (1 avviso, quello sopra); `test-derived.mjs` 8/8 (Node 26); browser a 390 e 1280 px: tabelle delle 6 categorie, schede di tutti gli iPhone e Mac, statistiche, ricerca e confronto senza errori in console né scorrimento orizzontale di pagina; i 33 valori corretti compaiono nelle schede. Non provati: Safari e dispositivi reali.
- **Prossima azione:** dopo il push controllare le Actions e https://apple.byluke.org; se sono a posto, nessuna.
