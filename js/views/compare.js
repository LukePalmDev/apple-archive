import { app, esc, isNA, isND, isIgnoto, segnoMancante, num, fmtEur, fmtUsd, fmtPct } from '../utils.js';

import { ensureAllActive, rowsForModel } from '../data.js';
import { aumento, anniVendita, anniSupporto, uscitaModello } from '../derived.js';
import { COMPARE, cmpKey, saveCompare } from '../compare.js';
import { loader, errorBox, nomeConUscita, avvisoIgnoti } from '../ui.js';
import { valoriPerChip } from '../mac.js';

/* Righe del confronto, nell'ordine in cui vengono mostrate */
const ROW_KEYS = [
  'Categoria', 'Processore', 'CPU', 'GPU', 'Chip massimo', 'RAM', 'RAM massima', 'Schermo', 'Batteria',
  'Autonomia ANC on (h)', 'Autonomia ANC off (h)', 'Autonomia con custodia (h)', 'Custodia',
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
  const range = (arr, fmt, campo) => !arr.length ? (lancio.some(r => isND(r[campo])) ? 'n.d.' : '—')
    : (Math.min(...arr) === Math.max(...arr) ? fmt(arr[0]) : fmt(Math.min(...arr)) + ' – ' + fmt(Math.max(...arr)));
  /* Più configurazioni dello stesso modello: elenca i valori distinti,
     non solo la prima riga (RAM, cassa, connettività, custodia…). "?" resta
     tra i valori; "n.d." solo se nessuna configurazione ha altro; vuoto =
     campo che la categoria non registra. */
  const list = key => {
    const vals = [];
    rows.forEach(r => {
      if (r[key] == null || r[key] === '' || isND(r[key])) return;
      const s = String(r[key]);
      if (!vals.includes(s)) vals.push(s);
    });
    if (vals.length) return vals.join(' · ');
    return rows.some(r => isND(r[key])) ? 'n.d.' : '';
  };
  const perChip = key => { const v = valoriPerChip(rows, key); return v.length ? v : list(key); };
  const periodo = list('periodo_vendita');
  const annoV = periodo && !periodo.includes(' · ') ? anniVendita(periodo) : null;
  const soloCuffie = slug !== 'cuffie' ? {} : {
    'Autonomia ANC on (h)': list('autonomia_anc_on_h'),
    'Autonomia ANC off (h)': list('autonomia_anc_off_h'),
    'Autonomia con custodia (h)': list('autonomia_totale_custodia_h'),
    'Custodia': list('custodia')
  };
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
    'Batteria': perChip('batteria'),
    'Porte': perChip('porte'),
    'Peso (g)': perChip('peso_g'),
    'macOS al lancio': list('os_lancio')
  };

  return {
    slug, modello, cat: r0.__cat, uscita: uscitaModello(rows),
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
      'Prezzo reale €': range(realPrices, fmtEur, 'prezzo_reale_eur'),
      'Prezzo $': range(usdPrices, fmtUsd, 'prezzo_lancio_usd'),
      'Aumento medio %': aums.length ? fmtPct(aums.reduce((a, b) => a + b, 0) / aums.length) : '—',
      'Periodo di vendita': periodo + (annoV ? ` (~${annoV} ${annoV === 1 ? 'anno' : 'anni'})` : ''),
      'Software': software + (annoS != null ? ` (${annoS} ${annoS === 1 ? 'anno' : 'anni'} sw)` : ''),
      ...soloCuffie,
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

    /* Una riga compare se per almeno un modello la caratteristica ha senso:
       un valore, oppure "?" (applicabile ma sconosciuta). */
    const assente = v => Array.isArray(v) ? !v.length : v == null || v === '' || isND(v);
    const rowKeys = ROW_KEYS.filter(k => items.some(it => !assente(it.fields[k])));
    const ignoti = rowKeys.some(k => items.some(it => String(it.fields[k] ?? '').split(' · ').some(isIgnoto)));
    const cella = v => Array.isArray(v) ? (v.length ? v.map(esc).join('<br>') : segnoMancante(''))
      : isNA(v) ? segnoMancante(v) : esc(v);

    app().innerHTML = `
      <div class="section-head"><div class="eyebrow">⚖️ Confronto</div><h1>${items.length === 1 ? '1 modello a confronto' : items.length + ' modelli a confronto'}</h1></div>
      ${avvisoIgnoti(ignoti)}
      <div class="cmp-table-wrap"><table class="cmp">
        <thead><tr><th>Caratteristica</th>${items.map(it =>
          `<th>${nomeConUscita(esc(it.modello), it.uscita)}<button class="cmp-remove" type="button" data-key="${esc(cmpKey(it.slug, it.modello))}" aria-label="Rimuovi ${esc(it.modello)}" title="Rimuovi">✕</button><div class="muted" style="font-size:12px;font-weight:400">${esc(it.cat)}</div></th>`).join('')}</tr></thead>
        <tbody>${rowKeys.map(k =>
          `<tr><th>${esc(k)}</th>${items.map(it => `<td>${cella(it.fields[k])}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;

    document.querySelectorAll('.cmp-remove').forEach(b => b.addEventListener('click', () => {
      COMPARE.delete(b.dataset.key);
      saveCompare();
      viewCompare();
    }));
  }).catch(errorBox);
}
