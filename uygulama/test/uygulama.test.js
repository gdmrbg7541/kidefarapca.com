'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const yazl = require('yazl');
const { Uygulama } = require('../src/uygulama');
const { Kitaplik } = require('../src/kitaplik');
const { kitapSun } = require('../src/kitapsun');
const { seviyeNo } = require('../src/siniflar');
const A = require('../src/ayar');
const { DenemeHesap } = require('../src/deneme');
const { Indirmeler } = require('../src/indirmeler');
const { siteAynasi } = require('../src/siteayna');

const GUN = 864e5;
const klasor = () => fs.mkdtempSync(path.join(os.tmpdir(), 'kidef-'));
const ozet = (b) => crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');

/* Firebase + GitHub benzetimi */
class Sunucu {
  constructor() {
    this.saat = Date.parse('2027-01-10T08:00:00Z'); this.ag = true; this.istekler = []; this.cihazlar = {}; this.hak = {};
    this.kisiler = { ali: this._kisi(), veli: this._kisi() };
    this.dosyalar = { 'index.html': 'bir', 'kitap/a b.html': '<link href="https://fonts.googleapis.com/css2?family=Amiri">', 'kitap/ses.mp3': '0123456789' };
    this.hak.ali = this.hak.veli = this.saat + 120 * GUN;
    this.getir = this.getir.bind(this);
  }
  _kisi() {
    return { role: 'teacher', ogretmenOnay: 'onayli', name: 'Öğretmen', userData: JSON.stringify({
      kurumlar: { K1: { name: 'Ortaokul' }, K2: { name: 'Lise' } }, levelOrder: ['L1', 'L2'],
      levels: { L1: { name: '5. Sınıflar', kurumId: 'K1', classes: { a: { name: '5-A' }, b: { name: '5-B' } } }, L2: { name: 'Dokuzuncu', kurumId: 'K2', classes: { a: { name: '9-A' } } } } }) };
  }
  get surum() { return ozet(Buffer.from(JSON.stringify(this.dosyalar))); }
  _belge(id, o) {
    const f = {};
    for (const [k, v] of Object.entries(o)) f[k] = typeof v === 'number' ? { timestampValue: new Date(v).toISOString() } : { stringValue: v };
    return { name: 'projects/p/databases/(default)/documents/x/' + id, fields: f };
  }
  async getir(url, s = {}) {
    if (!this.ag) throw new TypeError('fetch failed');
    this.istekler.push(url);
    const J = (g, k = 200) => new Response(JSON.stringify(g), { status: k });
    const yok = () => J({ error: { message: 'NOT_FOUND' } }, 404);
    const kim = ((s.headers || {}).authorization || '').replace('Bearer j-', '');
    if (url.includes('securetoken')) { const u = new URLSearchParams(s.body).get('refresh_token').slice(2); return J({ id_token: 'j-' + u, refresh_token: 'y-' + u, user_id: u, expires_in: '3600' }); }
    let m;
    if ((m = url.match(/kullanicilar\/(\w+)$/))) return kim === m[1] ? J(this._belge(m[1], this.kisiler[m[1]])) : J({ error: { status: 'PERMISSION_DENIED' } }, 403);
    if (this.kapali && /documents\/uygulama(Hak|Cihaz|Ayar)\//.test(url)) return J({ error: { status: 'PERMISSION_DENIED' } }, 403);
    if ((m = url.match(/uygulamaAyar[/~](\w+)$/))) return this.ayar ? J(this._belge(m[1], this.ayar)) : yok();
    if ((m = url.match(/uygulamaHak\/(\w+)$/))) return this.hak[m[1]] ? J(this._belge(m[1], { bit: this.hak[m[1]] })) : yok();
    if ((m = url.match(/(?:uygulamaCihaz\/|global\/)(uygulamaCihaz~\w+|\w+)$/))) return this.cihazlar[m[1]] ? J(this._belge(m[1], this.cihazlar[m[1]])) : yok();
    if (url.endsWith(':runQuery') && s.body.includes('ogrenciBaglari')) return J([{ readTime: 'x' }, ...(this.baglar || []).filter((b) => b.uid === kim).map((b, i) => ({ document: this._belge('b' + i, b) }))]);
    if (url.endsWith(':runQuery')) return J([{ readTime: 'x' }, ...Object.entries(this.cihazlar).filter(([, c]) => c.uid === kim).map(([id, c]) => ({ document: this._belge(id, c) }))]);
    if (url.endsWith(':commit')) {
      const y = JSON.parse(s.body).writes[0], id = y.update.name.split('/').pop(), o = {};
      if (y.currentDocument && y.currentDocument.exists !== !!this.cihazlar[id]) return J({ error: { status: 'FAILED_PRECONDITION' } }, 400);
      for (const [k, v] of Object.entries(y.update.fields)) o[k] = Object.values(v)[0];
      if (y.update.name.includes('/uygulamaAyar/')) { this.ayar = o; return J({}); }
      this.cihazlar[id] = { ...this.cihazlar[id], ...o };
      return J({});
    }
    if (url.includes('/info/refs')) return new Response(`003f${this.surum} refs/heads/main\n` + (this.liste ? `004f${'c'.repeat(40)} refs/kidef/liste/${this.surum}\n` : ''));
    if (url.endsWith(`/${'c'.repeat(40)}/agac.json`)) return J(this.liste);
    if (url.includes('/git/trees/')) this.apiSay = (this.apiSay || 0) + 1;
    if (url.includes('/git/trees/')) return J({ tree: Object.entries(this.dosyalar).map(([p, v]) => ({ type: 'blob', path: p, sha: ozet(Buffer.from(v)), size: Buffer.byteLength(v) })) });
    if ((m = url.match(/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/\w+\/(.+)$/))) return new Response(this.dosyalar[decodeURIComponent(m[1])]);
    if (url.includes('codeload')) {
      const z = new yazl.ZipFile();
      for (const [p, v] of Object.entries(this.dosyalar)) z.addBuffer(Buffer.from(v), 'depo-1/' + p);
      z.end();
      const L = []; for await (const p of z.outputStream) L.push(p);
      return new Response(Buffer.concat(L));
    }
    if (url.includes('fonts.googleapis')) return new Response('@font-face{src:url(https://fonts.gstatic.com/a.woff2)}', { headers: { 'content-type': 'text/css' } });
    if (url.includes('fonts.gstatic')) return new Response('yazi', { headers: { 'content-type': 'font/woff2' } });
    if (url.startsWith(A.SURUM_ADRESI)) return new Response('kurulum', { headers: { 'content-length': '7', etag: 'e1' } });
    throw new Error('beklenmeyen istek ' + url);
  }
  bilgisayar(ad, kayit) {
    const k = klasor(); let sakli = kayit ? JSON.stringify(kayit) : null;
    return new Uygulama({ getir: this.getir, kitaplik: new Kitaplik(path.join(k, 'kitaplar'), this.getir), makine: ad, bilgisayarAdi: ad, isletim: 'pardus',
      saat: () => this.saat, kurulumKlasoru: path.join(k, 'kurulum'), depo: { oku: () => sakli && JSON.parse(sakli), yaz: (x) => { sakli = JSON.stringify(x); } } });
  }
  async ana(kisi = 'ali', ad = 'ev') { const u = this.bilgisayar(ad); await u.gir('y-' + kisi); await u.anaYap(); return u; }
}
const PAKET = { lId: 'L1', cId: 'a', isletimler: ['windows', 'pardus'] };

test('seviye adı sitedeki gibi tanınır', () => {
  for (const [ad, no] of [['5. Sınıflar', 5], ['5-A', 5], ['Yedinci sınıflar', 7], ['VII. Sınıf', 7], ['2026-2027 6. sınıf', 6], ['On birinci', 11], ['Hazırlık', 0]]) assert.equal(seviyeNo(ad), no, ad);
});

test('öğrenci ve onaysız öğretmen yalnız siteyi kullanır; onaylanınca öğretmen açılır', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev');
  s.kisiler.ali.role = 'student';
  await u.gir('y-ali');
  assert.equal(u.durum(), 'site'); assert.equal(u.siteGirisli(), true);
  await assert.rejects(u.anaYap(), /hakkın açık değil/); await assert.rejects(u.kitapIndir(5), /ana bilgisayar/);
  s.saat += 31 * GUN; u.saatIsle(); assert.equal(u.durum(), 'girisYok');
  s.kisiler.ali = { ...s._kisi(), ogretmenOnay: 'bekliyor' };
  await u.gir('y-ali'); assert.equal(u.durum(), 'site');
  s.kisiler.ali.ogretmenOnay = 'onayli'; s.hak.ali = s.saat + GUN; await u.tazele(); assert.equal(u.durum(), 'rolYok');
});

