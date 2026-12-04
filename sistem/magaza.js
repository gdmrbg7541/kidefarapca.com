/* =====================================================================
   KİDEF · MAĞAZA                                          (sistem/magaza.js)
   ---------------------------------------------------------------------
   Öğretmen (02.12.2026): "mağaza diye bi şey ekleyelim, bi kartla açılsın,
   şimdilik elimde kidefarapça 1. baskı kitabı var, ücreti kargo dahil
   300 tl, ilerde başka şeyler de ekleyeceğim".
   Seçimleri: ödeme IBAN'a havale · giriş yapan herkes sipariş verir ·
   ana sayfada ayrı «Mağaza» bölümü · ürün resmi 1. baskının kapağı.

   NE YAPAR
   · Ana sayfadaki #magaza bölümü bir raf: her ürün bir kart (kapak, ad,
     fiyat, «kargo dahil», «Sipariş ver»). Karta basınca Mağaza penceresi.
   · Pencere › Ürün: kapak, ayrıntılar, adet, teslimat bilgisi (ad soyad,
     telefon, il, ilçe, açık adres, not), HAVALE/EFT (IBAN, alıcı, tutar,
     açıklamaya yazılacak sipariş kodu) → «Ödemeyi yaptım, siparişi gönder».
     Girişsiz ziyaretçi ürünü görür, sipariş için giriş yapar (girişten
     sonra pencere kendiliğinden yeniden açılır).
   · Pencere › Siparişlerim: kendi siparişleri, durumu, kargo takip no.
   · Pencere › Yönetim (yalnız yönetici): siparişler (Ödeme geldi →
     Kargoya verildi (firma + takip no) → Teslim edildi; İptal) ve ürünler
     (ad, açıklama, fiyat, kargo dahil, resim, Satışta / Tükendi / Gizli,
     sıra; yeni ürün). Her adımda alıcıya Mesajlar'dan haber gider.

   VERİ (Firestore kuralı DEĞİŞMEZ)
   · ayarlar/magaza            {urunler:[…], guncelleme}  herkes okur, yönetici yazar
                               (belge yoksa aşağıdaki VARSAYILAN ürün)
   · siparisler, tur:'magaza'  {uid, email, name, phone, kod, urunId, urunAd, adet,
                               birimFiyat, tutar, kargoDahil, alici:{adSoyad, telefon, il,
                               ilce, adres}, not, odeme:'havale', durum, gecmis:[{d,t}],
                               kargo:{firma, takipNo}, iptalNeden, createdAt, guncelleme}
                               durum: bekliyor · onaylandi · kargoda · teslim · iptal.
                               'status' alanı YOK (paket siparişlerinin onay listesine
                               — hesap/teacher-admin.js, status=='pending' — düşmesin);
                               hesap/destek.js yalnız tur:'destek'i sayar.
   · mesajlar                  yeni siparişte alıcıdan yöneticiye, durum değişince
                               yöneticiden alıcıya (kategori 'Mağaza').
   VİTRİN (03.12.2026) — öğretmen: "mağaza kategorisini gerçek bi mağaza gibi tasarla".
   · Ana sayfa: afiş (yüzen ürün kapakları), güven şeridi, kategori çipleri (Kitaplar · Oyun & Kartlar ·
     Sınıf Materyalleri; yalnız ürünü olan görünür), ürün kartları (rozet: Yeni / Tükendi / Kargo dahil,
     «sepete ekle» tuşu), Sepetim / Siparişlerim / Yönetim.
   · Pencere: Vitrin › Ürün sayfası (adet, Sepete ekle, Hemen al, «Bunlara da göz at») › Sepet (bu
     tarayıcıda, localStorage kidefMagazaSepet) › Teslimat ve ödeme › Onay. Siparişlerim adım çizgisiyle.
   · Siparişe kalemler:[{urunId, ad, adet, birimFiyat, tutar, kargoDahil}] yazılır; eski tek ürün alanları
     (urunId, urunAd = kalemlerin özeti, adet = toplam adet, tutar) da yazılır. Ürüne kategori ve yeni alanları.
   IBAN ve alıcı adı bu dosyada YAZILI DEĞİL: hesap/checkout.js'teki copyIban /
   openCheckoutFlow'dan okunur (hesap/destek.js ile aynı yol).
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefMagaza) return;

    var BOLUM_ID = 'magaza', RAF_ID = 'mgzRaf', ORT_ID = 'mgzOrt';
    var ONBELLEK = 'kidefMagazaKatalog';
    var ALICI_ANAHTAR = 'kidefMagazaAlici_';
    var EN_COK_ADET = 10;
    var KARGO = ['Aras Kargo', 'Yurtiçi Kargo', 'MNG Kargo', 'PTT Kargo', 'Sürat Kargo', 'HepsiJET', 'Kolay Gelsin', 'Diğer'];
    var DURUM = {
        bekliyor: { ad: 'Ödeme kontrol ediliyor', s: 'sari' },
        onaylandi: { ad: 'Ödeme onaylandı · hazırlanıyor', s: 'mavi' },
        kargoda: { ad: 'Kargoda', s: 'mor' },
        teslim: { ad: 'Teslim edildi', s: 'yesil' },
        iptal: { ad: 'İptal edildi', s: 'gri' }
    };
    /* ilk ürün (yönetici Mağaza › Yönetim › Ürünler'den değiştirir; o zaman ayarlar/magaza geçerli olur) */
    var VARSAYILAN = [{
        id: 'kidef-arapca-1-baski',
        ad: 'Kidef Arapça · 1. Baskı',
        kisa: 'Basılı kitap · 164 sayfa · renkli',
        ayrinti: ['Sarf-nahiv rehberi', 'İmla, tercüme ve tahlil çalışmaları', 'Kitaba bağlı ücretsiz konu anlatım videoları'],
        fiyat: 300, kargoDahil: true,
        resim: 'sistem/magaza/kidef-arapca-1-baski.webp',
        durum: 'satista', sira: 1
    }];

    /* ------------------------------------------------------------------ YARDIMCILAR */
    function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function db() { try { return (window.firebase && firebase.apps && firebase.apps.length) ? firebase.firestore() : null; } catch (e) { return null; } }
    function sunucu() { return firebase.firestore.FieldValue.serverTimestamp(); }
    function ben() { try { var u = firebase.auth().currentUser; return (u && !u.isAnonymous) ? u : null; } catch (e) { return null; } }
    /* appState 'let' ile tanımlı: window.appState YOK, çıplak adla okunur */
    function durum(ad) { try { return (typeof appState !== 'undefined' && appState) ? appState[ad] : undefined; } catch (e) { return undefined; } }
    function rol() { return durum('userRole') || ''; }
    function yonetici() { return !!ben() && rol() === 'admin'; }
    /* DESTEKÇİ İNDİRİMİ (04.12.2026) — yönetici: "gönüllü en az 500 tl olsun bi dönemlik sabit şekilde, daha fazla
       gönderilirse daha fazla ayrıcalık sahibi olsun" (seçim: Mağazada indirim). Bir seferde 1000 TL destek olan öğrenciye
       %10, 1500 TL ve üstüne %20; o desteğin kapsadığı dönemler boyunca. Oranı hesap/destek.js yazar (localStorage
       kidefDestekDurum.ogr.indirim / indirimBit; kural eki yayındaysa ogrDestek/{uid}'den). Siparişe araToplam ve
       indirim:{oran, tutar, kaynak:'ogrDestek'} yazılır, tutar indirimli; yönetici «Ödeme geldi» derken öğrencinin hakkı
       KidefDestek.ogrIndirimBul ile (yöneticinin destek defterinden) denetlenir, tutmazsa sorulur. */
    function ogrIndirim() {
        var u = ben(), r = rol();
        if (!u || (r && r !== 'student')) return 0;                   /* rol henüz belli değilse bu hesabın yazılı durumu */
        try {
            var d = JSON.parse(localStorage.getItem('kidefDestekDurum') || 'null'), o = (d && d.uid === u.uid && d.rol === 'student') ? d.ogr : null;
            if (o && o.acik && +o.indirim > 0 && +o.indirimBit > Date.now()) return Math.min(50, Math.round(+o.indirim));
        } catch (e) { }
        return 0;
    }
    function indirimHesap(ara) { var o = ogrIndirim(), t = o ? Math.round(ara * o / 100) : 0; return { oran: o, tutar: t, toplam: ara - t }; }
    function indirimSatiri(I) {
        return I && I.oran ? '<div class="mgz-ozet-satir"><span>Destekçi indirimi (%' + I.oran + ')</span><b style="color:#0E7C66">−' +
            esc(tl(I.tutar)) + '</b></div>' : '';
    }
    function tl(n) { return Math.round(+n || 0).toLocaleString('tr-TR') + ' TL'; }
    function hataYaz(e) { return String((e && (e.code || e.message)) || e || 'bilinmeyen hata'); }
    function tarihAl(t) {
        try {
            if (!t) return null;
            if (typeof t.toDate === 'function') return t.toDate();
            if (typeof t.seconds === 'number') return new Date(t.seconds * 1000);
            var d = new Date(t); return isNaN(d) ? null : d;
        } catch (e) { return null; }
    }
    function tarihYaz(t) {
        var d = tarihAl(t); if (!d) return '';
        var iki = function (n) { return (n < 10 ? '0' : '') + n; };
        return iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + iki(d.getHours()) + ':' + iki(d.getMinutes());
    }
    function kodUret() {
        var H = 'ABCDEFGHJKLMNPRSTUVYZ23456789', s = '', r = [];
        try { r = Array.prototype.slice.call(crypto.getRandomValues(new Uint8Array(4))); } catch (e) { }
        for (var i = 0; i < 4; i++) s += H.charAt((r.length ? r[i] : Math.floor(Math.random() * 256)) % H.length);
        return 'KM-' + s;
    }
    /* IBAN ve alıcı adı ödeme sayfasından (hesap/checkout.js) okunur — hesap/destek.js ile aynı */
    function alici() {
        var iban = '', ad = '';
        try { var m = String(window.copyIban || '').match(/TR[\d ]{20,40}\d/); if (m) iban = m[0].replace(/\s+/g, ' ').trim(); } catch (e) { }
        try { var m2 = String(window.openCheckoutFlow || '').match(/Ad Soyad:\s*([^<"`]+)</); if (m2) ad = m2[1].trim(); } catch (e) { }
        return { iban: iban, ad: ad };
    }
    function kopyala(metin, tus) {
        var bitti = function () {
            if (!tus) return;
            var eski = tus.getAttribute('data-ad') || tus.textContent;
            tus.setAttribute('data-ad', eski); tus.textContent = 'Kopyalandı';
            setTimeout(function () { tus.textContent = eski; }, 1400);
        };
        var yedek = function () {
            try {
                var t = document.createElement('textarea');
                t.value = metin; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; t.style.top = '0';
                document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
            } catch (e) { }
            bitti();
        };
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(metin).then(bitti, yedek); return; }
        } catch (e) { }
        yedek();
    }
    function telefonDuzen(v) {
        var d = String(v || '').replace(/\D/g, '');
        if (d.length === 12 && d.indexOf('90') === 0) d = d.slice(2);
        if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
        if (d.length !== 10 || !/^[2-5]/.test(d)) return '';
        return '0' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 8) + ' ' + d.slice(8);
    }

    /* ------------------------------------------------------------------ SVG (emoji yok) */
    var SVG = {
        dukkan: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 26h44v28a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#FFF6EC" stroke="#D35400" stroke-width="2.6"/>' +
            '<path class="mgz-tente" d="M8 14h48l-3 12a6 6 0 0 1-11 1 6 6 0 0 1-11 0 6 6 0 0 1-11 0 6 6 0 0 1-11-1z" fill="#16A085" stroke="#0E7C66" stroke-width="2.2" stroke-linejoin="round"/>' +
            '<path d="M19.3 14l-2.3 13M30.7 14l-.6 13M41.7 14l1.4 13" stroke="#fff" stroke-width="2.6" opacity=".85"/>' +
            '<rect x="16" y="34" width="13" height="23" rx="1.5" fill="#F2B705" stroke="#D35400" stroke-width="2.2"/>' +
            '<g class="mgz-kitap"><rect x="34" y="34" width="14" height="17" rx="1.8" fill="#F2B705" stroke="#2c3e50" stroke-width="2"/>' +
            '<path d="M37.5 39h7M37.5 43h5" stroke="#2c3e50" stroke-width="1.8" stroke-linecap="round"/></g></svg>',
        canta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
            '<path d="M9 10V7a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        tik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        kamyon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3.2v2.8h-7z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>' +
            '<circle cx="7" cy="17" r="1.9" fill="#fff" stroke="currentColor" stroke-width="1.9"/><circle cx="17" cy="17" r="1.9" fill="#fff" stroke="currentColor" stroke-width="1.9"/></svg>',
        liste: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5h12M8 12h12M8 17.5h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
            '<circle cx="4" cy="6.5" r="1.4" fill="currentColor"/><circle cx="4" cy="12" r="1.4" fill="currentColor"/><circle cx="4" cy="17.5" r="1.4" fill="currentColor"/></svg>',
        disli: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" fill="none" stroke="currentColor" stroke-width="2"/>' +
            '<path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        kopya: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/>' +
            '<path d="M16 8V5.8A1.8 1.8 0 0 0 14.2 4H5.8A1.8 1.8 0 0 0 4 5.8v8.4A1.8 1.8 0 0 0 5.8 16H8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
        kitapYok: '<svg viewBox="0 0 60 84" aria-hidden="true"><rect x="3" y="3" width="54" height="78" rx="4" fill="#FDF2D0" stroke="#E0B84A" stroke-width="3"/>' +
            '<path d="M14 26h32M14 34h24M14 42h28" stroke="#E0B84A" stroke-width="3" stroke-linecap="round"/></svg>'
    };

    /* MAĞAZA VİTRİNİ (03.12.2026) için ek simgeler */
    SVG.sepet = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.1 10.6a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 8H6.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="9.5" cy="19.6" r="1.6" fill="currentColor"/><circle cx="17.2" cy="19.6" r="1.6" fill="currentColor"/></svg>';
    SVG.sepetArti = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.1 10.6a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2L21 8H6.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="9.5" cy="19.6" r="1.6" fill="currentColor"/><circle cx="17.2" cy="19.6" r="1.6" fill="currentColor"/><path d="M13.3 8.6v4.6M11 10.9h4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    SVG.cop = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.5 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    SVG.kalkan = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.2c0 4.6-3 8.2-7 9.8-4-1.6-7-5.2-7-9.8V6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M8.8 12.2l2.2 2.2 4.4-4.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    SVG.rota = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="6" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/>' +
        '<path d="M8.4 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.4 2.6"/></svg>';
    SVG.el = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12.5V5.8a1.4 1.4 0 0 1 2.8 0V11M10.8 10.6V4.4a1.4 1.4 0 0 1 2.8 0v6.2M13.6 10.6V5.4a1.4 1.4 0 0 1 2.8 0v6.4M16.4 11.2V8.4a1.4 1.4 0 0 1 2.8 0V14a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.9-2.6L4 15a1.5 1.5 0 0 1 2.3-1.9L8 14.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    SVG.ileri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    SVG.geri = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    SVG.vitrin = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.5L5 4.5h14l1.5 5a2.6 2.6 0 0 1-5.1.6 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-1.9-.6z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<path d="M5 11.5V20h14v-8.5M10 20v-5h4v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
    SVG.kart = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M6.5 15h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

    /* ------------------------------------------------------------------ ÜRÜNLER */
    /* kategoriler: vitrindeki süzgeç çipleri (yalnız ürünü olan kategori görünür) */
    var KATEGORI = [
        { k: 'kitap', ad: 'Kitaplar' },
        { k: 'oyun', ad: 'Oyun & Kartlar' },
        { k: 'materyal', ad: 'Sınıf Materyalleri' }
    ];
    function katAd(k) { for (var i = 0; i < KATEGORI.length; i++) if (KATEGORI[i].k === k) return KATEGORI[i].ad; return 'Ürün'; }
    function resimGuvenli(r) {
        r = String(r || '').trim();
        if (/^https:\/\/[^\s"'<>]+$/i.test(r)) return r;
        if (/^[\w\-./%]+$/.test(r) && r.indexOf('..') < 0 && !/^\//.test(r)) return r;
        return '';
    }
    function urunDuzen(u, i) {
        u = u || {};
        var f = Math.round(+u.fiyat || 0);
        var ay = Array.isArray(u.ayrinti) ? u.ayrinti : String(u.ayrinti || '').split('\n');
        var kat = String(u.kategori || '');
        var k = false; KATEGORI.forEach(function (x) { if (x.k === kat) k = true; });
        return {
            id: (String(u.id || '').replace(/[^\w-]/g, '').slice(0, 40)) || ('u' + (i + 1)),
            ad: String(u.ad || '').trim().slice(0, 80),
            kisa: String(u.kisa || '').trim().slice(0, 120),
            ayrinti: ay.map(function (x) { return String(x || '').trim().slice(0, 140); }).filter(Boolean).slice(0, 8),
            fiyat: f > 0 ? f : 0,
            kargoDahil: u.kargoDahil !== false,
            resim: resimGuvenli(u.resim),
            durum: (u.durum === 'tukendi' || u.durum === 'gizli') ? u.durum : 'satista',
            kategori: k ? kat : 'kitap',
            yeni: !!u.yeni,
            sira: isFinite(+u.sira) && +u.sira ? +u.sira : (i + 1)
        };
    }
    var _katalog = null;          /* ayarlar/magaza'dan; null → önbellek ya da VARSAYILAN */
    function onbellekOku() {
        try { var v = JSON.parse(localStorage.getItem(ONBELLEK) || 'null'); if (v && Array.isArray(v.urunler)) return v.urunler.map(urunDuzen); } catch (e) { }
        return null;
    }
    function urunler() {
        return (_katalog || onbellekOku() || VARSAYILAN.map(urunDuzen)).slice()
            .sort(function (a, b) { return (a.sira - b.sira) || (a.ad < b.ad ? -1 : 1); });
    }
    function gorunenUrunler() { return urunler().filter(function (u) { return u.durum !== 'gizli' || yonetici(); }); }
    function urunBul(id) { var L = urunler(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
    function katalogYukle() {
        var d = db();
        if (!d) return Promise.resolve(urunler());
        return d.collection('ayarlar').doc('magaza').get().then(function (s) {
            var v = (s && s.exists) ? (s.data() || {}) : null;
            if (v && Array.isArray(v.urunler)) {
                _katalog = v.urunler.map(urunDuzen);
                try { localStorage.setItem(ONBELLEK, JSON.stringify({ urunler: _katalog, t: Date.now() })); } catch (e) { }
            } else {
                _katalog = null;
                try { localStorage.removeItem(ONBELLEK); } catch (e) { }
            }
            return urunler();
        }, function () { return urunler(); });
    }

    /* ------------------------------------------------------------------ SEPET (bu tarayıcıda) */
    var SEPET_ANAHTAR = 'kidefMagazaSepet';
    function sepetHam() {
        try { var v = JSON.parse(localStorage.getItem(SEPET_ANAHTAR) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    }
    function sepetYaz(L) { try { localStorage.setItem(SEPET_ANAHTAR, JSON.stringify(L)); } catch (e) { } }
    /* satıştaki ürünler; adet 1–10 */
    function sepet() {
        var L = [];
        sepetHam().forEach(function (x) {
            var u = x && urunBul(x.id);
            if (!u || u.durum !== 'satista') return;
            var a = Math.max(1, Math.min(EN_COK_ADET, Math.round(+x.adet || 1)));
            L.push({ u: u, adet: a, tutar: a * u.fiyat });
        });
        return L;
    }
    function sepetSayi() { return sepet().reduce(function (t, x) { return t + x.adet; }, 0); }
    function sepetToplam() { return sepet().reduce(function (t, x) { return t + x.tutar; }, 0); }
    function sepeteEkle(id, adet) {
        var u = urunBul(id); if (!u || u.durum !== 'satista') return false;
        var L = sepetHam(), var_ = false;
        L.forEach(function (x) { if (x.id === id) { x.adet = Math.min(EN_COK_ADET, (+x.adet || 1) + (adet || 1)); var_ = true; } });
        if (!var_) L.push({ id: id, adet: Math.min(EN_COK_ADET, adet || 1) });
        sepetYaz(L);
        return true;
    }
    function sepetAdet(id, adet) {
        var L = sepetHam().map(function (x) { if (x.id === id) x.adet = Math.max(1, Math.min(EN_COK_ADET, adet)); return x; });
        sepetYaz(L);
    }
    function sepettenCikar(id) { sepetYaz(sepetHam().filter(function (x) { return x.id !== id; })); }

    /* ------------------------------------------------------------------ BİÇİM */
    function stilKur() {
        if (document.getElementById('mgzStil')) return;
        var s = document.createElement('style');
        s.id = 'mgzStil';
        s.textContent = [
            '#magaza .kbas .mgz-tente, #mgzKutu .mgz-logo .mgz-tente{ transform-box:view-box; transform-origin:32px 14px; animation:mgzTente 4.5s ease-in-out infinite; }',
            '#magaza .kbas .mgz-kitap{ transform-box:view-box; transform-origin:41px 51px; animation:mgzKitap 4.5s ease-in-out infinite; }',
            '@keyframes mgzTente{ 0%,100%{ transform:scaleY(1); } 50%{ transform:scaleY(1.06); } }',
            '@keyframes mgzKitap{ 0%,70%,100%{ transform:rotate(0); } 80%{ transform:rotate(-7deg); } 90%{ transform:rotate(4deg); } }',
            '@keyframes mgzSuz{ 0%,100%{ transform:translateY(0) rotate(var(--r,0deg)); } 50%{ transform:translateY(-7px) rotate(var(--r,0deg)); } }',
            '@keyframes mgzZip{ 0%{ transform:scale(1); } 40%{ transform:scale(1.28); } 100%{ transform:scale(1); } }',
            '@keyframes mgzGel{ from{ opacity:0; transform:translateY(14px); } to{ opacity:1; transform:none; } }',

            /* ---------- ortak parçalar (vitrin hem ana sayfada hem pencerede) ---------- */
            '.mgz-v{ color:#22313F; }',
            '.mgz-v .mgz-tus, #mgzKutu .mgz-tus{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px;',
            '  padding:9px 18px; border-radius:12px; border:1.5px solid #DCE3EA; background:#fff; color:#22313F; font-weight:800; font-size:.95rem; line-height:1.15;',
            '  transition:background .2s, border-color .2s, transform .15s; box-sizing:border-box; text-decoration:none; }',
            '.mgz-v .mgz-tus svg, #mgzKutu .mgz-tus svg{ width:19px; height:19px; flex:0 0 auto; }',
            '.mgz-v .mgz-tus:active, #mgzKutu .mgz-tus:active{ transform:scale(.97); }',
            '.mgz-v .mgz-tus.ana, #mgzKutu .mgz-tus.ana{ background:#E8590C; border-color:#E8590C; color:#fff; box-shadow:0 6px 14px rgba(232,89,12,.28); }',
            '.mgz-v .mgz-tus.yesil, #mgzKutu .mgz-tus.yesil{ background:#0E7C66; border-color:#0E7C66; color:#fff; }',
            '.mgz-v .mgz-tus.saydam{ background:rgba(255,255,255,.14); border-color:rgba(255,255,255,.55); color:#fff; }',
            '#mgzKutu .mgz-tus.ana:disabled, #mgzKutu .mgz-tus:disabled{ opacity:.55; cursor:default; box-shadow:none; }',
            '#mgzKutu .mgz-tus.kucuk{ min-height:36px; padding:5px 11px; font-size:.85rem; border-radius:10px; }',
            '#mgzKutu .mgz-tus.uyari{ color:#C0392B; border-color:#F2C4BE; }',
            '#mgzKutu .mgz-tus.genis, .mgz-v .mgz-tus.genis{ width:100%; }',
            '.mgz-say{ display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:22px; padding:0 6px; border-radius:999px; background:#E8590C;',
            '  color:#fff; font-size:.78rem; font-weight:800; line-height:1; box-sizing:border-box; }',
            '.mgz-say.zip{ animation:mgzZip .5s ease; }',

            /* üst şerit (vitrin afişi) */
            '.mgz-afis{ position:relative; overflow:hidden; border-radius:20px; padding:26px 28px; display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:18px;',
            '  align-items:center; color:#fff; background:radial-gradient(120% 140% at 0% 0%, #13967C 0%, #0E7C66 45%, #0B5E4E 100%); box-shadow:0 14px 34px rgba(14,124,102,.28); }',
            '.mgz-afis::before{ content:""; position:absolute; inset:0; pointer-events:none; opacity:.13;',
            '  background-image:radial-gradient(circle at 2px 2px, #fff 1.4px, transparent 1.6px); background-size:22px 22px; }',
            '.mgz-afis-tente{ position:absolute; left:0; right:0; top:0; height:16px; pointer-events:none;',
            '  background:repeating-linear-gradient(90deg, #F2B705 0 34px, #fff 34px 68px); clip-path:polygon(0 0,100% 0,100% 55%,97% 100%,94% 55%,91% 100%,88% 55%,85% 100%,82% 55%,79% 100%,76% 55%,73% 100%,70% 55%,67% 100%,64% 55%,61% 100%,58% 55%,55% 100%,52% 55%,49% 100%,46% 55%,43% 100%,40% 55%,37% 100%,34% 55%,31% 100%,28% 55%,25% 100%,22% 55%,19% 100%,16% 55%,13% 100%,10% 55%,7% 100%,4% 55%,1% 100%,0 55%); opacity:.95; }',
            '.mgz-afis-sol{ position:relative; z-index:1; padding-top:8px; }',
            '.mgz-ust-yazi{ display:inline-flex; align-items:center; gap:8px; font-size:.78rem; font-weight:800; letter-spacing:.14em; text-transform:uppercase;',
            '  background:rgba(255,255,255,.16); border:1px solid rgba(255,255,255,.35); padding:5px 12px; border-radius:999px; }',
            '.mgz-ust-yazi i{ width:8px; height:8px; border-radius:50%; background:#F2B705; box-shadow:0 0 0 4px rgba(242,183,5,.25); }',
            '.mgz-afis h3{ margin:12px 0 6px; font-size:clamp(1.5rem, 2.6vw, 2.15rem); line-height:1.12; font-weight:800; color:#fff; letter-spacing:-.01em; }',
            '.mgz-afis h3 em{ font-style:normal; color:#FFD56B; }',
            '.mgz-afis p{ margin:0 0 16px; color:rgba(255,255,255,.88); font-size:1rem; line-height:1.5; max-width:46ch; }',
            '.mgz-afis-tuslar{ display:flex; gap:10px; flex-wrap:wrap; }',
            '.mgz-afis-sag{ position:relative; z-index:1; height:210px; }',
            '.mgz-afis-sag .mgz-yuzen{ position:absolute; width:118px; aspect-ratio:7/10; border-radius:4px 10px 10px 4px; overflow:hidden; background:#fff;',
            '  box-shadow:0 16px 30px rgba(0,0,0,.30), inset 4px 0 0 rgba(0,0,0,.10); animation:mgzSuz 5s ease-in-out infinite; }',
            '.mgz-afis-sag .mgz-yuzen img{ width:100%; height:100%; object-fit:cover; display:block; }',
            '.mgz-afis-sag .mgz-yuzen:nth-child(1){ left:50%; top:10px; margin-left:-59px; z-index:3; --r:0deg; width:132px; margin-left:-66px; }',
            '.mgz-afis-sag .mgz-yuzen:nth-child(2){ left:12%; top:34px; z-index:2; --r:-9deg; animation-delay:-1.6s; }',
            '.mgz-afis-sag .mgz-yuzen:nth-child(3){ right:12%; top:34px; z-index:2; --r:9deg; animation-delay:-3.2s; }',
            '.mgz-afis-sag .mgz-yuzen:nth-child(4){ left:0; top:70px; z-index:1; --r:-16deg; animation-delay:-2.4s; width:96px; }',
            '.mgz-afis-sag .mgz-yuzen:nth-child(5){ right:0; top:70px; z-index:1; --r:16deg; animation-delay:-.8s; width:96px; }',

            /* güven şeridi */
            '.mgz-guven{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); gap:10px; margin:14px 0 0; }',
            '.mgz-guven > div{ display:flex; align-items:center; gap:10px; background:#fff; border:1px solid #E7EDF3; border-radius:14px; padding:10px 12px;',
            '  box-shadow:0 2px 8px rgba(16,42,67,.05); }',
            '.mgz-guven .mgz-gi{ width:40px; height:40px; border-radius:12px; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; }',
            '.mgz-guven .mgz-gi svg{ width:22px; height:22px; }',
            '.mgz-guven b{ display:block; font-size:.9rem; line-height:1.2; }',
            '.mgz-guven small{ display:block; color:#6B7785; font-size:.78rem; line-height:1.3; margin-top:2px; }',

            /* araç çubuğu: kategori çipleri + sepet */
            '.mgz-arac{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin:18px 0 12px; }',
            '.mgz-cipler{ display:flex; gap:8px; flex-wrap:wrap; }',
            '.mgz-cipler button{ font-family:inherit; cursor:pointer; min-height:40px; padding:6px 15px; border-radius:999px; border:1.5px solid #DCE3EA; background:#fff;',
            '  color:#4A5866; font-weight:800; font-size:.9rem; display:inline-flex; align-items:center; gap:7px; }',
            '.mgz-cipler button span{ color:#9AA6B2; font-weight:700; }',
            '.mgz-cipler button.aktif{ background:#22313F; border-color:#22313F; color:#fff; }',
            '.mgz-cipler button.aktif span{ color:rgba(255,255,255,.65); }',
            '.mgz-arac-sag{ margin-inline-start:auto; display:flex; gap:8px; flex-wrap:wrap; }',
            '.mgz-cip{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; gap:7px; min-height:42px; padding:6px 14px; border-radius:999px;',
            '  border:1.5px solid #DCE3EA; background:#fff; color:#22313F; font-weight:800; font-size:.9rem; }',
            '.mgz-cip svg{ width:19px; height:19px; }',
            '.mgz-cip.sepet{ background:#FFF4EC; border-color:#F8C9A8; color:#B4440A; }',

            /* ürün ızgarası ve kart */
            '.mgz-urunler{ display:grid; grid-template-columns:repeat(auto-fill, minmax(214px, 1fr)); gap:18px; }',
            '.mgz-kart{ position:relative; display:flex; flex-direction:column; background:#fff; border:1px solid #E7EDF3; border-radius:18px; overflow:hidden;',
            '  box-shadow:0 4px 14px rgba(16,42,67,.07); transition:transform .25s, box-shadow .25s; animation:mgzGel .45s ease backwards; }',
            '.mgz-kart:nth-child(2){ animation-delay:.05s } .mgz-kart:nth-child(3){ animation-delay:.1s } .mgz-kart:nth-child(4){ animation-delay:.15s } .mgz-kart:nth-child(5){ animation-delay:.2s }',
            '@media (hover:hover){ .mgz-kart:hover{ transform:translateY(-5px); box-shadow:0 18px 34px rgba(16,42,67,.14); }',
            '  .mgz-kart:hover .mgz-vitrin-resim .mgz-kapak{ transform:translateY(-4px) rotate(-1.5deg); } }',
            '.mgz-kart.tukendi .mgz-vitrin-resim .mgz-kapak{ filter:grayscale(.75); opacity:.75; }',
            '.mgz-kart.gizli{ outline:2px dashed #95A5A6; outline-offset:-2px; }',
            '.mgz-vitrin-resim{ font-family:inherit; cursor:pointer; border:0; display:flex; align-items:center; justify-content:center; padding:46px 18px 18px; position:relative;',
            '  background:linear-gradient(160deg, var(--zemin1,#FFF7E6), var(--zemin2,#FDEBC8)); min-height:240px; width:100%; box-sizing:border-box; }',
            '.mgz-kart[data-kat="oyun"] .mgz-vitrin-resim{ --zemin1:#EAF7FF; --zemin2:#D5ECFB; }',
            '.mgz-kart[data-kat="materyal"] .mgz-vitrin-resim{ --zemin1:#F2EEFE; --zemin2:#E3DAFB; }',
            '.mgz-kapak{ display:block; width:100%; max-width:150px; aspect-ratio:7/10; border-radius:3px 9px 9px 3px; overflow:hidden; background:#F5F7FA;',
            '  box-shadow:inset 5px 0 0 rgba(0,0,0,.10), 0 10px 20px rgba(60,40,10,.22); transition:transform .3s; }',
            '.mgz-kapak img, .mgz-kapak svg{ width:100%; height:100%; object-fit:cover; display:block; }',
            '.mgz-rozetler{ position:absolute; top:12px; left:12px; right:12px; display:flex; justify-content:space-between; gap:6px; pointer-events:none; }',
            '.mgz-rozet{ display:inline-flex; align-items:center; gap:5px; font-size:.72rem; font-weight:800; letter-spacing:.04em; text-transform:uppercase;',
            '  padding:4px 9px; border-radius:999px; background:#fff; color:#0E7C66; box-shadow:0 2px 6px rgba(0,0,0,.10); }',
            '.mgz-rozet svg{ width:13px; height:13px; }',
            '.mgz-rozet.yeni{ background:#E8590C; color:#fff; }',
            '.mgz-rozet.tukendi{ background:#22313F; color:#fff; }',
            '.mgz-rozet.gizli{ background:#95A5A6; color:#fff; }',
            '.mgz-kart-govde{ padding:14px 16px 16px; display:flex; flex-direction:column; gap:6px; flex:1 1 auto; }',
            '.mgz-kat{ font-size:.72rem; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:#8C99A6; }',
            '.mgz-kart-ad{ font-family:inherit; cursor:pointer; border:0; background:none; padding:0; text-align:start; color:#22313F; font-weight:800; font-size:1.06rem; line-height:1.25; }',
            '.mgz-kart-kisa{ font-size:.86rem; color:#6B7785; line-height:1.4; margin:0; }',
            '.mgz-kart-alt{ display:flex; align-items:flex-end; justify-content:space-between; gap:8px; margin-top:auto; padding-top:8px; }',
            '.mgz-fiyat{ display:flex; flex-direction:column; line-height:1.1; }',
            '.mgz-fiyat b{ font-size:1.42rem; color:#22313F; font-variant-numeric:tabular-nums; letter-spacing:-.01em; }',
            '.mgz-fiyat small{ color:#0E7C66; font-weight:800; font-size:.75rem; margin-top:3px; }',
            '.mgz-ekle{ font-family:inherit; cursor:pointer; flex:0 0 auto; width:48px; height:48px; border-radius:14px; border:0; background:#E8590C; color:#fff;',
            '  display:inline-flex; align-items:center; justify-content:center; box-shadow:0 6px 14px rgba(232,89,12,.3); transition:transform .15s, background .2s; }',
            '.mgz-ekle svg{ width:24px; height:24px; }',
            '.mgz-ekle:active{ transform:scale(.92); }',
            '.mgz-ekle.oldu{ background:#0E7C66; box-shadow:0 6px 14px rgba(14,124,102,.3); }',
            '.mgz-ekle:disabled{ background:#BFC8D1; box-shadow:none; cursor:default; }',
            '.mgz-bos{ color:#7A8794; padding:18px 6px; }',

            /* bildirim (sepete eklendi) */
            '#mgzBildirim{ position:fixed; left:50%; bottom:22px; transform:translate(-50%, 30px); opacity:0; z-index:100001; pointer-events:none;',
            '  display:flex; align-items:center; gap:12px; background:#22313F; color:#fff; padding:10px 10px 10px 16px; border-radius:16px; box-shadow:0 16px 40px rgba(0,0,0,.3);',
            '  transition:opacity .25s, transform .25s; max-width:calc(100vw - 24px); box-sizing:border-box; font-weight:700; }',
            '#mgzBildirim.acik{ opacity:1; transform:translate(-50%, 0); pointer-events:auto; }',
            '#mgzBildirim .mgz-bi{ width:30px; height:30px; border-radius:50%; background:#0E7C66; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; }',
            '#mgzBildirim .mgz-bi svg{ width:18px; height:18px; }',
            '#mgzBildirim button{ font-family:inherit; cursor:pointer; border:0; border-radius:11px; background:#E8590C; color:#fff; font-weight:800; padding:9px 14px; min-height:40px; }',

            /* ---------- pencere ---------- */
            '#mgzOrt{ position:fixed; inset:0; z-index:100000; background:rgba(15,25,35,.6); display:flex; align-items:center; justify-content:center; padding:16px; }',
            '#mgzKutu{ width:min(1180px, 100%); height:min(92vh, 940px); background:#F6F8FB; border-radius:22px; overflow:hidden; display:flex;',
            '  flex-direction:column; box-shadow:0 30px 80px rgba(0,0,0,.35); color:#22313F; }',
            '#mgzKutu .mgz-bas{ display:flex; align-items:center; gap:14px; padding:10px 12px 10px 16px; background:#fff; border-bottom:1px solid #E7EDF3; flex-wrap:wrap; }',
            '#mgzKutu .mgz-logo{ display:flex; align-items:center; gap:10px; font-family:inherit; cursor:pointer; border:0; background:none; padding:0; color:#22313F; }',
            '#mgzKutu .mgz-logo svg{ width:38px; height:38px; }',
            '#mgzKutu .mgz-logo b{ font-size:1.2rem; letter-spacing:-.01em; }',
            '#mgzKutu .mgz-logo small{ display:block; font-size:.7rem; color:#8C99A6; font-weight:700; letter-spacing:.12em; text-transform:uppercase; text-align:start; }',
            '#mgzKutu .mgz-sekmeler{ display:flex; gap:6px; margin-inline-start:auto; flex-wrap:wrap; }',
            '#mgzKutu .mgz-sekme{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; gap:7px; min-height:42px; padding:6px 14px;',
            '  border-radius:12px; border:1.5px solid transparent; background:transparent; color:#4A5866; font-weight:800; font-size:.92rem; position:relative; }',
            '#mgzKutu .mgz-sekme svg{ width:19px; height:19px; }',
            '#mgzKutu .mgz-sekme.aktif{ background:#EEF6F3; color:#0E7C66; }',
            '#mgzKutu .mgz-sekme.sepet{ border-color:#F8C9A8; background:#FFF4EC; color:#B4440A; }',
            '#mgzKutu .mgz-sekme.sepet.aktif{ background:#E8590C; border-color:#E8590C; color:#fff; }',
            '#mgzKutu .mgz-sekme.sepet.aktif .mgz-say{ background:#fff; color:#E8590C; }',
            '#mgzKutu .mgz-kapat{ font-family:inherit; cursor:pointer; width:44px; height:44px; border-radius:12px; border:1.5px solid #E7EDF3; background:#fff;',
            '  color:#4A5866; font-size:1.6rem; line-height:1; flex:0 0 auto; }',
            '#mgzKutu .mgz-govde{ flex:1 1 auto; overflow:auto; padding:22px; -webkit-overflow-scrolling:touch; }',
            '#mgzKutu .mgz-govde > *{ max-width:1100px; margin-left:auto; margin-right:auto; }',
            '#mgzKutu .mgz-iz{ display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-size:.86rem; color:#8C99A6; margin:0 0 14px; }',
            '#mgzKutu .mgz-iz button{ font-family:inherit; cursor:pointer; border:0; background:none; padding:4px 2px; color:#0E7C66; font-weight:800; font-size:.86rem; }',
            '#mgzKutu .mgz-iz svg{ width:14px; height:14px; }',

            /* ürün sayfası */
            '#mgzKutu .mgz-urun{ display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.05fr); gap:28px; align-items:start; }',
            '#mgzKutu .mgz-sahne{ position:sticky; top:0; border-radius:22px; display:flex; align-items:center; justify-content:center; padding:38px 24px; min-height:420px;',
            '  background:radial-gradient(90% 90% at 50% 40%, #FFFDF7 0%, var(--zemin1,#FFF3DC) 55%, var(--zemin2,#FBE3B8) 100%); box-sizing:border-box; border:1px solid #F1E5CC; }',
            '#mgzKutu .mgz-sahne[data-kat="oyun"]{ --zemin1:#E3F3FD; --zemin2:#CBE7F9; border-color:#D5E8F5; }',
            '#mgzKutu .mgz-sahne[data-kat="materyal"]{ --zemin1:#EEE8FD; --zemin2:#DDD2FA; border-color:#E3DCF8; }',
            '#mgzKutu .mgz-sahne .mgz-kapak{ max-width:270px; box-shadow:inset 6px 0 0 rgba(0,0,0,.10), 0 24px 40px rgba(60,40,10,.28); }',
            '#mgzKutu .mgz-sahne .mgz-rozetler{ top:16px; left:16px; right:16px; }',
            '#mgzKutu .mgz-urun-bilgi h3{ margin:6px 0 6px; font-size:clamp(1.4rem, 2.4vw, 1.9rem); line-height:1.15; letter-spacing:-.01em; }',
            '#mgzKutu .mgz-urun-bilgi .mgz-kisa{ margin:0 0 14px; color:#5F6B7A; font-size:1.02rem; line-height:1.5; }',
            '#mgzKutu .mgz-fiyat-buyuk{ display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; margin:0 0 6px; }',
            '#mgzKutu .mgz-fiyat-buyuk b{ font-size:2.1rem; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }',
            '#mgzKutu .mgz-fiyat-buyuk span{ font-weight:800; color:#0E7C66; background:#E7F6F1; padding:4px 10px; border-radius:999px; font-size:.82rem; }',
            '#mgzKutu .mgz-stok{ display:inline-flex; align-items:center; gap:7px; font-weight:800; font-size:.88rem; color:#0E7C66; margin:0 0 16px; }',
            '#mgzKutu .mgz-stok i{ width:9px; height:9px; border-radius:50%; background:#1ABC9C; box-shadow:0 0 0 4px rgba(26,188,156,.2); }',
            '#mgzKutu .mgz-stok.yok{ color:#7A8794; } #mgzKutu .mgz-stok.yok i{ background:#BFC8D1; box-shadow:none; }',
            '#mgzKutu .mgz-al-satir{ display:flex; gap:10px; flex-wrap:wrap; align-items:stretch; margin:0 0 18px; }',
            '#mgzKutu .mgz-al-satir .mgz-tus{ flex:1 1 170px; min-height:52px; font-size:1rem; border-radius:14px; }',
            '#mgzKutu .mgz-adet{ display:inline-flex; align-items:center; border:1.5px solid #DCE3EA; border-radius:14px; background:#fff; overflow:hidden; flex:0 0 auto; }',
            '#mgzKutu .mgz-adet button{ font-family:inherit; cursor:pointer; width:46px; height:100%; min-height:44px; border:0; background:transparent; color:#22313F; font-size:1.35rem; font-weight:800; }',
            '#mgzKutu .mgz-adet button:disabled{ color:#C6CED6; cursor:default; }',
            '#mgzKutu .mgz-adet output{ min-width:32px; text-align:center; font-size:1.1rem; font-weight:800; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-ozellik{ border:1px solid #E7EDF3; border-radius:16px; background:#fff; padding:16px 18px; margin:0 0 14px; }',
            '#mgzKutu .mgz-ozellik h4{ margin:0 0 10px; font-size:.8rem; letter-spacing:.1em; text-transform:uppercase; color:#8C99A6; }',
            '#mgzKutu .mgz-maddeler{ list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:9px; }',
            '#mgzKutu .mgz-maddeler li{ display:flex; gap:10px; align-items:flex-start; line-height:1.4; }',
            '#mgzKutu .mgz-maddeler svg{ width:20px; height:20px; flex:0 0 auto; color:#fff; background:#1ABC9C; border-radius:50%; padding:3px; box-sizing:border-box; margin-top:1px; }',
            '#mgzKutu .mgz-mini-guven{ display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:8px; }',
            '#mgzKutu .mgz-mini-guven div{ display:flex; flex-direction:column; align-items:center; text-align:center; gap:5px; font-size:.78rem; font-weight:700; color:#4A5866;',
            '  background:#fff; border:1px solid #E7EDF3; border-radius:14px; padding:10px 6px; line-height:1.25; }',
            '#mgzKutu .mgz-mini-guven svg{ width:22px; height:22px; color:#0E7C66; }',
            '#mgzKutu .mgz-benzer{ margin:28px auto 0; }',
            '#mgzKutu .mgz-benzer h4{ margin:0 0 12px; font-size:1.1rem; }',

            /* sepet ve ödeme */
            '#mgzKutu .mgz-adimlar{ display:flex; align-items:center; gap:0; margin:0 0 20px; counter-reset:a; }',
            '#mgzKutu .mgz-adim{ display:flex; align-items:center; gap:8px; color:#9AA6B2; font-weight:800; font-size:.9rem; white-space:nowrap; }',
            '#mgzKutu .mgz-adim i{ font-style:normal; width:30px; height:30px; border-radius:50%; display:inline-flex; align-items:center; justify-content:center;',
            '  border:2px solid #DCE3EA; background:#fff; font-size:.85rem; }',
            '#mgzKutu .mgz-adim i svg{ width:16px; height:16px; }',
            '#mgzKutu .mgz-adim.aktif{ color:#22313F; } #mgzKutu .mgz-adim.aktif i{ border-color:#E8590C; background:#E8590C; color:#fff; }',
            '#mgzKutu .mgz-adim.bitti{ color:#0E7C66; } #mgzKutu .mgz-adim.bitti i{ border-color:#0E7C66; background:#0E7C66; color:#fff; }',
            '#mgzKutu .mgz-adim-cizgi{ flex:1 1 30px; height:2px; background:#DCE3EA; margin:0 10px; min-width:16px; }',
            '#mgzKutu .mgz-adim-cizgi.bitti{ background:#0E7C66; }',
            '#mgzKutu .mgz-kasa{ display:grid; grid-template-columns:minmax(0,1fr) 340px; gap:22px; align-items:start; }',
            '#mgzKutu .mgz-panel{ background:#fff; border:1px solid #E7EDF3; border-radius:18px; padding:18px; box-shadow:0 2px 10px rgba(16,42,67,.04); margin:0 0 16px; }',
            '#mgzKutu .mgz-panel > h4{ margin:0 0 14px; font-size:1.05rem; display:flex; align-items:center; gap:8px; }',
            '#mgzKutu .mgz-panel > h4 svg{ width:20px; height:20px; color:#0E7C66; }',
            '#mgzKutu .mgz-kalem{ display:grid; grid-template-columns:72px minmax(0,1fr) auto; gap:14px; align-items:center; padding:12px 0; border-top:1px solid #EEF2F6; }',
            '#mgzKutu .mgz-kalem:first-of-type{ border-top:0; padding-top:0; }',
            '#mgzKutu .mgz-kalem .mgz-kapak{ max-width:72px; border-radius:2px 7px 7px 2px; box-shadow:inset 3px 0 0 rgba(0,0,0,.1), 0 4px 10px rgba(0,0,0,.15); }',
            '#mgzKutu .mgz-kalem-ad{ font-weight:800; line-height:1.25; font-family:inherit; cursor:pointer; border:0; background:none; padding:0; text-align:start; color:#22313F; font-size:1rem; }',
            '#mgzKutu .mgz-kalem-alt{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:8px; }',
            '#mgzKutu .mgz-kalem-alt .mgz-adet{ border-radius:11px; } #mgzKutu .mgz-kalem-alt .mgz-adet button{ width:38px; min-height:38px; font-size:1.15rem; }',
            '#mgzKutu .mgz-kalem-fiyat{ text-align:end; font-weight:800; font-size:1.08rem; font-variant-numeric:tabular-nums; white-space:nowrap; }',
            '#mgzKutu .mgz-kalem-fiyat small{ display:block; color:#8C99A6; font-weight:700; font-size:.78rem; }',
            '#mgzKutu .mgz-sil{ font-family:inherit; cursor:pointer; border:0; background:none; color:#8C99A6; display:inline-flex; align-items:center; gap:5px; font-weight:700; font-size:.85rem; min-height:38px; padding:0 4px; }',
            '#mgzKutu .mgz-sil svg{ width:17px; height:17px; }',
            '#mgzKutu .mgz-ozet{ position:sticky; top:0; }',
            '#mgzKutu .mgz-ozet-satir{ display:flex; justify-content:space-between; gap:10px; padding:7px 0; font-size:.95rem; color:#4A5866; }',
            '#mgzKutu .mgz-ozet-satir b{ color:#22313F; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-ozet-satir .ucretsiz{ color:#0E7C66; }',
            '#mgzKutu .mgz-ozet-toplam{ display:flex; justify-content:space-between; align-items:baseline; gap:10px; border-top:1.5px dashed #DCE3EA; margin:8px 0 14px; padding-top:12px; }',
            '#mgzKutu .mgz-ozet-toplam span{ font-weight:800; } #mgzKutu .mgz-ozet-toplam b{ font-size:1.7rem; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }',
            '#mgzKutu .mgz-ozet-kalem{ display:flex; gap:10px; align-items:center; padding:6px 0; font-size:.9rem; }',
            '#mgzKutu .mgz-ozet-kalem .mgz-kapak{ max-width:40px; border-radius:2px 5px 5px 2px; box-shadow:0 2px 6px rgba(0,0,0,.15); flex:0 0 40px; }',
            '#mgzKutu .mgz-ozet-kalem span{ flex:1 1 auto; line-height:1.25; }',
            '#mgzKutu .mgz-ozet-kalem b{ font-variant-numeric:tabular-nums; white-space:nowrap; }',
            '#mgzKutu .mgz-bos-sepet{ text-align:center; padding:40px 16px; background:#fff; border:1px solid #E7EDF3; border-radius:20px; }',
            '#mgzKutu .mgz-bos-sepet .mgz-bos-ikon{ width:84px; height:84px; border-radius:50%; background:#FFF4EC; color:#E8590C; display:inline-flex; align-items:center; justify-content:center; margin:0 0 12px; }',
            '#mgzKutu .mgz-bos-sepet .mgz-bos-ikon svg{ width:42px; height:42px; }',
            '#mgzKutu .mgz-bos-sepet h3{ margin:0 0 6px; }',
            '#mgzKutu .mgz-bos-sepet p{ margin:0 0 16px; color:#6B7785; }',
            '#mgzKutu .mgz-izgara{ display:grid; grid-template-columns:1fr 1fr; gap:12px 14px; }',
            '#mgzKutu .mgz-izgara .tam{ grid-column:1 / -1; }',
            '#mgzKutu label.mgz-alan{ display:flex; flex-direction:column; gap:6px; font-weight:700; font-size:.86rem; color:#4A5866; }',
            '#mgzKutu .mgz-alan input, #mgzKutu .mgz-alan textarea, #mgzKutu .mgz-alan select{ font-family:inherit; font-size:1rem; padding:11px 13px;',
            '  border:1.5px solid #DCE3EA; border-radius:12px; background:#FBFCFD; color:#22313F; min-height:46px; box-sizing:border-box; width:100%; }',
            '#mgzKutu .mgz-alan textarea{ min-height:80px; resize:vertical; }',
            '#mgzKutu .mgz-alan input:focus, #mgzKutu .mgz-alan textarea:focus, #mgzKutu .mgz-alan select:focus{ outline:none; border-color:#0E7C66; background:#fff; box-shadow:0 0 0 3px rgba(14,124,102,.14); }',
            '#mgzKutu .mgz-alan.hata input, #mgzKutu .mgz-alan.hata textarea{ border-color:#E74C3C; background:#FFF6F5; }',
            '#mgzKutu .mgz-havale{ border-radius:16px; padding:16px; background:linear-gradient(135deg,#0E7C66,#13967C); color:#fff; margin:0 0 12px; }',
            '#mgzKutu .mgz-havale .mgz-satir{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:8px 0; border-bottom:1px solid rgba(255,255,255,.18); }',
            '#mgzKutu .mgz-havale .mgz-satir:last-child{ border-bottom:0; }',
            '#mgzKutu .mgz-havale .mgz-satir > span{ min-width:84px; font-size:.74rem; font-weight:800; letter-spacing:.1em; color:rgba(255,255,255,.7); }',
            '#mgzKutu .mgz-havale code{ font-family:inherit; font-size:1.02rem; font-weight:800; letter-spacing:.02em; word-break:break-all; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-havale .mgz-tus{ margin-inline-start:auto; background:rgba(255,255,255,.16); border-color:rgba(255,255,255,.45); color:#fff; }',
            '#mgzKutu .mgz-dip{ margin:8px 0 0; font-size:.86rem; color:#6B7785; line-height:1.5; }',
            '#mgzKutu .mgz-hata{ color:#C0392B; font-weight:700; font-size:.9rem; margin:10px 0 0; }',
            '#mgzKutu .mgz-hata:empty{ display:none; }',
            '#mgzKutu .mgz-tamam{ text-align:center; padding:36px 16px; background:#fff; border:1px solid #E7EDF3; border-radius:22px; max-width:640px; }',
            '#mgzKutu .mgz-tamam .mgz-buyuk-tik{ width:84px; height:84px; border-radius:50%; background:#E7F6F1; color:#0E7C66; display:inline-flex;',
            '  align-items:center; justify-content:center; margin:0 0 12px; box-shadow:0 0 0 10px rgba(26,188,156,.10); }',
            '#mgzKutu .mgz-tamam .mgz-buyuk-tik svg{ width:44px; height:44px; }',
            '#mgzKutu .mgz-tamam h3{ margin:0 0 8px; font-size:1.5rem; }',
            '#mgzKutu .mgz-tamam code{ font-family:inherit; font-size:1.3rem; font-weight:800; background:#FFF4EC; border:1px solid #F8C9A8; color:#B4440A; border-radius:10px; padding:4px 12px; }',

            /* siparişler */
            '#mgzKutu .mgz-siparisler{ display:flex; flex-direction:column; gap:14px; }',
            '#mgzKutu .mgz-sip{ border:1px solid #E7EDF3; border-radius:18px; padding:16px 18px; background:#fff; box-shadow:0 2px 10px rgba(16,42,67,.04); }',
            '#mgzKutu .mgz-sip-bas{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; }',
            '#mgzKutu .mgz-sip-bas code{ font-family:inherit; font-weight:800; font-size:1.04rem; }',
            '#mgzKutu .mgz-sip-bas time{ color:#8C99A6; font-size:.85rem; }',
            '#mgzKutu .mgz-durum{ margin-inline-start:auto; font-size:.8rem; font-weight:800; padding:5px 11px; border-radius:999px; }',
            '#mgzKutu .mgz-durum.sari{ background:#FEF5DC; color:#9A6B00; } #mgzKutu .mgz-durum.mavi{ background:#E6F1FC; color:#1F5F99; }',
            '#mgzKutu .mgz-durum.mor{ background:#F0EAFB; color:#6236B0; } #mgzKutu .mgz-durum.yesil{ background:#E7F6F1; color:#0E7C66; }',
            '#mgzKutu .mgz-durum.gri{ background:#EEF1F4; color:#5F6B7A; }',
            '#mgzKutu .mgz-takip{ display:grid; grid-template-columns:repeat(4, minmax(0,1fr)); margin:16px 0 6px; position:relative; }',
            '#mgzKutu .mgz-takip > div{ display:flex; flex-direction:column; align-items:center; gap:6px; text-align:center; font-size:.78rem; font-weight:800; color:#9AA6B2; position:relative; z-index:1; }',
            '#mgzKutu .mgz-takip > div::before{ content:""; position:absolute; top:13px; left:-50%; width:100%; height:3px; background:#E2E8EF; z-index:-1; }',
            '#mgzKutu .mgz-takip > div:first-child::before{ display:none; }',
            '#mgzKutu .mgz-takip > div.bitti::before{ background:#0E7C66; }',
            '#mgzKutu .mgz-takip i{ width:28px; height:28px; border-radius:50%; background:#fff; border:3px solid #E2E8EF; display:inline-flex; align-items:center; justify-content:center; box-sizing:border-box; }',
            '#mgzKutu .mgz-takip i svg{ width:14px; height:14px; }',
            '#mgzKutu .mgz-takip .bitti{ color:#0E7C66; } #mgzKutu .mgz-takip .bitti i{ background:#0E7C66; border-color:#0E7C66; color:#fff; }',
            '#mgzKutu .mgz-takip .simdi{ color:#E8590C; } #mgzKutu .mgz-takip .simdi i{ border-color:#E8590C; box-shadow:0 0 0 5px rgba(232,89,12,.15); }',
            '#mgzKutu .mgz-sip-kalemler{ display:flex; flex-direction:column; gap:6px; margin:12px 0 0; }',
            '#mgzKutu .mgz-sip-kalemler .mgz-ozet-kalem{ padding:4px 0; }',
            '#mgzKutu .mgz-sip-ic{ margin:10px 0 0; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:6px 16px; font-size:.92rem; line-height:1.45; }',
            '#mgzKutu .mgz-sip-ic b{ color:#4A5866; }',
            '#mgzKutu .mgz-sip-toplam{ display:flex; justify-content:space-between; align-items:baseline; border-top:1px dashed #E2E8EF; margin-top:10px; padding-top:10px; font-weight:800; }',
            '#mgzKutu .mgz-sip-toplam b{ font-size:1.2rem; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-sip-kargo{ margin:10px 0 0; display:flex; align-items:center; gap:8px; flex-wrap:wrap; background:#F5F0FE; border-radius:12px; padding:8px 12px; }',
            '#mgzKutu .mgz-sip-kargo svg{ width:20px; height:20px; color:#6236B0; }',
            '#mgzKutu .mgz-sip-is{ margin:12px 0 0; display:flex; gap:8px; flex-wrap:wrap; align-items:center; }',
            '#mgzKutu .mgz-sip-form{ display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:10px 0 0; }',
            '#mgzKutu .mgz-sip-form select, #mgzKutu .mgz-sip-form input{ font-family:inherit; font-size:.95rem; padding:8px 10px; border:1.5px solid #DCE3EA; border-radius:10px; min-height:40px; }',
            '#mgzKutu .mgz-suzgec{ display:flex; gap:6px; flex-wrap:wrap; margin:0 0 14px; }',
            '#mgzKutu .mgz-suzgec button{ font-family:inherit; cursor:pointer; min-height:38px; padding:5px 13px; border-radius:999px; border:1.5px solid #E2E8EF; background:#fff; font-weight:800; font-size:.86rem; }',
            '#mgzKutu .mgz-suzgec button.aktif{ background:#22313F; border-color:#22313F; color:#fff; }',
            '#mgzKutu .mgz-alt-sekme{ display:flex; gap:8px; margin:0 0 16px; }',
            '#mgzKutu .mgz-duzen-urun{ display:grid; grid-template-columns:110px minmax(0,1fr); gap:14px; border:1px solid #E7EDF3; border-radius:18px; padding:14px; margin:0 0 14px; background:#fff; }',
            '#mgzKutu .mgz-duzen-urun .mgz-kapak{ width:110px; }',
            '#mgzKutu .mgz-onay{ display:flex; align-items:center; gap:8px; font-weight:700; font-size:.92rem; min-height:40px; }',
            '#mgzKutu .mgz-onay input{ width:22px; height:22px; }',
            '#mgzKutu .mgz-bekle{ color:#7A8794; padding:16px 4px; }',
            '#mgzKutu .mgz-bas-yazi{ display:flex; align-items:flex-end; justify-content:space-between; gap:10px; flex-wrap:wrap; margin:0 0 16px; }',
            '#mgzKutu .mgz-bas-yazi h3{ margin:0; font-size:1.5rem; letter-spacing:-.01em; }',
            '#mgzKutu .mgz-bas-yazi p{ margin:2px 0 0; color:#6B7785; }',

            /* ---------- dar ekran ---------- */
            '@media (max-width: 980px){',
            '  .mgz-guven{ grid-template-columns:repeat(2, minmax(0,1fr)); }',
            '  #mgzKutu .mgz-kasa{ grid-template-columns:1fr; }',
            '  #mgzKutu .mgz-ozet{ position:static; }',
            '}',
            '@media (max-width: 760px){',
            '  .mgz-afis{ grid-template-columns:1fr; padding:24px 18px 18px; }',
            '  .mgz-afis-sag{ height:150px; } .mgz-afis p{ font-size:.95rem; } .mgz-afis-tuslar .mgz-tus{ flex:1 1 auto; }',
            '  .mgz-afis-sag .mgz-yuzen{ width:86px; } .mgz-afis-sag .mgz-yuzen:nth-child(1){ width:100px; margin-left:-50px; }',
            '  .mgz-afis-sag .mgz-yuzen:nth-child(4), .mgz-afis-sag .mgz-yuzen:nth-child(5){ width:72px; top:50px; }',
            '  #mgzKutu .mgz-urun{ grid-template-columns:1fr; gap:18px; }',
            '  #mgzKutu .mgz-sahne{ position:relative; min-height:0; padding:52px 16px 24px; }',
            '  #mgzKutu .mgz-sahne .mgz-kapak{ max-width:190px; }',
            '  #mgzKutu .mgz-adim span{ display:none; }',
            '}',
            '@media (max-width: 600px){',
            '  #mgzOrt{ padding:0; }',
            '  #mgzKutu{ width:100%; height:100%; max-height:none; border-radius:0; }',
            '  #mgzKutu .mgz-govde{ padding:14px 12px 28px; }',
            '  #mgzKutu .mgz-izgara{ grid-template-columns:1fr; }',
            '  #mgzKutu .mgz-bas{ position:relative; padding:8px 62px 8px 12px; gap:8px; }',
            '  #mgzKutu .mgz-kapat{ position:absolute; top:8px; right:10px; }',
            '  #mgzKutu .mgz-sekmeler{ width:100%; margin-inline-start:0; }',
            '  #mgzKutu .mgz-sekme{ flex:1 1 0; justify-content:center; padding:6px 6px; font-size:.82rem; }',
            '  #mgzKutu .mgz-sekme span.ad{ display:none; }',
            '  .mgz-guven > div{ padding:8px 9px; } .mgz-guven .mgz-gi{ width:34px; height:34px; }',
            '  .mgz-urunler{ grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }',
            '  .mgz-vitrin-resim{ min-height:170px; padding:40px 12px 12px; }',
            '  .mgz-rozetler{ top:9px; left:8px; right:8px; } .mgz-rozet{ font-size:.62rem; padding:3px 7px; } .mgz-rozet svg{ display:none; }',
            '  .mgz-kart-govde{ padding:10px 11px 12px; } .mgz-kart-ad{ font-size:.95rem; } .mgz-fiyat b{ font-size:1.15rem; }',
            '  .mgz-ekle{ width:42px; height:42px; border-radius:12px; } .mgz-kart-kisa{ display:none; }',
            '  .mgz-arac-sag{ margin-inline-start:0; width:100%; } .mgz-arac-sag .mgz-cip{ flex:1 1 auto; justify-content:center; }',
            '  #mgzKutu .mgz-kalem{ grid-template-columns:58px minmax(0,1fr); } #mgzKutu .mgz-kalem .mgz-kapak{ max-width:58px; }',
            '  #mgzKutu .mgz-kalem-fiyat{ grid-column:2; text-align:start; }',
            '  #mgzKutu .mgz-mini-guven{ grid-template-columns:1fr 1fr 1fr; }',
            '  #mgzKutu .mgz-duzen-urun{ grid-template-columns:1fr; } #mgzKutu .mgz-duzen-urun .mgz-kapak{ width:90px; }',
            '  #mgzKutu .mgz-takip > div{ font-size:.68rem; }',
            '}',
            '@media (prefers-reduced-motion: reduce){ #magaza .kbas .mgz-tente, #magaza .kbas .mgz-kitap, #mgzKutu .mgz-logo .mgz-tente, .mgz-afis-sag .mgz-yuzen, .mgz-kart, .mgz-say.zip{ animation:none; }',
            '  .mgz-kart, .mgz-kapak{ transition:none; } }',
            'html.dusuk-guc #magaza .kbas .mgz-tente, html.dusuk-guc #magaza .kbas .mgz-kitap, html.dusuk-guc #mgzKutu .mgz-logo .mgz-tente,',
            '  html.dusuk-guc .mgz-afis-sag .mgz-yuzen, html.dusuk-guc .mgz-kart{ animation:none; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
    }

    /* ------------------------------------------------------------------ VİTRİN PARÇALARI */
    var _benimSayi = 0, _yeniSayi = 0, _kat = 'hepsi';
    function kapakHtml(u) {
        return '<span class="mgz-kapak">' + (u.resim
            ? '<img src="' + esc(u.resim) + '" alt="' + esc(u.ad) + '" loading="lazy" decoding="async">'
            : SVG.kitapYok) + '</span>';
    }
    function rozetlerHtml(u) {
        var sol = '';
        if (u.durum === 'gizli') sol = '<span class="mgz-rozet gizli">Gizli</span>';
        else if (u.durum === 'tukendi') sol = '<span class="mgz-rozet tukendi">Tükendi</span>';
        else if (u.yeni) sol = '<span class="mgz-rozet yeni">Yeni</span>';
        var sag = u.kargoDahil ? '<span class="mgz-rozet">' + SVG.kamyon + 'Kargo dahil</span>' : '';
        return '<span class="mgz-rozetler"><span>' + sol + '</span><span>' + sag + '</span></span>';
    }
    function kartHtml(u) {
        var satista = u.durum === 'satista';
        return '<article class="mgz-kart' + (u.durum === 'tukendi' ? ' tukendi' : '') + (u.durum === 'gizli' ? ' gizli' : '') + '" data-kat="' + esc(u.kategori) + '">' +
            '<button type="button" class="mgz-vitrin-resim" data-urun="' + esc(u.id) + '" aria-label="' + esc(u.ad) + ' — ürünü incele">' +
                rozetlerHtml(u) + kapakHtml(u) + '</button>' +
            '<div class="mgz-kart-govde"><span class="mgz-kat">' + esc(katAd(u.kategori)) + '</span>' +
                '<button type="button" class="mgz-kart-ad" data-urun="' + esc(u.id) + '">' + esc(u.ad) + '</button>' +
                (u.kisa ? '<p class="mgz-kart-kisa">' + esc(u.kisa) + '</p>' : '') +
                '<div class="mgz-kart-alt"><span class="mgz-fiyat"><b>' + esc(tl(u.fiyat)) + '</b><small>' + (u.kargoDahil ? 'Kargo dahil' : '&nbsp;') + '</small></span>' +
                    '<button type="button" class="mgz-ekle" data-sepete="' + esc(u.id) + '"' + (satista ? '' : ' disabled') +
                        ' aria-label="' + esc(satista ? u.ad + ' — sepete ekle' : u.ad + ' — tükendi') + '" title="' + (satista ? 'Sepete ekle' : 'Tükendi') + '">' + SVG.sepetArti + '</button>' +
                '</div></div></article>';
    }
    function kategorilerHtml(L) {
        var say = {}; L.forEach(function (u) { say[u.kategori] = (say[u.kategori] || 0) + 1; });
        var var_ = KATEGORI.filter(function (k) { return say[k.k]; });
        if (var_.length < 2) return '';
        if (_kat !== 'hepsi' && !say[_kat]) _kat = 'hepsi';
        return '<div class="mgz-cipler" role="tablist" aria-label="Kategoriler">' +
            '<button type="button" data-kat="hepsi" class="' + (_kat === 'hepsi' ? 'aktif' : '') + '">Tümü <span>' + L.length + '</span></button>' +
            var_.map(function (k) { return '<button type="button" data-kat="' + k.k + '" class="' + (_kat === k.k ? 'aktif' : '') + '">' + esc(k.ad) + ' <span>' + say[k.k] + '</span></button>'; }).join('') +
            '</div>';
    }
    function izgaraHtml(L) {
        var M = _kat === 'hepsi' ? L : L.filter(function (u) { return u.kategori === _kat; });
        return M.length ? '<div class="mgz-urunler">' + M.map(kartHtml).join('') + '</div>' : '<p class="mgz-bos">Yakında yeni ürünler burada.</p>';
    }
    function guvenHtml() {
        var o = function (renk, zemin, ikon, b, s) {
            return '<div><span class="mgz-gi" style="background:' + zemin + ';color:' + renk + '">' + ikon + '</span><span><b>' + b + '</b><small>' + s + '</small></span></div>';
        };
        return '<div class="mgz-guven">' +
            o('#0E7C66', '#E7F6F1', SVG.kamyon, 'Kargo dahil fiyat', 'Türkiye\'nin her yerine') +
            o('#1F5F99', '#E6F1FC', SVG.kalkan, 'Havale / EFT', 'Sipariş koduyla eşleşir') +
            o('#6236B0', '#F0EAFB', SVG.rota, 'Adım adım takip', 'Durum ve takip no hesabında') +
            o('#B4440A', '#FFF1E6', SVG.el, 'Eli işe katan', 'Okulda ve evde öğrenme') +
            '</div>';
    }
    function aracSagHtml(pencerede) {
        var n = sepetSayi(), s = '';
        if (!pencerede) {
            if (ben() && _benimSayi > 0) s += '<button type="button" class="mgz-cip" data-ac="siparislerim">' + SVG.liste + 'Siparişlerim</button>';
            if (yonetici()) s += '<button type="button" class="mgz-cip" data-ac="yonetim">' + SVG.disli + 'Yönetim' + (_yeniSayi > 0 ? ' <span class="mgz-say">' + _yeniSayi + '</span>' : '') + '</button>';
            s += '<button type="button" class="mgz-cip sepet" data-ac="sepet">' + SVG.sepet + 'Sepetim' + (n ? ' <span class="mgz-say">' + n + '</span>' : '') + '</button>';
        }
        return s ? '<div class="mgz-arac-sag">' + s + '</div>' : '';
    }
    function afisHtml(L) {
        var R = L.filter(function (u) { return u.resim && u.durum !== 'gizli'; }).slice(0, 5);
        return '<div class="mgz-afis"><span class="mgz-afis-tente" aria-hidden="true"></span>' +
            '<div class="mgz-afis-sol"><span class="mgz-ust-yazi"><i></i>Kidef Mağaza</span>' +
                '<h3>Arapça <em>elle tutulur</em> olsun</h3>' +
                '<p>Basılı kitaplar, sınıfta ve evde el becerisiyle oynanan kart ve oyunlar. Siparişin kargoyla kapına gelir.</p>' +
                '<div class="mgz-afis-tuslar"><button type="button" class="mgz-tus ana" data-ac="vitrin">' + SVG.vitrin + 'Ürünleri incele</button>' +
                '<button type="button" class="mgz-tus saydam" data-ac="sepet">' + SVG.sepet + 'Sepetim' + (sepetSayi() ? ' (' + sepetSayi() + ')' : '') + '</button></div></div>' +
            '<div class="mgz-afis-sag" aria-hidden="true">' + R.map(function (u) { return '<span class="mgz-yuzen"><img src="' + esc(u.resim) + '" alt="" loading="lazy" decoding="async"></span>'; }).join('') + '</div>' +
            '</div>';
    }
    function rafCiz() {
        var raf = document.getElementById(RAF_ID);
        if (!raf) return;
        stilKur();
        var L = gorunenUrunler();
        raf.innerHTML = '<div class="mgz-v">' + afisHtml(L) + guvenHtml() +
            '<div class="mgz-arac">' + kategorilerHtml(L) + aracSagHtml(false) + '</div>' + izgaraHtml(L) + '</div>';
        sepetRozetiTazele();
    }
    function sepetRozetiTazele() {
        var n = sepetSayi();
        var s = document.getElementById('mgzSekmeSepet');
        if (s) { var b = s.querySelector('.mgz-say'); if (n) { if (!b) { b = document.createElement('span'); b.className = 'mgz-say'; s.appendChild(b); } b.textContent = n; } else if (b) b.remove(); }
    }

    /* «sepete eklendi» bildirimi */
    var _bildirimZ = null;
    function bildir(metin, sepeteGit) {
        var b = document.getElementById('mgzBildirim');
        if (!b) {
            b = document.createElement('div'); b.id = 'mgzBildirim'; b.setAttribute('role', 'status');
            b.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('[data-ac]'); if (t) { b.classList.remove('acik'); ac('sepet'); } });
            document.body.appendChild(b);
        }
        b.innerHTML = '<span class="mgz-bi">' + SVG.tik + '</span><span>' + esc(metin) + '</span>' + (sepeteGit ? '<button type="button" data-ac="sepet">Sepete git</button>' : '');
        b.classList.add('acik');
        clearTimeout(_bildirimZ);
        _bildirimZ = setTimeout(function () { b.classList.remove('acik'); }, 3200);
    }
    function sepeteEkleTus(id, tus, adet) {
        var u = urunBul(id);
        if (!u || !sepeteEkle(id, adet || 1)) return;
        if (tus) { tus.classList.add('oldu'); tus.innerHTML = SVG.tik; setTimeout(function () { tus.classList.remove('oldu'); tus.innerHTML = SVG.sepetArti; }, 1400); }
        rafCiz();
        if (pencere()) { sekmelerCiz(); var z = document.querySelector('#mgzSekmeSepet .mgz-say'); if (z) { z.classList.remove('zip'); void z.offsetWidth; z.classList.add('zip'); } }
        bildir(u.ad + ' sepete eklendi', !(pencere() && P.gorunum === 'sepet'));
    }

    /* ------------------------------------------------------------------ PENCERE */
    var P = { gorunum: 'vitrin', urunId: null, adet: 1, kod: null, tamam: null, yAlt: 'siparisler', suzgec: 'bekleyen', siparisler: null, yonetim: null, duzen: null, kargoAcik: null, iptalAcik: null };
    function pencere() { return document.getElementById(ORT_ID); }
    function ac(gorunum, urunId) {
        stilKur();
        if (gorunum === 'yonetim' && !yonetici()) gorunum = 'vitrin';
        if (gorunum === 'siparislerim' && !ben()) gorunum = 'vitrin';
        if (gorunum === 'odeme' && !sepet().length) gorunum = 'sepet';
        P.gorunum = gorunum || 'vitrin';
        if (urunId && urunBul(urunId)) { P.urunId = urunId; P.gorunum = 'urun'; P.adet = 1; }
        if (P.gorunum === 'urun' && (!P.urunId || !urunBul(P.urunId))) P.gorunum = 'vitrin';
        if (P.gorunum === 'odeme') { P.kod = P.kod || kodUret(); P.tamam = null; }
        var o = pencere();
        if (!o) {
            o = document.createElement('div');
            o.id = ORT_ID;
            o.innerHTML = '<div id="mgzKutu" role="dialog" aria-modal="true" aria-labelledby="mgzBaslik">' +
                '<div class="mgz-bas"><button type="button" class="mgz-logo" data-git="vitrin" aria-label="Mağaza vitrini">' + SVG.dukkan +
                    '<span><b id="mgzBaslik">Kidef Mağaza</b><small>kitap · oyun · materyal</small></span></button>' +
                '<nav class="mgz-sekmeler" id="mgzSekmeler"></nav>' +
                '<button type="button" class="mgz-kapat" data-is="kapat" aria-label="Kapat">&times;</button></div>' +
                '<div class="mgz-govde" id="mgzGovde"></div></div>';
            o.addEventListener('click', tikla);
            o.addEventListener('input', yazildi);
            o.addEventListener('change', yazildi);
            document.body.appendChild(o);
            document.addEventListener('keydown', escKapat, true);
            try { document.documentElement.style.overflow = 'hidden'; } catch (e) { }
        }
        ciz();
        if (P.gorunum === 'siparislerim') siparislerimOku();
        if (P.gorunum === 'yonetim') yonetimOku();
        var once = JSON.stringify(urunler());
        katalogYukle().then(function () {
            if (JSON.stringify(urunler()) === once) return;                 /* değişmediyse yeniden çizme (yazılanın odağı kaybolmasın) */
            if (pencere() && P.gorunum !== 'yonetim' && !P.tamam) ciz(true);
            rafCiz();
        });
        setTimeout(function () { try { var k = pencere() && pencere().querySelector('.mgz-kapat'); if (k) k.focus(); } catch (e) { } }, 30);
    }
    function kapat() {
        var o = pencere();
        if (o) o.remove();
        document.removeEventListener('keydown', escKapat, true);
        try { document.documentElement.style.overflow = ''; } catch (e) { }
        rafCiz();
    }
    function escKapat(e) { if (e.key === 'Escape' && pencere()) { e.stopPropagation(); kapat(); } }

    function sekmelerCiz() {
        var n = document.getElementById('mgzSekmeler');
        if (!n) return;
        var g = P.gorunum, sn = sepetSayi();
        var sek = function (k, ikon, ad, ek, aktif, id) {
            return '<button type="button" class="mgz-sekme' + (ek || '') + (aktif ? ' aktif' : '') + '" data-git="' + k + '"' + (id ? ' id="' + id + '"' : '') + '>' + ikon + '<span class="ad">' + ad + '</span>';
        };
        var s = sek('vitrin', SVG.vitrin, 'Vitrin', '', g === 'vitrin' || g === 'urun') + '</button>';
        if (ben()) s += sek('siparislerim', SVG.liste, 'Siparişlerim', '', g === 'siparislerim') + '</button>';
        if (yonetici()) s += sek('yonetim', SVG.disli, 'Yönetim', '', g === 'yonetim') + (_yeniSayi > 0 ? '<span class="mgz-say">' + _yeniSayi + '</span>' : '') + '</button>';
        s += sek('sepet', SVG.sepet, 'Sepetim', ' sepet', g === 'sepet' || g === 'odeme', 'mgzSekmeSepet') + (sn ? '<span class="mgz-say">' + sn + '</span>' : '') + '</button>';
        n.innerHTML = s;
    }
    /* formdaki yazılanlar yeniden çizimde kaybolmasın */
    function formAl() {
        var F = {}, g = document.getElementById('mgzGovde');
        if (!g) return F;
        [].forEach.call(g.querySelectorAll('[data-f]'), function (el) { F[el.getAttribute('data-f')] = el.value; });
        return F;
    }
    function ciz(formuKoru) {
        var g = document.getElementById('mgzGovde');
        if (!g) return;
        sekmelerCiz();
        var F = formuKoru ? formAl() : null;
        var v = P.gorunum;
        if (v === 'siparislerim') g.innerHTML = siparislerimHtml();
        else if (v === 'yonetim') g.innerHTML = yonetimHtml();
        else if (v === 'urun') g.innerHTML = urunHtml();
        else if (v === 'sepet') g.innerHTML = sepetHtml();
        else if (v === 'odeme') g.innerHTML = P.tamam ? tamamHtml() : odemeHtml();
        else g.innerHTML = vitrinHtml();
        if (F) Object.keys(F).forEach(function (k) { var el = g.querySelector('[data-f="' + k + '"]'); if (el) el.value = F[k]; });
        if (!formuKoru) g.scrollTop = 0;
    }

    /* --------------------------------------------- VİTRİN + ÜRÜN SAYFASI */
    function vitrinHtml() {
        var L = gorunenUrunler();
        return '<div class="mgz-v"><div class="mgz-bas-yazi"><div><h3>Vitrin</h3><p>Kitaplar, oyunlar ve sınıf materyalleri · fiyatlar TL</p></div></div>' +
            (kategorilerHtml(L) ? '<div class="mgz-arac" style="margin-top:0">' + kategorilerHtml(L) + '</div>' : '') +
            izgaraHtml(L) + '</div>';
    }
    function izHtml(son) {
        return '<nav class="mgz-iz" aria-label="Konum"><button type="button" data-git="vitrin">Mağaza</button>' + SVG.ileri + son + '</nav>';
    }
    function urunHtml() {
        var u = urunBul(P.urunId);
        if (!u) return vitrinHtml();
        var satista = u.durum === 'satista';
        var alim;
        if (satista) alim = '<div class="mgz-al-satir"><div class="mgz-adet" role="group" aria-label="Adet">' +
                '<button type="button" data-is="eksi" aria-label="Bir azalt"' + (P.adet <= 1 ? ' disabled' : '') + '>−</button><output id="mgzAdet" aria-live="polite">' + P.adet + '</output>' +
                '<button type="button" data-is="arti" aria-label="Bir artır"' + (P.adet >= EN_COK_ADET ? ' disabled' : '') + '>+</button></div>' +
                '<button type="button" class="mgz-tus yesil" data-is="sepeteEkle">' + SVG.sepetArti + 'Sepete ekle</button>' +
                '<button type="button" class="mgz-tus ana" data-is="hemenAl">' + SVG.ileri + 'Hemen al</button></div>';
        else alim = '<div class="mgz-al-satir"><button type="button" class="mgz-tus" disabled>Şu an satışta değil</button></div>';
        var benzer = gorunenUrunler().filter(function (x) { return x.id !== u.id && x.durum !== 'gizli'; }).slice(0, 4);
        return izHtml(esc(katAd(u.kategori)) + SVG.ileri + '<span>' + esc(u.ad) + '</span>') +
            '<div class="mgz-urun"><div class="mgz-sahne" data-kat="' + esc(u.kategori) + '">' + rozetlerHtml(u) + kapakHtml(u) + '</div>' +
            '<div class="mgz-urun-bilgi"><span class="mgz-kat">' + esc(katAd(u.kategori)) + '</span><h3>' + esc(u.ad) + '</h3>' +
                (u.kisa ? '<p class="mgz-kisa">' + esc(u.kisa) + '</p>' : '') +
                '<div class="mgz-fiyat-buyuk"><b>' + esc(tl(u.fiyat)) + '</b>' + (u.kargoDahil ? '<span>Kargo dahil</span>' : '') + '</div>' +
                '<p class="mgz-stok' + (satista ? '' : ' yok') + '"><i></i>' + (satista ? 'Satışta · siparişle hazırlanır' : (u.durum === 'tukendi' ? 'Tükendi · yakında yeniden' : 'Gizli ürün (yalnız yönetici görür)')) + '</p>' +
                alim +
                (u.ayrinti.length ? '<div class="mgz-ozellik"><h4>Neler var?</h4><ul class="mgz-maddeler">' +
                    u.ayrinti.map(function (m) { return '<li>' + SVG.tik + '<span>' + esc(m) + '</span></li>'; }).join('') + '</ul></div>' : '') +
                '<div class="mgz-mini-guven"><div>' + SVG.kamyon + 'Kargoyla kapına</div><div>' + SVG.kalkan + 'Havale / EFT ile ödeme</div><div>' + SVG.rota + 'Siparişlerim\'den takip</div></div>' +
            '</div></div>' +
            (benzer.length ? '<div class="mgz-benzer mgz-v"><h4>Bunlara da göz at</h4><div class="mgz-urunler">' + benzer.map(kartHtml).join('') + '</div></div>' : '');
    }
    function adetDegis(d) {
        P.adet = Math.max(1, Math.min(EN_COK_ADET, P.adet + d));
        var a = document.getElementById('mgzAdet');
        if (a) {
            a.textContent = P.adet;
            var g = a.parentNode.querySelectorAll('button');
            if (g[0]) g[0].disabled = P.adet <= 1;
            if (g[1]) g[1].disabled = P.adet >= EN_COK_ADET;
        }
    }

    /* --------------------------------------------- SEPET */
    function adimlarHtml(n) {
        var A = ['Sepet', 'Teslimat ve ödeme', 'Onay'];
        return '<div class="mgz-adimlar">' + A.map(function (a, i) {
            var c = i < n ? 'bitti' : (i === n ? 'aktif' : '');
            return (i ? '<span class="mgz-adim-cizgi' + (i <= n ? ' bitti' : '') + '"></span>' : '') +
                '<span class="mgz-adim ' + c + '"><i>' + (i < n ? SVG.tik : (i + 1)) + '</i><span>' + a + '</span></span>';
        }).join('') + '</div>';
    }
    function kargoSatiri(L) {
        var hepsi = L.every(function (x) { return x.u.kargoDahil; });
        return '<div class="mgz-ozet-satir"><span>Kargo</span>' + (hepsi ? '<b class="ucretsiz">Fiyata dahil</b>' : '<b>Bazı ürünlerde dahil değil</b>') + '</div>';
    }
    function sepetHtml() {
        var L = sepet();
        if (!L.length) return adimlarHtml(0) + '<div class="mgz-bos-sepet"><span class="mgz-bos-ikon">' + SVG.sepet + '</span><h3>Sepetin boş</h3>' +
            '<p>Vitrine göz at; beğendiğin ürünü sepete ekle.</p><button type="button" class="mgz-tus ana" data-git="vitrin">' + SVG.vitrin + 'Vitrine git</button></div>';
        var toplam = sepetToplam(), adet = sepetSayi(), I = indirimHesap(toplam);          /* destekçi indirimi (04.12.2026) */
        var kalemler = L.map(function (x) {
            var u = x.u;
            return '<div class="mgz-kalem">' + kapakHtml(u) +
                '<div><button type="button" class="mgz-kalem-ad" data-urun="' + esc(u.id) + '">' + esc(u.ad) + '</button>' +
                    '<div class="mgz-kalem-alt"><div class="mgz-adet" role="group" aria-label="Adet">' +
                        '<button type="button" data-sadet="' + esc(u.id) + '" data-d="-1" aria-label="Bir azalt"' + (x.adet <= 1 ? ' disabled' : '') + '>−</button>' +
                        '<output>' + x.adet + '</output>' +
                        '<button type="button" data-sadet="' + esc(u.id) + '" data-d="1" aria-label="Bir artır"' + (x.adet >= EN_COK_ADET ? ' disabled' : '') + '>+</button></div>' +
                    '<button type="button" class="mgz-sil" data-sil="' + esc(u.id) + '">' + SVG.cop + 'Kaldır</button></div></div>' +
                '<div class="mgz-kalem-fiyat">' + esc(tl(x.tutar)) + (x.adet > 1 ? '<small>' + x.adet + ' × ' + esc(tl(u.fiyat)) + '</small>' : '') + '</div></div>';
        }).join('');
        var devam;
        if (!ben()) devam = '<button type="button" class="mgz-tus ana genis" data-is="giris">Giriş yap ve devam et</button>' +
            '<p class="mgz-dip">Sipariş için siteye giriş yapman gerekir; hesabın yoksa ücretsiz kayıt olabilirsin. Sepetin bu tarayıcıda kalır.</p>';
        else if (yonetici()) devam = '<button type="button" class="mgz-tus genis" disabled>Yönetici hesabıyla sipariş verilmez</button>';
        else devam = '<button type="button" class="mgz-tus ana genis" data-git="odeme">' + SVG.ileri + 'Siparişi tamamla</button>';
        return adimlarHtml(0) + '<div class="mgz-kasa"><div><div class="mgz-panel"><h4>' + SVG.sepet + 'Sepetim · ' + adet + ' ürün</h4>' + kalemler + '</div>' +
            '<button type="button" class="mgz-tus" data-git="vitrin">' + SVG.geri + 'Alışverişe devam et</button></div>' +
            '<div class="mgz-ozet"><div class="mgz-panel"><h4>Sipariş özeti</h4>' +
                '<div class="mgz-ozet-satir"><span>Ürünler (' + adet + ')</span><b>' + esc(tl(toplam)) + '</b></div>' + kargoSatiri(L) + indirimSatiri(I) +
                '<div class="mgz-ozet-toplam"><span>Toplam</span><b>' + esc(tl(I.toplam)) + '</b></div>' + devam + '</div></div></div>';
    }

    /* --------------------------------------------- ÖDEME (teslimat + havale) */
    /* teslimat bilgisi: bu tarayıcıda kayıtlıysa o, yoksa hesabın son siparişindeki (başka cihazda da dolsun) */
    function aliciKayitli() {
        var u = ben(); if (!u) return {};
        var k = null;
        try { k = JSON.parse(localStorage.getItem(ALICI_ANAHTAR + u.uid) || 'null'); } catch (e) { }
        if (k && k.adres) return k;
        var L = Array.isArray(P.siparisler) ? P.siparisler : [];
        for (var i = 0; i < L.length; i++) if (L[i].alici && L[i].alici.adres) return L[i].alici;
        return k || {};
    }
    function formuDoldur() {
        var g = document.getElementById('mgzGovde');
        if (!g || P.gorunum !== 'odeme' || P.tamam) return;
        var k = aliciKayitli();
        ['adSoyad', 'telefon', 'il', 'ilce', 'adres'].forEach(function (f) {
            var el = g.querySelector('[data-f="' + f + '"]');
            if (el && !String(el.value || '').trim() && k[f]) el.value = k[f];
        });
    }
    function ozetKalemleriHtml(L) {
        return L.map(function (x) {
            return '<div class="mgz-ozet-kalem">' + kapakHtml(x.u) + '<span>' + esc(x.u.ad) + (x.adet > 1 ? ' <b style="color:#8C99A6">× ' + x.adet + '</b>' : '') + '</span><b>' + esc(tl(x.tutar)) + '</b></div>';
        }).join('');
    }
    function odemeHtml() {
        var L = sepet();
        if (!L.length) return sepetHtml();
        if (!ben() || yonetici()) return sepetHtml();
        var k = aliciKayitli();
        var adSoyad = k.adSoyad || durum('currentUserName') || '';
        var tel = k.telefon || durum('currentUserPhone') || '';
        var al = alici(), I = indirimHesap(sepetToplam()), tutar = I.toplam, aciklama = 'KİDEF ' + P.kod;      /* destekçi indirimi */
        var alan = function (f, ad, deger, ek, tam) {
            return '<label class="mgz-alan' + (tam ? ' tam' : '') + '" data-alan="' + f + '"><span>' + ad + '</span>' +
                (ek === 'textarea' ? '<textarea data-f="' + f + '" maxlength="300" autocomplete="street-address">' + esc(deger) + '</textarea>'
                                   : '<input data-f="' + f + '" value="' + esc(deger) + '"' + (ek || '') + '>') + '</label>';
        };
        return adimlarHtml(1) + '<div class="mgz-kasa"><div>' +
            '<div class="mgz-panel"><h4>' + SVG.kamyon + 'Teslimat adresi</h4><div class="mgz-izgara">' +
                alan('adSoyad', 'Ad soyad', adSoyad, ' maxlength="60" autocomplete="name"') +
                alan('telefon', 'Telefon', tel, ' type="tel" inputmode="tel" maxlength="18" autocomplete="tel" placeholder="05xx xxx xx xx"') +
                alan('il', 'İl', k.il || '', ' maxlength="30" autocomplete="address-level1"') +
                alan('ilce', 'İlçe', k.ilce || '', ' maxlength="40" autocomplete="address-level2"') +
                alan('adres', 'Açık adres (mahalle, sokak, no, daire)', k.adres || '', 'textarea', true) +
                alan('not', 'Not (isteğe bağlı)', '', ' maxlength="200" placeholder="ör. kargo şubesinden alacağım"', true) +
            '</div><p class="mgz-dip">Adres ve telefonun yalnız kargo için kullanılır; yalnız site yöneticisi görür.</p></div>' +
            '<div class="mgz-panel"><h4>' + SVG.kart + 'Ödeme · havale / EFT</h4><div class="mgz-havale">' +
                (al.iban ? '<div class="mgz-satir"><span>IBAN</span><code>' + esc(al.iban) + '</code>' +
                           '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(al.iban.replace(/\s+/g, '')) + '">' + SVG.kopya + 'Kopyala</button></div>'
                         : '<div class="mgz-satir"><span>IBAN</span><b>Şu an gösterilemiyor — Mesajlar\'dan sorabilirsin</b></div>') +
                (al.ad ? '<div class="mgz-satir"><span>ALICI</span><b>' + esc(al.ad) + '</b></div>' : '') +
                '<div class="mgz-satir"><span>TUTAR</span><code>' + esc(tl(tutar)) + '</code></div>' +
                '<div class="mgz-satir"><span>AÇIKLAMA</span><code>' + esc(aciklama) + '</code>' +
                    '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(aciklama) + '">' + SVG.kopya + 'Kopyala</button></div></div>' +
                '<p class="mgz-dip" style="margin:0">Açıklamaya bu kodu yaz: ödemen siparişine hemen eşleşir. Havaleyi yaptıktan sonra «Ödemeyi yaptım» tuşuna bas; ödeme kontrol edilince ' +
                    'siparişin kargoya verilir, takip numarası Mesajlar\'a ve Siparişlerim\'e gelir.</p></div>' +
            '</div><div class="mgz-ozet"><div class="mgz-panel"><h4>Sipariş özeti</h4>' + ozetKalemleriHtml(L) +
                '<div style="height:8px"></div>' + kargoSatiri(L) + indirimSatiri(I) +
                '<div class="mgz-ozet-toplam"><span>Toplam</span><b>' + esc(tl(tutar)) + '</b></div>' +
                '<button type="button" class="mgz-tus ana genis" data-is="gonder" id="mgzGonder">' + SVG.tik + 'Ödemeyi yaptım, siparişi gönder</button>' +
                '<p class="mgz-hata" id="mgzHata" role="alert"></p>' +
                '<button type="button" class="mgz-tus genis" data-git="sepet" style="margin-top:10px">' + SVG.geri + 'Sepete dön</button></div></div></div>';
    }
    function tamamHtml() {
        var t = P.tamam;
        return adimlarHtml(2) + '<div class="mgz-tamam"><span class="mgz-buyuk-tik">' + SVG.tik + '</span>' +
            '<h3>Siparişin alındı, teşekkürler!</h3>' +
            '<p>Sipariş kodun: <code>' + esc(t.kod) + '</code></p>' +
            '<p class="mgz-dip">' + esc(t.ozet) + ' · ' + esc(tl(t.tutar)) + '. Ödemen kontrol edilince kargoya verilecek; ' +
            'durumunu Siparişlerim\'den ve Mesajlar\'dan takip edebilirsin.</p>' +
            '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">' +
            '<button type="button" class="mgz-tus ana" data-git="siparislerim">' + SVG.liste + 'Siparişlerim</button>' +
            '<button type="button" class="mgz-tus" data-git="vitrin">' + SVG.vitrin + 'Vitrine dön</button></div></div>';
    }
    function hataGoster(m, alanlar) {
        var h = document.getElementById('mgzHata');
        if (h) h.textContent = m || '';
        var g = document.getElementById('mgzGovde');
        if (!g) return;
        [].forEach.call(g.querySelectorAll('.mgz-alan'), function (l) { l.classList.toggle('hata', !!alanlar && alanlar.indexOf(l.getAttribute('data-alan')) >= 0); });
        if (alanlar && alanlar.length) { var el = g.querySelector('[data-f="' + alanlar[0] + '"]'); if (el) try { el.focus(); } catch (e) { } }
    }
    /* sepetteki ürünlerin tek satırlık adı (eski sipariş alanı urunAd ve mesajlar için) */
    function kalemOzeti(K) {
        return K.map(function (x) { return x.ad + (x.adet > 1 ? ' × ' + x.adet : ''); }).join(', ');
    }
    function gonder() {
        var L = sepet(), kim = ben();
        if (!L.length || !kim) return;
        if (yonetici()) { hataGoster('Yönetici hesabıyla sipariş verilmez.'); return; }
        var F = formAl();
        var adSoyad = String(F.adSoyad || '').replace(/\s+/g, ' ').trim(), tel = telefonDuzen(F.telefon),
            il = String(F.il || '').trim(), ilce = String(F.ilce || '').trim(), adres = String(F.adres || '').replace(/\s+/g, ' ').trim(),
            not = String(F.not || '').trim().slice(0, 200);
        var eksik = [];
        if (adSoyad.length < 3) eksik.push('adSoyad');
        if (!tel) eksik.push('telefon');
        if (il.length < 2) eksik.push('il');
        if (ilce.length < 2) eksik.push('ilce');
        if (adres.length < 10) eksik.push('adres');
        if (eksik.length) {
            hataGoster(eksik.indexOf('telefon') >= 0 && eksik.length === 1 ? 'Telefonu 05xx xxx xx xx biçiminde yaz.' :
                'Kargo için şunları doldur: ' + eksik.map(function (k) { return { adSoyad: 'ad soyad', telefon: 'telefon', il: 'il', ilce: 'ilçe', adres: 'açık adres' }[k]; }).join(', ') + '.', eksik);
            return;
        }
        hataGoster('');
        var d = db();
        if (!d) { hataGoster('Bağlantı kurulamadı; sayfayı yenileyip tekrar dene.'); return; }
        var tus = document.getElementById('mgzGonder');
        if (tus) { tus.disabled = true; tus.textContent = 'Gönderiliyor…'; }
        var K = L.map(function (x) { return { urunId: x.u.id, ad: x.u.ad, adet: x.adet, birimFiyat: x.u.fiyat, tutar: x.tutar, kargoDahil: !!x.u.kargoDahil }; });
        var I = indirimHesap(sepetToplam()), tutar = I.toplam, adet = sepetSayi(), ozet = kalemOzeti(K);      /* destekçi indirimi */
        var belge = {
            tur: 'magaza', uid: kim.uid, email: kim.email || durum('currentUser') || '', name: durum('currentUserName') || kim.displayName || '',
            phone: durum('currentUserPhone') || '', kod: P.kod,
            /* tek kalemli eski alanlar da yazılır (eski sürüm sayfası ve mesajlar okusun) */
            urunId: K[0].urunId, urunAd: ozet.slice(0, 160), adet: adet, birimFiyat: K.length === 1 ? K[0].birimFiyat : 0, tutar: tutar,
            kargoDahil: K.every(function (x) { return x.kargoDahil; }), kalemler: K,
            alici: { adSoyad: adSoyad, telefon: tel, il: il, ilce: ilce, adres: adres }, not: not,
            odeme: 'havale', aciklama: 'KİDEF ' + P.kod, durum: 'bekliyor', gecmis: [{ d: 'bekliyor', t: Date.now() }],
            createdAt: sunucu()
        };
        if (I.oran) { belge.araToplam = I.toplam + I.tutar; belge.indirim = { oran: I.oran, tutar: I.tutar, kaynak: 'ogrDestek' }; }
        d.collection('siparisler').add(belge).then(function () {
            try { localStorage.setItem(ALICI_ANAHTAR + kim.uid, JSON.stringify({ adSoyad: adSoyad, telefon: tel, il: il, ilce: ilce, adres: adres })); } catch (e) { }
            d.collection('mesajlar').add({
                uid: kim.uid, email: belge.email, ad: belge.name || adSoyad, from: 'user', kategori: 'Mağaza',
                text: 'Yeni mağaza siparişi ' + P.kod + ': ' + ozet + ' — ' + tl(tutar) + (I.oran ? ' (destekçi indirimi %' + I.oran + ')' : '') +
                    '. Havaleyi yaptım. Teslimat: ' + il + ' / ' + ilce + '.' + (not ? ' Not: ' + not : ''),
                createdAt: sunucu(), readByAdmin: false, readByUser: true
            }).catch(function () { });
            P.tamam = { kod: P.kod, ozet: ozet, tutar: tutar };
            P.kod = null;
            P.siparisler = null;
            _benimSayi++;
            sepetYaz([]);
            ciz(); rafCiz();
        }).catch(function (e) {
            if (tus) { tus.disabled = false; tus.innerHTML = SVG.tik + 'Ödemeyi yaptım, siparişi gönder'; }
            hataGoster('Sipariş gönderilemedi: ' + hataYaz(e) + '. Lütfen tekrar dene.');
        });
    }

    /* --------------------------------------------- SİPARİŞLERİM */
    function siparisDuzen(id, v) {
        v = v || {};
        var K = Array.isArray(v.kalemler) && v.kalemler.length ? v.kalemler.map(function (x) {
            return { urunId: x.urunId || '', ad: x.ad || '', adet: +x.adet || 1, tutar: +x.tutar || 0 };
        }) : [{ urunId: v.urunId || '', ad: v.urunAd || '', adet: +v.adet || 1, tutar: +v.tutar || 0 }];
        return {
            id: id, uid: v.uid || '', email: v.email || '', name: v.name || '', kod: v.kod || '', urunAd: v.urunAd || kalemOzeti(K), adet: +v.adet || 1,
            kalemler: K,
            araToplam: +v.araToplam || 0, indirim: (v.indirim && +v.indirim.oran > 0) ? { oran: +v.indirim.oran, tutar: +v.indirim.tutar || 0 } : null,
            tutar: +v.tutar || 0, alici: v.alici || {}, not: v.not || '', durum: DURUM[v.durum] ? v.durum : 'bekliyor', gecmis: Array.isArray(v.gecmis) ? v.gecmis : [],
            kargo: v.kargo || null, iptalNeden: v.iptalNeden || '', t: (tarihAl(v.createdAt) || new Date(((v.gecmis || [])[0] || {}).t || 0)).getTime()
        };
    }
    function siparislerimOku() {
        var u = ben(), d = db();
        if (!u || !d) return;
        d.collection('siparisler').where('uid', '==', u.uid).get().then(function (snap) {
            var L = [];
            snap.forEach(function (x) { var v = x.data() || {}; if (v.tur === 'magaza') L.push(siparisDuzen(x.id, v)); });
            L.sort(function (a, b) { return b.t - a.t; });
            P.siparisler = L; _benimSayi = L.length;
            if (pencere() && P.gorunum === 'siparislerim') ciz();
            if (pencere() && P.gorunum === 'odeme') formuDoldur();
            rafCiz();
        }, function (e) { P.siparisler = { hata: hataYaz(e) }; if (pencere() && P.gorunum === 'siparislerim') ciz(); });
    }
    function kargoHtml(o) {
        if (!o.kargo || !o.kargo.takipNo) return '';
        return '<div class="mgz-sip-kargo">' + SVG.kamyon + '<span><b>' + esc(o.kargo.firma || 'Kargo') + '</b> · takip no <code>' + esc(o.kargo.takipNo) + '</code></span>' +
            '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(o.kargo.takipNo) + '">' + SVG.kopya + 'Kopyala</button></div>';
    }
    function takipHtml(o) {
        if (o.durum === 'iptal') return '';
        var A = [['bekliyor', 'Sipariş alındı'], ['onaylandi', 'Ödeme onaylandı'], ['kargoda', 'Kargoda'], ['teslim', 'Teslim edildi']];
        var n = 0; A.forEach(function (a, i) { if (a[0] === o.durum) n = i; });
        return '<div class="mgz-takip">' + A.map(function (a, i) {
            var c = (i < n || o.durum === 'teslim') ? 'bitti' : (i === n ? 'simdi' : '');
            return '<div class="' + c + '"><i>' + (c === 'bitti' ? SVG.tik : '') + '</i>' + a[1] + '</div>';
        }).join('') + '</div>';
    }
    function kalemlerHtml(o) {
        return '<div class="mgz-sip-kalemler">' + o.kalemler.map(function (x) {
            var u = urunBul(x.urunId) || { ad: x.ad, resim: '' };
            return '<div class="mgz-ozet-kalem">' + kapakHtml(u) + '<span>' + esc(x.ad || u.ad) + (x.adet > 1 ? ' <b style="color:#8C99A6">× ' + x.adet + '</b>' : '') + '</span>' +
                (x.tutar ? '<b>' + esc(tl(x.tutar)) + '</b>' : '') + '</div>';
        }).join('') + '</div>';
    }
    function siparislerimHtml() {
        var L = P.siparisler;
        var bas = '<div class="mgz-bas-yazi"><div><h3>Siparişlerim</h3><p>Ödeme, kargo ve teslim durumu</p></div>' +
            '<button type="button" class="mgz-tus kucuk" data-is="tazele">Yenile</button></div>';
        if (!L) return bas + '<p class="mgz-bekle">Siparişlerin yükleniyor…</p>';
        if (L.hata) return bas + '<p class="mgz-hata">Siparişler okunamadı: ' + esc(L.hata) + '</p>';
        if (!L.length) return bas + '<div class="mgz-bos-sepet"><span class="mgz-bos-ikon">' + SVG.liste + '</span><h3>Henüz siparişin yok</h3><p>Verdiğin siparişler burada adım adım görünür.</p>' +
            '<button type="button" class="mgz-tus ana" data-git="vitrin">' + SVG.vitrin + 'Vitrine git</button></div>';
        return bas + '<div class="mgz-siparisler">' + L.map(function (o) {
            var D = DURUM[o.durum];
            return '<article class="mgz-sip"><div class="mgz-sip-bas"><code>' + esc(o.kod) + '</code><time>' + esc(tarihYaz(o.t)) + '</time>' +
                '<span class="mgz-durum ' + D.s + '">' + esc(D.ad) + '</span></div>' +
                takipHtml(o) + kalemlerHtml(o) + indirimSipHtml(o) +
                '<div class="mgz-sip-toplam"><span>Toplam · ' + esc((o.alici.il || '') + ' / ' + (o.alici.ilce || '')) + '</span><b>' + esc(tl(o.tutar)) + '</b></div>' +
                kargoHtml(o) +
                (o.durum === 'iptal' && o.iptalNeden ? '<p class="mgz-dip">Neden: ' + esc(o.iptalNeden) + '</p>' : '') +
                (o.durum === 'bekliyor' ? '<p class="mgz-dip">Ödemen kontrol edilince kargoya verilecek. Bir sorun olursa Mesajlar\'dan yaz.</p>' : '') +
                '</article>';
        }).join('') + '</div>';
    }

    /* --------------------------------------------- YÖNETİM: SİPARİŞLER */
    var SUZGEC = [
        { k: 'bekleyen', ad: 'Ödeme bekleyen', d: ['bekliyor'] },
        { k: 'hazirlanacak', ad: 'Kargoya verilecek', d: ['onaylandi'] },
        { k: 'kargoda', ad: 'Kargoda', d: ['kargoda'] },
        { k: 'biten', ad: 'Teslim edilen', d: ['teslim'] },
        { k: 'iptal', ad: 'İptal', d: ['iptal'] },
        { k: 'hepsi', ad: 'Hepsi', d: null }
    ];
    function yonetimOku(sessiz) {
        var d = db();
        if (!d || !yonetici()) return Promise.resolve();
        return d.collection('siparisler').where('tur', '==', 'magaza').get().then(function (snap) {
            var L = [];
            snap.forEach(function (x) { L.push(siparisDuzen(x.id, x.data())); });
            L.sort(function (a, b) { return b.t - a.t; });
            P.yonetim = L;
            _yeniSayi = L.filter(function (o) { return o.durum === 'bekliyor'; }).length;
            if (!sessiz && pencere() && P.gorunum === 'yonetim') ciz(true);
            sekmelerCiz(); rafCiz();
        }, function (e) { P.yonetim = { hata: hataYaz(e) }; if (pencere() && P.gorunum === 'yonetim') ciz(true); });
    }
    function yonetimHtml() {
        var alt = '<div class="mgz-bas-yazi"><div><h3>Yönetim</h3><p>Siparişler ve ürünler</p></div></div>' +
            '<div class="mgz-alt-sekme"><button type="button" class="mgz-tus' + (P.yAlt === 'siparisler' ? ' yesil' : '') + '" data-yalt="siparisler">' + SVG.liste + 'Siparişler</button>' +
            '<button type="button" class="mgz-tus' + (P.yAlt === 'urunler' ? ' yesil' : '') + '" data-yalt="urunler">' + SVG.canta + 'Ürünler</button></div>';
        return alt + (P.yAlt === 'urunler' ? urunlerDuzenHtml() : siparisYonetHtml());
    }
    function siparisYonetHtml() {
        var L = P.yonetim;
        if (!L) return '<p class="mgz-bekle">Siparişler yükleniyor…</p>';
        if (L.hata) return '<p class="mgz-hata">Siparişler okunamadı: ' + esc(L.hata) + '</p>';
        var sz = SUZGEC.filter(function (s) { return s.k === P.suzgec; })[0] || SUZGEC[0];
        var say = function (s) { return s.d ? L.filter(function (o) { return s.d.indexOf(o.durum) >= 0; }).length : L.length; };
        var M = sz.d ? L.filter(function (o) { return sz.d.indexOf(o.durum) >= 0; }) : L;
        return '<div class="mgz-suzgec">' + SUZGEC.map(function (s) {
                return '<button type="button" data-suzgec="' + s.k + '" class="' + (s.k === sz.k ? 'aktif' : '') + '">' + esc(s.ad) + ' (' + say(s) + ')</button>';
            }).join('') + '</div>' +
            (M.length ? '<div class="mgz-siparisler">' + M.map(yonetSipHtml).join('') + '</div>' : '<p class="mgz-bekle">Bu bölümde sipariş yok.</p>') +
            '<p class="mgz-dip" style="margin-top:12px;"><button type="button" class="mgz-tus kucuk" data-is="tazele">Yenile</button></p>';
    }
    function adresMetni(o) {
        var a = o.alici || {};
        return [a.adSoyad, a.telefon, a.adres, (a.ilce || '') + ' / ' + (a.il || '')].filter(Boolean).join('\n');
    }
    function yonetSipHtml(o) {
        var D = DURUM[o.durum], a = o.alici || {};
        var is = '';
        if (o.durum === 'bekliyor') is = '<button type="button" class="mgz-tus yesil kucuk" data-durum="onaylandi" data-id="' + esc(o.id) + '">' + SVG.tik + 'Ödeme geldi</button>';
        if (o.durum === 'onaylandi') is = '<button type="button" class="mgz-tus yesil kucuk" data-is="kargoAc" data-id="' + esc(o.id) + '">' + SVG.kamyon + 'Kargoya verildi</button>';
        if (o.durum === 'kargoda') is = '<button type="button" class="mgz-tus yesil kucuk" data-durum="teslim" data-id="' + esc(o.id) + '">' + SVG.tik + 'Teslim edildi</button>';
        if (o.durum !== 'teslim' && o.durum !== 'iptal') is += '<button type="button" class="mgz-tus uyari kucuk" data-is="iptalAc" data-id="' + esc(o.id) + '">İptal et</button>';
        is += '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(adresMetni(o)) + '">' + SVG.kopya + 'Adresi kopyala</button>';
        var form = '';
        if (P.kargoAcik === o.id) form = '<div class="mgz-sip-form"><select data-kargo-firma="' + esc(o.id) + '" aria-label="Kargo firması">' +
            KARGO.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select>' +
            '<input data-kargo-no="' + esc(o.id) + '" placeholder="Takip no" maxlength="40" aria-label="Takip numarası">' +
            '<button type="button" class="mgz-tus yesil kucuk" data-is="kargoKaydet" data-id="' + esc(o.id) + '">Kaydet</button>' +
            '<button type="button" class="mgz-tus kucuk" data-is="formKapat">Vazgeç</button></div>';
        if (P.iptalAcik === o.id) form = '<div class="mgz-sip-form"><input data-iptal-neden="' + esc(o.id) + '" placeholder="Neden (alıcıya yazılır, isteğe bağlı)" maxlength="160" style="flex:1 1 220px;">' +
            '<button type="button" class="mgz-tus uyari kucuk" data-is="iptalKaydet" data-id="' + esc(o.id) + '">İptal et</button>' +
            '<button type="button" class="mgz-tus kucuk" data-is="formKapat">Vazgeç</button></div>';
        return '<article class="mgz-sip" data-sip="' + esc(o.id) + '"><div class="mgz-sip-bas"><code>' + esc(o.kod) + '</code><time>' + esc(tarihYaz(o.t)) + '</time>' +
            '<span class="mgz-durum ' + D.s + '">' + esc(D.ad) + '</span></div>' +
            kalemlerHtml(o) + indirimSipHtml(o) +
            '<div class="mgz-sip-toplam"><span>Toplam</span><b>' + esc(tl(o.tutar)) + '</b></div>' +
            '<div class="mgz-sip-ic">' +
                '<span><b>Alıcı:</b> ' + esc(a.adSoyad || '') + ' · <a href="tel:' + esc(String(a.telefon || '').replace(/\s+/g, '')) + '">' + esc(a.telefon || '') + '</a></span>' +
                '<span><b>Adres:</b> ' + esc(a.adres || '') + ', ' + esc(a.ilce || '') + ' / ' + esc(a.il || '') + '</span>' +
                '<span><b>Hesap:</b> ' + esc(o.name || '') + (o.email ? ' · ' + esc(o.email) : '') + '</span>' +
                (o.not ? '<span><b>Not:</b> ' + esc(o.not) + '</span>' : '') +
            '</div>' + kargoHtml(o) +
            (o.durum === 'iptal' && o.iptalNeden ? '<p class="mgz-dip">Neden: ' + esc(o.iptalNeden) + '</p>' : '') +
            '<div class="mgz-sip-is">' + is + '</div>' + form + '</article>';
    }
    function indirimSipHtml(o) {
        return o.indirim ? '<div class="mgz-ozet-satir" style="margin-top:8px"><span>Destekçi indirimi (%' + o.indirim.oran + ')</span>' +
            '<b style="color:#0E7C66">−' + esc(tl(o.indirim.tutar)) + '</b></div>' : '';
    }
    /* «Ödeme geldi»: siparişte destekçi indirimi varsa öğrencinin o günkü hakkı yöneticinin destek defterinden denetlenir */
    function indirimDenetle(id) {
        var o = null;
        (Array.isArray(P.yonetim) ? P.yonetim : []).forEach(function (x) { if (x.id === id) o = x; });
        if (!o || !o.indirim) return Promise.resolve(true);
        var D = window.KidefDestek, sor = function (m) {
            try { if (typeof window.showCustomConfirm === 'function') return Promise.resolve(window.showCustomConfirm(m)); } catch (e) { }
            return Promise.resolve(window.confirm(m));
        };
        var p = (D && typeof D.ogrIndirimBul === 'function') ? D.ogrIndirimBul(o.uid, o.t || Date.now()) : Promise.resolve(null);
        return p.then(function (h) {
            if (h && h.oran >= o.indirim.oran) return true;
            return sor('Bu siparişte %' + o.indirim.oran + ' destekçi indirimi (−' + tl(o.indirim.tutar) + ') var, ' +
                (h ? 'ama öğrencinin sipariş günündeki indirim hakkı %' + (h.oran || 0) + ' görünüyor.' : 'ama öğrencinin hakkı denetlenemedi.') +
                '\nÖdeme hesaba geldiyse yine de onaylansın mı?');
        }, function () { return sor('Destekçi indirimi denetlenemedi. Ödeme hesaba geldiyse yine de onaylansın mı?'); });
    }
    function aliciyaMesaj(o, yeni, g) {
        var urun = o.urunAd || kalemOzeti(o.kalemler || []);
        var t = {
            onaylandi: 'Mağaza siparişin (' + o.kod + ' · ' + urun + ') için ödemen onaylandı. Siparişin hazırlanıyor; kargoya verince takip numarasını buradan yazacağız.',
            kargoda: 'Mağaza siparişin (' + o.kod + ' · ' + urun + ') kargoya verildi: ' + ((g.kargo && g.kargo.firma) || 'kargo') + ' · takip no ' + ((g.kargo && g.kargo.takipNo) || '') +
                '. Ana sayfadaki Mağaza › Siparişlerim\'den de takip edebilirsin.',
            teslim: 'Mağaza siparişin (' + o.kod + ') teslim edildi. İyi çalışmalar!',
            iptal: 'Mağaza siparişin (' + o.kod + ') iptal edildi' + (g.iptalNeden ? ': ' + g.iptalNeden : '') + '. Ödeme yaptıysan iade için bu mesaja yazabilirsin.'
        }[yeni];
        if (!t || !o.uid) return Promise.resolve(false);
        return db().collection('mesajlar').add({
            uid: o.uid, email: o.email || '', ad: o.name || ((o.alici || {}).adSoyad) || 'Kullanıcı', from: 'admin', kategori: 'Mağaza', text: t,
            createdAt: sunucu(), readByAdmin: true, readByUser: false
        }).then(function () { return true; }, function () { return false; });
    }
    function durumDegis(id, yeni, ek) {
        var L = P.yonetim, o = null;
        if (Array.isArray(L)) L.forEach(function (x) { if (x.id === id) o = x; });
        if (!o || !yonetici()) return;
        var g = { durum: yeni, guncelleme: sunucu(), gecmis: (o.gecmis || []).concat([{ d: yeni, t: Date.now() }]) };
        if (yeni === 'kargoda') g.kargo = { firma: (ek && ek.firma) || 'Kargo', takipNo: (ek && ek.takipNo) || '' };
        if (yeni === 'iptal') g.iptalNeden = (ek && ek.neden) || '';
        var art = pencere() && pencere().querySelector('[data-sip="' + id + '"]');
        if (art) [].forEach.call(art.querySelectorAll('button'), function (b) { b.disabled = true; });
        db().collection('siparisler').doc(id).update(g).then(function () {
            return aliciyaMesaj(o, yeni, g);
        }).then(function () {
            P.kargoAcik = null; P.iptalAcik = null;
            return yonetimOku();
        }).catch(function (e) {
            if (art) [].forEach.call(art.querySelectorAll('button'), function (b) { b.disabled = false; });
            try { (window.showCustomAlert || window.alert)('Sipariş güncellenemedi: ' + hataYaz(e)); } catch (x) { }
        });
    }

    /* --------------------------------------------- YÖNETİM: ÜRÜNLER */
    function duzenBaslat() { P.duzen = urunler().map(function (u) { return JSON.parse(JSON.stringify(u)); }); }
    function urunlerDuzenHtml() {
        if (!P.duzen) duzenBaslat();
        var alan = function (i, k, ad, deger, ek) {
            return '<label class="mgz-alan"><span>' + ad + '</span><input data-u="' + i + '" data-k="' + k + '" value="' + esc(deger) + '"' + (ek || '') + '></label>';
        };
        var s = P.duzen.map(function (u, i) {
            return '<div class="mgz-duzen-urun">' + kapakHtml(u) + '<div class="mgz-izgara">' +
                alan(i, 'ad', 'Ad', u.ad, ' maxlength="80"') +
                alan(i, 'kisa', 'Kısa açıklama', u.kisa, ' maxlength="120"') +
                '<label class="mgz-alan tam"><span>Ayrıntılar (her satır bir madde)</span><textarea data-u="' + i + '" data-k="ayrinti" maxlength="900">' +
                    esc((u.ayrinti || []).join('\n')) + '</textarea></label>' +
                alan(i, 'fiyat', 'Fiyat (TL)', u.fiyat, ' type="number" min="1" step="1" inputmode="numeric"') +
                '<label class="mgz-alan"><span>Durum</span><select data-u="' + i + '" data-k="durum">' +
                    [['satista', 'Satışta'], ['tukendi', 'Tükendi'], ['gizli', 'Gizli (yalnız yönetici görür)']].map(function (x) {
                        return '<option value="' + x[0] + '"' + (u.durum === x[0] ? ' selected' : '') + '>' + x[1] + '</option>';
                    }).join('') + '</select></label>' +
                '<label class="mgz-alan"><span>Kategori</span><select data-u="' + i + '" data-k="kategori">' +
                    KATEGORI.map(function (x) { return '<option value="' + x.k + '"' + (u.kategori === x.k ? ' selected' : '') + '>' + esc(x.ad) + '</option>'; }).join('') + '</select></label>' +
                alan(i, 'sira', 'Sıra', u.sira, ' type="number" step="1" inputmode="numeric"') +
                alan(i, 'resim', 'Resim (site içi yol ya da https adresi)', u.resim, ' maxlength="500"').replace('class="mgz-alan"', 'class="mgz-alan tam"') +
                '<label class="mgz-onay"><input type="checkbox" data-u="' + i + '" data-k="kargoDahil"' + (u.kargoDahil ? ' checked' : '') + '> Fiyata kargo dahil</label>' +
                '<label class="mgz-onay"><input type="checkbox" data-u="' + i + '" data-k="yeni"' + (u.yeni ? ' checked' : '') + '> «Yeni» rozeti</label>' +
                '<div class="tam"><button type="button" class="mgz-tus uyari kucuk" data-is="urunSil" data-u="' + i + '">Ürünü kaldır</button></div>' +
                '</div></div>';
        }).join('');
        return s + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" class="mgz-tus" data-is="urunEkle">+ Yeni ürün</button>' +
            '<button type="button" class="mgz-tus yesil" data-is="urunKaydet" id="mgzUrunKaydet">' + SVG.tik + 'Kaydet</button>' +
            '<span class="mgz-hata" id="mgzDuzenHata" role="alert"></span></div>' +
            '<p class="mgz-dip">Kaydedince vitrin herkes için değişir. Hazır resimler: sistem/magaza/turetme-carki.webp, harf-avi.webp, kok-ailesi.webp, yaz-sil-kartlari.webp. ' +
            'Başka resim için resmi gönder ya da https ile başlayan bir resim adresi yaz.</p>';
    }
    function duzenOku(el) {
        var i = +el.getAttribute('data-u'), k = el.getAttribute('data-k'), u = P.duzen && P.duzen[i];
        if (!u || !k) return;
        if (k === 'kargoDahil' || k === 'yeni') u[k] = !!el.checked;
        else if (k === 'ayrinti') u.ayrinti = String(el.value || '').split('\n');
        else if (k === 'fiyat' || k === 'sira') u[k] = +el.value || 0;
        else u[k] = el.value;
    }
    function urunleriKaydet() {
        var h = document.getElementById('mgzDuzenHata');
        var L = (P.duzen || []).map(urunDuzen);
        var hata = '';
        L.forEach(function (u, i) {
            if (!hata && !u.ad) hata = (i + 1) + '. ürünün adı yok.';
            if (!hata && u.durum !== 'gizli' && !(u.fiyat > 0)) hata = '«' + u.ad + '» için fiyat yaz.';
            var r = String((P.duzen[i] || {}).resim || '').trim();
            if (!hata && r && !u.resim) hata = '«' + u.ad + '» resim adresi geçersiz (site içi yol ya da https adresi olmalı).';
        });
        var idler = {};
        L.forEach(function (u) { if (!hata && idler[u.id]) hata = 'Aynı kimlikte iki ürün var.'; idler[u.id] = 1; });
        if (hata) { if (h) h.textContent = hata; return; }
        var d = db(), kim = ben();
        if (!d || !yonetici()) { if (h) h.textContent = 'Yalnız yönetici kaydedebilir.'; return; }
        var tus = document.getElementById('mgzUrunKaydet');
        if (tus) tus.disabled = true;
        d.collection('ayarlar').doc('magaza').set({ urunler: L, guncelleme: sunucu(), guncelleyen: kim ? kim.uid : '' }).then(function () {
            _katalog = L;
            try { localStorage.setItem(ONBELLEK, JSON.stringify({ urunler: L, t: Date.now() })); } catch (e) { }
            P.duzen = null;
            if (h) h.textContent = '';
            ciz(); rafCiz();
            var h2 = document.getElementById('mgzDuzenHata');
            if (h2) { h2.style.color = '#0E7C66'; h2.textContent = 'Kaydedildi.'; }
        }).catch(function (e) {
            if (tus) tus.disabled = false;
            if (h) h.textContent = 'Kaydedilemedi: ' + hataYaz(e);
        });
    }

    /* ------------------------------------------------------------------ OLAYLAR */
    var _girisSonrasi = null;
    function tikla(e) {
        var t = e.target;
        if (t && t.id === ORT_ID) { kapat(); return; }                       /* boşluğa tıklama */
        var b = t && t.closest ? t.closest('button, [data-git]') : null;
        if (!b) return;
        var kopya = b.getAttribute('data-kopya');
        if (kopya != null) { kopyala(kopya, b); return; }
        var git = b.getAttribute('data-git');
        if (git) {
            if (git === 'odeme') { ac('odeme'); return; }
            P.gorunum = git;
            if (git === 'vitrin') P.tamam = null;
            ciz();
            if (git === 'siparislerim') siparislerimOku();
            if (git === 'yonetim') yonetimOku();
            return;
        }
        var ur = b.getAttribute('data-urun');
        if (ur) { P.urunId = ur; P.adet = 1; P.gorunum = 'urun'; ciz(); return; }
        var sp = b.getAttribute('data-sepete');
        if (sp) { sepeteEkleTus(sp, b, 1); return; }
        var kt = b.getAttribute('data-kat');
        if (kt) { _kat = kt; ciz(); rafCiz(); return; }
        var sa = b.getAttribute('data-sadet');
        if (sa) {
            var x = sepet().filter(function (y) { return y.u.id === sa; })[0];
            if (x) { sepetAdet(sa, x.adet + (+b.getAttribute('data-d') || 0)); ciz(); rafCiz(); }
            return;
        }
        var sl = b.getAttribute('data-sil');
        if (sl) { sepettenCikar(sl); ciz(); rafCiz(); return; }
        var sz = b.getAttribute('data-suzgec');
        if (sz) { P.suzgec = sz; P.kargoAcik = P.iptalAcik = null; ciz(); return; }
        var ya = b.getAttribute('data-yalt');
        if (ya) { P.yAlt = ya; if (ya === 'urunler') P.duzen = null; ciz(); return; }
        var dz = b.getAttribute('data-durum');
        if (dz) {
            var did = b.getAttribute('data-id');
            if (dz === 'onaylandi') indirimDenetle(did).then(function (e) { if (e) durumDegis(did, dz); });     /* destekçi indirimi */
            else durumDegis(did, dz);
            return;
        }
        var is = b.getAttribute('data-is'), id = b.getAttribute('data-id');
        if (is === 'kapat') kapat();
        else if (is === 'arti') adetDegis(1);
        else if (is === 'eksi') adetDegis(-1);
        else if (is === 'sepeteEkle') sepeteEkleTus(P.urunId, null, P.adet);
        else if (is === 'hemenAl') { if (sepeteEkle(P.urunId, P.adet)) { rafCiz(); ac(ben() && !yonetici() ? 'odeme' : 'sepet'); } }
        else if (is === 'gonder') gonder();
        else if (is === 'giris') {
            _girisSonrasi = { gorunum: 'odeme' };
            kapat();
            try { if (typeof window.showLoginModal === 'function') window.showLoginModal(); } catch (x) { }
        }
        else if (is === 'tazele') { if (P.gorunum === 'yonetim') { P.yonetim = null; ciz(); yonetimOku(); } else { P.siparisler = null; ciz(); siparislerimOku(); } }
        else if (is === 'kargoAc') { P.kargoAcik = id; P.iptalAcik = null; ciz(true); }
        else if (is === 'iptalAc') { P.iptalAcik = id; P.kargoAcik = null; ciz(true); }
        else if (is === 'formKapat') { P.kargoAcik = P.iptalAcik = null; ciz(true); }
        else if (is === 'kargoKaydet') {
            var g = document.getElementById('mgzGovde');
            var f = g && g.querySelector('[data-kargo-firma="' + id + '"]'), n = g && g.querySelector('[data-kargo-no="' + id + '"]');
            var no = n ? String(n.value || '').trim() : '';
            if (!no) { if (n) { n.style.borderColor = '#E74C3C'; n.focus(); } return; }
            durumDegis(id, 'kargoda', { firma: f ? f.value : 'Kargo', takipNo: no });
        }
        else if (is === 'iptalKaydet') {
            var g2 = document.getElementById('mgzGovde'), ne = g2 && g2.querySelector('[data-iptal-neden="' + id + '"]');
            durumDegis(id, 'iptal', { neden: ne ? String(ne.value || '').trim().slice(0, 160) : '' });
        }
        else if (is === 'urunEkle') {
            if (!P.duzen) duzenBaslat();
            P.duzen.push({ id: 'u' + Date.now().toString(36), ad: '', kisa: '', ayrinti: [], fiyat: 0, kargoDahil: true, resim: '', durum: 'gizli',
                           kategori: 'oyun', yeni: true, sira: P.duzen.length + 1 });
            ciz();
        }
        else if (is === 'urunSil') {
            var i = +b.getAttribute('data-u');
            if (P.duzen && P.duzen[i]) { P.duzen.splice(i, 1); ciz(); }
        }
        else if (is === 'urunKaydet') urunleriKaydet();
    }
    function yazildi(e) {
        var t = e.target;
        if (!t) return;
        if (t.hasAttribute && t.hasAttribute('data-u') && t.hasAttribute('data-k')) { duzenOku(t); return; }
        if (t.hasAttribute && t.hasAttribute('data-f')) {
            var l = t.closest ? t.closest('.mgz-alan') : null;
            if (l && l.classList.contains('hata')) l.classList.remove('hata');
        }
    }
    function rafTikla(e) {
        var t = e.target;
        var b = t && t.closest ? t.closest('[data-urun], [data-ac], [data-sepete], [data-kat]') : null;
        if (!b || b.disabled) return;
        var sp = b.getAttribute('data-sepete');
        if (sp) { sepeteEkleTus(sp, b, 1); return; }
        var kt = b.getAttribute('data-kat');
        if (kt && b.tagName === 'BUTTON') { _kat = kt; rafCiz(); return; }
        var u = b.getAttribute('data-urun');
        if (u) { ac('urun', u); return; }
        var a = b.getAttribute('data-ac');
        if (a) ac(a);
    }

    /* ------------------------------------------------------------------ AÇILIŞ */
    var _sonUid = null, _sonRol = null;
    function hesapDegisti() {
        var u = ben(), uid = u ? u.uid : null, r = rol();
        if (uid === _sonUid && r === _sonRol) return;
        _sonUid = uid; _sonRol = r;
        _benimSayi = 0; _yeniSayi = 0; P.siparisler = null; P.yonetim = null;
        rafCiz();
        if (uid && r !== 'admin') siparislerimOku();
        if (uid && r === 'admin') yonetimOku(true);
        if (pencere()) ciz(true);
        if (uid && _girisSonrasi) {
            var g = _girisSonrasi; _girisSonrasi = null;
            setTimeout(function () { ac(g.gorunum, g.urunId); }, 700);
        }
    }
    function kur() {
        var b = document.getElementById(BOLUM_ID), raf = document.getElementById(RAF_ID);
        if (!b || !raf) return false;
        if (!raf.__mgz) { raf.__mgz = 1; raf.addEventListener('click', rafTikla); rafCiz(); }
        return true;
    }
    function basla() {
        stilKur();
        kur();
        var tur = 0, baglandi = false;
        var z = setInterval(function () {
            tur++;
            kur();
            if (!baglandi && db()) {
                baglandi = true;
                katalogYukle().then(rafCiz);
                try { firebase.auth().onAuthStateChanged(function () { setTimeout(hesapDegisti, 400); }); } catch (e) { }
            }
            hesapDegisti();                               /* rol asenkron geliyor */
            if (tur > 150) clearInterval(z);              /* ~5 dk sonra yoklama durur; giriş/çıkış olayı sürer */
        }, 2000);
        /* başka sekmede sepet değişirse rozet tazelensin */
        window.addEventListener('storage', function (e) { if (e.key === SEPET_ANAHTAR) { rafCiz(); if (pencere()) ciz(true); } });
        /* yönetici sayfası açık kaldıkça yeni sipariş rozeti 10 dakikada bir tazelenir */
        setInterval(function () { if (yonetici() && !document.hidden) yonetimOku(true); }, 600000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
    else basla();

    window.KidefMagaza = {
        ac: ac, kapat: kapat, rafCiz: rafCiz, katalogYukle: katalogYukle,
        /* deneme için */
        _urunler: urunler, _telefon: telefonDuzen, _durum: function () { return P; }, _sepet: sepet
    };
})();
