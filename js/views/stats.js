import { $, app, esc, isNA, fmtPlain, fmtEur, fmtUsd } from '../utils.js';
import { CATS, CAT_EMOJI } from '../state.js';
import { ensureCats, ensureCategory, catBySlug, isAttiva } from '../data.js';
import { barsHTML, legendHTML, lineChartSVG, timelineSVG } from '../charts.js';
import { statAnni, statSoftware, statGrafici, priceMatrix, capLabel, generazioni, matriceCasse, conCellulare, FAMIGLIE } from '../aggregate.js';
import { loader, errorBox, nomeConUscita } from '../ui.js';

const conGenerazioni = slug => !!FAMIGLIE[slug];
const soldi = (v, cur) => cur === 'usd' ? fmtUsd(v) : fmtEur(v);
const pollici = n => String(n).replace('.', ',') + '″';

function valutaSeg(cur) {
  return `<div class="seg" data-valuta>
    <button type="button" class="seg-item ${cur === 'eur' ? 'on' : ''}" data-cur="eur">EUR €</button>
    <button type="button" class="seg-item ${cur === 'usd' ? 'on' : ''}" data-cur="usd">USD $</button>
  </div>`;
}

/* Disegna una statistica in euro o in dollari e la ridisegna al cambio. */
function conValuta(draw) {
  const body = $('#stat-body');
  const go = cur => {
    body.innerHTML = draw(cur);
    body.querySelector('[data-valuta]').addEventListener('click', e => {
      const b = e.target.closest('[data-cur]');
      if (b) go(b.dataset.cur);
    });
  };
  go('eur');
}

function statCard(title, sub, inner) {
  return `<div class="chart-card"><h2 class="chart-title">${esc(title)}</h2><p class="chart-sub">${esc(sub)}</p>${inner}</div>`;
}

function renderPrezzi(rows, slug) {
  const mac = slug === 'mac', ipad = slug === 'ipad';
  /* negli iPad ogni taglio esiste anche con la rete cellulare: qui solo Wi-Fi */
  const usate = ipad ? rows.filter(r => !conCellulare(r)) : rows;
  const aggiunti = usate.some(r => !isNA(r.variante_aggiunta));

  conValuta(cur => {
    const { caps, models, ambiguous } = priceMatrix(usate, cur, { minimo: mac });
    const sym = cur === 'eur' ? '€' : '$';
    const head = `<tr><th class="sticky-col">Modello</th>` +
      caps.map(c => `<th class="col-num">${esc(capLabel(c))}</th>`).join('') + `</tr>`;
    const bodyRows = models.map(m =>
      `<tr style="--rt:${m.tint}"><th class="sticky-col">${nomeConUscita(esc(m.modello), m.uscita)}</th>` +
      caps.map(c => `<td class="col-num">${m.byCap[c] != null ? fmtPlain(m.byCap[c]) : ''}</td>`).join('') + `</tr>`).join('');

    return `<div class="chart-card">
      <div class="chart-head">
        <div><h2 class="chart-title">Prezzi per taglio di archiviazione</h2>
        <p class="chart-sub">Una riga per modello, una colonna per capacità. Valori in ${sym}; bande di colore per generazione. Celle vuote = taglio non offerto o prezzo non disponibile.${ipad ? ' Per gli iPad: versione solo Wi-Fi.' : ''}${mac ? ' Per i Mac: prezzo della configurazione standard più economica con quel taglio; chip e RAM superiori costano di più.' : ''}${aggiunti ? ' I tagli arrivati dopo il lancio hanno il prezzo del momento in cui sono stati introdotti, anche più basso di quelli di lancio.' : ''}</p></div>
        ${valutaSeg(cur)}
      </div>
      ${caps.length
        ? `<div class="table-wrap"><table class="matrix"><thead>${head}</thead><tbody>${bodyRows}</tbody></table></div>`
        : `<div class="stat-empty">${ambiguous
          ? 'Più configurazioni condividono la stessa capacità con prezzi diversi (cassa, connettività, rete cellulare). Una matrice con un solo prezzo per taglio le rappresenterebbe male: i prezzi sono nella tabella della categoria.'
          : 'Questa categoria non ha tagli di archiviazione, quindi la matrice per capacità non si applica. Le varianti si distinguono per altre caratteristiche (custodia, connettività, dimensione della cassa): i prezzi sono nella tabella della categoria.'}</div>`}
    </div>`;
  });
}

