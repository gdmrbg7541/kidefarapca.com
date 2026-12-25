'use strict';
/* Flaştaki pakette öğretmenin kimliği ve sınıf şifresinin özeti açık durmaz: kimliğin özeti yazılır, şifre bilgisi kimlikle
   şifrelenir. Paketi yalnız o hesapla giriş yapan uygulama çözer. */
const crypto = require('crypto');

const sahipOzeti = (uid) => crypto.createHash('sha256').update('kidef-paket|' + uid).digest('hex');
const anahtar = (uid, tuz) => crypto.scryptSync(uid, tuz, 32);
function sifrele(veri, uid) {
  const tuz = crypto.randomBytes(16), iv = crypto.randomBytes(12), s = crypto.createCipheriv('aes-256-gcm', anahtar(uid, tuz), iv);
  const govde = Buffer.concat([s.update(JSON.stringify(veri), 'utf8'), s.final()]);
  return Buffer.concat([tuz, iv, s.getAuthTag(), govde]).toString('base64');
}
function coz(metin, uid) {
  const b = Buffer.from(metin, 'base64'), s = crypto.createDecipheriv('aes-256-gcm', anahtar(uid, b.subarray(0, 16)), b.subarray(16, 28));
  s.setAuthTag(b.subarray(28, 44));
  return JSON.parse(Buffer.concat([s.update(b.subarray(44)), s.final()]).toString('utf8'));
}

module.exports = { sahipOzeti, sifrele, coz };
