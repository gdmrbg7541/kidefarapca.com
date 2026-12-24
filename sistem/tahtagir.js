/* =====================================================================
   KIDEF · TAHTAYA YANSIT — ana sayfa düğmesi ve paneli    sistem/tahtagir.js
   ---------------------------------------------------------------------
                                                            17.10.2026
   Öğretmen: "sadece site için çalışsa yeter, sadece çok pratik olsun,
   mümkün olduğu kadar gecikme az olsun ... index te güzel bi arayüz
   ekleyelim".

   · Başlıktaki "Tahta" düğmesi (yalnız giriş yapmış öğretmen/yönetici)
     paneli açar: "Bu bilgisayardan yansıt" (tahta.html?rol=yansit) ya da
     "Bu cihaz tahta" (tahta.html?rol=izle). Panel canlı durumu da gösterir
     (tahtan bağlı mı, bilgisayarın yansıtıyor mu).
   · Tahta olarak kullanılan cihaz bunu hatırlar (localStorage
     kidef_tahta_cihaz = 'tahta'): ana sayfası açık dururken bilgisayarda
     yansıtma başlarsa HEMEN tahta görünümüne geçer — tahtaya hiç dokunmak
     gerekmez. (18.10.2026, öğretmen: "akıllı tahta olarak kullanılan
     cihazda geri sayım ve akıllı tahta veya bilgisayar olarak kullan
     ekranı çıkıyor buna hiç gerek yok": 5 saniyelik geri sayım sorusu
     kalktı; tahta cihazında başlıktaki düğme de seçim paneli açmadan
     doğrudan tahta görünümünü açar. Tahta görünümünden "Çık" ile
     ayrılınca aynı yansıtma sürdükçe geri dönülmez; yeni yansıtmada döner.
     "Bu cihaz tahta değil" bağlantısı tahta görünümünün bekleme ekranında.)
   · KUMANDA DÖNÜŞÜ (18.10.2026): bir dersin kumandası olan telefon/bilgisayar
     siteyi yeniden açınca (tarayıcı kapanmıştı, sekme gitti) ders tahtada hâlâ
     sürüyorsa ana sayfa kendiliğinden kumandaya döner, kaldığı yerden
     (tahtadaki sayfa geçmişiyle açılır; tahta yenilenmez). "Bitir" ile
     bitirilen derse dönülmez.
   · Canlı veritabanı (Firebase Realtime Database) yalnız gerektiğinde
     yüklenir: panel açılınca, cihaz tahta olarak işaretliyse ya da bu cihaz
     az önce bir dersin kumandasıysa.
   · SEÇİM PENCERESİ (21.10.2026) — öğretmen: "akıllı tahtaya dokununca iki
     seçenek çıksın ama tam sayfa olarak değil popup olarak: bu cihazı kumanda
     olarak kullan, ya da bu cihazı Sınıf Ekranı olarak kullan". Düğme artık
     her cihazda — Sınıf Ekranı olarak işaretli cihazda da — aynı küçük
     pencereyi açar; 18.10'daki "doğrudan tahta görünümü" kestirmesi kalktı.
     Kumandadan yansıtma başlayınca işaretli cihazın kendiliğinden geçmesi
     sürüyor (soruKontrol).
   · CİHAZ ARANIYOR (24.10.2026) — öğretmen: "kumandaya basınca aynı hesaptan
     giriş yapan 2. cihaz olmadıkça bu cihazı kumanda olarak kullan tuşu
     yeşil olmasın, cihaz aranıyor gibi bi yazı görünebilir". Kumanda
     seçeneği yalnız aynı hesabın başka bir cihazı Sınıf Ekranı olarak şu an
     hazırsa yeşil (Sınıf Ekranı sayfası açık — izle/ — ya da işaretli
     cihazda site açık — hazir/); tuşta «Cihaz aranıyor…» / «Cihaz bulundu».
     İşaretli cihaz site açıkken tahta/<uid>/hazir/<kimlik> yazar, bağlantı
     kopunca sunucu siler (onDisconnect).
   · AÇIK CİHAZDAN SEÇ (01.11.2026) — öğretmen: "kumanda özelliğinde kumanda olan cihaz ve
     yansıtılan cihazdan da girince sonra bağlanıyor bazen, iki cihaz da internete bağlı ve aynı
     öğretmen hesabıyla giriş yapılmışsa direkt başlamalı, ister kumanda olacak cihazdan
     yansıtılacak cihazı seçelim, ister yansıtılacak cihazdan kumanda seçelim". Pencerede, iki
     seçeneğin altında aynı hesabın sitesi şu an açık öbür cihazları: kumanda seçeneğinin altındakine
     dokununca o cihaz Sınıf Ekranı olur (kendiliğinden tahta.html?rol=izle), bu cihaz kumanda; Sınıf
     Ekranı seçeneğinin altındakine dokununca o cihaz kumanda olur (tahta.html?rol=yansit), bu cihaz
     Sınıf Ekranı. Öbür cihaza dokunmak, onu işaretlemek gerekmez.
     KAPI ZİLİ hesabın kendi belgesi (kullanicilar/<uid>): hesap/cihazlar.js ve sistem/kilit.js bu
     belgeyi zaten canlı dinliyor — Firestore aynı belgenin dinleyicilerini tek dinlemede birleştirir,
     yeni bağlantı yok; Realtime Database'e her cihazdan bağlanılmaz (eşzamanlı bağlantı sınırı).
       tahtaYokla = { y, k, t }            pencere açıkken 12 sn'de bir «kim açık?» (07.12.2026'ya dek en çok 8 kez)
       tahtaYanit.<kimlik> = { y, yy, ab, ad, tur, t }   ana sayfası açık ve EKRANDA (ya da bildirim gösterebilen: ab) öğretmen cihazının cevabı
       tahtaCagri.<kimlik> = { n, rol, k, ad, t }  rol: 'izle' (Sınıf Ekranı ol) | 'yansit' (kumanda ol)
     Cihazların saati karşılaştırılmaz: sayfa açıldığında belgede duran yoklamaya cevap verilmez,
     duran çağrı işlenmez, silinir (TABAN); yalnız sayfa açıkken gelen işlenir. Bir çağrıyı bir sekme
     işler (localStorage kidef_tahta_cagri; önce görünen sekme). Aynı cihazın birden çok sekmesi
     açıksa Sınıf Ekranı'na / kumandaya yalnız biri geçer (Web Locks kidef_tahta_gecis; işaretli
     cihazın kendiliğinden geçişi de). Kural değişmedi: hesap kendi
     belgesini rolünü değiştirmeden güncelleyebiliyor.
   · BAĞLANTI ONAYI (10.11.2026) — öğretmen: "kumanda olarak seçilen bi cihazla yansıtılacak cihaz arasında şu olsun,
     kumanda olan cihazdan yansıtılacak cihaz seçildiğinde yansıtılacak cihazda bildirim gelsin, onaylanınca bağlansın"
     ve "zaten listeden seçmeyince bağlanma olmasın, listeden seçtikten sonra olmalı". «Sınıf Ekranı olacak cihaz»
     listesinden bir cihaza dokunulunca o cihazda «… bağlanmak istiyor» penceresi (Onayla / Reddet) çıkar; yalnız
     Onayla'da bağlanılır (hedef Sınıf Ekranı olur, istek yapan kumanda olur). Reddet'te, 60 sn cevapsızlıkta ya da
     kumandada «İptal»de (pencereyi kapatmak da iptaldir) bağlanılmaz. Hedef ana sayfadaysa (bu dosya):
       tahtaCagri.<hedef> = { n, rol:'izle', onay:1, k, ad, t }   hedefte onay penceresi (onayCagri)
       tahtaCevap.<istek yapan> = { n, d, t }                      d: goruldu (pencere açıldı) | onay | red
     Hedef Sınıf Ekranı sayfasındaysa (orada Firestore yok; ana sayfada da Realtime Database bağlantısı yok) aynı iş
     Realtime Database'te: tahta/<uid>/istek/<hedef> = { n, k, ad, t (sunucu saati) } ve
     tahta/<uid>/istekCevap/<istek yapan> = { n, d, t } (hedef tarafı: sistem/tahta.js → istekKur). Kural değişmedi.
     Listeden seçmeden bağlantı OLMAZ: «Bu cihazı kumanda olarak kullan» artık bağlamaz, listeyi gösterir ve yeniden
     arar; Sınıf Ekranı olarak işaretli cihaz da yansıtma başlayınca kendiliğinden geçmez (OTO_GECIS = false).
     Değişmeyenler: Sınıf Ekranı'ndan kumanda seçmek (ters yön), karekod, kumandanın kaldığı yere dönüşü.
   · BAĞLANMA KARTI İKİ YÖNDE (06.12.2026) — öğretmen: "kumanda özelliğini kullanırken kumanda olacak veya akıllı tahta olacak
     cihazdan diğer cihaz seçilince karşı cihazda bağlansın mı diye bağlanma kartı çıksın". «Kumanda olacak cihaz» listesinden
     bir cihaza dokunulunca da o cihaz artık kendiliğinden kumandaya dönmez: orada «… bağlanmak istiyor» kartı (Onayla /
     Reddet) çıkar, yalnız Onayla'da bağlanılır (o cihaz kumanda olur, istek yapan Sınıf Ekranı). Bekleme kutusu, İptal,
     60 sn süresi ve cevaplar «Sınıf Ekranı olacak cihaz» yönüyle aynı:
       tahtaCagri.<hedef> = { n, rol:'yansit', onay:1, k, ad, t }   hedefte kart (onayCagri)
       tahtaCevap.<istek yapan> = { n, d, t }                        d: goruldu | onay | red
     Bu cihaza gelen HER çağrı kartla sorulur: onay alanı olmayan (sayfası bu sürümden önce açılmış cihazın gönderdiği)
     çağrı da. Sormadan geçiş yalnız KARTSIZ_GECIS = true ile. Hedefin sayfası eski sürümse kartı tanımaz, sormadan
     kumandaya dönüp isteği siler; istek yapan cihaz o cihazın yeni bir yansıtma başlattığını görünce Sınıf Ekranı olur
     (kapananBak). Değişmeyenler: «Bu cihazı Sınıf Ekranı olarak kullan» tuşu, karekod, kumandanın kaldığı yere dönüşü.
   · YALNIZ AÇIK CİHAZLAR (07.12.2026) — öğretmen: "açık olmayan cihazlar eşleştirilirken görünmesin". Pencerede yalnız sitesi
     ŞU AN ekranda olan cihazlar görünür:
       - Kayıtlı ama o an açık olmayan Sınıf Ekranı satırı («şu an açık değil — açılınca kumandaya bağlanır») gösterilmez.
       - Sayfası gizli cihaz (arka sekme, küçültülmüş pencere, kilitli telefon) yoklamaya cevap vermez; gizlenirken ya da
         kapanırken süren yoklamaya verdiği cevabı geri alır (öbür cihazın listesinden hemen düşer), yeniden görününce
         cevaplar. İşaretli cihaz (hazir/) da ancak yoklamaya cevap verdiyse sayılır.
       - Yoklama pencere açık ve ekrandayken sürer (eskiden 8 yoklamadan sonra duruyor, liste bayatlıyordu); yeni yoklamaya
         6 sn içinde cevap vermeyen cihaz listeden düşer. Pencereye 5 dk dokunulmazsa yoklama durur ve yoklamayla bulunan
         cihazlar listeden çıkar; ekrana dokununca yeniden aranır.
       - Cevaptaki yy: cihazın az önce cevapladığı öbür yoklamalar (iki cihazda pencere aynı anda açıkken üçüncü cihaz iki
         listede de dursun diye).
     Sınıf Ekranı sayfası açık cihazlar (izle/) eskisi gibi canlı kayıttan gelir (bağlantı kopunca sunucu siler).
   · İKİ ADIMLI PENCERE + BİLDİRİMLE İSTEK (07.12.2026) — öğretmen: "istek giden cihazda onay istemeli, ... istek giden cihazda
     direkt bildirim çıkmalı o cihazdan kumanda kısmına girmeden otomatik gelmeli bu istek, ayrıca kumanda kısmına basınca bu
     cihazı kumanda olarak kullan, bu cihazı Sınıf Tahtası olarak kullan diye iki seçenek çıksın birisine tıklayınca onun
     menüsüne girsin" · "gerekirse site çerezlerini güncelleyelim, tüm izinler alınsın" · "kumandadan sınıf tahtasına cihazına
     hemen bildirim gitmiyor, kumandadan tahtaya istek atınca tahtadan da kumandayı seçmek gerekiyor".
       - Pencere önce yalnız iki seçeneği gösterir; dokunulan seçeneğin menüsüne girilir (GORUNUM '' | 'kumanda' | 'ekran'):
         geri tuşu, açık cihazlar, bekleme kutusu, arama durumu. Sınıf Ekranı menüsünün altında «Kumanda seçmeden Sınıf Ekranı
         olarak aç» (eskiden seçeneğin kendisi bunu yapıyordu). Menüden geri dönmek de (pencereyi kapatmak gibi) bekleyen isteği
         iptal eder; Esc pencereyi kapatır.
       - «Sınıf Ekranı olacak cihaz»ın Sınıf Ekranı sayfası da açıksa (izle/) istek İKİ YOLDAN gider: hesabın belgesi
         (tahtaCagri — ana sayfası) + canlı veritabanı (istek/ — Sınıf Ekranı sayfası). Eskiden yalnız canlı veritabanına
         gidiyordu: o cihazda önde duran sayfa ana sayfaysa kart çıkmıyor, tahtadan da seçmek gerekiyordu. Hangisi cevaplarsa
         o geçerli; öbürü geri alınır (istekBit).
       - Site o cihazda arka plandaysa (başka sekme ya da uygulama önde, pencere küçültülmüş) istek TARAYICI BİLDİRİMİYLE gelir:
         «… bağlanmak istiyor» (Reddet / Onayla); dokununca sitenin sekmesi öne gelir. Bildirim izni: pencere ilk açılışta (bir
         dokunuşla açıldığı için tarayıcı sorabilir) bir kez kendiliğinden istenir; sonra penceredeki «İzin ver» satırı. Bildirim
         sistem/tahtabildirim-sw.js servis çalışanıyla gösterilir (Android'de tek yol; kapsamında sayfa yok, ağa karışmaz);
         düğmeler sekmeye BroadcastChannel('kidef-kumanda') ile gelir, bildirimi gösteren sekme (BIL.sekme) cevaplar.
       - Bildirim gösterebilen cihaz arka plandayken de yoklamaya cevap verir (tahtaYanit.ab = 1): listede «arka planda ·
         bildirimle sorulur». Gösteremeyen cihaz arka plandayken cevap vermez (YALNIZ AÇIK CİHAZLAR).
       - Sitede çerez onayı yok (yalnız işlev için yerel depolama); gereken tek izin tarayıcının bildirim izni.
   · BU CİHAZIN ADI (07.12.2026) — öğretmen: "kumanda cihazından da kendini isimlendirme özelliği ekleyelim, hatta kumanda svg
     sine basınca böyle bi ayar olsun, böylece isimlendirilmiş cihazları otomatik kaydetmek için kolaylık olur".
       - Pencerenin ana görünümünün başında «Bu cihaz» satırı: adı (adsızsa «Adsız cihaz · Telefon 7QX») ve «Ad ver» / «Adı
         değiştir». Dokununca satır yerinde ad kutusuna döner: öneriler (cihaz türüne göre iki ad; bu hesapta daha önce kayıtlı,
         şu an kapalı cihazların adları), Kaydet / Vazgeç / Adı kaldır; Enter kaydeder, Esc vazgeçer (pencere kapanmaz).
       - Kayıt hesap/cihazlar.js adAyarla() ile — Çıkış yap penceresindeki ad verme ile aynı kural (açık bir cihazın adı
         alınamaz; kapalı bir kaydın adı seçilirse bu cihaz onun yerine geçer). Ad verilen cihaz kayıtlı cihazlara HEMEN yazılır.
       - Yeni ad öbür cihazların açık listesine hemen gider: bu cihazın süren yoklamaya verdiği cevaptaki ad düzeltilir (cevap
         yoksa yoklama yeniden cevaplanır); Sınıf Ekranı olarak işaretli cihazın «hazır» kaydı da yeni adla (adYay).
   · TAHTAYI HATIRLA (13.12.2026) — öğretmen: "telefon tahtayla bir kez eşleşsin, sonraki derslerde kendiliğinden bağlansın".
       - Bağlanma kartında «Bu cihazı hatırla» kutusu (önceden işaretli). Onaylanınca İKİ cihaz da birbirini hatırlar
         (yalnız o cihazda: localStorage kidef_tahta_guven = { <kimlik>: { ad, r, t } } · r: öbür cihazın olduğu şey —
         'izle' Sınıf Ekranı | 'yansit' kumanda). Kartı onaylayan kendisi yazar; isteyen cihaz cevaptaki h: 1'i görünce yazar.
       - Hatırlanan cihazdan gelen istek kart sormadan onaylanır (ana sayfada onayCagri, Sınıf Ekranı sayfasında
         sistem/tahta.js istekGeldi). Listeden seçme kuralı (10.11.2026) sürer: bağlantıyı yine öğretmen başlatır.
       - Pencerenin ana görünümünde, hatırlanan cihaz şu an açıksa tek dokunuşluk «<ad> ile bağlan» düğmesi; altında
         «Hatırlanan cihazlar: … · Unut» (Unut yalnız bu cihazın listesini siler). 180 gün kullanılmayan kayıt düşer.
       - Kural değişikliği yok (tahtaCevap.<kimlik>.h ve istekCevap/<kimlik>/h yeni alan; sahibinin belgesi / kendi dalı).
   · YALNIZ ADI OLAN VE GİRİŞLİ CİHAZLAR (23.12.2026) — öğretmen: "yansıtılacak cihazlar hafızada tutulmasın ... sadece o cihaz
     isimlendirilmişse ve aynı hesapla giriş yapılmışsa görünsün".
       - Listeler, «Cihaz bulundu» ve durum satırı yalnız AD VERİLMİŞ ve şu an bu hesapla girişli cihazları gösterir (gorunurMu).
         Adsız cihaz («Telefon 7QX» biçimi: ad kimliğin son 3 harfiyle biter) hiç görünmez; ad verilince hemen listeye gelir.
       - Çıkış yapmış cihaz (cihazlar.<kimlik>.kapali, cevabından sonra) hemen düşer.
       - «Hatırlanan cihazlar» satırı da yalnız şu an açık olanları yazar; adsız cihaz hatırlanmaz (guvenOku / guvenEkle;
         sistem/tahta.js'te aynısı), eskiden hatırlanmış adsız kayıtlar düşer.
   · GİRİŞİ SÜREN CİHAZLAR DA (23.12.2026) — öğretmen: "önceden giriş yaptığımız bir cihaz eğer şu an hala giriş yapılmışsa
     görünmeli". Adlı cihazın sitesi o an önde değilse (kilitli telefon, arka sekme, kapalı sayfa) yoklamaya cevap gelmez; oturumu
     sürüyorsa (hesap/cihazlar.js liste(): durum 'acik') yine listede: «girişli · orada siteyi aç» (uzak). Cihazda site o sırada
     açılırsa duran istek kartla sorulur (belgeGeldi, TAZE_ISTEK).
   · BOŞUNA BEKLEME YOK (23.12.2026) — öğretmen: "eskiden kalan bir cihaz ... ona tıkladım yanlışlıkla ... giriş yapmamışsa
     beklemede kalmamalı, iptal olmalı". Seçilen cihaz isteği SESSIZ_SURE içinde görmezse (goruldu gelmez: site kapalı, giriş yok)
     ya da beklerken çıkış yaparsa istek iptal olur (istekBit 'yok'). İsteği gören cihaza cevap için 60 sn tanınır.
   · LİSTEDE YALNIZ CEVAP VEREN CİHAZ (24.12.2026) — öğretmen: "kumanda seçilen cihazdan yansıtılacak cihaz görünmüyor ...
     silinen eski cihazlar veya çıkış yapmış cihazlar hala çevrim içi görünüyor".
       - Kayıttaki son görülmeye bakıp «girişli» saymak (23.12.2026, uzak) KALKTI: çıkışını bildiremeyen cihaz gün sonuna dek
         görünüyordu. Cihaz ancak kendisi cevap verirse listede; oturumu kapalı cihaz cevap veremez.
       - Buna karşılık girişli cihaz arka plandayken de cevap verir (bildirim izni olmasa da): ab 1 bildirimle sorulur,
         2 o cihazda siteyi öne getirmek gerekir.
       - Sınıf Ekranı kaydı (izle/) dakikada bir ts yazar (sistem/tahta.js); IZLE_TAZE'den eskiyse kalıntıdır, sayılmaz.
       - Adsız ama açık cihaz listeye girmez; altta «adı yok» notuyla söylenir (adsizNot) — öğretmen neden görünmediğini bilsin.
       - × yalnız pencere kapanana dek gizler; eskiden cihaz listeden kalıcı düşebiliyordu.
   Motor ve veritabanı kuralı: sistem/tahta.js.
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefTahtaGir) return;

  /* TAHTA KABUĞUNUN İÇİNDE HİÇBİR ŞEY YAPMA (17.10.2026) — öğretmen:
     "akıllı tahtada yansıtma açılmışken gereksiz yere bir süre sonra
     bildirim çıkıyor". tahta.html siteyi kidefTahta adlı çerçevede açar;
     tahtanın çerçevesindeki ana sayfa "Bilgisayarın yansıtıyor" sorusunu
     gösterip 5 saniye sonra kabuğun içinde ikinci bir kabuk açıyordu
     (bilgisayarda da "Tahta bağlandı" tekrar tekrar). Kabuğun kendi
     şeridi var: çerçevede düğme, panel ve soru yok. */
  var KABUKTA = (function () {
    try {
      if (window.name === 'kidefTahta') return true;
      return window.parent !== window && !!window.parent.KidefTahta;
    } catch (e) { return window.name === 'kidefTahta'; }
  })();
  if (KABUKTA) {
    window.KidefTahtaGir = { ac: function () { }, kapat: function () { }, kabukta: true };
    return;
  }

  /* sistem/tahta.js'teki adresle aynı olmalı */
  var VT_ADRES = 'https://kidefarapca-98f9c-default-rtdb.europe-west1.firebasedatabase.app';
  var SDK = 'https://www.gstatic.com/firebasejs/8.10.1/firebase-database.js';

  function $(id) { return document.getElementById(id); }
  function kd(k, tr, yer) {
    var m = (window.KidefDil && window.KidefDil.metin) ? window.KidefDil.metin(k, tr) : tr;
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
  function kullanici() {
    try { var u = window.firebase && firebase.auth && firebase.auth().currentUser; return (u && !u.isAnonymous) ? u : null; } catch (e) { return null; }
  }
  function ogretmenMi() {
    if (!kullanici()) return false;
    try { if (typeof appState !== 'undefined' && appState && /^(teacher|admin)$/.test(appState.userRole || '')) return true; } catch (e) { }
    try {
      var r = JSON.parse(localStorage.getItem('kidefRolBilgi') || 'null');
      if (r && r.uid === kullanici().uid && (r.ogretmen || /^(teacher|admin)$/.test(r.rol || ''))) return true;
    } catch (e) { }
    return false;
  }
  function tahtaCihazi() { try { return localStorage.getItem('kidef_tahta_cihaz') === 'tahta'; } catch (e) { return false; } }
  function cihazYaz(v) { try { if (v) localStorage.setItem('kidef_tahta_cihaz', v); else localStorage.removeItem('kidef_tahta_cihaz'); } catch (e) { } }

  /* ------------------------------------------------------------ stil */
  var STIL = [
    '#thgPerde{position:fixed;inset:0;z-index:2500;background:rgba(15,42,67,.55);display:flex;align-items:center;justify-content:center;padding:16px;',
    ' backdrop-filter:blur(2px);animation:thgAc .18s ease}',
    '@keyframes thgAc{from{opacity:0}}',
    '#thgKutu{position:relative;width:min(680px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:22px;',
    ' box-shadow:0 24px 70px rgba(15,42,67,.35);padding:22px 24px 18px;color:#0f2a43;font-family:inherit}',
    '#thgKutu .thg-kapat{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:#f1f5f9;',
    ' color:#334155;font-size:20px;line-height:36px;cursor:pointer}',
    '#thgKutu .thg-kapat:hover{background:#e2e8f0}',
    '.thg-ust{display:flex;align-items:center;gap:16px;margin:0 40px 14px 0}',
    '.thg-ust svg{width:118px;height:auto;flex:none}',
    '.thg-ust h2{margin:0 0 4px;font-size:1.45rem;line-height:1.2}',
    '.thg-ust p{margin:0;color:#475569;font-size:.95rem;line-height:1.45}',
    '#thgKutu.thg-kucuk{width:min(470px,100%);box-sizing:border-box;padding:20px 20px 16px;border-radius:20px}',
    '.thg-kucuk .thg-ust{margin:0 36px 14px 0;gap:12px}',
    '.thg-logo{width:48px;height:48px;border-radius:14px;background:#e8f6f2;color:#0E7C66;display:grid;place-items:center;flex:none}',
    '.thg-logo svg{width:30px;height:30px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-kucuk .thg-ust h2{font-size:1.3rem}',
    '.thg-secenekler{display:flex;flex-direction:column;gap:10px}',
    '.thg-sec{display:flex;align-items:center;gap:12px;width:100%;text-align:start;border:1.5px solid #e2e8f0;border-radius:16px;padding:12px;',
    ' background:#fbfdff;color:#0f2a43;font:inherit;cursor:pointer;transition:border-color .15s, box-shadow .15s, transform .15s}',
    '.thg-sec:hover,.thg-sec:focus-visible{border-color:#16A085;box-shadow:0 8px 22px rgba(22,160,133,.15);transform:translateY(-1px);outline:none}',
    '.thg-sec .thg-sim{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;flex:none;color:#fff;',
    ' background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 4px 12px rgba(14,124,102,.25)}',
    '.thg-sec.ikincil .thg-sim{background:#0f2a43;box-shadow:0 4px 12px rgba(15,42,67,.25)}',
    '.thg-sec .thg-sim svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-sec .thg-yazi{flex:1;min-width:0}',
    '.thg-sec b{display:block;font-size:1.02rem;line-height:1.25}',
    '.thg-sec small{display:block;color:#5b6b7c;font-size:.82rem;line-height:1.4;margin-top:3px}',
    '.thg-sec .thg-ok{width:18px;height:18px;flex:none;color:#94a3b8;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-kucuk .thg-tahtalar{margin:-2px 0 2px 16px;padding-inline-start:12px;border-inline-start:2px solid #cfe9e2}',
    '.thg-kucuk .thg-tahtalar[hidden]{display:none}',
    '.thg-secim{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.thg-kart{border:1.5px solid #e2e8f0;border-radius:16px;padding:14px 14px 12px;display:flex;flex-direction:column;gap:6px;background:#fbfdff;',
    ' transition:border-color .15s, box-shadow .15s, transform .15s}',
    '.thg-kart:hover{border-color:#16A085;box-shadow:0 8px 22px rgba(22,160,133,.15);transform:translateY(-1px)}',
    '.thg-kart.secili{border-color:#16A085;background:#effaf6}',
    '.thg-kart .thg-sim{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:#e8f6f2;color:#0E7C66}',
    '.thg-kart .thg-sim svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-kart h3{margin:2px 0 0;font-size:1.05rem}',
    '.thg-kart p{margin:0;color:#5b6b7c;font-size:.86rem;line-height:1.45;flex:1}',
    '.thg-dug{margin-top:6px;border:0;border-radius:11px;padding:11px 14px;font:inherit;font-weight:800;font-size:.95rem;color:#fff;cursor:pointer;',
    ' background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 4px 14px rgba(14,124,102,.28)}',
    '.thg-dug:hover{filter:brightness(1.06)}',
    '.thg-dug.ikincil{background:#0f2a43;box-shadow:0 4px 14px rgba(15,42,67,.25)}',
    '.thg-durum{margin-top:12px;display:flex;align-items:center;gap:8px;font-size:.88rem;color:#334155;background:#f8fafc;border-radius:12px;padding:9px 12px}',
    '.thg-nokta{width:10px;height:10px;border-radius:50%;background:#94a3b8;flex:none}',
    '.thg-nokta.canli{background:#22c55e;box-shadow:0 0 0 3px rgba(34,197,94,.25)}',
    '.thg-nokta.bekle{background:#f59e0b}',
    '.thg-not{margin:10px 2px 0;color:#64748b;font-size:.8rem;line-height:1.45}',
    '.thg-not a{color:#0E7C66;font-weight:700;cursor:pointer;text-decoration:underline}',
    '.thg-tahtalar{margin:4px 0 2px;display:flex;flex-direction:column;gap:6px}',
    '.thg-tahtalar .thg-bas{font-size:.78rem;font-weight:800;color:#64748b;letter-spacing:.3px;text-transform:uppercase}',
    '.thg-tahtalar label{display:flex;align-items:flex-start;gap:8px;padding:7px 9px;border:1.5px solid #e2e8f0;border-radius:10px;background:#fff;cursor:pointer;',
    ' font-size:.86rem;line-height:1.35;color:#0f2a43}',
    '.thg-tahtalar label:has(input:checked){border-color:#16A085;background:#effaf6}',
    '.thg-tahtalar input{margin:3px 0 0;accent-color:#16A085;flex:none}',
    '.thg-tahtalar b{display:block}',
    '.thg-tahtalar small{display:block;color:#5b6b7c;font-size:.78rem}',
    '.thg-tahtalar .thg-yok{font-size:.82rem;color:#64748b;background:#f8fafc;border-radius:10px;padding:8px 10px}',
    /* tek Sınıf Ekranı satırı; Sınıf Ekranı seçiliyken yeşil kumanda seçeneği; bildirim (21.10.2026) */
    '.thg-ekran{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:10px;background:#f8fafc;font-size:.86rem;line-height:1.35;color:#0f2a43}',
    '.thg-ekran .thg-nokta{margin-top:4px}',
    '.thg-ekran b{display:block}',
    '.thg-ekran small{display:block;color:#5b6b7c;font-size:.78rem}',
    '.thg-sec.vurgu{background:linear-gradient(135deg,#16A085,#0E7C66);border-color:#0E7C66;color:#fff;box-shadow:0 8px 22px rgba(14,124,102,.3)}',
    '.thg-sec.vurgu small{color:rgba(255,255,255,.88)}',
    '.thg-sec.vurgu .thg-sim{background:rgba(255,255,255,.2);box-shadow:none}',
    '.thg-sec.vurgu .thg-ok{color:#fff}',
    '.thg-sec.vurgu:hover,.thg-sec.vurgu:focus-visible{border-color:#0b6b58;box-shadow:0 10px 26px rgba(14,124,102,.38)}',
    /* cihaz aranıyor / bulundu satırı (24.10.2026) */
    '.thg-ara{display:flex;align-items:center;gap:8px;margin-top:7px;font-size:.8rem;font-weight:800;line-height:1.3;color:#64748b}',
    '.thg-ara:empty{display:none}',
    '.thg-radar{position:relative;width:12px;height:12px;flex:none;border-radius:50%;background:#94a3b8}',
    '.thg-radar::before,.thg-radar::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid #94a3b8;opacity:0;',
    ' animation:thgRadar 1.8s ease-out infinite}',
    '.thg-radar::after{animation-delay:.9s}',
    '@keyframes thgRadar{0%{transform:scale(.35);opacity:.9}100%{transform:scale(1.15);opacity:0}}',
    '.thg-ara .thg-tik{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-sec.vurgu .thg-ara{color:#fff}',
    '.thg-ipucu{font-size:.8rem;line-height:1.4;color:#64748b;background:#f8fafc;border-radius:10px;padding:8px 10px}',
    /* açık cihazdan seç (01.11.2026) */
    '.thg-cihazlar{margin:-2px 0 2px 16px;padding-inline-start:12px;border-inline-start:2px solid #cfe9e2;display:flex;flex-direction:column;gap:6px}',
    '.thg-cihazlar.ekran{border-inline-start-color:#d5dde8}',
    '.thg-cihazlar[hidden]{display:none}',
    '.thg-cihazlar .thg-bas{font-size:.74rem;font-weight:800;color:#64748b;letter-spacing:.3px;text-transform:uppercase}',
    '.thg-cipler{display:flex;flex-wrap:wrap;gap:6px}',
    '.thg-cip{display:inline-flex;align-items:center;gap:9px;max-width:100%;box-sizing:border-box;border:1.5px solid #bfe3d8;background:#f2fbf8;color:#0f2a43;',
    ' border-radius:12px;padding:7px 12px 7px 9px;font:inherit;font-size:.88rem;font-weight:800;line-height:1.2;cursor:pointer;text-align:start;',
    ' transition:border-color .15s, box-shadow .15s, transform .15s, background .15s}',
    '.thg-cip:hover,.thg-cip:focus-visible{border-color:#16A085;background:#e6f6f1;box-shadow:0 6px 16px rgba(22,160,133,.2);transform:translateY(-1px);outline:none}',
    '.thg-cihazlar.ekran .thg-cip{border-color:#d5dde8;background:#f6f8fb}',
    '.thg-cihazlar.ekran .thg-cip:hover,.thg-cihazlar.ekran .thg-cip:focus-visible{border-color:#0f2a43;background:#eef2f7;box-shadow:0 6px 16px rgba(15,42,67,.16)}',
    '.thg-cip > svg{width:22px;height:22px;flex:none;fill:none;stroke:#0E7C66;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-cihazlar.ekran .thg-cip > svg{stroke:#0f2a43}',
    '.thg-cip > span{min-width:0}',
    '.thg-cip b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.thg-cip small{display:flex;align-items:center;gap:5px;margin-top:2px;font-size:.72rem;font-weight:700;color:#5b6b7c}',
    '.thg-cip small .thg-nokta{width:7px;height:7px}',
    '.thg-cip:disabled{opacity:.75;cursor:progress;transform:none}',
    /* listeden çıkar × (11.12.2026) */
    '.thg-cipkap{position:relative;display:inline-flex;max-width:100%}',
    '.thg-cipkap > .thg-cip{padding-right:34px}',
    '.thg-cipx{position:absolute;top:50%;right:5px;transform:translateY(-50%);z-index:1;width:24px;height:24px;padding:0;border:0;border-radius:50%;',
    ' display:flex;align-items:center;justify-content:center;background:rgba(15,42,67,.07);color:#5b6b7c;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.thg-cipx::after{content:"";position:absolute;inset:-8px;border-radius:50%}',
    '.thg-cipx svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}',
    '.thg-cipx:hover,.thg-cipx:focus-visible{background:#fee2e2;color:#b91c1c;outline:none}',
    '.thg-gorunum .thg-cipkap{display:flex;width:100%}',
    '@media (prefers-reduced-motion:reduce){.thg-radar::before,.thg-radar::after{animation:none;opacity:.5;transform:scale(.8)}}',
    '#thgBildir{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2600;background:#0f2a43;color:#fff;border-radius:14px;',
    ' padding:12px 16px;font-family:inherit;font-weight:600;font-size:.92rem;line-height:1.4;box-shadow:0 16px 40px rgba(0,0,0,.3);',
    ' width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;text-align:center;animation:thgYuk .25s ease}',
    '#thgBildir[hidden]{display:none}',
    /* 06.12.2026: «.thg-ust svg» küçük pencerenin başlık simgesini (.thg-logo içinde) de 84 px yapıp kutusundan taşırıyordu → yalnız doğrudan çocuk */
    '@media (max-width:560px){.thg-secim{grid-template-columns:1fr}.thg-ust > svg{width:84px}.thg-ust h2{font-size:1.2rem}}',
    '#thgSoru{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2600;display:flex;align-items:center;gap:12px;',
    ' background:#0f2a43;color:#fff;border-radius:16px;padding:12px 14px 12px 16px;box-shadow:0 16px 40px rgba(0,0,0,.3);',
    ' font-family:inherit;max-width:calc(100vw - 24px);animation:thgYuk .25s ease}',
    '@keyframes thgYuk{from{transform:translate(-50%,16px);opacity:0}}',
    '#thgSoru b{display:block;font-size:1rem}',
    '#thgSoru small{display:block;opacity:.8;font-size:.82rem;margin-top:2px}',
    '#thgSoru button{border:0;border-radius:10px;padding:10px 14px;font:inherit;font-weight:800;cursor:pointer;white-space:nowrap}',
    '#thgSoru .evet{background:#22c55e;color:#06281b}',
    '#thgSoru .hayir{background:rgba(255,255,255,.14);color:#fff}',
    /* bağlantı onayı (10.11.2026): kumanda tarafında bekleme kutusu, hedef tarafında onay penceresi */
    '.thg-istek{margin:-2px 0 2px 16px;padding:10px 12px;border-radius:12px;background:#effaf6;border:1.5px solid #bfe3d8;color:#0f2a43;font-size:.86rem;line-height:1.4}',
    '.thg-istek[hidden]{display:none}',
    '.thg-ist-ust{display:flex;align-items:center;gap:10px}',
    '.thg-ist-ust > span:not(.thg-radar){flex:1;min-width:0;font-weight:800;overflow-wrap:anywhere}',
    '.thg-istek small{display:block;margin-top:6px;color:#5b6b7c;font-size:.78rem;font-weight:600;line-height:1.4}',
    '.thg-iptal{flex:none;border:1.5px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;padding:7px 14px;font:inherit;font-weight:800;font-size:.84rem;cursor:pointer}',
    '.thg-iptal:hover,.thg-iptal:focus-visible{background:#f1f5f9;outline:none}',
    '.thg-istek.red{background:#fff5f5;border-color:#fecaca}',
    '.thg-istek.onay{border-color:#16A085}',
    '.thg-istek .thg-tik{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-istek.red .thg-tik{color:#dc2626}',
    '.thg-istek.onay .thg-tik{color:#0E7C66}',
    '.thg-cip.bekle{border-color:#16A085;background:#e6f6f1}',
    '.thg-cihazlar.ekran .thg-cip.bekle{border-color:#0f2a43;background:#e9eef5}',      /* «Kumanda olacak cihaz» listesinde bekleyen çip (06.12.2026) */
    '.thg-vurgula{animation:thgVurgula 1.1s ease 2;border-radius:10px}',
    '@keyframes thgVurgula{0%,100%{box-shadow:0 0 0 0 rgba(22,160,133,0)}50%{box-shadow:0 0 0 6px rgba(22,160,133,.3)}}',
    '#thgOnay{position:fixed;inset:0;z-index:2000000000;background:rgba(15,42,67,.62);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px);animation:thgAc .18s ease}',
    '#thgOnay .thg-onay-kutu{width:min(440px,100%);box-sizing:border-box;background:#fff;color:#0f2a43;border-radius:22px;box-shadow:0 24px 70px rgba(15,42,67,.4);padding:24px 22px 18px;text-align:center;font-family:inherit}',
    '#thgOnay .thg-onay-sim{width:62px;height:62px;margin:0 auto 12px;border-radius:19px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 6px 18px rgba(14,124,102,.3)}',
    '#thgOnay .thg-onay-sim svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#thgOnay h2{margin:0 0 6px;font-size:1.3rem;line-height:1.25;overflow-wrap:anywhere}',
    '#thgOnay p{margin:0 0 16px;color:#475569;font-size:.97rem;line-height:1.5}',
    '#thgOnay .thg-onay-dugmeler{display:flex;gap:10px}',
    '#thgOnay .thg-onay-dug{flex:1;border:0;border-radius:14px;padding:15px 12px;font:inherit;font-weight:800;font-size:1.05rem;line-height:1.1;cursor:pointer}',
    '#thgOnay .thg-onay-dug.evet{color:#fff;background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 6px 16px rgba(14,124,102,.3)}',
    '#thgOnay .thg-onay-dug.hayir{color:#334155;background:#f1f5f9}',
    '#thgOnay .thg-onay-dug:focus-visible{outline:3px solid rgba(22,160,133,.5);outline-offset:2px}',
    '#thgOnay .thg-onay-sure{margin-top:14px;height:4px;border-radius:2px;background:#e2e8f0;overflow:hidden}',
    '#thgOnay .thg-onay-sure i{display:block;height:100%;background:#16A085;animation:thgOnaySure linear forwards}',
    '@keyframes thgOnaySure{from{width:100%}to{width:0}}',
    '#thgOnay small{display:block;margin-top:8px;color:#64748b;font-size:.8rem;line-height:1.4}',
    /* TAHTAYI HATIRLA (13.12.2026) */
    '#thgOnay .thg-hatirla{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 14px;color:#334155;font-size:.92rem;cursor:pointer}',
    '#thgOnay .thg-hatirla input{width:20px;height:20px;accent-color:#16A085;margin:0;cursor:pointer}',
    '.thg-hatir{display:flex;flex-direction:column;gap:8px;margin-top:10px}',
    '.thg-hatir[hidden]{display:none}',
    '.thg-hatir .thg-sec{background:linear-gradient(135deg,#16A085,#0E7C66);border-color:#0E7C66;color:#fff;box-shadow:0 8px 22px rgba(14,124,102,.3)}',
    '.thg-hatir .thg-sec small{color:rgba(255,255,255,.9)}',
    '.thg-hatir .thg-sec .thg-sim{background:rgba(255,255,255,.2);box-shadow:none}',
    '.thg-hatir .thg-sec .thg-ok{color:#fff}',
    '.thg-hatir .thg-sec:disabled{opacity:.6;cursor:default;transform:none}',
    '.thg-hatir-alt{color:#64748b;font-size:.8rem;line-height:1.45;margin:0 2px}',
    '.thg-hatir-alt a{color:#0E7C66;font-weight:700;cursor:pointer;text-decoration:underline}',
    /* İKİ ADIMLI PENCERE (07.12.2026): önce iki seçenek, dokununca o seçeneğin menüsü */
    '.thg-ana[hidden],.thg-gorunum[hidden],.thg-bos[hidden]{display:none}',
    '#thgKutu[data-gorunum="kumanda"] .thg-ust,#thgKutu[data-gorunum="ekran"] .thg-ust{display:none}',
    '.thg-gorunum{display:flex;flex-direction:column;gap:10px}',
    '.thg-gbas{display:flex;align-items:center;gap:10px;margin:0 40px 4px 0;min-width:0}',
    '.thg-geri{width:42px;height:42px;flex:none;border:1.5px solid #e2e8f0;border-radius:12px;background:#fff;color:#0f2a43;display:grid;place-items:center;cursor:pointer;padding:0}',
    '.thg-geri:hover,.thg-geri:focus-visible{border-color:#16A085;background:#f2fbf8;outline:none}',
    '.thg-geri svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-gbas .thg-sim{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;color:#fff;',
    ' background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 4px 12px rgba(14,124,102,.25)}',
    '.thg-gorunum[data-g="ekran"] .thg-gbas .thg-sim{background:#0f2a43;box-shadow:0 4px 12px rgba(15,42,67,.25)}',
    '.thg-gbas .thg-sim svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-gyazi{min-width:0}',
    '.thg-gbas b{display:block;font-size:1.08rem;line-height:1.25}',
    '.thg-gbas small{display:block;color:#5b6b7c;font-size:.82rem;line-height:1.4;margin-top:2px}',
    '.thg-gorunum .thg-cihazlar,.thg-gorunum .thg-tahtalar{margin:0;padding-inline-start:0;border-inline-start:0}',
    '.thg-gorunum .thg-istek{margin:0}',
    '.thg-gorunum .thg-cipler{flex-direction:column;gap:8px}',
    '.thg-gorunum .thg-cip{width:100%;padding:11px 14px 11px 12px;font-size:.98rem;border-radius:14px}',
    '.thg-gorunum .thg-cip > svg{width:26px;height:26px}',
    '.thg-gorunum .thg-cip small{font-size:.76rem}',
    '.thg-bos{display:flex;flex-direction:column;gap:8px}',
    '.thg-bos .thg-ara{margin-top:0;font-size:.86rem}',
    '.thg-sec.kucuk{padding:10px 12px;border-style:dashed;background:#fff}',
    '.thg-sec.kucuk .thg-sim{width:38px;height:38px;border-radius:11px}',
    '.thg-sec.kucuk .thg-sim svg{width:21px;height:21px}',
    '.thg-sec.kucuk b{font-size:.94rem}',
    '.thg-sec .thg-ara + .thg-ara{margin-top:4px}',
    /* bildirim izni satırı (07.12.2026) */
    '.thg-bildirim{margin-top:10px;display:flex;align-items:center;gap:10px;font-size:.84rem;line-height:1.4;color:#334155;',
    ' background:#fff8e6;border:1.5px solid #fde2a6;border-radius:12px;padding:9px 12px}',
    '.thg-bildirim[hidden]{display:none}',
    '.thg-bildirim.acik{background:#effaf6;border-color:#bfe3d8}',
    '.thg-bildirim.kapali{background:#f8fafc;border-color:#e2e8f0}',
    '.thg-bildirim > svg{width:20px;height:20px;flex:none;fill:none;stroke:#b45309;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-bildirim.acik > svg{stroke:#0E7C66}',
    '.thg-bildirim.kapali > svg{stroke:#64748b}',
    '.thg-bildirim span{flex:1;min-width:0}',
    '.thg-bildirim button{flex:none;border:0;border-radius:10px;background:#0f2a43;color:#fff;padding:8px 12px;font:inherit;font-weight:800;font-size:.84rem;cursor:pointer}',
    '.thg-bildirim button:hover,.thg-bildirim button:focus-visible{background:#16A085;outline:none}',
    '@media (prefers-reduced-motion:reduce){.thg-vurgula{animation:none}}',
    /* bu cihazın adı (07.12.2026) */
    '.thg-ad{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:8px 8px 8px 10px;border-radius:14px;background:#f8fafc;border:1.5px solid #e2e8f0}',
    '.thg-ad.adsiz{background:#f3fbf8;border-color:#cfe9e2}',
    '.thg-ad svg,.thg-adtus svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.thg-ad .thg-adsim{width:36px;height:36px;flex:none;border-radius:11px;display:grid;place-items:center;background:#e8f6f2;color:#0E7C66}',
    '.thg-ad .thg-adsim svg{width:21px;height:21px}',
    '.thg-ad .thg-adyazi{flex:1;min-width:0}',
    '.thg-ad .thg-adyazi b{display:block;font-size:.97rem;line-height:1.25;overflow-wrap:anywhere}',
    '.thg-ad .thg-adyazi b i{font-style:normal;font-weight:600;color:#64748b}',
    '.thg-ad .thg-adyazi small{display:block;color:#5b6b7c;font-size:.78rem;line-height:1.35;margin-top:2px}',
    '.thg-adtus{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:38px;border:1.5px solid #cbd5e1;border-radius:999px;background:#fff;',
    ' color:#0f2a43;padding:0 13px;font:inherit;font-weight:800;font-size:.84rem;cursor:pointer}',
    '.thg-adtus svg{width:15px;height:15px}',
    '.thg-adtus.yesil{border-color:transparent;color:#fff;background:linear-gradient(135deg,#16A085,#0E7C66);box-shadow:0 4px 12px rgba(14,124,102,.22)}',
    '.thg-adtus:hover,.thg-adtus:focus-visible{border-color:#16A085;outline:none}',
    '.thg-adform{margin:0 0 12px;padding:12px;border-radius:14px;background:#f8fafc;border:1.5px solid #16A085}',
    '.thg-adform label{display:block;font-weight:800;font-size:.9rem;margin:0 0 6px}',
    '.thg-adform input{display:block;width:100%;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f2a43;',
    ' padding:11px 12px;font:inherit;font-size:16px;font-weight:600}',
    '.thg-adform input:focus{outline:none;border-color:#16A085;box-shadow:0 0 0 3px rgba(22,160,133,.18)}',
    '.thg-adoneri{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.thg-adoneri > span{flex-basis:100%;color:#64748b;font-size:.76rem;line-height:1.35}',
    '.thg-adoneri button{border:1px solid #cbd5e1;border-radius:999px;background:#fff;color:#0f2a43;padding:7px 11px;font:inherit;font-size:.8rem;',
    ' font-weight:700;cursor:pointer}',
    '.thg-adoneri button:hover,.thg-adoneri button:focus-visible{border-color:#16A085;outline:none}',
    '.thg-adhata{margin-top:8px;color:#b42318;font-size:.8rem;font-weight:700;line-height:1.4}',
    '.thg-adhata:empty{display:none}',
    '.thg-adalt{margin-top:8px;color:#5b6b7c;font-size:.76rem;line-height:1.4}',
    '.thg-adtuslar{display:flex;align-items:center;gap:8px;margin-top:10px}',
    '.thg-adtuslar button{border:0;border-radius:12px;min-height:42px;padding:0 16px;font:inherit;font-weight:800;font-size:.9rem;cursor:pointer}',
    '.thg-adtuslar .kaydet{color:#fff;background:linear-gradient(135deg,#16A085,#0E7C66)}',
    '.thg-adtuslar .vazgec{color:#334155;background:#eef2f6}',
    '.thg-adtuslar .kaldir{margin-inline-start:auto;background:none;color:#64748b;padding:0 6px;font-weight:700;font-size:.82rem}'
  ].join('\n');
  function stilKur() {
    if ($('thgStil')) return;
    var s = document.createElement('style'); s.id = 'thgStil'; s.textContent = STIL;
    document.head.appendChild(s);
  }
  var SIM = {
    pc: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M1 20h22"/><path d="M9 10l2 2 4-4"/></svg>',
    tahta: '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="13" rx="2"/><path d="M8 21h8M12 16v5"/><path d="M6 12.5a3.5 3.5 0 0 1 3.5-3.5M6 9.5a.6.6 0 0 1 .6-.6"/></svg>',
    /* kumanda (telefon/bilgisayar) ve ok — seçim penceresi (21.10.2026) */
    kumanda: '<svg viewBox="0 0 24 24"><rect x="7" y="2" width="10" height="20" rx="2.5"/><circle cx="12" cy="7" r="1.1"/><path d="M10 11.5h4M10 15h4M10 18.5h4"/></svg>',
    ok: '<svg class="thg-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    /* iki adımlı pencere ve bildirim satırı (07.12.2026) */
    geri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    zil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
    ileri: '<svg class="thg-tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg>',
    /* bu cihazın adı (07.12.2026) */
    kalem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'
  };
  /* açık cihaz düğmelerinde cihaz türü (hesap/cihazlar.js'teki simgelerle aynı) — 01.11.2026 */
  var SIM_TUR = {
    bilgisayar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/></svg>',
    telefon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.6 18.4h2.8"/></svg>',
    tablet: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.8" width="16" height="18.4" rx="2.4"/><path d="M10.6 18.2h2.8"/></svg>',
    tahta: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="12.5" rx="1.8"/><path d="M7 7.8h7M7 11h4.6"/><path d="M12 16v3M8.4 21.2 12 18.8l3.6 2.4"/></svg>'
  };
  function cizim() {
    return '<svg viewBox="0 0 160 84" aria-hidden="true">' +
      '<rect x="4" y="22" width="56" height="38" rx="5" fill="#e2e8f0" stroke="#0f2a43" stroke-width="2.5"/>' +
      '<rect x="10" y="28" width="44" height="26" rx="2" fill="#fff"/><path d="M0 64h64l-6 6H6z" fill="#0f2a43"/>' +
      '<rect x="92" y="8" width="64" height="48" rx="5" fill="#0f2a43"/><rect x="97" y="13" width="54" height="38" rx="3" fill="#fff"/>' +
      '<path d="M124 56v18M112 76h24" stroke="#0f2a43" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M64 40 C78 22, 82 22, 90 32" fill="none" stroke="#16A085" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 6">' +
      '<animate attributeName="stroke-dashoffset" from="0" to="-18" dur="1s" repeatCount="indefinite"/></path>' +
      '<rect x="14" y="32" width="20" height="4" rx="2" fill="#16A085"/><rect x="14" y="40" width="32" height="3" rx="1.5" fill="#cbd5e1"/>' +
      '<rect x="102" y="19" width="26" height="6" rx="3" fill="#16A085"/><rect x="102" y="30" width="42" height="4" rx="2" fill="#cbd5e1"/>' +
      '<rect x="102" y="38" width="34" height="4" rx="2" fill="#cbd5e1"/></svg>';
  }

  /* ------------------------------------------------ canlı veritabanı */
  var vt = null, vtYukleniyor = null;
  function vtHazir(cb) {
    if (vt) { cb(vt); return; }
    if (!window.firebase || !firebase.app) return;
    var kur = function () {
      try { vt = firebase.app().database(VT_ADRES); } catch (e) { vt = null; }
      if (vt) cb(vt);
    };
    if (firebase.database) { kur(); return; }
    if (!vtYukleniyor) {
      vtYukleniyor = [];
      var s = document.createElement('script');
      s.src = SDK; s.async = true;
      s.onload = function () { var l = vtYukleniyor; vtYukleniyor = null; kur(); l.forEach(function (f) { if (vt) f(vt); }); };
      s.onerror = function () { vtYukleniyor = null; };
      document.head.appendChild(s);
    }
    vtYukleniyor.push(cb);
  }
  var durumDinle = null, yayin = null, izle = null, yayinOkundu = false, izleOkundu = false;
  var ekran = null, ekranOkundu = false;          /* hesabın Sınıf Ekranı (tahta/<uid>/ekran — sistem/tahta.js) */
  var hazir = null;                               /* sitesi açık işaretli Sınıf Ekranları (tahta/<uid>/hazir — 24.10.2026) */
  function kimlik() { try { return localStorage.getItem('kidef_cihaz_kimlik') || ''; } catch (e) { return ''; } }
  function canliDinle() {
    var u = kullanici();
    if (!u || durumDinle) return;
    vtHazir(function (db) {
      if (durumDinle || !kullanici()) return;
      var kok = db.ref('tahta/' + kullanici().uid);
      durumDinle = kok;
      db.ref('.info/serverTimeOffset').on('value', function (s) { saatFarki = +s.val() || 0; });
      kok.child('yayin').on('value', function (s) { yayin = s.val(); yayinOkundu = true; durumYaz(); tahtalarCiz(); soruKontrol(); noktaYaz(); donusKontrol(); kapananBak(); }, function () { });
      kok.child('izle').on('value', function (s) { izle = s.val(); izleOkundu = true; durumYaz(); tahtalarCiz(); noktaYaz(); donusKontrol(); soruKontrol(); }, function () { });
      kok.child('ekran').on('value', function (s) { ekran = s.val(); ekranOkundu = true; durumYaz(); tahtalarCiz(); soruKontrol(); }, function () { ekranOkundu = true; soruKontrol(); });
      kok.child('hazir').on('value', function (s) { hazir = s.val(); durumYaz(); tahtalarCiz(); }, function () { });
    });
  }
  function canliBirak() {
    if (!durumDinle) return;
    try { durumDinle.child('yayin').off(); durumDinle.child('izle').off(); durumDinle.child('ekran').off(); durumDinle.child('hazir').off(); } catch (e) { }
    durumDinle = null; yayin = null; izle = null; yayinOkundu = false; izleOkundu = false; ekran = null; ekranOkundu = false; hazir = null;
  }
  function yayinVar() { return !!(yayin && yayin.cevrimici); }
  /* yansıtma sürerken bağlı bütün ekranlar; yokken yalnız listede görünebilenler (adlı ve girişli — 23.12.2026) */
  function tahtaSayisi() {
    if (!yayinVar()) return tahtalar().length;
    var n = 0;
    if (izle) for (var k in izle) if (Object.prototype.hasOwnProperty.call(izle, k) && izle[k] && izle[k].cevrimici && izle[k].cihaz !== 'bilgisayar') n++;
    return n;
  }

  /* ------------------------------------------------------------ panel */
  function durumYaz() {
    var d = $('thgDurum');
    if (!d) return;
    var n = tahtaSayisi() + hazirYalniz(), sinif = '', m;            /* + sitesi açık işaretli tahta (24.10.2026) */
    /* tek kumanda (21.10.2026): kumandanın adı Çıkış yap penceresindekiyle aynı */
    var kum = (yayinVar() && yayin.cihaz === 'bilgisayar' && yayin.cihazAd) ? String(yayin.cihazAd) : '';
    if (kum && yayin.kimlik && yayin.kimlik === kimlik()) kum += ' ' + kd('th.p_bu_cihaz', '(bu cihaz)');
    if (!vt) m = kd('th.p_durum_bekle', 'Durum okunuyor…');
    else if (yayinVar() && n) { sinif = 'canli'; m = kum ? kd('th.p_durum_ikisi_ad', 'Yansıtma açık · kumanda: {k}', { k: kum }) : kd('th.p_durum_ikisi', 'Yansıtma açık; Sınıf Ekranı bağlı.'); }
    else if (yayinVar()) { sinif = 'bekle'; m = kum ? kd('th.p_durum_yayin_ad', 'Kumanda: {k} · Sınıf Ekranı bağlı değil.', { k: kum }) : kd('th.p_durum_yayin', 'Bir kumanda yansıtıyor; Sınıf Ekranı bağlı değil.'); }
    else if (n) { sinif = 'bekle'; m = kd('th.p_durum_tahta', 'Sınıf Ekranı hazır, kumandayı bekliyor.'); }
    else m = kd('th.p_durum_yok', 'Şu an yansıtma yok.');
    d.innerHTML = '<span class="thg-nokta ' + sinif + '"></span><span>' + kac(m) + '</span>';
  }
  /* İKİ ADIMLI PENCERE (07.12.2026): '' ana görünüm (yalnız iki seçenek) | 'kumanda' | 'ekran' (dokunulan seçeneğin menüsü) */
  var GORUNUM = '';
  function panelAc(yeniden) {
    /* küçük seçim penceresi: iki seçenek (21.10.2026) — Sınıf Ekranı olarak işaretli cihazda da açılır (tahta görünümüne
       doğrudan gidilmez). Seçeneğe dokununca onun menüsü (07.12.2026). yeniden === true: dil değişti, aynı görünüm çizilir. */
    stilKur();
    panelKapat(true);                                 /* yeniden çizim: bekleyen bağlantı isteği korunur (10.11.2026) */
    if (yeniden !== true) GORUNUM = (ISTEK && !ISTEK.bitti) ? (ISTEK.rol === 'yansit' ? 'ekran' : 'kumanda') : '';
    if (yeniden !== true) { GIZLI = {}; try { localStorage.removeItem('kidef_thg_gizli'); } catch (e) { } }
    if (yeniden !== true) { AD.duzen = false; AD.hata = ''; AD.yazilan = null; }      /* bu cihazın adı: satır kapalı açılır */
    var p = document.createElement('div');
    p.id = 'thgPerde';
    var tahta = tahtaCihazi();
    var gbas = function (g) {
      var kum = g === 'kumanda', geri = kac(kd('th.p_geri', 'Geri'));
      return '<div class="thg-gbas"><button type="button" class="thg-geri" data-thg="geri" aria-label="' + geri + '" title="' + geri + '">' + SIM.geri + '</button>' +
        '<span class="thg-sim">' + (kum ? SIM.kumanda : SIM.tahta) + '</span><span class="thg-gyazi"><b>' +
        kac(kum ? kd('th.p_g_kumanda', 'Bu cihaz kumanda olacak') : kd('th.p_g_ekran', 'Bu cihaz Sınıf Ekranı olacak')) + '</b><small>' +
        kac(kum ? kd('th.p_g_kumanda_alt', 'Sınıf Ekranı olacak cihazı seç; o cihazda onay istenir.')
                : kd('th.p_g_ekran_alt', 'Kumanda olacak cihazı seç; o cihazda onay istenir.')) + '</small></span></div>';
    };
    p.innerHTML = '<div id="thgKutu" class="thg-kucuk" data-gorunum="" role="dialog" aria-modal="true" aria-labelledby="thgBaslik">' +
      '<button type="button" class="thg-kapat" data-thg="kapat" aria-label="' + kac(kd('g.kapat', 'Kapat')) + '">&times;</button>' +
      '<div class="thg-ust"><span class="thg-logo">' + SIM.tahta + '</span><div><h2 id="thgBaslik">' + kac(kd('th.p_baslik2', 'Akıllı tahta')) + '</h2>' +
      '<p>' + kac(kd('th.p_soru', 'Bu cihaz ne olsun?')) + '</p></div></div>' +
      '<div class="thg-ana" id="thgAna">' +                              /* ana görünüm: iki seçenek */
      '<div id="thgAdYer"></div>' +                                      /* bu cihazın adı (07.12.2026) */
      '<div class="thg-secenekler">' +
      '<button type="button" class="thg-sec" data-thg="yansit"><span class="thg-sim">' + SIM.kumanda + '</span><span class="thg-yazi">' +
      '<b>' + kac(kd('th.p_kumanda', 'Bu cihazı kumanda olarak kullan')) + '</b>' +
      '<small>' + kac(kd('th.p_kumanda_alt', 'Burada açtığın sayfa, kaydırma, tıklama ve yazdıkların Sınıf Ekranı’nda görünür.')) + '</small>' +
      '<span class="thg-ara" id="thgAra" aria-live="polite"></span></span>' + SIM.ok + '</button>' +
      '<button type="button" class="thg-sec ikincil" data-thg="izle"><span class="thg-sim">' + SIM.tahta + '</span><span class="thg-yazi">' +
      '<b>' + kac(kd('th.p_ekran', 'Bu cihazı Sınıf Ekranı olarak kullan')) + '</b>' +
      '<small>' + kac(kd('th.p_ekran_alt', 'Kumandadan yaptıkların bu ekranda görünür. Cihaz bunu hatırlar: sonraki derslerde kumandadan başlatman yeter.')) + '</small>' +
      '<span class="thg-ara" id="thgAraE" aria-live="polite"></span></span>' + SIM.ok + '</button>' +
      '</div>' +
      '<div class="thg-hatir" id="thgHatir" hidden></div>' +             /* hatırlanan cihazla tek dokunuşta bağlan (13.12.2026) */
      '<div class="thg-durum" id="thgDurum"></div>' +
      '<div class="thg-bildirim" id="thgBildirim" hidden></div>' +       /* bildirim izni (07.12.2026) */
      '<p class="thg-not">' + kac(kd('th.p_not', 'Yalnız bu site yansır. Şifre ve e-posta alanları tahtaya gitmez; hiçbir şey iki kez kaydedilmez.')) +
      (tahta ? ' ' + kac(kd('th.p_isaretli', 'Bu cihaz Sınıf Ekranı olarak işaretli.')) + ' <a data-thg="unut">' + kac(kd('th.p_isaret_kaldir', 'İşareti kaldır')) + '</a>' : '') + '</p>' +
      '</div>' +
      '<div class="thg-gorunum" id="thgGK" data-g="kumanda" hidden>' + gbas('kumanda') +       /* kumanda menüsü */
      '<div class="thg-cihazlar" id="thgKCihaz" hidden></div>' +          /* açık cihazdan seç: Sınıf Ekranı olacak */
      '<div class="thg-istek" id="thgIstek" role="status" aria-live="polite" hidden></div>' +      /* bağlantı isteği: onay bekleniyor (10.11.2026) */
      '<div class="thg-tahtalar" id="thgTahtalar" hidden></div>' +
      '<div class="thg-bos" id="thgBosK" hidden></div>' +
      '</div>' +
      '<div class="thg-gorunum" id="thgGE" data-g="ekran" hidden>' + gbas('ekran') +          /* Sınıf Ekranı menüsü */
      '<div class="thg-cihazlar ekran" id="thgECihaz" hidden></div>' +    /* açık cihazdan seç: kumanda olacak */
      '<div class="thg-bos" id="thgBosE" hidden></div>' +
      '<button type="button" class="thg-sec ikincil kucuk" data-thg="izle-ac"><span class="thg-sim">' + SIM.tahta + '</span><span class="thg-yazi">' +
      '<b>' + kac(kd('th.p_ekran_ac', 'Kumanda seçmeden Sınıf Ekranı olarak aç')) + '</b>' +
      '<small>' + kac(kd('th.p_ekran_ac_alt', 'Bu cihaz Sınıf Ekranı’nı açıp bekler; sonra kumandadan bu cihazı seçersin.')) + '</small></span>' + SIM.ok + '</button>' +
      '</div>' +
      '</div>';
    p.addEventListener('click', function (e) {
      if (e.target === p) { panelKapat(); return; }
      var t = e.target.closest ? e.target.closest('[data-thg]') : null;
      if (!t) return;
      var is = t.getAttribute('data-thg');
      if (is === 'kapat') panelKapat();
      else if (is === 'yansit') gorunumAc('kumanda');                 /* seçeneğin menüsü (07.12.2026); listeden seçmeden bağlanılmaz (10.11.2026) */
      else if (is === 'izle') gorunumAc('ekran');
      else if (is === 'geri') gorunumGeri();
      else if (is === 'izle-ac') { cihazYaz('tahta'); git('izle'); }
      else if (is === 'unut') { cihazYaz(null); hazirSil(); panelAc(); }
      else if (is === 'cagir') cagir(t.getAttribute('data-k'), t.getAttribute('data-rol'));
      else if (is === 'gizle') gizle(t.getAttribute('data-k'));                 /* listeden çıkar (11.12.2026) */
      else if (is === 'hatir-bagla') hatirBagla(t.getAttribute('data-k'), t.getAttribute('data-rol'));   /* 13.12.2026 */
      else if (is === 'hatir-unut') { guvenYaz({}); hatirCiz(); }
      else if (is === 'istek-iptal') istekBit('iptal');
      else if (is === 'bildirim-izin') bildirimIste(true);
      else if (is === 'ad') adDuzenAc();                              /* bu cihazın adı (07.12.2026) */
      else if (is === 'ad-vazgec') adDuzenKapat();
      else if (is === 'ad-kaydet') adKaydetPanel();
      else if (is === 'ad-kaldir') adKaydetPanel('');
      else if (is === 'ad-oneri') adOneriSec(t.getAttribute('data-ad') || '');
    });
    /* ad kutusu: Enter kaydeder, Esc yalnız kutuyu kapatır (pencere açık kalır) */
    p.addEventListener('keydown', function (e) {
      if (!e.target || e.target.id !== 'thgAdGir') return;
      if (e.key === 'Enter') { e.preventDefault(); adKaydetPanel(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); adDuzenKapat(); }
    });
    p.addEventListener('input', function (e) { if (e.target && e.target.id === 'thgAdGir') AD.yazilan = e.target.value; });
    document.body.appendChild(p);
    gorunumGoster();
    durumYaz();
    tahtaImza = '';                                   /* yeni pencere: liste yeniden çizilsin */
    cihazImza = '';
    tahtalarCiz();
    canliDinle();
    yoklaBaslat();                                    /* açık cihazdan seç: «kim açık?» (01.11.2026) */
    istekCiz();                                       /* bekleyen / son bağlantı isteği (10.11.2026) */
    hatirCiz();                                       /* hatırlanan cihazlar (13.12.2026) */
    bildirimSatir();
    adSatirCiz();                                     /* bu cihazın adı (07.12.2026) */
    document.addEventListener('keydown', escKapat);
    ETKINLIK.forEach(function (o) { document.addEventListener(o, etkinlik, true); });      /* dokunuldukça arama sürer (07.12.2026) */
    if (yeniden !== true) bildirimIste(false);        /* bildirim izni: ilk açılışta bir kez kendiliğinden (07.12.2026) */
  }

  /* ------------------------------------------ BU CİHAZIN ADI (07.12.2026)
     Açıklama dosyanın başında. Satır #thgAdYer'de; AD.duzen iken satırın yerinde ad kutusu. Kayıt hesap/cihazlar.js
     adAyarla() ile (yoksa ad yalnız bu cihazda saklanır; kayıt sonra hesap/cihazlar.js açılınca yazılır). */
  var AD = { duzen: false, hata: '', yazilan: null, odakla: false };
  var AD_ONERI = {
    telefon: [['th.p_ad_o_tel1', 'Telefonum'], ['th.p_ad_o_tel2', 'Öğretmen telefonu']],
    tablet: [['th.p_ad_o_tab1', 'Tabletim'], ['th.p_ad_o_tab2', 'Öğretmen tableti']],
    bilgisayar: [['th.p_ad_o_pc1', 'Bilgisayarım'], ['th.p_ad_o_pc2', 'Öğretmen masası']],
    tahta: [['th.p_ad_o_tahta1', 'Sınıf tahtası'], ['th.p_ad_o_tahta2', 'Akıllı tahta']]
  };
  var AD_ORNEK = { telefon: 'ör. Öğretmen telefonu', tablet: 'ör. Öğretmen tableti', bilgisayar: 'ör. Öğretmen masası', tahta: 'ör. 7-A tahtası' };
  function adKc() {
    try { var c = window.KidefCihazlar; return (c && typeof c.adAyarla === 'function' && typeof c.adBilgi === 'function') ? c : null; }
    catch (e) { return null; }
  }
  function adKucuk(s) { s = String(s || '').trim().replace(/\s+/g, ' '); try { return s.toLocaleLowerCase('tr-TR'); } catch (e) { return s.toLowerCase(); } }
  function adBilgiAl() {
    var c = adKc(), b = null;
    if (c) { try { b = c.adBilgi(); } catch (e) { b = null; } }
    if (b && typeof b === 'object') return b;
    var tur = turBul(), n = String(kimlik()).slice(-3).toUpperCase(), ozel = '';
    try { ozel = (localStorage.getItem('kidef_cihaz_ad') || localStorage.getItem('kidef_tahta_ad') || '').trim().slice(0, 40); } catch (e) { }
    var vars = tur === 'tahta' ? kd('th.tahta_n', 'Tahta {n}', { n: n })
      : kd('cih.ad_' + tur, ({ telefon: 'Telefon', tablet: 'Tablet' }[tur] || 'Bilgisayar') + ' {n}', { n: n });
    return { ad: ozel || vars, adli: !!ozel, varsayilan: vars, tur: tur, kayitli: false, yetkili: false, oneri: [], digerAdlar: [] };
  }
  function adSatirCiz() {
    var y = $('thgAdYer');
    if (!y) return;
    var b = adBilgiAl(), sim = SIM_TUR[b.tur] || SIM_TUR.bilgisayar;
    if (AD.duzen) {
      var yaz = AD.yazilan != null ? AD.yazilan : (b.adli ? b.ad : '');
      var kullanilan = (b.digerAdlar || []).map(adKucuk), simdiki = b.adli ? adKucuk(b.ad) : '';
      var dug = function (a) { return '<button type="button" data-thg="ad-oneri" data-ad="' + kac(a) + '">' + kac(a) + '</button>'; };
      var tur = (AD_ONERI[b.tur] || AD_ONERI.bilgisayar).map(function (o) { return kd(o[0], o[1]); })
        .filter(function (a) { return kullanilan.indexOf(adKucuk(a)) < 0 && adKucuk(a) !== simdiki; });
      var onceki = (b.oneri || []).filter(function (a) { return adKucuk(a) !== simdiki; });
      y.innerHTML = '<div class="thg-adform" id="thgAdForm"><label for="thgAdGir">' + kac(kd('th.p_ad_etiket', 'Bu cihazın adı')) + '</label>' +
        '<input id="thgAdGir" type="text" maxlength="40" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="' +
        kac(kd('th.p_ad_ornek_' + b.tur, AD_ORNEK[b.tur] || AD_ORNEK.bilgisayar)) + '" value="' + kac(yaz) + '">' +
        (tur.length ? '<div class="thg-adoneri">' + tur.map(dug).join('') + '</div>' : '') +
        (onceki.length ? '<div class="thg-adoneri"><span>' + kac(kd('th.p_ad_onceki', 'Bu cihaz daha önce şöyle kayıtlıysa seç:')) + '</span>' +
          onceki.map(dug).join('') + '</div>' : '') +
        '<div class="thg-adhata" id="thgAdHata" role="alert">' + kac(AD.hata || '') + '</div>' +
        '<div class="thg-adalt">' + kac(kd('th.p_ad_alt', 'Kumanda ve Sınıf Ekranı listelerinde ve Çıkış yap penceresinde bu adla görünür; ad verilen cihaz kayıtlı cihazlarına eklenir.')) + '</div>' +
        '<div class="thg-adtuslar"><button type="button" class="kaydet" data-thg="ad-kaydet">' + kac(kd('th.p_ad_kaydet', 'Kaydet')) + '</button>' +
        '<button type="button" class="vazgec" data-thg="ad-vazgec">' + kac(kd('th.p_ad_vazgec', 'Vazgeç')) + '</button>' +
        (b.adli ? '<button type="button" class="kaldir" data-thg="ad-kaldir">' + kac(kd('th.p_ad_kaldir', 'Adı kaldır')) + '</button>' : '') +
        '</div></div>';
      if (AD.odakla) {
        AD.odakla = false;
        var g = $('thgAdGir');
        if (g) { try { g.focus(); var n = g.value.length; g.setSelectionRange(n, n); } catch (e) { } }
      }
      return;
    }
    var alt = b.adli ? (b.kayitli ? kd('th.p_ad_kayitli', 'Bu cihaz · kayıtlı cihazlarında') : kd('th.p_ad_bu', 'Bu cihaz'))
                     : kd('th.p_ad_ipucu', 'Ad vermezsen öbür cihazların listesinde görünmez.');
    y.innerHTML = '<div class="thg-ad' + (b.adli ? '' : ' adsiz') + '" id="thgAd"><span class="thg-adsim">' + sim + '</span>' +
      '<span class="thg-adyazi"><b>' + (b.adli ? kac(b.ad) : kac(kd('th.p_ad_adsiz', 'Adsız cihaz')) + ' <i>· ' + kac(b.varsayilan) + '</i>') + '</b>' +
      '<small>' + kac(alt) + '</small></span>' +
      '<button type="button" class="thg-adtus' + (b.adli ? '' : ' yesil') + '" data-thg="ad">' + SIM.kalem +
      '<span>' + kac(b.adli ? kd('th.p_ad_degistir', 'Adı değiştir') : kd('th.p_ad_ver', 'Ad ver')) + '</span></button></div>';
  }
  function adDuzenAc() { AD.duzen = true; AD.hata = ''; AD.yazilan = null; AD.odakla = true; adSatirCiz(); }
  function adDuzenKapat() {
    AD.duzen = false; AD.hata = ''; AD.yazilan = null;
    adSatirCiz();
    var t = document.querySelector('#thgAdYer [data-thg="ad"]');
    if (t) { try { t.focus(); } catch (e) { } }
  }
  function adOneriSec(a) {
    var g = $('thgAdGir');
    AD.yazilan = a;
    if (g) { g.value = a; try { g.focus(); g.setSelectionRange(a.length, a.length); } catch (e) { } }
  }
  function adKaydetPanel(deger) {
    var g = $('thgAdGir');
    var v = String(deger != null ? deger : (g ? g.value : '')).trim().replace(/\s+/g, ' ').slice(0, 40);
    var c = adKc(), s = null;
    if (c) { try { s = c.adAyarla(v); } catch (e) { s = null; } }
    if (!s) {                                          /* hesap/cihazlar.js yok: ad yalnız bu cihazda (kayıt sonra yazılır) */
      try {
        if (v) localStorage.setItem('kidef_cihaz_ad', v); else localStorage.removeItem('kidef_cihaz_ad');
        localStorage.removeItem('kidef_tahta_ad');
      } catch (e) { }
      s = { ok: true, ad: v, kayitli: false };
    }
    if (!s.ok) { AD.hata = s.hata || ''; AD.yazilan = v; AD.odakla = true; adSatirCiz(); return; }
    AD.duzen = false; AD.hata = ''; AD.yazilan = null;
    adSatirCiz();
    adYay();
    var b = adBilgiAl();
    bildirGoster(s.ad ? (s.kayitli ? kd('th.p_ad_kaydedildi', 'Bu cihazın adı: {ad} — kayıtlı cihazlarına eklendi.', { ad: s.ad })
                                   : kd('th.p_ad_kaydedildi_yerel', 'Bu cihazın adı: {ad}', { ad: s.ad }))
                      : kd('th.p_ad_kaldirildi', 'Ad kaldırıldı: bu cihaz «{ad}» olarak görünür.', { ad: b.varsayilan }));
  }
  /* yeni ad öbür cihazlara hemen (sıradaki yoklamayı beklemeden): bu cihazın süren yoklamaya verdiği cevaptaki ad düzeltilir
     (cevap yoksa süren yoklama yeniden cevaplanır); Sınıf Ekranı olarak işaretli cihazın «hazır» kaydı da yeni adla */
  function adYay() {
    try { if (hazirRef && hazirRef !== 'bekle') hazirRef.update({ ad: hazirAd() }); } catch (e) { }
    var ben = kimlik(), v = FB.taban ? FB.v : null;
    var r = (ben && v && v.tahtaYanit) ? v.tahtaYanit[ben] : null, y = v ? v.tahtaYokla : null;
    if (r && typeof r === 'object' && r.y && Date.now() - (+r.t || 0) < YK_ARALIK + YK_ESNEK) {
      var o = {}; o['tahtaYanit.' + ben + '.ad'] = hazirAd();
      belgeYaz(o);
    } else if (y && typeof y === 'object' && y.y && y.k !== ben && FB.yoklaJ === String(y.y) && FB.yoklaZ && Date.now() - FB.yoklaZ < YK_ARALIK + YK_ESNEK) {
      FB.yanitlanan = '';
      yoklaCevapla(y);
    }
  }
  function gorunumGoster() {
    var k = $('thgKutu');
    if (!k) return;
    k.setAttribute('data-gorunum', GORUNUM);
    var a = $('thgAna'), gk = $('thgGK'), ge = $('thgGE');
    if (a) a.hidden = !!GORUNUM;
    if (gk) gk.hidden = GORUNUM !== 'kumanda';
    if (ge) ge.hidden = GORUNUM !== 'ekran';
  }
  function gorunumAc(g) {
    var once = GORUNUM;
    GORUNUM = (g === 'kumanda' || g === 'ekran') ? g : '';
    gorunumGoster();
    YK.etkin = Date.now();
    if (YK.durdu) yoklaBaslat();
    else if (GORUNUM && Date.now() - YK.z > 4000) yokla();
    var odak = GORUNUM ? document.querySelector('#thgPerde .thg-gorunum[data-g="' + GORUNUM + '"] .thg-geri')
                       : document.querySelector('#thgPerde [data-thg="' + (once === 'ekran' ? 'izle' : 'yansit') + '"]');
    try { if (odak) odak.focus({ preventScroll: true }); } catch (e) { }
    var k = $('thgKutu'); if (k) k.scrollTop = 0;
  }
  /* menüden ana görünüme: bekleyen istekten vazgeçilir (pencereyi kapatmak gibi) */
  function gorunumGeri() {
    if (ISTEK && !ISTEK.bitti) istekBit('iptal');
    KAPANAN = null;
    gorunumAc('');
  }
  function escKapat(e) { if (e.key === 'Escape') panelKapat(); }
  function panelKapat(koru) {
    var p = $('thgPerde');
    if (p) p.parentNode.removeChild(p);
    document.removeEventListener('keydown', escKapat);
    ETKINLIK.forEach(function (o) { document.removeEventListener(o, etkinlik, true); });
    yoklaBitir();
    if (!koru) { istekBit('iptal'); KAPANAN = null; } /* pencere kapanınca bekleyen bağlantı isteğinden de vazgeçilir (10.11.2026) */
    if (!tahtaCihazi()) canliBirak();
  }
  function git(rol, hedef) {
    var adres = location.pathname.replace(/^.*\//, '') || 'index.html';
    var sayfa = adres + location.search + location.hash;
    var ek = '';
    if (rol === 'yansit' && hedef && hedef.k) ek = '&hedef=' + encodeURIComponent(hedef.k) + '&hedefAd=' + encodeURIComponent(hedef.ad || '');
    location.href = 'tahta.html?rol=' + rol + (rol === 'yansit' ? '&sayfa=' + encodeURIComponent(sayfa) + ek : '');
  }

  /* ------------------------------------------- HANGİ TAHTA? (21.10.2026)
     Öğretmen: "tahtaya yansıtırken açık olan cihazlar görünsün ve onlardan
     biri seçilebilsin, hatta eğer o tahtada bi sınıf açılmışsa o sınıf ismi
     de görünsün". Açık tahtalar izle/ kayıtlarından (sistem/tahta.js:
     kimlik, ad, sinif). Seçim hatırlanır (kidef_tahta_hedef); tahta.html
     &hedef= ile açılır, ders ortasında şeritten değiştirilir. */
  function hedefOku() {
    try { var h = JSON.parse(localStorage.getItem('kidef_tahta_hedef') || 'null'); return (h && h.k) ? h : null; } catch (e) { return null; }
  }
  function hedefYaz(h) {
    try { if (h && h.k) localStorage.setItem('kidef_tahta_hedef', JSON.stringify({ k: h.k, ad: h.ad || '' })); else localStorage.removeItem('kidef_tahta_hedef'); } catch (e) { }
  }
  /* izle/ kaydı canlı mı: Sınıf Ekranı sayfası dakikada bir ts yazar; eskisi kapanmış sayfanın kalıntısı (24.12.2026) */
  var IZLE_TAZE = 180000, saatFarki = 0;
  function izleTaze(t) { return Date.now() + saatFarki - (+t.ts || 0) < IZLE_TAZE; }
  function tahtalar() {
    var l = [];
    if (izle) for (var k in izle) {
      if (!Object.prototype.hasOwnProperty.call(izle, k)) continue;
      var t = izle[k];
      if (t && t.cevrimici && t.cihaz === 'tahta' && izleTaze(t) && (t.kimlik === kimlik() || gorunurMu(t.kimlik || k, t.ad))) l.push({ kimlik: t.kimlik || k, ad: t.ad || '', sinif: t.sinif || '', sinifAcik: !!t.sinifAcik });
    }
    l.sort(function (a, b) { return (a.ad || a.kimlik) < (b.ad || b.kimlik) ? -1 : 1; });
    return l;
  }
  function tahtaAdi(t) { return t.ad || kd('th.tahta_n', 'Tahta {n}', { n: String(t.kimlik).slice(-3).toUpperCase() }); }
  function hedefSecili() { return null; }          /* tek Sınıf Ekranı: seçim yok (21.10.2026) */
  /* hesabın Sınıf Ekranı: kaydı (ekran) ve açıksa izle/ kaydı — kayıt yoksa (eski sürüm) açık tahta */
  function ekranBilgi() {
    var l = tahtalar(), e = ekran, t = null;
    if (e && e.kimlik) l.forEach(function (x) { if (x.kimlik === e.kimlik) t = x; });
    else if (l.length) t = l[0];
    if (!(e && e.kimlik) && !t) return null;
    var kim = (e && e.kimlik) || t.kimlik;
    return { kimlik: kim, ad: (t && t.ad) || (e && e.ad) || tahtaAdi({ kimlik: kim }), acik: !!t,
             sinif: t ? t.sinif : '', sinifAcik: !!(t && t.sinifAcik), ben: kim === kimlik() };
  }
  /* CİHAZ ARANIYOR (24.10.2026) — aynı hesabın bu cihaz dışındaki, şu an hazır Sınıf
     Ekranı: önce açık Sınıf Ekranı sayfası (izle/), sonra sitesi açık işaretli cihaz
     (hazir/); hesabın kayıtlı Sınıf Ekranı (ekran) öne alınır. */
  function hazirlar() {
    var ben = kimlik(), l = [], gor = {}, Yn = yanitlayanlar();
    tahtalar().forEach(function (t) {
      if (t.kimlik === ben || gor[t.kimlik]) return;
      gor[t.kimlik] = 1;
      l.push({ kimlik: t.kimlik, ad: tahtaAdi(t), acik: true, sinif: t.sinif, sinifAcik: t.sinifAcik, ben: false, izle: true });
    });
    if (hazir && typeof hazir === 'object') for (var k in hazir) {
      if (!Object.prototype.hasOwnProperty.call(hazir, k)) continue;
      var h = hazir[k];
      if (!h || typeof h !== 'object') continue;
      var kim = String(h.kimlik || k);
      if (kim === ben || gor[kim]) continue;
      if (!Yn[kim]) continue;                         /* YALNIZ AÇIK CİHAZLAR (07.12.2026): sitesi şu an ekranda değil — yoklamaya cevap vermedi */
      if (!gorunurMu(kim, Yn[kim].ad, Yn[kim].t)) continue;      /* adsız, çıkış yapmış ya da kaldırılmış (23.12.2026) */
      gor[kim] = 1;
      l.push({ kimlik: kim, ad: String(h.ad || '') || tahtaAdi({ kimlik: kim }), acik: true, sinif: '', sinifAcik: false, ben: false, izle: false });
    }
    var ek = (ekran && ekran.kimlik) || '';
    l.sort(function (a, b) { return ((b.kimlik === ek) - (a.kimlik === ek)) || ((b.izle ? 1 : 0) - (a.izle ? 1 : 0)); });
    return l;
  }
  function ekranBulundu() { return hazirlar()[0] || null; }
  function hazirYalniz() {                      /* durum satırı: izle/ dışında sitesi açık işaretli tahta sayısı */
    var n = 0;
    hazirlar().forEach(function (t) { if (!t.izle) n++; });
    return n;
  }
  function araYaz(dur, bul) {
    var a = $('thgAra');
    if (!a) return;
    if (dur === 'ara') a.innerHTML = '<span class="thg-radar" aria-hidden="true"></span><span>' + kac(kd('th.p_araniyor', 'Cihaz aranıyor…')) + '</span>';
    else if (dur === 'bulundu') a.innerHTML = '<svg class="thg-tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>' +
      kac(kd('th.p_bulundu3', 'Cihaz bulundu: {ad} — seçmek için dokun', { ad: bul ? bul.ad : '' })) + '</span>';
    else if (dur === 'sec') a.innerHTML = SIM.ileri + '<span>' + kac(kd('th.p_ara_sec2', 'Girişli cihazın var — seçmek için dokun')) + '</span>';
    else if (dur === 'durdu') a.innerHTML = '<svg class="thg-tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/></svg><span>' +
      kac(kd('th.p_ara_durdu', 'Arama durdu — ekrana dokununca yeniden aranır')) + '</span>';
    else a.innerHTML = '';
  }
  /* Sınıf Ekranı seçeneğinde: kumanda olabilecek açık cihazlar (07.12.2026) */
  function araYazE(e) {
    var a = $('thgAraE');
    if (!a) return;
    var ad = e.slice(0, 2).map(function (x) { return x.ad; }).join(', ') + (e.length > 2 ? ' +' + (e.length - 2) : '');
    var h = e.length ? SIM.ileri + '<span>' + kac(kd('th.p_ara_acik', 'Girişli: {adlar} — seçmek için dokun', { adlar: ad })) + '</span>' : '';
    if (a.__im === h) return;
    a.__im = h; a.innerHTML = h;
  }
  /* İşaretli Sınıf Ekranı: site açıkken «hazırım» kaydı. Bağlantı her kurulduğunda
     yeniden yazılır; kopunca sunucu siler. Kural: tahta/$uid sahibine açık. */
  var hazirRef = null, hazirIs = null;
  function hazirAd() {
    try { if (window.KidefCihazlar && KidefCihazlar.ad) { var a = String(KidefCihazlar.ad() || '').trim(); if (a) return a.slice(0, 40); } } catch (e) { }
    try { var b = (localStorage.getItem('kidef_cihaz_ad') || localStorage.getItem('kidef_tahta_ad') || '').trim(); if (b) return b.slice(0, 40); } catch (e) { }
    return tahtaAdi({ kimlik: kimlik() });
  }
  function hazirYaz() {
    var k = kimlik();
    if (!(kullanici() && ogretmenMi() && tahtaCihazi() && k)) { hazirSil(); return; }
    if (hazirRef) return;
    hazirRef = 'bekle';
    vtHazir(function (db) {
      if (hazirRef !== 'bekle' || !kullanici() || !tahtaCihazi()) { if (hazirRef === 'bekle') hazirRef = null; return; }
      var ref = db.ref('tahta/' + kullanici().uid + '/hazir/' + k);
      hazirRef = ref;
      hazirIs = function (s) {
        if (!s || !s.val() || hazirRef !== ref) return;
        try { ref.onDisconnect().remove(); } catch (e) { }
        try { ref.set({ kimlik: k, ad: hazirAd(), ts: firebase.database.ServerValue.TIMESTAMP }); } catch (e) { }
      };
      try { db.ref('.info/connected').on('value', hazirIs); } catch (e) { }
    });
  }
  function hazirSil() {
    if (!hazirRef) return;
    var ref = hazirRef; hazirRef = null;
    if (ref === 'bekle') return;
    try { if (vt && hazirIs) vt.ref('.info/connected').off('value', hazirIs); } catch (e) { }
    hazirIs = null;
    try { ref.onDisconnect().cancel(); } catch (e) { }
    try { ref.remove().catch(function () { }); } catch (e) { }
  }
  function ekranAcik(e) {
    var var_ = false;
    tahtalar().forEach(function (t) { if (e && t.kimlik === e.kimlik) var_ = true; });
    return var_;
  }
  function panelTazele() { durumYaz(); tahtalarCiz(); }      /* durum satırı + listeler: ikisi de yoklama cevaplarına bağlı (07.12.2026) */
  var tahtaImza = '';
  function tahtalarCiz() {
    /* TEK SINIF EKRANI (21.10.2026) — öğretmen: "sadece bi cihaz kumandayı kullanabileceği
       yansıtma ekranı olabilir". «Hangi Sınıf Ekranı?» listesi yerine tek satır: hesabın
       Sınıf Ekranı ve açık sınıfı. Bir cihaz Sınıf Ekranı seçildiyse (bu cihaz değil)
       kumanda seçeneği yeşil — öğretmen: "bi cihazı akıllı tahta seçtikten sonra bu cihazı
       kumanda olarak kullan kısmı yeşil dolgu beyaz yazı olsun". */
    var el = $('thgTahtalar');
    if (!el) return;
    cihazlarCiz();                                    /* açık cihazdan seç (01.11.2026) */
    var acik = acikCihazlar(), eL = acik.filter(function (x) { return !x.izle; });
    /* CİHAZ ARANIYOR (24.10.2026): yeşil yalnız aynı hesabın başka bir cihazı Sınıf
       Ekranı olarak şu an hazırsa; kayıtlı ama kapalı tahta yeşil yapmaz */
    var bul = ekranBulundu(), tc = tahtaCihazi(), e = bul || ekranBilgi();
    if (e && !e.acik) e = null;                       /* YALNIZ AÇIK CİHAZLAR (07.12.2026): kayıtlı ama şu an açık olmayan Sınıf Ekranı satırı gösterilmez */
    var imza = JSON.stringify(e) + '|' + (bul ? 1 : 0) + '|' + (vt ? 1 : 0) + '|' + (tc ? 1 : 0) + '|' + (yayinVar() ? 1 : 0) + '|' + acik.length + '|' + eL.length + '|' + (YK.durdu ? 1 : 0);
    if (imza === tahtaImza) return;
    tahtaImza = imza;
    var kb = document.querySelector('#thgPerde [data-thg="yansit"]');
    if (kb) kb.classList.toggle('vurgu', !!(bul && !tc));
    araYaz(tc ? '' : (bul ? 'bulundu' : (acik.length ? 'sec' : (YK.durdu ? 'durdu' : 'ara'))), bul);
    /* menülerde liste boşken: «Cihaz aranıyor…» ya da «Arama durdu» ve ipucu (07.12.2026) */
    bosCiz($('thgBosK'), !acik.length, 'kumanda');
    bosCiz($('thgBosE'), !eL.length, 'ekran');
    /* kumanda menüsünde hesabın Sınıf Ekranı satırı: yalnız açıksa ve bu cihaz değilse */
    el.hidden = !e || e.ben;
    if (!e || e.ben) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="thg-ekran"><span class="thg-nokta' + (e.acik ? ' canli' : '') + '"></span><span><b>' +
      kac(kd('th.p_ekran_ad', 'Sınıf Ekranı: {ad}', { ad: e.ad })) + '</b><small>' +
      kac([e.acik ? (yayinVar() ? kd('th.p_ekran_bagli', 'bağlı, yansıtma açık') : kd('th.p_ekran_hazir', 'açık, kumandayı bekliyor'))
                  : kd('th.p_ekran_kapali', 'şu an açık değil — açılınca kumandaya bağlanır'),
           e.acik && e.sinif ? (e.sinifAcik ? kd('th.acik_sinif', 'açık sınıf: {s}', { s: e.sinif }) : kd('th.son_sinif', 'son sınıf: {s}', { s: e.sinif })) : ''
          ].filter(Boolean).join(' · ')) + '</small></span></div>';
  }
  function bosCiz(el, bos, g) {
    if (!el) return;
    el.hidden = !bos;
    if (!bos) { el.innerHTML = ''; return; }
    var ust = YK.durdu
      ? '<div class="thg-ara"><svg class="thg-tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/></svg><span>' +
        kac(kd('th.p_ara_durdu', 'Arama durdu — ekrana dokununca yeniden aranır')) + '</span></div>'
      : '<div class="thg-ara"><span class="thg-radar" aria-hidden="true"></span><span>' + kac(kd('th.p_araniyor', 'Cihaz aranıyor…')) + '</span></div>';
    var ipucu = g === 'kumanda' ? kd('th.p_ara_ipucu3', 'Tahtada siteyi bu hesapla aç ve tahtaya ad ver: burada görünür; dokununca tahtada onay istenir.')
                                : kd('th.p_ara_ipucu_k', 'Telefonda ya da bilgisayarda siteyi bu hesapla aç ve cihaza ad ver: burada görünür; dokununca orada onay istenir.');
    el.innerHTML = ust + '<div class="thg-ipucu">' + kac(ipucu) + ' ' +
      kac(kd('th.p_ara_ipucu_arka', 'Site orada arka plandaysa o cihazda «Akıllı tahta» penceresinden bildirimlere izin ver.')) + '</div>';
  }

  /* ------------------------------------------ AÇIK CİHAZDAN SEÇ (01.11.2026)
     Açıklama dosyanın başında. Hesabın belgesi (kullanicilar/<uid>) kapı zili. */
  /* yoklaJ / yoklaZ: süren yoklamanın jetonu ve bu sayfaya ilk gelişi · yanitlar: az önce cevaplanan yoklamalar ·
     geriJ: cevabı geri alınan yoklama · kapaniyor: sayfa kapanıyor (07.12.2026) */
  var FB = { uid: null, dinle: null, v: null, taban: false, yanitlanan: '', temiz: '', yoklaJ: '', yoklaZ: 0, yanitlar: [], geriJ: '', kapaniyor: false, abSon: 0 };
  /* yoklama: jeton, önceki jeton, zamanı · cz: «cevap vermeyen düşsün» zamanlayıcısı · etkin: pencereye son dokunuş · durdu: arama durdu */
  var YK = { j: '', once: '', z: 0, zaman: null, cz: null, etkin: 0, durdu: false };
  var TAZE_ISTEK = 60000;           /* sayfa açılırken duran istek bundan yeniyse sorulur (23.12.2026) */
  var SESSIZ_SURE = 20000;          /* istek bu sürede karşı cihazda görünmezse iptal (23.12.2026) */
  var YK_ARALIK = 12000;            /* yoklama aralığı */
  var YK_ESNEK = 6000;              /* yeni yoklamaya cevabın gelmesi beklenen süre: o sürede önceki yoklamaya cevap verenler de sayılır */
  var YK_BOS = 300000;              /* pencereye bu kadar dokunulmazsa yoklama durur (bayat liste gösterilmez) */
  var cihazImza = '';
  function sahip(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function jetonUret() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function hesapBelge() {
    var u = kullanici();
    try { return u ? firebase.firestore().collection('kullanicilar').doc(u.uid) : null; } catch (e) { return null; }
  }
  function belgeYaz(o) {
    var b = hesapBelge();
    if (!b) return Promise.resolve(false);
    try { return b.update(o).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }
  function sureli(p, ms) {
    return new Promise(function (bit) {
      var z = setTimeout(function () { bit(false); }, ms);
      p.then(function (v) { clearTimeout(z); bit(v); }, function () { clearTimeout(z); bit(false); });
    });
  }
  function silme() { try { return firebase.firestore.FieldValue.delete(); } catch (e) { return null; } }
  function turBul() {                                 /* hesap/cihazlar.js cihazBilgi() ile aynı */
    var ua = navigator.userAgent || '', kisa = 9999;
    try { kisa = Math.min(screen.width, screen.height); } catch (e) { }
    var ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (tahtaCihazi()) return 'tahta';
    if (/iPhone|iPod|Windows Phone/.test(ua) || (/Android/.test(ua) && /Mobile/.test(ua) && kisa <= 600)) return 'telefon';
    if (ipad || (/Android/.test(ua) && kisa <= 820)) return 'tablet';
    if (/Android/.test(ua)) return 'tahta';
    return 'bilgisayar';
  }
  /* öğretmen girişliyken hesabın belgesi dinlenir (aynı belgeyi hesap/cihazlar.js de dinliyor) */
  function belgeDinleKur() {
    var u = kullanici(), uid = (u && ogretmenMi()) ? u.uid : null;
    if (uid === FB.uid && (FB.dinle || !uid)) return;
    if (FB.dinle) { try { FB.dinle(); } catch (e) { } FB.dinle = null; }
    FB.uid = uid; FB.v = null; FB.taban = false; FB.yanitlanan = ''; FB.temiz = ''; FB.yoklaJ = ''; FB.yoklaZ = 0; FB.yanitlar = []; FB.geriJ = '';
    if (!uid) return;
    var b = hesapBelge();
    if (!b) { FB.uid = null; return; }
    /* includeMetadataChanges: önbellekten gelen ilk görüntüden sonra sunucuyla eşitlenme de haber verilsin (TABAN için);
       aynı belge aynı dinlemede birleşir, ek okuma yok */
    try { FB.dinle = b.onSnapshot({ includeMetadataChanges: true }, belgeGeldi, function () { }); } catch (e) { FB.dinle = null; FB.uid = null; }
  }
  function belgeGeldi(doc) {
    if (!FB.uid) return;
    var v = (doc && doc.exists) ? (doc.data() || {}) : {};
    FB.v = v;
    if (!FB.taban) {
      if (doc && doc.metadata && doc.metadata.fromCache) { if ($('thgPerde')) panelTazele(); return; }   /* önbellek taban değil */
      /* TABAN: sayfa açılırken belgede duran yoklama ve çağrı ESKİ sayılır — cevap verilmez,
         bu cihaza çağrı varsa işlenmeden silinir (cihazların saati karşılaştırılmaz) */
      FB.taban = true;
      FB.yanitlanan = (v.tahtaYokla && v.tahtaYokla.y) ? String(v.tahtaYokla.y) : '';
      FB.yoklaJ = FB.yanitlanan; FB.yoklaZ = 0;            /* açılışta duran yoklama eski sayılır */
      /* az önce gönderilmiş onaylı istek (cihaz bu istek için açılmış olabilir) sorulur; ötekiler silinir (23.12.2026) */
      var bk = v.tahtaCagri && v.tahtaCagri[kimlik()];
      if (bk && bk.onay && Math.abs(Date.now() - (+bk.t || 0)) < TAZE_ISTEK) cagriBak(v.tahtaCagri);
      else cagriSil(v.tahtaCagri);
    } else {
      yoklaGor(v.tahtaYokla);
      yoklaCevapla(v.tahtaYokla);
      cevapBak(v.tahtaCevap, v.tahtaCagri);                /* bağlantı isteğimin cevabı (10.11.2026) */
      cagriBak(v.tahtaCagri);
    }
    if ($('thgPerde')) panelTazele();
  }
  function cagriSil(c) {
    var ben = kimlik();
    if (!ben || !c || typeof c !== 'object' || !c[ben]) return;
    var im = JSON.stringify(c[ben]);
    if (FB.temiz === im) return;
    FB.temiz = im;
    var o = {}; o['tahtaCagri.' + ben] = silme();
    belgeYaz(o);
  }
  /* «kim açık?» — bu cihaz ana sayfası açık bir öğretmen cihazı: cevap.
     YALNIZ AÇIK CİHAZLAR (07.12.2026): sayfa ekranda değilken (arka sekme, küçültülmüş pencere, kilitli telefon) ya da
     kapanırken cevap verilmez — öbür cihazın listesinde «şimdi açık» görünmesin; yeniden görününce süren yoklama
     cevaplanır (gorunurluk). yy: bu cihazın az önce cevapladığı öbür yoklamalar (iki pencere aynı anda açıksa). */
  function arkada() { return document.visibilityState === 'hidden'; }
  /* arka plandaki girişli cihaz da cevap verir (24.12.2026); donmuş ya da kapalı sayfa zaten veremez */
  function ulasilir() { return !FB.kapaniyor; }
  function yoklaGor(y) {                              /* süren yoklamanın bu sayfaya ilk gelişi (cihazların saati karşılaştırılmaz) */
    var j = (y && typeof y === 'object' && y.y) ? String(y.y) : '';
    if (j && j !== FB.yoklaJ) { FB.yoklaJ = j; FB.yoklaZ = Date.now(); }
  }
  /* süren yoklamaya verdiğim cevap belgede yok mu — aynı cihazın gizlenen / kapanan başka bir sekmesi geri aldıysa bu
     (ekrandaki) sekme yeniden cevaplar */
  function yanitEksik(j) {
    if (FB.yoklaJ !== j || !FB.yoklaZ || Date.now() - FB.yoklaZ > YK_ARALIK + YK_ESNEK) return false;
    var r = FB.v && FB.v.tahtaYanit && FB.v.tahtaYanit[kimlik()];
    if (!r || typeof r !== 'object') return true;
    return String(r.y || '') !== j && !(Array.isArray(r.yy) && r.yy.map(String).indexOf(j) >= 0);
  }
  function yoklaCevapla(y) {
    var ben = kimlik();
    if (!ben || !y || typeof y !== 'object' || !y.y || y.k === ben) return;
    if (!ulasilir()) return;
    var j = String(y.y), s = Date.now(), ab = arkada() ? (bildirimHazir() ? 1 : 2) : 0;
    if (FB.yanitlanan === j && FB.abSon === ab && !yanitEksik(j)) return;      /* arka plan / ekran değiştiyse yeniden yazılır */
    FB.yanitlanan = j; FB.geriJ = ''; FB.abSon = ab;
    FB.yanitlar = FB.yanitlar.filter(function (x) { return x.y !== j && s - x.z < YK_ARALIK + YK_ESNEK; });
    var c = { y: j, ad: hazirAd(), tur: turBul(), t: s };
    if (ab) c.ab = ab;                                 /* arka planda: istek bildirimle sorulur (07.12.2026) */
    if (FB.yanitlar.length) c.yy = FB.yanitlar.slice(-4).map(function (x) { return x.y; });
    FB.yanitlar.push({ y: j, z: s });
    var o = {}; o['tahtaYanit.' + ben] = c;
    belgeYaz(o);
  }
  /* bu cihaz artık «açık» değil (sayfa gizlendi ya da kapanıyor): süren bir yoklamaya verdiği cevabı geri alır — öbür
     cihazın listesinden hemen düşsün (yoksa sıradaki yoklamaya dek görünürdü). Yazı yetişmezse yoklama düşürür. */
  function yanitGeriAl() {
    var ben = kimlik(), v = FB.v;
    if (!ben || !FB.taban || !v || !v.tahtaYanit || !v.tahtaYanit[ben]) return;
    if (!FB.yoklaJ || !FB.yoklaZ || Date.now() - FB.yoklaZ > YK_ARALIK + YK_ESNEK) return;      /* süren yoklama yok: bekleyen de yok */
    if (FB.geriJ === FB.yoklaJ) return;                                                        /* bu yoklama için geri alındı */
    FB.geriJ = FB.yoklaJ; FB.yanitlanan = ''; FB.yanitlar = [];
    var o = {}; o['tahtaYanit.' + ben] = silme();
    belgeYaz(o);
  }
  /* sayfa gizlendi / yeniden göründü */
  function gorunurluk() {
    if (!ulasilir()) { yanitGeriAl(); return; }
    var y = (FB.taban && FB.v) ? FB.v.tahtaYokla : null;
    if (y && typeof y === 'object' && y.y) {
      if (FB.yoklaJ === String(y.y) && FB.yoklaZ && Date.now() - FB.yoklaZ < YK_ARALIK + 3000) yoklaCevapla(y);      /* süren yoklama: hemen cevap (arka planda / ekranda bilgisiyle) */
      else FB.yanitlanan = String(y.y);                                                                             /* eski yoklama: sıradaki beklenir */
    }
    if (arkada()) { onayBildir(); return; }            /* arka plana geçti, bağlantı isteği duruyorsa: tarayıcı bildirimi (07.12.2026) */
    bildirimOdak();                                    /* ekrana döndü: bildirim kalkar, kart ekranda */
    if (!$('thgPerde')) return;                         /* pencere açık: liste hemen tazelenir */
    YK.etkin = Date.now();
    if (YK.durdu) yoklaBaslat();
    else if (Date.now() - YK.z > 3000) yokla();
  }
  document.addEventListener('visibilitychange', gorunurluk);
  /* BAĞLANMA KARTI İKİ YÖNDE (06.12.2026): true yapılırsa eski davranış — «Kumanda olacak cihaz» sormadan bağlanır,
     onay alanı olmayan çağrı sormadan işlenir */
  var KARTSIZ_GECIS = false;
  /* çağrı: öbür cihaz bu cihazın Sınıf Ekranı (izle) ya da kumanda (yansit) olmasını istiyor — kartla sorulur */
  function cagriBak(c) {
    var ben = kimlik();
    onayKalktiMi(c);                                    /* gösterilen bağlantı isteği geri alındı mı (10.11.2026) */
    if (!ben || !c || typeof c !== 'object' || !c[ben]) return;
    var x = c[ben];
    if (!x || typeof x !== 'object' || !x.n || (x.rol !== 'izle' && x.rol !== 'yansit') || x.k === ben) { cagriSil(c); return; }
    if (x.onay || !KARTSIZ_GECIS) { onayCagri(x, c); return; }         /* kart göster, cevaba göre geç — iki yönde (10.11.2026 · 06.12.2026) */
    var son = '';
    try { son = localStorage.getItem('kidef_tahta_cagri') || ''; } catch (e) { }
    if (son === String(x.n)) { cagriSil(c); return; }                 /* başka sekme işledi */
    if (gidiyor) return;
    var calis = function () {
      var s2 = '';
      try { s2 = localStorage.getItem('kidef_tahta_cagri') || ''; } catch (e) { }
      if (s2 === String(x.n) || gidiyor) return false;
      try { localStorage.setItem('kidef_tahta_cagri', String(x.n)); } catch (e) { }
      gidiyor = true;
      gecisYaz();
      soruKapat(); panelKapat();
      var ad = String(x.ad || '').slice(0, 40) || kd('th.p_cagri_biri', 'Öbür cihazın');
      bildirGoster(x.rol === 'izle'
        ? kd('th.p_cagri_izle', '{ad} bu cihazı Sınıf Ekranı yaptı — açılıyor…', { ad: ad })
        : kd('th.p_cagri_yansit', '{ad} bu cihazı kumanda yaptı — açılıyor…', { ad: ad }));
      FB.temiz = JSON.stringify(x);
      var o = {}; o['tahtaCagri.' + ben] = silme();
      sureli(belgeYaz(o), 1500).then(function () {
        if (x.rol === 'izle') { cihazYaz('tahta'); git('izle'); }
        else { cihazYaz(null); hedefYaz(null); git('yansit'); }
      });
      return true;
    };
    /* aynı cihazda birden çok sekme: çağrıyı yalnız biri işler, önce görünen sekme alır */
    var kilitle = function () { tekSekme(calis); };
    if (document.visibilityState === 'hidden') setTimeout(kilitle, 700); else kilitle();
  }
  /* AYNI CİHAZIN SEKMELERİ (01.11.2026): kumandaya / Sınıf Ekranı'na geçişi yalnız bir sekme yapar —
     Web Locks (sayfa değişene dek tutulur; yoksa doğrudan); geçen sekme zamanı yazar (kidef_tahta_gecis) */
  function tekSekme(f) {
    try {
      if (navigator.locks && navigator.locks.request) {
        navigator.locks.request('kidef_tahta_gecis', { ifAvailable: true }, function (k) {
          if (!k || !f()) return;
          return new Promise(function (r) { setTimeout(r, 4000); });
        }).catch(function () { f(); });
        return;
      }
    } catch (e) { }
    f();
  }
  function gecisYaz() { try { localStorage.setItem('kidef_tahta_gecis', String(Date.now())); } catch (e) { } }
  function gecisVar() { var g = 0; try { g = +localStorage.getItem('kidef_tahta_gecis') || 0; } catch (e) { } return Date.now() - g < 20000; }
  function yokla() {
    var ben = kimlik();
    if (!kullanici() || !ogretmenMi() || !ben) return;
    belgeDinleKur();
    /* önceki yoklamaya verilen cevaplar yalnız yeni yoklamanın ilk YK_ESNEK ms'sinde sayılır; önceki yoklama eskiyse (sayfa
       gizliydi, arama durmuştu, pencere yeniden açıldı) hiç sayılmaz — kapanmış cihaz listede kalmasın (07.12.2026) */
    YK.once = (YK.j && Date.now() - YK.z < YK_ARALIK + YK_ESNEK) ? YK.j : '';
    YK.j = jetonUret(); YK.z = Date.now();
    var o = { tahtaYokla: { y: YK.j, k: ben, t: Date.now() } };
    var Y = (FB.v && FB.v.tahtaYanit) || {};               /* bir günden eski cevaplar silinir */
    for (var k in Y) if (sahip(Y, k) && (!Y[k] || !(+Y[k].t > 0) || Date.now() - (+Y[k].t) > 864e5)) o['tahtaYanit.' + k] = silme();
    var CV = (FB.v && FB.v.tahtaCevap) || {};              /* bağlantı isteği cevapları: bir günden eskisi silinir (10.11.2026) */
    for (var c in CV) if (sahip(CV, c) && (!CV[c] || !(+CV[c].t > 0) || Date.now() - (+CV[c].t) > 864e5)) o['tahtaCevap.' + c] = silme();
    belgeYaz(o);
    clearTimeout(YK.cz);                                   /* cevap süresi dolunca yeniden çiz: cevap vermeyen listeden düşer */
    YK.cz = setTimeout(function () { if ($('thgPerde')) panelTazele(); }, YK_ESNEK + 200);
    if ($('thgPerde')) panelTazele();
  }
  /* yoklama pencere açık ve ekrandayken sürer (07.12.2026; eskiden en çok 8 kez); pencereye YK_BOS süresince dokunulmazsa durur */
  function yoklaBaslat() {
    yoklaBitir();
    YK.durdu = false; YK.etkin = Date.now();
    yokla();
    YK.zaman = setInterval(function () {
      if (!$('thgPerde')) { yoklaBitir(); return; }
      if (document.visibilityState === 'hidden') return;      /* gizliyken yoklama yok; görününce hemen (gorunurluk) */
      if (Date.now() - YK.etkin > YK_BOS) { yoklaDur(); return; }
      yokla();
    }, YK_ARALIK);
  }
  function yoklaBitir() { clearInterval(YK.zaman); YK.zaman = null; clearTimeout(YK.cz); YK.cz = null; }
  /* arama durdu: yoklamayla bulunan cihazlar listeden çıkar (bayat liste gösterilmez); dokununca yeniden aranır (etkinlik) */
  function yoklaDur() {
    yoklaBitir();
    YK.durdu = true; YK.j = ''; YK.once = '';
    if ($('thgPerde')) panelTazele();
  }
  /* pencere açıkken dokunma / fare / tuş: arama sürer; durmuşsa yeniden başlar */
  function etkinlik() {
    var s = Date.now();
    if (!YK.durdu && s - YK.etkin < 1500) return;
    YK.etkin = s;
    if (YK.durdu && $('thgPerde') && document.visibilityState !== 'hidden') yoklaBaslat();
  }
  var ETKINLIK = ['pointerdown', 'pointermove', 'keydown'];
  /* süren yoklamaya cevap veren öbür cihazlar (kimlik → cevap): cevabın y'si ya da yy'sinden biri bu yoklama; yeni yoklamanın
     ilk YK_ESNEK ms'sinde bir öncekine cevap verenler de sayılır (cevaplar yolda) */
  function yanitlayanlar() {
    var ben = kimlik(), c = {};
    var Y = (FB.v && FB.v.tahtaYanit) || {}, oncesi = YK.once && Date.now() - YK.z < YK_ESNEK;
    if (YK.j) for (var k in Y) {
      if (!sahip(Y, k) || k === ben) continue;
      var r = Y[k];
      if (!r || typeof r !== 'object') continue;
      var js = [String(r.y || '')].concat(Array.isArray(r.yy) ? r.yy.map(String) : []);
      if (js.indexOf(YK.j) < 0 && !(oncesi && js.indexOf(YK.once) >= 0)) continue;
      c[k] = r;
    }
    return c;
  }
  /* şu an açık öbür cihazlar: süren yoklamaya cevap verenler (yanitlayanlar) + Sınıf Ekranı sayfası açık cihazlar ve
     yoklamaya cevap veren işaretli cihazlar (hazirlar) */
  /* KALDIRILAN / ÇIKIŞ YAPTIRILAN CİHAZ (09.12.2026): Çıkış yap penceresinde «Kaldır» ya da «Çıkış yaptır» denen cihaz
     (cihazlar.<kimlik>.kaldir / .cik — hesap/cihazlar.js) yoklamaya son bir cevap verdiyse de «açık» sayılmaz. */
  function kapatilanMi(k) {
    var c = FB.v && FB.v.cihazlar && typeof FB.v.cihazlar === 'object' ? FB.v.cihazlar[k] : null;
    return !!(c && typeof c === 'object' && (c.kaldir || c.cik));
  }
  /* AD VERİLMEMİŞ mi (23.12.2026): boş ya da «Tür + kimliğin son 3 harfi» (hesap/cihazlar.js adliMi ile aynı ölçü) */
  function adsizMi(ad, k) {
    ad = String(ad || '').trim().toUpperCase();
    return !ad || new RegExp('(^|\\s)' + String(k || '').slice(-3).toUpperCase() + '$').test(ad);
  }
  /* listede görünebilir mi: adı var, kaldırılmamış, çıkış yapmamış. t: cihazın son cevabı (kapali ile aynı cihazın saati) */
  function gorunurMu(k, ad, t) {
    if (adsizMi(ad, k) || kapatilanMi(k)) return false;
    var c = FB.v && FB.v.cihazlar && typeof FB.v.cihazlar === 'object' ? FB.v.cihazlar[k] : null;
    return !(t && c && +c.kapali >= +t);
  }
  function acikCihazlar() {
    var l = [], gor = {}, Yn = yanitlayanlar();
    for (var k in Yn) {
      if (!sahip(Yn, k)) continue;
      var r = Yn[k];
      if (!gorunurMu(k, r.ad, r.t)) continue;
      gor[k] = 1;
      l.push({ kimlik: k, ad: String(r.ad || '').slice(0, 40) || tahtaAdi({ kimlik: k }), tur: SIM_TUR[r.tur] ? String(r.tur) : 'bilgisayar', izle: false, ab: !!r.ab, uzak: r.ab === 2 });
    }
    hazirlar().forEach(function (t) {
      if (gor[t.kimlik]) { l.forEach(function (x) { if (x.kimlik === t.kimlik && t.izle) x.izle = true; }); return; }
      gor[t.kimlik] = 1;
      l.push({ kimlik: t.kimlik, ad: t.ad, tur: 'tahta', izle: !!t.izle });
    });
    var ek = (ekran && ekran.kimlik) || '';
    l = gizliSuz(l);
    l.sort(function (a, b) { return ((b.kimlik === ek) - (a.kimlik === ek)) || (a.ad < b.ad ? -1 : (a.ad > b.ad ? 1 : 0)); });
    return l;
  }
  /* LİSTEDEN ÇIKAR (11.12.2026) — yönetici: "cihazı kumanda olarak kullanmak istediğimde daha önceden yansıttığım ve kapalı
     olan cihazlar görünüyor, ayrıca bu cihazlarda çarpıya basarak listeden çıkarabilmeliyim". Listede arka planda kalmış
     (ekranı kapalı, sekmesi açık) cihazlar da görünüyordu. Her çipin köşesinde × : o cihaz bu cihazın listesinden çıkar
     (bu cihazda saklanır: kidef_thg_gizli). Çıkarılan cihaz, sitesi o cihazda yeniden ÖNDE açılınca (arka planda değil)
     kendiliğinden listeye döner; Sınıf Ekranı sayfası açık cihaz, sayfası kapanıp yeniden açılınca döner. */
  var GIZLI = {};                                     /* yalnız pencere açıkken (24.12.2026; panelAc boşaltır) */
  function gizliOku() { return GIZLI; }
  function gizliYaz(v) { GIZLI = v; }
  /* adı olmadığı için listeye girmeyen, şu an açık öbür cihazlar (24.12.2026) */
  function adsizlar() {
    var l = [], gor = {}, ben = kimlik(), Yn = yanitlayanlar();
    var ekle = function (k, ad) { if (k !== ben && !gor[k] && adsizMi(ad, k) && !kapatilanMi(k)) { gor[k] = 1; l.push(String(ad || '') || tahtaAdi({ kimlik: k })); } };
    for (var k in Yn) if (sahip(Yn, k)) ekle(k, Yn[k].ad);
    if (izle) for (var i in izle) if (sahip(izle, i)) {
      var t = izle[i];
      if (t && t.cevrimici && t.cihaz === 'tahta' && izleTaze(t)) ekle(String(t.kimlik || i), t.ad);
    }
    return l.sort();
  }
  function adsizNot(l) {
    return l.length ? '<div class="thg-ipucu thg-adsiznot">' + kac(kd('th.p_adsiz_not', 'Adı olmayan açık cihaz: {adlar}. Burada görünmesi için o cihazda kumanda simgesine dokunup «Ad ver» de.', { adlar: l.join(', ') })) + '</div>' : '';
  }
  function gizliSuz(l) {
    var G = gizliOku(), degisti = false, gor = {}, simdi = Date.now();
    var c = l.filter(function (x) {
      gor[x.kimlik] = 1;
      var g = G[x.kimlik];
      if (!g) return true;
      if (g.yok) { delete g.yok; degisti = true; }
      if (g.ab && !x.izle && !x.ab) { delete G[x.kimlik]; degisti = true; return true; }   /* arka plandayken çıkarılmıştı, şimdi önde açık */
      return false;
    });
    /* çıkarılan cihaz listede yoksa (kapandı): arama sürerken 30 sn görünmezse işaret silinir — yeniden açılınca görünür */
    if (!YK.durdu && YK.j) for (var k in G) {
      if (!sahip(G, k) || gor[k] || !G[k]) continue;
      if (!G[k].yok) { G[k].yok = simdi; degisti = true; }
      else if (simdi - G[k].yok > 30000) { delete G[k]; degisti = true; }
    }
    for (var k2 in G) if (sahip(G, k2) && G[k2] && simdi - (+G[k2].z || 0) > 30 * 864e5) { delete G[k2]; degisti = true; }   /* 30 günden eski */
    if (degisti) gizliYaz(G);
    return c;
  }
  function gizle(k) {
    if (!k) return;
    var x = null;
    acikCihazlar().forEach(function (c) { if (c.kimlik === k) x = c; });
    var G = gizliOku();
    G[k] = { z: Date.now(), izle: !!(x && x.izle), ab: !!(x && !x.izle && x.ab) };
    gizliYaz(G);
    cihazImza = ''; tahtaImza = '';
    tahtalarCiz();
  }

  /* ------------------------------------------ TAHTAYI HATIRLA (13.12.2026)
     Açıklama dosyanın başında. Kayıt yalnız bu cihazda (kidef_tahta_guven); r: öbür cihazın olduğu şey. */
  var GUVEN_A = 'kidef_tahta_guven', GUVEN_SURE = 180 * 864e5, KIMLIK_RE = /^[a-z0-9]{8,24}$/;
  function guvenOku() {
    var v = {};
    try { v = JSON.parse(localStorage.getItem(GUVEN_A) || '{}') || {}; } catch (e) { v = {}; }
    if (typeof v !== 'object') return {};
    var c = {};
    for (var k in v) if (sahip(v, k) && KIMLIK_RE.test(k) && v[k] && !adsizMi(v[k].ad, k) && Date.now() - (+v[k].t || 0) < GUVEN_SURE) c[k] = v[k];
    return c;
  }
  function guvenYaz(v) {
    try { if (v && Object.keys(v).length) localStorage.setItem(GUVEN_A, JSON.stringify(v)); else localStorage.removeItem(GUVEN_A); } catch (e) { }
  }
  function guvenli(k) { return !!(k && sahip(guvenOku(), k)); }
  function guvenEkle(k, ad, r) {
    if (!k || !KIMLIK_RE.test(k) || k === kimlik() || adsizMi(ad, k)) return;      /* adsız cihaz hatırlanmaz (23.12.2026) */
    var G = guvenOku();
    G[k] = { ad: String(ad || '').slice(0, 40), r: r === 'yansit' ? 'yansit' : 'izle', t: Date.now() };
    guvenYaz(G);
  }
  /* ana görünüm: hatırlanan ve şu an açık cihaz için «… ile bağlan» (en çok 2), altında hatırlananların adları ve Unut */
  function hatirCiz(l) {
    var el = $('thgHatir');
    if (!el) return;
    var G = guvenOku(), adlar = [];
    l = l || acikCihazlar();
    l.forEach(function (x) { if (sahip(G, x.kimlik)) adlar.push(x.ad || G[x.kimlik].ad); });      /* yalnız şu an açık olanlar (23.12.2026) */
    if (!adlar.length) { el.hidden = true; el.innerHTML = ''; return; }
    var d = [];
    l.forEach(function (x) {
      var g = G[x.kimlik];
      if (!g || d.length >= 2) return;
      if (g.r === 'yansit' && x.izle) return;                 /* Sınıf Ekranı sayfasındaki cihaz kumanda yapılamaz */
      d.push({ k: x.kimlik, ad: x.ad || g.ad, r: g.r, tur: x.tur, ab: !x.izle && !!x.ab });
    });
    var kilit = !!ISTEK || gidiyor;
    el.innerHTML = d.map(function (x) {
      var alt = x.r === 'izle' ? kd('th.p_hatir_izle', '{ad} Sınıf Ekranı olur, bu cihaz kumanda · onay sorulmaz', { ad: x.ad })
                               : kd('th.p_hatir_yansit', '{ad} kumanda olur, bu cihaz Sınıf Ekranı · onay sorulmaz', { ad: x.ad });
      return '<button type="button" class="thg-sec" data-thg="hatir-bagla" data-k="' + kac(x.k) + '" data-rol="' + x.r + '"' + (kilit ? ' disabled' : '') + '>' +
        '<span class="thg-sim">' + (x.r === 'izle' ? SIM.tahta : SIM.kumanda) + '</span><span class="thg-yazi"><b>' +
        kac(kd('th.p_hatir_bagla', '{ad} ile bağlan', { ad: x.ad })) + '</b><small>' + kac(alt) + '</small></span>' + SIM.ok + '</button>';
    }).join('') +
      '<p class="thg-hatir-alt">' + kac(kd('th.p_hatir_liste', 'Hatırlanan cihazlar: {adlar}', { adlar: adlar.join(', ') })) +
      ' · <a data-thg="hatir-unut">' + kac(kd('th.p_hatir_unut', 'Unut')) + '</a></p>';
    el.hidden = false;
  }
  /* tek dokunuş: o cihazın menüsüne geçip isteği gönderir (karşı taraf bu cihazı hatırlıyorsa kart sormadan onaylar) */
  function hatirBagla(k, r) {
    if (!k || ISTEK || gidiyor) return;
    r = r === 'yansit' ? 'yansit' : 'izle';
    gorunumAc(r === 'izle' ? 'kumanda' : 'ekran');
    cihazImza = ''; cihazlarCiz();
    cagir(k, r);
  }
  function cipHtml(x, rol) {
    var arka = !x.izle && !!x.ab;                     /* arka planda: istek bildirimle sorulur (07.12.2026) */
    var alt = x.izle ? kd('th.p_cip_ekran_acik', 'Sınıf Ekranı açık') : (x.uzak ? kd('th.p_cip_uzak', 'arka planda · orada siteyi öne getir') : arka ? kd('th.p_cip_arkada', 'arka planda · bildirimle sorulur') : kd('th.p_cip_acik', 'şimdi açık'));
    var et = rol === 'izle' ? kd('th.p_cip_ekran_et', '{ad} Sınıf Ekranı olsun, bu cihaz kumanda', { ad: x.ad })
                            : kd('th.p_cip_kumanda_et', '{ad} kumanda olsun, bu cihaz Sınıf Ekranı', { ad: x.ad });
    var cik = kd('th.p_cip_cikar', '{ad} listeden çıksın', { ad: x.ad });
    return '<span class="thg-cipkap"><button type="button" class="thg-cipx" data-thg="gizle" data-k="' + kac(x.kimlik) + '" title="' + kac(cik) + '" aria-label="' + kac(cik) + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>' +
      '<button type="button" class="thg-cip" data-thg="cagir" data-rol="' + rol + '" data-k="' + kac(x.kimlik) + '" title="' + kac(et) + '" aria-label="' + kac(et) + '">' +
      (SIM_TUR[x.tur] || SIM_TUR.bilgisayar) + '<span><b>' + kac(x.ad) + '</b><small><span class="thg-nokta ' + (arka ? 'bekle' : 'canli') + '"></span>' + kac(alt) + '</small></span></button></span>';
  }
  function cihazlarCiz() {
    var kc = $('thgKCihaz'), ec = $('thgECihaz');
    if (!kc || !ec || gidiyor) return;
    var l = acikCihazlar(), e = l.filter(function (x) { return !x.izle; });        /* Sınıf Ekranı sayfasındaki cihaz kumanda yapılamaz */
    araYazE(e);
    hatirCiz(l);                                      /* hatırlanan cihaz açıksa tek dokunuşluk düğme (13.12.2026) */
    var ads = adsizlar(), im = JSON.stringify([l, ads]);
    if (im === cihazImza) return;
    cihazImza = im;
    kc.hidden = !l.length && !ads.length; ec.hidden = !e.length && !ads.length;
    kc.innerHTML = l.length ? '<div class="thg-bas">' + kac(kd('th.p_acik_cihazlar', 'Girişli cihazlar')) + '</div><div class="thg-cipler">' +
      l.map(function (x) { return cipHtml(x, 'izle'); }).join('') + '</div>' : '';
    kc.innerHTML += adsizNot(ads);
    ec.innerHTML = e.length ? '<div class="thg-bas">' + kac(kd('th.p_acik_cihazlar', 'Girişli cihazlar')) + '</div><div class="thg-cipler">' +
      e.map(function (x) { return cipHtml(x, 'yansit'); }).join('') + '</div>' : '';
    ec.innerHTML += adsizNot(ads);
    chipKilit();                                      /* bekleyen istek varken düğmeler kilitli (10.11.2026) */
  }
  /* dokunulan cihaz: rol 'izle' → o cihaz Sınıf Ekranı, bu cihaz kumanda; 'yansit' → tersi: o cihaz kumanda, bu cihaz
     Sınıf Ekranı. İkisinde de o cihazın ONAYI gerekir (izle: 10.11.2026 · yansit: 06.12.2026) */
  function cagir(k, rol) {
    if (!k || (rol !== 'izle' && rol !== 'yansit') || gidiyor || ISTEK) return;
    var x = null;
    acikCihazlar().forEach(function (c) { if (c.kimlik === k) x = c; });
    if (!x) {                                                 /* liste çizildikten sonra oturumu bitmiş: beklenmez, satır düşer (23.12.2026) */
      ISTEK_SON = { durum: 'yok', ad: (guvenOku()[k] || {}).ad || kd('th.p_istek_o_cihaz', 'O cihaz'), rol: rol };
      clearTimeout(ISTEK_SON_Z);
      ISTEK_SON_Z = setTimeout(function () { ISTEK_SON = null; istekCiz(); }, 9000);
      cihazImza = ''; panelTazele(); istekCiz();
      return;
    }
    if (rol === 'yansit' && x.izle) return;
    if (rol === 'izle' || !KARTSIZ_GECIS) { istekBaslat(x, rol); return; }       /* o cihaz «Onayla» deyince bağlanılır */
    gidiyor = true;
    [].forEach.call(document.querySelectorAll('#thgPerde .thg-cip'), function (b) {
      b.disabled = true;
      if (b.getAttribute('data-k') === k && b.getAttribute('data-rol') === rol) {
        var sm = b.querySelector('small');
        if (sm) sm.innerHTML = '<span class="thg-radar" aria-hidden="true"></span>' + kac(kd('th.p_cip_baglaniyor', 'bağlanıyor…'));
      }
    });
    var basla = function () {
      gecisYaz();
      if (rol === 'izle') { cihazYaz(null); hedefYaz(null); git('yansit'); }
      else { cihazYaz('tahta'); git('izle'); }
    };
    if (rol === 'izle' && x.izle) { basla(); return; }             /* Sınıf Ekranı sayfası zaten açık: çağrı gerekmez */
    var o = {}; o['tahtaCagri.' + k] = { n: jetonUret(), rol: rol, k: kimlik(), ad: hazirAd(), t: Date.now() };
    sureli(belgeYaz(o), 2500).then(basla);
  }

  /* ------------------------------------------ BAĞLANTI ONAYI (10.11.2026)
     Açıklama dosyanın başında. İSTEK YAPAN taraf: ISTEK (şimdiki istek), ISTEK_SON (son sonuç iletisi).
     HEDEF tarafı (ana sayfada): ONAY. Hedef Sınıf Ekranı sayfasındaysa sistem/tahta.js → istekKur karşılar.
     İki yön (06.12.2026): ISTEK.rol / ONAY.rol = seçilen (hedef) cihazın olacağı şey — 'izle' Sınıf Ekranı, 'yansit' kumanda. */
  var ISTEK = null, ISTEK_SON = null, ISTEK_SON_Z = null, ONAY = null, KAPANAN = null;
  function istekSure() { var s = +window.__kidefOnaySure; return s > 0 ? s : 60000; }        /* deneme kancası */

  /* İSTEK YAPAN: listeden seçilen cihaza bağlantı isteği gönder, cevabı bekle. rol: seçilen cihazın olacağı şey —
     'izle' (o Sınıf Ekranı, bu cihaz kumanda) | 'yansit' (o kumanda, bu cihaz Sınıf Ekranı — 06.12.2026) */
  /* cihazın kaydındaki çıkış zamanı; kaldırıldı ya da çıkış yaptırıldıysa 1 */
  function cikisZamani(k) {
    var c = FB.v && FB.v.cihazlar && typeof FB.v.cihazlar === 'object' ? FB.v.cihazlar[k] : null;
    return kapatilanMi(k) ? 1 : (+(c && c.kapali) || 0);
  }
  function istekBaslat(x, rol) {
    var u = kullanici(), ben = kimlik();
    if (ISTEK || gidiyor || !u || !ben || !x) return;
    rol = rol === 'yansit' ? 'yansit' : 'izle';
    clearTimeout(ISTEK_SON_Z); ISTEK_SON = null; KAPANAN = null;
    var n = jetonUret();
    /* İKİ YOL (07.12.2026): istek her zaman hesabın belgesine (o cihazın ana sayfası); Sınıf Ekranı sayfası da açıksa ayrıca canlı
       veritabanına — o cihazda hangi sayfa öndeyse kart orada çıkar (eskiden yalnız canlı veritabanı: ana sayfası öndeyse çıkmıyordu) */
    var vtK = rol === 'izle' && !!x.izle;
    var I = ISTEK = { k: x.kimlik, ad: x.ad || tahtaAdi({ kimlik: x.kimlik }), n: n, rol: rol, kanal: vtK ? 'ikisi' : 'fs', fsK: true, vtK: vtK, ab: !!x.ab && !x.izle, uzak: !!x.uzak, kapali0: cikisZamani(x.kimlik),
                      durum: 'gonder', belgede: false, bitti: false, goruldu: false, basVar: yayinOkundu, bas0: (yayin && yayin.bas) || null,
                      z: null, gz: null, kok: null, cvRef: null, cvIs: null };
    istekCiz(); chipKilit();
    try { var kutu = $('thgIstek'); if (kutu && !kutu.hidden) kutu.scrollIntoView({ block: 'nearest' }); } catch (e) { }
    I.z = setTimeout(function () { istekBit('zaman'); }, istekSure());
    I.sz = setTimeout(function () { if (ISTEK === I && !I.goruldu) istekBit('yok'); }, SESSIZ_SURE);      /* karşı cihazdan ses yok */
    I.gz = setTimeout(function () { if (ISTEK === I && !I.bitti && I.durum === 'gonder') istekBit('hata'); }, 10000);
    if (I.fsK) {                                              /* hedefin ana sayfası: kapı zili belgesi */
      var o = {}; o['tahtaCagri.' + I.k] = { n: n, rol: rol, onay: 1, k: ben, ad: hazirAd(), t: Date.now() };
      if (FB.v && FB.v.tahtaCevap && FB.v.tahtaCevap[ben]) o['tahtaCevap.' + ben] = silme();      /* önceki cevabın kalıntısı */
      sureli(belgeYaz(o), 6000).then(function (ok) {
        if (ISTEK !== I || I.bitti) return;
        if (!ok) { if (!I.vtK) istekBit('hata'); return; }      /* iki yolda: öbürü ulaştıysa sürer (ulaşmadıysa 10 sn'de «gönderilemedi») */
        if (I.durum === 'gonder') { I.durum = 'bekle'; istekCiz(); }
      });
    }
    if (I.vtK) {                                              /* hedefin Sınıf Ekranı sayfası: Realtime Database */
      vtHazir(function (db) {
        if (ISTEK !== I || I.bitti || !kullanici()) return;
        var kok = db.ref('tahta/' + kullanici().uid);
        I.kok = kok;
        I.cvRef = kok.child('istekCevap/' + ben);
        I.cvIs = function (s) { istekCevapGeldi(I, s.val()); };
        try { I.cvRef.on('value', I.cvIs, function () { }); } catch (e) { }
        var yaz = null, u = {};
        u['istek/' + I.k] = { n: n, k: ben, ad: hazirAd(), t: firebase.database.ServerValue.TIMESTAMP };
        u['istekCevap/' + ben] = null;                        /* önceki cevabın kalıntısı */
        try { yaz = kok.update(u); } catch (e) { }
        if (yaz && yaz.then) yaz.then(function () {
          if (ISTEK === I && !I.bitti && I.durum === 'gonder') { I.durum = 'bekle'; istekCiz(); }
        }, function () { if (ISTEK === I && !I.bitti && !I.fsK) istekBit('hata'); });
      });
    }
  }
  function istekCevapGeldi(I, c) {
    if (!I || ISTEK !== I || I.bitti || !c || typeof c !== 'object' || String(c.n) !== I.n) return;
    if (c.d === 'onay') { if (c.h) guvenEkle(I.k, I.ad, I.rol); istekBit('onay'); }   /* karşı taraf «hatırla» dedi: bu cihaz da onu hatırlar (13.12.2026) */
    else if (c.d === 'red') istekBit('red');
    else if (c.d === 'goruldu' && I.durum !== 'goruldu') { I.durum = 'goruldu'; I.goruldu = true; istekCiz(); }
  }
  /* Firestore kanalı: cevap belgede (tahtaCevap.<ben>). Gönderdiğim istek belgeden kalktıysa (hedef yeni bir sayfa açıp eskiyi
     sildi, başka bir kumanda üstüne yazdı) istek kapanmıştır. */
  function cevapBak(cv, cagri) {
    var I = ISTEK, ben = kimlik();
    if (!I || !I.fsK || I.bitti || !ben) return;
    var cz = cikisZamani(I.k);
    if (cz && cz !== I.kapali0) { istekBit('yok'); return; }      /* beklerken çıkış yaptı (23.12.2026) */
    if (cv && typeof cv === 'object' && cv[ben]) istekCevapGeldi(I, cv[ben]);
    if (ISTEK !== I || I.bitti) return;
    var s = (cagri && typeof cagri === 'object') ? cagri[I.k] : null;
    if (s && typeof s === 'object' && String(s.n) === I.n) I.belgede = true;
    else if (I.belgede && !I.vtK) istekBit('kapandi');       /* iki yolda: Sınıf Ekranı sayfası hâlâ sorabilir */
  }
  /* sonuç: onay | red | zaman | hata | kapandi | iptal */
  function istekBit(durum) {
    var I = ISTEK;
    if (!I || I.bitti) return;
    I.bitti = true;
    clearTimeout(I.z); clearTimeout(I.gz); clearTimeout(I.sz);
    var ben = kimlik();
    if (I.cvRef) { try { I.cvRef.off('value', I.cvIs); } catch (e) { } }
    /* istek: onayda ve ret'te hedef zaten sildi; iptal / zaman aşımı / hatada geri alınır (hedefteki pencere kapanır) */
    var geriAl = durum === 'iptal' || durum === 'zaman' || durum === 'hata' || durum === 'yok';
    /* iki yolda cevap birinden gelir: öbür yoldaki istek de geri alınır (o sayfadaki kart kapanır) — 07.12.2026 */
    if (I.fsK) {
      var o = {}, F = (FB.v && FB.v.tahtaCagri && FB.v.tahtaCagri[I.k]) || null;
      if ((geriAl || I.vtK) && !(F && typeof F === 'object' && String(F.n) !== I.n)) o['tahtaCagri.' + I.k] = silme();   /* başkasının isteğine dokunma */
      if (FB.v && FB.v.tahtaCevap && FB.v.tahtaCevap[ben]) o['tahtaCevap.' + ben] = silme();
      if (Object.keys(o).length) belgeYaz(o);
    }
    if (I.vtK && I.kok) {                                     /* Realtime Database: cevap (ve gerekirse istek) tek yazışta temizlenir */
      var u = {}; u['istekCevap/' + ben] = null; if (geriAl || I.fsK) u['istek/' + I.k] = null;
      try { I.kok.update(u); } catch (e) { }
    }
    if (durum === 'onay') {                                   /* hedef onayladı: şimdi bağlan */
      I.durum = 'onay';
      istekCiz();
      gidiyor = true;
      gecisYaz();
      soruKapat();
      if (I.rol === 'yansit') { cihazYaz('tahta'); git('izle'); }             /* o cihaz kumanda oldu: bu cihaz Sınıf Ekranı (06.12.2026) */
      else { cihazYaz(null); hedefYaz(null); git('yansit'); }
      return;
    }
    ISTEK = null;
    clearTimeout(ISTEK_SON_Z);
    ISTEK_SON = (durum === 'iptal') ? null : { durum: durum, ad: I.ad, rol: I.rol };
    if (ISTEK_SON) ISTEK_SON_Z = setTimeout(function () { ISTEK_SON = null; istekCiz(); }, 9000);
    /* kartı hiç göstermeden isteği silen hedef eski sürüm olabilir: yansıtmaya başlarsa bu cihaz Sınıf Ekranı olur (kapananBak) */
    KAPANAN = (durum === 'kapandi' && I.rol === 'yansit' && !I.goruldu && I.basVar) ? { k: I.k, ad: I.ad, bas0: I.bas0, t: Date.now() } : null;
    cihazImza = '';                                           /* düğmeler yeniden çizilsin, kilit açılsın */
    cihazlarCiz();
    istekCiz();
    kapananBak();
  }
  /* ESKİ SÜRÜM HEDEF (06.12.2026): sayfası bu sürümden önce açılmış cihaz bağlanma kartını tanımaz — «Kumanda olacak cihaz»
     isteğini alınca sormadan kumandaya döner ve isteği siler (burada istek «kapandı» görünür). O cihaz az sonra YENİ bir
     yansıtma başlatırsa (yayin.bas değişti, kumanda o) bu cihaz eskisi gibi Sınıf Ekranı olur. Yalnız pencere açıkken,
     isteğin kapanmasından sonraki 20 saniyede ve kart hiç gösterilmemişse («göründü» gelmediyse). */
  function kapananBak() {
    var K = KAPANAN;
    if (!K) return;
    if (gidiyor || ISTEK || !$('thgPerde') || Date.now() - K.t > 20000) { KAPANAN = null; return; }
    var y = yayin;
    if (!y || y.cihaz !== 'bilgisayar' || y.kimlik !== K.k || !y.bas || y.bas === K.bas0 || y.bitir) return;
    KAPANAN = null;
    clearTimeout(ISTEK_SON_Z); ISTEK_SON = { durum: 'eski', ad: K.ad, rol: 'yansit' };
    istekCiz();
    gidiyor = true;
    gecisYaz();
    soruKapat();
    cihazYaz('tahta'); git('izle');
  }
  /* pencerede bekleme / sonuç kutusu */
  function istekCiz() {
    var el = $('thgIstek');
    if (!el) return;
    var I = ISTEK, S = ISTEK_SON;
    if (!I && !S) { el.hidden = true; el.className = 'thg-istek'; el.innerHTML = ''; return; }
    var ad = I ? I.ad : S.ad, d = I ? I.durum : S.durum, rol = I ? I.rol : S.rol, sinif = '', ust = '', alt = '';
    var yer = $(rol === 'yansit' ? 'thgECihaz' : 'thgKCihaz');           /* kutu, seçim yapılan listenin altında durur (06.12.2026) — o menüde (07.12.2026) */
    if (yer && yer.parentNode && yer.nextSibling !== el) yer.parentNode.insertBefore(el, yer.nextSibling);
    var tik = function (yol) { return '<svg class="thg-tik" viewBox="0 0 24 24" aria-hidden="true"><path d="' + yol + '"/></svg>'; };
    var CARPI = 'M6 6l12 12M18 6L6 18';
    if (I && d !== 'onay') {
      ust = '<span class="thg-radar" aria-hidden="true"></span><span>' + kac(kd('th.p_istek_bekle', '{ad} cihazında onay bekleniyor…', { ad: ad })) + '</span>' +
            '<button type="button" class="thg-iptal" data-thg="istek-iptal">' + kac(kd('th.p_istek_iptal', 'İptal')) + '</button>';
      alt = d === 'gonder' ? kd('th.p_istek_gonder', 'İstek gönderiliyor…')
          : d === 'bekle' && I.uzak ? kd('th.p_istek_alt_uzak', 'O cihazda siteyi öne getir; çıkan pencerede «Onayla»ya bas. Cihaz görünmezse istek 20 saniyede iptal olur.')
          : (I.ab && !I.uzak ? kd('th.p_istek_alt_ab', 'Site o cihazda arka planda: istek bildirimle gitti. Orada «Onayla»ya basılınca bağlanılır.')      /* 07.12.2026 */
          : d === 'goruldu' ? kd('th.p_istek_goruldu', 'İstek o cihazda göründü. Orada «Onayla»ya basılınca bağlanılır.')
          : kd('th.p_istek_alt', 'O cihazda çıkan pencerede «Onayla»ya basılmalı. Cevap gelmezse istek bir dakika sonra kapanır.'));
    } else if (d === 'onay') {
      sinif = ' onay'; ust = tik('M5 12.5l4.5 4.5L19 7.5') + '<span>' + kac(kd('th.p_istek_onay', 'Onaylandı — bağlanıyor…')) + '</span>';
    } else if (d === 'eski') {                                /* eski sürüm hedef sormadan kumanda oldu (kapananBak) */
      sinif = ' onay'; ust = tik('M5 12.5l4.5 4.5L19 7.5') + '<span>' + kac(kd('th.p_istek_eski', '{ad} kumanda oldu — bağlanıyor…', { ad: ad })) + '</span>';
    } else if (d === 'red') {
      sinif = ' red'; ust = tik(CARPI) + '<span>' + kac(kd('th.p_istek_red', '{ad} isteği reddetti.', { ad: ad })) + '</span>';
    } else if (d === 'zaman') {
      sinif = ' red'; ust = tik(CARPI) + '<span>' + kac(kd('th.p_istek_zaman', '{ad} cevap vermedi; istek kapandı.', { ad: ad })) + '</span>';
      alt = rol === 'yansit' ? kd('th.p_istek_zaman_alt_k', 'O cihazda siteyi açık tut, sonra yeniden seç.')
                             : kd('th.p_istek_zaman_alt', 'O cihazda siteyi açık tut, sonra yeniden seç. Tahtadaki sayfa eski sürümdeyse bir kez yenile.');
    } else if (d === 'yok') {
      sinif = ' red'; ust = tik(CARPI) + '<span>' + kac(kd('th.p_istek_yok', '{ad}: cihaza ulaşılamadı, istek iptal edildi.', { ad: ad })) + '</span>';
      alt = kd('th.p_istek_yok_alt', 'O cihazda site kapalı ya da giriş yapılmamış. Siteyi açıp giriş yap, sonra yeniden seç.');
    } else if (d === 'hata') {
      sinif = ' red'; ust = tik(CARPI) + '<span>' + kac(kd('th.p_istek_hata', 'İstek gönderilemedi.')) + '</span>';
      alt = kd('th.p_istek_hata_alt', 'İnternet bağlantını kontrol edip yeniden dene.');
    } else {
      sinif = ' red'; ust = tik(CARPI) + '<span>' + kac(kd('th.p_istek_kapandi', 'İstek kapandı.')) + '</span>';
      alt = kd('th.p_istek_kapandi_alt', 'İstersen cihazı yeniden seçebilirsin.');
    }
    el.className = 'thg-istek' + sinif;
    el.hidden = false;
    el.innerHTML = '<div class="thg-ist-ust">' + ust + '</div>' + (alt ? '<small>' + kac(alt) + '</small>' : '');
  }
  /* istek sürerken çipler kilitli; istek yapılan cihazın çipinde «onay bekleniyor» */
  function chipKilit() {
    var I = ISTEK;
    [].forEach.call(document.querySelectorAll('#thgHatir .thg-sec'), function (b) { b.disabled = !!I || gidiyor; });   /* 13.12.2026 */
    [].forEach.call(document.querySelectorAll('#thgPerde .thg-cip'), function (b) {
      b.disabled = !!I;
      var hedef = !!(I && b.getAttribute('data-rol') === I.rol && b.getAttribute('data-k') === I.k);
      b.classList.toggle('bekle', hedef);
      var sm = b.querySelector('small');
      if (hedef && sm && !sm.querySelector('.thg-radar')) sm.innerHTML = '<span class="thg-radar" aria-hidden="true"></span>' + kac(kd('th.p_cip_onay_bekle', 'onay bekleniyor…'));
    });
  }
  /* sayfa kapanırken (en azından deneyerek) bekleyen istek geri alınır; hedefteki pencere de süre bitince kapanır */
  window.addEventListener('pagehide', function () {
    var I = ISTEK; if (I && !I.bitti) { try { istekBit('iptal'); } catch (e) { } }
    FB.kapaniyor = true; try { yanitGeriAl(); } catch (e) { }        /* bu cihaz artık açık değil: yoklama cevabı geri alınır (07.12.2026) */
    try { if (ONAY && !ONAY.bitti) bildirimKapat(ONAY.n); } catch (e) { }   /* sekme kapanıyor: bildirimi de kalkar */
  });
  window.addEventListener('pageshow', function (e) { if (e && e.persisted) { FB.kapaniyor = false; try { gorunurluk(); } catch (x) { } } });

  /* HEDEF (ana sayfada): bu cihaza gelen bağlantı isteği — kart göster, cevabı yaz. x.rol: bu cihazın olacağı şey
     ('izle' Sınıf Ekranı · 'yansit' kumanda — 06.12.2026). Onay alanı olmayan çağrı (eski sürüm istek yapan) da sorulur;
     o cihaz cevabı beklemediği için ona cevap yazılmaz (cevapli = false). */
  function onayCagri(x, c) {
    var n = String(x.n);
    if (!/^[a-z0-9]{8,24}$/.test(String(x.k || ''))) { cagriSil(c); return; }   /* cihaz kimliği biçimi (tahta.js KIMLIK) tutmuyorsa sorulmaz, silinir */
    if (ONAY && ONAY.n === n) return;                         /* zaten gösteriliyor ya da cevaplandı */
    var son = '';
    try { son = localStorage.getItem('kidef_tahta_cagri') || ''; } catch (e) { }
    if (son === n) { cagriSil(c); return; }                   /* aynı cihazın başka sekmesi cevapladı */
    if (gidiyor) return;
    if (ONAY && !ONAY.bitti) { ONAY.bitti = true; onayKaldir(); bildirimKapat(ONAY.n); }      /* yeni istek eskisinin yerini alır */
    var O = ONAY = { n: n, k: String(x.k || ''), ad: String(x.ad || '').slice(0, 40), rol: x.rol === 'yansit' ? 'yansit' : 'izle',
                     cevapli: !!x.onay, z: null, bitti: false, bildirim: false };
    if (guvenli(O.k)) {                                       /* hatırlanan cihaz: kart sormadan onay (13.12.2026) */
      O.oto = true;
      var otoCalis = function () {                            /* aynı cihazın sekmelerinden yalnız biri (tekSekme) */
        var s2 = '';
        try { s2 = localStorage.getItem('kidef_tahta_cagri') || ''; } catch (e) { }
        if (ONAY !== O || O.bitti || s2 === n || gidiyor) return false;
        onayBitir('onay');
        return true;
      };
      var otoKilit = function () { tekSekme(otoCalis); };
      if (document.visibilityState === 'hidden') setTimeout(otoKilit, 700); else otoKilit();
      return;
    }
    onayGoster();
    onayBildir();                                             /* site arka plandaysa tarayıcı bildirimi de (07.12.2026) */
    O.z = setTimeout(function () { onayBitir('zaman'); }, istekSure());
    if (O.k && O.cevapli) { var o = {}; o['tahtaCevap.' + O.k] = { n: n, d: 'goruldu', t: Date.now() }; belgeYaz(o); }
  }
  /* gösterilen istek belgeden kalktı: kumanda iptal etti ya da başka bir sekme cevapladı */
  function onayKalktiMi(c) {
    var O = ONAY, ben = kimlik();
    if (!O || O.bitti) return;
    var x = (c && typeof c === 'object' && ben) ? c[ben] : null;
    if (x && typeof x === 'object' && String(x.n) === O.n) return;
    O.bitti = true;
    onayKaldir();
    bildirimKapat(O.n);
    var baska = ''; try { baska = localStorage.getItem('kidef_tahta_cagri') || ''; } catch (e) { }
    if (baska !== O.n) bildirGoster(kd('th.p_onay_geri', 'Bağlantı isteği geri alındı.'));
  }
  function onayGoster() {
    stilKur();
    var O = ONAY;
    if (!O) return;
    onayKaldir();
    var ad = O.ad || kd('th.p_onay_biri', 'Bir cihaz');
    var kum = O.rol === 'yansit';                             /* bu cihaz kumanda mı olacak (06.12.2026) */
    var p = document.createElement('div');
    p.id = 'thgOnay';
    p.setAttribute('data-rol', O.rol);
    p.setAttribute('role', 'alertdialog'); p.setAttribute('aria-modal', 'true');
    p.setAttribute('aria-labelledby', 'thgOnayBaslik'); p.setAttribute('aria-describedby', 'thgOnayYazi');
    p.innerHTML = '<div class="thg-onay-kutu"><span class="thg-onay-sim">' + (kum ? SIM.tahta : SIM.kumanda) + '</span>' +
      '<h2 id="thgOnayBaslik">' + kac(kd('th.p_onay_baslik', '{ad} bağlanmak istiyor', { ad: ad })) + '</h2>' +
      '<p id="thgOnayYazi">' + kac(kum ? kd('th.p_onay_yazi_k', 'Onaylarsan bu cihaz kumanda olur, Sınıf Ekranı olarak {ad} bağlanır.', { ad: ad })
                                       : kd('th.p_onay_yazi', 'Onaylarsan bu cihaz Sınıf Ekranı olur, kumanda olarak {ad} bağlanır.', { ad: ad })) + '</p>' +
      '<div class="thg-onay-dugmeler">' +
      '<button type="button" class="thg-onay-dug hayir" data-onay="red">' + kac(kd('th.p_onay_btn_red', 'Reddet')) + '</button>' +
      '<button type="button" class="thg-onay-dug evet" data-onay="onay">' + kac(kd('th.p_onay_btn_evet', 'Onayla')) + '</button></div>' +
      '<div class="thg-onay-sure"><i style="animation-duration:' + istekSure() + 'ms"></i></div>' +
      '<small>' + kac(kd('th.p_onay_not', 'Cevap vermezsen istek kendiliğinden kapanır.')) + '</small></div>';
    /* TAHTAYI HATIRLA (13.12.2026): düğmelerin üstünde, önceden işaretli */
    var hat = document.createElement('label');
    hat.className = 'thg-hatirla';
    hat.innerHTML = '<input type="checkbox" id="thgOnayHat" checked> <span>' + kac(kd('th.p_onay_hatirla', 'Bu cihazı hatırla: sonraki derslerde sormadan bağlansın')) + '</span>';
    var dg = p.querySelector('.thg-onay-dugmeler');
    if (dg) dg.parentNode.insertBefore(hat, dg);
    p.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-onay]') : null;
      if (b) onayBitir(b.getAttribute('data-onay'));
    });
    document.body.appendChild(p);
    document.addEventListener('keydown', onayEsc);
  }
  function onayEsc(e) { if (e.key === 'Escape') onayBitir('red'); }
  function onayKaldir() {                                     /* pencereyi kaldırır (ONAY kaydı kalır: aynı istek yeniden sorulmaz) */
    var p = $('thgOnay');
    if (p && p.parentNode) p.parentNode.removeChild(p);
    document.removeEventListener('keydown', onayEsc);
    if (ONAY) clearTimeout(ONAY.z);
  }
  /* d: onay | red | zaman */
  function onayBitir(d) {
    var O = ONAY;
    if (!O || O.bitti) return;
    O.bitti = true;
    clearTimeout(O.z);
    var ben = kimlik();
    try { localStorage.setItem('kidef_tahta_cagri', O.n); } catch (e) { }       /* aynı cihazın öbür sekmeleri bu isteği yeniden sormasın */
    var o = {}; o['tahtaCagri.' + ben] = silme();
    /* TAHTAYI HATIRLA (13.12.2026): kutu işaretliyse (bildirimden onayda da kutunun hâli) iki cihaz birbirini hatırlar;
       işaret kaldırılarak onaylanırsa bu cihaz o cihazı unutur */
    var hatEl = $('thgOnayHat'), hat = d === 'onay' && (O.oto || !hatEl || hatEl.checked);
    if (d === 'onay' && O.k) {
      if (hat) guvenEkle(O.k, O.ad, O.rol === 'yansit' ? 'izle' : 'yansit');
      else { var G = guvenOku(); if (sahip(G, O.k)) { delete G[O.k]; guvenYaz(G); } }
    }
    if (d !== 'zaman' && O.k && O.cevapli) { o['tahtaCevap.' + O.k] = { n: O.n, d: d, t: Date.now() }; if (hat) o['tahtaCevap.' + O.k].h = 1; }
    onayKaldir();
    bildirimKapat(O.n);
    if (d === 'onay') {
      gidiyor = true;
      gecisYaz();
      soruKapat(); panelKapat();
      if (O.rol === 'yansit') {                               /* bu cihaz kumanda olur, istek yapan Sınıf Ekranı (06.12.2026) */
        bildirGoster(O.oto ? kd('th.p_oto_aciliyor_k', '{ad} hatırlanan cihaz — kumanda açılıyor…', { ad: O.ad || kd('th.p_onay_biri', 'Bir cihaz') }) : kd('th.p_onay_aciliyor_k', 'Onaylandı — kumanda açılıyor…'));
        sureli(belgeYaz(o), 1500).then(function () { cihazYaz(null); hedefYaz(null); git('yansit'); });
        return;
      }
      bildirGoster(O.oto ? kd('th.p_oto_aciliyor', '{ad} hatırlanan cihaz — Sınıf Ekranı açılıyor…', { ad: O.ad || kd('th.p_onay_biri', 'Bir cihaz') }) : kd('th.p_onay_aciliyor', 'Onaylandı — Sınıf Ekranı açılıyor…'));
      sureli(belgeYaz(o), 1500).then(function () { cihazYaz('tahta'); git('izle'); });
      return;
    }
    belgeYaz(o);
    bildirGoster(d === 'red' ? kd('th.p_onay_reddedildi', 'Bağlantı isteği reddedildi.') : kd('th.p_onay_sure', 'Bağlantı isteğinin süresi doldu.'));
  }
  document.addEventListener('kidef:dil', function () { if ($('thgOnay') && ONAY && !ONAY.bitti) onayGoster(); });

  /* ------------------------------------------ BİLDİRİMLE İSTEK (07.12.2026)
     Açıklama dosyanın başında. Bildirim izni varsa yalnız bildirim için servis çalışanı kaydedilir (sistem/tahtabildirim-sw.js;
     kapsamında sayfa yok). Bağlantı isteği geldiğinde site arka plandaysa ya da pencere odakta değilse kartla birlikte tarayıcı
     bildirimi gösterilir; ekrana dönülünce kalkar. Bildirimin düğmeleri BroadcastChannel('kidef-kumanda') ile gelir. */
  var BIL = { reg: null, kuruluyor: false, hata: false, kanal: null, acik: {}, sekme: jetonUret(), izinSon: '' };
  var BIL_SW = 'sistem/tahtabildirim-sw.js', BIL_KAPSAM = 'sistem/tahtabildirim/', BIL_KANAL = 'kidef-kumanda', BIL_SIMGE = 'sistem/tahta-ikon-192.png';
  function bildirimIzin() { try { return typeof window.Notification === 'function' ? String(Notification.permission) : 'yok'; } catch (e) { return 'yok'; } }
  function mobilMi() { var ua = navigator.userAgent || ''; return /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1); }
  function bildirimKur() {
    if (BIL.reg || BIL.kuruluyor || BIL.hata || bildirimIzin() !== 'granted') return;
    var sw = navigator.serviceWorker;
    if (!sw || !sw.register || window.isSecureContext === false) return;
    BIL.kuruluyor = true;
    try {
      sw.register(BIL_SW, { scope: BIL_KAPSAM }).then(function (r) {
        var bak = function () { if (!BIL.reg && r.active) { BIL.reg = r; BIL.kuruluyor = false; onayBildir(); } };
        bak();
        var w = r.installing || r.waiting;
        if (!BIL.reg && w) w.addEventListener('statechange', bak);
      }, function () { BIL.kuruluyor = false; BIL.hata = true; });
    } catch (e) { BIL.kuruluyor = false; BIL.hata = true; }
  }
  /* tarayıcı bildirimi gösterilebilir mi: izin var ve servis çalışanı hazır (masaüstünde bildirim yapıcısı da olur) */
  function bildirimHazir() {
    if (bildirimIzin() !== 'granted') return false;
    if (BIL.reg && BIL.reg.active) return true;
    return !mobilMi();
  }
  function onayBildir() {
    var O = ONAY;
    if (!O || O.bitti || O.bildirim || !bildirimHazir()) return;
    if (!arkada() && (!document.hasFocus || document.hasFocus())) return;          /* ekranda ve odakta: kart yeter */
    O.bildirim = true;
    var ad = O.ad || kd('th.p_onay_biri', 'Bir cihaz');
    var baslik = kd('th.p_onay_baslik', '{ad} bağlanmak istiyor', { ad: ad });
    var govde = O.rol === 'yansit' ? kd('th.p_onay_yazi_k', 'Onaylarsan bu cihaz kumanda olur, Sınıf Ekranı olarak {ad} bağlanır.', { ad: ad })
                                   : kd('th.p_onay_yazi', 'Onaylarsan bu cihaz Sınıf Ekranı olur, kumanda olarak {ad} bağlanır.', { ad: ad });
    var etiket = 'kidef-kumanda-' + O.n, n = O.n;
    var yapici = function () {
      if (mobilMi()) return;
      try {
        var b = new Notification(baslik, { body: govde, tag: etiket, requireInteraction: true, icon: BIL_SIMGE });
        b.onclick = function () { try { window.focus(); } catch (e) { } try { b.close(); } catch (e) { } };
        BIL.acik[n] = b;
      } catch (e) { }
    };
    if (BIL.reg && BIL.reg.active && BIL.reg.showNotification) {
      try {
        BIL.reg.showNotification(baslik, { body: govde, tag: etiket, renotify: true, requireInteraction: true, icon: BIL_SIMGE,
          data: { n: n, sekme: BIL.sekme, adres: location.href },
          actions: [{ action: 'red', title: kd('th.p_onay_btn_red', 'Reddet') }, { action: 'onay', title: kd('th.p_onay_btn_evet', 'Onayla') }] }).catch(yapici);
      } catch (e) { yapici(); }
    } else yapici();
  }
  function bildirimKapat(n) {
    if (!n) return;
    var b = BIL.acik[n]; delete BIL.acik[n];
    try { if (b) b.close(); } catch (e) { }
    try {
      if (BIL.reg && BIL.reg.getNotifications) BIL.reg.getNotifications({ tag: 'kidef-kumanda-' + n }).then(function (l) {
        l.forEach(function (x) { try { x.close(); } catch (e) { } });
      }, function () { });
    } catch (e) { }
  }
  /* ekrana dönüldü: kart ekranda, bildirim kalkar */
  function bildirimOdak() {
    var O = ONAY;
    if (O && !O.bitti && O.bildirim && !arkada()) { O.bildirim = false; bildirimKapat(O.n); }
  }
  /* bildirimin düğmesi (servis çalışanından): yalnız bildirimi gösteren sekme cevaplar */
  function bildirimCevap(m) {
    if (!m || typeof m !== 'object' || m.tur !== 'bildirim') return;
    if (m.sekme && m.sekme !== BIL.sekme) return;
    var O = ONAY;
    if (!O || O.bitti || String(m.n) !== O.n) return;
    if (m.d === 'onay' || m.d === 'red') onayBitir(m.d);
  }
  function bildirimDinle() {
    try { if (window.BroadcastChannel) { BIL.kanal = new BroadcastChannel(BIL_KANAL); BIL.kanal.onmessage = function (e) { bildirimCevap(e && e.data); }; } } catch (e) { }
    try {
      var sw = navigator.serviceWorker;
      if (sw && sw.addEventListener) { sw.addEventListener('message', function (e) { bildirimCevap(e && e.data); }); if (sw.startMessages) sw.startMessages(); }
    } catch (e) { }
  }
  /* izin: pencere ilk açıldığında bir kez kendiliğinden (bir dokunuşla açıldığı için tarayıcı sorabilir), sonra «İzin ver» */
  function bildirimIste(elle) {
    if (bildirimIzin() !== 'default') return;
    if (!elle) { var s = ''; try { s = localStorage.getItem('kidef_bildirim_soruldu') || ''; } catch (e) { } if (s) return; }
    try { localStorage.setItem('kidef_bildirim_soruldu', String(Date.now())); } catch (e) { }
    var bitti = function () { bildirimSatir(); if (bildirimIzin() === 'granted') bildirimKur(); };
    try {
      var p = Notification.requestPermission(bitti);                    /* eski Safari: geri çağırmayla */
      if (p && p.then) p.then(bitti, bitti);
    } catch (e) { bitti(); }
  }
  function bildirimSatir() {
    var el = $('thgBildirim');
    if (!el) return;
    var d = bildirimIzin();
    BIL.izinSon = d;
    if (d === 'yok') { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.className = 'thg-bildirim' + (d === 'granted' ? ' acik' : (d === 'denied' ? ' kapali' : ''));
    el.innerHTML = SIM.zil + '<span>' + kac(d === 'granted' ? kd('th.p_bil_acik', 'Bildirimler açık: site bu cihazda arka plandayken de bağlantı isteği gelir.')
      : d === 'denied' ? kd('th.p_bil_kapali', 'Bildirimler kapalı: site arka plandayken bağlantı isteği gelmez. Açmak için tarayıcının site ayarlarına bak.')
      : kd('th.p_bil_iste', 'Site bu cihazda arka plandayken de bağlantı isteği gelsin.')) + '</span>' +
      (d === 'default' ? '<button type="button" data-thg="bildirim-izin">' + kac(kd('th.p_bil_izin', 'İzin ver')) + '</button>' : '');
  }

  /* ------------------------------- tahta cihazı: yansıtma başlayınca geç
     Geri sayım ve soru YOK (18.10.2026): yansıtma başlar başlamaz tahta
     görünümü açılır. Tahta görünümünden "Çık" ile ayrılınmışsa
     (sistem/tahta.js → localStorage kidef_tahta_birakti) AYNI yansıtma
     sürdükçe geri dönülmez — yoksa ana sayfaya çıkan tahta hemen geri
     sürüklenirdi; bilgisayar yeni bir yansıtma başlatınca döner. */
  var soruZ = null, gidiyor = false;
  function birakildiMi() {
    var b = null;
    try { b = JSON.parse(localStorage.getItem('kidef_tahta_birakti') || 'null'); } catch (e) { }
    if (!b) return false;
    if (b.bas && yayin && yayin.bas) return b.bas === yayin.bas;      /* aynı yansıtma oturumu */
    return Date.now() - (b.t || 0) < 10 * 60000;                       /* eski bilgisayar sürümü: 10 dk */
  }
  var soruIlk = 0, soruBekleZ = null, soruIstek = false;
  /* LİSTEDEN SEÇMEDEN BAĞLANMA YOK (10.11.2026): işaretli Sınıf Ekranı, kumandadan yansıtma başlayınca eskiden kendiliğinden
     tahta görünümüne geçerdi; artık geçmez — bağlantı yalnız kumandada listeden seçilip bu cihazda «Onayla»ya basılınca
     kurulur (istekBaslat / onayCagri). Eski davranış için true yap. */
  var OTO_GECIS = false;
  function soruKontrol() {
    if (!OTO_GECIS || !tahtaCihazi() || gidiyor) return;
    var taze = yayinVar() && !yayin.durak;
    if (!taze || birakildiMi()) { soruIlk = 0; return; }
    /* TEK SINIF EKRANI (21.10.2026): hesabın Sınıf Ekranı başka bir cihazsa ve o açıksa bu
       tahta geçmez; birkaç saniyede açılmazsa bu tahta Sınıf Ekranı olur */
    if (!ekranOkundu || !izleOkundu) return;
    var e = ekran;
    if (e && e.kimlik && e.kimlik !== kimlik()) {
      if (ekranAcik(e)) { soruIlk = 0; return; }
      if (!soruIlk) soruIlk = Date.now();
      var kalan = 3500 - (Date.now() - soruIlk);
      if (kalan > 0) { clearTimeout(soruBekleZ); soruBekleZ = setTimeout(soruKontrol, kalan + 50); return; }
    }
    /* aynı cihazın başka sekmesi az önce geçtiyse bu sekme geçmez; aynı anda yalnız biri (01.11.2026) */
    if (gecisVar() || soruIstek) return;
    soruIstek = true;
    tekSekme(function () {
      soruIstek = false;
      if (gidiyor || gecisVar()) return false;
      gidiyor = true;
      gecisYaz();
      soruKapat();
      git('izle');
      return true;
    });
    setTimeout(function () { soruIstek = false; }, 3000);
  }
  function soruKapat() {
    clearInterval(soruZ); soruZ = null;
    var s = $('thgSoru');
    if (s) s.parentNode.removeChild(s);
  }

  /* --------------------------------------- KUMANDA DÖNÜŞÜ (18.10.2026)
     Öğretmen: "kumanda tekrar tarayıcıda site açılırsa otomatik bağlansın ...
     tekrar açtığında telefonda kaldığı yerden devam edebilmeli". Bu cihaz az
     önce bir dersin kumandasıydı (sistem/tahta.js → localStorage
     kidef_kumanda_son) ve o ders tahtada hâlâ sürüyorsa ana sayfa açılır
     açılmaz kumandaya dönülür: tahtadaki sayfa geçmişiyle açılır, tahta
     yenilenmez. Dönülmez: "Bitir" ile bitmişse, başka cihaz yansıtıyorsa,
     tahtada açık değilse, ana sayfaya tarayıcının Geri tuşuyla gelinmişse
     (öğretmen bilerek çıktı), karekod bağlantısıyla açılmışsa, kumanda
     100 dakikadır kullanılmıyorsa. */
  var donusBitti = false;
  function kumandaSon() { try { return JSON.parse(localStorage.getItem('kidef_kumanda_son') || 'null'); } catch (e) { return null; } }
  function yeniAcilis() {
    try {
      var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (n && n.type === 'back_forward') return false;
    } catch (e) { }
    return !/[?&]qr=/.test(location.search);
  }
  function donusKontrol() {
    if (donusBitti || gidiyor || tahtaCihazi()) return;
    var son = kumandaSon(), u = kullanici();
    if (!son || !son.bas) { donusBitti = true; return; }
    if (!u || !ogretmenMi()) return;                       /* giriş / rol henüz gelmedi */
    if (son.uid !== u.uid || Date.now() - (son.t || 0) > 100 * 60000 || !yeniAcilis()) { donusBitti = true; return; }
    if (!durumDinle) { canliDinle(); return; }
    if (!yayinOkundu || !izleOkundu) return;
    donusBitti = true;
    var y = yayin;
    if (!y || y.bas !== son.bas || y.bitir || !y.u) return;
    var tahta = false;
    if (izle) for (var k in izle) {
      if (!Object.prototype.hasOwnProperty.call(izle, k)) continue;
      var t = izle[k];
      if (t && t.cevrimici && t.cihaz !== 'bilgisayar' && t.d === y.d) tahta = true;
    }
    /* ders sürüyor: tahta tutuyor (vekil ya da tahtadan kullanılıyor) ya da kumanda
       koptu ama tahta o sayfada. Bir bilgisayar/telefon şu an yansıtıyorsa (başka
       cihaz ya da bu telefonun açık kumanda sekmesi) dönülmez. */
    var surer = y.cevrimici ? y.cihaz === 'tahta' : tahta;
    if (!surer) return;
    gidiyor = true;
    soruKapat(); panelKapat();
    location.replace('tahta.html?rol=yansit');
  }

  /* ------------------------------------------------- başlıktaki düğme */
  function noktaYaz() {
    var n = $('tab-tahta-nokta');
    if (n) n.style.display = (yayinVar() || tahtaSayisi()) ? 'block' : 'none';
  }
  function dugmeGuncelle() {
    var d = $('tab-tahta');
    var gor = ogretmenMi();
    if (d) d.style.display = gor ? 'inline-flex' : 'none';
    if (gor && tahtaCihazi()) canliDinle();
    if (gor) donusKontrol();
    if (!kullanici()) { canliBirak(); soruKapat(); }
    hazirYaz();                                        /* işaretli cihaz: «site açık» kaydı (24.10.2026) */
    belgeDinleKur();                                   /* açık cihazdan seç: yoklama / çağrı (01.11.2026) */
    if (gor) bildirimKur();                            /* bildirim izni varsa: bildirim servis çalışanı (07.12.2026) */
    if ($('thgBildirim') && bildirimIzin() !== BIL.izinSon) bildirimSatir();
  }
  /* kumanda / Sınıf Ekranı başka cihaza geçti (sistem/tahta.js → sessionStorage) */
  function bildirGoster(m) {
    stilKur();
    var b = $('thgBildir');
    if (!b) { b = document.createElement('div'); b.id = 'thgBildir'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.textContent = m; b.hidden = false;
    clearTimeout(bildirGoster.z);
    bildirGoster.z = setTimeout(function () { b.hidden = true; }, 7000);
  }
  function devirBildir() {
    var oku = function (k) {
      var v = null;
      try { v = JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.removeItem(k); } catch (e) { }
      return (v && Date.now() - (v.t || 0) < 60000) ? v : null;
    };
    var k = oku('kidef_kumanda_devir'), e = oku('kidef_ekran_devir');
    if (k) bildirGoster(k.bitti ? kd('th.g_devir_bitti', 'Yansıtma başka bir kumandadan bitirildi.')
      : (k.ad ? kd('th.g_devir', 'Kumanda artık {ad} cihazında. Bu cihazı yeniden kumanda yapmak için başlıktaki kumanda simgesine dokun.', { ad: k.ad })
              : kd('th.g_devir_yok', 'Kumanda başka bir sekmeye geçti.')));
    else if (e) bildirGoster(e.ad ? kd('th.g_ekran_devir', 'Sınıf Ekranı artık {ad}. Bu cihazı yeniden Sınıf Ekranı yapmak için başlıktaki kumanda simgesine dokun.', { ad: e.ad })
                                 : kd('th.g_ekran_devir_yok', 'Başka bir cihaz Sınıf Ekranı oldu.'));
  }
  function basla() {
    devirBildir();
    dugmeGuncelle();
    setInterval(dugmeGuncelle, 1500);
    try { firebase.auth().onAuthStateChanged(function () { setTimeout(dugmeGuncelle, 300); }); } catch (e) { }
    document.addEventListener('kidef:dil', function () { if ($('thgPerde')) panelAc(true); });
    /* ad başka sayfada değişti (kumanda / Sınıf Ekranı paneli, Çıkış yap penceresi) — 07.12.2026 */
    window.addEventListener('storage', function (e) { if (e && /^kidef_(cihaz_ad|tahta_ad)$/.test(e.key || '') && !AD.duzen) adSatirCiz(); });
    bildirimDinle();                                   /* bildirimin düğmeleri (07.12.2026) */
    window.addEventListener('focus', bildirimOdak);
    window.addEventListener('blur', function () { setTimeout(onayBildir, 300); });
  }
  window.KidefTahtaGir = { ac: panelAc, kapat: function () { panelKapat(); }, yokla: yokla, acikCihazlar: acikCihazlar, _fb: FB, _yk: YK,
                           _istek: function () { return ISTEK; }, _onay: function () { return ONAY; }, _kapanan: function () { return KAPANAN; },
                           _gorunum: function () { return GORUNUM; }, _bil: BIL };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