function renderCasse(rows) {
  conValuta(cur => {
    const colonne = ['Cassa piccola', 'Cassa grande', 'Piccola + Cellular', 'Grande + Cellular'];
    const righe = matriceCasse(rows, cur).map(m =>
      `<tr><th class="sticky-col">${nomeConUscita(esc(m.modello), m.uscita)}</th>` +
      m.celle.map(c => `<td class="col-num">${c ? `${fmtPlain(c.prezzo)}<small class="mm">${c.misura} mm</small>` : ''}</td>`).join('') + `</tr>`).join('');
    return `<div class="chart-card">
      <div class="chart-head">
        <div><h2 class="chart-title">Prezzi per cassa e rete</h2>
        <p class="chart-sub">Prezzi di lancio in ${cur === 'eur' ? '€' : '$'} delle casse in alluminio (titanio per Ultra). La memoria non cambia fra le versioni. Celle vuote = versione non offerta; Ultra ha una sola cassa.</p></div>
        ${valutaSeg(cur)}
      </div>
      <div class="table-wrap"><table class="matrix"><thead><tr><th class="sticky-col">Modello</th>${colonne.map(c => `<th class="col-num">${c}</th>`).join('')}</tr></thead><tbody>${righe}</tbody></table></div>
    </div>`;
  });
}

function scarto(d, cur) {
  if (d == null) return '';
  if (!d) return ' <small>=</small>';
  return ` <small class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${soldi(Math.abs(d), cur)}</small>`;
}

const CRITERIO = {
  ipad: 'Una riga per generazione: le taglie uscite insieme contano una volta. La barra è il prezzo di lancio più basso fino a 11″ (solo Wi-Fi, memoria minima); i 12,9–13″ sono a parte.',
  'apple-watch': 'Una riga per modello, in tre famiglie. La barra è il prezzo di lancio della cassa più piccola senza rete cellulare (Ultra ha solo quella cellulare); cassa grande e Cellular sono a parte.'
};

function renderGenerazioni(rows, slug) {
  const ipad = slug === 'ipad';
  conValuta(cur => {
    const famiglie = generazioni(slug, rows, cur);
    const barra = v => (v.base || v.grande).prezzo;
    const max = Math.max(...famiglie.flatMap(f => f.voci.map(barra)));
    const misura = n => ipad ? pollici(n) : n + ' mm';
    const serie = famiglie.map(f => ({
      name: f.nome, color: f.color,
      points: f.voci.filter(v => v.base).map(v => ({ x: v.uscita.y + (v.uscita.m - 1) / 12, y: v.base.prezzo, nome: v.nome }))
    }));
    const larghezza = $('#stat-body').clientWidth - (window.innerWidth <= 760 ? 34 : 54);

    const nota = v => {
      const parti = [v.chip];
      if (v.base) {
        parti.push(ipad ? `${pollici(v.base.misura)} · ${v.base.archiviazione}` : misura(v.base.misura));
        if (v.grande) parti.push(`${misura(v.grande.misura)}: ${soldi(v.grande.prezzo, cur)}`);
      } else {
        parti.push(`solo ${misura(v.grande.misura)} · ${v.grande.archiviazione}`);
      }
      if (v.cellulare != null) parti.push(`Cellular +${soldi(v.cellulare, cur)}`);
      if (v.soloCellulare) parti.push('con rete cellulare');
      return parti.map(esc).join(' · ');
    };

    const schede = famiglie.map(f => {
      const prima = f.voci.find(v => v.base), ultima = [...f.voci].reverse().find(v => v.base);
      const anni = [f.voci[0].uscita.y, f.voci[f.voci.length - 1].uscita.y];
      const sintesi = [
        `${f.voci.length} ${f.voci.length === 1 ? 'generazione' : 'generazioni'}`,
        anni[0] === anni[1] ? String(anni[0]) : `${anni[0]}–${anni[1]}`,
        prima ? `partenza ${soldi(prima.base.prezzo, cur)} → ${soldi(ultima.base.prezzo, cur)}` : '',
        prima && ipad ? `memoria di base ${prima.base.archiviazione} → ${ultima.base.archiviazione}` : ''
      ].filter(Boolean).join(' · ');
      return `<div class="chart-card">
        <h2 class="chart-title"><span class="legend-dot" style="background:${f.color}"></span> ${esc(f.nome)}</h2>
        <p class="chart-sub">${esc(sintesi)}</p>
        <div class="bars gen">${f.voci.map(v => `
          <div class="bar-row">
            <div class="bar-label">${nomeConUscita(esc(v.nome), v.uscita)}</div>
            <div class="bar-track"><div class="bar-fill ${v.base ? '' : 'altra-taglia'}" style="width:${(barra(v) / max * 100).toFixed(1)}%;background:${f.color}"></div></div>
            <div class="bar-val">${soldi(barra(v), cur)}${scarto((v.base || v.grande).delta, cur)}</div>
            <div class="bar-note">${nota(v)}</div>
          </div>`).join('')}</div>
      </div>`;
    }).join('');

    return `<div class="chart-card">
      <div class="chart-head">
        <div><h2 class="chart-title">Prezzo di partenza nel tempo</h2>
        <p class="chart-sub">${CRITERIO[slug]} Lo scarto colorato è rispetto all’uscita precedente. Listini ${cur === 'eur' ? 'italiani, IVA inclusa' : 'statunitensi, tasse escluse'}, non rivalutati.</p></div>
        ${valutaSeg(cur)}
      </div>
      ${legendHTML(serie)}
      ${timelineSVG(serie, cur === 'eur' ? '€' : '$', larghezza)}
    </div>${schede}`;
  });
}

