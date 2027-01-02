/* ============================================================
   Aggregatori per le statistiche.
   Tutto viene ricalcolato dai CSV a ogni caricamento: nessun
   valore precalcolato, così i grafici seguono sempre i dati.
   ============================================================ */

import { esc, num, isNA } from './utils.js';
import { uniqueModels } from './data.js';
import { parseMese, uscitaModello, periodoModello, anniPeriodo, majorSupportate } from './derived.js';

/* Segmenti di gamma iPhone, dal 2017 in poi */
export const SEGMENTS = [
  { key: 'Base',       name: 'Base',            color: '#0a84ff' },
  { key: 'Plus / Air', name: 'Plus / Air',      color: '#30c8c0' },
  { key: 'mini',       name: 'mini',            color: '#34c759' },
  { key: 'Pro',        name: 'Pro',             color: '#bf5af2' },
  { key: 'Pro Max',    name: 'Pro Max',         color: '#ff375f' },
  { key: 'Budget',     name: 'Budget (SE / e)', color: '#ff9f0a' },
  { key: 'Pieghevole', name: 'Pieghevole',      color: '#ffd60a' }
];

export function iphoneSegment(m) {
  const s = String(m).toLowerCase().trim();
  if (/\bduo\b|fold/.test(s)) return 'Pieghevole';
  if (/pro\s*max/.test(s) || /xs\s*max/.test(s)) return 'Pro Max';
  if (/pro/.test(s) || s === 'xs' || s === 'x') return 'Pro';
  if (/plus/.test(s) || /\bair\b/.test(s) || s === 'air') return 'Plus / Air';
  if (/mini/.test(s)) return 'mini';
  if (/\bse\b/.test(s) || /\d+e$/.test(s) || s === '5c') return 'Budget';
  return 'Base'; // numerati base + XR
}

/* Chiave di ordinamento cronologico su {m, y} */
const chiave = d => d ? d.y * 12 + d.m : 0;

/* Famiglie di iPad e Apple Watch, nell'ordine in cui vengono mostrate. */
export const FAMIGLIE = {
  ipad: [
    { nome: 'iPad', color: '#0a84ff' }, { nome: 'iPad mini', color: '#34c759' },
    { nome: 'iPad Air', color: '#30c8c0' }, { nome: 'iPad Pro', color: '#bf5af2' }
  ],
  'apple-watch': [
    { nome: 'Series', color: '#0a84ff' }, { nome: 'SE', color: '#ff9f0a' }, { nome: 'Ultra', color: '#ff375f' }
  ]
};

export function famigliaDi(slug, modello) {
  if (slug === 'ipad') return (/^iPad (mini|Air|Pro)\b/.exec(modello) || ['iPad'])[0];
  if (slug === 'apple-watch') return /^SE\b/.test(modello) ? 'SE' : /^Ultra\b/.test(modello) ? 'Ultra' : 'Series';
  return null;
}

/* "iPad Air 11\" (M2)" + "iPad Air 13\" (M2)" -> "iPad Air 11\" e 13\" (M2)" */
function nomeGruppo(famiglia, nomi) {
  if (nomi.length === 1) return nomi[0];
  const resti = nomi.map(n => n.slice(famiglia.length).trim());
  const parti = resti.map(r => /^(.*?)\s+(\([^)]*\))$/.exec(r));
  if (parti.every(Boolean) && new Set(parti.map(p => p[2])).size === 1) {
    return `${famiglia} ${parti.map(p => p[1]).join(' e ')} ${parti[0][2]}`;
  }
  return [nomi[0], ...resti.slice(1)].join(' · ');
}

/* L'unità delle statistiche. Negli iPad le taglie uscite insieme sono una sola
   generazione e non devono contare due volte; altrove è il modello. */
