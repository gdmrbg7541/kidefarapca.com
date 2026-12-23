/* =====================================================================
   KİDEF · SAYFA KAPISI                                 (sistem/kapi.js)
   ---------------------------------------------------------------------
   26.10.2026 — Yönetici «Sadece Girişliler» ya da «Sadece Yönetici»
   kilidini açtığında yalnız ana sayfa kapanıyordu; kitaplar, oyunlar,
   araçlar, defter… bağlantıyla doğrudan açılabiliyordu. Bu dosya ana
   sayfa DIŞINDAKİ her sayfanın <head>'inde ilk iş olarak çalışır.

   KARAR
     · Kilit «Açık»  → hiçbir şey yapmaz (sayfa her zamanki gibi).
     · Kilit «Sadece Girişliler» → içeri giren: bu tarayıcıda oturumu
       açık VE ana sayfanın verdiği «giriş bileti» geçerli olan hesap
       (öğrenci, onaylı öğretmen, yönetici). Giriş yapmamış, onay
       bekleyen ya da reddedilen öğretmen ve site kaydı olmayan hesap
       ana sayfaya gider: index.html?donus=<bu sayfa>. Ana sayfa giriş
       ekranını açar; izin çıkınca ziyaretçiyi kendiliğinden geri getirir.
     · Kilit «Sadece Yönetici» → yalnız yönetici bileti geçer.

   BİLET (localStorage kidefKapiBilet = {uid, rol, izin, t})
     sistem/kilit.js ana sayfada hesabın kendi kaydını okuyunca yazar,
     çıkışta siler. 24 saatten eskiyse ziyaretçi bir kez ana sayfaya
     uğrayıp tazelenir. Oturumun kime ait olduğu Firebase'in tarayıcıdaki
     kaydından (firebase:authUser) okunur — Firebase yüklenmeden.

   KİLİT DURUMU
     localStorage siteKilitSon (+ siteKilitZaman; 23.11.2026: + siteMateryalAcik). 60 sn'den eskiyse
     ayarlar/site belgesi Firestore REST ile okunur (kurallar herkese
     okuma izni veriyor). Kilitli bilinen ya da hiç bilinmeyen sayfa
     karar verilene kadar görünmez; en çok 4 sn.

   MUAF
     · Aynı sitenin çerçevesindeki sayfa (kitap içi etkinlik, sözlük
       penceresi, tahta kabuğu…): kararı üstteki sayfa verir.
     · Yarışmaya karekodla katılım (?oda=…): öğrencinin hesabı olmayabilir.
     · Bilgisayardaki deneme (file://, localhost).

   ÖĞRENCİ KİTABI (30.11.2026)
     Yönetici: "öğrencilerde kitabı indirme özelliği olmasın, diğer kitaplar arasında
     gezinemesinler flipbookta, sadece öğretmenlerinin kullandığı kitabı kullanabilirler,
     kidefarapça kitabı için de aynı şekilde". Seçim: öğrenci kendi sınıfının ders kitabını
     (bütün baskılarıyla), Kidef Arapça'yı ve Metinlerle Arapça'yı açar; üçünde de indirme ve
     kitap değiştirme yoktur; öbür sınıfların ders kitabı açılırsa kendi kitabına döner.
     · Kim öğrenci: ana sayfada yazılan localStorage kidefDestekDurum.rol === 'student'
       (hesap/destek.js). Sınıfı ve kitapları: kidefOgrKitap = {uid, n, kaynak, k: [klasör…], t}
       (sistem/sinifim.js — öğretmeninin sınıfı ya da kendi seçtiği sınıf). Bu tarayıcıdaki
       oturum o hesabın değilse hiçbir şey yapılmaz.
     · Kitap sayfasında (kitap/<klasör>/…) <html class="kp-ogr"> + küçük bir biçim: İndir
       düğmesi ve paneli, tek tek «İndir» bağlantıları ve kitap değiştirme («değiştir ▾»,
       Kitaplar paneli; marka düğme olmaktan çıkar, kitabın adı kalır) görünmez; Metinlerle
       Arapça'da başka sınıfın «Ders kitabında» düğmesi görünmez. Sayfa çizilmeden konur (yanıp sönme yok); oturum başka
       hesabınsa geri alınır. Çerçevede de (tahta kabuğu, canlı ders) konur.
     · Başka sınıfın ders kitabı (<n>-sinif-… klasörü, n ≠ öğrencinin sınıfı): kendi ders
       kitabına gider (yoksa ana sayfadaki Sınıfım'a) ve orada kısa bir bildirim çıkar.
       Sınıfı henüz bilinmeyen öğrenciye yönlendirme yok. Flipbook motoruna dokunulmadı.

   ÖĞRENCİ SUNUMU (30.11.2026)
     Yönetici: "öğrenciler sunumları göremesin". Kim öğrenci: ÖĞRENCİ KİTABI'ndaki gibi (ogrOku) ve
     bu tarayıcıdaki oturum o hesabın olmalı; değilse hiçbir şey yapılmaz. Öğrencinin tarayıcısında:
     · SUNU SAYFASI — Ders Sunumları (sunum html/…), sunum.html, Kidef Arapça kitabının sunum.html
       ve sunu-pdf.html'i — görünmeden durur ve sistem/sunukapali.html'e gider («Sunular öğretmenler
       içindir»). Çerçevede de (kitabın içinde açılan sunu penceresi) aynı yazı.
     · Öbür sayfalarda <html class="kp-sunu">: sunu sayfalarına giden bağlantılar (katalog…); Kidef
       Arapça kitabında «Sunular» düğmesi, sunu kütüphanesi sekmesi ve satırları, sayfalardaki sunu
       çerçeveleri, ders panelindeki sunu kartları ve «u» kısayolu; kaynak listesinde sunusu olan
       kitapta (Mektep 7, 2024-2025: «Ünite Sunusu») o satırlar görünmez, basılınca açılmaz.
     · CANLI DERS: tahta.html?…canli=… içindeki sayfalarda hiçbir şey yapılmaz — dersi öğretmen
       yönetir, gösterdiği sunu öğrencinin ekranında da görünür.
     Ana sayfadaki «Ders Sunumları» şeridi ve Sınıfım'daki sunu kartları index.html'de gizlenir
     (html.kd-ogrenci). Flipbook motoruna dokunulmadı.

   OTURUM GÜVENLİĞİ HER SAYFADA (03.12.2026)
     Öğretmen: "bilgisayar veya akıllı tahtalardan öğretmen girişi yapılmışsa ... başka bi gün o
     cihaza giriş yapıldığında tekrar şifre istemeli, ... çıkış yapılmadan da kapatılsa tarayıcı yine
     de giriş istemeli". (1) Açılıştaki son hareket (localStorage kg_son_hareket) sayfadaki hiçbir
     betik yazmadan önce alınır: window.__kgIlk — açılışta yapılan dokunuş eski oturumu tazelemesin.
     (2) hesap/oturumguvenlik.js kendi etiketiyle yüklenmeyen her sayfaya HAFİF olarak eklenir
     (kitaplar, defter, oyunlar, tahta kabuğu…; data-kg-hafif): 40 dk ve gün kuralı orada da işler,
     çerçevedeki sayfada yalnız hareketi yazar. Karekodla yarışmaya katılımda (?oda=) ve canlı derste
     eklenmez. Damgayı surumle.py tazeler.

   ÖĞRETMEN BÖLÜMLERİ VE ÖĞRENCİ KİLİDİ (03.12.2026)
     Yönetici: "hala öğrenci giriş yaptığında sınıfiçi materyaller kısmını görüyorlar bu kategori sadece öğretmenlere
     ve yöneticiye açık olacak, etkileşimli kitaplar kategorisi de aynı şekilde, öğrencide öğretmenin defterine ulaşmak,
     öğretmenin oluşturduğu kitapçığa ulaşmak, defter kullanmak gibi şeylerde kilit olsun, bunları kullanmak isterse
     destek versin, dönemlik öğretmenle aynı ücret". Kim öğrenci: ÖĞRENCİ KİTABI'ndaki gibi (ogrOku) ve bu tarayıcıdaki
     oturum o hesabın olmalı. Çerçevedeki sayfada (gömülü Arapça klavye, canlı ders) bir şey yapılmaz.
     · ÖĞRETMEN BÖLÜMÜ SAYFASI — Etkileşimli Kitaplar (Pratik Sayfalar, YDT Arapça) ve Sınıfiçi Materyaller (Kelime
       Serüveni, Soru Hazırla, Arapça Klavye, Pano): görünmeden sistem/ogretmenozel.html'e gider («Bu bölüm öğretmenler
       içindir»). Kidef Arapça kitabı açık (öğrencinin Sınıfım'ında da var); YDT oyunları kitap etkinliklerinde de
       kullanıldığı için açık.
     · KİLİTLİ ÖZELLİK — Defterim (defter.html?ogrenci=1), Öğretmen Defteri (defter.html?izle=1&o=…), kitapçık
       (kitapcik.html?izle=…): bu dönemin desteği yoksa (kidefDestekDurum.ogr.acik değil; hesap/destek.js yazar) ana
       sayfaya gider: index.html?ogrkilit=<özellik>&geri=<bu sayfa>. Ana sayfa durumu buluttan tazeler; açıksa geri
       getirir, değilse «destekle açılır» penceresi (sistem/hak.js). Öğretmenin öğrenci görünümü (defter.html?izle=1&l=…)
       ve Yazı Çalışması (defter.html?yazi=N) etkilenmez. Veri silinmez.

   HESAP ENGELİ (04.12.2026)
     Yönetici: "istediğim bi öğrenci veya öğretmene mesajlı şartlı engel atabilir miyim, mesela öğretmen olduğunuz
     tespit edildi gibi, bunu çeşitlendir, ücreti ödedikten sonra tekrar kullanabilirler vs". Yöneticinin engellediği
     hesabın (hesap/koruma.js ana sayfada yazar: localStorage kidefEngelDurum = {uid, e}) bu tarayıcıdaki oturumu her
     sayfadan ana sayfaya gider; perdeyi (mesaj, şart, «Ödeme yap») ana sayfa gösterir. Süreli engelin süresi geçtiyse
     dokunulmaz. Çerçevede, karekodla yarışmaya katılımda ve canlı dersin öğrenci sayfasında bir şey yapılmaz.

   DÜRÜSTLÜK NOTU: site statik barındırıldığı için bu da bir kapı
   perdesidir; normal ziyaretçiyi durdurur, tarayıcı ayarıyla aşılabilir.
   Asıl veri koruması Firestore kurallarındadır.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefKapi) return;
    var Z = window.KidefKapi = { surum: '2026-10-26' };

    /* OTURUM GÜVENLİĞİ HER SAYFADA (03.12.2026) — bkz. baştaki not. Aşağıdaki erken çıkışlardan ÖNCE. */
    try { if (!window.__kgIlk) window.__kgIlk = { h: localStorage.getItem('kg_son_hareket') }; } catch (e) { }
    try {
        var _gs = document.currentScript && document.currentScript.src;
        var _gCanli = false;
        try {
            var _gt = window.top.location;
            _gCanli = /(^|\/)tahta\.html$/i.test(_gt.pathname) && /[?&]canli=/.test(_gt.search);
        } catch (e) { }
        if (_gs && /sistem\/kapi\.js/.test(_gs) && !_gCanli && !/[?&]oda=/.test(location.search)) {
            var _gYukle = function () {
                if (window.KidefGuvenlik || document.getElementById('kidefGuvenlikJs')) return;
                var _ge = document.createElement('script');
                _ge.id = 'kidefGuvenlikJs';
                _ge.setAttribute('data-kg-hafif', '1');
                _ge.src = _gs.replace(/sistem\/kapi\.js[\s\S]*$/, 'hesap/oturumguvenlik.js?v=e6947ab3');
                (document.head || document.documentElement).appendChild(_ge);
            };
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _gYukle); else _gYukle();
        }
    } catch (e) { }

    /* SİTEDE GEÇİRİLEN SÜRE HER SAYFADA (02.11.2026) — yönetici: "öğretmenlerin sitede geçirdiği
       tüm zamandan sızan gözümüzden kaçan bi şey varsa ara bul". Süre yalnız ana sayfada ve
       sarf'ta sayılıyordu; kitaplar, defter, tahta, alfabe, etkinlikler sayılmıyordu. Bu kapı her
       sayfanın başında çalıştığı için sayaç buradan yüklenir (çerçevede değil: orada süreyi
       üstteki sayfa sayar). Damgayı surumle.py tazeler. */
    /* SİTE İÇİ SEKME (23.12.2026, sistem/sekme.js): sayfa ana sayfanın üstündeki bir sekmedeyse kendini ona tanıtır.
       Sekme «çerçeve» sayılmaz: aşağıdaki kapılar (site kilidi, dönem kilidi, öğrenci kilidi) tarayıcı sekmesindeki gibi çalışır. */
    var SEKMEDE = false;
    try { SEKMEDE = window.parent !== window && !!(window.parent.KidefSekme && window.parent.KidefSekme.baglan(window)); } catch (e) { SEKMEDE = false; }
    try {
        var _ks = document.currentScript && document.currentScript.src;
        if (_ks && /sistem\/kapi\.js/.test(_ks) && (window.top === window.self || window.__kidefUst) &&
            !window.KidefKullanim && !document.getElementById('kidefKullanimJs')) {
            var _ke = document.createElement('script');
            _ke.id = 'kidefKullanimJs';
            _ke.async = true;
            _ke.src = _ks.replace(/sistem\/kapi\.js[\s\S]*$/, 'sistem/kullanimsure.js?v=71c1c510');
            (document.head || document.documentElement).appendChild(_ke);
        }
    } catch (e) { }

    /* MİSAFİR KALKANI (23.11.2026) — yönetici: "sınıf materyallerinin herkese açık olduğu bi switch ekleyelim ... ama giriş yapmadan
       kullanılırsa bulut hizmetlerine kaydedilmeyecek şekilde olsun". «Sınıf materyalleri herkese açık» anahtarı AÇIKKEN (yerel
       önbellek siteMateryalAcik = '1', ya da aşağıdaki REST okuması öyle derse) sistem/misafirkalkan.js yüklenir: giriş yapmamış
       ziyaretçinin Firebase'e yazması (Firestore, gerçek zamanlı veri, depolama, misafir kimlik) çağrı anında kapatılır. Anahtar
       kapalıyken HİÇBİR dosya yüklenmez, hiçbir şey değişmez. Kapı her sayfanın ve çerçevenin başında çalıştığı için yükleme buradan;
       aşağıdaki erken çıkışlardan ÖNCE (yerel denemede de yüklensin; ?oda= katılımını kalkanın kendisi dışarıda bırakır).
       Damgayı surumle.py tazeler. */
    var _ms = null;
    try { _ms = document.currentScript && document.currentScript.src; } catch (e) { }
    function kalkanYukle() {
        try {
            if (!_ms || !/sistem\/kapi\.js/.test(_ms) || window.KidefMisafirKalkan || document.getElementById('kidefKalkanJs')) return;
            var _me = document.createElement('script');
            _me.id = 'kidefKalkanJs';
            _me.async = true;
            _me.src = _ms.replace(/sistem\/kapi\.js[\s\S]*$/, 'sistem/misafirkalkan.js?v=99b43ac1');
            (document.head || document.documentElement).appendChild(_me);
        } catch (e) { }
    }
    try { if (localStorage.getItem('siteMateryalAcik') === '1') kalkanYukle(); } catch (e) { }

    var API = 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w';
    var KILIT = 'siteKilitSon', KILIT_ZAMAN = 'siteKilitZaman';
    var BILET = 'kidefKapiBilet', SAYAC = 'kidefKapiSayac';
    var TAZE_MS = 60000;                     /* kilit bilgisi bu kadar taze sayılır */
    var BILET_OMUR = 24 * 3600000;           /* bilet ömrü */
    var GIZLE_EN_COK = 4000;                 /* sayfa en çok bu kadar gizli kalır */

    function yerelAl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function yerelYaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function kilitliMi(k) { return k === 'girisli' || k === 'yonetici'; }

    /* ---------------------------------------------------------- muafiyet */
    var h = location.hostname;
    var deneme = !!window.__kapiDeneme;
    if (!deneme && (location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '')) return;
    if (/[?&]oda=/.test(location.search)) return;                 /* karekodla yarışmaya katılım */
    /* CANLI DERS (06.11.2026) — yönetici: "canlı ders için link kopyalayıp başka cihazdan giriş yapmak
       isteyince siteye giriş istiyor, giriş yapıyorum ama tekrar giriş sayfasına yönlendiriyor".
       Öğrencinin ders sayfası (tahta.html?rol=izle&canli=ders_…) site kilidine bağlı değil: derse kim
       girer, kabuk ve veritabanı kuralı (çağrılan öğrenci) karar verir. Girişsiz açılırsa kabuk girişe
       gönderir, giriş yapınca ders kendiliğinden açılır (hesap/canliders.js, ?canlidonus=). */
    if (/\/tahta\.html$/i.test(location.pathname) && /[?&]rol=izle\b/.test(location.search) &&
        /[?&]canli=ders_[A-Za-z0-9]{1,64}(?:&|$)/.test(location.search)) return;

    /* ------------------------------------------------- ÖĞRENCİ KİTABI (30.11.2026)
       Bkz. baştaki not. Öğrencinin tarayıcısında kitap sayfası: indirme ve kitap değiştirme görünmez.
       Aşağıdaki çerçeve denetiminden ÖNCE: çerçevedeki kitapta da (tahta kabuğu, canlı ders) konur. */
    var OGR_YOL = /(^|\/)kitap\/([^\/]+)\//;
    var _ou = { v: undefined, L: null };
    function oturumUidTek(cb) {                                  /* oturum bir kez okunur, bekleyenlerin hepsine söylenir */
        if (_ou.v !== undefined) return cb(_ou.v);
        if (_ou.L) { _ou.L.push(cb); return; }
        _ou.L = [cb];
        oturumUid(function (u) {
            _ou.v = u || null;
            var L = _ou.L; _ou.L = null;
            for (var i = 0; i < L.length; i++) { try { L[i](_ou.v); } catch (e) { } }
        });
    }
    function ogrOku() {
        var d = null, o = null;
        try { d = JSON.parse(yerelAl('kidefDestekDurum') || 'null'); } catch (e) { d = null; }
        try { o = JSON.parse(yerelAl('kidefOgrKitap') || 'null'); } catch (e) { o = null; }
        if (d && d.uid && d.rol && d.rol !== 'student') return null;      /* bu tarayıcıda son giren hesap öğrenci değil */
        var uid = (d && d.uid && d.rol === 'student') ? String(d.uid) : ((o && o.uid) ? String(o.uid) : '');
        if (!uid) return null;
        if (!o || String(o.uid) !== uid) o = null;
        var n = o ? (parseInt(o.n, 10) || 0) : 0, k = (o && o.k && o.k.join) ? o.k : [], kendi = '';
        for (var i = 0; i < k.length; i++) if (/^\d+-sinif-[\w-]*$/.test(k[i])) { kendi = k[i]; break; }
        return { uid: uid, n: n, k: k, kendi: kendi };
    }
    var _ogr = null;
    try { _ogr = OGR_YOL.test(location.pathname) ? ogrOku() : null; } catch (e) { _ogr = null; }
    Z.ogrenci = function () { return _ogr; };
    function ogrIsaret(ac) {
        var kok = document.documentElement, st = document.getElementById('kidefKapiOgr');
        if (!ac) { kok.classList.remove('kp-ogr'); if (st && st.parentNode) st.parentNode.removeChild(st); return; }
        kok.classList.add('kp-ogr');
        if (st) return;
        st = document.createElement('style');
        st.id = 'kidefKapiOgr';
        st.textContent =
            'html.kp-ogr #tIndir,html.kp-ogr #pIndir,html.kp-ogr #tKitaplar,html.kp-ogr .ks-panel,html.kp-ogr .ks-perde,' +
            'html.kp-ogr .ust .marka.ks-marka .ks-sag,' +
            'html.kp-ogr a[download]:not([href^="blob:"]):not([href^="data:"]){display:none!important}' +
            'html.kp-ogr .ust .marka.ks-marka{pointer-events:none!important;cursor:default!important}' +
            (_ogr && _ogr.n ? 'html.kp-ogr .kd-tus.kd-ters:not([href*="/' + _ogr.n + '-sinif-"]){display:none!important}' : '');
        (document.head || kok).appendChild(st);
    }
    /* biçim bir yoldan aşılırsa da: kitap değiştirme ve indirme düğmeleri iş yapmaz */
    function ogrEngel(e) {
        if (!_ogr || !e.target || !e.target.closest) return;
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target.closest('.ust .marka.ks-marka, #tKitaplar, #tIndir, #pIndir [data-p]')) {
            e.preventDefault(); e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        }
    }
    /* öbür sınıfın kitabından buraya gönderildiyse kısa bildirim (aşağıda ogrYonlendir yazar) */
    function ogrNot() {
        var v = null;
        try { v = JSON.parse(sessionStorage.getItem('kidefOgrKitapNot') || 'null'); sessionStorage.removeItem('kidefOgrKitapNot'); } catch (e) { v = null; }
        if (!v || !v.t || Date.now() - v.t > 20000) return;
        var yaz = function () {
            try {
                if (document.getElementById('kidefKapiOgrNot')) return;
                var b = document.createElement('div');
                b.id = 'kidefKapiOgrNot';
                b.setAttribute('role', 'status');
                b.style.cssText = 'position:fixed;left:50%;top:88px;transform:translateX(-50%);z-index:2147483000;' +
                    'max-width:min(92vw,560px);padding:12px 18px;border-radius:14px;background:#1F2A37;color:#fff;' +
                    'font:inherit;font-size:15px;font-weight:400;line-height:1.45;text-align:center;' +
                    'box-shadow:0 10px 30px rgba(0,0,0,.28)';
                b.textContent = 'Öbür sınıfların kitapları öğrenci hesabına kapalı. Kendi sınıfının kitabı açıldı.';
                document.body.appendChild(b);
                setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 7000);
            } catch (e) { }
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', yaz); else yaz();
    }
    if (_ogr) {
        ogrIsaret(true);
        document.addEventListener('click', ogrEngel, true);
        document.addEventListener('keydown', ogrEngel, true);
        oturumUidTek(function (uid) {
            if (!_ogr) return;
            if (uid !== _ogr.uid) { ogrIsaret(false); _ogr = null; return; }      /* oturum yok ya da başka hesabın */
            ogrNot();
        });
    }

    /* ------------------------------------------------- ÖĞRENCİ SUNUMU (30.11.2026)
       Bkz. baştaki not. Aşağıdaki çerçeve denetiminden ÖNCE: kitabın içinde çerçevede açılan sunuda da işler;
       canlı dersin tahtasında (öğretmenin gösterdiği sayfa) işlemez. */
    var SUNU_SAYFA = /(^|\/)(sunum html\/[^\/]+|sunum\.html|sunu-pdf\.html)$/i;
    var SUNU_BAG = /sunum( |%20)html\/|sunum\.html|sunu-pdf\.html/i;
    var SUNU_KIDEF = /(^|\/)kitap\/kidef-arapca-2-baski\//;
    var SUNU_KIDEF_S = '#tSunular,#ktpSekmeSunu,.ktp-sat.sunu,.nokta[data-tur="sunum"],#kaynakListe .kaynak-pdf';
    var _syol = location.pathname;
    try { _syol = decodeURIComponent(location.pathname); } catch (e) { }
    var _skidef = SUNU_KIDEF.test(_syol);
    function canliDers() {                                       /* öğretmenin canlı dersindeki tahta çerçevesi */
        try {
            if (window.top === window.self) return false;
            var t = window.top.location;
            return /(^|\/)tahta\.html$/i.test(t.pathname) && /[?&]canli=/.test(t.search);
        } catch (e) { return false; }
    }
    var _su = null;                                              /* öğrencinin uid'i; oturum başkasınınsa null olur */
    try { if (!canliDers()) { var _so = ogrOku(); _su = _so ? _so.uid : null; } } catch (e) { _su = null; }
    Z.sunuKapali = function () { return !!_su; };
    function sunuIsaret(ac) {
        var kok = document.documentElement, st = document.getElementById('kidefKapiSunu');
        if (!ac) { kok.classList.remove('kp-sunu'); if (st && st.parentNode) st.parentNode.removeChild(st); return; }
        kok.classList.add('kp-sunu');
        if (st) return;
        st = document.createElement('style');
        st.id = 'kidefKapiSunu';
        st.textContent =
            'html.kp-sunu a[href*="sunum html/"],html.kp-sunu a[href*="sunum%20html/"],html.kp-sunu a[href*="sunum.html"],' +
            'html.kp-sunu a[href*="sunu-pdf.html"]{display:none!important}' +
            (_skidef ? SUNU_KIDEF_S.split(',').map(function (s) { return 'html.kp-sunu ' + s; }).join(',') + '{display:none!important}' +
                       'html.kp-sunu #kaynakListe .kaynak:has(.ik.i-teal){display:none!important}' : '');
        (document.head || kok).appendChild(st);
    }
    /* kitabın kaynak listesinde sunu olanlar (window.KITAP_VERI.kaynak: «Ünite Sunusu», …/sunu/… adresi) — sıra no */
    var SUNU_K = null;
    function sunuKaynaklari() {
        if (SUNU_K) return SUNU_K;
        var K = window.KITAP_VERI, L = (K && K.kaynak && K.kaynak.forEach) ? K.kaynak : null;
        if (!L) return {};
        SUNU_K = {};
        L.forEach(function (k, i) {
            if (k && (/\/sunu\//i.test(String(k.yol || '')) || /\bsunusu\b/i.test(String(k.ad || '')))) SUNU_K[i] = 1;
        });
        return SUNU_K;
    }
    function sunuKaynakStil() {
        if (!_su || document.getElementById('kidefKapiSunuK')) return;
        var S = sunuKaynaklari(), c = '';
        for (var i in S) c += 'html.kp-sunu .nokta[data-k="' + i + '"]{display:none!important}' +
                              'html.kp-sunu .ksatir:has(button[data-ac="' + i + '"]){display:none!important}';
        if (!c) return;
        var st = document.createElement('style');
        st.id = 'kidefKapiSunuK';
        st.textContent = c;
        (document.head || document.documentElement).appendChild(st);
    }
    function sunuHedef(t) {
        if (!t || !t.closest) return null;
        var b;
        if (_skidef) {
            b = t.closest(SUNU_KIDEF_S);
            if (b) return b;
            b = t.closest('#kaynakListe .kaynak');
            if (b && b.querySelector('.ik.i-teal')) return b;
        }
        b = t.closest('a[href]');
        if (b && SUNU_BAG.test(b.getAttribute('href') || '')) return b;
        b = t.closest('#kaynakListe [data-ac], .nokta[data-k]');
        if (b) {
            var i = b.getAttribute('data-ac');
            if (i == null) i = b.getAttribute('data-k');
            if (sunuKaynaklari()[i]) return b;
        }
        return null;
    }
    function sunuNot() {
        try {
            var b = document.getElementById('kidefKapiSunuNot');
            if (!b) {
                b = document.createElement('div');
                b.id = 'kidefKapiSunuNot';
                b.setAttribute('role', 'status');
                b.style.cssText = 'position:fixed;left:50%;top:88px;transform:translateX(-50%);z-index:2147483000;' +
                    'max-width:min(92vw,560px);padding:12px 18px;border-radius:14px;background:#1F2A37;color:#fff;' +
                    'font:inherit;font-size:15px;font-weight:400;line-height:1.45;text-align:center;' +
                    'box-shadow:0 10px 30px rgba(0,0,0,.28);pointer-events:none';
                b.textContent = 'Sunular öğretmenler içindir; öğrenci hesabıyla açılmaz.';
                (document.body || document.documentElement).appendChild(b);
            }
            clearTimeout(b._t);
            b._t = setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 3500);
        } catch (e) { }
    }
    function sunuEngel(e) {
        if (!_su) return;
        if (e.type === 'keydown') {                              /* Kidef Arapça: «u» sunu kütüphanesini açar */
            if (!_skidef || (e.key !== 'u' && e.key !== 'U') || e.ctrlKey || e.metaKey || e.altKey) return;
            var t = e.target, ad = t && t.tagName ? String(t.tagName).toLowerCase() : '';
            if (ad === 'input' || ad === 'textarea' || ad === 'select' || (t && t.isContentEditable)) return;
        } else if (!sunuHedef(e.target)) return;
        e.preventDefault(); e.stopPropagation();
        if (e.stopImmediatePropagation) e.stopImmediatePropagation();
        sunuNot();
    }
    function sunuSayfaKapat() {
        var k = (_ms && /sistem\/kapi\.js/.test(_ms)) ? _ms.replace(/sistem\/kapi\.js[\s\S]*$/, '') : '/';
        try { location.replace(k + 'sistem/sunukapali.html'); }
        catch (e) { try { document.documentElement.innerHTML = '<body>Sunular öğretmenler içindir.</body>'; } catch (x) { } }
    }
    if (_su) {
        var _sunuSayfa = SUNU_SAYFA.test(_syol);
        sunuIsaret(true);
        if (_sunuSayfa) {                                        /* karar verilene dek sunu görünmez */
            var _sg = document.createElement('style');
            _sg.id = 'kidefKapiSunuGizle';
            _sg.textContent = 'html{visibility:hidden!important}';
            (document.head || document.documentElement).appendChild(_sg);
        }
        document.addEventListener('click', sunuEngel, true);
        document.addEventListener('keydown', sunuEngel, true);
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sunuKaynakStil); else sunuKaynakStil();
        oturumUidTek(function (uid) {
            if (!_su) return;
            if (uid !== _su) {                                   /* oturum yok ya da başka hesabın: geri alınır */
                _su = null; sunuIsaret(false);
                var g = document.getElementById('kidefKapiSunuGizle'), k = document.getElementById('kidefKapiSunuK');
                if (g && g.parentNode) g.parentNode.removeChild(g);
                if (k && k.parentNode) k.parentNode.removeChild(k);
                return;
            }
            if (_sunuSayfa) sunuSayfaKapat();
        });
    }

    var yabanciCerceve = false;
    try {
        if (window.top !== window.self) {
            var ayni = false;
            try { ayni = !!window.top.location.href; } catch (e) { ayni = false; }
            if (ayni && !SEKMEDE) return;                                       /* kararı üstteki sayfa verir */
            yabanciCerceve = !ayni;
        }
    } catch (e) { }

    /* ------------------------------------------------------ gizle/göster */
    var stil = null;
    function gizle() {
        if (stil) return;
        stil = document.createElement('style');
        stil.id = 'kidefKapiGizle';
        stil.textContent = 'html{visibility:hidden!important}';
        (document.head || document.documentElement).appendChild(stil);
        setTimeout(goster, GIZLE_EN_COK);
    }
    function goster() {
        if (stil && stil.parentNode) stil.parentNode.removeChild(stil);
        stil = null;
    }

    /* --------------------------------------------- tarayıcıdaki oturum uid'i
       Firebase'in kendi kaydı: localStorage / sessionStorage ya da IndexedDB
       firebaseLocalStorageDb › firebaseLocalStorage. Anonim kimlik sayılmaz. */
    function oturumUid(cb) {
        var bitti = false;
        function son(v) { if (!bitti) { bitti = true; cb(v || null); } }
        function depoda(d) {
            try {
                for (var i = 0; i < d.length; i++) {
                    var k = d.key(i);
                    if (k && k.indexOf('firebase:authUser:' + API) === 0) {
                        var v = JSON.parse(d.getItem(k) || 'null');
                        if (v && v.uid && !v.isAnonymous) return v.uid;
                    }
                }
            } catch (e) { }
            return null;
        }
        var u = null;
        try { u = depoda(window.localStorage) || depoda(window.sessionStorage); } catch (e) { }
        if (u) return son(u);
        if (!window.indexedDB) return son(null);
        setTimeout(function () { son(null); }, 1500);
        var r;
        try { r = indexedDB.open('firebaseLocalStorageDb'); } catch (e) { return son(null); }
        r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) { } };
        r.onerror = function (e) { try { e.preventDefault(); } catch (x) { } son(null); };
        r.onblocked = function () { son(null); };
        r.onsuccess = function () {
            var db = r.result;
            try {
                if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return son(null); }
                var c = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').openCursor();
                c.onsuccess = function () {
                    var k = c.result;
                    if (!k) { db.close(); return son(null); }
                    var x = k.value || {}, v = x.value;
                    if (String(x.fbase_key || k.key || '').indexOf('firebase:authUser:' + API) === 0 && v && v.uid && !v.isAnonymous) {
                        db.close(); return son(v.uid);
                    }
                    k.continue();
                };
                c.onerror = function () { db.close(); son(null); };
            } catch (e) { try { db.close(); } catch (x) { } son(null); }
        };
    }

    /* ------------------------------------------------------------ karar */
    function biletOku() {
        try { return JSON.parse(yerelAl(BILET) || 'null'); } catch (e) { return null; }
    }
    function karar(kilit, cb) {
        if (!kilitliMi(kilit)) return cb(true);
        oturumUid(function (uid) {
            if (!uid) return cb(false);
            var b = biletOku();
            if (!b || b.uid !== uid || !b.t || Date.now() - b.t > BILET_OMUR) return cb(false);
            if (kilit === 'yonetici') return cb(b.rol === 'admin');
            return cb(!!b.izin);
        });
    }
    Z.karar = karar;

    /* --------------------------------------------- ana sayfaya yönlendir
       Döngü kalkanı: 1 dakikada 3'ten çok yönlendirme olursa durur (ana
       sayfa bileti yazamıyorsa — örn. bağlantı yok — sayfa açık kalır). */
    function yonlendir() {
        var s = null;
        try { s = JSON.parse(sessionStorage.getItem(SAYAC) || 'null'); } catch (e) { }
        if (!s || Date.now() - s.t > 60000) s = { n: 0, t: Date.now() };
        if (s.n >= 3) { goster(); return; }
        s.n++;
        try { sessionStorage.setItem(SAYAC, JSON.stringify(s)); } catch (e) { }
        var donus = location.pathname + location.search + location.hash;
        location.replace('/index.html?donus=' + encodeURIComponent(donus));
    }
    function yabanciKapat() {
        var yaz = function () {
            try {
                document.documentElement.innerHTML = '<head><meta charset="utf-8"></head><body style="margin:0;' +
                    'display:flex;align-items:center;justify-content:center;min-height:100vh;font:16px sans-serif;' +
                    'background:#FFF8EE;color:#8B6A57;text-align:center;padding:20px">Bu içerik şu an yalnız giriş ' +
                    'yapanlara açık — kidefarapca.com\'dan giriş yap.</body>';
            } catch (e) { }
            goster();
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', yaz); else yaz();
    }
    var yonlendi = false;
    function uygula(kilit) {
        karar(kilit, function (izin) {
            if (yonlendi) return;
            if (izin) { goster(); return; }
            yonlendi = true;
            if (yabanciCerceve) yabanciKapat(); else yonlendir();
        });
    }

    /* ------------------------------------- kilit durumunu buluttan oku */
    function kilitGetir(cb) {
        var bitti = false;
        var son = function (v) { if (!bitti) { bitti = true; cb(v); } };
        setTimeout(function () { son(null); }, 3500);
        try {
            fetch('https://firestore.googleapis.com/v1/projects/kidefarapca-98f9c/databases/(default)/documents/ayarlar/site?key=' + API,
                  { cache: 'no-store', credentials: 'omit' })
                .then(function (r) {
                    if (r.status === 404) return {};
                    if (!r.ok) throw new Error('http ' + r.status);
                    return r.json();
                })
                .then(function (j) {
                    var v = j && j.fields && j.fields.kilit && j.fields.kilit.stringValue;
                    v = kilitliMi(v) ? v : 'acik';
                    /* 23.11.2026: «sınıf materyalleri herkese açık» anahtarı (misafir kalkanı bu önbelleği okur) */
                    var _m = !!(j && j.fields && j.fields.materyalAcik && j.fields.materyalAcik.booleanValue === true);
                    yerelYaz('siteMateryalAcik', _m ? '1' : '0');
                    if (_m) kalkanYukle();
                    yerelYaz(KILIT, v); yerelYaz(KILIT_ZAMAN, String(Date.now()));
                    son(v);
                })
                .catch(function () { son(null); });
        } catch (e) { son(null); }
    }

    /* ------------------------------------------------- 2. DÖNEM KİLİDİ (03.11.2026)
       Yönetici: "1. dönem ücretini vermeyenler sadece flipbook hariç diğer hiç bir özelliği
       kullanamayacaklar, fakat bulut için kaydedilen verileri silinmeyecek, ödeme yaptıklarında yine
       kaldıkları yerden devam edebilecekler". hesap/destek.js ana sayfada öğretmenin durumunu yazar
       (localStorage kidefDestekDurum.dk); bu tarayıcıdaki oturum o öğretmense flipbook (kitap/,
       flipbooks/, kitapetkinlikleri/) dışındaki sayfa açılmaz, ana sayfaya gider:
       index.html?donemkilit=<bu sayfa>. Ana sayfa «desteğinle açılır» penceresini gösterir; kilit
       kalkmışsa ziyaretçiyi geri getirir. Site kilidinden bağımsız çalışır; veri silinmez. */
    var DK_SERBEST = /(^|\/)(kitap|flipbooks|kitapetkinlikleri)\//;
    /* KİDEF KİTABI DA KİLİTLİ (03.11.2026) — yönetici: "kidef flipbook u da kilitli olsun 2. dönem destek
       vermeyene": Kidef Arapça kitabının sayfaları da kilitli öğretmene açılmaz (MEB kitapları ve Pratik Sayfalar açık). */
    var DK_KAPALI = /(^|\/)kitap\/kidef-arapca-2-baski\//;
    function donemKilidi() {
        if (yabanciCerceve || (DK_SERBEST.test(location.pathname) && !DK_KAPALI.test(location.pathname))) return null;
        var d = null;
        try { d = JSON.parse(yerelAl('kidefDestekDurum') || 'null'); } catch (e) { d = null; }
        if (!d || !d.uid || d.rol !== 'teacher' || !d.dk || +d.dk.bas > Date.now()) return null;
        return d;
    }
    Z.donemKilidi = donemKilidi;
    function dkYonlendir() {
        var s = null;
        try { s = JSON.parse(sessionStorage.getItem('kidefKapiDkSayac') || 'null'); } catch (e) { }
        if (!s || Date.now() - s.t > 60000) s = { n: 0, t: Date.now() };
        if (s.n >= 3) return false;                                   /* döngü kalkanı */
        s.n++;
        try { sessionStorage.setItem('kidefKapiDkSayac', JSON.stringify(s)); } catch (e) { }
        location.replace('/index.html?donemkilit=' + encodeURIComponent(location.pathname + location.search + location.hash));
        return true;
    }

    /* ------------------------------------- ÖĞRETMEN BÖLÜMLERİ VE ÖĞRENCİ KİLİDİ (03.12.2026)
       Bkz. baştaki not. Çerçevede (gömülü klavye, soru hazırlama) bir şey yapılmaz: buraya yalnız en üstteki sayfa gelir. */
    var OGT_SAYFA = /(^|\/)(sinav\.html|sorukagidi\.html|pano\.html|arapcaklavye\.html|kssi\.html|ydtarapca\.html|flipbooks\/pratiksayfalar\/[^\/]+)$/i;
    function ogrKilitOz() {
        var y = _syol, q = location.search;
        if (/(^|\/)defter\.html$/i.test(y)) {
            if (/[?&]ogrenci=1(&|$)/.test(q)) return 'defterim';
            if (/[?&]izle=1(&|$)/.test(q) && /[?&]o=[^&]/.test(q)) return 'ogtDefter';
            return null;
        }
        if (/(^|\/)kitapcik\.html$/i.test(y) && /[?&]izle=[^&]/.test(q)) return 'kitapcik';
        return null;
    }
    function ogrOzel() {
        if (yabanciCerceve) return null;
        var o = null;
        try { o = ogrOku(); } catch (e) { o = null; }
        if (!o) return null;
        if (OGT_SAYFA.test(_syol)) return { uid: o.uid, tur: 'sayfa' };
        var oz = ogrKilitOz();
        if (!oz) return null;
        var d = null;
        try { d = JSON.parse(yerelAl('kidefDestekDurum') || 'null'); } catch (e) { d = null; }
        var g = (d && d.uid === o.uid && d.ogr && typeof d.ogr === 'object') ? d.ogr : null;
        if (g && g.acik && !(+g.bit && +g.bit <= Date.now())) return null;      /* bu dönem destekli: açık */
        return { uid: o.uid, tur: 'kilit', oz: oz };
    }
    Z.ogrOzel = ogrOzel;
    function ogrOzelYonlendir(o) {
        var k = (_ms && /sistem\/kapi\.js/.test(_ms)) ? _ms.replace(/sistem\/kapi\.js[\s\S]*$/, '') : '/';
        if (o.tur === 'sayfa') { location.replace(k + 'sistem/ogretmenozel.html'); return true; }
        var s = null;
        try { s = JSON.parse(sessionStorage.getItem('kidefKapiOgrKilit') || 'null'); } catch (e) { }
        if (!s || Date.now() - s.t > 60000) s = { n: 0, t: Date.now() };
        if (s.n >= 3) return false;                                   /* döngü kalkanı */
        s.n++;
        try { sessionStorage.setItem('kidefKapiOgrKilit', JSON.stringify(s)); } catch (e) { }
        location.replace(k + 'index.html?ogrkilit=' + o.oz + '&geri=' + encodeURIComponent(location.pathname + location.search));
        return true;
    }

    /* ------------------------------------------------- HESAP ENGELİ (04.12.2026) — bkz. baştaki not */
    function engelli() {
        if (yabanciCerceve) return null;
        var c = null;
        try { c = JSON.parse(yerelAl('kidefEngelDurum') || 'null'); } catch (e) { c = null; }
        if (!c || !c.uid || !c.e || !c.e.kosul) return null;
        if (c.e.kosul === 'sure' && !(+c.e.bit > Date.now())) return null;            /* süresi geçti */
        return c;
    }
    Z.engelli = engelli;
    function egYonlendir() {
        var s = null;
        try { s = JSON.parse(sessionStorage.getItem('kidefKapiEgSayac') || 'null'); } catch (e) { }
        if (!s || Date.now() - s.t > 60000) s = { n: 0, t: Date.now() };
        if (s.n >= 3) return false;                                   /* döngü kalkanı */
        s.n++;
        try { sessionStorage.setItem('kidefKapiEgSayac', JSON.stringify(s)); } catch (e) { }
        var k = (_ms && /sistem\/kapi\.js/.test(_ms)) ? _ms.replace(/sistem\/kapi\.js[\s\S]*$/, '') : '/';
        location.replace(k + 'index.html');
        return true;
    }

    /* ------------------------------------------------------------ akış */
    function akis() {
        var kilit = yerelAl(KILIT);
        var zaman = +yerelAl(KILIT_ZAMAN) || 0;
        var bilinmiyor = !kilit;
        if (kilitliMi(kilit) || bilinmiyor) gizle();
        if (kilitliMi(kilit)) uygula(kilit);
        if (bilinmiyor || Date.now() - zaman > TAZE_MS) {
            kilitGetir(function (v) {
                if (v === null) { if (!kilitliMi(kilit)) goster(); return; }   /* bulut yok: son bilinenle kal */
                if (kilitliMi(v)) { if (v !== kilit) uygula(v); }
                else goster();
                kilit = v;
            });
        } else if (!kilitliMi(kilit)) goster();
    }
    /* ÖĞRENCİ KİTABI (30.11.2026): öbür sınıfın ders kitabı → öğrencinin kendi kitabı (çerçevede yönlendirme yok) */
    function ogrBaska() {
        if (!_ogr || !_ogr.n || yabanciCerceve) return null;
        var m = OGR_YOL.exec(location.pathname), s = m ? /^(\d+)-sinif-/.exec(m[2]) : null;
        if (!s || +s[1] === _ogr.n) return null;                     /* ders kitabı değil ya da kendi sınıfı (bütün baskıları) */
        for (var i = 0; i < _ogr.k.length; i++) if (_ogr.k[i] === m[2]) return null;
        return m[2];
    }
    function ogrYonlendir(kitap) {
        var s = null;
        try { s = JSON.parse(sessionStorage.getItem('kidefKapiOgrSayac') || 'null'); } catch (e) { }
        if (!s || Date.now() - s.t > 60000) s = { n: 0, t: Date.now() };
        if (s.n >= 3) return false;                                   /* döngü kalkanı */
        s.n++;
        try {
            sessionStorage.setItem('kidefKapiOgrSayac', JSON.stringify(s));
            sessionStorage.setItem('kidefOgrKitapNot', JSON.stringify({ k: kitap, t: Date.now() }));
        } catch (e) { }
        var y = location.pathname, kok = y.slice(0, y.search(/(^|\/)kitap\//)) + '/';
        location.replace(_ogr.kendi ? kok + 'kitap/' + _ogr.kendi + '/index.html' : kok + 'index.html#sinifim');
        return true;
    }
    var _eg = engelli();                                              /* HESAP ENGELİ (04.12.2026) */
    var _dk = _eg ? null : donemKilidi();
    var _ob = (_eg || _dk) ? null : ogrBaska();
    var _oo = (_eg || _dk || _ob) ? null : ogrOzel();                /* ÖĞRETMEN BÖLÜMLERİ VE ÖĞRENCİ KİLİDİ (03.12.2026) */
    if (_eg) {
        gizle();
        oturumUid(function (uid) {
            if (uid && uid === _eg.uid && egYonlendir()) { yonlendi = true; return; }
            akis();
        });
    } else if (_dk) {
        gizle();
        oturumUid(function (uid) {
            if (uid && uid === _dk.uid && dkYonlendir()) { yonlendi = true; return; }
            akis();
        });
    } else if (_ob) {
        gizle();
        oturumUidTek(function (uid) {
            if (uid && _ogr && uid === _ogr.uid && ogrYonlendir(_ob)) { yonlendi = true; return; }
            akis();
        });
    } else if (_oo) {
        gizle();
        oturumUidTek(function (uid) {
            if (uid && uid === _oo.uid && ogrOzelYonlendir(_oo)) { yonlendi = true; return; }
            akis();
        });
    } else akis();
})();
