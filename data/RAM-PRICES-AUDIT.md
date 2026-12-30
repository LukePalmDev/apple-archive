# Verifica RAM Apple Watch e prezzi mancanti

Verifica del 16 settembre 2026. Esaminati tutti i 20 modelli Apple Watch e tutti i campi prezzo delle varianti dell’archivio.

## RAM

| Modelli | RAM precedente | RAM verificata |
| --- | --- | --- |
| Series 0, Series 1, Series 2 | 512 MB | 512 MB |
| Series 3 | 768 MB | 768 MB |
| Series 4, Series 5, SE (1ª gen) | 1 GB | 1 GB |
| Series 6, Series 7, Series 8, SE (2ª gen), Ultra | 1 GB | 1.5 GB |
| Series 9, Series 10, Series 11, Ultra 2, Ultra 3, SE (3ª gen) | 1 GB | 2 GB |
| Series 12, Ultra 4 | 4 GB | 4 GB |

Corrette 11 schede. La RAM è comune alle varianti GPS e Cellular e alle diverse dimensioni dello stesso modello; resta nel JSON del modello.

### Metodo e fonti

Apple non indica la RAM nelle normali schede commerciali dei Watch. I valori sono stati confrontati con dati tecnici e analisi dei dispositivi, senza confondere RAM e archiviazione.

- Generazioni iniziali: [ricerca di Max Bazaliy, Black Hat Europe 2017](https://www.blackhat.com/docs/eu-17/materials/eu-17-Bazaliy-Jailbreaking-Apple-Watch.pdf), pagina 3, e [analisi iFixit/Chipworks del primo Watch](https://www.ifixit.com/News/7184/apple-watch-x-ray-teardown).
- Da Series 4 a Series 11, inclusi SE e Ultra: [database del progetto di analisi firmware ipsw, revisione fissata](https://github.com/blacktop/ipsw/blob/e53264e856036db8adab08e48c3f37bade54f480/pkg/info/data/ipsw_db.json). Controllati gli identificativi hardware di entrambe le connettività: Watch4 e Watch5 hanno `mem_class: 1`; Watch6 ha `15`; Watch7 ha `2`. Watch5,9–12 identifica SE 1; Watch6,10–13 identifica SE 2; Watch7,13–16 identifica SE 3.
- La classe 15 è interpretata come 1,5 GB, coerentemente con [la lettura diretta del campo diagnostico `dramSize` su Series 6](https://www.reddit.com/r/AppleWatch/comments/1o6ofnt/series_6_memory_size/). È una classe interna, non un valore di 15 GB. L’associazione agli altri Watch6 deriva dai rispettivi record hardware, non dalla sola somiglianza dei processori.
- Series 12 e Ultra 4: [verifica di MacRumors in Xcode 27](https://www.macrumors.com/2026/09/10/apple-watch-series-12-ultra-4-increased-ram/), che conferma 4 GB e il precedente passaggio a 2 GB da Series 9. Il database ipsw consultato non riporta ancora la classe di memoria dei Watch8.

Alcune raccolte di specifiche riportano ancora 1 GB per quasi tutti i modelli. Per risolvere la discrepanza sono stati privilegiati i record hardware e le misurazioni rispetto a queste tabelle. Non è stata eseguita una misurazione fisica locale dei dispositivi né un’ispezione di Xcode installato.

## Prezzi prima incogniti

Prezzi italiani al lancio, IVA inclusa; per Series 12 si tratta del listino di preordine, con disponibilità dal 18 settembre 2026. Le righe Watch rappresentano la configurazione base in alluminio.

| Prodotto e variante | Prezzo EUR inserito |
| --- | ---: |
| AirPods (1ª gen), custodia Lightning | 179 |
| Apple TV HD, 32 GB | 179 |
| Apple TV HD, 64 GB | 229 |
| Series 12, 42 mm, GPS + Cellular | 579 |
| Series 12, 46 mm, GPS | 509 |
| Series 12, 46 mm, GPS + Cellular | 629 |

Fonti:

- [Comunicato Apple Italia del 7 settembre 2016](https://www.apple.com/it/newsroom/2016/09/07Apple-Reinvents-the-Wireless-Headphone-with-AirPods/): AirPods e custodia, 179 euro IVA inclusa.
- [DDay, apertura degli ordini italiani del 26 ottobre 2015](https://www.dday.it/redazione/17978/apple-tv-in-italia-da-oggi-a-partire-da-179-euro): Apple TV 32/64 GB a 179/229 euro, confrontati anche con [Hardware Upgrade del 27 ottobre 2015](https://www.hwupgrade.it/news/apple/la-nuova-apple-tv-arriva-in-italia-prezzi-e-disponibilita_59328.html).
- [Rilevazione del listino italiano di TuttoTech del 10 settembre 2026](https://www.tuttotech.net/news/2026/09/10/apple-riorganizzazione-gamma-iphone-16-17e-17-18-pro-max-duo-watch-series-12-ultra-4-se-3.html): prezzi Series 12 distinti per materiale, dimensione e connettività. Il configuratore Apple consultato non esponeva i prezzi delle singole varianti nel testo accessibile.

Completati tutti e sei i prezzi incogniti. I prezzi USD già presenti non sono stati modificati. Le fonti sono aggiunte anche alle singole schede dei prodotti.
