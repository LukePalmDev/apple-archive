// Esegui con: node --test tools/test-derived.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { anniSupporto, lastOsYear, softwareRanges, periodoModello, anniPeriodo, uscitaModello, fmtUscita } from '../js/derived.js';
import { statAnni, statSoftware, statGrafici, priceMatrix, unita, generazioni, matriceCasse, conCellulare } from '../js/aggregate.js';
import { columnsFor } from '../js/columns.js';

test('supporto inclusivo, indipendente dalla data di commercializzazione', () => {
  assert.equal(anniSupporto({ software: 'iOS 4–7' }), 4);
  assert.equal(anniSupporto({ software: 'iOS 4–7', data_commercializzazione: '03/2011' }), 4);
  assert.equal(anniSupporto({ software: 'iOS 27' }), 1);
  assert.equal(anniSupporto({ software: 'watchOS 1–4' }), 4);
  assert.equal(anniSupporto({ software: 'Apple TV Software 1–3' }), 3);
});

test('la rinumerazione a 26 non aggiunge major inesistenti', () => {
  for (const [software, expected] of [
    ['iOS 18–27', 3], ['iOS 13–27', 8], ['iPadOS 26–27', 2],
    ['watchOS 10–27', 4], ['watchOS 11–26', 2], ['tvOS 14–27', 7],
    ['macOS 11–27', 7], ['macOS 26–27', 2], ['macOS 27', 1],
    [' iOS 4 - 7 ', 4]
  ]) assert.equal(anniSupporto({ software }), expected, software);
  assert.equal(lastOsYear('watchOS 10–27'), 2026);
});

test('dati ignoti o intervalli non validi non producono anni inventati', () => {
  for (const software of [undefined, '', '?', 'n.d.', 'iOS 7–4', 'iOS 19–27', 'iOS 28', 'Firmware 27', 'tvOS 4–7', 'macOS 10–27', 'macOS 16–27',
    'iPadOS 9–16', 'iOS 8–13; iPadOS 13–15', 'iOS 8–11; iPadOS 13–15', 'iOS 4–7; iOS 4–7', 'iOS 12;']) {
    assert.equal(anniSupporto({ software }), null, String(software));
  }
});

test('il cambio nome iOS/iPadOS conserva tutti i cicli di supporto e l’ordinamento', () => {
  for (const [software, expected] of [
    ['iOS 8–12; iPadOS 13–15', 8], ['iOS 12; iPadOS 13–26', 8],
    ['iOS 9–12; iPadOS 13–16', 8], ['iOS 12; iPadOS 13–27', 9]
  ]) assert.equal(anniSupporto({ software }), expected, software);
  assert.equal(lastOsYear('iOS 12; iPadOS 13–26'), 2025);
  assert.equal(lastOsYear('iOS 12; iPadOS 13–27'), 2026);
  assert.equal(lastOsYear('Apple TV Software 1–3'), 2009);
});

const modelData = slug => JSON.parse(readFileSync(new URL(`../data/${slug}/modelli.json`, import.meta.url)));

test('tutti i modelli hanno intervalli coerenti con la propria piattaforma', () => {
  for (const slug of ['iphone', 'ipad', 'apple-watch', 'mac', 'cuffie']) {
    for (const row of modelData(slug)) {
      if (slug === 'cuffie') {
        assert.equal(row.software, 'n.d.', row.modello);
        continue;
      }
      const ranges = softwareRanges(row.software);
      assert.ok(ranges, `${slug}: ${row.modello}: ${row.software}`);
      for (const r of ranges) {
        const attesa = { iphone: 'ios', 'apple-watch': 'watchos', mac: 'macos' }[slug];
        assert.ok(slug === 'ipad' ? ['ios', 'ipados'].includes(r.plat) : r.plat === attesa, row.modello);
        if (slug === 'ipad' && r.plat === 'ios') assert.ok(r.last <= 12, row.modello);
      }
      assert.ok(anniSupporto(row) > 0, row.modello);
    }
  }
});

test('regressioni degli intervalli corretti durante la verifica software', () => {
  const watch = new Map(modelData('apple-watch').map(r => [r.modello, r.software]));
  for (const [model, software] of [
    ['Series 5', 'watchOS 6–10'], ['SE (1ª gen)', 'watchOS 7–10'],
    ['Series 6', 'watchOS 7–26'], ['Series 7', 'watchOS 8–26']
  ]) assert.equal(watch.get(model), software, model);
  const ipad = new Map(modelData('ipad').map(r => [r.modello, r.software]));
  assert.equal(ipad.get('iPad (7ª gen)'), 'iPadOS 13–18');
  assert.equal(ipad.get('iPad mini (5ª gen)'), 'iOS 12; iPadOS 13–26');
  assert.equal(ipad.get('iPad Air (3ª gen)'), 'iOS 12; iPadOS 13–26');
});