test('öğrenci: seçtiği kitap ve sınıfının her şeyi iner, değiştirince eskisi yenisi inince kalkar', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev'), var_ = (yol) => !!siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + yol));
  const D = { devlet: 'kitap/7-sinif-devlet-2026-2027/a.js', mektep: 'kitap/7-sinif-2026-2027/a.js', eski: 'kitap/7-sinif-mektep-2024-2025/a.js', gizli: 'kitap/7-sinif-2027-2028/a.js',
    etkinlik: 'kitapetkinlikleri/7/unite_1/a.html', bes: 'kitap/5-sinif-2026-2027/a.js', belge: 'dosyalar/7-sinif/a.pdf' };
  s.dosyalar = { 'index.html': 'ana', '7-sinif-devlet-2026-2027/ses/1.mp3': 'x', '7-sinif-2026-2027/ses/1.mp3': 'x', ...Object.fromEntries(Object.values(D).map((y) => [y, y])) };
  const hal = () => Object.entries(D).filter(([, y]) => var_(y)).map(([a]) => a), ses = (k) => var_(`kidefarapca-materyal-7/${k}/ses/1.mp3`);
  s.kisiler.ali.role = s.kisiler.veli.role = 'student';
  await u.gir('y-ali'); assert.equal(u.kitabim().acik, false); assert.equal(u.kitabim().ogrenci, true);
  await assert.rejects(u.kitabimSec('7-sinif-2026-2027', false, 1e11), /öğretmenin/);
  s.baglar = [{ uid: 'ali', durum: 'bekliyor', seviyeAd: '7. Sınıflar' }, { uid: 'ali', durum: 'onayli', ky: '1', seviyeAd: '5' }];
  await u.tazele(); assert.equal(u.kitabim().acik, false, 'bekleyen istek ve cihazdaki deneme bağı sayılmaz');
  s.baglar[0].durum = 'onayli'; await u.tazele();
  assert.deepEqual(u.kitabim().siniflar, [7]); assert.equal(u.kitabim().hal, '');
  await assert.rejects(u.kitabimSec('5-sinif-2026-2027', false, 1e11), /senin sınıfının/); await assert.rejects(u.kitabimSec('yok', false, 1e11), /senin sınıfının/);
  await assert.rejects(u.kitabimSec('7-sinif-devlet-2026-2027', false, 1e6), /yer yetmiyor/); assert.equal(u.kitabim().kitap, '');
  await u.kitabimSec('7-sinif-devlet-2026-2027', false, 1e11);
  assert.deepEqual(hal(), ['devlet', 'etkinlik', 'belge']); assert.equal(ses('7-sinif-devlet-2026-2027'), true); assert.equal(ses('7-sinif-2026-2027'), false);
  assert.equal(u.kitabim().hal, 'hazir'); assert.equal(u.kitabim().kitap, '7-sinif-devlet-2026-2027');
  await u.kitabimSec('7-sinif-mektep-2024-2025', false, 1e11);
  assert.deepEqual(hal(), ['mektep', 'eski', 'etkinlik', 'belge'], 'eski baskı seslerini öbür kitaptan alır'); assert.equal(ses('7-sinif-2026-2027'), true);
  /* çıkışta durur; aynı bilgisayarda kardeşin kitabı da eklenir */
  u.cikis(); s.baglar.push({ uid: 'veli', durum: 'onayli', seviyeAd: '5. Sınıf' });
  await u.gir('y-veli'); assert.equal(u.kitabim().kitap, ''); await u.kitabimSec('5-sinif-2026-2027', false, 1e11);
  assert.deepEqual(hal(), ['mektep', 'eski', 'etkinlik', 'bes', 'belge']);
  /* aynı bilgisayara öğretmen kurulursa atlanan baskılar da iner */
  u.cikis(); s.kisiler.ali = s._kisi(); await u.gir('y-ali'); await u.anaYap();
  assert.equal(u.sinifEksik(7).includes('k7'), true); await u.siteEsitle(true); assert.deepEqual(hal(), Object.keys(D)); assert.deepEqual(u.sinifEksik(7), []);
});

test('öğrenci kotalı bağlantıda: izin vermezse kablosuzu bekler, verirse iner; durdurunca önceki kitap kalır', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev'), A5 = '5-sinif-2026-2027', B5 = '5-sinif-2024-2025', var_ = (k) => !!siteAynasi(u.kitaplik, new Request(`https://kidefarapca.com/kitap/${k}/a.js`));
  s.dosyalar = { 'index.html': 'ana', [`kitap/${A5}/a.js`]: 'x', [`kitap/${B5}/a.js`]: 'y' };
  s.kisiler.ali.role = 'student'; s.baglar = [{ uid: 'ali', durum: 'onayli', sinifAd: '5-A' }];
  await u.gir('y-ali'); await u.yokla(true);
  await u.kitabimSec(A5, false, 1e11); assert.equal(u.kitabim().hal, 'bekliyor'); assert.equal(var_(A5), false);
  await u.yokla(true); assert.equal(var_(A5), false);
  await u.yokla(false); assert.equal(var_(A5), true); assert.equal(u.kitabim().hal, 'hazir');
  await u.yokla(true); const soz = u.kitabimSec(B5, true, 1e11); await new Promise((r) => setTimeout(r)); assert.equal(u.kitabim().hal, 'iner');
  u.kitabimDurdur(); await assert.rejects(soz, /iptal/); assert.equal(u.kitabim().kitap, A5); assert.equal(u.kitabim().hal, 'hazir'); assert.equal(var_(A5), true);
  await u.kitabimSec(B5, true, 1e11); assert.equal(var_(B5), true); assert.equal(var_(A5), false);
});

test('site kopyası: çekirdek kendiliğinden, «her şey» istenirse; iptal ve kapatma', async () => {
  const s = new Sunucu(), u = await s.ana(), al = (yol, o) => siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + yol, o));
  s.dosyalar = { 'index.html': 'ana', 'sistem/a.js': 'x', 'kitap/ses.mp3': '0123456789', 'functions/gizli.js': 'x', 'firestore.rules': 'x' };
  await u.siteEsitle(true);
  assert.equal(await al('?a=1').text(), 'ana'); assert.equal(al('kitap/ses.mp3'), null); assert.equal(al('functions/gizli.js'), null); assert.equal(al('../kayit.bin'), null);
  assert.equal(al('index.html', { method: 'POST' }), null);
  s.dosyalar['index.html'] = 'ana2'; await u.siteEsitle(true); assert.equal(await al('').text(), 'ana2');
  await assert.rejects(u.siteTamKur(true, 1e9), /yer yetmiyor/); assert.equal(u.ozet().siteTam, false);
  await u.siteTamKur(true, 1e11);
  const ses = al('kitap/ses.mp3', { headers: { range: 'bytes=2-4' } }); assert.equal(ses.status, 206); assert.equal(await ses.text(), '234');
  assert.equal(await al('kidefarapca-materyal-9/sistem/a.js').text(), 'x'); assert.equal(al('functions/gizli.js'), null);
  await u.siteTamKur(false, 0);
  assert.equal(al('kitap/ses.mp3'), null); assert.equal(al('kidefarapca-materyal-9/sistem/a.js'), null); assert.equal(await al('').text(), 'ana2');
});

