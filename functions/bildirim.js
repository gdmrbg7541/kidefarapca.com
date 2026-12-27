/* ======================================================================
   TELEFONA BİLDİRİM (27.12.2026)
   ----------------------------------------------------------------------
   Geylani: "öğretmenin belirlediği saatlerde öğrenci istekleri, bildirimleri gidebilir
   veya siteye yeni bir duyuru yapıldığında … Siteye yeni bir öğretmen kaydı geldiğinde
   bana bildirim gelsin". Android uygulaması ekran kapalıyken de sesli gösterir
   (uygulama-android › BildirimServisi.java).

   KİŞİNİN KAYDI  kullanicilar/{uid}.bildirim (sahibi yazar; sistem/bildirim.js):
     { acik: true, cihaz: { <özet>: { j: <FCM adresi>, ad, t } }, kapali: ['sonuc', …],
       vakit: { tur: 'hep' } | { tur: 'aralik', bas: '08:00', bit: '21:00' } | { tur: 'saatler', saatler: ['12:30', …] } }
   Vakti gelmeyen bildirim bildirimKuyruk'ta bekler, bildirimVakti (5 dakikada bir) toplu gönderir.
   bildirimKuyruk ve bildirimDurum'a yalnız sunucu erişir (kurallarda adları yok: istemciye kapalı).

   GEÇMİŞ (27.12.2026) — Geylani: "geçmiş bildirimlerin açıldığı bi yer yok … tüm bildirimler için bi şey yapalım".
   Her bildirim, telefonu olmayana ve o türü kapatana da, bildirimGecmis/{uid} belgesine yazılır:
     { l: [{ u: tür, b: başlık, m: metin, t: an, e: etiket }], g: son görülen an, d: son görülen site duyurusu, dolu }
   En çok 100 kayıt, 90 gün. İstemciye kapalıdır; site bildirimGecmisi işleviyle okur (sistem/bildirimmerkezi.js).
   Site duyuruları buraya yazılmaz: onları site kendi listesinden (sistem/siniftayeni.js) ekler.

   İletiler «data» türündedir: telefondaki uygulama iletideki kişi o an girişli değilse göstermez.
   ====================================================================== */
'use strict';
const { onDocumentCreated, onDocumentWritten } = require('firebase-functions/v2/firestore');
const { onValueCreated } = require('firebase-functions/v2/database');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
const { vakitDuzen, neZaman, topla, kisa, ilkDuyuru, gecmisDuzen, gunBasi, GUN, DK } = require('./bildirimkural');

const db = admin.firestore();
const SITE = 'https://kidefarapca.com/';
const KISILER = () => db.collection('kullanicilar');

/* ---------------------------------------------------------------- gönderme */
async function ilet(uid, bildirim, cihazlar) {
  const L = Object.entries(cihazlar || {}).filter(([, c]) => c && typeof c.j === 'string' && c.j).slice(0, 10);
  if (!L.length) return 0;
  const r = await admin.messaging().sendEachForMulticast({
    tokens: L.map(([, c]) => c.j),
    data: { uid, tur: bildirim.tur, baslik: kisa(bildirim.baslik, 100), metin: String(bildirim.metin || '').slice(0, 900), etiket: String(bildirim.etiket || bildirim.tur).slice(0, 100) },
    android: { priority: 'high', ttl: bildirim.tur === 'canli' ? 10 * DK : GUN }
  });
  const sil = [];
  r.responses.forEach((y, i) => {
    if (y.success) return;
    if (['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'].includes(y.error && y.error.code)) sil.push(L[i]);
    else console.warn('bildirim gitmedi', bildirim.tur, y.error && y.error.code);
  });
  /* uygulama kaldırılmış: adres silinir (bu arada yenilendiyse dokunulmaz) */
  if (sil.length) await db.runTransaction(async (t) => {
    const ref = KISILER().doc(uid), s = await t.get(ref), c = (s.get('bildirim') || {}).cihaz || {}, g = [];
    sil.forEach(([k, v]) => { if (c[k] && c[k].j === v.j) g.push(new admin.firestore.FieldPath('bildirim', 'cihaz', k), admin.firestore.FieldValue.delete()); });
    if (g.length) t.update(ref, ...g);
  });
  return r.successCount;
}