test('le statistiche usano il conteggio inclusivo una sola volta per modello', () => {
  const row = { modello: '4', software: 'iOS 4–7', data_commercializzazione: '06/2010' };
  const bars = statSoftware([
    { ...row, archiviazione: '16 GB' }, { ...row, archiviazione: '32 GB' },
    { modello: '27', software: 'iOS 27', data_commercializzazione: '09/2026' }
  ]);
  assert.equal(bars.length, 2);
  assert.match(bars[0].valHtml, /^4 anni /);
  assert.match(bars[1].valHtml, /^1 anno /);
  assert.equal(bars[1].frac, 0.25);
});

test('il prezzo di partenza ignora i tagli aggiunti dopo il lancio', () => {
  const row = { modello: '6s', data_commercializzazione: '09/2015' };
  const { prime } = statGrafici([
    { ...row, prezzo_lancio_usd: '649', variante_aggiunta: 'n.d.' },
    { ...row, prezzo_lancio_usd: '549', variante_aggiunta: '09/2016' }
  ]);
  assert.deepEqual(prime[0].points, [{ x: 2015, y: 649 }]);
});

/* Legge data/<slug>/ come fa il sito (CSV con campi fra virgolette). */
function righe(slug) {
  const testo = readFileSync(new URL(`../data/${slug}/varianti.csv`, import.meta.url), 'utf8').trim();
  const [testa, ...corpo] = testo.split(/\r?\n/).map(riga =>
    [...riga.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)]
      .map(m => m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));
  const modelli = new Map(modelData(slug).map(m => [m.modello, m]));
  return corpo.map(c => {
    const v = Object.fromEntries(testa.map((k, i) => [k, c[i]]));
    return { ...modelli.get(v.modello), ...v, __slug: slug };
  });
}
const SLUG = ['iphone', 'ipad', 'apple-watch', 'apple-tv', 'cuffie', 'mac'];

test('gli anni a listino coprono tutte le configurazioni del modello', () => {
  const rows = [
    { modello: 'TV', periodo_vendita: '03/2007 - 09/2009', data_commercializzazione: '03/2007' },
    { modello: 'TV', periodo_vendita: '05/2007 - 09/2010', data_commercializzazione: '05/2007' }
  ];
  assert.equal(anniPeriodo(periodoModello(rows)), 4);
  assert.match(statAnni(rows, 'apple-tv')[0].valHtml, /^4 anni/);
  assert.match(statAnni(righe('apple-tv'), 'apple-tv')[0].valHtml, /^4 anni/);
  assert.equal(fmtUscita(uscitaModello(rows)), '03:07');
});

test('ogni modello ha mese e anno di uscita', () => {
  for (const slug of SLUG) {
    for (const r of righe(slug)) {
      assert.match(fmtUscita(uscitaModello([r])), /^(0[1-9]|1[0-2]):\d\d$/, `${slug}: ${r.modello}`);
    }
  }
});

const chiavi = slug => columnsFor(righe(slug)).map(c => c.key);

test('ogni categoria mostra solo le caratteristiche pertinenti', () => {
  for (const k of ['archiviazione', 'ram', 'schermo', 'software', 'batteria']) {
    assert.ok(!chiavi('cuffie').includes(k), `cuffie: ${k}`);
  }
  assert.ok(chiavi('cuffie').includes('autonomia_anc_off_h'));
  assert.ok(!chiavi('apple-tv').includes('schermo') && !chiavi('apple-tv').includes('batteria'));
  /* desktop senza schermo: la colonna resta, perché riguarda la categoria */
  assert.ok(chiavi('mac').includes('schermo') && chiavi('mac').includes('batteria'));
  for (const k of ['archiviazione', 'ram', 'schermo', 'software']) assert.ok(chiavi('iphone').includes(k), k);
});

test('"?" resta visibile e distinto da "n.d.", e finisce in fondo se ordinato', () => {
  const rows = righe('cuffie').map(r => ({ ...r, autonomia_anc_off_h: '?' }));
  const col = columnsFor(rows).find(c => c.key === 'autonomia_anc_off_h');
  assert.ok(col, 'una colonna tutta sconosciuta non sparisce');
  assert.match(col.html(rows[0]), />\?</);
  const on = columnsFor(righe('cuffie')).find(c => c.key === 'autonomia_anc_on_h');
  assert.match(on.html({ autonomia_anc_on_h: 'n.d.' }), />n\.d\.</);
  assert.equal(col.sortVal(rows[0]), null);
  assert.equal(on.sortVal({ autonomia_anc_on_h: '4.5' }), 4.5);
});

