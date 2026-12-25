'use strict';
/* Kitap dosyaları: GitHub'dan ilk indirme, arka planda yalnız değişeni indirme, sınıf paketi yazma ve kurma.
   Yeni sürüm önce «yeni» klasörüne iner, tamamı doğrulanınca yerine geçer: yarım kalan indirme açık kitabı bozmaz. */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { Readable, Transform } = require('stream');
const { pipeline } = require('stream/promises');
const yauzl = require('yauzl');
const yazl = require('yazl');
const { SAHIP, YAN_ALANLAR } = require('./ayar');

/* Git'in dosya özeti: ağaçtaki değerle karşılaştırılır. */
async function gitOzeti(dosya) {
  const { size } = await fsp.stat(dosya);
  const h = crypto.createHash('sha1').update(`blob ${size}\0`);
  await pipeline(fs.createReadStream(dosya), h);
  return h.digest('hex');
}
function guvenli(kok, yol) {
  const tam = path.resolve(kok, ...yol.split('/'));
  if (tam !== kok && !tam.startsWith(kok + path.sep)) throw new Error('Geçersiz dosya yolu: ' + yol);
  return tam;
}
async function sirala(isler, ayni, yap) {
  const kuyruk = isler.slice();
  await Promise.all(Array.from({ length: Math.min(ayni, kuyruk.length) }, async () => {
    while (kuyruk.length) await yap(kuyruk.shift());
  }));
}
async function tasi(a, b) {
  await fsp.mkdir(path.dirname(b), { recursive: true });
  for (let i = 0; ; i++) {
    try { return await fsp.rename(a, b); }
    catch (e) {                                          // Windows'ta açık dosya kısa süre kilitli kalabilir
      if (i >= 5 || !['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) throw e;
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    }
  }
}
async function zipAc(zip, hedefBul, ilerle, sinyal) {
  const z = await yauzl.openPromise(zip);
  let bitti = 0;
  try {
    for await (const g of z.eachEntry()) {
      if (g.fileName.endsWith('/')) continue;
      if (sinyal) sinyal.throwIfAborted();
      const hedef = hedefBul(g.fileName);
      if (!hedef) continue;
      await fsp.mkdir(path.dirname(hedef), { recursive: true });
      const s = await z.openReadStreamPromise(g);
      await pipeline(s, fs.createWriteStream(hedef));
      bitti += g.uncompressedSize;
      if (ilerle) ilerle(bitti);
    }
  } finally { z.close(); }
}

class Kitaplik {
  /* getir: fetch; kok: kitapların durduğu klasör */
  constructor(kok, getir) { this.kok = path.resolve(kok); this.getir = getir; this.suren = new Map(); }

  _yer(depo) { return path.join(this.kok, depo); }
  _kayitYolu(depo) { return path.join(this.kok, depo + '.json'); }
  kayit(depo) { try { return JSON.parse(fs.readFileSync(this._kayitYolu(depo), 'utf8')); } catch (e) { return null; } }
  async _kaydet(depo, k) {
    const y = this._kayitYolu(depo);
    await fsp.writeFile(y + '.tmp', JSON.stringify(k));
    await tasi(y + '.tmp', y);
  }
  hazir(depo) { const k = this.kayit(depo); return !!(k && k.surum); }
  dosya(depo, yol) { return guvenli(this._yer(depo), yol); }

  async _al(url, secenek) {
    const y = await this.getir(url, secenek);
    if (!y.ok) throw new Error(`İndirilemedi (${y.status}): ${url}`);
    return y;
  }
  /* Son sürümün kimliği — GitHub API'sinin saatlik sınırına takılmayan yoldan. */
  async sonSurum(depo) {
    const t = await (await this._al(`https://github.com/${SAHIP}/${depo}.git/info/refs?service=git-upload-pack`)).text();
    const m = t.match(/([0-9a-f]{40}) refs\/heads\/main/);
    if (!m) throw new Error('Sürüm bilgisi okunamadı: ' + depo);
    return m[1];
  }
  async _agac(depo, surum) {
    const g = await (await this._al(`https://api.github.com/repos/${SAHIP}/${depo}/git/trees/${surum}?recursive=1`)).json();
    if (g.truncated) throw new Error('Dosya listesi eksik geldi: ' + depo);
    return g.tree.filter((x) => x.type === 'blob').map((x) => ({ yol: x.path, ozet: x.sha, boyut: x.size }));
  }

  /* Aynı depo için ikinci çağrı süren işi bekler. ilerle(oran, {inen, toplam, asama}); sinyal: iptal. → değişen dosya sayısı */
  esitle(depo, ilerle, sinyal) {
    if (!this.suren.has(depo)) {
      this.suren.set(depo, this._esitle(depo, ilerle || (() => { }), sinyal || new AbortController().signal).finally(() => this.suren.delete(depo)));
    }
    return this.suren.get(depo);
  }
  async _esitle(depo, ilerle, sinyal) {
    try { return await this._esitleIs(depo, ilerle, sinyal); }
    catch (e) {                                          // iptal: yarım inen silinir. Ağ kesilirse durur, sonraki deneme kaldığı yerden sürer
      if (sinyal.aborted) for (const ek of ['.yeni', '.zip']) await fsp.rm(this._yer(depo) + ek, { recursive: true, force: true });
      throw e;
    }
  }
  async _esitleIs(depo, ilerle, sinyal) {
    await fsp.mkdir(this.kok, { recursive: true });
    const eski = this.kayit(depo) || { dosyalar: {} };
    const surum = await this.sonSurum(depo);
    if (surum === eski.surum) return 0;
    const agac = await this._agac(depo, surum), yeni = this._yer(depo) + '.yeni';
    const gerek = agac.filter((d) => eski.dosyalar[d.yol] !== d.ozet);
    const toplam = gerek.reduce((a, d) => a + d.boyut, 0);
    const tam = async (d) => { try { return (await gitOzeti(guvenli(yeni, d.yol))) === d.ozet; } catch (e) { return false; } };

    let eksik = [];
    await sirala(gerek, 8, async (d) => { sinyal.throwIfAborted(); if (!(await tam(d))) eksik.push(d); });
    if (eksik.length > 400) {                            // ilk kurulum: tek dosyada indir
      const zip = this._yer(depo) + '.zip';
      let inen = 0;
      const say = new Transform({ transform(p, _, c) { inen += p.length; ilerle(Math.min(0.9, 0.9 * inen / toplam), { inen, toplam }); c(null, p); } });
      const y = await this._al(`https://codeload.github.com/${SAHIP}/${depo}/zip/${surum}`, { signal: sinyal });
      await pipeline(Readable.fromWeb(y.body), say, fs.createWriteStream(zip), { signal: sinyal });
      ilerle(0.9, { inen, toplam, asama: 'Yerleştiriliyor' });
      const ister = new Set(eksik.map((d) => d.yol));
      await zipAc(zip, (ad) => { const yol = ad.slice(ad.indexOf('/') + 1); return ister.has(yol) ? guvenli(yeni, yol) : null; },
        (n) => ilerle(Math.min(0.99, 0.9 + 0.09 * n / toplam), { asama: 'Yerleştiriliyor' }), sinyal);
      await fsp.rm(zip, { force: true });
      const kalan = [];
      await sirala(eksik, 8, async (d) => { if (!(await tam(d))) kalan.push(d); });
      eksik = kalan;
    }
    let biten = toplam - eksik.reduce((a, d) => a + d.boyut, 0);
    await sirala(eksik, 6, async (d) => {
      sinyal.throwIfAborted();
      await this._dosyaIndir(depo, surum, d, guvenli(yeni, d.yol), sinyal);
      biten += d.boyut; ilerle(toplam ? biten / toplam : 1, { inen: biten, toplam });
    });

    sinyal.throwIfAborted();
    /* tamam: yerine koy (buradan sonra iptal yok, kitap yarım kalmasın) */
    const yer = this._yer(depo), dosyalar = {};
    for (const d of agac) dosyalar[d.yol] = d.ozet;
    for (const d of gerek) await tasi(guvenli(yeni, d.yol), guvenli(yer, d.yol));
    for (const yol of Object.keys(eski.dosyalar)) if (!(yol in dosyalar)) await fsp.rm(guvenli(yer, yol), { force: true });
    await fsp.rm(yeni, { recursive: true, force: true });
    await this._kaydet(depo, { surum, zaman: Date.now(), dosyalar });
    ilerle(1);
    return gerek.length;
  }
  async _dosyaIndir(depo, surum, d, hedef, sinyal) {
    const yol = d.yol.split('/').map(encodeURIComponent).join('/');
    await fsp.mkdir(path.dirname(hedef), { recursive: true });
    let hata;
    for (const url of [`https://raw.githubusercontent.com/${SAHIP}/${depo}/${surum}/${yol}`, `https://${SAHIP}.github.io/${depo}/${yol}`]) {
      try {
        const y = await this._al(url, { signal: sinyal });
        await pipeline(Readable.fromWeb(y.body), fs.createWriteStream(hedef), { signal: sinyal });
        if ((await gitOzeti(hedef)) === d.ozet) return;
        hata = new Error('Dosya bozuk indi: ' + d.yol);
      } catch (e) { sinyal.throwIfAborted(); hata = e; }
    }
    throw hata;
  }

  /* --- etkinliklerin dış kaynakları (yazı tipi, kitaplık) --- */
  _yanYolu(url) { return path.join(this.kok, 'yan', crypto.createHash('sha1').update(url).digest('hex')); }
  yanOku(url) {
    const y = this._yanYolu(url);
    try { return { tur: fs.readFileSync(y + '.tur', 'utf8'), govde: fs.readFileSync(y) }; } catch (e) { return null; }
  }
  async yanIndir(url) {
    const y = await this._al(url), govde = Buffer.from(await y.arrayBuffer()), yer = this._yanYolu(url);
    const tur = y.headers.get('content-type') || 'application/octet-stream';
    await fsp.mkdir(path.dirname(yer), { recursive: true });
    await fsp.writeFile(yer, govde);
    await fsp.writeFile(yer + '.tur', tur);
    return { tur, govde };
  }
  async yanlariIndir(depo) {
    const k = this.kayit(depo), gorulen = new Set();
    const alan = YAN_ALANLAR.map((a) => a.replace(/\./g, '\\.')).join('|');
    const desen = new RegExp(`https://(?:${alan})/[^"'\`)\\s<>\\\\]*`, 'g');
    const bul = (metin, taban) => {
      const L = (metin.match(desen) || []).map((u) => u.replace(/&amp;/g, '&'));
      if (taban) for (const m of metin.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        try { const u = new URL(m[1], taban); if (YAN_ALANLAR.includes(u.hostname)) L.push(u.href); } catch (e) { }
      }
      return L;
    };
    let sira = [];
    for (const yol of Object.keys((k && k.dosyalar) || {})) {
      if (/\.(html|css)$/i.test(yol)) sira.push(...bul(await fsp.readFile(this.dosya(depo, yol), 'utf8').catch(() => '')));
    }
    for (let kat = 0; kat < 3 && sira.length; kat++) {
      const yeni = [...new Set(sira)].filter((u) => !gorulen.has(u) && new URL(u).pathname !== '/');
      sira = [];
      await sirala(yeni, 6, async (u) => {
        gorulen.add(u);
        try {
          const v = this.yanOku(u) || await this.yanIndir(u);
          if (/css/.test(v.tur)) sira.push(...bul(v.govde.toString('utf8'), u));
        } catch (e) { /* bir yazı tipi inmezse kitap yine çalışır */ }
      });
    }
  }

  /* --- sınıf paketi --- */
  async paketYaz(depo, hedef, ilerle) {
    const k = this.kayit(depo);
    if (!k) throw new Error('Kitap henüz indirilmemiş.');
    const z = new yazl.ZipFile();
    let toplam = 0, yazilan = 0;
    const ekle = async (yer, ad) => { toplam += (await fsp.stat(yer)).size; z.addFile(yer, ad, { compress: false }); };
    await ekle(this._kayitYolu(depo), 'kayit.json');
    for (const yol of Object.keys(k.dosyalar)) await ekle(this.dosya(depo, yol), 'kitap/' + yol);
    for (const ad of await fsp.readdir(path.join(this.kok, 'yan')).catch(() => [])) await ekle(path.join(this.kok, 'yan', ad), 'yan/' + ad);
    z.end();
    const say = new Transform({ transform(p, _, c) { yazilan += p.length; if (ilerle) ilerle(Math.min(1, yazilan / toplam)); c(null, p); } });
    await pipeline(z.outputStream, say, fs.createWriteStream(hedef + '.tmp'));
    await tasi(hedef + '.tmp', hedef);
  }
  async paketKur(depo, zip, ilerle) {
    const gecici = this._yer(depo) + '.paket', toplam = (await fsp.stat(zip)).size;
    await fsp.rm(gecici, { recursive: true, force: true });
    await zipAc(zip, (ad) => guvenli(gecici, ad), (n) => ilerle && ilerle(Math.min(1, n / toplam)));
    const k = JSON.parse(await fsp.readFile(path.join(gecici, 'kayit.json'), 'utf8'));
    for (const [yol, ozet] of Object.entries(k.dosyalar)) {
      const o = await gitOzeti(guvenli(path.join(gecici, 'kitap'), yol)).catch(() => '');
      if (o !== ozet) throw new Error('Paket eksik ya da bozuk. Ana bilgisayardan yeniden hazırla.');
    }
    await fsp.rm(this._yer(depo), { recursive: true, force: true });
    await tasi(path.join(gecici, 'kitap'), this._yer(depo));
    await fsp.mkdir(path.join(this.kok, 'yan'), { recursive: true });
    for (const ad of await fsp.readdir(path.join(gecici, 'yan')).catch(() => [])) await fsp.copyFile(path.join(gecici, 'yan', ad), path.join(this.kok, 'yan', ad));
    await this._kaydet(depo, k);
    await fsp.rm(gecici, { recursive: true, force: true });
  }
}

module.exports = { Kitaplik, gitOzeti, guvenli };
