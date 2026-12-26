/* ======================================================================
   KIDEF · KAREKODLA GİRİŞ  —  Cloud Functions (Blaze)
   ----------------------------------------------------------------------
   NEDEN GEREKLİ
   Öğretmen akıllı tahtada şifresini herkesin önünde yazmak zorunda
   kalmasın: tahtada bir karekod çıkar, öğretmen kendi telefonundan
   okutup "Onayla" der, tahta o hesapla açılır.

   Bu iş SUNUCUSUZ yapılamaz: başka bir cihazı oturum açtırmanın tek
   güvenli yolu Firebase Admin SDK'nın ürettiği "custom token"dır ve
   Admin SDK yalnız sunucuda çalışır. Bu yüzden Blaze planı gerekir.

   AKIŞ
   1) Tahta  : qrOturumBaslat()  -> {oturumId, gizli, dogrulama}
               Karekoda YALNIZ oturumId yazılır. "gizli" tahtadan hiç
               çıkmaz; karekodu fotoğraflayan biri jetonu alamaz.
   2) Telefon: karekoddaki bağlantı index.html?qr=<oturumId> açar.
               qrOturumBilgi() ile isteğin hangi cihazdan geldiğini ve
               4 haneli doğrulama kodunu görür (tahtadakiyle aynı olmalı).
   3) Telefon: qrOturumOnayla({oturumId, karar:'onay'})
   4) Tahta  : qrOturumSor({oturumId, gizli}) -> onaylandıysa TEK KULLANIMLIK
               custom token döner; tahta signInWithCustomToken ile girer.

   GÜVENLİK
   - Oturum 2 dakika yaşar, tek kullanımlıktır.
   - Jeton Firestore'a HİÇ yazılmaz; yalnız doğru "gizli"yi gönderen
     tahtaya, tek seferde, doğrudan döner.
   - "gizli" veritabanında düz değil SHA-256 özeti olarak durur.
   - 4 haneli doğrulama kodu iki ekranda da görünür: öğretmen başkasının
     karekodunu onaylamasın diye.
   - qrGirisleri koleksiyonuna istemciler ERİŞEMEZ (bkz. README).
   ====================================================================== */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();

/* Bölge: istemci de AYNI bölgeyi çağırmalı (hesap/qrgiris.js -> QR_BOLGE). */
setGlobalOptions({ region: 'europe-west1', maxInstances: 10 });

const KOLEKSIYON = 'qrGirisleri';
const OMUR_MS = 120000;                                   // 2 dakika
const HARFLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';       // karışan harfler yok