test('memorie e schermi si ordinano per grandezza', () => {
  const cols = columnsFor(righe('iphone'));
  const ord = (k, v) => cols.find(c => c.key === k).sortVal({ [k]: v });
  assert.ok(ord('ram', '512 MB') < ord('ram', '2 GB') && ord('ram', '2 GB') < ord('ram', '12 GB'));
  assert.ok(ord('archiviazione', '512 GB') < ord('archiviazione', '1 TB'));
  assert.ok(ord('schermo', '6.1" OLED') < ord('schermo', '10.2" LCD'));
});

const ipadRiga = (modello, pollici, usd, eur, extra = {}) => ({
  modello, schermo: `${pollici}" LCD`, prezzo_lancio_usd: String(usd), prezzo_reale_eur: String(eur),
  archiviazione: '128 GB', connettivita: 'Wi-Fi', processore: 'Apple M1', variante_aggiunta: 'n.d.',
  data_commercializzazione: '05/2024', ...extra
});

test('iPad: le taglie uscite insieme sono una sola generazione', () => {
  const rows = [
    ipadRiga('iPad Air 11" (M2)', 11, 599, 719),
    ipadRiga('iPad Air 11" (M2)', 11, 749, 869, { connettivita: 'Wi-Fi + Cellular' }),
    ipadRiga('iPad Air 11" (M2)', 11, 499, 599, { variante_aggiunta: '09/2024' }),
    ipadRiga('iPad Air 13" (M2)', 13, 799, 969),
    ipadRiga('iPad Air 11" (M3)', 11, 599, 669, { data_commercializzazione: '03/2025' })
  ];
  assert.equal(unita('ipad', rows).length, 2);
  assert.equal(unita('ipad', rows)[0].modello, 'iPad Air 11" e 13" (M2)');
  const [air] = generazioni('ipad', rows, 'eur');
  assert.equal(air.nome, 'iPad Air');
  assert.equal(air.voci.length, 2);
  assert.equal(air.voci[0].base.prezzo, 719, 'niente cellulare né tagli aggiunti dopo');
  assert.equal(air.voci[0].grande.prezzo, 969);
  assert.equal(air.voci[1].base.delta, -50);
  assert.equal(air.voci[1].grande, null);
});

test('iPad sui dati veri: una generazione ha al massimo un modello per taglia', () => {
  const rows = righe('ipad');
  const gruppi = unita('ipad', rows);
  assert.equal(gruppi.reduce((n, g) => n + new Set(g.rows.map(r => r.modello)).size, 0), new Set(rows.map(r => r.modello)).size);
  for (const g of gruppi) {
    const taglie = new Map(g.rows.map(r => [r.modello, parseFloat(r.schermo) >= 12]));
    assert.equal(new Set(taglie.values()).size, taglie.size, g.modello);
  }
  const famiglie = generazioni('ipad', rows, 'usd');
  assert.deepEqual(famiglie.map(f => f.nome), ['iPad', 'iPad mini', 'iPad Air', 'iPad Pro']);
  assert.equal(famiglie.reduce((n, f) => n + f.voci.length, 0), gruppi.length);
  /* il primo iPad Pro esiste solo da 12,9": non entra nella serie standard */
  assert.equal(famiglie[3].voci[0].base, null);
  assert.equal(famiglie[3].voci[0].grande.prezzo, 799);
});

test('Apple Watch: partenza dalla cassa piccola senza cellulare', () => {
  const famiglie = generazioni('apple-watch', righe('apple-watch'), 'usd');
  const series = famiglie[0].voci;
  assert.equal(series.length, 13);
  const s12 = series.at(-1);
  assert.deepEqual([s12.base.prezzo, s12.grande.prezzo, s12.cellulare], [399, 449, 100]);
  assert.equal(series[0].cellulare, null);
  /* Series 1 e 2 sono uscite insieme: entrambe si confrontano con Series 0 ($349) */
  assert.deepEqual(series.slice(1, 4).map(v => v.base.delta), [-80, 20, -40]);
  const ultra = famiglie[2].voci[0];
  assert.equal(ultra.soloCellulare, true);
  assert.equal(ultra.grande, null);
  const m = matriceCasse(righe('apple-watch'), 'usd');
  assert.deepEqual(m.find(r => r.modello === 'Series 12').celle.map(c => c.prezzo), [399, 449, 499, 549]);
  assert.deepEqual(m.find(r => r.modello === 'Ultra').celle.map(c => c && c.prezzo), [null, null, null, 799]);
});

test('iPad: la matrice per taglio solo Wi-Fi non è ambigua', () => {
  const m = priceMatrix(righe('ipad').filter(r => !conCellulare(r)), 'eur');
  assert.equal(m.ambiguous, false);
  assert.equal(m.models.length, new Set(righe('ipad').map(r => r.modello)).size);
});
