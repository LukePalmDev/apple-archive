/* ============================================================
   Stati comuni delle viste: caricamento ed errore
   ============================================================ */

import { app, esc } from './utils.js';
import { fmtUscita } from './derived.js';

/* Nome del modello preceduto da mese e anno di uscita (MM:AA). */
export function nomeConUscita(nomeHtml, data) {
  if (!data) return nomeHtml;
  const estesa = `${String(data.m).padStart(2, '0')}/${data.y}`;
  return `<span class="con-uscita"><span class="uscita" title="Uscita ${estesa}">${fmtUscita(data)}</span> <span>${nomeHtml}</span></span>`;
}

/* Promemoria sul "?": va mostrato solo dove un "?" è davvero in pagina. */
export function avvisoIgnoti(visibile) {
  return `<div class="notice" id="avviso-ignoti"${visibile ? '' : ' hidden'}>Alcuni valori sono ancora <code>?</code>: dato non verificato su una fonte attendibile. <code>n.d.</code> indica invece un dato non applicabile a questo prodotto.</div>`;
}

export function loader(msg) {
  app().innerHTML = `<div class="loader"><div class="spinner"></div>${esc(msg || 'Caricamento…')}</div>`;
}

export function errorBox(e) {
  app().innerHTML = `<div class="empty"><div class="big">⚠️</div><h2>Impossibile caricare i dati</h2>
    <p class="muted">${esc(e && e.message ? e.message : e)}</p>
    <p class="muted">Se stai aprendo il file con doppio clic, avvia un piccolo server locale:<br>
    <code>python3 -m http.server</code> e apri <code>http://localhost:8000</code>.</p></div>`;
}
