/* Bildirim denemesi. Kurallar tek başına, işlevler Firestore öykünücüsünde; FCM ve site sahte, gerçek kimseye bildirim gitmez.
   firebase emulators:exec --only firestore --project demo-kidef "node --test functions/test/bildirim.test.js" */
'use strict';
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { vakitDuzen, neZaman, topla, ilkDuyuru, gecmisDuzen } = require('../bildirimkural');
const an = (s) => Date.parse('2026-12-28T' + s + ':00+03:00'), GUN = 864e5;

test('saat aralığı: içindeyse hemen, dışındaysa aralığın başı', () => {
  const v = vakitDuzen({ tur: 'aralik', bas: '08:00', bit: '21:00' });
  assert.equal(neZaman('istek', v, an('12:00')), an('12:00'));
  assert.equal(neZaman('istek', v, an('08:00')), an('08:00'));
  assert.equal(neZaman('istek', v, an('21:00')), an('08:00') + GUN);
  assert.equal(neZaman('istek', v, an('01:30')), an('08:00'));
  assert.equal(neZaman('canli', v, an('23:00')), an('23:00'));
});
test('gece yarısını aşan aralık', () => {
  const v = vakitDuzen({ tur: 'aralik', bas: '20:00', bit: '02:00' });
  assert.equal(neZaman('istek', v, an('01:00')), an('01:00'));
  assert.equal(neZaman('istek', v, an('23:00')), an('23:00'));
  assert.equal(neZaman('istek', v, an('10:00')), an('20:00'));
});
test('belirli saatler: sıradaki saat, gün biterse ertesi gün', () => {
  const v = vakitDuzen({ tur: 'saatler', saatler: ['17:00', '12:30', '12:30', 'x'] });
  assert.deepEqual(v.L, [750, 1020]);
  assert.equal(neZaman('istek', v, an('09:00')), an('12:30'));
  assert.equal(neZaman('istek', v, an('12:30')), an('17:00'));
  assert.equal(neZaman('istek', v, an('18:00')), an('12:30') + GUN);
});
test('ayar yoksa ya da bozuksa: öğretmende 08–21, yöneticide her saat', () => {
  assert.deepEqual(vakitDuzen(null, 'teacher'), { tur: 'aralik', bas: 480, bit: 1260 });
  assert.deepEqual(vakitDuzen({ tur: 'saatler', saatler: [] }, 'student'), { tur: 'aralik', bas: 480, bit: 1260 });
  assert.deepEqual(vakitDuzen(undefined, 'admin'), { tur: 'hep' });
});
test('özet', () => {
  assert.equal(topla([{ tur: 'istek', baslik: 'a' }]).baslik, 'a');
  const t = topla(Array.from({ length: 8 }, (_, i) => ({ tur: i ? 'istek' : 'sonuc', baslik: 'b' + i, metin: 'm' })));
  assert.equal(t.baslik, '8 yeni bildirim'); assert.equal(t.tur, 'toplu'); assert.match(t.metin, /ve 2 bildirim daha$/);
});
test('sitedeki gerçek duyuru dosyası okunur', () => {
  const d = ilkDuyuru(require('fs').readFileSync(__dirname + '/../../sistem/siniftayeni.js', 'utf8'));
  assert.match(d.t, /^20\d\d-/); assert.ok(d.b.length > 5 && d.m.length > 20 && !/\\/.test(d.b + d.m)); console.log(d);
  assert.equal(ilkDuyuru('x'), null);
});

test('geçmiş en çok 100 kayıt ve 90 gün', () => {
  const L = Array.from({ length: 130 }, (_, i) => ({ u: 'gorev', t: an('12:00') - i * GUN / 2, e: 'e' + i }));
  assert.equal(gecmisDuzen(L, an('12:00')).length, 100); assert.equal(gecmisDuzen(L, an('12:00') + 60 * GUN).length, 60);
});

