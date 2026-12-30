// Esegui con: node --test tools/test-derived.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { anniSupporto, lastOsYear, softwareRanges } from '../js/derived.js';
import { statSoftware, statGrafici } from '../js/aggregate.js';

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