/* ---------------------------------------------------------------- yardımcı */
function rastgele(n) {
  const b = crypto.randomBytes(n);
  let s = '';
  for (let i = 0; i < n; i++) s += HARFLER[b[i] % HARFLER.length];
  return s;
}
function ozet(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}
/* Zamanlama saldırısına kapalı karşılaştırma */
function esitMi(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}
function cihazOzeti(ua) {
  const s = String(ua || '');
  let tarayici = 'Tarayıcı';
  if (/Edg\//.test(s)) tarayici = 'Edge';
  else if (/OPR\//.test(s)) tarayici = 'Opera';
  else if (/Chrome\//.test(s)) tarayici = 'Chrome';
  else if (/Firefox\//.test(s)) tarayici = 'Firefox';
  else if (/Safari\//.test(s)) tarayici = 'Safari';
  let sistem = '';
  if (/Windows/.test(s)) sistem = 'Windows';
  else if (/Android/.test(s)) sistem = 'Android';
  else if (/iPhone|iPad|iOS/.test(s)) sistem = 'iOS';
  else if (/Mac OS X/.test(s)) sistem = 'macOS';
  else if (/Linux/.test(s)) sistem = 'Linux';
  return (tarayici + (sistem ? ' · ' + sistem : '')).slice(0, 40);
}
function kimlik(id) {
  const s = String(id || '');
  if (!/^[A-Z0-9]{6,32}$/.test(s)) throw new HttpsError('invalid-argument', 'Oturum kimliği geçersiz.');
  return s;
}
/* Süresi geçmiş kaydı okurken temizle (ayrıca Firestore TTL önerilir). */
async function suresiGectiyseSil(ref, veri) {
  const bit = veri && veri.sonKullanma ? veri.sonKullanma.toMillis() : 0;
  if (bit && bit < Date.now()) { try { await ref.delete(); } catch (e) { } return true; }
  return false;
}

/* Kaba kötüye kullanım freni: aynı örnek (instance) üzerinden gelen
   IP'ye dakikada 12 oturumdan fazlası verilmez. Kalıcı koruma için
   README'deki App Check adımı önerilir. */
const SAYAC = new Map();
function frenGec(ip) {
  const simdi = Date.now();
  const kayit = SAYAC.get(ip) || { n: 0, sifirla: simdi + 60000 };
  if (simdi > kayit.sifirla) { kayit.n = 0; kayit.sifirla = simdi + 60000; }
  kayit.n++;
  SAYAC.set(ip, kayit);
  if (SAYAC.size > 5000) SAYAC.clear();
  return kayit.n <= 12;
}

/* Gerçek hesap şartı (15.12.2026): misafir (anonim) kimlik bilgi yarışması
   içindir; sitenin açık anahtarıyla herkes alabilir. Canlı ders (SFU/TURN)
   ve karekod onayı yalnız gerçek hesaba açık — yoksa yabancılar Cloudflare
   kotasını bizim hesabımızdan harcayabilirdi. */
function gercekHesap(istek, mesaj) {
  const a = istek.auth;
  if (!a || !a.uid) throw new HttpsError('unauthenticated', mesaj || 'Giriş gerekli.');
  const saglayici = a.token && a.token.firebase && a.token.firebase.sign_in_provider;
  if (saglayici === 'anonymous') throw new HttpsError('permission-denied', 'Bu işlem için hesabınla giriş yapmalısın.');
}

/* ============================================================ 1) BAŞLAT
   Kimlik doğrulaması İSTEMEZ: tahta henüz kimse değil. */
exports.qrOturumBaslat = onCall(async (istek) => {
  const ham = istek.rawRequest || {};
  const ip = String((ham.headers && (ham.headers['x-forwarded-for'] || '')) || ham.ip || '').split(',')[0].trim() || 'bilinmiyor';
  if (!frenGec(ip)) throw new HttpsError('resource-exhausted', 'Çok fazla deneme. Biraz bekleyin.');

  const oturumId = rastgele(10);
  const gizli = rastgele(24);
  const dogrulama = rastgele(4);
  const simdi = Date.now();

  await db.collection(KOLEKSIYON).doc(oturumId).set({
    durum: 'bekliyor',
    gizliOzet: ozet(gizli),
    dogrulama: dogrulama,
    cihaz: cihazOzeti(ham.headers && ham.headers['user-agent']),
    olusma: admin.firestore.Timestamp.fromMillis(simdi),
    sonKullanma: admin.firestore.Timestamp.fromMillis(simdi + OMUR_MS)
  });

  return { oturumId, gizli, dogrulama, omurSn: Math.round(OMUR_MS / 1000) };
});

/* ====================================================== 2) TELEFONA BİLGİ
   Onay ekranında "hangi cihaz, hangi kod, ne kadar süre kaldı". */
exports.qrOturumBilgi = onCall(async (istek) => {
  if (!istek.auth) throw new HttpsError('unauthenticated', 'Önce giriş yapmalısın.');
  const id = kimlik(istek.data && istek.data.oturumId);
  const ref = db.collection(KOLEKSIYON).doc(id);
  const anlik = await ref.get();
  if (!anlik.exists) throw new HttpsError('not-found', 'Karekod geçersiz ya da süresi dolmuş.');
  const v = anlik.data();
  if (await suresiGectiyseSil(ref, v)) throw new HttpsError('deadline-exceeded', 'Karekodun süresi doldu.');
  return {
    durum: v.durum,
    cihaz: v.cihaz || '',
    dogrulama: v.dogrulama || '',
    kalanSn: Math.max(0, Math.round((v.sonKullanma.toMillis() - Date.now()) / 1000))
  };
});

/* =========================================================== 3) ONAY/RET */
exports.qrOturumOnayla = onCall(async (istek) => {
  gercekHesap(istek, 'Önce giriş yapmalısın.');
  const id = kimlik(istek.data && istek.data.oturumId);
  const karar = (istek.data && istek.data.karar) === 'ret' ? 'ret' : 'onay';
  const ref = db.collection(KOLEKSIYON).doc(id);

  const sonuc = await db.runTransaction(async (t) => {
    const anlik = await t.get(ref);
    if (!anlik.exists) throw new HttpsError('not-found', 'Karekod geçersiz ya da süresi dolmuş.');
    const v = anlik.data();
    if (v.sonKullanma.toMillis() < Date.now()) throw new HttpsError('deadline-exceeded', 'Karekodun süresi doldu.');
    if (v.durum !== 'bekliyor') throw new HttpsError('failed-precondition', 'Bu karekod zaten kullanıldı.');

    if (karar === 'ret') {
      t.update(ref, { durum: 'reddedildi', kararZamani: admin.firestore.FieldValue.serverTimestamp() });
      return { durum: 'reddedildi' };
    }
    t.update(ref, {
      durum: 'onayli',
      uid: istek.auth.uid,
      onayEposta: (istek.auth.token && istek.auth.token.email) || '',
      onayAd: (istek.auth.token && istek.auth.token.name) || '',
      kararZamani: admin.firestore.FieldValue.serverTimestamp()
    });
    return { durum: 'onayli' };
  });

  return sonuc;
});

/* ================================================= 4) TAHTA SORAR / JETON
   Kimlik doğrulaması istemez ama "gizli"yi bilmek zorundadır.
   Onaylıysa custom token TEK KEZ döner ve oturum kapanır. */
exports.qrOturumSor = onCall(async (istek) => {
  const id = kimlik(istek.data && istek.data.oturumId);
  const gizli = String((istek.data && istek.data.gizli) || '');
  const ref = db.collection(KOLEKSIYON).doc(id);
  const anlik = await ref.get();
  if (!anlik.exists) return { durum: 'yok' };

  const v = anlik.data();
  if (!esitMi(ozet(gizli), v.gizliOzet)) throw new HttpsError('permission-denied', 'Bu oturum bu cihaza ait değil.');
  if (await suresiGectiyseSil(ref, v)) return { durum: 'suredoldu' };

  const kalanSn = Math.max(0, Math.round((v.sonKullanma.toMillis() - Date.now()) / 1000));
  if (v.durum !== 'onayli') return { durum: v.durum, kalanSn };

  /* Onaylı: jetonu üret, kaydı hemen kapat (tek kullanım).
     DIKKAT: createCustomToken, Cloud Functions 2. nesilde anahtar dosyası
     olmadığı için IAM "signBlob" çağrısı yapar. Çalıştığı servis hesabına
     "Service Account Token Creator" rolü verilmemişse burası patlar ve
     tahta sonsuza kadar "onay bekleniyor"da kalırdı. Hata artık yutulmuyor,
     nedeni istemciye AÇIKÇA dönüyor. */
  let jeton;
  try {
    jeton = await admin.auth().createCustomToken(v.uid);
  } catch (e) {
    console.error('createCustomToken basarisiz', e);
    const ayrinti = (e && e.message) ? String(e.message).slice(0, 300) : String(e);
    throw new HttpsError('internal',
      'Giriş jetonu üretilemedi. Sunucu hesabına “Service Account Token Creator” ' +
      'yetkisi verilmemiş olabilir. Sunucu mesajı: ' + ayrinti);
  }
  await ref.update({ durum: 'kullanildi', kullanimZamani: admin.firestore.FieldValue.serverTimestamp() });
  return { durum: 'onayli', jeton, ad: v.onayAd || '', eposta: v.onayEposta || '' };
});

/* ======================================================================
   HESAP YARDIMI — ŞİFRE BAĞLANTISI (04.11.2026) · E-POSTA DÜZELTME
   ----------------------------------------------------------------------
   Yönetici: bir öğretmene «Şifremi unuttum» e-postası (Hotmail) spam dahil
   hiç ulaşmıyor. Firebase'in kendi gönderdiği ileti bazı sağlayıcılarda
   (Hotmail/Outlook, okul adresleri) sessizce siliniyor. Yönetici panelinde
   öğretmen penceresi → «Hesap · şifre» (hesap/hesapyardim.js):
     sifreBaglantisi({uid})       şifre yenileme bağlantısı üretir (1 saat
                                  geçerli, tek kullanımlık); yönetici
                                  WhatsApp'tan ya da kendi e-postasından
                                  gönderir. Bağlantı hiçbir yere yazılmaz.
     epostaDuzelt({uid, email})   kayıtta yanlış yazılmış giriş e-postasını
                                  düzeltir (Authentication + kullanicilar);
                                  şifre ve veriler aynı kalır.
   İkisi de YALNIZ yöneticiye açık: çağıranın kullanicilar belgesinde
   role == 'admin' olmalı (Firestore kurallarındaki isAdmin() ile aynı).
   Yükleme — yalnız bu iki işlev; kurallara ve öbür işlevlere dokunmaz:
     firebase deploy --only functions:sifreBaglantisi,functions:epostaDuzelt
   (GitHub klasöründeki fonksiyon-yukle.command bunu yapar.)
   ====================================================================== */
async function yoneticiDenetle(istek) {
  const a = istek.auth;
  if (!a || !a.uid) throw new HttpsError('unauthenticated', 'Önce yönetici hesabıyla giriş yapmalısın.');
  const saglayici = a.token && a.token.firebase && a.token.firebase.sign_in_provider;
  if (saglayici === 'anonymous') throw new HttpsError('permission-denied', 'Bu işlem yalnız yöneticiye açık.');
  const b = await db.collection('kullanicilar').doc(a.uid).get();
  if (!b.exists || (b.data() || {}).role !== 'admin') {
    throw new HttpsError('permission-denied', 'Bu işlem yalnız yöneticiye açık.');
  }
}
function hedefKimlik(v) {
  const s = String(v || '');
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(s)) throw new HttpsError('invalid-argument', 'Kullanıcı kimliği geçersiz.');
  return s;
}
function kisaHata(e) { return String((e && e.message) || e).slice(0, 200); }
async function girisHesabi(uid) {
  try {
    return await admin.auth().getUser(uid);
  } catch (e) {
    if (e && e.code === 'auth/user-not-found') {
      throw new HttpsError('not-found', 'Bu kişinin giriş hesabı yok (Firebase Authentication\'da bulunamadı).');
    }
    throw new HttpsError('internal', 'Giriş hesabı okunamadı: ' + kisaHata(e));
  }
}

exports.sifreBaglantisi = onCall(async (istek) => {
  await yoneticiDenetle(istek);
  const uid = hedefKimlik(istek.data && istek.data.uid);
  const k = await girisHesabi(uid);
  if (!k.email) throw new HttpsError('failed-precondition', 'Bu hesabın e-postası yok; şifre bağlantısı üretilemez.');
  let link;
  try {
    link = await admin.auth().generatePasswordResetLink(k.email);
  } catch (e) {
    throw new HttpsError('internal', 'Bağlantı üretilemedi: ' + kisaHata(e));
  }
  /* Firebase'in şifre sayfası Türkçe açılsın */
  link = /[?&]lang=/.test(link) ? link.replace(/([?&])lang=[^&]*/, '$1lang=tr') : link + (link.indexOf('?') < 0 ? '?' : '&') + 'lang=tr';
  return {
    link,
    email: k.email,
    kapali: !!k.disabled,
    sonGiris: (k.metadata && k.metadata.lastSignInTime) || '',
    olusma: (k.metadata && k.metadata.creationTime) || '',
    omurDk: 60
  };
});

exports.epostaDuzelt = onCall(async (istek) => {
  await yoneticiDenetle(istek);
  const uid = hedefKimlik(istek.data && istek.data.uid);
  const yeni = String((istek.data && istek.data.email) || '').trim().toLowerCase();
  if (yeni.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(yeni)) {
    throw new HttpsError('invalid-argument', 'Yeni e-posta geçersiz görünüyor; yazımını denetle.');
  }
  const k = await girisHesabi(uid);
  const eski = k.email || '';
  if (eski.toLowerCase() === yeni) return { eski, yeni, degismedi: true };
  try {
    await admin.auth().updateUser(uid, { email: yeni, emailVerified: false });
  } catch (e) {
    if (e && e.code === 'auth/email-already-exists') {
      throw new HttpsError('already-exists', 'Bu e-postayla açılmış başka bir hesap var; önce o hesabı denetle.');
    }
    if (e && e.code === 'auth/invalid-email') throw new HttpsError('invalid-argument', 'Yeni e-posta geçersiz görünüyor; yazımını denetle.');
    throw new HttpsError('internal', 'E-posta değiştirilemedi: ' + kisaHata(e));
  }
  const ref = db.collection('kullanicilar').doc(uid);
  const b = await ref.get();
  if (b.exists) {
    await ref.set({
      email: yeni,
      epostaDuzeltme: { eski, yeni, zaman: admin.firestore.FieldValue.serverTimestamp(), yonetici: istek.auth.uid }
    }, { merge: true });
  }
  return { eski, yeni, belge: b.exists };
});


/* ======================================================================
   CANLI DERS — CLOUDFLARE TURN KİMLİĞİ  (SİTE İÇİ ÇAĞRI (05.11.2026))
   ----------------------------------------------------------------------
   Birebir canlı derste (hesap/live-lesson.js) iki taraf mobil ağ / NAT
   arkasındaysa görüntü ancak bir TURN aktarıcısıyla akar. Eskiden ücretsiz
   herkese açık relay (openrelay) kullanılıyordu; güvenilmez. Artık
   Cloudflare TURN: bu işlev, giriş yapmış kullanıcıya 4 saat geçerli
   kısa ömürlü kimlik üretir. TURN anahtarı tarayıcıya hiç gitmez.
   GİZLER (turn-yukle.command sorar):  CF_TURN_KEY_ID · CF_TURN_API_TOKEN
   (Cloudflare panosu → Realtime → TURN → anahtar oluştur)
   ====================================================================== */
const { defineSecret } = require('firebase-functions/params');
const CF_TURN_KEY_ID = defineSecret('CF_TURN_KEY_ID');
const CF_TURN_API_TOKEN = defineSecret('CF_TURN_API_TOKEN');

exports.turnKimlik = onCall({ secrets: [CF_TURN_KEY_ID, CF_TURN_API_TOKEN] }, async (istek) => {
  gercekHesap(istek);
  const keyId = (CF_TURN_KEY_ID.value() || '').trim();
  const token = (CF_TURN_API_TOKEN.value() || '').trim();
  if (!keyId || !token) throw new HttpsError('failed-precondition', 'TURN anahtarı tanımlı değil (turn-yukle.command ile CF_TURN_KEY_ID ve CF_TURN_API_TOKEN gizlerini gir).');
  const ttl = 4 * 3600;
  let r;
  try {
    r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + encodeURIComponent(keyId) + '/credentials/generate-ice-servers', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl })
    });
  } catch (e) {
    throw new HttpsError('unavailable', 'Cloudflare TURN sunucusuna ulaşılamadı: ' + ((e && e.message) || e));
  }
  if (!r.ok) throw new HttpsError('internal', 'Cloudflare TURN yanıtı: HTTP ' + r.status);
  const j = await r.json();
  let L = j && j.iceServers;
  if (L && !Array.isArray(L)) L = [L];
  if (!Array.isArray(L) || !L.length) throw new HttpsError('internal', 'TURN sunucu listesi boş döndü.');
  /* 53 numaralı kapı adreslerini at (tarayıcılar engeller; trickle ICE'siz zaman aşımı yapar) */
  L = L.map((s) => Object.assign({}, s, { urls: [].concat(s.urls || []).filter((u) => !/:53(\?|$)/.test(String(u))) }))
       .filter((s) => s.urls.length);
  return { iceServers: L, ttl, t: Date.now() };
});


