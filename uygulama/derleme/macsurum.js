'use strict';
/* mac.json: Mac'teki uygulamanın yeni sürümü gördüğü dosya (src/macguncelle.js). node derleme/macsurum.js <sürüm> */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const C = path.join(__dirname, '..', 'cikti'), dosyalar = {};
for (const m of ['arm64', 'x64']) {
  const ad = `kidef-arapca-mac-${m}.zip`, g = fs.readFileSync(path.join(C, ad));
  dosyalar[m] = { ad, boyut: g.length, sha512: crypto.createHash('sha512').update(g).digest('base64') };
}
fs.writeFileSync(path.join(C, 'mac.json'), JSON.stringify({ surum: process.argv[2], notlar: fs.readFileSync(path.join(__dirname, 'release-notes.md'), 'utf8'), dosyalar }));
