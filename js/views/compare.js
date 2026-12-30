import { app, esc, isNA, num, fmtEur, fmtUsd, fmtPct } from '../utils.js';

import { ensureAllActive, rowsForModel } from '../data.js';
import { aumento, anniVendita, anniSupporto } from '../derived.js';
import { COMPARE, cmpKey, saveCompare } from '../compare.js';
import { loader, errorBox } from '../ui.js';
import { valoriPerChip } from '../mac.js';

/* Righe del confronto, nell'ordine in cui vengono mostrate */
const ROW_KEYS = [
  'Categoria', 'Processore', 'CPU', 'GPU', 'Chip massimo', 'RAM', 'RAM massima', 'Schermo', 'Batteria',
  'Cassa', 'Connettività', 'Porte', 'Peso (g)', 'Archiviazione', 'Archiviazione massima',
  'Presentazione', 'macOS al lancio', 'Periodo di vendita', 'Software', 'Prezzo $', 'Prezzo reale €',
  'Aumento medio %'
];

/* Un modello ha più righe (una per taglio): qui si condensa in una scheda sola,
   con i prezzi espressi come intervallo min–max fra i tagli. */
function aggregateModel(slug, modello) {
  const rows = rowsForModel(slug, modello);
  if (!rows.length) return null;
  const r0 = rows[0];
  /* Prezzi e aumento medio descrivono il lancio: i tagli arrivati dopo restano fuori. */
  const lancio = rows.filter(r => isNA(r.variante_aggiunta));
  const realPrices = lancio.map(r => num(r.prezzo_reale_eur)).filter(v => v != null);
  const usdPrices = lancio.map(r => num(r.prezzo_lancio_usd)).filter(v => v != null);
  const aums = lancio.map(aumento).filter(v => v != null);
  const range = (arr, fmt) => !arr.length ? '—'
    : (Math.min(...arr) === Math.max(...arr) ? fmt(arr[0]) : fmt(Math.min(...arr)) + ' – ' + fmt(Math.max(...arr)));
  /* Più configurazioni dello stesso modello: elenca i valori distinti,
     non solo la prima riga (RAM, cassa, connettività, custodia…). */
  const list = key => {
    const vals = [];
    rows.forEach(r => {
      if (isNA(r[key])) return;
      const s = String(r[key]);
      if (!vals.includes(s)) vals.push(s);
    });
    return vals.join(' · ');
  };
  const periodo = list('periodo_vendita');
  const annoV = periodo && !periodo.includes(' · ') ? anniVendita(periodo) : null;
  const software = list('software');
  const swRow = rows.find(r => !isNA(r.software) && String(r.software) === software);
  const annoS = swRow ? anniSupporto(swRow) : null;

  /* Righe che esistono solo per i Mac: un array va a capo, una voce per chip */
  const soloMac = slug !== 'mac' ? {} : {
    'CPU': list('cpu_core'),
    'GPU': list('gpu_core'),
    'Chip massimo': list('processore_massimo'),
    'RAM massima': list('ram_massima'),
    'Archiviazione massima': list('archiviazione_massima'),
    'Batteria': valoriPerChip(rows, 'batteria'),
    'Porte': valoriPerChip(rows, 'porte'),
    'Peso (g)': valoriPerChip(rows, 'peso_g'),
    'macOS al lancio': list('os_lancio')
  };

  return {
    slug, modello, cat: r0.__cat,
    fields: {
      'Categoria': r0.__cat,
      'Processore': list('processore'),
      'RAM': list('ram'),
      'Schermo': list('schermo'),
      'Batteria': list('batteria'),
      'Cassa': list('dimensione_cassa'),
      'Connettività': list('connettivita'),
      'Archiviazione': list('archiviazione'),
      'Presentazione': r0.data_presentazione,
      'Prezzo reale €': range(realPrices, fmtEur),
      'Prezzo $': range(usdPrices, fmtUsd),
      'Aumento medio %': aums.length ? fmtPct(aums.reduce((a, b) => a + b, 0) / aums.length) : '—',
      'Periodo di vendita': periodo + (annoV ? ` (~${annoV} ${annoV === 1 ? 'anno' : 'anni'})` : ''),
      'Software': software + (annoS != null ? ` (${annoS} ${annoS === 1 ? 'anno' : 'anni'} sw)` : ''),
      ...soloMac
    }
  };
}

export function viewCompare() {
  loader();
  ensureAllActive().then(() => {
    const items = [...COMPARE]
      .map(k => { const [slug, modello] = k.split('|||'); return aggregateModel(slug, modello); })
      .filter(Boolean);

    if (!items.length) {
      app().innerHTML = `<div class="empty"><div class="big">⚖️</div><h2>Nessun modello da confrontare</h2>
        <p class="muted">Apri una categoria e usa la casella ✓ (o il pulsante “Aggiungi al confronto”) per selezionare fino a 4 modelli.</p></div>`;
      return;
    }

    const vuoto = v => Array.isArray(v) ? !v.length : isNA(v);
    const rowKeys = ROW_KEYS.filter(k => items.some(it => !vuoto(it.fields[k])));

    app().innerHTML = `
      <div class="section-head"><div class="eyebrow">⚖️ Confronto</div><h1>${items.length === 1 ? '1 modello a confronto' : items.length + ' modelli a confronto'}</h1></div>
      <div class="cmp-table-wrap"><table class="cmp">
        <thead><tr><th>Caratteristica</th>${items.map(it =>
          `<th>${esc(it.modello)}<button class="cmp-remove" type="button" data-key="${esc(cmpKey(it.slug, it.modello))}" aria-label="Rimuovi ${esc(it.modello)}" title="Rimuovi">✕</button><div class="muted" style="font-size:12px;font-weight:400">${esc(it.cat)}</div></th>`).join('')}</tr></thead>
        <tbody>${rowKeys.map(k =>
          `<tr><th>${esc(k)}</th>${items.map(it => {
            const v = it.fields[k];
            return `<td>${vuoto(v) ? '<span class="cell-na">—</span>' : Array.isArray(v) ? v.map(esc).join('<br>') : esc(v)}</td>`;
          }).join('')}</tr>`).join('')}</tbody>
      </table></div>`;

    document.querySelectorAll('.cmp-remove').forEach(b => b.addEventListener('click', () => {
      COMPARE.delete(b.dataset.key);
      saveCompare();
      viewCompare();
    }));
  }).catch(errorBox);
}