/* ======================================================================
   CANLI DERS — CLOUDFLARE REALTIME SFU KÖPRÜSÜ  (06.11.2026)
   ----------------------------------------------------------------------
   Yönetici: "sfu kuruyorum". Ses/görüntü eşten eşe değil Cloudflare'in
   SFU'su üzerinden akar: her katılımcı kendi oturumunu açar, izlerini
   yayınlar, öbürlerinin izlerine abone olur (hesap/canliOda.js). Bütün
   SFU istekleri Cloudflare'e BURADAN gider: uygulama gizi tarayıcıya hiç
   inmez. Giriş yapmış kullanıcı ister; işlem adı ve oturum kimliği
   denetlenir; cevap olduğu gibi döner (errorCode'u istemci okur).
   GİZLER (canli-yukle.command sorar): CF_SFU_APP_ID · CF_SFU_APP_SECRET
   (Cloudflare panosu → Realtime → SFU → uygulama: App ID + App Secret)
   İşlemler: oturum (sessions/new) · iz (tracks/new) · guncelle (tracks/update) ·
   anlas (renegotiate) · kapat (tracks/close) · durum (session)
   ====================================================================== */
const CF_SFU_APP_ID = defineSecret('CF_SFU_APP_ID');
const CF_SFU_APP_SECRET = defineSecret('CF_SFU_APP_SECRET');