test('indirme menüsü: her bölüm ayrı iner ve ayrı silinir', async () => {
  const s = new Sunucu(), u = await s.ana(), var_ = (yol) => !!siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + yol));
  const Y = { k5: 'kitap/5-sinif-2026-2027/a.mp3', b5: 'dosyalar/bep/arapca-5-sinif-bep.pdf', e7: 'kitapetkinlikleri/7/unite_1/a.html', m10: 'kitapetkinlikleri/10/karekod/a.html', b10: 'dosyalar/10-sinif/a.pdf', dosya: 'dosyalar/zumre/a.pdf', metin: 'kitap/metinlerle-arapca/a.html' };
  const birlikte = ['alfabe/ses/a.wav', 'oyunlar/a.js'];                 // menüde görünmez, uygulamayla iner
  s.dosyalar = { 'index.html': 'ana', ...Object.fromEntries(birlikte.map((y) => [y, y])), '5-sinif-2026-2027/zemin/1.jpg': 'z', '8-sinif-2026-2027/zemin/1.jpg': 'z', ...Object.fromEntries(Object.values(Y).map((y) => [y, y])) };
  await u.siteEsitle(true); for (const y of Object.values(Y)) assert.equal(var_(y), false, y);
  for (const y of birlikte) assert.equal(var_(y), true, y);
  await Promise.all([u.parcaKur(['k5'], true, 1e11), u.parcaKur(['b10', 'metin'], true, 1e11)]);
  const hal = () => Object.entries(Y).filter(([, y]) => var_(y)).map(([p]) => p);
  assert.deepEqual(hal(), ['k5', 'b10', 'metin']);
  assert.equal(var_('kidefarapca-materyal-8/5-sinif-2026-2027/zemin/1.jpg'), true, '5. sınıfın sayfa resimleri'); assert.equal(var_('kidefarapca-materyal-8/8-sinif-2026-2027/zemin/1.jpg'), false);
  const yuklu = () => { const o = u.ozet().parcalar; return [...o.siniflar.flatMap((x) => x.L), ...o.genel].filter((x) => x.hal === 'yuklu').map((x) => x.p); };
  assert.deepEqual(yuklu(), ['k5', 'b10', 'metin']);
  await u.parcaKur(['k5'], false); assert.deepEqual(hal(), ['b10', 'metin']); assert.equal(var_('kidefarapca-materyal-8/5-sinif-2026-2027/zemin/1.jpg'), false);
  await u.siteTamKur(true, 1e11); assert.equal(hal().length, 7); await u.parcaKur(['e7'], false); assert.equal(hal().includes('e7'), false); assert.equal(hal().length, 6); assert.equal(u.ozet().siteTam, false);
  for (const y of birlikte) assert.equal(var_(y), true, y);
  await assert.rejects(u.parcaKur(['k5'], true, 1e6), /yer yetmiyor/); await assert.rejects(u.parcaKur(['x'], true, 1e11), /bulunamadı/);
});

test('destek yoksa ana bilgisayar kurulamaz', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev');
  delete s.hak.ali;
  await u.gir('y-ali');
  assert.equal(u.durum(), 'hakYok');
  await assert.rejects(u.anaYap(), /hakkın açık değil/);
});

test('tek ana bilgisayar hakkı vardır', async () => {
  const s = new Sunucu(); await s.ana();
  const b = s.bilgisayar('okul'); await b.gir('y-ali');
  await assert.rejects(b.anaYap(), /«ev» için kullanılmış/);
});

test('bir ay sonra çıkış olur, kitap kapanır, yeniden girince sürer; saat geri alınınca uzamaz', async () => {
  const s = new Sunucu(), u = await s.ana(); await u.kitapIndir(5);
  const al = () => kitapSun(u, new Request('kidef://kitap/5/index.html')).status;
  s.ag = false;
  s.saat += 29 * GUN; u.saatIsle(); await u.tazele(); assert.equal(al(), 200);
  s.saat -= 20 * GUN; u.saatIsle(); assert.equal(u.ozet().kalanGun, 1);
  s.saat += 21 * GUN; u.saatIsle();
  assert.equal(u.durum(), 'girisYok'); assert.equal(al(), 403); assert.equal(u.kayit.yenileme, undefined);
  s.ag = true;
  await assert.rejects(u.gir('y-veli'), /başka bir öğretmenin/);
  assert.equal(u.durum(), 'girisYok');
  await u.gir('y-ali'); assert.equal(al(), 200);
});

test('güncellemede yalnız değişen dosya iner, silinen kalkar', async () => {
  const s = new Sunucu(), u = await s.ana(); await u.kitapIndir(5);
  s.dosyalar['index.html'] = 'iki'; delete s.dosyalar['kitap/ses.mp3']; s.istekler = [];
  assert.deepEqual(await u.guncelle(), [5]);
  assert.equal(s.istekler.filter((x) => x.includes('raw.')).length, 1);
  assert.equal(fs.readFileSync(u.kitaplik.dosya('meb5.sinif', 'index.html'), 'utf8'), 'iki');
  assert.equal(fs.existsSync(u.kitaplik.dosya('meb5.sinif', 'kitap/ses.mp3')), false);
  assert.deepEqual(await u.guncelle(), []);
});

test('ilk büyük indirme tek zip ile yapılır', async () => {
  const s = new Sunucu(), u = await s.ana();
  for (let i = 0; i < 450; i++) s.dosyalar['kitap/' + i + '.txt'] = 'x' + i;
  await u.kitapIndir(5);
  assert.equal(s.istekler.filter((x) => x.includes('raw.')).length, 0);
  assert.equal(fs.readFileSync(u.kitaplik.dosya('meb5.sinif', 'kitap/449.txt'), 'utf8'), 'x449');
});

test('sınıf paketi: iki kurum, tek bilgisayar, yalnız o öğretmen ve o sınıf', async () => {
  const s = new Sunucu(), u = await s.ana(), flas = klasor();
  assert.deepEqual((await u.siniflar()).map((k) => [k.ad, k.siniflar.map((x) => x.no)]), [['Ortaokul', [5, 5]], ['Lise', [9]]]);
  Object.assign(s.dosyalar, { 'kitap/5-sinif-2026-2027/a.mp3': 'k5', 'kitap/9-sinif-2026-2027/a.mp3': 'k9', 'dosyalar/zumre/a.pdf': 'genel' });
  await assert.rejects(u.sinifPaketi(PAKET, flas, null, 1e8), /yer yetmiyor/);
  await u.parcaKur(['k5', 'b5', 'k9', 'dosya'], true, 1e11); assert.equal((await u.siniflar())[0].siniflar[0].eksik, 0);
  const once = s.istekler.length;
  await u.sinifPaketi(PAKET, flas, null, 0);
  assert.deepEqual(s.istekler.slice(once).filter((x) => /raw\.github|codeload|trees/.test(x)), [], 'inmiş içerik yeniden inmez');
  const [p] = await Uygulama.paketAra([flas]);
  assert.equal(p.ad, '5-A'); assert.equal(fs.readdirSync(p.yer).length, 6);

  const v = s.bilgisayar('v'); await v.gir('y-veli');
  await assert.rejects(v.paketKur(p.yer), /başka bir öğretmen/);

  const t = s.bilgisayar('tahta'); await t.gir('y-ali'); await t.paketKur(p.yer);
  assert.equal(t.durum(), 'acik'); assert.deepEqual(t.kitaplar(), [5]);
  assert.equal(kitapSun(t, new Request('kidef://kitap/9/index.html')).status, 404);
  const var_ = (yol) => !!siteAynasi(t.kitaplik, new Request('https://kidefarapca.com/' + yol));
  assert.deepEqual(['index.html', 'kitap/5-sinif-2026-2027/a.mp3', 'kitap/9-sinif-2026-2027/a.mp3', 'dosyalar/zumre/a.pdf'].map(var_), [true, true, false, false], 'yalnız o sınıfın içeriği');
  await assert.rejects(t.kitapIndir(9), /yalnız ana bilgisayardan/);
  await assert.rejects(t.sinifPaketi(PAKET, flas), /yalnız ana bilgisayardan/);
  s.dosyalar['index.html'] = 'iki'; await t.siteEsitle(true); assert.equal(await siteAynasi(t.kitaplik, new Request('https://kidefarapca.com/')).text(), 'iki');

  const t2 = s.bilgisayar('tahta2'); await t2.gir('y-ali');
  await assert.rejects(t2.paketKur(p.yer), /«tahta» bilgisayarına kurulmuş/);
  await u.sinifPaketi(PAKET, flas); assert.equal(s.cihazlar.ali__L1__a.cihazAd, 'tahta', 'flaşı yeniden yazmak bağı bozmaz');
});