if (!process.env.FIRESTORE_EMULATOR_HOST) return;
const { ...F } = require('../index.js'), admin = require('firebase-admin'), { _ic } = require('../bildirim'), db = admin.firestore();
let giden = [], olu = new Set();
admin.messaging().sendEachForMulticast = async (m) => {
  giden.push({ uid: m.data.uid, tur: m.data.tur, baslik: m.data.baslik, metin: m.data.metin, n: m.tokens.length });
  for (const k in m.data) assert.equal(typeof m.data[k], 'string');
  const responses = m.tokens.map((j) => olu.has(j) ? { success: false, error: { code: 'messaging/registration-token-not-registered' } } : { success: true });
  return { responses, successCount: responses.filter((r) => r.success).length };
};
const kisi = (uid, role, ek = {}, b = {}) => db.doc('kullanicilar/' + uid).set({ role, name: uid, ...ek, bildirim: { acik: true, cihaz: { c1: { j: 'J' + uid } }, vakit: { tur: 'hep' }, ...b } });
const yeni = async (is, yol, v) => { const r = db.doc(yol); await r.set(v); const p = yol.split('/'); await F[is].run({ data: await r.get(), params: { uid: p[1], id: p[1] } }); };
const degis = async (is, yol, v) => { const r = db.doc(yol), before = await r.get(); await r.set(v, { merge: true }); await F[is].run({ data: { before, after: await r.get() }, params: { id: yol.split('/')[1] } }); };
beforeEach(async () => {
  for (const c of await db.listCollections()) await db.recursiveDelete(c);
  giden = []; olu = new Set();
  await kisi('yon', 'admin'); await kisi('ogt', 'teacher', { ogretmenOnay: 'onayli' }); await kisi('ali', 'student'); await kisi('veli', 'student'); await kisi('yabanci', 'student');
  for (const u of ['ali', 'veli']) await db.doc(`ogrenciBaglari/${u}__ogt`).set({ uid: u, ogretmenUid: 'ogt', durum: 'onayli' });
});
const kime = () => giden.map((g) => g.uid + ':' + g.tur).sort().join(' ');