function renderStatBody(slug, tab, rows) {
  const body = $('#stat-body');
  body.classList.toggle('nomi-lunghi', slug === 'mac' || slug === 'ipad');
  const insieme = slug === 'ipad' ? ' Le taglie uscite insieme contano una volta sola.' : '';
  if (tab === 'anni') {
    body.innerHTML = statCard('Anni di commercializzazione',
      'Per quanti anni Apple ha tenuto a listino ogni modello (dal campo “periodo di vendita”). In rosso i modelli ancora in vendita.' + insieme,
      barsHTML(statAnni(rows, slug)));

  } else if (tab === 'software') {
    body.innerHTML = statCard('Anni di supporto software',
      'Un anno per ogni versione major supportata, inclusa quella iniziale: iOS 4–7 = 4 anni. Le versioni saltate nella numerazione non contano.' + insieme,
      slug === 'cuffie'
        ? '<div class="stat-empty">Non applicabile: le cuffie usano un firmware proprio, senza versioni major da contare.</div>'
        : barsHTML(statSoftware(rows, slug)));

  } else if (tab === 'prezzi') {
    if (slug === 'apple-watch') renderCasse(rows);
    else renderPrezzi(rows, slug);

  } else if (tab === 'generazioni') {
    renderGenerazioni(rows, slug);

  } else if (tab === 'grafici') {
    const { prime, seconde } = statGrafici(rows);
    body.innerHTML =
      statCard('Prime generazioni · 2007–2016',
        'Prezzo di lancio in USD del taglio minimo del modello base, anno per anno: un solo iPhone “principale” all’anno.',
        lineChartSVG(prime, '$')) +
      statCard('Seconde generazioni · 2017–oggi',
        'Dal 2017 la gamma si divide in più segmenti. Prezzo USD del taglio minimo per ciascun segmento, anno per anno.',
        legendHTML(seconde) + lineChartSVG(seconde, '$'));
  }
}

export function viewStat(slug, tab) {
  slug = slug || 'iphone';
  loader();
  ensureCats().then(() => {
    let cat = catBySlug(slug);
    if (!isAttiva(cat)) { slug = 'iphone'; cat = catBySlug('iphone'); }

    return ensureCategory(slug).then(rows => {
      const tabs = [{ k: 'anni', n: 'Anni' }, { k: 'software', n: 'Software' }, { k: 'prezzi', n: 'Prezzi' }];
      if (conGenerazioni(slug)) tabs.unshift({ k: 'generazioni', n: 'Generazioni' });
      if (slug === 'iphone') tabs.push({ k: 'grafici', n: 'Grafici' });
      if (!tabs.some(t => t.k === tab)) tab = 'anni';

      const activeCats = CATS.filter(isAttiva);
      const catSeg = activeCats.map(c =>
        `<button type="button" class="seg-item ${c.slug === slug ? 'on' : ''}" data-slug="${esc(c.slug)}">${CAT_EMOJI[c.slug] || ''} ${esc(c.nome)}</button>`).join('');
      const tabSeg = tabs.map(t =>
        `<button type="button" class="seg-item ${t.k === tab ? 'on' : ''}" data-tab="${t.k}">${esc(t.n)}</button>`).join('');

      app().innerHTML = `
        <div class="section-head"><div class="eyebrow">📊 Statistiche</div><h1>${esc(cat.nome)}</h1></div>
        <div class="stat-controls">
          <div class="seg" id="stat-cat">${catSeg}</div>
          <span class="stat-spacer"></span>
          <div class="seg" id="stat-tab">${tabSeg}</div>
        </div>
        <div id="stat-body"></div>`;

      renderStatBody(slug, tab, rows);

      $('#stat-cat').addEventListener('click', e => {
        const b = e.target.closest('[data-slug]');
        if (!b) return;
        /* "Grafici" (iPhone) e "Generazioni" (iPad, Watch) si corrispondono */
        const s = b.dataset.slug;
        let nt = tab;
        if (tab === 'grafici' || tab === 'generazioni') {
          nt = s === 'iphone' ? 'grafici' : conGenerazioni(s) ? 'generazioni' : 'anni';
        }
        location.hash = `#/stat/${encodeURIComponent(b.dataset.slug)}/${nt}`;
      });
      $('#stat-tab').addEventListener('click', e => {
        const b = e.target.closest('[data-tab]');
        if (!b) return;
        location.hash = `#/stat/${encodeURIComponent(slug)}/${b.dataset.tab}`;
      });
    });
  }).catch(errorBox);
}
