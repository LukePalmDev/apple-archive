/* ============================================================
   Valori derivati: prezzi teorici, date, anni di vendita e supporto.
   Nulla di tutto questo sta nei CSV: si calcola sempre dai dati grezzi.
   ============================================================ */

import { isNA, num } from './utils.js';
import { IOS_YEAR, WATCHOS_YEAR, ATV_SW_YEAR, MACOS_YEAR } from './state.js';

/* Prezzo teorico € = prezzo $ × cambio × 1.22 (IVA italiana) */
export function teorico(row) {
  const u = num(row.prezzo_lancio_usd), c = num(row.cambio_usd_eur);
  return (u != null && c != null) ? u * c * 1.22 : null;
}

/* Scarto % fra il prezzo realmente praticato in Italia e quello teorico */
export function aumento(row) {
  const t = teorico(row), r = num(row.prezzo_reale_eur);
  return (t != null && r != null && t > 0) ? (r - t) / t * 100 : null;
}

export function parseMese(s) {
  const m = /(\d{1,2})\/(\d{4})/.exec(s || '');
  return m ? { m: +m[1], y: +m[2] } : null;
}

export function parsePeriodo(s) {
  if (isNA(s)) return null;
  const parts = String(s).split(/[-–]/).map(p => p.trim());
  const start = parseMese(parts[0]);
  if (!start) return null;
  let end;
  const rawEnd = (parts[1] || '').toLowerCase();
  if (/presente|oggi|in vendita/.test(rawEnd)) {
    const d = new Date();
    end = { m: d.getMonth() + 1, y: d.getFullYear(), present: true };
  } else {
    end = parseMese(parts[1]);
  }
  return end ? { start, end } : { start, end: null };
}

const inMesi = d => d.y * 12 + d.m;

export function anniPeriodo(p) {
  if (!p || !p.end) return null;
  return Math.max(1, Math.round((inMesi(p.end) - inMesi(p.start)) / 12));
}

export function anniVendita(s) { return anniPeriodo(parsePeriodo(s)); }

/* Un modello è a listino dall'uscita della prima configurazione al ritiro
   dell'ultima: le righe possono avere periodi diversi (Apple TV 1ª gen),
   e la riga più lunga non basta a descriverlo. */
export function periodoModello(rows) {
  const periodi = rows.map(r => parsePeriodo(r.periodo_vendita)).filter(p => p && p.end);
  if (!periodi.length) return null;
  return {
    start: periodi.map(p => p.start).reduce((a, b) => inMesi(b) < inMesi(a) ? b : a),
    end: periodi.map(p => p.end).reduce((a, b) => inMesi(b) > inMesi(a) ? b : a)
  };
}

/* Mese di uscita del modello: il primo fra le sue configurazioni. */
export function uscitaModello(rows) {
  const date = rows.map(r => parseMese(r.data_commercializzazione)).filter(Boolean);
  return date.length ? date.reduce((a, b) => inMesi(b) < inMesi(a) ? b : a) : null;
}

/* {m: 9, y: 2024} -> "09:24" */
export function fmtUscita(d) {
  return d ? `${String(d.m).padStart(2, '0')}:${String(d.y % 100).padStart(2, '0')}` : '';
}

/* Intervallo di major note: i numeri saltati da Apple non sono versioni. */
function osRange(s) {
  const m = /^(iOS|iPadOS|watchOS|tvOS|macOS|Apple TV Software)\s+(\d+)(?:\s*[–-]\s*(\d+))?$/i.exec(String(s || '').trim());
  if (!m) return null;
  const plat = m[1].toLowerCase();
  const first = +m[2], last = +(m[3] || m[2]);
  let map = IOS_YEAR;
  if (plat === 'watchos') map = WATCHOS_YEAR;
  else if (plat === 'macos') map = MACOS_YEAR;
  else if (plat === 'apple tv software') map = ATV_SW_YEAR;
  if (!map[first] || !map[last] || first > last ||
      (plat === 'tvos' && first < 9) || (plat === 'ipados' && first < 13)) return null;
  return { plat, first, last, map };
}

/* Gli iPad precedenti al 2019 attraversano il cambio nome:
   "iOS 8–12; iPadOS 13–15". Nessuna major deve sparire o contare due volte. */
export function softwareRanges(s) {
  const ranges = String(s || '').split(';').map(osRange);
  if (ranges.some(r => !r) || ranges.length > 2) return null;
  if (ranges.length === 2) {
    const [ios, ipad] = ranges;
    if (ios.plat !== 'ios' || ios.last !== 12 || ipad.plat !== 'ipados' || ipad.first !== 13) return null;
  }
  return ranges;
}

/* Anno dell'ultima versione major indicata nel campo "software". */
export function lastOsYear(s) {
  const ranges = softwareRanges(s);
  const last = ranges?.at(-1);
  return last ? last.map[last.last] : null;
}

/* Convenzione inclusiva: una major supportata = un anno, inclusa la prima.
   Non dipende dalla data di vendita: iOS 4–7 = 4, iOS 18–27 = 3. */
export function majorSupportate(software) {
  const ranges = softwareRanges(software);
  if (!ranges) return null;
  return ranges.flatMap(range => Object.keys(range.map)
    .filter(v => +v >= range.first && +v <= range.last)
    .map(v => `${range.plat} ${v}`));
}

export function anniSupporto(row) {
  const major = majorSupportate(row.software);
  return major ? major.length : null;
}
