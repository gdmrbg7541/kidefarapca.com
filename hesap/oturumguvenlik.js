/* ==================================================================
   OTURUM GÜVENLİĞİ — kidefarapca.com
   Öğretmen akıllı tahtada not girip çıkış yapmayı unutabiliyor. İki
   katmanlı koruma:

   1) BOŞTA KALMA → ÇIKIŞ
      40 dakika hareketsizlikten sonra oturum tamamen kapanır. 39.
      dakikada geri sayımlı bir uyarı çıkar; "Devam et" sayacı sıfırlar.
      Hareket sayacı SEKMELER ARASI ORTAKTIR (localStorage + storage
      olayı): index'ten yeni sekmede kart açan öğretmen atılmaz.
      Oynayan video/ses de hareket sayılır.
      TELEFON VE TABLETTE BU KURAL YOK (17.10.2026, öğretmen: "mobilden
      çıkış eğer manuel olarak yapılmamışsa her gece 12 de gerçekleşsin 40
      dakkada bir değil"): telefon öğretmenin cebinde, akıllı tahta değil.
      Elle çıkış yapılmadıysa oturum GECE 00:00'DA kapanır — sayfa açıksa
      gece yarısı, kapalıysa ertesi gün site ilk açıldığında. Akıllı tahta
      ve bilgisayarda 40 dakika kuralı aynen sürer.

   1b) CİHAZA ÖZEL GİRİŞ KAYDI — GÜN VE KAPALI TARAYICI (03.12.2026)
      Öğretmen: "bilgisayar veya akıllı tahtalardan öğretmen girişi
      yapılmışsa, windows, linux, macos farketmez, başka bi gün o cihaza
      giriş yapıldığında tekrar şifre istemeli, zaten 40 dakka sınırı
      olduğu için çıkış yapılmadan da kapatılsa tarayıcı yine de giriş
      istemeli".
      NEDEN TUTMUYORDU (21.10.2026 denetimi):
        · Ana sayfada denetim hiç işlemiyordu: ilk oturum olayında
          appState henüz "Misafir Öğrenci" (hesap belgesi okunmadan) →
          girisliMi() yanlış → denetim atlanıp sayaç sıfırlanıyordu.
        · Giriş zamanı Firebase'in lastSignInTime'ıydı: HESABIN son girişi.
          Öğretmen sabah telefondan girince dünden kalan tahta oturumu
          "yeni giriş" sayılıyordu.
        · Açılışta Firebase oturumu getirmeden yapılan ilk dokunuş sayacı
          tazeliyordu; uykudan uyanan cihazda da ilk dokunuş öyle.
        · Defter, kitaplar, oyunlar, tahta kabuğu bu dosyayı yüklemiyordu.
      ŞİMDİ:
        · Girişin günü ve anı BU CİHAZDA tutulur (localStorage
          kg_giris_gunu = { uid, gun, giris }) — yalnız sayfa açıkken
          (bu ya da başka sekmede) yapılan girişte yazılır.
        · Sayfa saklanan oturumla açılınca (bilgisayar, tahta): kayıt
          başka güne aitse ya da son hareketin (açılıştaki değer: sayfadaki
          hiçbir betik yazmadan önce — sistem/kapi.js <head>'de alır) ve
          girişin üstünden 40 dk geçtiyse hemen çıkış. Kaydı olmayan oturum
          (bu sürümden önce açılmış) yalnız cihaz son 40 dk'da kullanıldıysa
          sürer. Telefonda eskisi gibi yalnız gün.
        · Sayfa açıkken gün değişirse çıkış (bilgisayarda da); o an
          çalışılıyorsa önce 60 sn'lik «Yeni gün başladı» uyarısı.
        · 40 dk dolduktan sonraki ilk dokunuş (uyku, kapalı ekran) oturumu
          tazelemez, kapatır.
        · Kendiliğinden çıkıştan sonra kısa bir bildirim nedenini söyler.
        · sistem/kapi.js bu dosyayı kendi etiketiyle yüklemeyen her
          sayfaya HAFİF olarak ekler (data-kg-hafif: switchTab/behKaydet
          sarılmaz). Aynı sitenin çerçevesinde, üst sayfada da koruma
          varsa kararları o verir; çerçevedeki kopya yalnız hareketi yazar.

   2) DUYARLI İŞLEMDE DOĞRULAMA — ÖNCE TELEFON, YEDEK PIN
      >>> KAPALI (04.12.2026). Yönetici: "bi cihazı kumanda olarak kullanınca
      neden pin istiyor" · "pin özelliğini kaldır zaten iki cihaza da aynı
      hesapla giriş yapılıyor, ayrıca pin ekranı sürekli açılıp kapanıyor" ·
      "pin için onay verdiğimi hatırlamıyorum".
      DUYARLI_DOGRULAMA = false: hiçbir yerde (tahta, bilgisayar, telefon,
      kumanda, canlı ders) telefon onayı da PIN de İSTENMEZ — taze() hep
      doğru; dogrulaIste / telefonOnay / pinIste / pinKur işi doğrudan
      çalıştırır; cihazda saklı PIN özeti (kg_pin_<uid>) girişte silinir.
      1 ve 1b (40 dakika, gün, kapalı tarayıcı) AYNEN SÜRER.
      Aşağıdaki açıklama ve kod, yeniden açılırsa diye duruyor. Açılacaksa
      ÖNCE şunlar giderilmeli (kumandadaki şikâyetin nedenleri):
        · Sınıf Ekranı kabuğunun çerçevesinde (tahta.html: kumanda, Sınıf
          Ekranı) 03.12.2026'dan beri oturum kararını üst sayfa veriyor
          ('cerceve') ve çerçevedeki kopya sayfa açılışını doğrulama
          saymıyor → sınıf seçilir seçilmez (switchTab(0)) pencere.
        · İzleyen cihaz lideri tekrarlarken kendi penceresini açıyor.
        · Pencere açıkken gelen her yeni istek (sınıf seçimi, bulut
          eşitlemesi switchTab'i yeniden çağırır) pencereyi baştan çiziyor:
          «sürekli açılıp kapanıyor», yazılan PIN siliniyor.
        · Telefonda karekodu aynı telefonla okutmak mümkün değil.

      Not girişi ve öğrenci verisi, son doğrulamanın üstünden 15 dakika
      geçtiyse ya da masadan 3 dakika uzaklaşıldıysa yeniden doğrulama
      ister.

      ASIL YOL — TELEFONDAN ONAY (karekod):
      Tahtada HİÇBİR SIR GÖSTERİLMEZ. Tahta bir karekod çizer, öğretmen
      kendi telefonuyla okutur, telefonda (zaten kendi hesabıyla girişli)
      "Onayla" der; tahta 15 dakikalığına doğrulanmış sayılır. Sınıfta
      şifre/PIN seyreden öğrenci diye bir sorun kalmaz. Karekodu
      fotoğraflayan öğrencinin de işine yaramaz: onay ancak AYNI hesapla
      girişli bir cihazdan verilebilir, üstelik tahta dönen onayın
      e-postasını kendi hesabıyla karşılaştırır. Sunucudan gelen giriş
      jetonu KULLANILMAZ — oturum yeniden açılmaz, yalnız "onaylayan
      gerçekten bu öğretmen mi" bilgisi alınır.

      YEDEK — PIN: telefon yanında değilse ya da karekod sunucusu
      kapalıysa. PIN cihazda ÖZETLENMİŞ (SHA-256) saklanır, düz metin
      hiçbir yere yazılmaz. 3 yanlış denemede oturum kapanır. Ekranda
      "tahta yansıtılıyorsa PIN yazma" uyarısı çıkar.

      TAM GİRİŞ (e-posta + şifre) İSTENMEZ: tahtada şifre yazmak
      PIN'den de tehlikelidir — şifre hem daha uzun süre seyredilir
      hem de her şeyi açar.

   Bu dosya kendi başına yeter: stilini de kendi yazar, sitedeki hiçbir
   fonksiyonun içine dokunmaz — yalnız switchTab ve behKaydet'i sarar.
   ================================================================== */