test('sınıf başka bilgisayara taşınınca ya da bağlantı kaldırılınca eski bilgisayar kapanır', async () => {
  const s = new Sunucu(), u = await s.ana(), flas = klasor(); await u.sinifPaketi(PAKET, flas, null, 1e11);
  const [p] = await Uygulama.paketAra([flas]);
  const t = s.bilgisayar('tahta'); await t.gir('y-ali'); assert.equal((await t.paketDurum(p.yer)).baska, ''); await t.paketKur(p.yer);
  const t2 = s.bilgisayar('tahta2'); await t2.gir('y-ali');
  assert.equal((await t2.paketDurum(p.yer)).baska, 'tahta'); await t2.paketKur(p.yer, null, true); assert.equal(t2.durum(), 'acik');
  s.ag = false; await t.kilitYokla().catch(() => {}); assert.equal(t.durum(), 'acik', 'internetsiz ders kesilmez');
  s.ag = true; await t.kilitYokla(); assert.equal(t.girisli(), false); assert.match(t.mesaj, /«tahta2»/); assert.equal(t.siteGirisli(), false);
  assert.equal(kitapSun(t, new Request('kidef://kitap/5/index.html')).status, 403, 'inmiş kitap da açılmaz');
  await assert.rejects(t2.cihazKaldir(PAKET), /yalnız ana bilgisayardan/);
  await u.cihazKaldir(PAKET); await t2.kilitYokla(); assert.equal(t2.girisli(), false);
  await t2.gir('y-ali'); assert.equal(t2.durum(), 'rolYok'); await t2.paketKur(p.yer); assert.equal(t2.durum(), 'acik', 'onaylanınca yeniden kurulur');
});

test('yönetici cihaz kaydını kaldırınca o bilgisayar kapanır, hak boşalır', async () => {
  const s = new Sunucu(), u = await s.ana(); delete s.cihazlar.ali__ana;
  await u.tazele(); assert.equal(u.durum(), 'rolYok');
  const b = s.bilgisayar('yeni'); await b.gir('y-ali'); await b.anaYap(); assert.equal(b.durum(), 'acik');
});

test('ses için parça isteği ve klasör dışına çıkma', async () => {
  const s = new Sunucu(), u = await s.ana(); await u.kitapIndir(5);
  const y = kitapSun(u, new Request('kidef://kitap/5/kitap/ses.mp3', { headers: { range: 'bytes=2-4' } }));
  assert.equal(y.status, 206); assert.equal(y.headers.get('content-range'), 'bytes 2-4/10'); assert.equal(await y.text(), '234');
  assert.equal(kitapSun(u, new Request('kidef://kitap/5/kitap/a%20b.html')).status, 200);
  assert.equal(kitapSun(u, new Request('kidef://kitap/5/..%2f..%2f..%2fetc%2fpasswd')).status, 404);
});

test('sınıf kilidi: şifre, boşta kilitlenme, siteden kilitle / aç, yanlış deneme sınırı', async () => {
  const s = new Sunucu(), u = await s.ana(), flas = klasor(); await u.sifreKur('1234'); const yer = await u.sinifPaketi(PAKET, flas, null, 1e11); s.ayar = null; await u.tazele();
  const t = s.bilgisayar('tahta'); await t.gir('y-ali'); await t.paketKur(yer);
  assert.equal(u.siteGirisli(), true); assert.equal(t.siteGirisli(), true, 'şifre isteğe bağlı');
  await assert.rejects(u.sifreKur('12a4'), /rakam/);
  await u.sifreKur('4821'); assert.ok(!JSON.stringify(s.ayar).includes('4821'));
  await t.tazele(); assert.equal(t.ozet().kilitli, true);
  s.ag = false;
  assert.throws(() => t.kilit.dene('0000'), /yanlış/);
  t.kilit.dene('4821'); assert.equal(t.siteGirisli(), true); assert.equal(t.siteYolu(), 'index.html?sinif=L1&sube=a');
  s.saat += 9 * 60e3; assert.equal(t.kilit.bostaMi(), false); s.saat += 2 * 60e3; assert.equal(t.kilit.bostaMi(), true); t.kilit.kilitle();
  s.ag = true; await t.kilitYokla();
  const c = s.cihazlar.ali__L1__a;
  Object.assign(c, { kilit: 'acik', kilitT: s.saat }); await t.kilitYokla(); assert.equal(t.siteGirisli(), true);
  t.kilit.kilitle(); await t.kilitYokla(); assert.equal(t.siteGirisli(), false, 'aynı istek ikinci kez açmaz');
  s.saat += 3600e3; Object.assign(c, { kilit: 'acik', kilitT: s.saat }); await t.kilitYokla(); assert.equal(t.siteGirisli(), false, 'eski istek açmaz');
  t.kilit.dene('4821'); Object.assign(c, { kilit: 'kilitli', kilitT: s.saat + 1 }); await t.kilitYokla(); assert.equal(t.siteGirisli(), false);
  for (let i = 0; i < 5; i++) assert.throws(() => t.kilit.dene('1111'), /yanlış/);
  assert.throws(() => t.kilit.dene('4821'), /Çok fazla/);
  s.saat += 6 * 60e3; t.kilit.dene('4821');
  assert.equal(kitapSun(t, new Request('kidef://kitap/5/index.html')).status, 200, 'kitap kilitten etkilenmez');
});

test('site sayfası internetsiz de açılır, damga kopyayı değiştirmez', async () => {
  const { SiteOnbellek } = require('../src/siteonbellek');
  let ag = true;
  const o = new SiteOnbellek(klasor(), async (i) => { if (!ag) throw new TypeError('ağ'); return new Response('içerik ' + new URL(i.url).pathname, { headers: { 'content-type': 'text/html' } }); });
  await (await o.ver(new Request('https://kidefarapca.com/'))).text();
  await new Promise((r) => setTimeout(r, 500));                    // kopya arkada diske yazılır; yavaş Mac sunucusunda 50 ms yetmiyordu
  ag = false;
  const y = await o.ver(new Request('https://kidefarapca.com/index.html?sinif=a&v=2'));
  assert.equal(await y.text(), 'içerik /'); assert.equal(y.headers.get('content-type'), 'text/html');
  assert.equal((await o.ver(new Request('https://kidefarapca.com/yok.js'))).type, 'error');
});

test('ağ yavaşken kitabın betiği düşmez, eski kopya yeni sayfaya karışmaz; sayfa betiklerinden sonra yerleşir', async () => {
  const { SiteOnbellek } = require('../src/siteonbellek'), dur = (ms) => new Promise((r) => setTimeout(r, ms));
  let govde = 'yeni', sure = 60, hata = 0;
  const o = new SiteOnbellek(klasor(), async () => { await dur(sure); if (hata-- > 0) throw new TypeError('ağ'); return new Response(govde); }, 20);
  const md = (x) => crypto.createHash('md5').update(x).digest('hex').slice(0, 8), al = async (v) => { const y = await o.ver(new Request('https://kidefarapca.com/kitap/8/kitapzoom.js?v=' + v)); return y.type === 'error' ? 'HATA' : y.text(); };
  assert.equal(await al(md('yeni')), 'yeni', 'kopya yokken süre dolsa da beklenir'); await dur(30);
  govde = 'daha yeni'; assert.equal(await al(md('daha yeni')), 'daha yeni', 'eski kopya verilmez'); await dur(30);
  sure = 400; assert.equal(await al(md('daha yeni')), 'daha yeni', 'damgası tutan kopya beklemeden'); sure = 1;
  govde = 'son'; hata = 1; assert.equal(await al(md('son')), 'son', 'kopan bağlantı bir kez daha denenir'); await dur(30);
  hata = 9; assert.equal(await al('00000000'), 'son', 'internet yoksa eldeki kopya');
  const s = new Sunucu(), u = await s.ana(), sira = []; s.dosyalar = { 'a.html': '1', 'b.js': '2', 'c.css': '3' };
  const eski = fs.promises.rename; fs.promises.rename = async (a, b) => { if (/\.(html|js|css)$/.test(b)) sira.push(path.basename(b)); return eski(a, b); };
  try { await u.siteEsitle(true); } finally { fs.promises.rename = eski; }
  assert.equal(sira.length, 3); assert.equal(sira[2], 'a.html', 'sayfa en son');   // öbürleri koşut indiği için sıraları değişir
});

