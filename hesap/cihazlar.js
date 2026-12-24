/* =====================================================================
   KİDEF · CİHAZLARIM — HESABIN AÇIK OLDUĞU CİHAZLAR   (hesap/cihazlar.js)
   ---------------------------------------------------------------------
   Öğretmen (18.10.2026): "giriş yapınca kaç cihazda giriş yapılmışsa o
   cihazlara bakabilip çıkış yapabilmeliyiz".

   NE YAPAR
     · Giriş yapılan her cihaz (tarayıcı) hesabın belgesine kendini yazar:
         kullanicilar/{uid}.cihazlar.<cihazKimliği> =
           { ad, tur, giris, son }      tur: bilgisayar | telefon | tablet | tahta
       Yeni bir koleksiyon açılmaz: hesap sahibi kendi belgesini zaten
       güncelleyebiliyor (Firestore kurallarına dokunulmadı).
     · Başlıktaki ÇIKIŞ tuşu artık doğrudan sormak yerine "Çıkış yap"
       penceresini açar: bu cihazdan çıkış, hesabın açık olduğu bütün
       cihazların listesi (son görülme), her birine "Çıkış yaptır" ve
       "Diğer tüm cihazlardan çıkış yap". Başka cihazda da açıksa tuşun
       köşesinde sayısı görünür.
     · "Çıkış yaptır": o cihazın kaydına çıkış işareti (cik) konur. Cihaz
       açıksa anında, kapalıysa site ilk açıldığında oturumu kapanır ve
       "oturumun başka bir cihazdan kapatıldı" der.
     · Bu cihazdan çıkılınca (elle, 40 dk boşta kalma, gece yarısı…) kayıt
       silinir; uzun süre görülmeyen kayıt listede soluk durur, silinebilir.

   DÜRÜSTLÜK NOTU: çıkışı cihazın kendisi yapar (tarayıcı uygulaması
   sunucu oturumunu iptal edemez). Site o cihazda hiç açılmazsa çıkış da
   ancak ilk açılışta olur.

   YALNIZ ÖĞRETMEN VE YÖNETİCİ (24.10.2026) — öğretmen: "öğrenci giriş
   yapıp çıkış tuşuna basınca cihazın açık olduğu cihazlar vs özellikler
   olmasın, bu sadece öğretmen ve yönetici için kumanda özellikleri vs
   açısından önemli". Öğrencide (ve rolü belli olmayanda) kayıt yazılmaz,
   tuşta rozet yok, çıkış tuşu eski kısa onayı sorar; öğrencinin
   belgesindeki eski cihaz kayıtları bir kez silinir, belge dinlenmez. Rol
   hesabın belgesinden (role) okunur; belge gelmeden appState.userRole.

   YALNIZ AD VERİLEN CİHAZLAR (03.12.2026) — öğretmen: "sadece
   isimlendirilen cihazların kaydı tutulsun, çok fazla cihaz görünüyor
   çıkış kısmında buna profesyonel bi çözüm bul".
     · Kayıt yalnız AD VERİLMİŞ cihazda yazılır ({…, adli: 1}). Adsız cihaz
       (her tarayıcı, gizli pencere, verisi silinen tahta ayrı bir kimlikti)
       listeye girmez: onun oturumunu hesap/oturumguvenlik.js kapatır
       (bilgisayarda ve tahtada 40 dk işlem yapılmayınca ya da gün bitince,
       telefonda gece yarısı).
     · Liste «Kayıtlı cihazlar»: bu cihaz en üstte (adsızsa «Ad ver»),
       öbürleri açık / kapalı. Ad verilen cihazın kaydı çıkışta silinmez,
       «kapalı» olur (kapali: zaman); yeniden girişte yine açık. Kapalı
       kayıt «Kaldır»la silinir.
     · Ad verme pencerenin içinde (tarayıcının soru kutusu değil). Öneri:
       kapalı kayıtların adları — verisi silinen tahta eski adını seçince
       eski kaydın yerine geçer; aynı ad iki kez durmaz, açık cihazın adı
       alınamaz.
     · «Bütün cihazlardan çıkış yap» adsızları da kapsar: hesabın
       belgesinde oturumNo bir artar; her cihaz girişte gördüğü numarayı
       saklar (localStorage kidef_oturum_no), belge daha büyüğünü gösterince
       çıkar. Cihazların saati karşılaştırılmaz.
     · Temizlik: eski sürümün yazdığı adsız kayıtlar (15 dk'dan uzun süredir
       görülmeyen) ve 90 günden uzun süredir görülmeyen kayıtlar
       kendiliğinden silinir.
     · Kayıt, hesap/oturumguvenlik.js açılış kararını verdikten sonra yazılır
       (açılışta kapatılacak eski oturum kendini «açık» yazmasın).

   AD KUMANDADAN DA (07.12.2026) — öğretmen: "kumanda cihazından da kendini
   isimlendirme özelliği ekleyelim, hatta kumanda svg sine basınca böyle bi ayar
   olsun, böylece isimlendirilmiş cihazları otomatik kaydetmek için kolaylık olur".
     · adAyarla(ad): «Ad ver»in işi, pencereden bağımsız; sonucu döner —
       { ok: true, ad, kayitli, varsayilan } ya da { ok: false, hata } (ad şu an
       açık başka bir cihazda). sistem/tahtagir.js («Akıllı tahta» penceresindeki
       «Bu cihaz» satırı) ve sistem/tahta.js (kumanda / Sınıf Ekranı panelindeki
       «Ad ver»; çerçevede ana sayfa açıksa onun üzerinden) kullanır. Ad verilen
       cihaz kayıtlı cihazlara HEMEN yazılır; kural pencerede ad vermeyle aynı.
     · adBilgi(): { ad, adli, varsayilan, tur, kayitli, yetkili, oneri, digerAdlar }
       — oneri: kapalı kayıtların adları (bu cihaz onların yerine geçebilir).
     · Ad başka sayfada verilip burada duyulunca (storage) ya da sonraki açılışta
       yazılırken aynı adlı KAPALI bir kayıt varsa bu cihaz onun yerine geçer
       (kayitYaz) — aynı ad iki kez durmaz.
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefCihazlar) return;

  var ANAHTAR_ID = 'kidef_cihaz_kimlik';
  var ANAHTAR_YAZ = 'kidef_cihaz_son_yazma';
  var ANAHTAR_NO = 'kidef_oturum_no';      /* { uid, no } — bu cihazın girişte gördüğü oturum numarası */
  var NABIZ = 10 * 60000;                  /* "son görülme" en çok bu sıklıkta yazılır */
  var ESKI = 30 * 24 * 3600000;            /* bu kadar görülmeyen kayıt "eski" */
  var SIL_ADSIZ = 15 * 60000;              /* eski sürümün adsız kaydı bu kadar görülmeyince silinir */
  var SIL_ESKI = 90 * 24 * 3600000;        /* bu kadar görülmeyen kayıt silinir */
  var ACIK_SURE = 55 * 60000;              /* bilgisayar/tahta: 40 dk kuralı + nabız payı */
  var PENCERE_ID = 'cihPencere';

  function kd(k, tr, yer) {
    var m = tr;
    try { if (window.KidefDil && window.KidefDil.metin) m = window.KidefDil.metin(k, tr); } catch (e) { }
    if (!yer || m == null) return m;
    return String(m).replace(/\{([A-Za-z0-9_]+)\}/g, function (t, ad) {
      return Object.prototype.hasOwnProperty.call(yer, ad) ? String(yer[ad]) : t;
    });
  }
  function kac(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function yerelAl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yerelYaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function yerelSil(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function sahip(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ------------------------------------------------- BU CİHAZ */
  function cihazId() {
    var id = yerelAl(ANAHTAR_ID);
    if (!id || !/^[a-z0-9]{8,24}$/.test(id)) {
      id = '';
      try { var a = new Uint32Array(3); crypto.getRandomValues(a); for (var i = 0; i < 3; i++) id += a[i].toString(36); }
      catch (e) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); }
      id = id.replace(/[^a-z0-9]/g, '').slice(0, 20);
      yerelYaz(ANAHTAR_ID, id);
    }
    return id;
  }
  var CID = cihazId();

  /* CİHAZ ADI TEK (21.10.2026) — öğretmen: "çıkış yaparken ki cihaz isimleri ile kumanda
     olarak yansıtılan cihaz isimleri aynı olsun". Ad: elle verilen ad (kidef_cihaz_ad; eski
     tahta adı kidef_tahta_ad) ya da «Tür + kimliğin son 3 harfi» (Telefon 7QX, Tahta 3KD) —
     sistem/tahta.js kumandada ve Sınıf Ekranı'nda aynı adı gösterir. Tarayıcı ve sistem
     (Chrome · Windows) ayrı alanda (tarayici); eski kayıtlar da bu adla gösterilir. */
  var TUR_KISA = { bilgisayar: 'Bilgisayar', telefon: 'Telefon', tablet: 'Tablet' };
  function varsayilanAd(tur, id) {
    var n = String(id || '').slice(-3).toUpperCase();
    if (tur === 'tahta') return kd('th.tahta_n', 'Tahta {n}', { n: n });
    var t = TUR_KISA[tur] ? tur : 'bilgisayar';
    return kd('cih.ad_' + t, TUR_KISA[t] + ' {n}', { n: n });
  }
  function ozelAd() { return String(yerelAl('kidef_cihaz_ad') || yerelAl('kidef_tahta_ad') || '').trim().slice(0, 40); }

  function cihazBilgi() {
    var ua = navigator.userAgent || '';
    var tarayici = /Edg\//.test(ua) ? 'Edge' : (/OPR\/|Opera/.test(ua) ? 'Opera' :
      (/SamsungBrowser/.test(ua) ? 'Samsung Internet' : (/Firefox\/|FxiOS/.test(ua) ? 'Firefox' :
      (/CriOS|Chrome\//.test(ua) ? 'Chrome' : (/Safari\//.test(ua) ? 'Safari' : '')))));
    var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var sistem = /iPhone|iPod/.test(ua) ? 'iPhone' : (ipad ? 'iPad' : (/Android/.test(ua) ? 'Android' :
      (/Windows/.test(ua) ? 'Windows' : (/CrOS/.test(ua) ? 'ChromeOS' : (/Mac OS X|Macintosh/.test(ua) ? 'macOS' :
      (/Linux/.test(ua) ? 'Linux' : ''))))));
    var kisa = 9999;
    try { kisa = Math.min(screen.width, screen.height); } catch (e) { }
    var tur = 'bilgisayar';
    if (yerelAl('kidef_tahta_cihaz') === 'tahta') tur = 'tahta';
    else if (/iPhone|iPod|Windows Phone/.test(ua) || (/Android/.test(ua) && /Mobile/.test(ua) && kisa <= 600)) tur = 'telefon';
    else if (ipad || (/Android/.test(ua) && kisa <= 820)) tur = 'tablet';
    else if (/Android/.test(ua)) tur = 'tahta';                     /* büyük ekranlı Android: akıllı tahta */
    return { tur: tur, tarayici: [tarayici, sistem].filter(Boolean).join(' · ') || 'Tarayıcı', ad: ozelAd() || varsayilanAd(tur, CID) };
  }

  /* Kayıt ad verilmiş bir cihazın mı? Yeni kayıtta adli: 1. Eski kayıtta (03.12.2026'dan önce) ad
     varsayılan biçimde değilse («Tür + kimliğin son 3 harfi»; dilden bağımsız: son 3 harfle biter). */
  function adliMi(c, id) {
    if (!c || typeof c !== 'object') return false;
    if (c.adli) return true;
    if (typeof c.tarayici !== 'string' || !c.ad) return false;          /* en eski biçim: ad = tarayıcı */
    var son3 = String(id || '').slice(-3).toUpperCase();
    return !new RegExp('(^|\\s)' + son3 + '$').test(String(c.ad).trim().toUpperCase());
  }
  function gunMetni(z) { var d = new Date(z); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  /* Oturumu hâlâ açık olabilir mi? Bilgisayar ve tahtada giriş o gün ve 40 dk kuralıyla geçerli (son görülme
     nabızla en çok 10 dk'da bir yazılır); telefonda gece yarısına kadar. */
  function oturumSurer(c) {
    if (!c || c.kapali) return false;
    var simdi = Date.now(), son = +c.son || 0, giris = +c.giris || son;
    if (!giris || gunMetni(giris) !== gunMetni(simdi)) return false;
    if (c.tur === 'telefon' || c.tur === 'tablet') return true;
    return simdi - son < ACIK_SURE;
  }
  function ayniAd(a, b) {
    var f = function (s) { s = String(s || '').trim().replace(/\s+/g, ' '); try { return s.toLocaleLowerCase('tr-TR'); } catch (e) { return s.toLowerCase(); } };
    return !!a && f(a) === f(b);
  }

  /* ------------------------------------------------- BULUT */
  function kullanici() {
    try { var u = window.firebase && firebase.auth && firebase.auth().currentUser; return (u && !u.isAnonymous) ? u : null; }
    catch (e) { return null; }
  }
  function belge(uid) {
    try { return firebase.firestore().collection('kullanicilar').doc(uid); } catch (e) { return null; }
  }
  function guncelle(uid, g) {
    var b = belge(uid); if (!b) return Promise.resolve(false);
    try { return b.update(g).then(function () { return true; }, function () { return false; }); }
    catch (e) { return Promise.resolve(false); }
  }
  function alanYaz(uid, deger) {
    var g = {}; g['cihazlar.' + CID] = deger;
    return guncelle(uid, g);
  }
  function silDeger() { try { return firebase.firestore.FieldValue.delete(); } catch (e) { return null; } }
  function zamanAsimi(p, ms) {
    return new Promise(function (bitir) { var t = setTimeout(function () { bitir(false); }, ms); p.then(function (v) { clearTimeout(t); bitir(v); }, function () { clearTimeout(t); bitir(false); }); });
  }

  var D = {
    uid: null, liste: {}, ilkGeldi: false, yeniGiris: false, sonDurum: undefined,
    cikiyor: false, dinleyici: null, istenen: {},    /* çıkış yaptırılan cihaz: istek zamanı */
    rol: '', temiz: false,                           /* hesabın rolü (belgeden) · öğrencide eski kayıt silindi mi */
    taze: false, silindi: false, sonTemizlik: 0,     /* 03.12.2026: oturum numarası bekleniyor · adsızın kaydı silindi */
    duzen: false, duzenHata: '', odaklandi: false    /* ad verme açık mı · uyarısı · ilk açılışta odak verildi mi */
  };
  /* cihaz özellikleri yalnız öğretmen ve yöneticide (24.10.2026) */
  function rolNe() {
    if (D.rol) return D.rol;
    try { return (typeof appState !== 'undefined' && appState && appState.userRole) || ''; } catch (e) { return ''; }
  }
  function yetkili() { var r = rolNe(); return r === 'teacher' || r === 'admin'; }

  /* Oturum güvenliği açılış kararını verdi mi (03.12.2026)? Karar yoksa (eski sürüm, dosya yok) beklenmez. */
  function guvenlikHazir() {
    var g = window.KidefGuvenlik;
    if (!g || !('karar' in g)) return true;
    if (g.karar === 'gecerli') return true;
    if (g.karar === 'cerceve') {
      try { var u = window.top; u = (u.KidefSekme && u.KidefSekme.kabuk && u.KidefSekme.kabuk()) || u; var t = u.KidefGuvenlik; return !t || !('karar' in t) || t.karar === 'gecerli'; } catch (e) { return true; }
    }
    return false;
  }
  /* bu cihazın giriş anı: oturum güvenliğinin cihaza özel kaydı (localStorage kg_giris_gunu) */
  function cihazGirisi(uid) {
    try { var k = JSON.parse(yerelAl('kg_giris_gunu') || 'null'); return (k && k.uid === uid && +k.giris) ? +k.giris : 0; }
    catch (e) { return 0; }
  }

  function kayitYaz(zorla) {
    var u = kullanici();
    if (!u || u.uid !== D.uid || !D.ilkGeldi || D.cikiyor || D.dustu || !yetkili() || !guvenlikHazir()) return;
    var b = D.liste[CID], simdi = Date.now();
    /* AD VERİLMEMİŞ CİHAZ KAYIT TUTMAZ (03.12.2026); eski sürümden kalan kaydı bir kez silinir */
    if (!ozelAd()) {
      if (b && !D.silindi) { var s = silDeger(); if (s) { D.silindi = true; alanYaz(u.uid, s); } }
      D.yeniGiris = false;
      return;
    }
    D.silindi = false;
    var son = +yerelAl(ANAHTAR_YAZ + '_' + u.uid) || 0;
    var bil = cihazBilgi();
    /* ad, tür ya da tarayıcı değiştiyse (ad verildi, Sınıf Ekranı oldu, dil), kapalı ya da eski biçimdeyse hemen yazılır */
    var eskimis = !!(b && (b.ad !== bil.ad || b.tur !== bil.tur || b.tarayici !== bil.tarayici || !b.adli || b.kapali));
    if (!zorla && !eskimis && b && !b.cik && simdi - Math.max(son, +b.son || 0) < NABIZ) return;
    var giris = cihazGirisi(u.uid) || ((b && !b.cik && !b.kapali && b.giris && !D.yeniGiris) ? +b.giris : simdi);
    D.yeniGiris = false;
    yerelYaz(ANAHTAR_YAZ + '_' + u.uid, String(simdi));
    var kayit = { ad: bil.ad, tarayici: bil.tarayici, tur: bil.tur, giris: giris, son: simdi, adli: 1 };
    /* ad başka sayfada verildiyse (kumanda / Sınıf Ekranı paneli — 07.12.2026): aynı adlı KAPALI kayıt bu cihaza geçer */
    var es = (b && b.adli && ayniAd(b.ad, bil.ad)) ? null : adEsi(bil.ad), sl = (es && !oturumSurer(es.c)) ? silDeger() : null;
    if (sl) {
      var g2 = {}; g2['cihazlar.' + CID] = kayit; g2['cihazlar.' + es.id] = sl;
      delete D.liste[es.id];
      guncelle(u.uid, g2);
      return;
    }
    alanYaz(u.uid, kayit);
  }

  /* Bu cihazdan çıkış (çıkıştan ÖNCE: yetki gerekiyor). Ad verilen cihazın kaydı kalır, «kapalı» olur;
     eski sürümden kalan adsız kayıt silinir (03.12.2026). */
  function kendiniKapat() {
    var u = kullanici();
    if (!u || !yetkili()) return Promise.resolve(false);           /* öğrencinin kaydı yok */
    var b = D.liste[CID], sil = silDeger();
    if (!sil) return Promise.resolve(false);
    /* kumanda listesindeki cevabı da geri alınır: çıkan cihaz (adsız olsa da) öbür cihazda hemen düşer (25.12.2026) */
    D.kapaniyor = true;
    setTimeout(function () { D.kapaniyor = false; }, 8000);           /* çıkış olmadıysa yeniden cevap verir */
    var y = {}; y['tahtaYanit.' + CID] = sil;
    var geri = guncelle(u.uid, y);
    if (!b) return zamanAsimi(geri, 1500);
    if (b.kaldir) return zamanAsimi(alanYaz(u.uid, sil), 1500);         /* başka cihazdan kaldırıldı: kayıt tamamen gider (09.12.2026) */
    if (adliMi(b, CID) && ozelAd()) {
      var g = {}, simdi = Date.now();
      g['cihazlar.' + CID + '.kapali'] = simdi;
      g['cihazlar.' + CID + '.son'] = simdi;
      g['cihazlar.' + CID + '.cik'] = sil;
      return zamanAsimi(guncelle(u.uid, g), 1500);
    }
    return zamanAsimi(alanYaz(u.uid, sil), 1500);
  }

  /* Başka bir cihazdan kapatıldı: bu cihaz kaydını kapatır, çıkar, söyler */
  function uzaktanKapat() {
    if (D.cikiyor) return;
    D.cikiyor = true;
    try { sessionStorage.setItem('kidef_cihaz_kapatildi', '1'); } catch (e) { }
    var a = firebase.auth();
    kendiniKapat().then(function () {
      try {
        if (typeof window.cikisYap === 'function') window.cikisYap();
        else a.signOut();
      } catch (e) { try { a.signOut(); } catch (x) { } }
    });
  }
  function kapatildiBildir() {
    var var_ = false;
    try { var_ = sessionStorage.getItem('kidef_cihaz_kapatildi') === '1'; sessionStorage.removeItem('kidef_cihaz_kapatildi'); } catch (e) { }
    if (!var_) return;
    var m = kd('cih.kapatildi', 'Bu cihazdaki oturumun başka bir cihazdan kapatıldı. Yeniden kullanmak için giriş yapabilirsin.');
    setTimeout(function () {
      try { if (typeof window.showCustomAlert === 'function') { window.showCustomAlert(m); return; } } catch (e) { }
      try { alert(m); } catch (e) { }
    }, 400);
  }

  /* OTURUM NUMARASI (03.12.2026): «Bütün cihazlardan çıkış» hesabın belgesindeki oturumNo'yu bir artırır. */
  function noOku() { try { return JSON.parse(yerelAl(ANAHTAR_NO) || 'null'); } catch (e) { return null; } }
  function noYaz(uid, no) { yerelYaz(ANAHTAR_NO, JSON.stringify({ uid: uid, no: no })); }

  /* TEMİZLİK (03.12.2026): eski sürümün adsız kayıtları ve çok uzun süredir görülmeyenler. Dakikada en çok bir kez. */
  function temizle() {
    var u = kullanici();
    if (!u || u.uid !== D.uid || !yetkili() || D.cikiyor) return;
    var simdi = Date.now();
    if (simdi - D.sonTemizlik < 60000) return;
    var sil = silDeger(); if (!sil) return;
    var g = {}, n = 0;
    for (var k in D.liste) {
      if (!sahip(D.liste, k) || k === CID) continue;
      var c = D.liste[k], son = (c && +c.son) || 0;
      if (!c || typeof c !== 'object' || (!adliMi(c, k) && simdi - son > SIL_ADSIZ) || simdi - son > SIL_ESKI ||
          (c.kaldir && simdi - (+c.kaldir || 0) > 7 * 864e5)) {
        g['cihazlar.' + k] = sil; n++;
      }
    }
    if (!n) return;
    D.sonTemizlik = simdi;
    guncelle(u.uid, g);
  }

  /* YENİ GİRİŞ İZİ (09.12.2026) — yönetici: "şifreyi girdiğim halde girişe basınca girmiyor" · "giriş yaptığım halde ... beni
     siteden attı". Başka cihazdan «Kaldır» / «Çıkış yaptır» denen kayıttaki cik işareti, bu cihazda sonradan yapılan girişi de
     düşürüyordu: giriş sonrası sayfa yenilenince (ya da kapıdan dönüşte) giriş «saklanan oturum» sayılıp çıkış yaptırılıyordu.
     Şifre / karekod girişi başarılı olunca hesap/oturumguvenlik.js bu cihaza iz bırakır (kidef_yeni_giris); iz varken eski
     işaret yok sayılır, kayıt yeniden yazılır, iz silinir. İz 10 dakika geçerli. */
  function yeniGirisIzi(uid) {
    try { var v = JSON.parse(yerelAl('kidef_yeni_giris') || 'null'); return !!(v && v.uid === uid && Date.now() - (+v.z || 0) < 600000); }
    catch (e) { return false; }
  }
  function snapGeldi(doc) {
    if (!doc || !doc.exists) { D.ilkGeldi = true; D.liste = {}; arayuzTazele(); return; }
    var v = doc.data() || {};
    D.rol = String(v.role || '');
    if (!yetkili()) {
      /* öğrenci: cihaz özellikleri yok — eski kayıtlar bir kez silinir, dinleme biter (24.10.2026) */
      D.liste = {}; D.ilkGeldi = true;
      if (!D.temiz && v.cihazlar && typeof v.cihazlar === 'object' && Object.keys(v.cihazlar).length) {
        D.temiz = true;
        try { belge(D.uid).update({ cihazlar: firebase.firestore.FieldValue.delete() }).catch(function () { }); } catch (e) { }
      }
      if (D.dinleyici) { try { D.dinleyici(); } catch (e) { } D.dinleyici = null; }
      arayuzTazele();
      return;
    }
    D.liste = (v.cihazlar && typeof v.cihazlar === 'object') ? v.cihazlar : {};
    var ilk = !D.ilkGeldi;
    D.ilkGeldi = true;
    /* kapatma isteği sonuçlandı (cihaz kaydını kapattı ya da yeniden giriş yaptı) */
    for (var k in D.istenen) {
      if (sahip(D.istenen, k) && !(D.liste[k] && D.liste[k].cik)) delete D.istenen[k];
    }
    /* BÜTÜN CİHAZLARDAN ÇIKIŞ (03.12.2026): girişte görülen numara saklanır (önbellekten değil, sunucudan gelince);
       belge daha büyük numara gösterirse bu cihazın oturumu o çıkıştan önce açılmıştır. */
    var iz = yeniGirisIzi(D.uid);
    if (iz) { D.yeniGiris = true; D.taze = true; }
    var no = +v.oturumNo || 0, yerel = noOku(), onbellek = !!(doc.metadata && doc.metadata.fromCache);
    if (D.taze || !yerel || yerel.uid !== D.uid) { if (!onbellek) { noYaz(D.uid, no); D.taze = false; } }
    else if (no > (+yerel.no || 0)) { uzaktanKapat(); return; }
    var b = D.liste[CID];
    /* Çıkış işareti: başka bir cihaz bu cihazı kapattı. Sayfa açıkken yeni
       giriş yapıldıysa işaret ESKİDİR (kayıt hemen yeniden yazılır, işaret
       kalkar). Cihazların saati farklı olabildiği için zaman karşılaştırılmaz. */
    if (b && b.cik && !D.yeniGiris) { uzaktanKapat(); return; }
    /* KAYIT DÜŞTÜ (24.12.2026): bu cihazın kaydı vardı, şimdi yok ya da kapalı — aynı cihazın başka bir sayfası çıkış yapıyor.
       Eskiden bu sayfa kaydı hemen yeniden «açık» yazıyor, silinen / çıkış yapan cihaz öbür cihazlarda açık görünüyordu.
       Yeni girişte (dinle), ad verilince ve oturum gerçekten sürüyorsa bir dakika sonra yeniden yazılır. */
    if (!ilk && D.vardi && !D.yeniGiris && !D.dustu && (!b || b.kapali)) {
      D.dustu = true;
      clearTimeout(D.dustuZ);
      D.dustuZ = setTimeout(function () { D.dustu = false; if (!document.hidden) kayitYaz(true); }, 60000);
    }
    D.vardi = !!(b && !b.kapali);
    if (D.vardi) D.dustu = false;
    if (ilk || !b || b.cik || (b && !ozelAd())) kayitYaz(true);
    if (iz && !onbellek) yerelSil('kidef_yeni_giris');
    temizle();
    arayuzTazele();
  }

  function dinle(u) {
    if (D.dinleyici) { try { D.dinleyici(); } catch (e) { } D.dinleyici = null; }
    D.liste = {}; D.ilkGeldi = false; D.istenen = {}; D.rol = ''; D.temiz = false; D.silindi = false; D.duzen = false;
    D.vardi = D.dustu = false; clearTimeout(D.dustuZ);
    if (!u) { arayuzTazele(); return; }
    var b = belge(u.uid);
    if (!b) return;
    try { D.dinleyici = b.onSnapshot(snapGeldi, function () { /* okunamadı: liste boş kalır */ }); } catch (e) { }
  }

  /* ------------------------------------------------- ÇIKIŞ: önce kayıt kapanır */
  function cikisSar() {
    var a;
    try { a = firebase.auth(); } catch (e) { return false; }
    if (!a || a.signOut.__kidefCihaz) return true;
    var asil = a.signOut;
    var yeni = function () {
      var self = this, args = arguments;
      return kendiniKapat().then(function () { return asil.apply(a, args); }, function () { return asil.apply(a, args); });
    };
    yeni.__kidefCihaz = 1;
    a.signOut = yeni;
    return true;
  }

  function baglan() {
    try {
      if (!(window.firebase && firebase.auth && firebase.firestore && firebase.apps && firebase.apps.length)) return false;
      cikisSar();
      firebase.auth().onAuthStateChanged(function (u) {
        var uid = (u && !u.isAnonymous) ? u.uid : null;
        /* sayfa açıkken yapılan giriş: eski bir çıkış işareti bu girişi düşürmesin */
        D.yeniGiris = !!(uid && D.sonDurum === null);
        if (D.yeniGiris) D.taze = true;                  /* oturum numarası bu girişte yeniden alınır */
        D.sonDurum = uid;
        D.cikiyor = false; D.kapaniyor = false;
        if (uid !== D.uid) { D.uid = uid; dinle(uid ? u : null); }
        if (!uid) { pencereKapat(); kapatildiBildir(); yerelSil(ANAHTAR_NO); D.taze = false; }
        arayuzTazele();
      });
      return true;
    } catch (e) { return false; }
  }
  if (!baglan()) { var n = 0, t = setInterval(function () { if (baglan() || ++n > 80) clearInterval(t); }, 150); }

  setInterval(function () { if (!document.hidden) kayitYaz(false); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kayitYaz(false); });
  /* oturum güvenliği açılış kararını verdi: kayıt şimdi yazılabilir (03.12.2026) */
  document.addEventListener('kg:karar', function (e) { if (e && e.detail === 'gecerli') { kayitYaz(true); arayuzTazele(); } });
  /* ad başka sayfada (Sınıf Ekranı «Ad ver», tahta işareti) değişti; dil değişti */
  window.addEventListener('storage', function (e) {
    if (e && e.key && !/^kidef_(cihaz_ad|tahta_ad|tahta_cihaz)$/.test(e.key)) return;
    kayitYaz(false); arayuzTazele();
  });
  document.addEventListener('kidef:dil', function () { kayitYaz(false); arayuzTazele(); });

  /* ------------------------------------------------- LİSTE
     Bu cihaz (kaydı olsun olmasın) ve öbür AD VERİLMİŞ cihazlar. durum: ben · acik · istendi · kapali */
  function siraliListe() {
    var l = [], simdi = Date.now(), bb = cihazBilgi(), benK = D.liste[CID];
    l.push({ id: CID, ad: bb.ad, adli: !!ozelAd(), tarayici: bb.tarayici, tur: bb.tur, giris: (benK && +benK.giris) || 0,
             son: simdi, cik: 0, ben: true, durum: 'ben', eski: false });
    for (var k in D.liste) {
      if (!sahip(D.liste, k) || k === CID) continue;
      var c = D.liste[k];
      if (!adliMi(c, k)) continue;                                   /* adsız (eski sürüm) kayıt gösterilmez */
      if (c.kaldir) continue;                                        /* kaldırıldı (09.12.2026) */
      var surer = oturumSurer(c);
      var durum = c.cik ? (surer ? 'istendi' : 'kapali') : (surer ? 'acik' : 'kapali');
      l.push({ id: k, ad: c.ad, adli: true, tarayici: typeof c.tarayici === 'string' ? c.tarayici : '', tur: c.tur || 'bilgisayar',
               giris: +c.giris || 0, son: +c.son || 0, cik: +c.cik || 0, ben: false, durum: durum,
               eski: simdi - (+c.son || 0) > ESKI });
    }
    var sira = { ben: 0, acik: 1, istendi: 2, kapali: 3 };
    l.sort(function (a, b) { return (sira[a.durum] - sira[b.durum]) || (b.son - a.son); });
    return l;
  }
  /* ŞU AN AÇIK (23.12.2026) — öğretmen: "siteye girdiğimde 3 cihaz çevrim içi görünüyor". Rozet, o gün giriş yapılmış ama sitesi
     kapatılmış cihazları da sayıyordu (telefonda gece yarısına dek). Açık sayfa en geç 11 dk'da bir «son» yazar: daha
     eskiyse oturum sürse de cihaz şu an açık değildir. Çıkış yaptırılabilsin diye listede durur. */
  var SIMDI_ACIK = NABIZ + 2 * 60000;
  function simdiAcik(c) { return c.durum === 'acik' && Date.now() - c.son < SIMDI_ACIK; }
  function digerSayisi() {
    return siraliListe().filter(simdiAcik).length;
  }
  function onceMetni(z) {
    if (!z) return '';
    var f = Math.max(0, Date.now() - z), dk = Math.floor(f / 60000);
    if (dk < 2) return kd('cih.simdi', 'şimdi');
    if (dk < 60) return kd('cih.dk_once', '{n} dk önce', { n: dk });
    var sa = Math.floor(dk / 60);
    if (sa < 24) return kd('cih.sa_once', '{n} saat önce', { n: sa });
    var gun = Math.floor(sa / 24);
    if (gun === 1) return kd('cih.dun', 'dün');
    return kd('cih.gun_once', '{n} gün önce', { n: gun });
  }
  var TUR_AD = { bilgisayar: 'Bilgisayar', telefon: 'Telefon', tablet: 'Tablet', tahta: 'Akıllı tahta' };
  var TUR_SVG = {
    bilgisayar: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/>',
    telefon: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.6 18.4h2.8"/>',
    tablet: '<rect x="4" y="2.8" width="16" height="18.4" rx="2.4"/><path d="M10.6 18.2h2.8"/>',
    tahta: '<rect x="2.5" y="3.5" width="19" height="12.5" rx="1.8"/><path d="M7 7.8h7M7 11h4.6"/><path d="M12 16v3M8.4 21.2 12 18.8l3.6 2.4"/>'
  };
  function turSvg(t) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + (TUR_SVG[t] || TUR_SVG.bilgisayar) + '</svg>';
  }
  var KALEM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  var BILGI_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
    '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></svg>';

  /* ------------------------------------------------- PENCERE */
  function stilKur() {
    if (document.getElementById('cihStil')) return;
    var s = document.createElement('style');
    s.id = 'cihStil';
    s.textContent = [
      '#' + PENCERE_ID + '{ position:fixed; inset:0; z-index:1000090; display:flex; align-items:center;',
      '  justify-content:center; padding:16px; background:rgba(0,0,0,.55); backdrop-filter:blur(4px); }',
      '#' + PENCERE_ID + ' .cih-kart{ background:#fff; width:100%; max-width:480px; max-height:calc(100vh - 32px);',
      '  display:flex; flex-direction:column; border-radius:16px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,.35);',
      '  font-family:inherit; }',
      '#' + PENCERE_ID + ' .cih-bas{ flex:none; display:flex; align-items:center; gap:10px; color:#fff; padding:12px 12px 12px 16px;',
      '  font-weight:700; background:linear-gradient(135deg,#E74C3C,#C0392B); }',
      '#' + PENCERE_ID + ' .cih-bas span{ flex:1; }',
      '#' + PENCERE_ID + ' .cih-x{ border:0; background:rgba(255,255,255,.18); color:#fff; width:32px; height:32px;',
      '  border-radius:50%; cursor:pointer; font-size:18px; line-height:1; }',
      '#' + PENCERE_ID + ' .cih-govde{ padding:16px; overflow-y:auto; }',
      '#' + PENCERE_ID + ' .cih-not{ margin:0 0 14px; color:#6B4A38; line-height:1.55; }',
      '#' + PENCERE_ID + ' .cih-tus{ display:flex; width:100%; align-items:center; justify-content:center; gap:8px;',
      '  padding:12px; border:none; border-radius:11px; cursor:pointer; font-family:inherit; font-weight:700; font-size:1rem; }',
      '#' + PENCERE_ID + ' .cih-cik{ color:#fff; background:linear-gradient(135deg,#E74C3C,#C0392B); }',
      '#' + PENCERE_ID + ' .cih-hepsi{ margin-top:10px; color:#C0392B; background:#FEF5F5; border:1px solid #FDE2E2;',
      '  flex-direction:column; gap:2px; }',
      '#' + PENCERE_ID + ' .cih-hepsi small{ font-weight:600; font-size:.78rem; color:#B5524A; }',
      '#' + PENCERE_ID + ' .cih-vazgec{ margin-top:10px; color:#B34700; background:#fff; border:1px solid #F0DACA; }',
      '#' + PENCERE_ID + ' .cih-alt{ margin:18px 0 8px; font-weight:800; color:#1F2430; font-size:.95rem; }',
      '#' + PENCERE_ID + ' .cih-liste{ display:flex; flex-direction:column; gap:8px; }',
      '#' + PENCERE_ID + ' .cih-oge{ display:flex; align-items:center; gap:11px; padding:10px 11px; border:1px solid #E7ECF2;',
      '  border-radius:13px; background:#F8FAFC; }',
      '#' + PENCERE_ID + ' .cih-oge.ben{ background:#EAF6F3; border-color:#BFE3D9; }',
      '#' + PENCERE_ID + ' .cih-oge.soluk{ opacity:.6; }',
      '#' + PENCERE_ID + ' .cih-simge{ flex:none; width:38px; height:38px; border-radius:11px; display:flex;',
      '  align-items:center; justify-content:center; background:#fff; color:#16A085; border:1px solid #DCE9E5; }',
      '#' + PENCERE_ID + ' .cih-simge svg{ width:22px; height:22px; }',
      '#' + PENCERE_ID + ' .cih-yazi{ flex:1; min-width:0; }',
      '#' + PENCERE_ID + ' .cih-ad{ font-weight:800; color:#1F2430; font-size:.95rem; overflow-wrap:anywhere; }',
      '#' + PENCERE_ID + ' .cih-ad.adsiz{ color:#6B7785; font-weight:700; font-style:italic; }',
      '#' + PENCERE_ID + ' .cih-ust{ font-size:.82rem; color:#6B7785; margin-top:2px; }',
      '#' + PENCERE_ID + ' .cih-ust b{ color:#0E7C66; }',
      '#' + PENCERE_ID + ' .cih-nokta{ display:inline-block; width:8px; height:8px; border-radius:50%; margin-inline-end:5px;',
      '  vertical-align:1px; background:#B8C2CC; }',
      '#' + PENCERE_ID + ' .cih-nokta.acik{ background:#16A085; box-shadow:0 0 0 3px rgba(22,160,133,.16); }',
      '#' + PENCERE_ID + ' .cih-nokta.istendi{ background:#E67E22; }',
      '#' + PENCERE_ID + ' .cih-kucuk{ flex:none; display:inline-flex; align-items:center; gap:5px; border:1px solid #F3C7C1;',
      '  background:#fff; color:#C0392B; cursor:pointer; font-family:inherit; font-weight:800; font-size:.82rem;',
      '  border-radius:999px; padding:7px 12px; white-space:nowrap; min-height:34px; }',
      '#' + PENCERE_ID + ' .cih-kucuk svg{ width:15px; height:15px; }',
      '#' + PENCERE_ID + ' .cih-kucuk:disabled{ opacity:.6; cursor:default; }',
      '#' + PENCERE_ID + ' .cih-kucuk.gri{ border-color:#DCE2EA; color:#5A6B78; }',
      '#' + PENCERE_ID + ' .cih-kucuk.yesil{ border-color:#BFE3D9; color:#0E7C66; }',
      '#' + PENCERE_ID + ' .cih-ipucu{ display:flex; gap:7px; align-items:flex-start; margin:-2px 0 2px; padding:8px 10px;',
      '  border-radius:11px; background:#F2FAF8; color:#3E6B60; font-size:.8rem; line-height:1.45; }',
      '#' + PENCERE_ID + ' .cih-ipucu svg{ flex:none; width:16px; height:16px; margin-top:1px; }',
      '#' + PENCERE_ID + ' .cih-bos{ font-size:.85rem; color:#7A8794; padding:4px 2px; }',
      '#' + PENCERE_ID + ' .cih-dip{ margin:14px 0 0; font-size:.78rem; color:#7A8794; line-height:1.5; }',
      /* ad verme (03.12.2026) */
      '#' + PENCERE_ID + ' .cih-form{ padding:12px; border:1px solid #BFE3D9; border-radius:13px; background:#EAF6F3; }',
      '#' + PENCERE_ID + ' .cih-form label{ display:block; font-weight:800; color:#1F2430; font-size:.9rem; margin-bottom:6px; }',
      '#' + PENCERE_ID + ' .cih-form input{ width:100%; box-sizing:border-box; font:inherit; font-size:1rem; padding:11px 12px;',
      '  border:2px solid #CFE3DD; border-radius:11px; background:#fff; color:#1F2430; outline:0; }',
      '#' + PENCERE_ID + ' .cih-form input:focus{ border-color:#16A085; }',
      '#' + PENCERE_ID + ' .cih-oneri{ display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-top:9px; font-size:.8rem; color:#3E6B60; }',
      '#' + PENCERE_ID + ' .cih-oneri button{ border:1px solid #BFE3D9; background:#fff; color:#0E7C66; border-radius:999px;',
      '  padding:6px 11px; font:inherit; font-weight:700; font-size:.82rem; cursor:pointer; min-height:32px; }',
      '#' + PENCERE_ID + ' .cih-hata{ color:#C0392B; font-size:.82rem; font-weight:700; min-height:0; margin-top:8px; }',
      '#' + PENCERE_ID + ' .cih-hata:empty{ display:none; }',
      '#' + PENCERE_ID + ' .cih-formtus{ display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }',
      '#' + PENCERE_ID + ' .cih-formtus button{ border:0; border-radius:10px; padding:10px 16px; font:inherit; font-weight:800;',
      '  font-size:.9rem; cursor:pointer; min-height:40px; }',
      '#' + PENCERE_ID + ' .cih-kaydet{ background:#16A085; color:#fff; }',
      '#' + PENCERE_ID + ' .cih-iptal{ background:#fff; color:#425061; border:1px solid #DCE2EA !important; }',
      '#' + PENCERE_ID + ' .cih-adsil{ background:none; color:#C0392B; margin-inline-start:auto; }',
      /* çıkış tuşundaki sayı */
      '#logout-btn{ position:relative; }',
      '#logout-btn .cih-rozet{ position:absolute; top:-6px; right:-6px; min-width:18px; height:18px; padding:0 5px;',
      '  border-radius:999px; background:#fff; color:#C0392B; border:2px solid #C0392B; font-size:11px; font-weight:800;',
      '  line-height:14px; box-sizing:border-box; text-align:center; pointer-events:none; }',
      '#kdCekmece #logout-btn .cih-rozet{ position:static; margin-left:auto; }',
      '@media (max-width:420px){ #' + PENCERE_ID + '{ padding:10px; } #' + PENCERE_ID + ' .cih-govde{ padding:13px; }',
      '  #' + PENCERE_ID + ' .cih-oge{ flex-wrap:wrap; } #' + PENCERE_ID + ' .cih-oge .cih-kucuk{ margin-inline-start:49px; } }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  function pencereKapat() {
    var p = document.getElementById(PENCERE_ID);
    if (p && p.parentNode) p.parentNode.removeChild(p);
    D.duzen = false; D.duzenHata = '';
    document.removeEventListener('keydown', escKapat, true);
  }
  function escKapat(e) {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    if (D.duzen) { D.duzen = false; D.duzenHata = ''; pencereCiz(); return; }      /* önce ad verme kapanır */
    pencereKapat();
  }

  function kisiMetni() {
    var rol = '', ad = '';
    try {
      rol = (typeof appState !== 'undefined' && appState.userRole) || '';
      ad = (typeof appState !== 'undefined' && appState.currentUserName) || '';
      if (!ad || ad === 'Öğrenci' || ad === 'Belirtilmedi') ad = (appState && appState.currentUser) || '';
    } catch (e) { }
    var rolAd = rol === 'admin' ? kd('cih.rol_yonetici', 'Yönetici') : (rol === 'teacher' ? kd('cih.rol_ogretmen', 'Öğretmen') : kd('cih.rol_ogrenci', 'Öğrenci'));
    return { rol: rolAd, ad: ad };
  }

  /* Ad verme formu: bu cihazın satırının yerine. Öneri: kapalı kayıtların adları (verisi silinen tahta eski adını alır). */
  function formHtml(c, l) {
    var oneri = l.filter(function (x) { return !x.ben && x.durum === 'kapali'; }).slice(0, 6);
    var h = '<div class="cih-form">' +
      '<label for="cihAdGir">' + kac(kd('cih.ad_etiket', 'Bu cihazın adı')) + '</label>' +
      '<input id="cihAdGir" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="' +
      kac(kd('cih.ad_ornek', 'ör. Öğretmen masası, 7-A tahtası')) + '" value="' + kac(c.adli ? c.ad : '') + '">';
    if (oneri.length) {
      h += '<div class="cih-oneri"><span>' + kac(kd('cih.ad_onceki', 'Bu cihaz daha önce şöyle kayıtlıysa seç:')) + '</span>';
      oneri.forEach(function (x) { h += '<button type="button" data-is="oneri" data-ad="' + kac(x.ad) + '">' + kac(x.ad) + '</button>'; });
      h += '</div>';
    }
    h += '<div class="cih-hata" id="cihAdHata">' + kac(D.duzenHata || '') + '</div>' +
      '<div class="cih-formtus"><button type="button" class="cih-kaydet" data-is="adkaydet">' + kac(kd('cih.ad_kaydet', 'Kaydet')) + '</button>' +
      '<button type="button" class="cih-iptal" data-is="adiptal">' + kac(kd('cih.vazgec', 'Vazgeç')) + '</button>' +
      (c.adli ? '<button type="button" class="cih-adsil" data-is="adsil">' + kac(kd('cih.ad_kaldir', 'Adı kaldır')) + '</button>' : '') +
      '</div></div>';
    return h;
  }

  function pencereCiz() {
    var p = document.getElementById(PENCERE_ID);
    if (!p) return;
    var govde = p.querySelector('.cih-govde');
    var gi0 = document.getElementById('cihAdGir');
    var odak = !!(D.duzen && gi0 && document.activeElement === gi0);
    var yazilan = (D.duzen && gi0) ? gi0.value : null;          /* belge yenilenince yazılan ad kaybolmasın */
    var l = siraliListe(), ben = l[0], digerleri = l.slice(1);
    var k = kisiMetni();
    var h = '<p class="cih-not">' + kac(kd('cih.not', '{rol} oturumunu kapatıyorsun{ad}. Kayıtlı bilgilerin silinmez.',
      { rol: k.rol, ad: k.ad ? ' (' + k.ad + ')' : '' })) + '</p>' +
      '<button type="button" class="cih-tus cih-cik" data-is="buradan">' + kac(kd('cih.bu_cihaz_cik', 'Bu cihazdan çıkış yap')) + '</button>' +
      '<button type="button" class="cih-tus cih-hepsi" data-is="hepsi"><span>' + kac(kd('cih.hepsi_cik2', 'Bütün cihazlardan çıkış yap')) +
      '</span><small>' + kac(kd('cih.hepsi_alt', 'Ad verilmemiş cihazlar da kapanır')) + '</small></button>';
    h += '<div class="cih-alt">' + kac(kd('cih.kayitli', 'Kayıtlı cihazlar')) + ' (' + l.filter(function (c) { return c.adli; }).length + ')</div>';
    h += '<div class="cih-liste">';
    /* bu cihaz */
    if (D.duzen) h += formHtml(ben, l);
    else {
      h += '<div class="cih-oge ben">' +
        '<span class="cih-simge" title="' + kac(kd('cih.tur_' + ben.tur, TUR_AD[ben.tur] || 'Cihaz')) + '">' + turSvg(ben.tur) + '</span>' +
        '<span class="cih-yazi"><div class="cih-ad' + (ben.adli ? '' : ' adsiz') + '">' + kac(ben.adli ? ben.ad : kd('cih.adsiz', 'Adsız cihaz')) + '</div>' +
        '<div class="cih-ust"><b>' + kac(kd('cih.bu', 'Bu cihaz')) + '</b>' + (ben.tarayici ? ' · ' + kac(ben.tarayici) : '') + '</div></span>' +
        '<button type="button" class="cih-kucuk ' + (ben.adli ? 'gri' : 'yesil') + '" data-is="ad">' + KALEM_SVG +
        kac(ben.adli ? kd('cih.ad_degistir', 'Adı değiştir') : kd('cih.ad_ver', 'Ad ver')) + '</button></div>';
      if (!ben.adli) h += '<div class="cih-ipucu">' + BILGI_SVG + '<span>' + kac(kd('cih.adsiz_ipucu',
        'Ad verirsen bu cihaz listede kalır; başka bir cihazdan buna çıkış yaptırabilirsin.')) + '</span></div>';
    }
    /* öbür kayıtlı cihazlar */
    if (!D.ilkGeldi) h += '<div class="cih-bos">' + kac(kd('cih.yukleniyor', 'Liste yükleniyor…')) + '</div>';
    else if (!digerleri.length) h += '<div class="cih-bos">' + kac(kd('cih.baska_yok', 'Başka kayıtlı cihaz yok.')) + '</div>';
    digerleri.forEach(function (c) {
      var istek = D.istenen[c.id], ust, tus = '';
      if (c.durum === 'istendi' || (istek && c.durum !== 'kapali')) {
        ust = '<span class="cih-nokta istendi"></span>' + kac((istek && Date.now() - istek < 15000) || (c.cik && Date.now() - c.cik < 15000)
          ? kd('cih.kapaniyor', 'Kapatılıyor…') : kd('cih.istendi', 'Çıkış istendi · cihaz açılınca kapanır'));
      } else if (c.durum === 'acik') {
        ust = '<span class="cih-nokta' + (simdiAcik(c) ? ' acik' : '') + '"></span>' + kac(simdiAcik(c) ? kd('cih.acik', 'Açık') : kd('cih.oturum_acik', 'Şu an açık değil')) + ' · ' + kac(kd('cih.son_gorulme', 'son görülme: {z}', { z: onceMetni(c.son) }));
        tus = '<button type="button" class="cih-kucuk" data-is="kapat" data-id="' + kac(c.id) + '">' + kac(kd('cih.kapat', 'Çıkış yaptır')) + '</button>';
      } else {
        ust = '<span class="cih-nokta"></span>' + kac(kd('cih.kapali', 'Kapalı')) + ' · ' + kac(kd('cih.son_kullanim', 'son kullanım: {z}', { z: onceMetni(c.son) })) +
          (c.eski ? ' · ' + kac(kd('cih.eski', 'uzun süredir kullanılmadı')) : '');
        /* kapalı kayıt silinebilir; işaretli kayıt sonuçlanana dek durur */
        tus = '<button type="button" class="cih-kucuk gri" data-is="sil" data-id="' + kac(c.id) + '">' + kac(kd('cih.kaldir', 'Kaldır')) + '</button>';
      }
      if (c.tarayici) ust += ' · ' + kac(c.tarayici);
      h += '<div class="cih-oge' + (c.durum === 'kapali' ? ' soluk' : '') + '">' +
        '<span class="cih-simge" title="' + kac(kd('cih.tur_' + c.tur, TUR_AD[c.tur] || 'Cihaz')) + '">' + turSvg(c.tur) + '</span>' +
        '<span class="cih-yazi"><div class="cih-ad">' + kac(c.ad) + '</div>' +
        '<div class="cih-ust">' + ust + '</div></span>' + tus + '</div>';
    });
    h += '</div><p class="cih-dip">' + kac(kd('cih.dip', 'Listede yalnız ad verdiğin cihazlar tutulur. Ad verilmeyen cihazda oturum ' +
      'bilgisayarda ve akıllı tahtada 40 dakika işlem yapılmayınca ya da gün bitince, telefonda gece yarısı kendiliğinden kapanır.')) + '</p>';
    h += '<button type="button" class="cih-tus cih-vazgec" data-is="vazgec">' + kac(kd('cih.vazgec', 'Vazgeç')) + '</button>';
    govde.innerHTML = h;
    if (D.duzen) {
      var g = document.getElementById('cihAdGir');
      if (g) {
        if (yazilan !== null) g.value = yazilan;
        if (odak || !D.odaklandi) { D.odaklandi = true; try { g.focus(); var n = g.value.length; g.setSelectionRange(n, n); } catch (e) { } }
      }
    }
  }

  function pencereAc() {
    stilKur();
    pencereKapat();
    var p = document.createElement('div');
    p.id = PENCERE_ID;
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-modal', 'true');
    p.innerHTML = '<div class="cih-kart"><div class="cih-bas"><span>' + kac(kd('cih.pencere', 'Çıkış yap')) + '</span>' +
      '<button type="button" class="cih-x" data-is="vazgec" aria-label="' + kac(kd('g.kapat', 'Kapat')) + '">✕</button></div>' +
      '<div class="cih-govde"></div></div>';
    document.body.appendChild(p);
    p.addEventListener('click', function (e) {
      if (e.target === p) { pencereKapat(); return; }
      var t = e.target.closest ? e.target.closest('[data-is]') : null;
      if (!t) return;
      var is = t.getAttribute('data-is'), id = t.getAttribute('data-id');
      if (is === 'vazgec') pencereKapat();
      else if (is === 'buradan') { pencereKapat(); buradanCik(); }
      else if (is === 'hepsi') { pencereKapat(); hepsindenCik(); }
      else if (is === 'kapat' && id) uzaktanCikar([id]);
      else if (is === 'sil' && id) kayitSil(id);
      else if (is === 'ad') { D.duzen = true; D.duzenHata = ''; D.odaklandi = false; pencereCiz(); }
      else if (is === 'adiptal') { D.duzen = false; D.duzenHata = ''; pencereCiz(); }
      else if (is === 'adkaydet') { var g = document.getElementById('cihAdGir'); adKaydet(g ? g.value : ''); }
      else if (is === 'adsil') adKaydet('');
      else if (is === 'oneri') {
        var gi = document.getElementById('cihAdGir');
        if (gi) { gi.value = t.getAttribute('data-ad') || ''; try { gi.focus(); } catch (x) { } }
      }
    });
    p.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'cihAdGir') { e.preventDefault(); adKaydet(e.target.value); }
    });
    document.addEventListener('keydown', escKapat, true);
    pencereCiz();
  }

  /* ------------------------------------------------- İŞLER */
  /* Ad ver / değiştir / kaldır (03.12.2026). Aynı adda kapalı bir kayıt varsa bu cihaz onun yerine geçer
     (verisi silinen tahta, yeni tarayıcı); aynı ad şu an açık bir cihazdaysa alınmaz.
     07.12.2026: işin kendisi adAyarla() — pencereden bağımsız, sonucu döner («Akıllı tahta» penceresi ve kumanda /
     Sınıf Ekranı paneli de kullanır); adKaydet yalnız Çıkış yap penceresi için. */
  function adEsi(ad) {
    for (var k in D.liste) {
      if (!sahip(D.liste, k) || k === CID) continue;
      var c = D.liste[k];
      if (adliMi(c, k) && !c.kaldir && ayniAd(c.ad, ad)) return { id: k, c: c };
    }
    return null;
  }
  function adAyarla(deger) {
    var y = String(deger == null ? '' : deger).trim().replace(/\s+/g, ' ').slice(0, 40);
    var bil = cihazBilgi();
    if (y && y === varsayilanAd(bil.tur, CID)) y = '';
    var u = kullanici(), g = {}, sil = silDeger(), cakisan = y ? adEsi(y) : null, kayitli = false;
    if (cakisan && oturumSurer(cakisan.c))
      return { ok: false, hata: kd('cih.ad_dolu', 'Bu ad şu an açık olan başka bir cihazda kullanılıyor. Başka bir ad yaz ya da önce o cihaza çıkış yaptır.') };
    if (cakisan && sil) g['cihazlar.' + cakisan.id] = sil;            /* eski kayıt bu cihaza geçer */
    try {
      if (y) localStorage.setItem('kidef_cihaz_ad', y); else localStorage.removeItem('kidef_cihaz_ad');
      localStorage.removeItem('kidef_tahta_ad');
    } catch (e) { }
    if (u && u.uid === D.uid && yetkili()) {
      var simdi = Date.now();
      if (y) {
        g['cihazlar.' + CID] = { ad: y, tarayici: bil.tarayici, tur: bil.tur, giris: cihazGirisi(u.uid) || (D.liste[CID] && +D.liste[CID].giris) || simdi,
                                  son: simdi, adli: 1 };
        D.dustu = false;                                              /* ad verildi: kayıt yeniden yazılabilir */
        yerelYaz(ANAHTAR_YAZ + '_' + u.uid, String(simdi));
        D.liste[CID] = g['cihazlar.' + CID];                         /* pencere hemen yeni adı göstersin */
        kayitli = true;
      } else if (D.liste[CID] && sil) { g['cihazlar.' + CID] = sil; D.silindi = true; delete D.liste[CID]; }
      if (cakisan && sil) delete D.liste[cakisan.id];
      if (Object.keys(g).length) guncelle(u.uid, g);
    }
    rozetTazele();
    return { ok: true, ad: y, kayitli: kayitli, varsayilan: varsayilanAd(bil.tur, CID) };
  }
  function adKaydet(deger) {
    var s = adAyarla(deger);
    if (s.ok) { D.duzen = false; D.duzenHata = ''; } else D.duzenHata = s.hata;
    pencereCiz();
  }
  /* bu cihazın adı ve öneriler («Akıllı tahta» penceresi, kumanda / Sınıf Ekranı paneli) */
  function adBilgi() {
    var bil = cihazBilgi(), b = D.liste[CID], l = siraliListe(), ozel = !!ozelAd();
    return {
      ad: bil.ad, adli: ozel, varsayilan: varsayilanAd(bil.tur, CID), tur: bil.tur, yetkili: yetkili(),
      kayitli: !!(ozel && b && adliMi(b, CID) && !b.kapali && !b.cik),
      oneri: l.filter(function (x) { return !x.ben && x.durum === 'kapali'; }).slice(0, 6).map(function (x) { return x.ad; }),
      digerAdlar: l.filter(function (x) { return !x.ben; }).map(function (x) { return x.ad; })
    };
  }
  /* eski API: tarayıcının soru kutusu yerine pencere açılır, ad verme kısmı açık */
  function adVer() { if (!document.getElementById(PENCERE_ID)) pencereAc(); D.duzen = true; D.odaklandi = false; pencereCiz(); }
  function buradanCik() {
    try { if (typeof window.cikisYap === 'function') { window.cikisYap(); return; } } catch (e) { }
    try { firebase.auth().signOut(); } catch (e) { }
  }
  function uzaktanCikar(idler) {
    var u = kullanici();
    if (!u || !idler.length) return Promise.resolve();
    var b = belge(u.uid); if (!b) return Promise.resolve();
    var g = {}, simdi = Date.now();
    idler.forEach(function (id) {
      if (id === CID) return;
      g['cihazlar.' + id + '.cik'] = simdi;
      D.istenen[id] = simdi;
    });
    pencereCiz();
    setTimeout(pencereCiz, 15500);
    try { return b.update(g).catch(function () { }); } catch (e) { return Promise.resolve(); }
  }
  /* BÜTÜN CİHAZLAR (03.12.2026): oturum numarası artar (adsız cihazlar da kapanır); açık kayıtlı cihazlara ve eski
     sürümün kayıtlarına (o sürüm numarayı bilmez) çıkış işareti; sonra bu cihaz çıkar. */
  function hepsindenCik() {
    var u = kullanici();
    if (!u) { buradanCik(); return; }
    D.cikiyor = true;                                /* kendi numara artışı bu cihazı «başka cihazdan kapatıldı» demesin */
    var g = {}, simdi = Date.now();
    try { g.oturumNo = firebase.firestore.FieldValue.increment(1); } catch (e) { }
    for (var k in D.liste) {
      if (!sahip(D.liste, k) || k === CID) continue;
      var c = D.liste[k];
      if (c && typeof c === 'object' && !c.cik && (!adliMi(c, k) || oturumSurer(c))) g['cihazlar.' + k + '.cik'] = simdi;
    }
    var p;
    try { p = belge(u.uid).update(g); } catch (e) { p = Promise.resolve(); }
    /* D.cikiyor çıkış bitene dek kalır (girişsiz olay sıfırlar): kendi kaydını kapatırken gelen belge bu cihazı
       «başka cihazdan kapatıldı» saymasın */
    zamanAsimi(Promise.resolve(p).then(function () { return true; }, function () { return false; }), 1500)
      .then(function () { buradanCik(); });
  }
  /* KALDIR = ÇIKIŞ + SİLME (09.12.2026) — yönetici: "çıkış yaparken eski cihazları kaldırınca kumanda özelliğini kullanırken
     kaldırılan eski cihazlar hala duruyor ve çevrimiçi gibi kalıyor". «Kapalı» görünen kayıt yalnız son görülmeye göre
     kapalıydı: o cihazda oturum (arka planda açık sekme, gece yarısına dek telefon) sürebiliyordu; «Kaldır» kaydı silince
     cihaz açık kalıyor, kumandanın «Açık cihazlar»ında görünmeye devam ediyor, açılınca kaydını yeniden yazıyordu.
     Şimdi «Kaldır» kayda kaldir + cik işareti koyar: listeden hemen düşer, kumandada görünmez (sistem/tahtagir.js), cihazda
     oturum sürüyorsa kapanır ve kaydını tamamen siler; hiç açılmazsa işaretli kayıt 7 gün sonra silinir. */
  function kayitSil(id) {
    var u = kullanici(); if (!u || id === CID) return;
    var sil = silDeger(); if (!sil) return;
    var g = {}, c = D.liste[id], simdi = Date.now();
    if (c && typeof c === 'object') { g['cihazlar.' + id + '.kaldir'] = simdi; g['cihazlar.' + id + '.cik'] = simdi; }
    else g['cihazlar.' + id] = sil;
    delete D.liste[id];
    pencereCiz();
    guncelle(u.uid, g);
  }

  /* ------------------------------------------------- ÇIKIŞ TUŞU */
  function rozetTazele() {
    var t = document.getElementById('logout-btn');
    if (!t) return;
    var n = (kullanici() && yetkili()) ? digerSayisi() : 0;       /* öğrencide rozet yok */
    var r = t.querySelector('.cih-rozet');
    if (n > 0) {
      stilKur();
      if (!r) { r = document.createElement('span'); r.className = 'cih-rozet'; t.appendChild(r); }
      if (r.textContent !== String(n)) r.textContent = String(n);
      t.title = kd('cih.tus_ipucu2', 'Çıkış Yap · hesabın kayıtlı {n} cihazda daha açık', { n: n });
    } else if (r) { r.parentNode.removeChild(r); t.title = kd('g.cikis', 'Çıkış Yap'); }
  }
  function arayuzTazele() {
    rozetTazele();
    if (document.getElementById(PENCERE_ID)) pencereCiz();
  }
  setInterval(arayuzTazele, 30000);

  /* Çıkış tuşu (hesap/auth.js → cikisOnayla) artık bu pencereyi açar.
     Misafirde eskisi gibi doğrudan çıkar; öğrencide (24.10.2026) eski kısa
     onay sorulur — cihaz listesi yalnız öğretmen ve yöneticide. */
  function onaySar() {
    if (typeof window.cikisOnayla !== 'function' || window.cikisOnayla.__kidefCihaz) return;
    var eski = window.cikisOnayla;
    var yeni = function () {
      var misafir = false;
      try { misafir = (typeof appState !== 'undefined' && appState.currentUser === 'Misafir Öğrenci'); } catch (e) { }
      if (misafir || !kullanici() || !yetkili()) return eski.apply(this, arguments);   /* öğrenci: kısa onay */
      pencereAc();
    };
    yeni.__kidefCihaz = 1;
    window.cikisOnayla = yeni;
  }
  onaySar();
  window.addEventListener('load', onaySar);
  setTimeout(onaySar, 1500);

  window.KidefCihazlar = {
    ac: pencereAc, kapat: pencereKapat, liste: siraliListe, kimlik: function () { return CID; },
    ad: function () { return cihazBilgi().ad; },
    adVer: adVer, adKaydet: adKaydet,
    adAyarla: adAyarla, adBilgi: adBilgi,                 /* penceresiz ad verme (07.12.2026) */
    cikar: uzaktanCikar, _d: D
  };
})();