exports.sfu = onCall({ secrets: [CF_SFU_APP_ID, CF_SFU_APP_SECRET] }, async (istek) => {
  gercekHesap(istek);
  const appId = (CF_SFU_APP_ID.value() || '').trim();
  const secret = (CF_SFU_APP_SECRET.value() || '').trim();
  if (!appId || !secret || appId === 'yok' || secret === 'yok') {
    throw new HttpsError('failed-precondition', 'SFU uygulaması tanımlı değil (canli-yukle.command ile CF_SFU_APP_ID ve CF_SFU_APP_SECRET gizlerini gir).');
  }
  const d = (istek.data && typeof istek.data === 'object') ? istek.data : {};
  const YOL = {
    oturum: ['POST', '/sessions/new'],
    iz: ['POST', '/sessions/{sid}/tracks/new'],
    guncelle: ['PUT', '/sessions/{sid}/tracks/update'],
    anlas: ['PUT', '/sessions/{sid}/renegotiate'],
    kapat: ['PUT', '/sessions/{sid}/tracks/close'],
    durum: ['GET', '/sessions/{sid}']
  };
  const islem = String(d.islem || '');
  if (!YOL[islem]) throw new HttpsError('invalid-argument', 'Bilinmeyen işlem: ' + islem.slice(0, 20));
  const sid = String(d.sid || '');
  if (islem !== 'oturum' && !/^[A-Za-z0-9_-]{8,128}$/.test(sid)) throw new HttpsError('invalid-argument', 'Oturum kimliği geçersiz.');
  const [yontem, yol] = YOL[islem];
  const adres = 'https://rtc.live.cloudflare.com/v1/apps/' + encodeURIComponent(appId) + yol.replace('{sid}', encodeURIComponent(sid));
  const govde = (d.govde && typeof d.govde === 'object') ? d.govde : {};
  const metinGovde = JSON.stringify(govde);
  if (metinGovde.length > 200000) throw new HttpsError('invalid-argument', 'İstek çok büyük.');
  let r;
  try {
    r = await fetch(adres, {
      method: yontem,
      headers: { 'Authorization': 'Bearer ' + secret, 'Content-Type': 'application/json' },
      body: yontem === 'GET' ? undefined : metinGovde
    });
  } catch (e) {
    throw new HttpsError('unavailable', 'Cloudflare SFU sunucusuna ulaşılamadı: ' + ((e && e.message) || e));
  }
  const metin = await r.text();
  let j = {};
  try { j = metin ? JSON.parse(metin) : {}; } catch (e) { j = { ham: String(metin).slice(0, 300) }; }
  if (!r.ok) throw new HttpsError('internal', 'Cloudflare SFU: HTTP ' + r.status + (j && j.errorDescription ? ' — ' + j.errorDescription : ''));
  return j;
});


/* TELEFONA BİLDİRİM (27.12.2026): açıklaması ve işlevleri bildirim.js'te. Yükleme, öbür işlevlere dokunmadan:
     firebase deploy --only $(node functions/bildirim-yukle.js)  */
const { _ic, ...bildirimIslevleri } = require('./bildirim');
Object.assign(exports, bildirimIslevleri);
