/* ============================================================
   Utility generiche: DOM, escaping, formattazione
   ============================================================ */

export const $ = (sel, root = document) => root.querySelector(sel);
export const app = () => $('#app');

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function titlecase(k) {
  return k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/* Valore mancante: vuoto, "?" (da verificare) o "n.d." (non applicabile) */
export function isNA(v) {
  return v == null || v === '' || v === '?' || /^n\.d\.$/i.test(String(v).trim());
}

export const isND = v => /^n\.d\.$/i.test(String(v ?? '').trim());
export const isIgnoto = v => String(v ?? '').trim() === '?';

/* Un valore che manca, in pagina: "?" (applicabile ma non verificato) non va
   confuso con "n.d." (non applicabile). "—" è un dato che non c'è proprio. */
export function segnoMancante(v) {
  if (isIgnoto(v)) return '<span class="cell-unknown" title="Non verificato su una fonte attendibile">?</span>';
  if (isND(v)) return '<span class="cell-na" title="Non applicabile">n.d.</span>';
  return '<span class="cell-na">—</span>';
}

export function num(v) {
  if (isNA(v)) return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

export function fmtEur(n) { return n == null ? '—' : '€' + Math.round(n).toLocaleString('it-IT'); }
export function fmtUsd(n) { return n == null ? '—' : '$' + Math.round(n).toLocaleString('en-US'); }
export function fmtPct(n) { return n == null ? '—' : (n >= 0 ? '+' : '') + n.toFixed(0) + '%'; }
export function fmtPlain(n) { return n == null ? '' : Math.round(n).toLocaleString('it-IT'); }
