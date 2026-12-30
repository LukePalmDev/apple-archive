/* ============================================================
   Particolarità della categoria Mac. Una riga qui non è solo un
   taglio di archiviazione ma una configurazione: chip, core, RAM e
   SSD cambiano insieme, e con loro a volte porte, batteria e peso.
   ============================================================ */

import { isNA } from './utils.js';

/* Ordine di lettura delle schede nella pagina modello */
export const MAC_ORDINE = [
  'processore', 'cpu_core', 'gpu_core', 'ram', 'archiviazione', 'schermo', 'batteria', 'porte',
  'peso_g', 'processore_massimo', 'ram_massima', 'archiviazione_massima',
  'data_presentazione', 'data_commercializzazione', 'os_lancio', 'periodo_vendita', 'software'
];

export const chipBreve = r => String(r.processore || '').replace(/^Apple /, '');

/* I chip di un modello, senza ripetizioni: "M1 Pro · M1 Max" */
export function chipDelModello(rows) {
  return [...new Set(rows.map(chipBreve))].filter(Boolean).join(' · ');
}

/* Titolo di una configurazione: "M1 Pro · RAM 16 GB · 512 GB" */
export const titoloConfig = r => [chipBreve(r), 'RAM ' + r.ram, r.archiviazione].join(' · ');

/* Campi già nel titolo o nella riga dei core di ogni card prezzo */
export const MAC_IN_CARD = ['processore', 'cpu_core', 'gpu_core', 'ram', 'archiviazione'];

/* Valori distinti di un campo, ciascuno con le configurazioni a cui si
   applica. Restituisce una riga per valore, pronta per andare a capo.
   Il chip basta come etichetta; se non distingue (due iMac M3 con porte
   diverse) si aggiungono i core GPU. */
export function valoriPerChip(rows, key, formato = v => v) {
  const conValore = rows.filter(r => !isNA(r[key]));
  const distinti = [...new Set(conValore.map(r => String(r[key])))];
  if (distinti.length < 2) return distinti.map(formato);
  const etichette = etichetta => distinti.map(v =>
    [...new Set(conValore.filter(r => String(r[key]) === v).map(etichetta))]);
  let gruppi = etichette(chipBreve);
  const tutte = gruppi.flat();
  if (new Set(tutte).size < tutte.length) {
    gruppi = etichette(r => `${chipBreve(r)} con GPU ${r.gpu_core}`);
  }
  return distinti.map((v, i) => `${gruppi[i].join(', ')}: ${formato(v)}`);
}
