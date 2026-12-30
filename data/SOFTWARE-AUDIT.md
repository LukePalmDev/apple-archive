# Verifica software e schermi Apple Watch — 16 settembre 2026

## Perimetro

Controllati i valori della colonna `software` delle cinque categorie attive:
55 iPhone, 45 iPad, 20 Apple Watch, 7 Apple TV e 12 cuffie (139 modelli).
La verifica riguarda le versioni **major**, non ogni patch, la possibilità di
downgrade o la disponibilità di tutte le funzioni su ogni modello.

Il conteggio resta inclusivo: iOS 4–7 conta 4 cicli; iOS 18–27 ne conta 3.
I prodotti annunciati con OS 27 sono rappresentati con la versione prevista al lancio.
Mac non contiene ancora modelli attivi; le cuffie usano firmware propri e non
partecipano al conteggio degli OS major.

## Correzioni software

| Modello | Prima | Dopo |
|---|---|---|
| Apple Watch Series 5 | watchOS 6–11 | watchOS 6–10 |
| Apple Watch SE (1ª gen) | watchOS 7–11 | watchOS 7–10 |
| Apple Watch Series 6 | watchOS 7–11 | watchOS 7–26 |
| Apple Watch Series 7 | watchOS 8–11 | watchOS 8–26 |
| iPad (7ª gen) | iPadOS 13–17 | iPadOS 13–18 |
| iPad mini (5ª gen), iPad Air (3ª gen) | iPadOS 13–26 | iOS 12; iPadOS 13–26 |
| Apple TV (1ª gen), 160 GB | Apple TV Software 2–3 | Apple TV Software 1–3 |

Altri 10 iPad avevano il nome della piattaforma errato: iOS oltre la versione 12
oppure iPadOS prima della versione 13. Gli estremi numerici erano corretti e sono
stati conservati, separando la storia in `iOS …–12; iPadOS 13–…`:
Air 2, iPad di quinta e sesta generazione, mini 4, Pro 12.9" di prima, seconda e
terza generazione, Pro 9.7", Pro 10.5" e Pro 11" di prima generazione.

Corretto anche l'anno di Apple TV Software 3: **2009**, non 2010.

### Fonti delle correzioni