test('sınıf açılışı internet beklemez: kitaplıklar kopyadan, damgası tutan betik sayfa belleğinden', async () => {
  const { SiteOnbellek } = require('../src/siteonbellek');
  let n = 0;
  const kok = klasor(), o = new SiteOnbellek(kok, async () => { n++; return new Response('k' + n); }), al = async (u) => (await o.ver(new Request(u))).text();
  const F = 'https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js', bekle = () => new Promise((r) => setTimeout(r, 500));
  assert.equal(await al(F), 'k1'); await bekle(); assert.equal(await al(F), 'k1'); assert.equal(n, 1);
  for (const a of fs.readdirSync(kok)) fs.utimesSync(path.join(kok, a), 1, 1);
  assert.equal(await al(F), 'k1'); await bekle(); assert.equal(await al(F), 'k2', 'haftada bir arkada yenilenir'); assert.equal(n, 2);
  await al('https://kidefarapca.com/a.js'); await bekle(); await al('https://kidefarapca.com/a.js'); assert.equal(n, 4, 'sitenin kendi dosyası hep yenisiyle');
  const { siteAynasi } = require('../src/siteayna'), yer = path.join(klasor(), 'a.js'); fs.writeFileSync(yer, 'yeni');
  const K = { kayit: () => ({ dosyalar: { 'a.js': 'x' } }), dosya: () => yer };
  const damga = crypto.createHash('md5').update('yeni').digest('hex').slice(0, 8), c = (v) => siteAynasi(K, new Request('https://kidefarapca.com/a.js?v=' + v)).headers.get('cache-control');
  assert.match(c(damga), /immutable/); assert.equal(c('00000000'), 'no-cache', 'tutmayan damga saklanmaz');
});

test('internetsiz değişiklik buluttakiyle birleşir (sitedeki llBirlestir)', () => {
  const kaynak = fs.readFileSync(path.join(__dirname, '../../hesap/listelerim.js'), 'utf8');
  const bas = kaynak.indexOf('function llBirlestir'), son = kaynak.indexOf('function llEsitlendi');
  const bir = new Function(kaynak.slice(bas, son) + 'return llBirlestir')();
  const o = (ad, h) => ({ name: ad, loginCode: 'K-' + ad, history: h });
  const L = (st, ek) => ({ levels: { L1: { name: '5', classes: { a: { name: '5-A', students: st }, ...ek } } } });
  const asil = L([o('A', [1]), o('B', [])], { b: { name: '5-B' } });
  const yerel = L([o('A', [1, 2]), o('B', []), o('C', [])]);                        // tahtada: A'ya not, C eklendi, 5-B silindi
  const bulut = L([o('A', [1, 9]), o('D', [])], { b: { name: '5-B' }, c: { name: '5-C' } });   // telefonda: A'ya not, B silindi, D ve 5-C eklendi
  assert.deepEqual(bir(asil, yerel, bulut), L([o('A', [1, 2, 9]), o('C', []), o('D', [])], { c: { name: '5-C' } }));
  assert.deepEqual(bir(asil, asil, bulut), bulut); assert.deepEqual(bir(asil, yerel, asil), yerel);
  assert.deepEqual(bir(null, yerel, yerel), yerel);
});

test('sınıf uygulaması yalnız kendi sınıfını tutar, buluttaki öbür sınıflara dokunmaz', () => {
  const kaynak = fs.readFileSync(path.join(__dirname, '../../hesap/listelerim.js'), 'utf8');
  const [suz, koy, bir] = new Function(kaynak.slice(kaynak.indexOf('function llTekSinif'), kaynak.indexOf('function llEsitlendi')) + 'return [llSuz, llGeriKoy, llBirlestir]')();
  const T = { levels: { L1: { name: '5', kurumId: 'K1', classes: { a: { name: '5-A', students: [] }, b: { name: '5-B', students: [{ id: 1 }] } } }, L2: { name: '9', kurumId: 'K2', classes: { a: { name: '9-A' } } } }, levelOrder: ['L1', 'L2'], kurumlar: { K1: { name: 'x' }, K2: { name: 'y' } }, arsiv: [{ id: 'z' }], ayarlar: { s: 1 }, mesajlar: [{ ts: 1, kapsam: { tur: 'sinif', lId: 'L1', cId: 'a' } }, { ts: 2, kapsam: { tur: 'tum' } }, { ts: 3, kapsam: { tur: 'ogrenci', lId: 'L1', cId: 'b' } }] };
  const asil = JSON.stringify(T), S = ['L1', 'a'], tek = suz(T, S);
  assert.deepEqual(tek, { levels: { L1: { name: '5', kurumId: 'K1', classes: { a: { name: '5-A', students: [] } } } }, levelOrder: ['L1'], kurumlar: { K1: { name: 'x' } }, ayarlar: { s: 1 }, mesajlar: [T.mesajlar[0]] });
  const yerel = JSON.parse(JSON.stringify(tek)); yerel.levels.L1.classes.a.students.push({ id: 7 });
  const beklenen = JSON.parse(asil); beklenen.levels.L1.classes.a.students = [{ id: 7 }];
  assert.deepEqual(koy(T, bir(tek, yerel, suz(T, S)), S), beklenen);
  assert.deepEqual(koy(T, { levels: {} }, S), T, 'eksik kopya hiçbir şey silmez'); assert.equal(JSON.stringify(T), asil); assert.equal(suz(T, null), T);
  assert.deepEqual(suz(T, ['L1', 'yok']).levels, {});
});

test('deneme sürümü: kurallar yayınlanmadan çalışır, kayıtlar bilgisayarda durur; gerçek sürüme geçince yeniden kurulur', async () => {
  const s = new Sunucu(), kapali = async (url, o) => (/uygulama(Hak|Cihaz|Ayar)/.test(url + ((o && o.body) || '')) ? new Response('{"error":{"status":"PERMISSION_DENIED"}}', { status: 403 }) : s.getir(url, o));
  let sakli = null; const depo = { oku: () => sakli && JSON.parse(sakli), yaz: (x) => { sakli = JSON.stringify(x); } };
  s.kisiler.ali.role = 'admin';
  const u = s.bilgisayar('ev'); u.hesap = new DenemeHesap(kapali, depo);
  await u.gir('y-ali'); await u.anaYap(); await u.sifreKur('4821'); await u.kitapIndir(5);
  u.hesap = new DenemeHesap(kapali, depo); await u.tazele();
  assert.equal(u.durum(), 'acik'); assert.equal(u.ozet().sifreVar, true);
  const yer = await u.sinifPaketi(PAKET, klasor(), null, 1e11);
  const acikYazi = fs.readFileSync(path.join(yer, 'kidef-paket.json'), 'utf8');
  for (const x of [u.kayit.sifre.ozet, u.kayit.sifre.tuz]) assert.ok(!acikYazi.includes(x), 'pakette şifre özeti açık durmaz');
  assert.ok(!acikYazi.replace(JSON.parse(acikYazi).deneme.sifre, '').includes('ali'), 'pakette kimlik açık durmaz');       // şifreli metinde bu üç harf rastgele çıkabilir
  const tahta = (ad) => { let k = null; const t = s.bilgisayar(ad); t.hesap = new DenemeHesap(kapali, { oku: () => k, yaz: (x) => { k = x; } }); return t; };
  const t1 = tahta('t1'); await t1.gir('y-ali'); await t1.paketKur(yer); await t1.tazele();
  assert.equal(t1.durum(), 'acik'); assert.equal(t1.siteGirisli(), false); t1.kilit.dene('4821'); assert.equal(t1.siteGirisli(), true);
  const t2 = tahta('t2'); await t2.gir('y-ali'); await assert.rejects(t2.paketKur(yer), /«t1» bilgisayarına kurulmuş/);
  const t3 = tahta('t3'); await t3.gir('y-veli'); assert.equal(t3.durum(), 'hakYok', 'kurallar yayınlanmadan öğretmene yalnız site'); assert.equal(t3.siteGirisli(), true); assert.equal(t3.ozet().deneme, false);
  assert.deepEqual(s.cihazlar, {});
  u.hesap = new DenemeHesap(s.getir, depo); await u.tazele();
  assert.equal(u.durum(), 'acik', 'kurallar yayınlanınca yöneticinin bilgisayarı kurulu kalır'); assert.equal(u.ozet().deneme, true);
});

