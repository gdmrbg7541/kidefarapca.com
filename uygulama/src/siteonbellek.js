'use strict';
/* Site penceresi: internet varken siteden alır ve bir kopyasını saklar, internet yokken o kopyayı verir. */
const crypto = require('crypto');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const { SITE_ALANLARI } = require('./ayar');
const EN_BUYUK = 25 * 1024 * 1024, BEKLE = 12000, TAZE = 7 * 864e5;
/* Başka sunuculardan gelen kitaplık ve yazı tipleri (Firebase, simgeler): sürümleri adreslerinde yazılıdır, içerikleri değişmez.
   Saklanan kopya internet beklenmeden verilir, haftada bir arkada yenilenir (Geylani, 26.12.2026: sınıfa basınca hızlı açılsın). */
const KITAPLIK = new Set(['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net']);

class SiteOnbellek {
  constructor(kok, getir, bekle = BEKLE) { this.kok = kok; this.getir = getir; this.bekle = bekle; }
  /* Sürüm damgası (?v=, ?t=) ve sayfa parametreleri kopyayı değiştirmez; yazı tipi adreslerinde parametre içeriktir. */
  anahtar(url) {
    const u = new URL(url), a = /^fonts\./.test(u.hostname) ? u.href : u.origin + u.pathname.replace(/\/$/, '/index.html');
    return path.join(this.kok, crypto.createHash('sha1').update(a).digest('hex'));
  }
  uygun(istek) {
    return istek.method === 'GET' && !istek.headers.get('range') && SITE_ALANLARI.includes(new URL(istek.url).hostname);
  }
  async ver(istek) {
    if (!this.uygun(istek)) return this.getir(istek);
    if (KITAPLIK.has(new URL(istek.url).hostname)) {
      const k = await this.oku(istek.url, { 'cache-control': 'max-age=86400' });
      if (k) { this._tazele(istek).catch(() => { }); return k; }
    }
    /* Ağ yavaşsa kopya yalnız sayfanın istediği sürümse verilir; yoksa beklenir. Eskiden süre dolunca betik hiç gelmiyor ya da eski
       kopyası geliyordu: 8. sınıf kitabı büyük indirme sürerken eski görünümle, kalemsiz açıldı (Geylani, 26.12.2026). */
    const ag = this.getir(istek).catch(() => this.getir(istek)).catch(() => null);
    let y = await Promise.race([ag, new Promise((r) => setTimeout(r, this.bekle, 'süre'))]);
    if (y === 'süre') {
      const k = await this.oku(istek.url, null, true);
      if (k) return k;
      y = await ag;
    }
    if (!y || y.status >= 500) return (await this.oku(istek.url)) || y || Response.error();
    if (y.status === 200 && Number(y.headers.get('content-length') || 0) <= EN_BUYUK) this._sakla(istek.url, y.clone()).catch(() => { });
    return y;
  }
  async _tazele(istek) {
    if (Date.now() - (await fsp.stat(this.anahtar(istek.url))).mtimeMs < TAZE) return;
    const y = await this.getir(istek);
    if (y.status === 200) await this._sakla(istek.url, y);
  }
  async _sakla(url, y) {
    const g = Buffer.from(await y.arrayBuffer());
    if (g.length > EN_BUYUK) return;
    const yer = this.anahtar(url), gecici = yer + '.' + crypto.randomUUID();
    const bas = Buffer.from(JSON.stringify({ tur: y.headers.get('content-type') || 'application/octet-stream' }) + '\n');
    await fsp.mkdir(this.kok, { recursive: true });
    await fsp.writeFile(gecici, Buffer.concat([bas, g]));
    await fsp.rename(gecici, yer);
  }
  /* tutan: adresteki sürüm damgası (?v=, içerik md5'inin başı) kopyayla tutmuyorsa null */
  async oku(url, ek, tutan) {
    try {
      const d = await fsp.readFile(this.anahtar(url)), i = d.indexOf(10), v = /[?&]v=([0-9a-f]{8})\b/.exec(url);
      if (tutan && v && crypto.createHash('md5').update(d.subarray(i + 1)).digest('hex').slice(0, 8) !== v[1]) return null;
      return new Response(d.subarray(i + 1), { headers: { 'content-type': JSON.parse(d.subarray(0, i)).tur, 'access-control-allow-origin': '*', ...ek } });
    } catch (e) { return null; }
  }
}

/* Öğretmenin sitedeki verisinin günlük kopyası (son 30 gün). */
/* veri: şifrelenmiş kopya (Buffer) */
async function yedekle(klasor, veri, saat) {
  const gun = new Date(saat).toISOString().slice(0, 10);
  await fsp.mkdir(klasor, { recursive: true });
  const yer = path.join(klasor, `site-${gun}.bin`);
  await fsp.writeFile(yer + '.tmp', veri);
  await fsp.rename(yer + '.tmp', yer);
  for (const a of await fsp.readdir(klasor)) if (a.endsWith('.json')) await fsp.rm(path.join(klasor, a));   // ilk sürümün şifresiz kopyaları
  const L = (await fsp.readdir(klasor)).filter((a) => /^site-\d{4}-\d\d-\d\d\.bin$/.test(a)).sort();
  for (const a of L.slice(0, -30)) await fsp.rm(path.join(klasor, a));
}

module.exports = { SiteOnbellek, yedekle };
