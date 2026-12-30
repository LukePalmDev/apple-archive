# HANDOFF

## Istruzioni per chi prende in carico il lavoro

- **Prima di iniziare:** leggi questo file e le regole del repository. Controlla branch, `git status --short`, diff e ultimi commit. Apri i file indicati e verifica i risultati rilevanti prima di dare per buono lo stato annotato. Se il file è vuoto e il compito è nuovo, compila il piano prima di modificare il codice. Se devi riprendere ma manca l'obiettivo, chiedilo: non dedurlo dal solo diff.
- **Mentre lavori:** assegna ID stabili ai punti del piano (`P1`, `P2`…). Aggiorna lo stato e la prossima azione dopo ogni blocco significativo, anche se non è ancora verificato. Non aspettare la fine della sessione: potrebbe interrompersi. Segna un punto come completato solo quando soddisfa il suo criterio e hai annotato la verifica; separa «implementato» da «verificato».
- **Al cambio di agente:** tratta la seconda parte come una fotografia da aggiornare, non come un diario da allungare. Mantieni nel piano i punti chiusi e le decisioni che servono ancora. Se il codice e la nota non coincidono, verifica lo stato effettivo e correggi la nota; non sovrascrivere modifiche altrui. Cambia agente sullo stesso checkout e lascia un solo agente scrivere sullo stesso branch alla volta.
- Questo file documenta il lavoro: non concede permessi per commit, push, deploy, spese o azioni esterne. Non includere segreti, dati privati o trascrizioni integrali. Le richieste più recenti dell'utente prevalgono sulle note storiche.

## 1. Piano di implementazione

**Obiettivo del progetto o della fase:** integrare `origin/main` con gli audit locali di settembre (software, RAM, schermi, prezzi) su un branch dedicato. Primo di quattro lavori: da questo branch partono gli altri.
**Vincoli e fuori ambito:** niente push, PR, commit o merge su `main`, riscrittura della storia o force. Nessuna aggiunta o correzione di dati di prodotto (spetta ai lavori successivi).
**Criteri di riuscita:** working tree pulito, branch con entrambe le parti, `validate.py` e `test-derived.mjs` superati, sito provato in locale.
**Decisioni da preservare e perché:** la scheda modello dice "Periodo di vendita"; "Commercializzato" è solo l'intestazione della tabella di categoria (senza l'eccezione in `js/views/model.js` la fusione l'avrebbe estesa alla scheda).

| ID | Punto del piano | Stato | Criterio di completamento / prova |
| --- | --- | --- | --- |
| P1 | Copia di sicurezza fuori dal repo | Verificato | Ripristino di prova: checksum identici 19/19 |
| P2 | Branch, commit locale, merge di `origin/main` | Verificato | Audit `cdb2a81`, merge `e527a3d`; `main` invariato |
| P3 | Risoluzione conflitti e controllo dei merge automatici | Verificato | Tre conflitti risolti (`columns.js`, `category.js`, `styles.css`) più l'etichetta in `model.js`; righe cambiate dai due lati presenti |
| P4 | Validazione, test, prova in browser desktop e mobile | Verificato | Vedi "Ultima verifica" |

Stati: Da fare · In corso · Implementato, da verificare · Verificato · Bloccato.

## 2. Stato dei lavori e ripresa

- **Ultimo aggiornamento, branch e commit di riferimento:** 30/12/2026, `integrazione/catalogo-2026-12`, merge `e527a3d` (`main` 78a12c2 + `origin/main` 6cc77ed).
- **Ultima richiesta dell'utente:** sincronizzare con `origin/main` preservando tutte le modifiche locali; niente push, PR o commit su `main`; nessun dato di prodotto aggiunto o corretto.
- **Punto del piano su cui stavi lavorando:** concluso. I lavori successivi (copertura prodotti e fonti; categoria Mac) partono da questo branch.
- **Cosa è stato salvato e dove:** tutto committato sul branch; copia di sicurezza dello stato precedente in `~/Backups/apple-archive-2026-12-30-pre-integrazione/` (istruzioni in `LEGGIMI.txt`).
- **Ultima verifica eseguita:** `python3 tools/validate.py --warnings` senza errori (7 avvisi per `fonti` vuote); `node --test tools/test-derived.mjs` 7/7 (Node 26); Chrome headless a 1440 e 390 px su home, 5 categorie, 139 schede, confronto, ricerca, statistiche: nessun errore in console; a 320 px nessuno scorrimento orizzontale della pagina. Non provati: Safari, dispositivi reali, CI (usa Node 22), pubblicazione.
- **Blocchi, tentativi da non ripetere o decisioni aperte:** a 320 px le colonne fisse (casella e modello) lasciano 74–85 px di scorrimento su iPad, Apple TV e cuffie: da decidere se tenerle fisse su schermi stretti. Preesistenti e non toccati: la ricerca trova anche testo negli URL delle fonti; `setup-node` resta `@v4`.
- **Prossima azione concreta:** creare i branch dei lavori successivi da `integrazione/catalogo-2026-12` ed eseguire `validate.py` e il test prima di modificare i dati.

## 3. Categoria Mac (branch `dati/categoria-mac`)

- **Aggiornato:** 30/12/2026. Parte da `f052ed8`.
- **Obiettivo:** Mac con chip M (M1 → M6) e MacBook Neo in vendita al 30/12/2026; niente Intel. Poi pubblicazione su `main`, solo a controlli superati e solo quando `origin/main` contiene `f052ed8`.
- **Stato:** dati (42 modelli, 115 configurazioni), schema, validatore, test e interfaccia fatti e verificati sul branch.
- **Decisioni:** una riga = configurazione standard al lancio; le opzioni su ordinazione sono solo i massimi in `modelli.json`; le modifiche di listino successive al lancio non sono righe (regole complete in `data/SCHEMA.md`). Cambio di 04/2021 e 03/2026 allineato a quello già usato nelle altre categorie (0,84 e 0,86), anche se la media BCE arrotonda a 0,83 e 0,87.
- **Limiti dei dati:** prezzi per configurazione e distinzione standard/su ordinazione presi da EveryMac; 59 prezzi italiani su 115 compaiono anche nei comunicati Apple in italiano. Peso del Mac Pro Rack da EveryMac.
- **Ultima verifica:** `validate.py` senza errori; `test-derived.mjs` 7/7; Chrome headless a 320, 390 e 1440 px senza errori del sito né scorrimento orizzontale di pagina; pagine delle altre categorie con testo invariato rispetto a `f052ed8`, salvo la voce Mac nelle statistiche e i Mac nei risultati di ricerca. Non provati: Safari e dispositivi reali.
- **Prossima azione:** `git fetch`; quando `origin/main` contiene `f052ed8`, merge nel branch, ripetere i controlli (la tabella su telefono dipende dalla soluzione pubblicata con quel branch) e push normale su `main`.