/** Kişilere bildirim: kapattıysa gitmez, vakti değilse bekletilir. */
async function gonder(uidler, bildirim) {
  const U = [...new Set((uidler || []).map(String).filter((u) => /^[A-Za-z0-9_-]{1,128}$/.test(u)))].slice(0, 500);
  if (!U.length) return;
  const S = await db.getAll(...U.map((u) => KISILER().doc(u)), { fieldMask: ['role', 'bildirim'] });
  await Promise.all([gecmiseYaz(S, bildirim), gonderAcilanlara(S, bildirim)]);
}
const GECMIS = (uid) => db.collection('bildirimGecmis').doc(uid);
const satir = (b, t) => ({ u: b.tur, b: kisa(b.baslik, 100), m: kisa(b.metin, 300), t, e: String(b.etiket || b.tur).slice(0, 100) });
async function gecmiseYaz(S, bildirim) {
  const x = satir(bildirim, Date.now());
  const sonuc = await Promise.allSettled(S.filter((s) => s.exists).map((s) => db.runTransaction(async (t) => {
    const ref = GECMIS(s.id), y = await t.get(ref);
    t.set(ref, { l: gecmisDuzen([x, ...((y.exists && y.get('l')) || [])], x.t) }, { merge: true });
  })));
  sonuc.forEach((r) => { if (r.status === 'rejected') console.error('bildirim geçmişi', r.reason); });
}
async function gonderAcilanlara(S, bildirim) {
  const simdi = Date.now();
  const sonuc = await Promise.allSettled(S.map(async (s) => {
    const a = s.exists && s.get('bildirim');
    if (!a || a.acik !== true || (a.kapali || []).includes(bildirim.tur)) return;
    const t = neZaman(bildirim.tur, vakitDuzen(a.vakit, s.get('role')), simdi);
    if (t <= simdi) return void await ilet(s.id, bildirim, a.cihaz);
    await db.collection('bildirimKuyruk').add({ uid: s.id, vakit: t, t: simdi, tur: bildirim.tur, baslik: kisa(bildirim.baslik, 100), metin: String(bildirim.metin || '').slice(0, 300), etiket: String(bildirim.etiket || '') });
  }));
  sonuc.forEach((r) => { if (r.status === 'rejected') console.error('bildirim', r.reason); });
}
async function yoneticiler() { return (await KISILER().where('role', '==', 'admin').select('role').get()).docs.map((d) => d.id); }

/** Öğrenci bu öğretmenin onaylı öğrencisi mi? Olmayana bildirim gitmez: iki yönde de istenmeyen ileti önlenir. */
async function bagliOlanlar(ogretmen, ogrenciler) {
  const U = [...new Set((ogrenciler || []).map(String).filter((u) => /^[A-Za-z0-9_-]{1,128}$/.test(u)))].slice(0, 400);
  if (!U.length || !ogretmen) return [];
  const C = db.collection('ogrenciBaglari');
  const S = await db.getAll(...U.map((u) => C.doc(u + '__' + ogretmen)), ...U.map((u) => C.doc(u)));      // eski kayıtların kimliği yalnız öğrencidir
  const tamam = new Set(S.filter((s) => s.exists && s.get('durum') === 'onayli' && s.get('ogretmenUid') === ogretmen).map((s) => s.id.split('__')[0]));
  return U.filter((u) => tamam.has(u));
}
const veri = (o) => (o.data && o.data.data()) || {};