export function unita(slug, rows) {
  let gruppi = uniqueModels(rows).map(u => ({ nomi: [u.modello], rows: u.rows }));
  if (slug === 'ipad') {
    const map = new Map();
    gruppi.forEach(g => {
      const k = famigliaDi(slug, g.nomi[0]) + '|' + chiave(uscitaModello(g.rows));
      if (!map.has(k)) map.set(k, { nomi: [], rows: [] });
      map.get(k).nomi.push(...g.nomi);
      map.get(k).rows.push(...g.rows);
    });
    gruppi = [...map.values()].map(g => ({ rows: g.rows,
      nomi: g.nomi.slice().sort((a, b) => a.localeCompare(b, 'it', { numeric: true })) }));
  }
  return gruppi.map(g => {
    const famiglia = famigliaDi(slug, g.nomi[0]);
    return { modello: nomeGruppo(famiglia, g.nomi), famiglia, rows: g.rows, uscita: uscitaModello(g.rows) };
  }).sort((a, b) => chiave(a.uscita) - chiave(b.uscita));
}

/* "512 GB" -> 512, "2 TB" -> 2048 */
export function capGB(s) {
  const m = /([\d.]+)\s*(GB|TB)/i.exec(s || '');
  if (!m) return null;
  let v = parseFloat(m[1]);
  if (/tb/i.test(m[2])) v *= 1024;
  return v;
}

export function capLabel(gb) {
  return gb >= 1024
    ? (gb % 1024 === 0 ? gb / 1024 : (gb / 1024).toFixed(1)) + ' TB'
    : gb + ' GB';
}

export function statAnni(rows, slug) {
  const m = unita(slug, rows)
    .map(u => ({
      ...u, anni: anniPeriodo(periodoModello(u.rows)),
      present: u.rows.some(r => /presente|oggi|in vendita/i.test(r.periodo_vendita || ''))
    }))
    .filter(u => u.anni != null);
  if (!m.length) return [];
  const max = Math.max(...m.map(x => x.anni));
  return m.map(x => ({
    label: x.modello, uscita: x.uscita, frac: x.anni / max, live: x.present,
    valHtml: `${x.anni} ${x.anni === 1 ? 'anno' : 'anni'}${x.present ? ' <small>· in vendita</small>' : ''}`
  }));
}

export function statSoftware(rows, slug) {
  const m = unita(slug, rows)
    .map(u => {
      const major = new Set(), testi = new Set();
      u.rows.forEach(r => {
        const lista = majorSupportate(r.software);
        if (!lista) return;
        lista.forEach(v => major.add(v));
        testi.add(r.software);
      });
      return { ...u, anni: major.size || null, software: [...testi].join(' · ') };
    })
    .filter(u => u.anni != null);
  if (!m.length) return [];
  const max = Math.max(...m.map(x => x.anni), 1);
  return m.map(x => ({
    label: x.modello, uscita: x.uscita, frac: x.anni / max,
    valHtml: `${x.anni} ${x.anni === 1 ? 'anno' : 'anni'} <small>· ${esc(x.software)}</small>`
  }));
}

/* ---- Matrice prezzi: una riga per modello, una colonna per capacità ---- */
const GEN_PALETTE = [
  'rgba(255,204,0,.22)', 'rgba(52,199,89,.18)', 'rgba(255,149,0,.20)',
  'rgba(48,199,190,.20)', 'rgba(10,132,255,.16)', 'rgba(255,69,58,.16)'
];
const GEN_GREY = 'rgba(142,142,147,.16)';

function rowTint(model, year) {
  if (/\bse\b/i.test(model) || /\d+e$/i.test(model)) return GEN_GREY; // SE / modelli "e"
  if (!year || year <= 2012) return GEN_GREY;
  return GEN_PALETTE[(year - 2013) % GEN_PALETTE.length];
}

/* Con `minimo` una cella con più prezzi mostra il più basso, invece di rendere
   ambigua l'intera matrice: chi chiama deve dirlo nell'intestazione. */