test('destek veren öğretmen: hakkı ve kayıtları asıl koleksiyonlarda; destek yoksa ya da biterse yalnız site', async () => {
  const s = new Sunucu(), kur = (ad) => { let k = null; const t = s.bilgisayar(ad); t.hesap = new DenemeHesap(s.getir, { oku: () => k, yaz: (x) => { k = x; } }); return t; };
  const u = kur('ev'); await u.gir('y-ali'); assert.equal(u.durum(), 'rolYok'); await u.anaOl(); await u.parcaKur(['k5'], true, 1e11);
  assert.equal(u.durum(), 'acik'); assert.equal(u.ozet().deneme, false); assert.deepEqual(Object.keys(s.cihazlar), ['ali__ana']);
  const u2 = kur('ev2'); await u2.gir('y-ali'); await assert.rejects(u2.anaYap(), /için kullanılmış/);
  const yer = await u.sinifPaketi(PAKET, klasor(), null, 1e11), t = kur('t1'); assert.ok(s.cihazlar.ali__L1__a);
  await t.gir('y-ali'); await t.paketKur(yer); assert.equal(s.cihazlar.ali__L1__a.cihazAd, 't1');
  await u.cihazKaldir(PAKET); await t.kilitYokla(); assert.equal(t.girisli(), false);
  assert.ok(!s.istekler.some((x) => x.includes('/global/')), 'öğretmen yönetici belgelerine bakmaz');
  s.hak.ali = 0; await u.tazele(); assert.equal(u.durum(), 'hakYok'); assert.equal(u.siteGirisli(), true);
  await assert.rejects(u.kitapIndir(6), /ana bilgisayar/);
});

test('deneme sürümü: sınıf kayıtları yöneticinin global belgelerinde, bilgisayardaki eski kayıt oraya taşınır', async () => {
  const s = new Sunucu(); s.kisiler.ali.role = 'admin'; s.kapali = true;
  const kur = (ad, k) => { const t = s.bilgisayar(ad); t.hesap = new DenemeHesap(s.getir, { oku: () => k, yaz: (x) => { k = x; } }); return t; };
  const u = kur('ev', { cihaz: { ali__L1__b: { uid: 'ali', tur: 'sinif', lId: 'L1', cId: 'b', cihaz: '', ad: '5-B' } }, sifre: {} });
  await u.gir('y-ali'); await u.anaYap();
  await u.siniflar(); assert.deepEqual(Object.keys(s.cihazlar), ['uygulamaCihaz~ali__L1__b'], 'ana bilgisayar kaydı bilgisayarda kalır');
  const yer = await u.sinifPaketi(PAKET, klasor(), null, 1e11);
  const t1 = kur('t1', null), t2 = kur('t2', null);
  await t1.gir('y-ali'); await t1.paketKur(yer); await t2.gir('y-ali'); assert.equal((await t2.paketDurum(yer)).baska, 't1');
  await t2.paketKur(yer, null, true); await t1.kilitYokla(); assert.equal(t1.girisli(), false);
  await u.cihazKaldir(PAKET); await t2.kilitYokla(); assert.equal(t2.girisli(), false);
});

test('indirme: hız ve kalan süre, iptal yarım dosyayı siler, sıradaki sürer, yeniden indirilebilir', async () => {
  const s = new Sunucu(), u = await s.ana(), asil = u.kitaplik.getir;
  let geldi; const basladi = new Promise((r) => { geldi = r; });
  u.kitaplik.getir = (url, o) => (url.includes('raw.githubusercontent') && url.includes('meb5') ? new Promise((_, ret) => { geldi(); o.signal.addEventListener('abort', () => ret(o.signal.reason)); }) : asil(url, o));
  const bes = u.kitapIndir(5), alti = u.kitapIndir(6), ayni = u.kitapIndir(5);
  await basladi;
  assert.deepEqual(u.indirmeler.ozet().map((x) => [x.no, x.asama]), [[5, 'Hazırlanıyor'], [6, 'Sırada']]);
  assert.equal(u.ozet().kitaplar.find((k) => k.no === 5).iner, true);
  u.indirmeler.iptal(5);
  await assert.rejects(bes, /iptal edildi/); await assert.rejects(ayni, /iptal edildi/); await alti;
  assert.deepEqual(u.indirmeler.ozet(), []);
  assert.equal(fs.existsSync(path.join(u.kitaplik.kok, 'meb5.sinif.yeni')), false);
  assert.equal(u.kitaplik.hazir('meb5.sinif'), false); assert.equal(u.kitaplik.hazir('meb6.sinif'), true);
  u.kitaplik.getir = asil; await u.kitapIndir(5); assert.equal(u.kitaplik.hazir('meb5.sinif'), true);

  let t = 0; const I = new Indirmeler(() => t, () => { });
  await I.yap(7, 'Arapça 7', true, async (bildir) => {
    assert.deepEqual(I.ozet(), []);
    for (; t <= 4000; t += 1000) bildir(t / 10000, { inen: t * 1000, toplam: 10e6 });
    t = 4000; const x = I.ozet()[0];
    assert.equal(x.hiz, 1e6); assert.equal(x.kalanSn, 6);
  });
});

test('iptal edilen bölüm sitenin güncellenmesini durdurmaz; ilk kurulum iptal edilirse hemen yeniden başlamaz', async () => {
  const s = new Sunucu(), u = await s.ana(), asil = u.kitaplik.getir, al = () => siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/')).text();
  s.dosyalar = { 'index.html': 'ana', 'kitap/5-sinif-2026-2027/a.mp3': 'ses' };
  const kes = async (is, no) => {
    let geldi; const basladi = new Promise((r) => { geldi = r; });
    u.kitaplik.getir = (url, o) => (url.includes('raw.githubusercontent') ? new Promise((_, ret) => { geldi(); o.signal.addEventListener('abort', () => ret(o.signal.reason)); }) : asil(url, o));
    const soz = is(); await basladi; u.indirmeler.iptal(no); await assert.rejects(soz, /iptal/); u.kitaplik.getir = asil;
  };
  await kes(() => u.siteEsitle(false), 'site');
  await u.siteEsitle(true); assert.equal(u.kitaplik.hazir('kidefarapca.com'), false, 'ilk kurulum bekler');
  await u.siteEsitle(false); assert.equal(await al(), 'ana');
  await kes(() => u.parcaKur(['k5'], true, 1e11), 'site');
  s.dosyalar['index.html'] = 'ana2'; await u.yokla(false);
  assert.equal(await al(), 'ana2'); assert.equal(siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/kitap/5-sinif-2026-2027/a.mp3')), null, 'iptal edilen bölüm geri gelmez');
});

test('yanıt vermeyen bağlantı düşer, sonraki yoklama sürer', async () => {
  const s = new Sunucu(), u = await s.ana(), asil = u.kitaplik.getir, al = () => siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/')).text();
  s.dosyalar = { 'index.html': 'ana' }; await u.siteEsitle(true);
  s.dosyalar['index.html'] = 'ana2'; u.kitaplik.sessizlik = 50;
  u.kitaplik.getir = () => new Promise(() => { });                                                              // hiç yanıt yok
  await assert.rejects(u.siteEsitle(true), /yanıt vermiyor/);
  u.kitaplik.getir = (url, o) => (/raw\.githubusercontent|github\.io/.test(url) ? Promise.resolve(new Response(new ReadableStream({ start(c) { c.enqueue(Buffer.from('a')); } }))) : asil(url, o));   // gövde yarıda durur
  await assert.rejects(u.siteEsitle(true), /yanıt vermiyor/); assert.equal(await al(), 'ana');
  u.kitaplik.getir = asil; await u.siteEsitle(true); assert.equal(await al(), 'ana2');
});

test('kendiliğinden inen güncelleme iptal edilemez, istenen indirme edilir', async () => {
  const { Indirmeler } = require('../src/indirmeler');
  const L = new Indirmeler(Date.now, () => { }), sur = (_, sinyal) => new Promise((ok, red) => { sinyal.addEventListener('abort', () => red(sinyal.reason)); setTimeout(ok, 30); });
  const arka = L.yap('site', 'Site', true, sur); await null; L.iptal('site'); await arka;
  const elle = L.yap('site', 'Site', false, sur); await null; assert.equal(L.ozet()[0].arka, false); L.iptal('site'); await assert.rejects(elle);
});

test('yenilik: bütün bölümler arkada, sorulmadan ve göstergesiz iner', async () => {
  const s = new Sunucu(), u = await s.ana(), ses = 'kitap/5-sinif-2026-2027/a.mp3', gorunen = new Set();
  s.dosyalar = { 'index.html': 'ana', [ses]: 'ses' };
  u.haber = () => u.indirmeler.ozet().forEach((x) => gorunen.add(x.no));
  await u.parcaKur(['k5'], true, 1e11); await u.kitapIndir(5); assert.deepEqual([...gorunen], ['site', 5], 'istenen indirme görünür'); gorunen.clear();
  s.dosyalar = { 'index.html': 'ana', [ses]: 'yeni ses' }; await u.siteEsitle(true); assert.deepEqual(await u.guncelle(), [5]);
  assert.equal(await siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + ses)).text(), 'yeni ses');
  assert.deepEqual([...gorunen], []); assert.deepEqual(u.yenilikler(), []);
});