(function () {
    'use strict';
    if (window.KidefGuvenlik) return;

    /* ---------------- ayarlar ---------------- */
    var BOSTA_DK = 40;      /* bu kadar hareketsizlikten sonra çıkış */
    var UYARI_SN = 60;      /* çıkıştan kaç saniye önce uyarı        */
    var PIN_TAZE_DK = 15;   /* doğrulama bu kadar süre geçerli       */
    var PIN_BOSTA_DK = 3;   /* masadan bu kadar uzaklaşınca düşer    */
    var PIN_UZ = 4;         /* PIN hane sayısı                       */
    var YANLIS_HAK = 3;
    /* 04.12.2026: duyarlı işlemde doğrulama (telefon onayı + PIN) KAPALI — bkz. baştaki 2. Yeniden açmak için true
       (önce oradaki dört sorun giderilmeli). */
    var DUYARLI_DOGRULAMA = false;

    var HAREKET_ANAHTAR = 'kg_son_hareket';
    var GUN_ANAHTAR = 'kg_giris_gunu';     /* bu cihazdaki giriş: { uid, gun, giris } (03.12.2026: her cihazda) */
    var NEDEN_ANAHTAR = 'kg_cikis_neden';  /* sessionStorage: kendiliğinden çıkışın nedeni (bildirim için) */
    function pinAnahtar(uid) { return 'kg_pin_' + (uid || 'yerel'); }

    /* Nasıl yüklendi (03.12.2026)? Sayfanın kendi etiketiyle TAM; sistem/kapi.js'in eklediği kopya HAFİF
       (data-kg-hafif): başka sayfalarda aynı adlı switchTab/behKaydet başka iş görür, sarılmaz. */
    var BETIK = document.currentScript || null;
    var HAFIF = false;
    try { HAFIF = !!(BETIK && BETIK.hasAttribute && BETIK.hasAttribute('data-kg-hafif')); } catch (e) { }
    /* Aynı sitenin çerçevesindeyse ve üst sayfada da İŞLEYEN koruma varsa (oturumu izliyor: Firebase o sayfada
       yüklü) kararları o verir. */
    function ustKoruma() {
        try {
            var u = window.top;
            /* tam ekranda yenilenmiş site (sistem/sekme.js › yenile): en üstteki belge boş kabuktur, kararı içindeki ana sayfa verir */
            try { u = (u.KidefSekme && u.KidefSekme.kabuk && u.KidefSekme.kabuk()) || u; } catch (e) { }
            if (u === window.self) return null;
            var g = u.KidefGuvenlik;
            return (g && g.etkin) ? g : null;
        } catch (e) { return null; }
    }
    var etkin = false;                      /* bu sayfada oturum izleniyor mu (Firebase var) */

    /* Telefon / tablet mi? (hesap/karekodokut.js'teki ölçüyle aynı: Android
       akıllı tahtanın ekranı büyük, tablet sayılmaz; "bu cihaz tahta"
       olarak işaretlenmiş cihaz da telefon sayılmaz.) */
    function mobilMi() {
        try { if (localStorage.getItem('kidef_tahta_cihaz') === 'tahta') return false; } catch (e) { }
        try {
            var ua = navigator.userAgent || '';
            if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
            if (/iPhone|iPod|Windows Phone|Mobi/i.test(ua)) return true;
            if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return true;
            if (/Android/i.test(ua)) return Math.min(screen.width, screen.height) <= 820;
        } catch (e) { }
        return false;
    }

    /* BİLGİSAYAR UYGULAMASI (25.12.2026) — öğretmen: "öğretmen ana bilgisayarında bi ay boyunca bi girişle kullanabilsin".
       Site uygulamanın içinde uygulamanın girişiyle açıldıysa 40 dakika ve gün kuralı işlemez: süreyi (bir ay) ve sınıftaki
       kilidi (şifre, 10 dakika) uygulama yönetir (uygulama/src). Nesneyi uygulama koyar; tarayıcıda yoktur. */
    function uygulamaMi() {
        try { var U = window.KIDEF_UYGULAMA || window.top.KIDEF_UYGULAMA; return !!(U && U.girisli); } catch (e) { return false; }
    }

    /* ---------------- durum ---------------- */
    var sonHareketZ = Date.now();
    var sonGercekZ = 0;                     /* bu sayfada son dokunuş/tuş (oynayan medya sayılmaz) */
    var sonDogrulama = 0;
    var uyariAcik = false, uyariKalan = 0, uyariSayac = null, gunUyari = false;
    var yanlis = 0;
    var perde = null;
    /* Açılış kararı: '' bekleniyor · 'gecerli' · 'kapandi' · 'bos' (girişsiz) · 'cerceve' (üst sayfa karar verir).
       Karar çıkmadan bu sayfa son hareketi YAZMAZ: açılışta yapılan dokunuş eski oturumu tazelemesin. */
    var karar = '';
    var cikiliyor = 0;
    /* Açılıştaki son hareket — sayfadaki hiçbir betik yazmadan önceki değer (sistem/kapi.js <head>'in başında
       window.__kgIlk'e alır; ana sayfada kapı yok, bu dosya yüklenirken alınır). */
    var ILK_HAREKET = (function () {
        try {
            if (window.__kgIlk && typeof window.__kgIlk === 'object') return parseInt(window.__kgIlk.h || '0', 10) || 0;
            return parseInt(localStorage.getItem(HAREKET_ANAHTAR) || '0', 10) || 0;
        } catch (e) { return 0; }
    })();

    function suan() { return Date.now(); }
    function dk(n) { return n * 60000; }

    function kullanici() {
        try {
            if (!window.firebase || !firebase.auth) return null;
            return firebase.auth().currentUser || null;
        } catch (e) { return null; }
    }
    function girisliMi() {
        var u = kullanici();
        if (!u) return false;
        /* MİSAFİR (ANONİM) KİMLİK SAYILMAZ. Bilgi yarışmasına karekodla
           katılan öğrencinin Firebase'de anonim bir kimliği olur; bu dosya
           öğretmenin açık unuttuğu oturumu kapatmak içindir. Öğrenci
           yarışma ortasında 40 dakika kıpırdamadıysa bile atılmamalı —
           üstelik uyarı penceresi onun telefonunda çıkardı. */
        try { if (u.isAnonymous) return false; } catch (e) { }
        try { if (appState && appState.currentUser === 'Misafir Öğrenci') return false; } catch (e) { }
        return true;
    }

    /* ---------------- hareket takibi (sekmeler arası ortak) ---------------- */
    function yazabilir() {
        if (karar === 'gecerli' || karar === 'bos') return true;
        if (karar === 'cerceve') {
            var g = ustKoruma();
            return !g || !('karar' in g) || g.karar === 'gecerli' || g.karar === 'bos';
        }
        return false;
    }
    function hareketYaz() {
        sonHareketZ = suan();
        if (!yazabilir()) return;
        try { localStorage.setItem(HAREKET_ANAHTAR, String(sonHareketZ)); } catch (e) { }
    }
    /* Dokunuş/tuş. 40 dk dolduktan sonraki ilk dokunuş (uyku, kapalı ekran) oturumu tazelemez, kapatır. */
    function hareketGeldi() {
        if (uyariAcik) return;
        sonGercekZ = suan();
        if (karar === 'gecerli' && girisliMi() && !mobilMi() && !uygulamaMi() && suan() - sonHareket() >= dk(BOSTA_DK)) { cik('bosta'); return; }
        /* çerçevede: önce üst sayfa denetlesin (süresi dolduysa o kapatır, bu dokunuş yazılmaz) */
        if (karar === 'cerceve') { var g = ustKoruma(); if (g && typeof g._denetle === 'function') { try { g._denetle(); } catch (e) { } } }
        hareketYaz();
    }
    function sonHareket() {
        var y = 0;
        try { y = parseInt(localStorage.getItem(HAREKET_ANAHTAR) || '0', 10) || 0; } catch (e) { }
        return Math.max(sonHareketZ, y);
    }
    function medyaOynuyor() {
        try {
            var m = document.querySelectorAll('video, audio');
            for (var i = 0; i < m.length; i++) if (!m[i].paused && !m[i].ended) return true;
        } catch (e) { }
        return false;
    }
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input'].forEach(function (t) {
        document.addEventListener(t, hareketGeldi, { passive: true, capture: true });
    });
    window.addEventListener('storage', function (e) {
        if (e && e.key === HAREKET_ANAHTAR) {
            var y = parseInt(e.newValue || '0', 10) || 0;
            if (y > sonHareketZ) { sonHareketZ = y; if (uyariAcik) uyariKapat(); }
        }
    });

    /* ---------------- çıkış ---------------- */
    /* neden (03.12.2026): 'bosta' · 'gun' — kendiliğinden çıkışta bildirim için; elle çıkışta yok. */
    function cik(neden) {
        if (cikiliyor && suan() - cikiliyor < 4000) return;
        cikiliyor = suan();
        uyariKapat();
        sonDogrulama = 0;
        kararVer('kapandi');
        if (neden === 'bosta' || neden === 'gun') { try { sessionStorage.setItem(NEDEN_ANAHTAR, neden); } catch (e) { } }
        try { localStorage.removeItem(HAREKET_ANAHTAR); } catch (e) { }
        gunSil();
        try {
            if (typeof window.cikisYap === 'function') window.cikisYap();
            else if (window.firebase && firebase.auth) firebase.auth().signOut();
        } catch (e) { }
    }
    function kararVer(k) {
        if (karar === k) return;
        karar = k;
        try { if (window.KidefGuvenlik) window.KidefGuvenlik.karar = k; } catch (e) { }
        try { document.dispatchEvent(new CustomEvent('kg:karar', { detail: k })); } catch (e) { }
    }

    /* ---------------- perde (ortak pencere) ---------------- */
    /* KİMLİK ÇAKIŞMASI (03.12.2026): hesap/kapigiydirme.js (okul binasının kapı giydirmeleri) de 'kgStil' kimliğiyle stil
       ekliyordu; öğretmende o önce yüklenince bu dosya kendi stilini hiç eklemiyor, 40 dk uyarısı ve telefon/PIN onayı
       sayfanın en altında biçimsiz (görünmez) kalıyordu. Kendi kimliği artık kgGuvenlikStil. */
    function stilKur() {
        if (document.getElementById('kgGuvenlikStil')) return;
        var st = document.createElement('style');
        st.id = 'kgGuvenlikStil';
        st.textContent = [
            '.kg-perde{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;',
            'background:rgba(16,22,30,.62);backdrop-filter:blur(4px);padding:18px;font-family:inherit}',
            '.kg-kutu{background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.35);padding:26px 28px;',
            'max-width:420px;width:100%;text-align:center;animation:kgGel .22s ease both}',
            '@keyframes kgGel{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}',
            '.kg-ikon{width:56px;height:56px;margin:0 auto 12px;display:grid;place-items:center;border-radius:50%;',
            'background:#FFF1D6}',
            '.kg-ikon svg{width:30px;height:30px;fill:none;stroke:#E08A00;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
            '.kg-bas{font-size:1.18rem;font-weight:800;color:#1F2430;margin:0 0 6px}',
            '.kg-alt{font-size:.94rem;color:#6B7280;line-height:1.55;margin:0 0 16px}',
            '.kg-sayac{font-size:2.4rem;font-weight:900;color:#D81E05;line-height:1;margin:4px 0 14px;',
            'font-variant-numeric:tabular-nums}',
            '.kg-tus{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
            '.kg-tus button{font:inherit;font-weight:800;border:0;border-radius:12px;padding:12px 20px;cursor:pointer;transition:.16s}',
            '.kg-ana{background:#16A085;color:#fff}.kg-ana:hover{filter:brightness(1.08);transform:translateY(-1px)}',
            '.kg-ikincil{background:#EEF2F7;color:#425061}',
            '.kg-ikincil:hover{background:#E3E9F1}',
            '.kg-pin{display:flex;gap:10px;justify-content:center;margin:6px 0 14px}',
            '.kg-pin input{width:52px;height:60px;text-align:center;font-size:1.7rem;font-weight:900;',
            'border:2px solid #E3E9F1;border-radius:14px;background:#F8FAFC;color:#1F2430;-moz-appearance:textfield}',
            '.kg-pin input:focus{outline:0;border-color:#16A085;background:#fff}',
            '.kg-pin input::-webkit-outer-spin-button,.kg-pin input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}',
            '.kg-hata{color:#D81E05;font-size:.88rem;font-weight:700;min-height:20px;margin:0 0 8px}',
            '.kg-bag{background:none;border:0;color:#8A94A3;font:inherit;font-size:.85rem;text-decoration:underline;',
            'cursor:pointer;margin-top:12px}',
            '.kg-bag:hover{color:#425061}',
            /* telefon onayı (karekod) */
            '.kg-qr{width:188px;min-height:188px;margin:2px auto 10px;padding:9px;border:2px solid #E9EEF5;',
            'border-radius:16px;background:#fff;display:grid;place-items:center;overflow:hidden}',
            '.kg-qr img,.kg-qr canvas{display:block;width:168px;height:168px}',
            '.kg-qrbekle{font-size:.86rem;color:#8A94A3}',
            '.kg-adres{font-size:.78rem;color:#16A085;word-break:break-all;text-decoration:underline;padding:6px}',
            '.kg-kod{font-size:.9rem;color:#425061;margin:0 0 8px}',
            '.kg-kod b{font-size:1.3rem;letter-spacing:.18em;color:#1F2430;margin-inline-start:6px}',
            '.kg-kod small{display:block;font-size:.77rem;color:#8A94A3;margin-top:3px}',
            '.kg-not{font-size:.8rem;color:#9A6A00;background:#FFF6E5;border:1px solid #FBE3B4;border-radius:10px;',
            'padding:8px 10px;margin:0 0 12px;line-height:1.45;text-align:start}',
            /* kendiliğinden çıkış bildirimi (03.12.2026) */
            '.kg-bildirim{position:fixed;top:14px;left:0;right:0;margin:0 auto;z-index:99998;width:calc(100% - 28px);',
            'max-width:460px;display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #F3D9A6;',
            'border-radius:16px;box-shadow:0 14px 38px rgba(0,0,0,.22);padding:14px 14px 12px;font-family:inherit;',
            'animation:kgGel .22s ease both;box-sizing:border-box}',
            '.kg-bildirim .kg-ikon{flex:none;width:40px;height:40px;margin:0}',
            '.kg-bildirim .kg-ikon svg{width:22px;height:22px}',
            '.kg-bildirim p{margin:0 0 10px;font-size:.93rem;line-height:1.5;color:#1F2430;text-align:start}',
            '.kg-bildirim .kg-tus{justify-content:flex-start}',
            '.kg-bildirim .kg-tus button{padding:9px 16px;font-size:.9rem}'
        ].join('');
        document.head.appendChild(st);
    }
    function perdeAc(icHtml) {
        stilKur();
        perdeKapat();
        perde = document.createElement('div');
        perde.className = 'kg-perde';
        perde.innerHTML = '<div class="kg-kutu">' + icHtml + '</div>';
        document.body.appendChild(perde);
        return perde;
    }
    function perdeKapat() {
        if (perde && perde.parentNode) perde.parentNode.removeChild(perde);
        perde = null;
    }
    var SAAT_IKON = '<span class="kg-ikon"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/></svg></span>';
    var KILIT_IKON = '<span class="kg-ikon"><svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.6"/><path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9"/><circle cx="12" cy="15.6" r="1.4"/></svg></span>';
    var TELEFON_IKON = '<span class="kg-ikon"><svg viewBox="0 0 24 24"><rect x="6.6" y="2.5" width="10.8" height="19" rx="2.6"/><path d="M10.4 5.4h3.2"/><circle cx="12" cy="18" r="1.15"/></svg></span>';

    /* ---------------- 1) boşta kalma uyarısı ---------------- */
    function uyariAc() {
        if (uyariAcik) return;
        uyariAcik = true;
        uyariKalan = UYARI_SN;
        perdeAc(
            SAAT_IKON +
            '<p class="kg-bas">Oturumun kapanıyor</p>' +
            '<p class="kg-alt">Bir süredir işlem yapılmadı. Güvenlik için oturum kendiliğinden kapanacak.</p>' +
            '<div class="kg-sayac" id="kgSayac">' + uyariKalan + '</div>' +
            '<div class="kg-tus">' +
            '<button class="kg-ana" id="kgDevam">Devam et</button>' +
            '<button class="kg-ikincil" id="kgSimdiCik">Şimdi çık</button>' +
            '</div>'
        );
        document.getElementById('kgDevam').onclick = function () { sonGercekZ = suan(); hareketYaz(); uyariKapat(); };
        document.getElementById('kgSimdiCik').onclick = function () { cik(); };
        uyariSayac = setInterval(function () {
            uyariKalan--;
            var el = document.getElementById('kgSayac');
            if (el) el.textContent = uyariKalan;
            if (uyariKalan <= 0) cik('bosta');
        }, 1000);
    }
    /* Sayfa açıkken gün değişti, o an çalışılıyor (03.12.2026): «Devam et» yok — giriş o gün için geçerli. */
    function gunUyariAc() {
        if (gunUyari) return;
        uyariKapat();
        uyariAcik = true; gunUyari = true;
        uyariKalan = UYARI_SN;
        perdeAc(
            SAAT_IKON +
            '<p class="kg-bas">Yeni gün başladı</p>' +
            '<p class="kg-alt">Bilgisayarda ve akıllı tahtada giriş yalnız yapıldığı gün geçerli. Güvenlik için oturum kapanacak; ' +
            'yeniden giriş yaparak devam edebilirsin.</p>' +
            '<div class="kg-sayac" id="kgSayac">' + uyariKalan + '</div>' +
            '<div class="kg-tus"><button class="kg-ana" id="kgSimdiCik">Şimdi çık</button></div>'
        );
        document.getElementById('kgSimdiCik').onclick = function () { cik('gun'); };
        uyariSayac = setInterval(function () {
            uyariKalan--;
            var el = document.getElementById('kgSayac');
            if (el) el.textContent = uyariKalan;
            if (uyariKalan <= 0) cik('gun');
        }, 1000);
    }
    function uyariKapat() {
        if (uyariSayac) { clearInterval(uyariSayac); uyariSayac = null; }
        gunUyari = false;
        if (uyariAcik) { uyariAcik = false; perdeKapat(); }
    }

    /* Kendiliğinden çıkıştan sonra kısa bildirim (03.12.2026): neden çıkıldığı ve yeniden giriş. Çerçevede değil
       (üst sayfa söyler). Ana sayfada «Giriş yap» giriş penceresini açar. */
    var BILDIRIM = {
        bosta: 'Güvenlik için oturum kapandı: 40 dakikadan uzun süre işlem yapılmadı. Devam etmek için yeniden giriş yap.',
        gun: 'Güvenlik için oturum kapandı: bilgisayarda ve akıllı tahtada giriş yalnız yapıldığı gün geçerli. Devam etmek için yeniden giriş yap.',
        gece: 'Oturum gece yarısı kapandı. Devam etmek için yeniden giriş yap.'
    };
    function nedenBildir() {
        if (ustKoruma()) return;
        var n = '';
        try { n = sessionStorage.getItem(NEDEN_ANAHTAR) || ''; sessionStorage.removeItem(NEDEN_ANAHTAR); } catch (e) { }
        if (!BILDIRIM[n]) return;
        if (n === 'gun' && mobilMi()) n = 'gece';
        setTimeout(function () { bildirimGoster(BILDIRIM[n]); }, 350);
    }
    function bildirimGoster(metin) {
        try {
            stilKur();
            var eski = document.getElementById('kgBildirim');
            if (eski && eski.parentNode) eski.parentNode.removeChild(eski);
            var b = document.createElement('div');
            b.id = 'kgBildirim';
            b.className = 'kg-bildirim';
            b.setAttribute('role', 'status');
            var girisVar = typeof window.showLoginModal === 'function';
            b.innerHTML = KILIT_IKON + '<div><p></p><div class="kg-tus">' +
                (girisVar ? '<button class="kg-ana" data-kg="giris">Giriş yap</button>' : '') +
                '<button class="kg-ikincil" data-kg="tamam">Tamam</button></div></div>';
            b.querySelector('p').textContent = metin;
            b.addEventListener('click', function (e) {
                var t = e.target && e.target.closest ? e.target.closest('[data-kg]') : null;
                if (!t) return;
                if (b.parentNode) b.parentNode.removeChild(b);
                if (t.getAttribute('data-kg') === 'giris') { try { window.showLoginModal(); } catch (x) { } }
            });
            document.body.appendChild(b);
            setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 15000);
        } catch (e) { }
    }

    /* ---------------- 2) PIN ---------------- */
    function ozet(metin) {
        try {
            if (window.crypto && crypto.subtle && crypto.subtle.digest) {
                var veri = new TextEncoder().encode(metin);
                return crypto.subtle.digest('SHA-256', veri).then(function (b) {
                    return Array.prototype.map.call(new Uint8Array(b), function (x) {
                        return ('00' + x.toString(16)).slice(-2);
                    }).join('');
                });
            }
        } catch (e) { }
        /* Yedek: crypto yoksa basit karma (yine düz metin saklanmaz). */
        var h = 5381; for (var i = 0; i < metin.length; i++) h = ((h * 33) ^ metin.charCodeAt(i)) >>> 0;
        return Promise.resolve('y' + h.toString(16));
    }
    function pinTuz() { var u = kullanici(); return (u ? u.uid : 'yerel') + '|kidef|'; }
    function pinVarMi() {
        var u = kullanici();
        try { return !!localStorage.getItem(pinAnahtar(u ? u.uid : '')); } catch (e) { return false; }
    }
    function pinYaz(pin) {
        var u = kullanici();
        return ozet(pinTuz() + pin).then(function (h) {
            try { localStorage.setItem(pinAnahtar(u ? u.uid : ''), h); } catch (e) { }
        });
    }
    function pinDogru(pin) {
        var u = kullanici(), kayit = '';
        try { kayit = localStorage.getItem(pinAnahtar(u ? u.uid : '')) || ''; } catch (e) { }
        if (!kayit) return Promise.resolve(false);
        return ozet(pinTuz() + pin).then(function (h) { return h === kayit; });
    }

    function haneler(id) {
        var s = '';
        for (var i = 0; i < PIN_UZ; i++) {
            s += '<input type="tel" inputmode="numeric" maxlength="1" autocomplete="off" data-i="' + i + '">';
        }
        return '<div class="kg-pin" id="' + id + '">' + s + '</div>';
    }
    function haneleriBagla(kap, bitince) {
        var gir = [].slice.call(kap.querySelectorAll('input'));
        function deger() { return gir.map(function (g) { return g.value; }).join(''); }
        gir.forEach(function (g, i) {
            g.addEventListener('input', function () {
                g.value = (g.value || '').replace(/[^0-9]/g, '').slice(0, 1);
                if (g.value && gir[i + 1]) gir[i + 1].focus();
                if (deger().length === PIN_UZ) bitince(deger());
            });
            g.addEventListener('keydown', function (e) {
                if (e.key === 'Backspace' && !g.value && gir[i - 1]) gir[i - 1].focus();
            });
        });
        setTimeout(function () { gir[0] && gir[0].focus(); }, 60);
        return { temizle: function () { gir.forEach(function (g) { g.value = ''; }); gir[0].focus(); } };
    }

    /* PIN belirleme (ilk kullanım) */
    function pinKur(tamam) {
        if (!DUYARLI_DOGRULAMA) { if (tamam) tamam(); return; }          /* 04.12.2026: kapalı — bkz. baştaki 2 */
        var adim = 1, ilk = '';
        function ciz() {
            perdeAc(
                KILIT_IKON +
                '<p class="kg-bas">' + (adim === 1 ? 'Güvenlik PIN’i belirle' : 'PIN’i tekrar gir') + '</p>' +
                '<p class="kg-alt">' + (adim === 1
                    ? 'Not girişi ve öğrenci verisi için ' + PIN_UZ + ' haneli bir PIN belirle. Tahtada şifreni yazmak zorunda kalmazsın.'
                    : 'Doğrulamak için aynı PIN’i bir kez daha gir.') + '</p>' +
                haneler('kgPinKap') +
                '<p class="kg-hata" id="kgHata"></p>' +
                '<div class="kg-tus"><button class="kg-ikincil" id="kgVazgec">Vazgeç</button></div>'
            );
            var k = haneleriBagla(document.getElementById('kgPinKap'), function (v) {
                if (adim === 1) { ilk = v; adim = 2; ciz(); return; }
                if (v !== ilk) {
                    document.getElementById('kgHata').textContent = 'PIN’ler aynı değil, baştan dene.';
                    adim = 1; ilk = '';
                    setTimeout(ciz, 700);
                    return;
                }
                pinYaz(v).then(function () { perdeKapat(); sonDogrulama = suan(); yanlis = 0; if (tamam) tamam(); });
            });
            document.getElementById('kgVazgec').onclick = function () { perdeKapat(); };
            void k;
        }
        ciz();
    }

    /* PIN sorma — YEDEK yol (asıl yol telefon onayı) */
    function pinIste(tamam) {
        if (!DUYARLI_DOGRULAMA) { if (tamam) tamam(); return; }          /* 04.12.2026: kapalı — bkz. baştaki 2 */
        qrDur();
        if (!pinVarMi()) { pinKur(tamam); return; }
        perdeAc(
            KILIT_IKON +
            '<p class="kg-bas">PIN gerekli</p>' +
            '<p class="kg-alt">Not girişi ve öğrenci verisi için güvenlik PIN’ini gir.</p>' +
            '<p class="kg-not">⚠️ Ekran tahtaya yansıyorsa PIN’i sınıf görebilir. ' +
            'Mümkünse <b>telefonla onayla</b> — tahtada hiçbir şey yazmazsın.</p>' +
            haneler('kgPinKap') +
            '<p class="kg-hata" id="kgHata"></p>' +
            '<div class="kg-tus">' +
            '<button class="kg-ana" id="kgTelefonGec">Telefonla onayla</button>' +
            '<button class="kg-ikincil" id="kgVazgec">Vazgeç</button></div>' +
            '<button class="kg-bag" id="kgUnuttum">PIN’i unuttum — çıkış yap</button>'
        );
        document.getElementById('kgTelefonGec').onclick = function () { telefonKapali = false; telefonOnay(tamam); };
        var k = haneleriBagla(document.getElementById('kgPinKap'), function (v) {
            pinDogru(v).then(function (ok) {
                if (ok) { perdeKapat(); sonDogrulama = suan(); yanlis = 0; hareketYaz(); if (tamam) tamam(); return; }
                yanlis++;
                if (yanlis >= YANLIS_HAK) {
                    document.getElementById('kgHata').textContent = 'Çok fazla yanlış deneme — oturum kapatılıyor.';
                    setTimeout(cik, 900);
                    return;
                }
                document.getElementById('kgHata').textContent =
                    'PIN hatalı. Kalan hak: ' + (YANLIS_HAK - yanlis);
                k.temizle();
            });
        });
        document.getElementById('kgVazgec').onclick = function () { perdeKapat(); };
        document.getElementById('kgUnuttum').onclick = function () { cik(); };
    }

    /* ---------------- 2b) TELEFONDAN ONAY (karekod) ----------------
       Tahtada sır yazılmaz. Akış:
         tahta  → qrOturumBaslat  → karekod + doğrulama kodu
         telefon→ index.html?qr=…&amac=onay → "Onayla"
         tahta  → qrOturumSor (2 sn'de bir) → onaylı + e-posta
       Dönen e-posta tahtadaki hesapla aynı değilse işlem AÇILMAZ.
       Sunucudan gelen giriş jetonu bilerek kullanılmaz: oturum yeniden
       açılmaz, sınıf listesi/sekme durumu bozulmaz.               */
    var QR_BOLGE = 'europe-west1';          /* functions/index.js ile aynı */
    var qrSorma = null;
    var telefonKapali = false;              /* sunucu kapalıysa doğrudan PIN'e geç */
    try { telefonKapali = sessionStorage.getItem('kg_tel_kapali') === '1'; } catch (e) { }

    function qrDur() { if (qrSorma) { clearInterval(qrSorma); qrSorma = null; } }
    function islev(ad) {
        if (!window.firebase || !firebase.app) throw new Error('firebase yok');
        var u = firebase.app();
        if (!u.functions) throw new Error('functions yok');
        return u.functions(QR_BOLGE).httpsCallable(ad);
    }
    function epostam() { var u = kullanici(); return String((u && u.email) || '').toLowerCase(); }

    function telefonOnay(tamam) {
        if (!DUYARLI_DOGRULAMA) { if (tamam) tamam(); return; }          /* 04.12.2026: kapalı — bkz. baştaki 2 */
        qrDur();
        perdeAc(
            TELEFON_IKON +
            '<p class="kg-bas">Telefonunla onayla</p>' +
            '<p class="kg-alt">Karekodu <b>kendi telefonunla</b> okut, açılan sayfada “Onayla”ya bas. ' +
            'Tahtada şifre ya da PIN yazmana gerek yok; sınıfın görmesinin bir zararı olmaz.</p>' +
            '<div class="kg-qr" id="kgQr"><div class="kg-qrbekle">Karekod hazırlanıyor…</div></div>' +
            '<p class="kg-kod" id="kgKod"></p>' +
            '<p class="kg-hata" id="kgHata"></p>' +
            '<div class="kg-tus" id="kgTuslar"><button class="kg-ikincil" id="kgVazgec">Vazgeç</button></div>' +
            '<button class="kg-bag" id="kgPinGec">Telefonum yanımda değil — PIN ile onayla</button>'
        );
        document.getElementById('kgVazgec').onclick = function () { qrDur(); perdeKapat(); };
        document.getElementById('kgPinGec').onclick = function () { qrDur(); pinIste(tamam); };

        var baslat;
        try { baslat = islev('qrOturumBaslat'); }
        catch (e) { qrKapandi('Telefon onayı bu cihazda açılamadı.', tamam); return; }

        baslat({}).then(function (c) {
            var d = (c && c.data) || {};
            if (!d.oturumId || !d.gizli) { qrKapandi('Sunucudan karekod alınamadı.', tamam); return; }
            qrCiz(d);
            qrIzle(d, tamam);
        }).catch(function () {
            qrKapandi('Telefon onayı şu an çalışmıyor (karekod sunucusu kapalı olabilir).', tamam);
        });
    }

    function qrCiz(d) {
        var kutu = document.getElementById('kgQr'); if (!kutu) return;
        var kok = location.origin + location.pathname.replace(/[^/]*$/, '');
        var adres = kok + 'index.html?qr=' + encodeURIComponent(d.oturumId) + '&amac=onay';
        kutu.innerHTML = '';
        var yedek = function () {
            kutu.innerHTML = '<a class="kg-adres" href="' + adres + '" target="_blank" rel="noopener">Bağlantıyı telefonda aç</a>';
        };
        if (window.QRCode) {
            try {
                new window.QRCode(kutu, {
                    text: adres, width: 168, height: 168,
                    correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : undefined
                });
            } catch (e) { yedek(); }
        } else yedek();
        var k = document.getElementById('kgKod');
        if (k) k.innerHTML = 'Doğrulama kodu <b>' + String(d.dogrulama || '').replace(/[<>&]/g, '') + '</b>' +
            '<small>Telefonunda da bu kod yazmalı; yazmıyorsa onaylama.</small>';
    }

    function qrIzle(d, tamam) {
        var bitis = Date.now() + ((d.omurSn || 120) * 1000);
        var sor;
        try { sor = islev('qrOturumSor'); } catch (e) { qrKapandi('Sunucuya ulaşılamadı.', tamam); return; }
        var mesgul = false;
        qrSorma = setInterval(function () {
            if (mesgul) return;
            if (Date.now() > bitis) { qrKapandi('Karekodun süresi doldu.', tamam, true); return; }
            mesgul = true;
            sor({ oturumId: d.oturumId, gizli: d.gizli }).then(function (c) {
                mesgul = false;
                var v = (c && c.data) || {};
                if (v.durum === 'onayli') {
                    /* Jeton KULLANILMAZ — yalnız kimlik karşılaştırılır. */
                    var gelen = String(v.eposta || '').toLowerCase(), benim = epostam();
                    if (benim && gelen && gelen !== benim) {
                        qrKapandi('Bu onay başka bir hesaptan geldi — işlem açılmadı.', tamam, true);
                        return;
                    }
                    qrDur(); perdeKapat();
                    sonDogrulama = suan(); yanlis = 0; hareketYaz();
                    if (tamam) tamam();
                    return;
                }
                if (v.durum === 'reddedildi') { qrKapandi('İstek telefondan reddedildi.', tamam, true); }
                else if (v.durum === 'suredoldu' || v.durum === 'yok' || v.durum === 'kullanildi') {
                    qrKapandi('Karekod geçersiz.', tamam, true);
                }
            }).catch(function () { mesgul = false; });
        }, 2000);
    }

    /* Telefon yolu tıkandı: nedeni yaz, PIN'i öne çıkar. */
    function qrKapandi(mesaj, tamam, tekrarVer) {
        qrDur();
        var h = document.getElementById('kgHata');
        if (!h) return;                                   /* pencere kapanmış */
        h.textContent = mesaj;
        if (!tekrarVer) {                                 /* sunucu sorunu: bu oturumda bir daha deneme */
            telefonKapali = true;
            try { sessionStorage.setItem('kg_tel_kapali', '1'); } catch (e) { }
        }
        var kutu = document.getElementById('kgQr');
        if (kutu) kutu.innerHTML = '<div class="kg-qrbekle">—</div>';
        var kod = document.getElementById('kgKod'); if (kod) kod.textContent = '';
        var t = document.getElementById('kgTuslar');
        if (t && !document.getElementById('kgPinAna')) {
            var b = document.createElement('button');
            b.className = 'kg-ana'; b.id = 'kgPinAna'; b.textContent = 'PIN ile onayla';
            b.onclick = function () { pinIste(tamam); };
            t.insertBefore(b, t.firstChild);
        }
        if (t && tekrarVer && !document.getElementById('kgQrYeni')) {
            var y = document.createElement('button');
            y.className = 'kg-ikincil'; y.id = 'kgQrYeni'; y.textContent = 'Yeni karekod';
            y.onclick = function () { telefonOnay(tamam); };
            t.appendChild(y);
        }
    }

    /* Duyarlı işlemin kapısı: önce telefon, olmazsa PIN. */
    function dogrulaIste(tamam) {
        if (!DUYARLI_DOGRULAMA) { if (tamam) tamam(); return; }          /* 04.12.2026: kapalı — bkz. baştaki 2 */
        if (telefonKapali) { pinIste(tamam); return; }
        telefonOnay(tamam);
    }

    /* Doğrulama hâlâ geçerli mi?
       – Son doğrulamanın üstünden PIN_TAZE_DK geçmemiş olmalı,
       – ve masadan PIN_BOSTA_DK'dan uzun ayrılınmamış olmalı. */
    function taze() {
        if (!DUYARLI_DOGRULAMA) return true;              /* 04.12.2026: doğrulama kapalı — hiçbir yerde istenmez */
        if (!girisliMi()) return true;                    /* girişsizde koruma yok */
        if (!sonDogrulama) return false;
        if (suan() - sonDogrulama > dk(PIN_TAZE_DK)) return false;
        if (suan() - sonHareket() > dk(PIN_BOSTA_DK)) return false;
        return true;
    }
    function koru(calistir) {
        if (taze()) { calistir(); return true; }
        dogrulaIste(calistir);
        return false;
    }

    /* ---------------- gün: giriş yalnız yapıldığı gün geçerli ----------------
       Telefonda 17.10.2026'dan beri; bilgisayarda ve akıllı tahtada da 03.12.2026'dan beri. */
    function gunMetni(z) {
        var d = new Date(z);
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }
    function bugun() { return gunMetni(suan()); }
    function gunOku() { try { return JSON.parse(localStorage.getItem(GUN_ANAHTAR) || 'null'); } catch (e) { return null; } }
    function gunYaz(uid, giris) {
        var z = giris || suan();
        try { localStorage.setItem(GUN_ANAHTAR, JSON.stringify({ uid: uid, gun: gunMetni(z), giris: z })); } catch (e) { }
    }
    function gunSil() { try { localStorage.removeItem(GUN_ANAHTAR); } catch (e) { } }
    /* Sayfa açıkken: kayıt yoksa (silinmiş) bugün sayılır; gün değişmişse çıkış. Bilgisayarda o an
       çalışılıyorsa önce 60 sn'lik uyarı; telefonda doğrudan (gece yarısı). true: çıkış başladı. */
    function gunDenetle(u) {
        var g = gunOku();
        if (!g || g.uid !== u.uid) { gunYaz(u.uid); return false; }
        if (g.gun === bugun()) return false;
        if (mobilMi() || !sonGercekZ || suan() - sonGercekZ > dk(2)) cik('gun');
        else gunUyariAc();
        return true;
    }

    /* ---------------- saat: boşta kalma ve gün denetimi ---------------- */
    function denetle() {
        if (!girisliMi()) { uyariKapat(); return; }
        if (karar === 'cerceve') { if (ustKoruma()) return; kararVer('gecerli'); }     /* üst sayfa gitti: bu sayfa üstlenir */
        if (karar !== 'gecerli') return;          /* açılış kararı bekleniyor ya da çıkılıyor */
        var u = kullanici();
        if (!u) return;
        if (uygulamaMi()) { uyariKapat(); return; }
        if (gunUyari) return;                     /* «Yeni gün» uyarısı sayıyor */
        if (gunDenetle(u)) return;
        /* telefonda/tablette 40 dakika kuralı yok: gece 00:00'da çıkış */
        if (mobilMi()) { uyariKapat(); return; }
        var gecen = suan() - sonHareket();
        /* süre dolduysa oynayan medya da kurtarmaz (uykudan uyanan cihaz): önce bakılır */
        if (gecen >= dk(BOSTA_DK)) { cik('bosta'); return; }
        if (medyaOynuyor()) { hareketYaz(); gecen = 0; }
        if (gecen >= dk(BOSTA_DK) - UYARI_SN * 1000) uyariAc();
        else if (uyariAcik) uyariKapat();
    }
    setInterval(denetle, 2000);
    /* uykudan/arka plandan dönünce 2 sn beklemeden */
    document.addEventListener('visibilitychange', function () { if (!document.hidden) denetle(); });
    window.addEventListener('pageshow', denetle);
    window.addEventListener('focus', denetle);

    /* ---------------- duyarlı işlemleri sar ---------------- */
    var DUYARLI_SEKME = [0, 1, 2, 3, 11];   /* Öğrenciler · Performans · Sınavlar · Genel Sonuç · Etkinlikler */
    function sar() {
        if (HAFIF) return;                  /* kapının eklediği kopya: yalnız oturum kuralları (03.12.2026) */
        if (typeof window.switchTab === 'function' && !window.switchTab.__kg) {
            var eskiSekme = window.switchTab;
            var yeniSekme = function (idx) {
                var self = this, arg = arguments;
                if (DUYARLI_SEKME.indexOf(parseInt(idx, 10)) >= 0 && !taze()) {
                    dogrulaIste(function () { eskiSekme.apply(self, arg); });
                    return;
                }
                return eskiSekme.apply(self, arg);
            };
            yeniSekme.__kg = 1;
            window.switchTab = yeniSekme;
        }
        if (typeof window.behKaydet === 'function' && !window.behKaydet.__kg) {
            var eskiNot = window.behKaydet;
            var yeniNot = function () {
                var self = this, arg = arguments;
                if (!taze()) { dogrulaIste(function () { eskiNot.apply(self, arg); }); return; }
                return eskiNot.apply(self, arg);
            };
            yeniNot.__kg = 1;
            window.behKaydet = yeniNot;
        }
    }
    sar();
    window.addEventListener('load', sar);
    setTimeout(sar, 1500);
    setTimeout(sar, 4000);

    /* ---------------- giriş anını doğrulama say ---------------- */
    /* GERİ GELEN ESKİ OTURUM (21.10.2026 — öğretmen: "birden fazla akıllı
       tahtada oturum açık kalıyor, 40 dakika dolmasına rağmen başka gün
       açıldığında hâlâ çıkış yapılmadığını görüyorum"). Sayfa açılırken
       tarayıcının sakladığı oturum geri geliyor ve hareket sayacı o anda
       sıfırlanıyordu: tahta kapatılıp ertesi gün açılınca 40 dakika yeniden
       başlıyordu. Şimdi: girişin üstünden 2 dakikadan çok geçmişse (yeni
       giriş değil, saklanan oturum) ve son hareketin — ya da girişin —
       üstünden BOSTA_DK geçmişse oturum açılışta hemen kapanır. Yeni giriş
       (şifre, karekod) etkilenmez; telefon/tablette gece yarısı kuralı sürer.
       03.12.2026: bu denetim artık lastSignInTime'a (hesabın başka cihazdaki girişi de
       onu tazeliyor) ve appState'e (açılışta henüz misafir) bakmıyor — bkz. baştaki 1b. */
    function gunAyni(a, b) { return gunMetni(a) === gunMetni(b); }
    /* Saklanan oturumla açılış: '' sürer · 'gun' · 'bosta' (çıkış nedeni). */
    function acilisDenetle(u) {
        var simdi = suan(), k = gunOku(), mobil = mobilMi();
        if (uygulamaMi()) { gunYaz(u.uid, simdi); return ''; }
        /* AZ ÖNCE GİRİŞ (09.12.2026) — yönetici: "mobil cihazlarda bazen giriş yapıldığı halde 12'den sonra çıkış
           yapılmıştır giriş yapın uyarısı çıkıyor ama zaten giriş yapmışım". Telefon dünden kalan kaydı (gece yarısı sayfa
           kapalıydı, çıkış yazılmadı) taşırken giriş, bu dosya Firebase'i dinlemeye başlamadan yapılınca (sayfa yüklenirken,
           giriş sonrası sayfa yenilenince) ilk olay «saklanan oturum» sanılıyordu: kayıt dünkü → hemen çıkış + uyarı.
           Hesabın son girişi son 2 dakikadaysa ve kayıttan yeniyse bu bir YENİ girişidir. */
        var sonGiris = 0;
        try { sonGiris = Date.parse((u.metadata && u.metadata.lastSignInTime) || '') || 0; } catch (e) { }
        if (k && k.uid === u.uid && sonGiris && Math.abs(simdi - sonGiris) < 2 * 60000 && sonGiris > (+k.giris || 0) + 1000) {
            gunYaz(u.uid, simdi); return '';
        }
        if (k && k.uid === u.uid) {
            if (k.gun !== bugun()) return 'gun';
            if (mobil) return '';
            var son = Math.max(ILK_HAREKET, +k.giris || 0);
            return (simdi - son >= dk(BOSTA_DK)) ? 'bosta' : '';
        }
        /* Bu cihazda bu hesabın giriş kaydı yok: bu sürümden önce açılmış oturum ya da az önce
           kaydı yazamayan bir sayfada yapılmış giriş. Telefonda eskisi gibi bugün sayılır. */
        if (mobil) { gunYaz(u.uid); return ''; }
        var giris = 0;
        try { giris = Date.parse((u.metadata && u.metadata.lastSignInTime) || '') || 0; } catch (e) { }
        if (giris && Math.abs(simdi - giris) < 2 * 60000) { gunYaz(u.uid, simdi); return ''; }          /* az önce giriş */
        if (ILK_HAREKET && simdi - ILK_HAREKET < dk(BOSTA_DK) && gunAyni(ILK_HAREKET, simdi)) {        /* cihaz şu an kullanılıyor */
            gunYaz(u.uid, ILK_HAREKET); return '';
        }
        return (ILK_HAREKET && !gunAyni(ILK_HAREKET, simdi)) ? 'gun' : 'bosta';
    }
    /* GİRİŞ ANINDA KAYIT (09.12.2026): şifre, karekod, Google — başarılı giriş bu cihazın gün kaydını hemen yazar;
       sayfa giriş sonrası yenilense de, bu dosya dinlemeye geç başlasa da dünkü kayıt yeni girişi kapatmaz. */
    function girisSar() {
        try {
            var AP = firebase.auth.Auth && firebase.auth.Auth.prototype;
            if (!AP) return;
            ['signInWithEmailAndPassword', 'signInWithCustomToken', 'signInWithPopup', 'signInWithCredential'].forEach(function (ad) {
                var es = AP[ad];
                if (typeof es !== 'function' || es.__kg) return;
                var yeni = function () {
                    var r = es.apply(this, arguments);
                    try {
                        if (r && typeof r.then === 'function') r.then(function (c) {
                            var uu = c && c.user;
                            if (uu && !uu.isAnonymous) {
                                gunYaz(uu.uid);
                                try { sessionStorage.removeItem(NEDEN_ANAHTAR); } catch (e) { }
                                /* 09.12.2026: hesap/cihazlar.js bu girişten ÖNCE konmuş «çıkış yaptır / kaldır» işaretini yok sayar */
                                try { localStorage.setItem('kidef_yeni_giris', JSON.stringify({ uid: uu.uid, z: Date.now() })); } catch (e) { }
                            }
                        }, function () { });
                    } catch (e) { }
                    return r;
                };
                yeni.__kg = true;
                AP[ad] = yeni;
            });
        } catch (e) { }
    }
    var izlemeDeneme = 0;
    function girisiIzle() {
        try {
            if (!window.firebase || !firebase.auth || !firebase.apps || !firebase.apps.length) {
                /* Firebase'i hiç yüklemeyen sayfada boşuna dönmesin: önce sık, sonra seyrek */
                izlemeDeneme++;
                setTimeout(girisiIzle, izlemeDeneme < 50 ? 600 : 5000);
                return;
            }
            var ilk = true, onceki = null;
            var izle = firebase.auth();
            etkin = true;
            try { if (window.KidefGuvenlik) window.KidefGuvenlik.etkin = true; } catch (e) { }
            girisSar();
            izle.onAuthStateChanged(function (u) {
                var ilkOlay = ilk; ilk = false;
                var uid = (u && !u.isAnonymous) ? u.uid : null;
                /* 09.12.2026: giriş yapılmışken çıkış uyarısı ekranda kalmasın (uyarı 15 sn duruyordu; o arada giriş yapılınca da) */
                if (uid) { try { sessionStorage.removeItem(NEDEN_ANAHTAR); var bb = document.getElementById('kgBildirim'); if (bb && bb.parentNode) bb.parentNode.removeChild(bb); } catch (e) { } }
                var yeniGiris = !ilkOlay && !!uid && uid !== onceki;          /* sayfa açıkken giriş (bu ya da başka sekme) */
                onceki = uid;
                if (!uid) {
                    kararVer('bos');
                    sonDogrulama = 0; uyariKapat(); gunSil();
                    nedenBildir();
                    return;
                }
                /* 04.12.2026: PIN kalktı — bu cihazda saklı PIN özeti silinir */
                if (!DUYARLI_DOGRULAMA) { try { localStorage.removeItem(pinAnahtar(uid)); } catch (e) { } }
                if (yeniGiris) {
                    /* bu cihazda giriş: günü ve anı yazılır */
                    gunYaz(uid);
                    cikiliyor = 0;
                    kararVer('gecerli');
                    sonDogrulama = suan(); yanlis = 0; hareketYaz();
                    return;
                }
                if (!ilkOlay) return;
                /* saklanan oturumla açılış */
                if (ustKoruma()) { kararVer('cerceve'); hareketYaz(); return; }
                var neden = acilisDenetle(u);
                if (neden) {
                    try { console.info('Oturum güvenliği: eski oturum kapatıldı (' + (neden === 'gun' ? 'başka gün' : 'hareketsizlik') + ').'); } catch (e) { }
                    cik(neden); return;
                }
                kararVer('gecerli');
                sonDogrulama = suan(); yanlis = 0; hareketYaz();
            });
        } catch (e) { setTimeout(girisiIzle, 800); }
    }
    girisiIzle();

    /* ---------------- dışa açılan yüz ---------------- */
    window.KidefGuvenlik = {
        koru: koru,            /* KidefGuvenlik.koru(function(){ ...duyarlı iş... }) */
        taze: taze,
        dogrula: dogrulaIste,  /* asıl kapı: telefon onayı, yedeği PIN */
        telefonOnay: telefonOnay,
        pinIste: pinIste,
        pinKur: pinKur,
        pinVarMi: pinVarMi,
        cik: cik,
        ayar: function (o) {
            if (!o) return { BOSTA_DK: BOSTA_DK, UYARI_SN: UYARI_SN, PIN_TAZE_DK: PIN_TAZE_DK, PIN_BOSTA_DK: PIN_BOSTA_DK };
            if (o.BOSTA_DK) BOSTA_DK = o.BOSTA_DK;
            if (o.UYARI_SN) UYARI_SN = o.UYARI_SN;
            if (o.PIN_TAZE_DK) PIN_TAZE_DK = o.PIN_TAZE_DK;
            if (o.PIN_BOSTA_DK) PIN_BOSTA_DK = o.PIN_BOSTA_DK;
            return true;
        },
        _hareketYaz: hareketYaz,
        _sonHareket: sonHareket,
        /* 03.12.2026: açılış kararı (hesap/cihazlar.js kayıt yazmadan önce bakar; çerçevedeki kopya da) */
        karar: karar,
        etkin: etkin,
        hafif: HAFIF,
        _ilk: ILK_HAREKET,
        _kayit: gunOku,
        _denetle: denetle
    };
})();