export function priceMatrix(rows, cur, { minimo = false } = {}) {
  const field = cur === 'eur' ? 'prezzo_reale_eur' : 'prezzo_lancio_usd';
  const caps = new Set();
  let ambiguous = false;
  const models = uniqueModels(rows).map(u => {
    const uscita = uscitaModello(u.rows), year = uscita ? uscita.y : null;
    const byCap = {};
    u.rows.forEach(r => {
      const gb = capGB(r.archiviazione);
      if (gb == null) return;
      caps.add(gb);
      const v = num(r[field]);
      if (v == null) return;
      /* Wi-Fi e Cellular, o due casse, possono condividere i GB con prezzi diversi:
         un solo numero per cella sarebbe il prezzo dell'ultima riga, quindi falso. */
      if (minimo) byCap[gb] = Math.min(v, byCap[gb] ?? v);
      else if (byCap[gb] != null && byCap[gb] !== v) ambiguous = true;
      else byCap[gb] = v;
    });
    return { modello: u.modello, year, uscita, byCap, tint: rowTint(u.modello, year) };
  }).sort((a, b) => chiave(a.uscita) - chiave(b.uscita));
  if (ambiguous) return { caps: [], models: [], ambiguous: true };
  return { caps: [...caps].sort((a, b) => a - b), models, ambiguous: false };
}

/* ---- Serie storiche dei prezzi iPhone ---- */
export function statGrafici(rows) {
  const models = uniqueModels(rows).map(u => {
    const mm = parseMese(u.r0.data_commercializzazione);
    /* il prezzo di partenza è quello del lancio, non di un taglio arrivato dopo */
    const prices = u.rows.filter(r => isNA(r.variante_aggiunta))
      .map(r => num(r.prezzo_lancio_usd)).filter(v => v != null);
    return {
      modello: u.modello,
      year: mm ? mm.y : null,
      seg: iphoneSegment(u.modello),
      minUsd: prices.length ? Math.min(...prices) : null
    };
  }).filter(u => u.year != null && u.minUsd != null);

  /* Fino al 2016 c'era un solo iPhone "principale" all'anno */
  const primePts = models
    .filter(u => u.seg === 'Base' && u.year <= 2016)
    .map(u => ({ x: u.year, y: u.minUsd }))
    .sort((a, b) => a.x - b.x);
  const prime = [{ name: 'iPhone (modello base)', color: '#0a84ff', points: primePts }];

  /* Dal 2017 la gamma si divide: una serie per segmento */
  const seconde = SEGMENTS.map(s => {
    const byYear = new Map();
    models.filter(u => u.seg === s.key && u.year >= 2017).forEach(u => {
      const c = byYear.get(u.year);
      if (c == null || u.minUsd < c) byYear.set(u.year, u.minUsd);
    });
    return {
      name: s.name, color: s.color,
      points: [...byYear.entries()].sort((a, b) => a[0] - b[0]).map(([x, y]) => ({ x, y }))
    };
  }).filter(s => s.points.length);

  return { prime, seconde };
}

/* ---- Generazioni di iPad e Apple Watch ---- */
export const conCellulare = r => /cellular/i.test(r.connettivita || '');
const misura = s => parseFloat(s) || null;

/* La configurazione d'ingresso: il listino in dollari più basso (a parità, il
   più basso in euro). Il prezzo nelle due valute è sempre della stessa riga. */
function ingresso(rows, campo) {
  const valide = rows.filter(r => num(r.prezzo_lancio_usd) != null && num(r[campo]) != null);
  if (!valide.length) return null;
  const r = valide.reduce((a, b) => {
    const d = num(b.prezzo_lancio_usd) - num(a.prezzo_lancio_usd) || (num(b.prezzo_reale_eur) ?? 0) - (num(a.prezzo_reale_eur) ?? 0);
    return d < 0 ? b : a;
  });
  return { prezzo: num(r[campo]), row: r };
}

