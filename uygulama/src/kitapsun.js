'use strict';
/* kidef://kitap/<sınıf>/… adresinden indirilmiş kitabı verir; ses ve videoda ileri sarma için parça isteği desteklenir. */
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { SINIFLAR } = require('./ayar');

const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', pdf: 'application/pdf',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', xml: 'application/xml', txt: 'text/plain; charset=utf-8', wasm: 'application/wasm', vtt: 'text/vtt' };

const tur = (yer) => TUR[path.extname(yer).slice(1).toLowerCase()] || 'application/octet-stream';

function kitapSun(uygulama, istek) {
  const yanit = (kod, yazi) => new Response(yazi, { status: kod, headers: { 'content-type': 'text/html; charset=utf-8' } });
  const m = decodeURIComponent(new URL(istek.url).pathname).match(/^\/(\d+)\/(.*)$/);
  if (!m || !uygulama.kitaplar().includes(Number(m[1]))) return yanit(404, 'Bulunamadı');
  if (!uygulama.acikMi()) return yanit(403, '<h2 style="font-family:sans-serif;text-align:center;margin-top:20vh">Kitabı açmak için uygulamada giriş yap.</h2>');
  let yer;
  try {
    yer = uygulama.kitaplik.dosya(SINIFLAR[m[1]], m[2] || 'index.html');
    if (fs.statSync(yer).isDirectory()) yer = path.join(yer, 'index.html');
  } catch (e) { return yanit(404, 'Bulunamadı'); }
  return dosyaYaniti(yer, istek) || yanit(404, 'Bulunamadı');
}
/* Diskteki dosya; yoksa null */
function dosyaYaniti(yer, istek, ek) {
  let b;
  try { b = fs.statSync(yer); } catch (e) { return null; }
  const baslik = { 'content-type': tur(yer), 'accept-ranges': 'bytes', 'cache-control': 'no-cache', ...ek };
  let bas = 0, son = b.size - 1, kod = 200;
  const r = /^bytes=(\d*)-(\d*)$/.exec(istek.headers.get('range') || '');
  if (r && (r[1] || r[2])) {
    if (r[1]) { bas = Number(r[1]); if (r[2]) son = Math.min(son, Number(r[2])); } else bas = Math.max(0, b.size - Number(r[2]));
    if (bas > son) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${b.size}` } });
    kod = 206; baslik['content-range'] = `bytes ${bas}-${son}/${b.size}`;
  }
  baslik['content-length'] = String(son - bas + 1);
  const govde = istek.method === 'HEAD' || !b.size ? null : Readable.toWeb(fs.createReadStream(yer, { start: bas, end: son }));
  return new Response(govde, { status: kod, headers: baslik });
}

module.exports = { kitapSun, dosyaYaniti, tur };
