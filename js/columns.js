/* ============================================================
   Definizione delle colonne della tabella di categoria.
   Le colonne extra presenti nel CSV ma non previste dallo schema
   vengono aggiunte automaticamente, senza toccare il codice.
   ============================================================ */

import { esc, titlecase, isNA, num, fmtEur, fmtUsd, fmtPct, segnoMancante } from './utils.js';
import { LABELS, KNOWN } from './state.js';
import { teorico, aumento, anniVendita, anniSupporto, parsePeriodo, lastOsYear, uscitaModello, fmtUscita } from './derived.js';
import { isCompared } from './compare.js';
import { uniqueModels } from './data.js';
import { nomeConUscita } from './ui.js';

/* Caratteristiche pertinenti per categoria, nell'ordine delle colonne. Decide
   la categoria, non i valori: una colonna applicabile resta anche se è tutta
   "?" o "n.d.". I campi nuovi, non previsti in LABELS, compaiono da soli. */
export const COLONNE = {
  iphone: ['archiviazione', 'ram', 'processore', 'schermo', 'batteria', 'variante_aggiunta', 'software'],
  ipad: ['archiviazione', 'ram', 'processore', 'schermo', 'batteria', 'connettivita', 'variante_aggiunta', 'software'],
  'apple-watch': ['archiviazione', 'ram', 'processore', 'schermo', 'batteria', 'dimensione_cassa', 'connettivita', 'software'],
  'apple-tv': ['archiviazione', 'ram', 'processore', 'connettivita', 'software'],
  cuffie: ['processore', 'autonomia_anc_on_h', 'autonomia_anc_off_h', 'autonomia_totale_custodia_h', 'custodia', 'variante_aggiunta'],
  mac: ['archiviazione', 'ram', 'processore', 'cpu_core', 'gpu_core', 'schermo', 'batteria', 'software']
};
/* Categoria non ancora elencata: le caratteristiche comuni presenti nei dati. */
const COLONNE_COMUNI = ['archiviazione', 'ram', 'processore', 'schermo', 'batteria', 'dimensione_cassa', 'connettivita', 'variante_aggiunta', 'software'];

const INTESTAZIONI = {
  autonomia_anc_on_h: 'ANC on (h)', autonomia_anc_off_h: 'ANC off (h)',
  autonomia_totale_custodia_h: 'Con custodia (h)'
};

/* "512 MB" < "8 GB" < "16 GB" < "1 TB" */
function capacita(s) {
  const m = /([\d.]+)\s*(MB|GB|TB)/i.exec(s || '');
  return m ? parseFloat(m[1]) * { MB: 1, GB: 1024, TB: 1024 * 1024 }[m[2].toUpperCase()] : null;
}
const numeroIniziale = s => { const n = parseFloat(s); return Number.isFinite(n) ? n : null; };
const ORDINE_NUMERICO = {
  ram: capacita, archiviazione: capacita,
  schermo: numeroIniziale, dimensione_cassa: numeroIniziale, cpu_core: numeroIniziale, gpu_core: numeroIniziale,
  autonomia_anc_on_h: num, autonomia_anc_off_h: num, autonomia_totale_custodia_h: num
};

export function textCol(key, cls) {
  return {
    key, label: LABELS[key] || titlecase(key), sortable: true, cls: cls || '',
    html: r => isNA(r[key]) ? segnoMancante(r[key]) : esc(r[key]),
    /* "?" e "n.d." vanno in fondo, qualunque sia il verso */
    sortVal: r => isNA(r[key]) ? null : String(r[key]).toLowerCase()
  };
}

export function numCol(key, html, sortVal) {
  return { key, label: LABELS[key] || titlecase(key), sortable: true, cls: 'col-num', html, sortVal };
}

