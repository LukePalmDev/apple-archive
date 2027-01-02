import { app, esc, isNA, isND, segnoMancante, num, fmtEur } from '../utils.js';
import { CATS, DATA, CAT_EMOJI } from '../state.js';
import { ensureAllActive, rowsForModel } from '../data.js';
import { loader, errorBox, nomeConUscita } from '../ui.js';
import { uscitaModello, fmtUscita } from '../derived.js';
import { COLONNE } from '../columns.js';
import { chipDelModello } from '../mac.js';

/* Stesse caratteristiche pertinenti della tabella di categoria: "n.d." non si
   stampa, "?" sì. */
function riga(slug, r) {
  const ha = k => !COLONNE[slug] || COLONNE[slug].includes(k);
  const val = v => isND(v) ? '' : isNA(v) ? (v ? segnoMancante(v) : '') : esc(v);
  const chip = slug === 'mac' ? chipDelModello(rowsForModel('mac', r.modello)) : r.processore;
  return `<tr data-slug="${esc(slug)}" data-modello="${esc(r.modello)}" tabindex="0" role="link" aria-label="${esc(r.modello)}">
    <td class="cell-model col-left">${nomeConUscita(esc(r.modello), uscitaModello(rowsForModel(slug, r.modello)))}</td>
    <td>${val(chip)}</td>${ha('schermo') ? `<td>${val(r.schermo)}</td>` : ''}
    <td class="col-num">${isNA(r.prezzo_reale_eur) ? segnoMancante(r.prezzo_reale_eur) : fmtEur(num(r.prezzo_reale_eur))}</td>
    ${ha('software') ? `<td>${val(r.software) ? `<span class="badge">${val(r.software)}</span>` : ''}</td>` : ''}</tr>`;
}

export function viewSearch(q) {
  q = (q || '').trim();
  const input = document.getElementById('search-input');
  if (input && document.activeElement !== input) input.value = q;
  loader();
  ensureAllActive().then(() => {
    const ql = q.toLowerCase();

    const groups = CATS.filter(c => DATA[c.slug]).map(c => {
      const matched = DATA[c.slug].filter(r =>
        Object.keys(r).some(k => !k.startsWith('__') && r[k] && String(r[k]).toLowerCase().includes(ql)) ||
        (/^\d\d:\d\d$/.test(ql) && fmtUscita(uscitaModello(rowsForModel(c.slug, r.modello))) === ql));
      /* un risultato per modello, non uno per taglio */
      const seen = new Set(), models = [];
      matched.forEach(r => { if (!seen.has(r.modello)) { seen.add(r.modello); models.push(r); } });
      return { cat: c, models };
    }).filter(g => g.models.length);

    if (!q) {
      app().innerHTML = `<div class="empty"><div class="big">🔍</div><h2>Cerca nell'archivio</h2><p class="muted">Scrivi un modello, un chip o una caratteristica.</p></div>`;
      return;
    }
    if (!groups.length) {
      app().innerHTML = `<div class="empty"><div class="big">🔍</div><h2>Nessun risultato per “${esc(q)}”</h2></div>`;
      return;
    }

    app().innerHTML = `<div class="section-head"><div class="eyebrow">🔍 Ricerca</div><h1>Risultati per “${esc(q)}”</h1></div>` +
      groups.map(g => `
        <div class="sr-group">
          <h2>${CAT_EMOJI[g.cat.slug] || '🍎'} ${esc(g.cat.nome)} <span class="result-count">${g.models.length}</span></h2>
          <div class="table-wrap"><table class="grid"><tbody>${g.models.map(r => riga(g.cat.slug, r)).join('')}</tbody></table></div>
        </div>`).join('');

    const vai = tr => { location.hash = '#/modello/' + encodeURIComponent(tr.dataset.slug) + '/' + encodeURIComponent(tr.dataset.modello); };
    document.querySelectorAll('.sr-group tr').forEach(tr => {
      tr.addEventListener('click', () => vai(tr));
      tr.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); vai(tr); } });
    });
  }).catch(errorBox);
}