test('yeni öğretmen kaydı yöneticiye gider, öğrenci kaydı gitmez', async () => {
  await yeni('bildirimKayit', 'kullanicilar/yeniogt', { role: 'teacher', ogretmenOnay: 'bekliyor', name: 'Ayşe Yılmaz' });
  await yeni('bildirimKayit', 'kullanicilar/yeniogr', { role: 'student', name: 'Can' });
  assert.equal(kime(), 'yon:kayit'); assert.equal(giden[0].metin, 'Ayşe Yılmaz onayını bekliyor.');
});
test('destek, mağaza ve mesaj; yöneticinin defter kaydı gitmez', async () => {
  await yeni('bildirimSiparis', 'siparisler/a', { tur: 'destek', durum: 'bekliyor', tutar: 500, name: 'Ayşe' });
  await yeni('bildirimSiparis', 'siparisler/b', { tur: 'destekKayit', tutar: 500 });
  await yeni('bildirimMesaj', 'mesajlar/a', { from: 'user', kategori: 'Mağaza', text: 'x' });
  await yeni('bildirimMesaj', 'mesajlar/b', { from: 'user', ad: 'Ayşe', text: 'Merhaba' });
  await yeni('bildirimMesaj', 'mesajlar/c', { from: 'admin', uid: 'ogt', text: 'Hoş geldin' });
  assert.equal(kime(), 'ogt:yanit yon:destek yon:iletisim');
});
test('öğrenci isteği öğretmene, onay öğrenciye; aynı durum yeniden yazılınca gitmez', async () => {
  await degis('bildirimBag', 'ogrenciBaglari/yabanci__ogt', { uid: 'yabanci', ogretmenUid: 'ogt', ad: 'Can', durum: 'bekliyor', onerilenAd: '5 / 5-A' });
  await degis('bildirimBag', 'ogrenciBaglari/yabanci__ogt', { durum: 'bekliyor', ad: 'Can K' });
  await degis('bildirimBag', 'ogrenciBaglari/yabanci__ogt', { durum: 'onayli' });
  assert.equal(kime(), 'ogt:istek yabanci:onay'); assert.equal(giden[0].metin, 'Can sınıfına katılmak istiyor (5 / 5-A).');
});
test('ödev, sınıf duyurusu ve mesaj yalnız onaylı bağ üzerinden', async () => {
  await yeni('bildirimGorev', 'gorevler/g1', { ogretmenUid: 'ogt', uids: ['ali', 'yabanci'], baslik: 'Renkler', sonTarih: an('23:59'), aktif: true });
  await yeni('bildirimSinif', 'sinifMesajlari/s1', { ogretmenUid: 'ogt', uids: ['veli', 'yabanci'], baslik: '', metin: 'Yarın sınav' });
  await yeni('bildirimOgrenciMesaj', 'ogrenciMesaj/m1', { ogretmenUid: 'ogt', ogrenciUid: 'ali', ad: 'Ali', metin: 'Hocam' });
  await yeni('bildirimOgrenciMesaj', 'ogrenciMesaj/m2', { ogretmenUid: 'ogt', ogrenciUid: 'yabanci', ad: 'x', metin: 'spam' });
  assert.equal(kime(), 'ali:gorev ogt:ogrmesaj veli:sinifduyuru'); assert.match(giden[0].metin, /Son gün: 28 Aralık/);
});
test('ödev sonucu ve sınav notu', async () => {
  await db.doc('gorevler/g1').set({ ogretmenUid: 'ogt', baslik: 'Renkler' });
  await yeni('bildirimSonuc', 'gorevSonuc/g1_ali', { gorevId: 'g1', ogretmenUid: 'ogt', ogrenciUid: 'ali' });
  await yeni('bildirimSonuc', 'gorevSonuc/g1_veli', { gorevId: 'g1', ogretmenUid: 'ogt', ogrenciUid: 'veli' });
  assert.deepEqual(giden.map((g) => g.metin), ['ali tamamladı.', '2 öğrenci tamamladı, en son veli.']); giden = [];
  await degis('bildirimNot', 'sinavNot/g1_ali', { ogretmenUid: 'ogt', ogrenciUid: 'ali', puan: 40, bekleyen: 2 });
  await degis('bildirimNot', 'sinavNot/g1_ali', { puan: 90, bekleyen: 0 });
  await degis('bildirimNot', 'sinavNot/g1_ali', { puan: 95 });
  assert.equal(kime(), 'ali:not'); assert.equal(giden[0].metin, 'Notun: 90');
});
test('kapalı tür ve kapalı bildirim gitmez', async () => {
  await kisi('yon', 'admin', {}, { kapali: ['kayit'] });
  await yeni('bildirimKayit', 'kullanicilar/y1', { role: 'teacher', ogretmenOnay: 'bekliyor' });
  await kisi('yon', 'admin', {}, { acik: false });
  await yeni('bildirimMesaj', 'mesajlar/b', { from: 'user', text: 'Merhaba' });
  assert.equal(giden.length, 0);
});
test('vakti gelmeyen bekler, vakti gelince toplu ve bir kez gider', async () => {
  const d = new Date(Date.now() + 3 * 36e5 + 2 * 36e5), saat = String(d.getUTCHours()).padStart(2, '0') + ':00';
  await kisi('ogt', 'teacher', { ogretmenOnay: 'onayli' }, { vakit: { tur: 'saatler', saatler: [saat] } });
  await degis('bildirimBag', 'ogrenciBaglari/yabanci__ogt', { uid: 'yabanci', ogretmenUid: 'ogt', ad: 'Can', durum: 'bekliyor' });
  await yeni('bildirimOgrenciMesaj', 'ogrenciMesaj/m1', { ogretmenUid: 'ogt', ogrenciUid: 'ali', ad: 'Ali', metin: 'Hocam' });
  assert.equal(giden.length, 0);
  await _ic.kuyrukBosalt(Date.now()); assert.equal(giden.length, 0);
  await _ic.kuyrukBosalt(Date.now() + 2 * 36e5); await _ic.kuyrukBosalt(Date.now() + 2 * 36e5);
  assert.equal(giden.length, 1); assert.equal(giden[0].baslik, '2 yeni bildirim'); assert.equal((await db.collection('bildirimKuyruk').get()).size, 0);
});
test('kaldırılmış uygulamanın adresi silinir, öbürü kalır', async () => {
  await kisi('yon', 'admin', {}, { cihaz: { 'a-1': { j: 'olu' }, b2: { j: 'canli' } } }); olu.add('olu');
  await yeni('bildirimKayit', 'kullanicilar/y1', { role: 'teacher', ogretmenOnay: 'bekliyor' });
  assert.deepEqual(Object.keys((await db.doc('kullanicilar/yon').get()).get('bildirim').cihaz), ['b2']);
});
test('canlı ders çağrısı aynı ders için bir kez', async () => {
  const o = (oda) => ({ data: { val: () => ({ oda, ad: 'Hoca' }) }, params: { uid: 'ali' } });
  await F.bildirimCanli.run(o('ders_A')); await F.bildirimCanli.run(o('ders_A')); await F.bildirimCanli.run(o('ders_B')); await F.bildirimCanli.run(o('bozuk!'));
  assert.equal(kime(), 'ali:canli ali:canli');
});
test('site duyurusu: ilkinde gitmez, yenisi öğretmen ve yöneticiye bir kez gider, silinince gitmez', async () => {
  const site = (...L) => { globalThis.fetch = async () => ({ ok: true, text: async () => 'window.KIDEF_SINIFTA_YENI = [\n' + L.map(([t, b]) => `  { t: '${t}', e: 'x', g: 'y',\n b: '${b}', m: 'Metin' },`).join('\n') + '];' }); };
  await kisi('bekleyen', 'teacher', { ogretmenOnay: 'bekliyor' });
  site(['2026-12-26', 'Eski']); await _ic.duyuruBak(); assert.equal(giden.length, 0);
  site(['2026-12-27', 'Kidef\\\'te yeni'], ['2026-12-26', 'Eski']); await _ic.duyuruBak(); await _ic.duyuruBak();
  assert.equal(kime(), 'ogt:duyuru yon:duyuru'); assert.equal(giden[0].baslik, "Kidef'te yeni");
  site(['2026-12-26', 'Eski']); await _ic.duyuruBak(); assert.equal(giden.length, 2);
});
test('yarın son gün: yalnız bitirmeyene', async () => {
  await db.doc('gorevler/g1').set({ ogretmenUid: 'ogt', uids: ['ali', 'veli'], baslik: 'Renkler', aktif: true, sonTarih: an('23:59') + GUN });
  await db.doc('gorevler/g2').set({ ogretmenUid: 'ogt', uids: ['ali'], baslik: 'Bugün', aktif: true, sonTarih: an('23:59') });
  await db.doc('gorevSonuc/g1_ali').set({ ogrenciUid: 'ali' });
  await _ic.sonGun(an('17:00')); assert.equal(kime(), 'veli:songun');
});
const gecmis = (uid, data = {}) => F.bildirimGecmisi.run({ auth: { uid, token: { firebase: { sign_in_provider: 'password' } } }, data });
test('geçmiş: telefonu olmayana ve türü kapatana da yazılır, görülünce işaretlenir, aynı ödevin teslimleri tek satır', async () => {
  await db.doc('kullanicilar/ogt').set({ role: 'teacher' }); await db.doc('gorevler/g1').set({ ogretmenUid: 'ogt', baslik: 'Renkler' });
  assert.deepEqual((await gecmis('ogt', { duyuru: '2026-12-26|A' })).d, '2026-12-26|A');
  await yeni('bildirimSonuc', 'gorevSonuc/g1_ali', { gorevId: 'g1', ogretmenUid: 'ogt', ogrenciUid: 'ali' });
  await yeni('bildirimSonuc', 'gorevSonuc/g1_veli', { gorevId: 'g1', ogretmenUid: 'ogt', ogrenciUid: 'veli' });
  await degis('bildirimBag', 'ogrenciBaglari/yabanci__ogt', { uid: 'yabanci', ogretmenUid: 'ogt', ad: 'Can', durum: 'bekliyor' });
  assert.equal(giden.length, 0);
  const r = await gecmis('ogt'); assert.deepEqual(r.l.map((x) => x.u), ['istek', 'sonuc']); assert.equal(r.l[1].m, '2 öğrenci tamamladı, en son veli.'); assert.ok(r.l.every((x) => x.t > r.g));
  await gecmis('ogt', { goruldu: true, duyuru: '2026-12-27|B' }); const q = await gecmis('ogt', { duyuru: 'x' });
  assert.ok(q.l.every((x) => x.t <= q.g)); assert.equal(q.d, '2026-12-27|B');
  await assert.rejects(F.bildirimGecmisi.run({ auth: { uid: 'x', token: { firebase: { sign_in_provider: 'anonymous' } } }, data: {} }));
  await assert.rejects(F.bildirimGecmisi.run({ data: {} }));
});
test('geçmişin ilk doldurulması: role göre, başkasınınki gelmez, hepsi görülmüş sayılır', async () => {
  const t = new Date();
  await db.doc('kullanicilar/y1').set({ role: 'teacher', ogretmenOnay: 'onayli', name: 'Ayşe', createdAt: t });
  await db.doc('siparisler/a').set({ tur: 'destek', durum: 'onayli', tutar: 500, name: 'Ayşe', createdAt: t }); await db.doc('siparisler/b').set({ tur: 'destekKayit', tutar: 500, createdAt: t });
  await db.doc('mesajlar/a').set({ from: 'user', uid: 'ogt', ad: 'Ayşe', text: 'Merhaba', createdAt: t }); await db.doc('mesajlar/b').set({ from: 'admin', uid: 'ogt', text: 'Selam', createdAt: t });
  await db.doc('gorevler/g1').set({ ogretmenUid: 'ogt', uids: ['ali', 'yabanci'], baslik: 'Renkler' }); await db.doc('gorevSonuc/g1_ali').set({ gorevId: 'g1', ogretmenUid: 'ogt', ogrenciUid: 'ali' });
  await db.doc('sinifMesajlari/s1').set({ ogretmenUid: 'ogt', uids: ['ali'], metin: 'Yarın sınav' }); await db.doc('ogrenciMesaj/m').set({ ogretmenUid: 'ogt', ogrenciUid: 'ali', ad: 'Ali', metin: 'Hocam' });
  const tur = async (u) => { const r = await gecmis(u); assert.ok(r.l.every((x) => x.t <= r.g)); return r.l.map((x) => x.u).sort().join(' '); };
  assert.equal(await tur('yon'), 'destek iletisim kayit'); assert.equal(await tur('ogt'), 'ogrmesaj sonuc yanit'); assert.equal(await tur('ali'), 'gorev sinifduyuru'); assert.equal(await tur('yabanci'), ''); assert.equal(await tur('hayalet'), '');
  await gecmis('ali'); assert.equal((await gecmis('ali')).l.length, 2);
});