export function columnsFor(rows) {
  /* Unione delle chiavi: un campo presente solo sui modelli più nuovi
     deve comparire comunque, non solo se sta sulla prima riga. */
  const headers = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(h => !h.startsWith('__'));
  const slug = rows[0]?.__slug;
  const pertinenti = COLONNE[slug] || COLONNE_COMUNI.filter(k => headers.includes(k));
  const uscite = new Map(uniqueModels(rows).map(u => [u.modello, uscitaModello(u.rows)]));
  const cols = [];

  cols.push({
    key: '__cmp', label: '', sortable: false, cls: 'col-select',
    html: r => `<input type="checkbox" class="cmp-check" data-modello="${esc(r.modello)}" data-slug="${esc(r.__slug)}" ${isCompared(r.__slug, r.modello) ? 'checked' : ''} aria-label="Aggiungi ${esc(r.modello)} al confronto">`
  });

  /* "(5ª gen)" resta unito quando il nome va a capo sui telefoni. */
  cols.push({
    ...textCol('modello', 'cell-model col-left'),
    html: r => nomeConUscita(esc(r.modello).replace(' gen)', '\u00a0gen)'), uscite.get(r.modello)),
    testo: r => `${fmtUscita(uscite.get(r.modello))} ${r.modello}`
  });
  pertinenti.filter(k => k !== 'software').forEach(k => {
    const col = textCol(k, ['archiviazione', 'ram', 'processore', 'cpu_core', 'schermo', 'custodia'].includes(k) ? 'col-left' : '');
    if (INTESTAZIONI[k]) col.label = INTESTAZIONI[k];
    /* qui "n.d." vuol dire "c'era già al lancio": un trattino si legge meglio */
    if (k === 'variante_aggiunta') col.html = r => isNA(r[k]) ? '<span class="cell-na" title="Presente al lancio">—</span>' : esc(r[k]);
    const ordine = ORDINE_NUMERICO[k];
    if (ordine) col.sortVal = r => isNA(r[k]) ? null : ordine(r[k]);
    cols.push(col);
  });
  headers.filter(k => !KNOWN.includes(k)).forEach(k => cols.push(textCol(k)));

  cols.push(numCol('prezzo_lancio_usd', r => isNA(r.prezzo_lancio_usd) ? segnoMancante(r.prezzo_lancio_usd) : fmtUsd(num(r.prezzo_lancio_usd)), r => num(r.prezzo_lancio_usd)));
  cols.push(numCol('cambio_usd_eur', r => isNA(r.cambio_usd_eur) ? segnoMancante(r.cambio_usd_eur) : r.cambio_usd_eur, r => num(r.cambio_usd_eur)));
  cols.push({
    key: '__teorico', label: 'T €', sortable: true, cls: 'col-num',
    html: r => fmtEur(teorico(r)), sortVal: r => teorico(r)
  });
  cols.push(numCol('prezzo_reale_eur', r => isNA(r.prezzo_reale_eur) ? segnoMancante(r.prezzo_reale_eur) : fmtEur(num(r.prezzo_reale_eur)), r => num(r.prezzo_reale_eur)));
  cols.push({
    key: '__aumento', label: '%', sortable: true, cls: 'col-num',
    html: r => {
      const a = aumento(r);
      if (a == null) return '<span class="cell-na">—</span>';
      return `<span class="pct ${a >= 0 ? 'up' : 'down'}">${fmtPct(a)}</span>`;
    },
    sortVal: r => aumento(r)
  });
  cols.push({
    key: 'periodo_vendita', label: LABELS.periodo_vendita, sortable: true, cls: '',
    html: r => {
      const a = anniVendita(r.periodo_vendita);
      return `${esc(r.periodo_vendita || '—')}${a ? ` <span class="badge soft">~${a} ${a === 1 ? 'anno' : 'anni'}</span>` : ''}`;
    },
    sortVal: r => { const p = parsePeriodo(r.periodo_vendita); return p ? p.start.y * 12 + p.start.m : null; }
  });
  if (pertinenti.includes('software')) cols.push({
    key: 'software', label: LABELS.software, sortable: true, cls: '',
    html: r => {
      const s = anniSupporto(r);
      /* A capo solo dopo ";", mai fra il sistema e la sua versione. */
      const versioni = esc(r.software || '—').replace(/(OS|Software) (?=\d)/g, '$1\u00a0');
      return `<span class="badge">${versioni}</span>${s != null ? ` <span class="badge soft">${s} ${s === 1 ? 'anno' : 'anni'} sw</span>` : ''}`;
    },
    sortVal: r => lastOsYear(r.software)
  });
  return cols;
}
