'use strict';
/* src/boyut.json: indirme menüsündeki yaklaşık boyutlar. Kullanım: node derleme/boyut.js <depoların klonlandığı klasör> */
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const A = require('../src/ayar');
const yaz = path.join(__dirname, '..', 'src', 'boyut.json');
if (!fs.existsSync(yaz)) fs.writeFileSync(yaz, '{}');
const { parca, HEPSI, KITAP, haric, haricMi, sinifinki } = require('../src/parcalar');
const T = Object.fromEntries(HEPSI.map((p) => [p, 0]));
/* öğrencinin seçtiği kitapla inen her şey: sınıfın bölümleri, öbür baskılar hariç */
const S = Object.entries(KITAP).flatMap(([no, L]) => Object.keys(L).map((k) => ({ k, P: sinifinki(no), H: haric([k]) })));
for (const { k } of S) T[k] = 0;
for (const depo of [A.SITE_DEPO, ...A.MATERYAL_DEPOLARI]) {
  const L = execFileSync('git', ['-C', path.join(process.argv[2], depo), 'ls-tree', '-r', '-l', '-z', 'origin/main'], { maxBuffer: 1e9, encoding: 'utf8' }).split('\0').filter(Boolean);
  for (const s of L) { const [b, yol] = s.split('\t'), p = parca(depo, yol), n = Number(b.trim().split(/\s+/)[3]); if (p) T[p] += n; for (const x of S) if (x.P.includes(p) && !haricMi(yol, x.H)) T[x.k] += n; }
}
for (const p of Object.keys(T)) T[p] = Math.max(1, Math.round(T[p] / 1e6));
fs.writeFileSync(yaz, JSON.stringify(T, null, 1) + '\n');
