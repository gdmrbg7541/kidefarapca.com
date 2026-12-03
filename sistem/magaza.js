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

    /* ------------------------------------------------------------------ ÜRÜNLER */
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
        return {
            id: (String(u.id || '').replace(/[^\w-]/g, '').slice(0, 40)) || ('u' + (i + 1)),
            ad: String(u.ad || '').trim().slice(0, 80),
            kisa: String(u.kisa || '').trim().slice(0, 120),
            ayrinti: ay.map(function (x) { return String(x || '').trim().slice(0, 140); }).filter(Boolean).slice(0, 8),
            fiyat: f > 0 ? f : 0,
            kargoDahil: u.kargoDahil !== false,
            resim: resimGuvenli(u.resim),
            durum: (u.durum === 'tukendi' || u.durum === 'gizli') ? u.durum : 'satista',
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

    /* ------------------------------------------------------------------ BİÇİM */
    function stilKur() {
        if (document.getElementById('mgzStil')) return;
        var s = document.createElement('style');
        s.id = 'mgzStil';
        s.textContent = [
            '#magaza .kbas .mgz-tente{ transform-box:view-box; transform-origin:32px 14px; animation:mgzTente 4.5s ease-in-out infinite; }',
            '#magaza .kbas .mgz-kitap{ transform-box:view-box; transform-origin:41px 51px; animation:mgzKitap 4.5s ease-in-out infinite; }',
            '@keyframes mgzTente{ 0%,100%{ transform:scaleY(1); } 50%{ transform:scaleY(1.06); } }',
            '@keyframes mgzKitap{ 0%,70%,100%{ transform:rotate(0); } 80%{ transform:rotate(-7deg); } 90%{ transform:rotate(4deg); } }',
            '#magaza .mgz-ust{ display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin:0 0 4px; }',
            '#magaza .mgz-alt{ margin:0; color:#5F6B7A; font-size:.95rem; }',
            '#magaza .mgz-ust-sag{ display:flex; gap:8px; flex-wrap:wrap; }',
            '.mgz-cip{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; gap:7px; min-height:40px; padding:7px 14px;',
            '  border-radius:999px; border:1.5px solid #CFE9E2; background:#F2FBF8; color:#0E7C66; font-weight:800; font-size:.92rem; }',
            '.mgz-cip svg{ width:18px; height:18px; }',
            '.mgz-cip .mgz-say{ background:#E74C3C; color:#fff; border-radius:999px; padding:1px 8px; font-size:.8rem; }',
            '#magaza .mgz-raf-ic{ display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 230px)); gap:22px; padding:16px 8px 0; align-items:end; }',
            '#magaza .mgz-tahta{ height:14px; border-radius:4px; margin:0 0 6px; background:linear-gradient(#CC9058,#A8693A);',
            '  box-shadow:0 7px 12px rgba(80,45,15,.22), inset 0 2px 0 rgba(255,255,255,.25); }',
            '#magaza .mgz-bos{ color:#7A8794; padding:10px 6px 14px; }',
            '.mgz-kart{ font-family:inherit; cursor:pointer; appearance:none; text-align:center; color:#2c3e50; background:#fff;',
            '  border:1px solid #EEF1F5; border-radius:14px; padding:12px 12px 14px; display:flex; flex-direction:column; align-items:center; gap:6px;',
            '  box-shadow:0 6px 16px rgba(0,0,0,.10); transition:transform .25s, box-shadow .25s; position:relative; }',
            '.mgz-kart:hover, .mgz-kart:focus-visible{ transform:translateY(-4px); box-shadow:0 14px 26px rgba(0,0,0,.15); }',
            '.mgz-kapak{ display:block; width:100%; aspect-ratio:7/10; border-radius:3px 9px 9px 3px; overflow:hidden; background:#F5F7FA;',
            '  box-shadow:inset 5px 0 0 rgba(0,0,0,.10), 0 4px 10px rgba(0,0,0,.20); }',
            '.mgz-kapak img, .mgz-kapak svg{ width:100%; height:100%; object-fit:cover; display:block; }',
            '.mgz-kart-ad{ font-weight:800; font-size:1.05rem; line-height:1.25; }',
            '.mgz-kart-kisa{ font-size:.86rem; color:#6B7785; line-height:1.3; }',
            '.mgz-fiyat{ display:inline-flex; align-items:baseline; gap:6px; flex-wrap:wrap; justify-content:center; }',
            '.mgz-fiyat b{ font-size:1.35rem; color:#C0392B; font-variant-numeric:tabular-nums; }',
            '.mgz-fiyat small{ color:#0E7C66; font-weight:800; font-size:.82rem; }',
            '.mgz-al{ display:inline-flex; align-items:center; gap:8px; background:#16A085; color:#fff; border-radius:999px; padding:9px 18px;',
            '  font-weight:800; min-height:42px; box-sizing:border-box; }',
            '.mgz-al svg{ width:18px; height:18px; }',
            '.mgz-kart.tukendi .mgz-al{ background:#95A5A6; }',
            '.mgz-kart.gizli{ opacity:.65; }',
            '.mgz-etiket{ position:absolute; top:10px; left:10px; background:#2c3e50; color:#fff; font-size:.75rem; font-weight:800; padding:3px 9px; border-radius:999px; }',
            /* pencere */
            '#mgzOrt{ position:fixed; inset:0; z-index:100000; background:rgba(20,30,40,.55); display:flex; align-items:center; justify-content:center; padding:16px; }',
            '#mgzKutu{ width:min(1000px, 100%); max-height:min(92vh, 920px); background:#fff; border-radius:18px; overflow:hidden; display:flex;',
            '  flex-direction:column; box-shadow:0 30px 80px rgba(0,0,0,.35); color:#2c3e50; }',
            '#mgzKutu .mgz-bas{ display:flex; align-items:center; gap:10px; padding:10px 12px 10px 16px; background:linear-gradient(135deg,#16A085,#1ABC9C); color:#fff; flex-wrap:wrap; }',
            '#mgzKutu .mgz-bas > svg{ width:34px; height:34px; flex:0 0 auto; background:#fff; border-radius:10px; padding:3px; }',
            '#mgzKutu .mgz-bas b{ font-size:1.2rem; }',
            '#mgzKutu .mgz-sekmeler{ display:flex; gap:6px; margin-inline-start:auto; flex-wrap:wrap; }',
            '#mgzKutu .mgz-sekme{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; gap:6px; min-height:40px; padding:6px 13px;',
            '  border-radius:999px; border:1.5px solid rgba(255,255,255,.6); background:transparent; color:#fff; font-weight:800; font-size:.9rem; }',
            '#mgzKutu .mgz-sekme svg{ width:17px; height:17px; }',
            '#mgzKutu .mgz-sekme.aktif{ background:#fff; color:#0E7C66; border-color:#fff; }',
            '#mgzKutu .mgz-sekme .mgz-say{ background:#E74C3C; color:#fff; border-radius:999px; padding:0 7px; font-size:.78rem; }',
            '#mgzKutu .mgz-kapat{ font-family:inherit; cursor:pointer; width:42px; height:42px; border-radius:50%; border:none; background:rgba(255,255,255,.2);',
            '  color:#fff; font-size:1.6rem; line-height:1; }',
            '#mgzKutu .mgz-govde{ overflow:auto; padding:18px; -webkit-overflow-scrolling:touch; }',
            '#mgzKutu .mgz-urun{ display:grid; grid-template-columns:minmax(0, 300px) minmax(0, 1fr); gap:24px; align-items:start; }',
            '#mgzKutu .mgz-sol{ display:flex; flex-direction:column; gap:10px; }',
            '#mgzKutu .mgz-sol .mgz-kapak{ max-width:300px; }',
            '#mgzKutu h3{ margin:4px 0 2px; font-size:1.35rem; }',
            '#mgzKutu .mgz-kisa{ margin:0; color:#5F6B7A; }',
            '#mgzKutu .mgz-maddeler{ list-style:none; margin:4px 0 0; padding:0; display:flex; flex-direction:column; gap:6px; }',
            '#mgzKutu .mgz-maddeler li{ display:flex; gap:8px; align-items:flex-start; line-height:1.35; }',
            '#mgzKutu .mgz-maddeler svg{ width:18px; height:18px; flex:0 0 auto; color:#16A085; margin-top:1px; }',
            '#mgzKutu .mgz-urun-sec{ display:flex; gap:8px; flex-wrap:wrap; margin:0 0 14px; }',
            '#mgzKutu .mgz-urun-sec button{ font-family:inherit; cursor:pointer; min-height:40px; padding:6px 12px; border-radius:10px; border:1.5px solid #E2E8EF; background:#fff; font-weight:700; }',
            '#mgzKutu .mgz-urun-sec button.aktif{ border-color:#16A085; background:#E8F8F4; color:#0E7C66; }',
            '#mgzKutu .mgz-blok{ border:1px solid #E9EEF5; border-radius:14px; padding:14px; margin:0 0 12px; background:#FBFCFD; }',
            '#mgzKutu .mgz-blok-bas{ margin:0 0 10px; font-weight:800; font-size:.82rem; letter-spacing:.04em; color:#0E7C66; text-transform:uppercase; }',
            '#mgzKutu .mgz-adet{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; }',
            '#mgzKutu .mgz-adet button{ font-family:inherit; cursor:pointer; width:44px; height:44px; border-radius:50%; border:1.5px solid #CFE9E2; background:#fff;',
            '  color:#0E7C66; font-size:1.4rem; font-weight:800; line-height:1; }',
            '#mgzKutu .mgz-adet output{ min-width:34px; text-align:center; font-size:1.3rem; font-weight:800; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-toplam{ margin-inline-start:auto; font-weight:800; font-size:1.25rem; color:#C0392B; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-toplam small{ color:#0E7C66; font-size:.8rem; margin-inline-start:4px; }',
            '#mgzKutu .mgz-izgara{ display:grid; grid-template-columns:1fr 1fr; gap:10px 12px; }',
            '#mgzKutu .mgz-izgara .tam{ grid-column:1 / -1; }',
            '#mgzKutu label.mgz-alan{ display:flex; flex-direction:column; gap:5px; font-weight:700; font-size:.88rem; color:#4A5866; }',
            '#mgzKutu .mgz-alan input, #mgzKutu .mgz-alan textarea, #mgzKutu .mgz-alan select{ font-family:inherit; font-size:1rem; padding:10px 12px;',
            '  border:1.5px solid #DCE3EA; border-radius:10px; background:#fff; color:#2c3e50; min-height:44px; box-sizing:border-box; width:100%; }',
            '#mgzKutu .mgz-alan textarea{ min-height:76px; resize:vertical; }',
            '#mgzKutu .mgz-alan input:focus, #mgzKutu .mgz-alan textarea:focus, #mgzKutu .mgz-alan select:focus{ outline:none; border-color:#16A085; box-shadow:0 0 0 3px rgba(22,160,133,.15); }',
            '#mgzKutu .mgz-alan.hata input, #mgzKutu .mgz-alan.hata textarea{ border-color:#E74C3C; }',
            '#mgzKutu .mgz-satir{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:6px 0; border-bottom:1px dashed #E2E8EF; }',
            '#mgzKutu .mgz-satir:last-of-type{ border-bottom:none; }',
            '#mgzKutu .mgz-satir > span{ min-width:84px; font-size:.78rem; font-weight:800; color:#7A8794; letter-spacing:.04em; }',
            '#mgzKutu .mgz-satir code{ font-family:inherit; font-size:1rem; font-weight:800; background:#fff; border:1px solid #E2E8EF; border-radius:8px; padding:4px 8px;',
            '  word-break:break-all; font-variant-numeric:tabular-nums; }',
            '#mgzKutu .mgz-dip{ margin:8px 0 0; font-size:.86rem; color:#6B7785; line-height:1.45; }',
            '#mgzKutu .mgz-tus{ font-family:inherit; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px;',
            '  padding:9px 16px; border-radius:12px; border:1.5px solid #DCE3EA; background:#fff; color:#2c3e50; font-weight:800; font-size:.95rem; }',
            '#mgzKutu .mgz-tus svg{ width:18px; height:18px; }',
            '#mgzKutu .mgz-tus.kucuk{ min-height:36px; padding:5px 11px; font-size:.85rem; border-radius:10px; }',
            '#mgzKutu .mgz-tus.ana{ background:#16A085; border-color:#16A085; color:#fff; }',
            '#mgzKutu .mgz-tus.ana:disabled{ opacity:.6; cursor:default; }',
            '#mgzKutu .mgz-tus.uyari{ color:#C0392B; border-color:#F2C4BE; }',
            '#mgzKutu .mgz-tus.genis{ width:100%; }',
            '#mgzKutu .mgz-hata{ color:#C0392B; font-weight:700; font-size:.9rem; margin:8px 0 0; }',
            '#mgzKutu .mgz-hata:empty{ display:none; }',
            '#mgzKutu .mgz-tamam{ text-align:center; padding:18px 8px; }',
            '#mgzKutu .mgz-tamam .mgz-buyuk-tik{ width:72px; height:72px; border-radius:50%; background:#E8F8F4; color:#16A085; display:inline-flex;',
            '  align-items:center; justify-content:center; margin:0 0 10px; }',
            '#mgzKutu .mgz-tamam .mgz-buyuk-tik svg{ width:40px; height:40px; }',
            '#mgzKutu .mgz-tamam code{ font-family:inherit; font-size:1.3rem; font-weight:800; background:#FFF6EC; border:1px solid #F3DCC2; border-radius:10px; padding:4px 12px; }',
            /* sipariş kartları */
            '#mgzKutu .mgz-siparisler{ display:flex; flex-direction:column; gap:12px; }',
            '#mgzKutu .mgz-sip{ border:1px solid #E9EEF5; border-radius:14px; padding:12px 14px; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.05); }',
            '#mgzKutu .mgz-sip-bas{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; }',
            '#mgzKutu .mgz-sip-bas code{ font-family:inherit; font-weight:800; font-size:1.02rem; }',
            '#mgzKutu .mgz-sip-bas time{ color:#7A8794; font-size:.85rem; }',
            '#mgzKutu .mgz-durum{ margin-inline-start:auto; font-size:.8rem; font-weight:800; padding:4px 10px; border-radius:999px; }',
            '#mgzKutu .mgz-durum.sari{ background:#FEF5DC; color:#9A6B00; } #mgzKutu .mgz-durum.mavi{ background:#E6F1FC; color:#1F5F99; }',
            '#mgzKutu .mgz-durum.mor{ background:#F0EAFB; color:#6236B0; } #mgzKutu .mgz-durum.yesil{ background:#E8F8F4; color:#0E7C66; }',
            '#mgzKutu .mgz-durum.gri{ background:#EEF1F4; color:#5F6B7A; }',
            '#mgzKutu .mgz-sip-ic{ margin:8px 0 0; display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:6px 16px; font-size:.92rem; line-height:1.45; }',
            '#mgzKutu .mgz-sip-ic b{ color:#4A5866; }',
            '#mgzKutu .mgz-sip-kargo{ margin:8px 0 0; display:flex; align-items:center; gap:8px; flex-wrap:wrap; background:#F7F3FE; border-radius:10px; padding:7px 10px; }',
            '#mgzKutu .mgz-sip-kargo svg{ width:20px; height:20px; color:#6236B0; }',
            '#mgzKutu .mgz-sip-is{ margin:10px 0 0; display:flex; gap:8px; flex-wrap:wrap; align-items:center; }',
            '#mgzKutu .mgz-sip-form{ display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:10px 0 0; }',
            '#mgzKutu .mgz-sip-form select, #mgzKutu .mgz-sip-form input{ font-family:inherit; font-size:.95rem; padding:8px 10px; border:1.5px solid #DCE3EA; border-radius:10px; min-height:40px; }',
            '#mgzKutu .mgz-suzgec{ display:flex; gap:6px; flex-wrap:wrap; margin:0 0 12px; }',
            '#mgzKutu .mgz-suzgec button{ font-family:inherit; cursor:pointer; min-height:38px; padding:5px 12px; border-radius:999px; border:1.5px solid #E2E8EF; background:#fff; font-weight:800; font-size:.86rem; }',
            '#mgzKutu .mgz-suzgec button.aktif{ background:#2c3e50; border-color:#2c3e50; color:#fff; }',
            '#mgzKutu .mgz-alt-sekme{ display:flex; gap:8px; margin:0 0 14px; }',
            '#mgzKutu .mgz-duzen-urun{ display:grid; grid-template-columns:110px minmax(0,1fr); gap:12px; border:1px solid #E9EEF5; border-radius:14px; padding:12px; margin:0 0 12px; }',
            '#mgzKutu .mgz-duzen-urun .mgz-kapak{ width:110px; }',
            '#mgzKutu .mgz-onay{ display:flex; align-items:center; gap:8px; font-weight:700; font-size:.92rem; min-height:40px; }',
            '#mgzKutu .mgz-onay input{ width:22px; height:22px; }',
            '#mgzKutu .mgz-bekle{ color:#7A8794; padding:16px 4px; }',
            '@media (max-width: 760px){',
            '  #mgzKutu .mgz-urun{ grid-template-columns:1fr; }',
            '  #mgzKutu .mgz-sol{ flex-direction:row; flex-wrap:wrap; align-items:flex-start; gap:12px; }',
            '  #mgzKutu .mgz-sol .mgz-kapak{ width:120px; }',
            '  #mgzKutu .mgz-sol .mgz-bilgi{ flex:1 1 180px; min-width:0; }',
            '}',
            '@media (max-width: 600px){',
            '  #mgzOrt{ padding:0; }',
            '  #mgzKutu{ width:100%; height:100%; max-height:none; border-radius:0; }',
            '  #mgzKutu .mgz-govde{ padding:14px 12px 24px; }',
            '  #mgzKutu .mgz-izgara{ grid-template-columns:1fr; }',
            '  #mgzKutu .mgz-bas{ position:relative; padding:10px 62px 10px 12px; }',
            '  #mgzKutu .mgz-kapat{ position:absolute; top:8px; right:10px; }',
            '  #mgzKutu .mgz-sekmeler{ width:100%; margin-inline-start:0; }',
            '  #mgzKutu .mgz-sekme{ flex:1 1 0; justify-content:center; padding:6px 8px; }',
            '  #magaza .mgz-raf-ic{ grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; padding:12px 2px 0; }',
            '  .mgz-kart{ padding:9px 9px 11px; }',
            '  .mgz-kart-ad{ font-size:.95rem; } .mgz-fiyat b{ font-size:1.15rem; } .mgz-al{ padding:8px 12px; font-size:.9rem; }',
            '  #mgzKutu .mgz-duzen-urun{ grid-template-columns:1fr; } #mgzKutu .mgz-duzen-urun .mgz-kapak{ width:90px; }',
            '}',
            '@media (prefers-reduced-motion: reduce){ #magaza .kbas .mgz-tente, #magaza .kbas .mgz-kitap{ animation:none; } .mgz-kart{ transition:none; } }',
            'html.dusuk-guc #magaza .kbas .mgz-tente, html.dusuk-guc #magaza .kbas .mgz-kitap{ animation:none; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
    }

    /* ------------------------------------------------------------------ RAF (ana sayfa) */
    var _benimSayi = 0, _yeniSayi = 0;
    function kapakHtml(u) {
        return '<span class="mgz-kapak">' + (u.resim
            ? '<img src="' + esc(u.resim) + '" alt="' + esc(u.ad) + ' kapağı" loading="lazy" decoding="async">'
            : SVG.kitapYok) + '</span>';
    }
    function kartHtml(u) {
        var tukendi = u.durum === 'tukendi';
        return '<button type="button" class="mgz-kart' + (tukendi ? ' tukendi' : '') + (u.durum === 'gizli' ? ' gizli' : '') + '" data-urun="' + esc(u.id) + '"' +
            ' aria-label="' + esc(u.ad + ' · ' + tl(u.fiyat) + (u.kargoDahil ? ' kargo dahil' : '')) + '">' +
            (u.durum === 'gizli' ? '<span class="mgz-etiket">Gizli</span>' : '') +
            kapakHtml(u) +
            '<span class="mgz-kart-ad">' + esc(u.ad) + '</span>' +
            (u.kisa ? '<span class="mgz-kart-kisa">' + esc(u.kisa) + '</span>' : '') +
            '<span class="mgz-fiyat"><b>' + esc(tl(u.fiyat)) + '</b>' + (u.kargoDahil ? '<small>kargo dahil</small>' : '') + '</span>' +
            '<span class="mgz-al">' + (tukendi ? 'Tükendi' : SVG.canta + 'Sipariş ver') + '</span></button>';
    }
    function rafCiz() {
        var raf = document.getElementById(RAF_ID);
        if (!raf) return;
        stilKur();
        var L = gorunenUrunler();
        var sag = '';
        if (ben() && _benimSayi > 0) sag += '<button type="button" class="mgz-cip" data-ac="siparislerim">' + SVG.liste + 'Siparişlerim <span>(' + _benimSayi + ')</span></button>';
        if (yonetici()) sag += '<button type="button" class="mgz-cip" data-ac="yonetim">' + SVG.disli + 'Yönetim' +
            (_yeniSayi > 0 ? ' <span class="mgz-say">' + _yeniSayi + ' yeni</span>' : '') + '</button>';
        raf.innerHTML =
            '<div class="mgz-ust"><p class="mgz-alt">Kidef\'in basılı kitapları · siparişin kargoyla adresine gelir</p>' +
            (sag ? '<span class="mgz-ust-sag">' + sag + '</span>' : '') + '</div>' +
            (L.length ? '<div class="mgz-raf-ic">' + L.map(kartHtml).join('') + '</div><div class="mgz-tahta" aria-hidden="true"></div>'
                      : '<p class="mgz-bos">Yakında yeni ürünler burada.</p>');
    }

    /* ------------------------------------------------------------------ PENCERE */
    var P = { gorunum: 'urun', urunId: null, adet: 1, kod: null, tamam: null, yAlt: 'siparisler', suzgec: 'bekleyen', siparisler: null, yonetim: null, duzen: null, kargoAcik: null, iptalAcik: null };
    function pencere() { return document.getElementById(ORT_ID); }
    function ac(gorunum, urunId) {
        stilKur();
        if (gorunum === 'yonetim' && !yonetici()) gorunum = 'urun';
        if (gorunum === 'siparislerim' && !ben()) gorunum = 'urun';
        P.gorunum = gorunum || 'urun';
        var vis = gorunenUrunler();
        if (urunId && urunBul(urunId)) P.urunId = urunId;
        else if (!P.urunId || !urunBul(P.urunId)) P.urunId = vis.length ? vis[0].id : null;
        if (P.gorunum === 'urun') { P.adet = 1; P.kod = kodUret(); P.tamam = null; }
        var o = pencere();
        if (!o) {
            o = document.createElement('div');
            o.id = ORT_ID;
            o.innerHTML = '<div id="mgzKutu" role="dialog" aria-modal="true" aria-labelledby="mgzBaslik">' +
                '<div class="mgz-bas">' + SVG.dukkan + '<b id="mgzBaslik">Mağaza</b><nav class="mgz-sekmeler" id="mgzSekmeler"></nav>' +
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
            if (pencere() && P.gorunum === 'urun' && !P.tamam) ciz(true);
            rafCiz();
        });
        setTimeout(function () { try { var k = pencere() && pencere().querySelector('.mgz-kapat'); if (k) k.focus(); } catch (e) { } }, 30);
    }
    function kapat() {
        var o = pencere();
        if (o) o.remove();
        document.removeEventListener('keydown', escKapat, true);
        try { document.documentElement.style.overflow = ''; } catch (e) { }
    }
    function escKapat(e) { if (e.key === 'Escape' && pencere()) { e.stopPropagation(); kapat(); } }

    function sekmelerCiz() {
        var n = document.getElementById('mgzSekmeler');
        if (!n) return;
        var s = '<button type="button" class="mgz-sekme' + (P.gorunum === 'urun' ? ' aktif' : '') + '" data-git="urun">' + SVG.canta + '<span>Ürünler</span></button>';
        if (ben()) s += '<button type="button" class="mgz-sekme' + (P.gorunum === 'siparislerim' ? ' aktif' : '') + '" data-git="siparislerim">' + SVG.liste +
            '<span>Siparişlerim</span></button>';
        if (yonetici()) s += '<button type="button" class="mgz-sekme' + (P.gorunum === 'yonetim' ? ' aktif' : '') + '" data-git="yonetim">' + SVG.disli +
            '<span>Yönetim</span>' + (_yeniSayi > 0 ? '<span class="mgz-say">' + _yeniSayi + '</span>' : '') + '</button>';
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
        if (P.gorunum === 'siparislerim') g.innerHTML = siparislerimHtml();
        else if (P.gorunum === 'yonetim') g.innerHTML = yonetimHtml();
        else g.innerHTML = urunHtml();
        if (F) Object.keys(F).forEach(function (k) { var el = g.querySelector('[data-f="' + k + '"]'); if (el) el.value = F[k]; });
    }

    /* --------------------------------------------- ÜRÜN + SİPARİŞ FORMU */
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
        if (!g || P.gorunum !== 'urun' || P.tamam) return;
        var k = aliciKayitli();
        ['adSoyad', 'telefon', 'il', 'ilce', 'adres'].forEach(function (f) {
            var el = g.querySelector('[data-f="' + f + '"]');
            if (el && !String(el.value || '').trim() && k[f]) el.value = k[f];
        });
    }
    function urunHtml() {
        var vis = gorunenUrunler();
        var u = urunBul(P.urunId);
        if (!u) return '<p class="mgz-bekle">Mağazada şu an ürün yok. Yakında burada!</p>';
        if (P.tamam) return tamamHtml();
        var sec = vis.length > 1 ? '<div class="mgz-urun-sec">' + vis.map(function (x) {
            return '<button type="button" data-urun-sec="' + esc(x.id) + '" class="' + (x.id === u.id ? 'aktif' : '') + '">' + esc(x.ad) + '</button>';
        }).join('') + '</div>' : '';
        var sol = '<div class="mgz-sol">' + kapakHtml(u) + '<div class="mgz-bilgi"><h3>' + esc(u.ad) + '</h3>' +
            (u.kisa ? '<p class="mgz-kisa">' + esc(u.kisa) + '</p>' : '') +
            '<p class="mgz-fiyat" style="justify-content:flex-start;margin:6px 0 0;"><b>' + esc(tl(u.fiyat)) + '</b>' + (u.kargoDahil ? '<small>kargo dahil</small>' : '') + '</p>' +
            (u.ayrinti.length ? '<ul class="mgz-maddeler">' + u.ayrinti.map(function (m) { return '<li>' + SVG.tik + '<span>' + esc(m) + '</span></li>'; }).join('') + '</ul>' : '') +
            '</div></div>';
        return sec + '<div class="mgz-urun">' + sol + '<div class="mgz-sag">' + siparisHtml(u) + '</div></div>';
    }
    function siparisHtml(u) {
        if (u.durum === 'tukendi') return '<div class="mgz-blok"><p class="mgz-blok-bas">Sipariş</p><p style="margin:0;">Bu ürün şu an tükendi. Yeniden satışa çıkınca burada görünecek.</p></div>';
        if (u.durum === 'gizli' && !yonetici()) return '';
        if (!ben()) return '<div class="mgz-blok"><p class="mgz-blok-bas">Sipariş</p>' +
            '<p style="margin:0 0 12px;">Sipariş vermek için siteye giriş yap. Hesabın yoksa ücretsiz kayıt olabilirsin; siparişinin durumu hesabına gelir.</p>' +
            '<button type="button" class="mgz-tus ana genis" data-is="giris">Giriş yap / kayıt ol</button></div>';
        if (yonetici()) return '<div class="mgz-blok"><p class="mgz-blok-bas">Sipariş</p>' +
            '<p style="margin:0 0 12px;">Yönetici hesabıyla sipariş verilmez. Gelen siparişler Yönetim\'de.</p>' +
            '<button type="button" class="mgz-tus genis" data-git="yonetim">' + SVG.disli + 'Yönetim</button></div>';
        var k = aliciKayitli();
        var adSoyad = k.adSoyad || durum('currentUserName') || '';
        var tel = k.telefon || durum('currentUserPhone') || '';
        var al = alici(), tutar = u.fiyat * P.adet, aciklama = 'KİDEF ' + P.kod;
        var alan = function (f, ad, deger, ek, tam) {
            return '<label class="mgz-alan' + (tam ? ' tam' : '') + '" data-alan="' + f + '"><span>' + ad + '</span>' +
                (ek === 'textarea' ? '<textarea data-f="' + f + '" maxlength="300" autocomplete="street-address">' + esc(deger) + '</textarea>'
                                   : '<input data-f="' + f + '" value="' + esc(deger) + '"' + (ek || '') + '>') + '</label>';
        };
        return '<div class="mgz-blok"><p class="mgz-blok-bas">Adet</p><div class="mgz-adet">' +
                '<button type="button" data-is="eksi" aria-label="Bir azalt">−</button><output id="mgzAdet" aria-live="polite">' + P.adet + '</output>' +
                '<button type="button" data-is="arti" aria-label="Bir artır">+</button>' +
                '<span class="mgz-toplam" id="mgzToplam">' + esc(tl(tutar)) + (u.kargoDahil ? '<small>kargo dahil</small>' : '') + '</span></div></div>' +
            '<div class="mgz-blok"><p class="mgz-blok-bas">Teslimat bilgisi</p><div class="mgz-izgara">' +
                alan('adSoyad', 'Ad soyad', adSoyad, ' maxlength="60" autocomplete="name"') +
                alan('telefon', 'Telefon', tel, ' type="tel" inputmode="tel" maxlength="18" autocomplete="tel" placeholder="05xx xxx xx xx"') +
                alan('il', 'İl', k.il || '', ' maxlength="30" autocomplete="address-level1"') +
                alan('ilce', 'İlçe', k.ilce || '', ' maxlength="40" autocomplete="address-level2"') +
                alan('adres', 'Açık adres (mahalle, sokak, no, daire)', k.adres || '', 'textarea', true) +
                alan('not', 'Not (isteğe bağlı)', '', ' maxlength="200" placeholder="ör. kargo şubesinden alacağım"', true) +
            '</div><p class="mgz-dip">Adres ve telefonun yalnız kargo için kullanılır; yalnız site yöneticisi görür.</p></div>' +
            '<div class="mgz-blok"><p class="mgz-blok-bas">Ödeme · havale / EFT</p>' +
                (al.iban ? '<div class="mgz-satir"><span>IBAN</span><code>' + esc(al.iban) + '</code>' +
                           '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(al.iban.replace(/\s+/g, '')) + '">' + SVG.kopya + 'Kopyala</button></div>'
                         : '<p class="mgz-dip" style="margin:0 0 6px;">IBAN şu an gösterilemiyor; ödeme bilgisi için Mesajlar\'dan yazabilirsin.</p>') +
                (al.ad ? '<div class="mgz-satir"><span>ALICI</span><b>' + esc(al.ad) + '</b></div>' : '') +
                '<div class="mgz-satir"><span>TUTAR</span><b id="mgzTutar">' + esc(tl(tutar)) + '</b></div>' +
                '<div class="mgz-satir"><span>AÇIKLAMA</span><code>' + esc(aciklama) + '</code>' +
                    '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(aciklama) + '">' + SVG.kopya + 'Kopyala</button></div>' +
                '<p class="mgz-dip">Açıklamaya bu kodu yaz: ödemen siparişine hemen eşleşir. Havaleyi yaptıktan sonra aşağıdaki tuşa bas; ödeme kontrol edilince ' +
                    'siparişin kargoya verilir, takip numarası Mesajlar\'a ve Siparişlerim\'e gelir.</p></div>' +
            '<button type="button" class="mgz-tus ana genis" data-is="gonder" id="mgzGonder">' + SVG.tik + 'Ödemeyi yaptım, siparişi gönder</button>' +
            '<p class="mgz-hata" id="mgzHata" role="alert"></p>';
    }
    function tamamHtml() {
        var t = P.tamam;
        return '<div class="mgz-tamam"><span class="mgz-buyuk-tik">' + SVG.tik + '</span>' +
            '<h3>Siparişin alındı, teşekkürler!</h3>' +
            '<p>Sipariş kodun: <code>' + esc(t.kod) + '</code></p>' +
            '<p class="mgz-dip">' + esc(t.urunAd) + (t.adet > 1 ? ' × ' + t.adet : '') + ' · ' + esc(tl(t.tutar)) + '. Ödemen kontrol edilince kargoya verilecek; ' +
            'durumunu buradaki Siparişlerim\'den ve Mesajlar\'dan takip edebilirsin.</p>' +
            '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">' +
            '<button type="button" class="mgz-tus ana" data-git="siparislerim">' + SVG.liste + 'Siparişlerim</button>' +
            '<button type="button" class="mgz-tus" data-is="kapat">Kapat</button></div></div>';
    }
    function adetDegis(d) {
        var u = urunBul(P.urunId); if (!u) return;
        P.adet = Math.max(1, Math.min(EN_COK_ADET, P.adet + d));
        var a = document.getElementById('mgzAdet'), t = document.getElementById('mgzToplam'), tt = document.getElementById('mgzTutar');
        if (a) a.textContent = P.adet;
        if (t) t.innerHTML = esc(tl(u.fiyat * P.adet)) + (u.kargoDahil ? '<small>kargo dahil</small>' : '');
        if (tt) tt.textContent = tl(u.fiyat * P.adet);
    }
    function hataGoster(m, alanlar) {
        var h = document.getElementById('mgzHata');
        if (h) h.textContent = m || '';
        var g = document.getElementById('mgzGovde');
        if (!g) return;
        [].forEach.call(g.querySelectorAll('.mgz-alan'), function (l) { l.classList.toggle('hata', !!alanlar && alanlar.indexOf(l.getAttribute('data-alan')) >= 0); });
        if (alanlar && alanlar.length) { var el = g.querySelector('[data-f="' + alanlar[0] + '"]'); if (el) try { el.focus(); } catch (e) { } }
    }
    function gonder() {
        var u = urunBul(P.urunId), kim = ben();
        if (!u || !kim) return;
        if (yonetici()) { hataGoster('Yönetici hesabıyla sipariş verilmez.'); return; }
        if (u.durum !== 'satista') { hataGoster('Bu ürün şu an satışta değil.'); return; }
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
        var tutar = u.fiyat * P.adet;
        var belge = {
            tur: 'magaza', uid: kim.uid, email: kim.email || durum('currentUser') || '', name: durum('currentUserName') || kim.displayName || '',
            phone: durum('currentUserPhone') || '', kod: P.kod, urunId: u.id, urunAd: u.ad, adet: P.adet, birimFiyat: u.fiyat, tutar: tutar,
            kargoDahil: !!u.kargoDahil, alici: { adSoyad: adSoyad, telefon: tel, il: il, ilce: ilce, adres: adres }, not: not,
            odeme: 'havale', aciklama: 'KİDEF ' + P.kod, durum: 'bekliyor', gecmis: [{ d: 'bekliyor', t: Date.now() }],
            createdAt: sunucu()
        };
        d.collection('siparisler').add(belge).then(function () {
            try { localStorage.setItem(ALICI_ANAHTAR + kim.uid, JSON.stringify({ adSoyad: adSoyad, telefon: tel, il: il, ilce: ilce, adres: adres })); } catch (e) { }
            /* yöneticiye haber: Mesajlar (sitenin mesaj düzeni) */
            d.collection('mesajlar').add({
                uid: kim.uid, email: belge.email, ad: belge.name || adSoyad, from: 'user', kategori: 'Mağaza',
                text: 'Yeni mağaza siparişi ' + P.kod + ': ' + u.ad + (P.adet > 1 ? ' × ' + P.adet : '') + ' — ' + tl(tutar) +
                    '. Havaleyi yaptım. Teslimat: ' + il + ' / ' + ilce + '.' + (not ? ' Not: ' + not : ''),
                createdAt: sunucu(), readByAdmin: false, readByUser: true
            }).catch(function () { });
            P.tamam = { kod: P.kod, urunAd: u.ad, adet: P.adet, tutar: tutar };
            P.siparisler = null;
            _benimSayi++;
            ciz(); rafCiz();
        }).catch(function (e) {
            if (tus) { tus.disabled = false; tus.innerHTML = SVG.tik + 'Ödemeyi yaptım, siparişi gönder'; }
            hataGoster('Sipariş gönderilemedi: ' + hataYaz(e) + '. Lütfen tekrar dene.');
        });
    }

    /* --------------------------------------------- SİPARİŞLERİM */
    function siparisDuzen(id, v) {
        v = v || {};
        return {
            id: id, uid: v.uid || '', email: v.email || '', name: v.name || '', kod: v.kod || '', urunAd: v.urunAd || '', adet: +v.adet || 1,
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
            if (pencere() && P.gorunum === 'urun') formuDoldur();
            rafCiz();
        }, function (e) { P.siparisler = { hata: hataYaz(e) }; if (pencere() && P.gorunum === 'siparislerim') ciz(); });
    }
    function kargoHtml(o) {
        if (!o.kargo || !o.kargo.takipNo) return '';
        return '<div class="mgz-sip-kargo">' + SVG.kamyon + '<span><b>' + esc(o.kargo.firma || 'Kargo') + '</b> · takip no <code>' + esc(o.kargo.takipNo) + '</code></span>' +
            '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(o.kargo.takipNo) + '">' + SVG.kopya + 'Kopyala</button></div>';
    }
    function siparislerimHtml() {
        var L = P.siparisler;
        if (!L) return '<p class="mgz-bekle">Siparişlerin yükleniyor…</p>';
        if (L.hata) return '<p class="mgz-hata">Siparişler okunamadı: ' + esc(L.hata) + '</p>';
        if (!L.length) return '<p class="mgz-bekle">Henüz siparişin yok.</p><button type="button" class="mgz-tus ana" data-git="urun">' + SVG.canta + 'Ürünlere bak</button>';
        return '<div class="mgz-siparisler">' + L.map(function (o) {
            var D = DURUM[o.durum];
            return '<article class="mgz-sip"><div class="mgz-sip-bas"><code>' + esc(o.kod) + '</code><time>' + esc(tarihYaz(o.t)) + '</time>' +
                '<span class="mgz-durum ' + D.s + '">' + esc(D.ad) + '</span></div>' +
                '<div class="mgz-sip-ic"><span><b>' + esc(o.urunAd) + '</b>' + (o.adet > 1 ? ' × ' + o.adet : '') + ' · ' + esc(tl(o.tutar)) + '</span>' +
                '<span>' + esc((o.alici.il || '') + ' / ' + (o.alici.ilce || '')) + '</span></div>' +
                kargoHtml(o) +
                (o.durum === 'iptal' && o.iptalNeden ? '<p class="mgz-dip">Neden: ' + esc(o.iptalNeden) + '</p>' : '') +
                (o.durum === 'bekliyor' ? '<p class="mgz-dip">Ödemen kontrol edilince kargoya verilecek. Bir sorun olursa Mesajlar\'dan yaz.</p>' : '') +
                '</article>';
        }).join('') + '</div><p class="mgz-dip" style="margin-top:12px;"><button type="button" class="mgz-tus kucuk" data-is="tazele">Yenile</button></p>';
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
        var alt = '<div class="mgz-alt-sekme"><button type="button" class="mgz-tus' + (P.yAlt === 'siparisler' ? ' ana' : '') + '" data-yalt="siparisler">' + SVG.liste + 'Siparişler</button>' +
            '<button type="button" class="mgz-tus' + (P.yAlt === 'urunler' ? ' ana' : '') + '" data-yalt="urunler">' + SVG.canta + 'Ürünler</button></div>';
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
        if (o.durum === 'bekliyor') is = '<button type="button" class="mgz-tus ana kucuk" data-durum="onaylandi" data-id="' + esc(o.id) + '">' + SVG.tik + 'Ödeme geldi</button>';
        if (o.durum === 'onaylandi') is = '<button type="button" class="mgz-tus ana kucuk" data-is="kargoAc" data-id="' + esc(o.id) + '">' + SVG.kamyon + 'Kargoya verildi</button>';
        if (o.durum === 'kargoda') is = '<button type="button" class="mgz-tus ana kucuk" data-durum="teslim" data-id="' + esc(o.id) + '">' + SVG.tik + 'Teslim edildi</button>';
        if (o.durum !== 'teslim' && o.durum !== 'iptal') is += '<button type="button" class="mgz-tus uyari kucuk" data-is="iptalAc" data-id="' + esc(o.id) + '">İptal et</button>';
        is += '<button type="button" class="mgz-tus kucuk" data-kopya="' + esc(adresMetni(o)) + '">' + SVG.kopya + 'Adresi kopyala</button>';
        var form = '';
        if (P.kargoAcik === o.id) form = '<div class="mgz-sip-form"><select data-kargo-firma="' + esc(o.id) + '" aria-label="Kargo firması">' +
            KARGO.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select>' +
            '<input data-kargo-no="' + esc(o.id) + '" placeholder="Takip no" maxlength="40" aria-label="Takip numarası">' +
            '<button type="button" class="mgz-tus ana kucuk" data-is="kargoKaydet" data-id="' + esc(o.id) + '">Kaydet</button>' +
            '<button type="button" class="mgz-tus kucuk" data-is="formKapat">Vazgeç</button></div>';
        if (P.iptalAcik === o.id) form = '<div class="mgz-sip-form"><input data-iptal-neden="' + esc(o.id) + '" placeholder="Neden (alıcıya yazılır, isteğe bağlı)" maxlength="160" style="flex:1 1 220px;">' +
            '<button type="button" class="mgz-tus uyari kucuk" data-is="iptalKaydet" data-id="' + esc(o.id) + '">İptal et</button>' +
            '<button type="button" class="mgz-tus kucuk" data-is="formKapat">Vazgeç</button></div>';
        return '<article class="mgz-sip" data-sip="' + esc(o.id) + '"><div class="mgz-sip-bas"><code>' + esc(o.kod) + '</code><time>' + esc(tarihYaz(o.t)) + '</time>' +
            '<span class="mgz-durum ' + D.s + '">' + esc(D.ad) + '</span></div>' +
            '<div class="mgz-sip-ic">' +
                '<span><b>' + esc(o.urunAd) + '</b>' + (o.adet > 1 ? ' × ' + o.adet : '') + ' · <b>' + esc(tl(o.tutar)) + '</b></span>' +
                '<span><b>Alıcı:</b> ' + esc(a.adSoyad || '') + ' · <a href="tel:' + esc(String(a.telefon || '').replace(/\s+/g, '')) + '">' + esc(a.telefon || '') + '</a></span>' +
                '<span><b>Adres:</b> ' + esc(a.adres || '') + ', ' + esc(a.ilce || '') + ' / ' + esc(a.il || '') + '</span>' +
                '<span><b>Hesap:</b> ' + esc(o.name || '') + (o.email ? ' · ' + esc(o.email) : '') + '</span>' +
                (o.not ? '<span><b>Not:</b> ' + esc(o.not) + '</span>' : '') +
            '</div>' + kargoHtml(o) +
            (o.durum === 'iptal' && o.iptalNeden ? '<p class="mgz-dip">Neden: ' + esc(o.iptalNeden) + '</p>' : '') +
            '<div class="mgz-sip-is">' + is + '</div>' + form + '</article>';
    }
    function aliciyaMesaj(o, yeni, g) {
        var urun = o.urunAd + (o.adet > 1 ? ' × ' + o.adet : '');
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
                alan(i, 'resim', 'Resim (site içi yol ya da https adresi)', u.resim, ' maxlength="500"') +
                alan(i, 'sira', 'Sıra', u.sira, ' type="number" step="1" inputmode="numeric"') +
                '<label class="mgz-onay tam"><input type="checkbox" data-u="' + i + '" data-k="kargoDahil"' + (u.kargoDahil ? ' checked' : '') + '> Fiyata kargo dahil</label>' +
                '<div class="tam"><button type="button" class="mgz-tus uyari kucuk" data-is="urunSil" data-u="' + i + '">Ürünü kaldır</button></div>' +
                '</div></div>';
        }).join('');
        return s + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" class="mgz-tus" data-is="urunEkle">+ Yeni ürün</button>' +
            '<button type="button" class="mgz-tus ana" data-is="urunKaydet" id="mgzUrunKaydet">' + SVG.tik + 'Kaydet</button>' +
            '<span class="mgz-hata" id="mgzDuzenHata" role="alert"></span></div>' +
            '<p class="mgz-dip">Kaydedince ana sayfadaki raf herkes için değişir. Yeni ürünün resmini siteye eklemek için resmi gönder; ya da https ile başlayan bir resim adresi yaz.</p>';
    }
    function duzenOku(el) {
        var i = +el.getAttribute('data-u'), k = el.getAttribute('data-k'), u = P.duzen && P.duzen[i];
        if (!u || !k) return;
        if (k === 'kargoDahil') u.kargoDahil = !!el.checked;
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
            P.gorunum = git;
            if (git === 'urun') { P.tamam = null; P.adet = 1; P.kod = kodUret(); }
            ciz();
            if (git === 'siparislerim') siparislerimOku();
            if (git === 'yonetim') yonetimOku();
            return;
        }
        var us = b.getAttribute('data-urun-sec');
        if (us) { P.urunId = us; P.adet = 1; ciz(true); return; }
        var sz = b.getAttribute('data-suzgec');
        if (sz) { P.suzgec = sz; P.kargoAcik = P.iptalAcik = null; ciz(); return; }
        var ya = b.getAttribute('data-yalt');
        if (ya) { P.yAlt = ya; if (ya === 'urunler') P.duzen = null; ciz(); return; }
        var dz = b.getAttribute('data-durum');
        if (dz) { durumDegis(b.getAttribute('data-id'), dz); return; }
        var is = b.getAttribute('data-is'), id = b.getAttribute('data-id');
        if (is === 'kapat') kapat();
        else if (is === 'arti') adetDegis(1);
        else if (is === 'eksi') adetDegis(-1);
        else if (is === 'gonder') gonder();
        else if (is === 'giris') {
            _girisSonrasi = { gorunum: 'urun', urunId: P.urunId };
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
                           sira: P.duzen.length + 1 });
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
        var b = t && t.closest ? t.closest('[data-urun], [data-ac]') : null;
        if (!b) return;
        var u = b.getAttribute('data-urun');
        if (u) { ac('urun', u); return; }
        ac(b.getAttribute('data-ac'));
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
        if (!raf.__mgz) { raf.__mgz = 1; raf.addEventListener('click', rafTikla); }
        rafCiz();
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
        /* yönetici sayfası açık kaldıkça yeni sipariş rozeti 10 dakikada bir tazelenir */
        setInterval(function () { if (yonetici() && !document.hidden) yonetimOku(true); }, 600000);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
    else basla();

    window.KidefMagaza = {
        ac: ac, kapat: kapat, rafCiz: rafCiz, katalogYukle: katalogYukle,
        /* deneme için */
        _urunler: urunler, _telefon: telefonDuzen, _durum: function () { return P; }
    };
})();