/* Una voce per generazione, divise per famiglia. Il prezzo di partenza è quello
   al lancio, senza rete cellulare (se esiste una versione senza) e nella taglia
   standard; la taglia grande è a parte. "delta" è lo scarto dall'uscita
   precedente della stessa famiglia e taglia: modelli usciti insieme (Series 1 e
   2) si confrontano con chi è venuto prima, non fra loro. */
export function generazioni(slug, rows, cur) {
  const campo = cur === 'usd' ? 'prezzo_lancio_usd' : 'prezzo_reale_eur';
  const voci = unita(slug, rows).map(u => {
    const lancio = u.rows.filter(r => isNA(r.variante_aggiunta));
    const senza = lancio.filter(r => !conCellulare(r));
    const pool = senza.length ? senza : lancio;
    let standard, grandi, dimensione;
    if (slug === 'ipad') {
      dimensione = r => misura(r.schermo);
      standard = pool.filter(r => dimensione(r) < 12);
      grandi = pool.filter(r => dimensione(r) >= 12);
    } else {
      dimensione = r => misura(r.dimensione_cassa);
      const misure = pool.map(dimensione);
      const min = Math.min(...misure), max = Math.max(...misure);
      standard = pool.filter(r => dimensione(r) === min);
      grandi = max > min ? pool.filter(r => dimensione(r) === max) : [];
    }
    const taglia = lista => {
      const i = ingresso(lista, campo);
      return i && { prezzo: i.prezzo, misura: dimensione(i.row), archiviazione: i.row.archiviazione, delta: null };
    };
    const base = taglia(standard), grande = taglia(grandi);
    let cellulare = null;
    if (slug === 'apple-watch' && senza.length && base) {
      const c = ingresso(lancio.filter(r => conCellulare(r) && dimensione(r) === base.misura), campo);
      if (c) cellulare = c.prezzo - base.prezzo;
    }
    return {
      nome: u.modello, famiglia: u.famiglia, uscita: u.uscita, base, grande, cellulare,
      soloCellulare: !senza.length,
      chip: [...new Set(u.rows.map(r => String(r.processore || '').replace(/^Apple /, '')))].join(' · ')
    };
  });

  return (FAMIGLIE[slug] || []).map(f => {
    const della = voci.filter(v => v.famiglia === f.nome);
    /* i prezzi di un mese diventano "precedenti" solo quando il mese è finito */
    const ultima = {};
    let stessoMese = {}, mese = null;
    della.forEach(v => {
      if (chiave(v.uscita) !== mese) {
        Object.assign(ultima, stessoMese);
        stessoMese = {};
        mese = chiave(v.uscita);
      }
      ['base', 'grande'].forEach(k => {
        if (!v[k]) return;
        if (ultima[k] != null) v[k].delta = v[k].prezzo - ultima[k];
        stessoMese[k] = v[k].prezzo;
      });
    });
    return { ...f, voci: della };
  }).filter(f => f.voci.length);
}

/* Apple Watch: la memoria non cambia fra le versioni, il prezzo dipende da cassa
   e rete. Quattro colonne; la cassa unica (Ultra) sta fra le grandi. */
export function matriceCasse(rows, cur) {
  const campo = cur === 'usd' ? 'prezzo_lancio_usd' : 'prezzo_reale_eur';
  return uniqueModels(rows).map(u => {
    const misure = [...new Set(u.rows.map(r => misura(r.dimensione_cassa)))].sort((a, b) => a - b);
    const piccola = misure.length > 1 ? misure[0] : null, grande = misure[misure.length - 1];
    const cella = (mm, cellulare) => {
      const i = mm == null ? null
        : ingresso(u.rows.filter(r => misura(r.dimensione_cassa) === mm && conCellulare(r) === cellulare), campo);
      return i && { prezzo: i.prezzo, misura: mm };
    };
    return {
      modello: u.modello, uscita: uscitaModello(u.rows),
      celle: [cella(piccola, false), cella(grande, false), cella(piccola, true), cella(grande, true)]
    };
  }).sort((a, b) => chiave(a.uscita) - chiave(b.uscita));
}
