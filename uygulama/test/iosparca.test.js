'use strict';
/* iPhone/iPad uygulamasının bölüm kuralları (sistem/iosparca.js) bilgisayardakiyle aynı mı */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const yer = path.join(__dirname, '..', '..', 'sistem', 'iosparca.js'), KOK = path.join(__dirname, '..', '..');
const P = require('../src/parcalar'), { seviyeNo } = require('../src/siniflar');
test('iPhone bölüm kuralları bilgisayardakiyle aynı', { skip: !fs.existsSync(yer) }, () => {
  const I = require(yer);
  assert.deepEqual({ ...I.BOYUT, site: undefined }, { ...P.BOYUT, site: undefined }); assert.deepEqual(I.KITAP, P.KITAP); assert.deepEqual(I.TURLER, P.TURLER); assert.deepEqual(I.GENEL, P.GENEL);
  const yollar = execFileSync('git', ['ls-tree', '-r', '-z', '--name-only', 'HEAD'], { cwd: KOK, encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter(Boolean);
  for (const y of yollar) assert.equal(I.parca(I.SITE, y), P.parca(I.SITE, y), y);
  for (const y of ['5-sinif-2026-2027/ses/a.mp3', '7-sinif-mektep-2024-2025/sayfa/1.webp', 'kidef-arapca-2-baski/x.pdf', 'sunu/a.html', 'index.html']) assert.equal(I.parca('kidefarapca-materyal-7', y), P.parca('kidefarapca-materyal-7', y), y);
  for (const k of [['5-sinif-2025-2026'], ['7-sinif-devlet-2026-2027'], ['7-sinif-mektep-2024-2025', '10-sinif-secmeli']]) assert.deepEqual(I.haric(k), P.haric(k));
  for (const s of ['5. Sınıflar', 'Yediler', 'VIII-A', 'On birinci', '2026 altıncı', 'Hazırlık', '10-B']) assert.equal(I.seviyeNo(s), seviyeNo(s), s);
  for (const p of P.HEPSI) assert.deepEqual(I.depolar([p]).slice(1), P.depolar(new Set([p])), p);
});