- [Tabella Apple Watch / watchOS](https://support.apple.com/en-ie/118490):
  versioni iniziali e limiti di Series 0–5 e SE di prima generazione.
- [Annuncio watchOS 26](https://www.apple.com/newsroom/2025/06/watchos-26-delivers-more-personalized-ways-to-stay-active-and-connected/)
  e [compatibilità watchOS 27](https://www.apple.com/os/watchos/):
  Series 6, 7, 8, SE 2 e Ultra originale si fermano alla major 26.
- [Disponibilità di iPadOS 18](https://www.apple.com/newsroom/2024/09/ipados-18-is-now-available/):
  include iPad di settima generazione.
- [Lancio di Air 3 e mini 5](https://www.apple.com/newsroom/2019/03/all-new-ipad-air-and-ipad-mini-deliver-dramatic-power-and-capability/)
  e [uscita di iPadOS nel settembre 2019](https://www.apple.com/newsroom/2019/09/new-version-of-the-most-popular-ipad-starts-shipping-tomorrow/):
  i modelli di marzo 2019 appartengono ancora alla generazione iOS 12.
- [Apple TV da 160 GB nel maggio 2007](https://www.apple.com/newsroom/2007/05/30YouTube-Coming-to-Apple-TV/)
  e [cronologia degli annunci Apple TV](https://www.apple.com/newsroom/archive/apple-tv/?page=15):
  la variante precede il software 2 del 2008.
- [Lancio di Apple TV Software 3](https://www.apple.com/au/newsroom/2009/10/29Apple-Introduces-Apple-TV-3-0-Software-With-Redesigned-User-Interface/): ottobre 2009.

## Compatibilità confermate

- **iPhone**: nessun estremo da correggere. Le major finali archiviate sono 3 per
  2G, 4 per 3G, 6 per 3GS, 7 per iPhone 4, 9 per 4S, 10 per 5/5c, 12 per
  5s/6/6 Plus, 15 per 6s/6s Plus/SE 1/7/7 Plus, 16 per 8/8 Plus/X, 18 per
  XS/XS Max/XR e 27 per i modelli compatibili successivi, compresi SE 2/3.
- **iPad**: prima generazione a 5; iPad 2/3 e mini originale a 9; iPad 4 a 10;
  Air originale e mini 2/3 a 12; Air 2 e mini 4 a 15; iPad 5, Pro 9.7" e
  Pro 12.9" originale a 16; iPad 6, Pro 10.5" e Pro 12.9" di seconda
  generazione a 17; iPad 7 a 18. I modelli fermati a 26 sono iPad 8, mini 5,
  Air 3, Pro 11" originale e Pro 12.9" di terza generazione. Gli altri iPad
  presenti nell'archivio supportano 27.
- **Apple Watch**: Series 0 a 4; Series 1/2 a 6; Series 3 a 8; Series 4/5
  e SE 1 a 10; Series 6/7/8, SE 2 e Ultra a 26. Series 9–12, Ultra 2–4 e
  SE 3 supportano 27.
- **Apple TV**: prime tre generazioni rispettivamente a Apple TV Software
  3, 6 e 7; HD e 4K di prima generazione a tvOS 26; 4K di seconda e terza
  generazione a tvOS 27. La numerazione commerciale di Apple TV Software
  non va confusa con la versione iOS interna del firmware.
- **Cuffie**: `n.d.` indica che un intervallo iOS/watchOS non è applicabile.
  Gli [aggiornamenti firmware AirPods](https://support.apple.com/en-nz/106340)
  seguono una numerazione distinta.

### Riferimenti di compatibilità storica

I limiti delle major si ricavano incrociando l'ultima versione compatibile con
l'elenco della major successiva, non dalla data di fine vendita:

- [iOS 3.1.3](https://support.apple.com/en-gb/104157),
  [iOS 4](https://support.apple.com/en-gb/104167),
  [iOS 5](https://support.apple.com/en-ca/102998),
  [iOS 6](https://support.apple.com/en-il/103599),
  [iOS 7](https://support.apple.com/pt-br/HT5966),
  [iOS 8](https://support.apple.com/en-ae/103819).
- [iOS 9](https://support.apple.com/en-us/103713),
  [iOS 10](https://support.apple.com/en-us/103630),
  [iOS 11](https://support.apple.com/en-au/103832),
  [iOS 12](https://support.apple.com/en-ca/103695),
  [iOS/iPadOS 13](https://support.apple.com/en-kz/103821).
- [iOS/iPadOS 15](https://support.apple.com/en-asia/103235),
  [iOS/iPadOS 16](https://support.apple.com/en-ie/103267),
  [iOS/iPadOS 17](https://support.apple.com/en-ae/120949),
  [iPadOS 18](https://www.apple.com/newsroom/2024/09/ipados-18-is-now-available/).
- [iPhone con iOS 27](https://www.apple.com/os/ios/),
  [rilasci Apple con destinatari OS 26/27](https://support.apple.com/en-us/100100),
  [Apple TV compatibili con tvOS 27](https://support.apple.com/guide/tv/which-apple-tv-4k-model-do-i-have-atvbac878c90/tvos).

## Schermi Apple Watch

La colonna mantiene la diagonale in pollici, distinta dalla cassa in millimetri
e dalla risoluzione in pixel. Corretti 10 record di variante:

| Modello | Cassa | Diagonale |
|---|---|---|
| Series 10 e 11 | 42 mm | 1.77" (era 1.89") |
| Series 12 | 42 mm | 1.77" (prima riportava solo pixel) |
| Series 12 | 46 mm | 1.96" (prima riportava solo pixel) |
| Ultra 3 | 49 mm | 1.98" (era 1.92") |
| Ultra 4 | 49 mm | 1.98" (prima riportava solo pixel) |

Fonti: [Series 10, Vidéotron](https://www.videotron.com/en/support/mobile/devices/apple-watch-series-10),
[Series 11, Vidéotron](https://www.videotron.com/en/support/mobile/devices/apple-watch-series-11),
[Series 12, OLED-Info](https://www.oled-info.com/apple-watch-series-12),
[Ultra 3, OLED-Info](https://www.oled-info.com/apple-watch-series-11-watch-ultra-3-watch-se-3),
[Ultra 4, OLED-Info](https://www.oled-info.com/apple-watch-ultra-4).
Le risoluzioni dei modelli 2026 sono confrontate con le schede
[Series 12 Apple](https://www.apple.com/apple-watch-series-12/specs/) e
[Ultra 4 Apple](https://www.apple.com/apple-watch-ultra-4/specs/).
Ultra e Ultra 2 mantengono 1.92".

## Controlli ripetibili

`python3 tools/validate.py` verifica le righe JSON/CSV unite.
`node --test tools/test-derived.mjs` verifica piattaforme, major inesistenti,
intervalli iOS/iPadOS, conteggio inclusivo, ordinamento e regressioni corrette.
Entrambi vengono eseguiti anche dal workflow di validazione.
