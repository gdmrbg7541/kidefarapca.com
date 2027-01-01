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
const { SAHIP, YAN_ALANLAR, SITE_DEPO } = require('./ayar');

/* Git'in dosya özeti: ağaçtaki değerle karşılaştırılır. */
async function gitOzeti(dosya) {
  const { size } = await fsp.stat(dosya);
  const h = crypto.createHash('sha1').update(`blob ${size}\0`);
  await pipeline(fs.createReadStream(dosya), h);
  return h.digest('hex');
}
async function ayni(dosya, d) {
  try { return (await fsp.stat(dosya)).size === d.boyut && (await gitOzeti(dosya)) === d.ozet; } catch (e) { return false; }
}
function guvenli(kok, yol) {
  const tam = path.resolve(kok, ...yol.split('/'));
  if (tam !== kok && !tam.startsWith(kok + path.sep)) throw new Error('Geçersiz dosya yolu: ' + yol);
  return tam;
}
/* Biri düşerse sıra durur ama süren öbür işler beklenir: iptalden sonra silinen klasörü geç kalan iş yeniden açmasın */
async function sirala(isler, ayni, yap) {
  const kuyruk = isler.slice();
  const L = await Promise.allSettled(Array.from({ length: Math.min(ayni, kuyruk.length) }, async () => {
    try { while (kuyruk.length) await yap(kuyruk.shift()); } catch (e) { kuyruk.length = 0; throw e; }
  }));
  const dusen = L.find((x) => x.status === 'rejected');
  if (dusen) throw dusen.reason;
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

/* Yanıt vermeyen bağlantı (uyuyup uyanan bilgisayar, değişen ağ) işi sonsuza dek bekletmesin: bu süre hiç veri gelmezse istek düşer ve
   sonraki yoklama kaldığı yerden sürer. Büyük dosyada süre her parçada yeniden başlar. */
const SESSIZLIK = 60e3;
async function sureliGetir(getir, url, secenek, sure = SESSIZLIK) {
  const k = new AbortController(), dis = secenek && secenek.signal;
  let saat, dusur;
  const dustu = new Promise((_, r) => { dusur = r; });
  dustu.catch(() => { });
  const kes = (e) => { clearTimeout(saat); if (dis) dis.removeEventListener('abort', disKes); dusur(e); k.abort(e); };
  const disKes = () => kes(dis.reason);
  const kur = () => { clearTimeout(saat); saat = setTimeout(() => kes(new Error('Bağlantı yanıt vermiyor: ' + url)), sure); };
  const bitir = () => { clearTimeout(saat); if (dis) dis.removeEventListener('abort', disKes); };
  if (dis) { dis.throwIfAborted(); dis.addEventListener('abort', disKes); }
  kur();
  try {
    const y = await Promise.race([getir(url, { ...secenek, signal: k.signal }), dustu]);
    if (!y.body) { bitir(); return y; }
    const o = y.body.getReader();
    const govde = new ReadableStream({
      async pull(c) {
        try {
          kur();
          const p = await Promise.race([o.read(), dustu]);
          if (p.done) { bitir(); c.close(); } else { clearTimeout(saat); c.enqueue(p.value); }
        } catch (e) { bitir(); c.error(e); o.cancel(e).catch(() => { }); }
      },
      cancel(e) { bitir(); return o.cancel(e); }
    });
    clearTimeout(saat);
    return new Response(govde, { status: y.status, headers: y.headers });
  } catch (e) { bitir(); throw e; }
}

class Kitaplik {
  /* getir: fetch; kok: kitapların durduğu klasör */
  constructor(kok, getir, sessizlik = SESSIZLIK) { this.kok = path.resolve(kok); this.getir = getir; this.sessizlik = sessizlik; this.suren = new Map(); this.kayitlar = new Map(); }

  _yer(depo) { return path.join(this.kok, depo); }
  _kayitYolu(depo) { return path.join(this.kok, depo + '.json'); }
  kayit(depo) {
    if (!this.kayitlar.has(depo)) {
      let k = null;
      try { k = JSON.parse(fs.readFileSync(this._kayitYolu(depo), 'utf8')); } catch (e) { }
      this.kayitlar.set(depo, k);
    }
    return this.kayitlar.get(depo);
  }
  async _kaydet(depo, k) {
    const y = this._kayitYolu(depo);
    await fsp.writeFile(y + '.tmp', JSON.stringify(k));
    await tasi(y + '.tmp', y);
    this.kayitlar.set(depo, k);
  }
  async sil(depo) {
    this.kayitlar.set(depo, null);
    await fsp.rm(this._kayitYolu(depo), { force: true });
    for (const ek of ['', '.yeni', '.zip']) await fsp.rm(this._yer(depo) + ek, { recursive: true, force: true });
  }
  hazir(depo) { const k = this.kayit(depo); return !!(k && k.surum); }
  dosya(depo, yol) { return guvenli(this._yer(depo), yol); }

  async _al(url, secenek) {
    const y = await sureliGetir(this.getir, url, secenek, this.sessizlik);
    if (y.status === 429 || (y.status === 403 && url.startsWith('https://api.github.com/'))) {   // aynı ağdan saatte 60 dosya listesi sınırı
      throw new Error('İndirme sunucusu bu ağdan çok istek aldı. Bir saat içinde yeniden dene, inen dosyalar korunur.');
    }
    if (!y.ok) throw new Error(`İndirilemedi (${y.status}): ${url}`);
    return y;
  }
  /* Son sürümün kimliği — GitHub API'sinin saatlik sınırına takılmayan yoldan. liste: depodaki iş akışının her değişiklikte
     yazdığı hazır dosya listesi (refs/kidef/liste/<sürüm>); henüz yazılmadıysa boş, liste API'den alınır. */
  async sonSurum(depo) {
    const t = await (await this._al(`https://github.com/${SAHIP}/${depo}.git/info/refs?service=git-upload-pack`)).text();
    const m = t.match(/([0-9a-f]{40}) refs\/heads\/main/);
    if (!m) throw new Error('Sürüm bilgisi okunamadı: ' + depo);
    const l = t.match(new RegExp(`([0-9a-f]{40}) refs/kidef/liste/${m[1]}`));
    return { surum: m[1], liste: l ? l[1] : '' };
  }
  async _hazirListe(depo, surum, liste) {
    if (!liste) return null;
    try {
      const g = await (await this._al(`https://raw.githubusercontent.com/${SAHIP}/${depo}/${liste}/agac.json`)).json();
      return g.commit === surum && Array.isArray(g.tree) && g.tree.length ? g : null;
    } catch (e) { return null; }                         // okunamazsa API'den
  }
  async _agac(depo, { surum, liste }) {
    const g = await this._hazirListe(depo, surum, liste)
      || await (await this._al(`https://api.github.com/repos/${SAHIP}/${depo}/git/trees/${surum}?recursive=1`)).json();
    if (g.truncated) throw new Error('Dosya listesi eksik geldi: ' + depo);
    return g.tree.filter((x) => x.type === 'blob').map((x) => ({ yol: x.path, ozet: x.sha, boyut: x.size }));
  }

  /* Aynı depo için ikinci çağrı süren işi bekler. ilerle(oran, {inen, toplam, asama}); sinyal: iptal; secim: { ad, sec(yol) } deponun
     yalnız bir bölümü isteniyorsa; secim.ertele(yol): şimdi indirme, eskisi kalsın, kayıttaki «bekleyen» listesine yaz.
     → değişen dosya sayısı */
  esitle(depo, ilerle, sinyal, secim) {
    if (!this.suren.has(depo)) {
      this.suren.set(depo, this._esitle(depo, ilerle || (() => { }), sinyal || new AbortController().signal, secim).finally(() => this.suren.delete(depo)));
    }
    return this.suren.get(depo);
  }
  async _esitle(depo, ilerle, sinyal, secim) {
    try { return await this._esitleIs(depo, ilerle, sinyal, secim); }
    catch (e) {                                          // iptal: yarım inen silinir. Ağ kesilirse durur, sonraki deneme kaldığı yerden sürer
      if (sinyal.aborted) for (const ek of ['.yeni', '.zip']) await fsp.rm(this._yer(depo) + ek, { recursive: true, force: true });
      throw e;
    }
  }
  async _esitleIs(depo, ilerle, sinyal, secim) {
    await fsp.mkdir(this.kok, { recursive: true });
    const eski = this.kayit(depo) || { dosyalar: {} };
    const son = await this.sonSurum(depo), { surum } = son;
    const secimAd = secim ? secim.ad : undefined;
    const ertele = (secim && secim.ertele) || (() => false);
    if (surum === eski.surum && eski.secim === secimAd && Object.keys(eski.bekleyen || {}).every(ertele)) return 0;
    const hepsi = await this._agac(depo, son), agac = secim && secim.sec ? hepsi.filter((d) => secim.sec(d.yol)) : hepsi, yeni = this._yer(depo) + '.yeni';
    /* Kayıtta olmayan ama diskte aynısı duran dosya yeniden inmez: yerleştirme yarıda kesilmiş ya da kayıt kaybolmuş olabilir */
    const degisen = [];
    await sirala(agac.filter((d) => eski.dosyalar[d.yol] !== d.ozet), 8, async (d) => { sinyal.throwIfAborted(); if (!(await ayni(guvenli(this._yer(depo), d.yol), d))) degisen.push(d); });
    const gerek = degisen.filter((d) => !ertele(d.yol));
    const bekleyen = Object.fromEntries(degisen.filter((d) => ertele(d.yol)).map((d) => [d.yol, d.boyut]));
    const tam = (d) => ayni(guvenli(yeni, d.yol), d);

    const boyut = (L) => L.reduce((a, d) => a + d.boyut, 0), toplam = boyut(gerek);
    let eksik = [];
    await sirala(gerek, 8, async (d) => { sinyal.throwIfAborted(); if (!(await tam(d))) eksik.push(d); });
    const zip = this._yer(depo) + '.zip', yarim = fs.existsSync(zip);   // zip yarım kaldıysa baştan inmesin, dosyalar tek tek insin (kaldığı yerden sürer)
    if (!yarim && eksik.length > 400 && boyut(eksik) > boyut(hepsi) / 2) {   // ilk kurulum: tek dosyada indir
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
    let biten = toplam - boyut(eksik);
    await sirala(eksik, 6, async (d) => {
      sinyal.throwIfAborted();
      await this._dosyaIndir(depo, surum, d, guvenli(yeni, d.yol), sinyal);
      biten += d.boyut; ilerle(toplam ? biten / toplam : 1, { inen: biten, toplam });
    });

    sinyal.throwIfAborted();
    /* tamam: yerine koy (buradan sonra iptal yok, kitap yarım kalmasın) */
    const yer = this._yer(depo), dosyalar = {};
    for (const d of agac) if (!(d.yol in bekleyen)) dosyalar[d.yol] = d.ozet; else if (d.yol in eski.dosyalar) dosyalar[d.yol] = eski.dosyalar[d.yol];
    /* sayfa en son: yerleşirken açılan kitap yeni sayfayı eski betikle görmesin */
    const sayfa = (d) => /\.html?$/i.test(d.yol);
    for (const d of [...gerek.filter((x) => !sayfa(x)), ...gerek.filter(sayfa)]) {
      try { await tasi(guvenli(yeni, d.yol), guvenli(yer, d.yol)); }
      catch (e) { if (e.code !== 'ENOENT' || !(await ayni(guvenli(yer, d.yol), d))) throw e; }      // Mac'te adı yalnız harfin yazılışıyla ayrılan iki dosya tek dosyadır: ilki taşınınca ikincisi de yerindedir
    }
    for (const yol of Object.keys(eski.dosyalar)) if (!(yol in dosyalar)) await fsp.rm(guvenli(yer, yol), { force: true });
    for (const y of [yeni, zip]) await fsp.rm(y, { recursive: true, force: true });
    await this._kaydet(depo, { surum, secim: secimAd, zaman: Date.now(), dosyalar, bekleyen });
    ilerle(1);
    return gerek.length;
  }
  async _dosyaIndir(depo, surum, d, hedef, sinyal) {
    const yol = d.yol.split('/').map(encodeURIComponent).join('/');
    await fsp.mkdir(path.dirname(hedef), { recursive: true });
    sinyal.throwIfAborted();                             // klasör açılırken iptal edilmiş olabilir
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

  /* --- sınıf paketi: bölümler = [{ depo, ad?, sec?(yol) }] --- */
  async paketYaz(bolumler, hedef, ilerle) {
    const z = new yazl.ZipFile();
    let toplam = 0, yazilan = 0;
    const ekle = async (yer, ad) => { toplam += (await fsp.stat(yer)).size; z.addFile(yer, ad, { compress: false }); };
    for (const { depo, ad, sec } of bolumler) {
      const k = this.kayit(depo);
      if (!k) throw new Error('İçerik henüz indirilmemiş.');
      const dosyalar = sec ? Object.fromEntries(Object.entries(k.dosyalar).filter(([yol]) => sec(yol))) : k.dosyalar;
      z.addBuffer(Buffer.from(JSON.stringify({ ...k, secim: ad, dosyalar })), depo + '/kayit.json');
      for (const yol of Object.keys(dosyalar)) await ekle(this.dosya(depo, yol), depo + '/dosya/' + yol);
    }
    for (const ad of await fsp.readdir(path.join(this.kok, 'yan')).catch(() => [])) await ekle(path.join(this.kok, 'yan', ad), 'yan/' + ad);
    z.end();
    const say = new Transform({ transform(p, _, c) { yazilan += p.length; if (ilerle) ilerle(Math.min(1, yazilan / toplam)); c(null, p); } });
    await pipeline(z.outputStream, say, fs.createWriteStream(hedef + '.tmp'));
    await tasi(hedef + '.tmp', hedef);
  }
  async paketKur(depolar, zip, ilerle) {
    const gecici = path.join(this.kok, 'paket.yeni'), toplam = (await fsp.stat(zip)).size;
    await fsp.rm(gecici, { recursive: true, force: true });
    await zipAc(zip, (ad) => guvenli(gecici, ad), (n) => ilerle && ilerle(Math.min(1, n / toplam)));
    const K = new Map();
    for (const depo of depolar) {
      if (depo !== SITE_DEPO && !fs.existsSync(path.join(gecici, depo, 'kayit.json'))) continue;   // pakette yoksa gerekirse internetten iner
      const k = JSON.parse(await fsp.readFile(path.join(gecici, depo, 'kayit.json'), 'utf8'));
      await sirala(Object.entries(k.dosyalar), 8, async ([yol, ozet]) => {
        const o = await gitOzeti(guvenli(path.join(gecici, depo, 'dosya'), yol)).catch(() => '');
        if (o !== ozet) throw new Error('Paket eksik ya da bozuk. Ana bilgisayardan yeniden hazırla.');
      });
      K.set(depo, k);
    }
    for (const [depo, k] of K) {
      await this.sil(depo);
      await fsp.mkdir(path.join(gecici, depo, 'dosya'), { recursive: true });
      await tasi(path.join(gecici, depo, 'dosya'), this._yer(depo));
      await this._kaydet(depo, k);
    }
    await fsp.mkdir(path.join(this.kok, 'yan'), { recursive: true });
    for (const ad of await fsp.readdir(path.join(gecici, 'yan')).catch(() => [])) await fsp.copyFile(path.join(gecici, 'yan', ad), path.join(this.kok, 'yan', ad));
    await fsp.rm(gecici, { recursive: true, force: true });
  }
}

module.exports = { Kitaplik, gitOzeti, guvenli, sureliGetir };