test('kotalı bağlantıda 50 MB’a kadar sorulmaz, büyüğü sorulur', async () => {
  const s = new Sunucu(), u = await s.ana(), ses = 'kitap/5-sinif-2026-2027/a.mp3', A_ = require('../src/ayar'), sinir = A_.SORMA_SINIRI;
  const oku = () => siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + ses)).text();
  s.dosyalar = { 'index.html': 'ana', [ses]: 'ses' }; await u.parcaKur(['k5'], true, 1e11); assert.equal(sinir, 52428800);
  s.dosyalar = { 'index.html': 'ana', [ses]: 'yeni ses' }; await u.yokla(true); assert.equal(await oku(), 'yeni ses'); assert.deepEqual(u.yenilikler(), []);
  A_.SORMA_SINIRI = 5;
  try {
    s.dosyalar = { 'index.html': 'ana', [ses]: 'daha yeni ses' }; await u.yokla(true); assert.equal(await oku(), 'yeni ses'); assert.equal(u.yenilikler().length, 1);
    await u.yokla(false); assert.equal(await oku(), 'daha yeni ses');
  } finally { A_.SORMA_SINIRI = sinir; }
});

test('yeni sürüm: denetimden sonra dosya değişmişse de iner', async () => {
  const { surumIndir } = require('../src/surumindir');
  let yayin = 1, bilgi = 0, deneme = 0;
  const g = { async checkForUpdates() { bilgi = yayin; }, async downloadUpdate() { deneme++; if (araYayin) { araYayin = false; yayin++; } if (bilgi !== yayin) throw new Error('sha512 checksum mismatch'); return yayin; } };
  let araYayin = false;
  await g.checkForUpdates(); yayin = 2; await assert.rejects(g.downloadUpdate(), /mismatch/, 'eski yol: bilgi eskiyse sonunda reddedilir'); deneme = 0;
  assert.equal(await surumIndir(g, async () => {}), 2); assert.equal(deneme, 1);
  araYayin = true; assert.equal(await surumIndir(g, async () => {}), 3, 'indirirken yayın olduysa yeniden dener');
  await assert.rejects(surumIndir({ async checkForUpdates() { throw new Error('ağ yok'); } }, async () => {}), /ağ yok/);
});

test('kotalı bağlantı yalnız biliniyorsa sorulur', async () => {
  const { sayacli } = require('../src/sayacli'), dene = (p, cikti, hata) => sayacli(p, (k, a, o, son) => son(hata, cikti));
  assert.equal(await dene('win32', 'Unrestricted\r\n'), false); assert.equal(await dene('win32', 'Fixed\r\n'), true); assert.equal(await dene('win32', '', new Error('yok')), false);
  const nm = (m) => `GENERAL.STATE:100 (connected)\nGENERAL.METERED:${m}\nIP4.GATEWAY:192.168.1.1\n\nGENERAL.STATE:100 (connected (externally))\nGENERAL.METERED:unknown\nIP4.GATEWAY:\n`;
  assert.equal(await dene('linux', nm('yes (guessed)')), true); assert.equal(await dene('linux', nm('no (guessed)')), false); assert.equal(await dene('darwin'), false);
});

test('yenilik: kotalı bağlantıda arayüz kendiliğinden iner, inmiş bölümün ağır dosyası sorulur', async () => {
  const s = new Sunucu(), u = await s.ana(), oku = async (yol) => (await siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + yol)).text());
  const ses = 'kitap/5-sinif-2026-2027/a.mp3', sayfa = 'kitap/5-sinif-2026-2027/index.html';
  s.dosyalar = { 'index.html': 'ana', [ses]: 'ses', [sayfa]: 'sayfa' };
  await u.parcaKur(['k5'], true, 1e11); assert.deepEqual(u.yenilikler(), []);
  s.dosyalar = { 'index.html': 'ana2', [ses]: 'yeni ses', [sayfa]: 'sayfa2' }; u.kotali = true; await u.siteEsitle(true);
  assert.equal(await oku(''), 'ana2'); assert.equal(await oku(sayfa), 'sayfa2'); assert.equal(await oku(ses), 'ses');
  assert.deepEqual(u.yenilikler(), [{ ad: '5. sınıf kitap', boyut: 16 }]);       // sahte sunucu aynı dosyayı iki depoda verir
  const once = s.istekler.length; await u.siteEsitle(true); assert.equal(s.istekler.slice(once).some((x) => x.includes('raw.')), false);
  u.kotali = false; await u.siteEsitle(true); assert.equal(await oku(ses), 'yeni ses', 'kota kalkınca bekleyen kendiliğinden iner');
  u.kotali = true; s.dosyalar[ses] = 'üçüncü ses'; await u.siteEsitle(true); await u.yenilikIndir(); assert.equal(await oku(ses), 'üçüncü ses'); assert.deepEqual(u.yenilikler(), []);
});

test('süren indirme sırasında istenen bölüm inmeden «indi» sayılmaz, yanlış güncelleme uyarısı çıkmaz', async () => {
  const s = new Sunucu(), u = await s.ana(), Y = { k7: 'kitap/7-sinif-2027-2028/a.mp3', b9: 'dosyalar/9-sinif/a.pdf', m10: 'kitapetkinlikleri/10/karekod/a.mp4' };
  const var_ = () => Object.keys(Y).filter((p) => siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + Y[p])));
  s.dosyalar = { 'index.html': 'ana', ...Object.fromEntries(Object.values(Y).map((y) => [y, y])) };
  await Promise.all([u.siteEsitle(true), ...Object.keys(Y).map((p) => u.parcaKur([p], true, 1e11))]);
  assert.deepEqual(var_(), Object.keys(Y)); assert.deepEqual(u.yenilikler(), []);
  await u.siteEsitle(true); assert.deepEqual(u.yenilikler(), []);
  u.kotali = true; s.dosyalar[Y.b9] = 'yeni belge'; await u.siteEsitle(true); assert.equal(u.yenilikler().length, 1);
  await Promise.all([u.siteEsitle(true), u.yenilikIndir()]); assert.deepEqual(u.yenilikler(), [], 'arka denetim sürerken basınca da iner');
});