/* ---------------------------------------------------------------- metinler: hem yeni bildirim hem geçmişin ilk doldurulması buradan */
const YAZ = {
  kayit: (v, id) => v.role !== 'teacher' || v.ogretmenOnay === undefined ? null :
    { tur: 'kayit', baslik: 'Yeni öğretmen kaydı', metin: kisa(v.name || v.ad || v.email || 'Yeni öğretmen', 80) + (v.ogretmenOnay === 'bekliyor' ? ' onayını bekliyor.' : ''), etiket: 'kayit:' + id },
  siparis: (v, id) => {
    const destek = v.tur === 'destek', tl = Number(v.tutar) > 0 ? ' · ' + Math.round(v.tutar) + ' TL' : '';
    return { tur: destek ? 'destek' : 'siparis', baslik: destek ? 'Yeni destek bildirimi' : 'Yeni sipariş', metin: kisa(v.name || v.email || 'Bir kullanıcı', 60) + tl + '.' + (siparisBekliyor(v) ? ' Onayını bekliyor.' : ''), etiket: 'siparis:' + id };
  },
  yanit: (v) => ({ tur: 'yanit', baslik: 'Kidef Arapça’dan mesajın var', metin: kisa(v.text, 200), etiket: 'yanit' }),
  iletisim: (v, id) => v.from !== 'user' || v.kategori === 'Mağaza' ? null :                // mağaza siparişi kendi bildirimiyle gelir
    { tur: 'iletisim', baslik: v.tur === 'kitapHata' ? 'Kitapta hata bildirimi' : 'Yeni mesaj', metin: kisa(v.ad || v.email || 'Bir kullanıcı', 50) + ': ' + kisa(v.text, 200), etiket: 'mesaj:' + id },
  istek: (v, id) => ({ tur: 'istek', baslik: 'Yeni öğrenci isteği', metin: kisa(v.ad || v.email || 'Bir öğrenci', 60) + ' sınıfına katılmak istiyor' + (v.onerilenAd || v.sinifAd ? ' (' + kisa(v.onerilenAd || v.sinifAd, 40) + ')' : '') + '.', etiket: 'istek:' + id }),
  ogrmesaj: (v) => ({ tur: 'ogrmesaj', baslik: 'Öğrencinden mesaj', metin: kisa(v.ad || 'Öğrenci', 50) + ': ' + kisa(v.metin, 200), etiket: 'ogrmesaj:' + v.ogrenciUid }),
  gorev: (v, id) => {
    const son = Number(v.sonTarih) || 0;
    return { tur: 'gorev', baslik: v.tur === 'sinav' ? 'Yeni sınav' : 'Yeni ödev',
      metin: kisa(v.baslik || 'Öğretmenin görev gönderdi', 100) + (son ? ' · Son gün: ' + new Date(son).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' }) : ''), etiket: 'gorev:' + id };
  },
  sonuc: (v, id, gorevAd, n, ad) => {
    const is = v.tur === 'sure' ? 'başladı' : 'tamamladı';                 // süreli çalışmada kayıt ilk oturumda açılır
    return { tur: 'sonuc', baslik: kisa(gorevAd || 'Ödev', 80), metin: n > 1 ? n + ' öğrenci ' + is + ', en son ' + ad + '.' : ad + ' ' + is + '.', etiket: 'sonuc:' + id };
  },
  not: (v, id) => ({ tur: 'not', baslik: 'Sınavın değerlendirildi', metin: 'Notun: ' + kisa(v.puan, 10), etiket: 'not:' + id }),
  sinifduyuru: (v, id) => ({ tur: 'sinifduyuru', baslik: kisa(v.baslik || 'Öğretmeninden duyuru', 80), metin: kisa(v.metin, 300), etiket: 'sinif:' + id })
};
const siparisBekliyor = (v) => v.durum === 'bekliyor' || v.status === 'pending';      // öbürleri yöneticinin kendi yazdığı defter kayıtları

/* ---------------------------------------------------------------- yöneticiye */
exports.bildirimKayit = onDocumentCreated('kullanicilar/{uid}', async (o) => {
  const v = veri(o);
  if (v.role !== 'teacher' || v.ogretmenOnay !== 'bekliyor') return;
  await gonder(await yoneticiler(), YAZ.kayit(v, o.params.uid));
});

exports.bildirimSiparis = onDocumentCreated('siparisler/{id}', async (o) => {
  const v = veri(o);
  if (siparisBekliyor(v)) await gonder(await yoneticiler(), YAZ.siparis(v, o.params.id));
});

exports.bildirimMesaj = onDocumentCreated('mesajlar/{id}', async (o) => {
  const v = veri(o);
  if (v.from === 'admin') return gonder([v.uid], YAZ.yanit(v));
  const b = YAZ.iletisim(v, o.params.id);
  if (b) await gonder(await yoneticiler(), b);
});

/* ---------------------------------------------------------------- öğretmene ve öğrenciye */
exports.bildirimBag = onDocumentWritten('ogrenciBaglari/{id}', async (o) => {
  const once = (o.data.before.exists && o.data.before.data()) || {}, v = (o.data.after.exists && o.data.after.data()) || null;
  if (!v || once.durum === v.durum) return;
  if (v.durum === 'bekliyor') {
    await gonder([v.ogretmenUid], YAZ.istek(v, o.params.id));
  } else if (v.durum === 'onayli' && once.durum === 'bekliyor') {
    await gonder([v.uid], { tur: 'onay', baslik: 'Öğretmenin seni onayladı', metin: 'Artık ' + kisa(v.ogretmenAd || 'öğretmenin', 60) + ' ile aynı sınıftasın.', etiket: 'onay:' + o.params.id });
  }
});

exports.bildirimOgrenciMesaj = onDocumentCreated('ogrenciMesaj/{id}', async (o) => {
  const v = veri(o);
  if (!(await bagliOlanlar(v.ogretmenUid, [v.ogrenciUid])).length) return;
  await gonder([v.ogretmenUid], YAZ.ogrmesaj(v));
});

exports.bildirimGorev = onDocumentCreated('gorevler/{id}', async (o) => {
  const v = veri(o);
  if (v.aktif === false) return;
  await gonder(await bagliOlanlar(v.ogretmenUid, v.uids), YAZ.gorev(v, o.params.id));
});

/* Aynı ödevin sonuçları telefonda tek bildirimde birikir (etiket aynı); her öğrencide yeniden ses çıkmaz. */
exports.bildirimSonuc = onDocumentCreated('gorevSonuc/{id}', async (o) => {
  const v = veri(o), ogt = v.ogretmenUid, gid = String(v.gorevId || o.params.id.slice(0, o.params.id.lastIndexOf('_')));
  if (!gid || !(await bagliOlanlar(ogt, [v.ogrenciUid])).length) return;
  const [g, say, kisi] = await Promise.all([db.collection('gorevler').doc(gid).get(), db.collection('gorevSonuc').where('gorevId', '==', gid).count().get(), KISILER().doc(String(v.ogrenciUid)).get()]);
  if (!g.exists || g.get('ogretmenUid') !== ogt) return;
  await gonder([ogt], YAZ.sonuc(v, gid, g.get('baslik'), say.data().count, kisa(v.ad || v.ogrenciAd || kisi.get('name') || 'Bir öğrenci', 50)));
});

exports.bildirimNot = onDocumentWritten('sinavNot/{id}', async (o) => {
  const once = o.data.before.exists ? o.data.before.data() : null, v = o.data.after.exists ? o.data.after.data() : null;
  if (!v || v.bekleyen || (once && !once.bekleyen)) return;                // açık uçlular puanlanınca, bir kez
  await gonder(await bagliOlanlar(v.ogretmenUid, [v.ogrenciUid]), YAZ.not(v, o.params.id));
});

exports.bildirimSinif = onDocumentCreated('sinifMesajlari/{id}', async (o) => {
  const v = veri(o);
  await gonder(await bagliOlanlar(v.ogretmenUid, v.uids), YAZ.sinifduyuru(v, o.params.id));
});

exports.bildirimMeydan = onDocumentCreated('meydan/{id}', async (o) => {
  const v = veri(o), kim = (v.adlar || {})[v.kimden] || 'Bir arkadaşın';
  await gonder([v.kime], { tur: 'meydan', baslik: kisa(kim, 50) + ' sana meydan okudu', metin: kisa(v.oyunAd || '', 80), etiket: 'meydan:' + o.params.id });
});

/* Çağrı bağlantı kopunca silinip yeniden yazılır: aynı ders için 10 dakikada bir bildirim. Kural yalnız öğretmene yazdırır. */
exports.bildirimCanli = onValueCreated({ ref: '/canliCagri/{uid}', instance: 'kidefarapca-98f9c-default-rtdb' }, async (o) => {
  const v = o.data.val() || {}, uid = o.params.uid, ref = db.collection('bildirimDurum').doc('canli_' + uid), simdi = Date.now();
  if (!/^ders_[A-Za-z0-9]{1,64}$/.test(String(v.oda || ''))) return;
  const yeni = await db.runTransaction(async (t) => {
    const s = await t.get(ref);
    if (s.exists && s.get('oda') === v.oda && simdi - s.get('t') < 10 * DK) return false;
    t.set(ref, { oda: v.oda, t: simdi });
    return true;
  });
  if (yeni) await gonder([uid], { tur: 'canli', baslik: 'Canlı ders başlıyor', metin: kisa(v.ad || 'Öğretmenin', 50) + ' seni canlı derse çağırıyor.', etiket: 'canli' });
});

/* ---------------------------------------------------------------- vakti gelenler */
async function kuyrukBosalt(simdi) {
  const S = await db.collection('bildirimKuyruk').where('vakit', '<=', simdi).orderBy('vakit').limit(400).get();
  if (S.empty) return;
  const G = new Map();
  S.docs.forEach((d) => { const u = d.get('uid'); if (!G.has(u)) G.set(u, []); G.get(u).push(d); });
  await Promise.allSettled([...G].map(async ([uid, D]) => {
    const kisi = await KISILER().doc(uid).get(), a = (kisi.exists && kisi.get('bildirim')) || {};
    /* önce silinir: gönderim yarıda kalırsa aynı bildirim iki kez gelmesin */
    const w = db.batch(); D.forEach((d) => w.delete(d.ref)); await w.commit();
    const L = new Map();
    D.map((d) => d.data()).sort((x, y) => x.t - y.t).filter((x) => !(a.kapali || []).includes(x.tur)).forEach((x) => { L.delete(x.etiket); L.set(x.etiket, x); });      // aynı ödevin sonuçları tek satır
    if (a.acik === true && L.size) await ilet(uid, topla([...L.values()]), a.cihaz);
  })).then((r) => r.forEach((x) => { if (x.status === 'rejected') console.error('kuyruk', x.reason); }));
}

/* Sitedeki «Sınıfta Yeni»nin en üst kaydı değişince öğretmenlere ve yöneticiye gider; ayrıca bir işlem gerekmez. */
async function duyuruBak() {
  const y = await fetch(SITE + 'sistem/siniftayeni.js?b=' + Date.now(), { signal: AbortSignal.timeout(20000) });
  const d = y.ok ? ilkDuyuru(await y.text()) : null;
  if (!d) { console.warn('duyuru okunamadı', y.status); return; }
  const ref = db.collection('bildirimDurum').doc('duyuru'), imza = d.t + '|' + d.b;
  const yeni = await db.runTransaction(async (t) => {
    const s = await t.get(ref), G = (s.exists && s.get('gorulen')) || [];
    if (G.includes(imza)) return false;
    t.set(ref, { gorulen: [imza, ...G].slice(0, 30), t: Date.now() });
    return s.exists && d.t >= G[0].slice(0, 10);                           // ilk çalışmada eski duyuru gönderilmez; üstteki silinince alttaki de
  });
  if (!yeni) return;
  const S = await KISILER().where('bildirim.acik', '==', true).select('role', 'ogretmenOnay', 'bildirim').get();
  await gonderAcilanlara(S.docs.filter((s) => s.get('role') === 'admin' || s.get('role') === 'teacher' && !['bekliyor', 'reddedildi'].includes(s.get('ogretmenOnay'))),
    { tur: 'duyuru', baslik: d.b, metin: kisa(d.m, 300), etiket: 'duyuru' });
}

/* Son günü yarın olan ve bitirilmemiş ödevler: her gün 17:00 */
async function sonGun(simdi) {
  const yarin = gunBasi(simdi) + GUN;
  const S = await db.collection('gorevler').where('sonTarih', '>=', yarin).where('sonTarih', '<', yarin + GUN).get();
  for (const g of S.docs) {
    const v = g.data();
    if (v.aktif === false) continue;
    const U = await bagliOlanlar(v.ogretmenUid, v.uids);
    if (!U.length) continue;
    const R = await db.getAll(...U.map((u) => db.collection('gorevSonuc').doc(g.id + '_' + u)), { fieldMask: ['ogrenciUid'] });
    await gonder(U.filter((u, i) => !R[i].exists), { tur: 'songun', baslik: 'Yarın son gün', metin: kisa(v.baslik || 'Ödevin', 100) + ' seni bekliyor.', etiket: 'songun:' + g.id });
  }
}

exports.bildirimVakti = onSchedule({ schedule: 'every 5 minutes', timeZone: 'Europe/Istanbul', timeoutSeconds: 240, maxInstances: 1 }, async (o) => {
  const simdi = Date.now(), d = Math.floor((simdi - gunBasi(simdi)) / DK);
  await kuyrukBosalt(simdi);
  if (d % 15 < 5) await duyuruBak().catch((e) => console.error('duyuru', e));
  if (d >= 1020 && d < 1080) {
    const ref = db.collection('bildirimDurum').doc('songun'), gun = gunBasi(simdi), s = await ref.get();
    if (!s.exists || s.get('gun') !== gun) { await ref.set({ gun }); await sonGun(simdi); }
  }
});

/* ---------------------------------------------------------------- «Dene» düğmesi: 10 saniye sonra gelir, ekran kapatılıp denenebilsin */
const SON = new Map();
exports.bildirimDene = onCall({ timeoutSeconds: 30 }, async (istek) => {
  const a = istek.auth;
  if (!a || (a.token.firebase || {}).sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Önce giriş yapmalısın.');
  if (Date.now() - (SON.get(a.uid) || 0) < 10000) throw new HttpsError('resource-exhausted', 'Biraz bekleyip yeniden dene.');
  if (SON.size > 1000) SON.clear();
  SON.set(a.uid, Date.now());
  const s = await KISILER().doc(a.uid).get(), b = (s.exists && s.get('bildirim')) || {};
  if (!Object.keys(b.cihaz || {}).length) throw new HttpsError('failed-precondition', 'Bildirim alacak telefon yok. Android uygulamasını açıp bu hesapla gir.');
  await new Promise((r) => setTimeout(r, 10000));
  return { giden: await ilet(a.uid, { tur: 'deneme', baslik: 'Bildirimler çalışıyor', metin: 'Bu bir deneme bildirimidir.', etiket: 'deneme' }, b.cihaz) };
});

/* ---------------------------------------------------------------- bildirim merkezi */
/* Geçmiş ilk açılışta boş olmasın: son 30 günün kayıtlarından bir kez doldurulur. Sorgular tek alanlıdır (bileşik dizin gerekmez);
   biri olmazsa öbürleri yine gelir. */
async function gecmisDoldur(uid, rol, simdi) {
  const bas = simdi - 30 * GUN, B = [], an = (d) => d.createTime.toMillis();
  const al = async (is) => { try { await is(); } catch (e) { console.warn('geçmiş doldurma', e && e.message); } };
  const ekle = (D, yaz) => D.forEach((d) => { const b = an(d) >= bas && yaz(d.data(), d.id); if (b) B.push(satir(b, an(d))); });
  const sor = async (ad, ...k) => (await db.collection(ad).where(...k).limit(300).get()).docs;
  const yeniler = async (ad) => (await db.collection(ad).where('createdAt', '>=', new Date(bas)).orderBy('createdAt', 'desc').limit(150).get()).docs;
  const is = [al(async () => ekle(await sor('mesajlar', 'uid', '==', uid), (v) => v.from === 'admin' && YAZ.yanit(v)))];
  if (rol === 'admin') is.push(
    al(async () => ekle(await yeniler('kullanicilar'), YAZ.kayit)),
    al(async () => ekle(await yeniler('siparisler'), (v, id) => (v.tur === 'destek' || siparisBekliyor(v)) && YAZ.siparis(v, id))),
    al(async () => ekle(await yeniler('mesajlar'), YAZ.iletisim)));
  if (rol === 'admin' || rol === 'teacher') is.push(
    al(async () => ekle(await sor('ogrenciBaglari', 'ogretmenUid', '==', uid), (v, id) => v.durum === 'bekliyor' && YAZ.istek(v, id))),
    al(async () => ekle(await sor('ogrenciMesaj', 'ogretmenUid', '==', uid), YAZ.ogrmesaj)),
    al(async () => {
      const G = (await sor('gorevler', 'ogretmenUid', '==', uid)).filter((d) => an(d) >= bas).sort((a, b) => an(b) - an(a)).slice(0, 20);
      await Promise.all(G.map((g) => al(async () => {
        const R = (await sor('gorevSonuc', 'gorevId', '==', g.id)).sort((a, b) => an(b) - an(a)), v = R.length && R[0].data();
        if (!v) return;
        const kisi = v.ad || v.ogrenciAd ? null : await KISILER().doc(String(v.ogrenciUid)).get();
        B.push(satir(YAZ.sonuc(v, g.id, g.get('baslik'), R.length, kisa(v.ad || v.ogrenciAd || (kisi && kisi.get('name')) || 'Bir öğrenci', 50)), an(R[0])));
      })));
    }));
  if (rol !== 'admin' && rol !== 'teacher') {
    const bag = new Map(), benim = async (ogt) => { if (!bag.has(ogt)) bag.set(ogt, bagliOlanlar(ogt, [uid])); return (await bag.get(ogt)).length > 0; };
    const bagli = async (D) => { const T = await Promise.all(D.map((d) => benim(d.get('ogretmenUid')))); return D.filter((d, i) => T[i]); };
    is.push(
      al(async () => ekle(await bagli(await sor('gorevler', 'uids', 'array-contains', uid)), (v, id) => v.aktif !== false && YAZ.gorev(v, id))),
      al(async () => ekle(await bagli(await sor('sinifMesajlari', 'uids', 'array-contains', uid)), YAZ.sinifduyuru)),
      al(async () => ekle(await bagli(await sor('sinavNot', 'ogrenciUid', '==', uid)), (v, id) => !v.bekleyen && YAZ.not(v, id))));
  }
  await Promise.all(is);
  return B;
}

/* { goruldu: true } hepsini görüldü sayar; duyuru: sitedeki en üst duyurunun imzası (tarih|başlık) */
exports.bildirimGecmisi = onCall({ timeoutSeconds: 60 }, async (istek) => {
  const a = istek.auth, v = istek.data || {};
  if (!a || (a.token.firebase || {}).sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated', 'Önce giriş yapmalısın.');
  const simdi = Date.now(), ref = GECMIS(a.uid), duyuru = typeof v.duyuru === 'string' ? v.duyuru.slice(0, 200) : '', s = await ref.get();
  let y = (s.exists && s.data()) || {};
  if (!y.dolu) {
    const k = await KISILER().doc(a.uid).get();
    if (!k.exists) return { l: [], g: 0, d: duyuru };
    const eski = await gecmisDoldur(a.uid, k.get('role'), simdi);
    y = await db.runTransaction(async (t) => {
      const s2 = await t.get(ref), o = (s2.exists && s2.data()) || {}, L = o.l || [];
      if (o.dolu) return o;
      /* geçmiş yazılmaya başladıktan sonrakiler zaten listede */
      const ilk = L.length ? Math.min(...L.map((x) => x.t)) - DK : Infinity, n = { l: gecmisDuzen([...L, ...eski.filter((x) => x.t < ilk)], simdi), g: L.length ? ilk : simdi, d: duyuru, dolu: true };
      t.set(ref, n);
      return n;
    });
  }
  if (v.goruldu === true) { y.g = simdi; if (duyuru) y.d = duyuru; await ref.set({ g: y.g, d: y.d || '' }, { merge: true }); }
  return { l: gecmisDuzen(y.l || [], simdi), g: y.g || 0, d: y.d || '' };
});

exports._ic = { kuyrukBosalt, duyuruBak, sonGun, gonder, bagliOlanlar };