test('önceki sürümün «indi» sandığı bölümler sorulmadan tamamlanır', async () => {
  const s = new Sunucu(), u = await s.ana(), yol = 'kitapetkinlikleri/10/karekod/a.mp4', b = { tam: false, siniflar: [], parcalar: ['k10', 'm10'] };
  s.dosyalar = { 'index.html': 'ana', [yol]: 'x'.repeat(2e8 / 100) }; await u.siteEsitle(true);
  Object.assign(u.kayit, { siteIstek: b, siteBiten: b, eksikDenetim: undefined });
  const eski = u.kitaplik.esitle; let n = 0; u.kitaplik.esitle = function (...a) { n++; return eski.apply(this, a); };
  const P = require('../src/parcalar'), mb = P.BOYUT.m10; P.BOYUT.m10 = 3;
  try { await u.siteEsitle(true); } finally { P.BOYUT.m10 = mb; }
  assert.ok(siteAynasi(u.kitaplik, new Request('https://kidefarapca.com/' + yol))); assert.deepEqual(u.yenilikler(), []); assert.deepEqual(u.kayit.siteBiten, b);
});

test('simge: sekiz seçeneğin dosyaları uygulamada ve sitede var, Pardus kaydında yalnız simge değişir', () => {
  const Module = require('module'), yukle = Module._load;
  Module._load = function (ad, ...x) { return ad === 'electron' ? { app: { getPath: () => os.tmpdir(), isPackaged: false }, shell: {} } : yukle.call(this, ad, ...x); };
  let S;
  try { S = require('../src/simge'); } finally { Module._load = yukle; }
  assert.equal(S.SIMGELER.length, 8);
  for (const ad of S.SIMGELER) {
    assert.equal(fs.readFileSync(S.resim(ad)).toString('latin1', 1, 4), 'PNG');
    assert.equal(fs.readFileSync(S.resim(ad).replace('.png', '.ico')).readUInt16LE(2), 1);
  }
  assert.throws(() => S.sec('../x'));
  assert.equal(S.masaustuKaydi('[Desktop Entry]\nIcon=kidef-arapca\nExec=/opt/x %U\n', '/a/$&.png'), '[Desktop Entry]\nIcon=/a/$&.png\nExec=/opt/x %U\n');
});

test('indirme ekranı bilgisayar seçilmeden de bölümleri gösterir, ilk indirme ana bilgisayar yapar', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev');
  await u.gir('y-ali');
  assert.equal(u.durum(), 'rolYok'); assert.equal(u.ozet().parcalar.siniflar.length, 6);
  await u.anaOl(); assert.equal(u.kayit.rol.tur, 'ana'); await u.anaOl();
});

test('çıkıştan önce başlayan denetim, sonra yapılan yeni girişi kapatmaz', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev');
  await u.gir('y-ali');
  const asil = u.hesap.kisi.bind(u.hesap);
  let birak;
  u.hesap.kisi = () => new Promise((_, r) => { birak = () => r(Object.assign(new Error('eski'), { kod: 'gecersiz' })); });
  const denetim = u.tazele();
  await new Promise((r) => setImmediate(r));
  u.hesap.kisi = asil;
  u.cikis('Çıkış yapıldı.');
  u.saat = ((e) => () => e() + 5000)(u.saat);
  await u.gir('y-ali');
  birak(); await denetim;
  assert.equal(u.girisli(), true);
});

test('hazır dosya listesi varsa API kullanılmaz; liste başka sürümünse API’ye dönülür', async () => {
  const s = new Sunucu(), k = s.bilgisayar('ev').kitaplik, depo = 'meb5.sinif';
  s.liste = { commit: s.surum, tree: Object.entries(s.dosyalar).map(([p, v]) => ({ type: 'blob', path: p, sha: ozet(Buffer.from(v)), size: Buffer.byteLength(v) })) };
  assert.ok(await k.esitle(depo) > 0);
  assert.equal(s.apiSay || 0, 0);
  s.dosyalar['index.html'] = 'iki';                        // liste eski sürümde kaldı
  assert.equal(await k.esitle(depo), 1);
  assert.equal(s.apiSay, 1);
});

/* 26.12.2026: ilk sürümlerin kaydında siteBiten null'a çevriliyor, ekran boş kalıyor, giriş yapılamıyordu */
test('ilk sürümlerden kalan kayıtla ekran açılır, çıkıştan sonra da', async () => {
  const s = new Sunucu(), u = s.bilgisayar('ev');
  await u.gir('y-ali'); await u.anaYap();
  const v = s.bilgisayar('ev', { ...u.kayit, siteIstek: { tam: false, siniflar: [] }, siteBiten: { tam: false, siniflar: [] } });
  assert.equal(v.kayit.siteBiten, null);
  assert.equal(v.ozet().parcalar.siniflar.length, 6);
  await v.siteEsitle(true);
  v.kayit.siteBiten = null; v.cikis();
  assert.equal(v.ozet().durum, 'girisYok');
});

/* Geylani, 26.12.2026: «her güncellemede önceden indirdiğim 5. sınıf klasörü neden bir daha iniyor» */
test('yerleştirme yarıda kalırsa ya da kayıt kaybolursa inmiş dosya yeniden inmez', async () => {
  const s = new Sunucu(), k = s.bilgisayar('ev').kitaplik, depo = 'meb5.sinif', inen = () => s.istekler.filter((x) => x.includes('raw.githubusercontent')).length;
  const kaydet = k._kaydet;
  k._kaydet = async () => { throw new Error('uygulama kapandı'); };
  await assert.rejects(k.esitle(depo));
  k._kaydet = kaydet;
  const ilk = inen();
  assert.equal(ilk, 3);
  await k.esitle(depo);
  assert.equal(inen(), ilk);
  s.dosyalar['kitap/ses.mp3'] = 'yeni ses';
  k.kayitlar.set(depo, null); fs.rmSync(k._kayitYolu(depo));
  await k.esitle(depo);
  assert.equal(inen(), ilk + 1);
  assert.equal(fs.readFileSync(k.dosya(depo, 'kitap/ses.mp3'), 'utf8'), 'yeni ses');
});
test('Mac: yeni sürüm bilgisi, özet denetimi ve yer değiştirme', async () => {
  const { MacGuncelle, yeniMi, uygulamaYeri } = require('../src/macguncelle');
  assert.equal(yeniMi('0.2.0-deneme.100', '0.2.0-deneme.99'), true); assert.equal(yeniMi('0.2.0-deneme.99', '0.2.0-deneme.99'), false); assert.equal(yeniMi('0.2.0-deneme.9', '0.2.0-deneme.10'), false);
  assert.equal(uygulamaYeri('/private/var/folders/x/AppTranslocation/1/d/K.app/Contents/MacOS/K'), '');
  const k = fs.mkdtempSync(path.join(os.tmpdir(), 'kidef-mac-')), kur = (surum, mac) => new MacGuncelle({ surum, mimari: 'arm64', adres: 'https://x/', uygulama: path.join(k, 'K.app'), klasor: path.join(k, 'yeni'),
    getir: async (u) => (u.endsWith('mac.json') ? new Response(JSON.stringify(mac)) : new Response('bozuk')) });
  const mac = { surum: '0.2.0-deneme.5', notlar: '- yeni', dosyalar: { arm64: { ad: 'kidef-arapca-mac-arm64.zip', boyut: 5, sha512: 'baska' } } };
  assert.equal(await kur('0.2.0-deneme.5', mac).checkForUpdates(), null);
  assert.equal(await kur('0.2.0-deneme.4', { ...mac, dosyalar: { arm64: { ad: '../kotu.zip' } } }).checkForUpdates(), null);
  const g = kur('0.2.0-deneme.4', mac); let olay; g.on('update-available', (b) => { olay = b; });
  await g.checkForUpdates(); assert.equal(olay.version, '0.2.0-deneme.5'); assert.equal(olay.files[0].size, 5);
  await assert.rejects(g.downloadUpdate(), /özeti tutmuyor/);
  if (process.platform === 'win32') return;                  // yerleştirme betiği Mac kabuğu içindir
  for (const [ad, v] of [['K.app', 'eski'], ['yeni.app', 'yeni']]) { fs.mkdirSync(path.join(k, ad)); fs.writeFileSync(path.join(k, ad, 's'), v); }
  g.yeni = path.join(k, 'yeni.app');
  await new Promise((r) => g.yerlestir(2 ** 30).on('exit', r));
  assert.equal(fs.readFileSync(path.join(k, 'K.app', 's'), 'utf8'), 'yeni'); assert.equal(fs.existsSync(path.join(k, 'K.app.eski')), false);
});
