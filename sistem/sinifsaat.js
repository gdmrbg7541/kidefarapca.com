/* =====================================================================
   KİDEF · SINIF ARAÇLARI › SAAT                     (sistem/sinifsaat.js)
   ---------------------------------------------------------------------
   Öğretmen (02.12.2026): "sınıf araçlarından geri sayımın üzerinden geç
   daha küçük olsun çok büyük olmuş, ayrıca saat te ekle saniyeli olsun,
   saat sekmesi en başta olsun, saati sınavlarda vs kullanabiliriz,
   bitişe kaç saat dakika saniye kaldığına da baksınlar, hazır ders
   saatleri olsun manuel olarak girilebilsin saat bilgileri".
   Ders saatleri için seçimi: "8:30 + 40 + bitane 9:00 + 40 bi tane olsun,
   teneffüs ve öğle arası sorulsun ona göre hazırlansın".

   NE YAPAR
   · Sınıf Araçları'nın İLK aracı «Saat» (varsayılan): saniyeli dijital
     saat ve tarih.
   · BİTİŞE KALAN (saat · dakika · saniye): çizelgeden o an hangi derste
     olunduğu bulunur — «3. ders bitişine kalan 00:23:15» ve dersin
     ilerleme çubuğu. Teneffüste / öğle arasında sonraki dersin
     başlangıcına kalan süre; ilk dersten önce 1. dersin başlangıcına;
     son dersten sonra «Dersler bitti».
     SINAV: elle bir bitiş saati (ör. 10:40) yazılır ya da çizelgedeki bir
     derse dokunulur → kalan süre o saate göre sayılır; süre dolunca
     «Süre doldu» (kırmızı 00:00:00). «Kendiliğinden» ile çizelgeye döner.
   · HAZIR DERS SAATLERİ: o okul için çizelge yoksa sorulur — ilk ders
     08:30 ya da 09:00 (ders 40 dk), teneffüs kaç dakika, öğle arası kaç
     dakika ve kaçıncı dersten sonra, kaç ders → çizelge kurulur (önizleme
     altında). «Ders saatlerini düzenle»: her dersin başlangıç ve bitiş
     saati elle yazılır, ders eklenir / silinir, istenirse yeniden kurulur.
   · TAM EKRAN (sınavda tahtaya yansıtmak için): saat ve kalan süre büyük,
     düzenleme alanları gizli.
   · SINAV SÜRERKEN OTURUM KAPANMAZ: masaüstünde / akıllı tahtada 40 dakika
     dokunulmayınca oturum kapanıyor (hesap/oturumguvenlik.js) — tahtaya
     yansıtılmış sınav saati sınavın ortasında kaybolurdu. Elle bitiş (sınav)
     sayılırken ve Saat ekrandayken, oynayan video gibi «hareket» sayılır;
     en çok 3 saat. Süre dolunca ya da «Kendiliğinden»e dönülünce 40 dakika
     kuralı olduğu gibi işler.

   KAYIT: hesaba, OKUL (kurum) başına — data.dersSaatleri[kurumId]
   (kurumsuz seviyeler '_genel'); save() ile buluta gider, akıllı tahtada
   ve telefonda aynı çizelge. Elle yazılan sınav bitişi kaydedilmez: o
   günün tarayıcı oturumunda durur (sessionStorage).
   SAAT cihazın saatidir. Sayaç yalnız Saat aracı görünürken (ya da tam
   ekrandayken) işler; araç gizlenince kendiliğinden durur.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefSinifSaat) return;

    var KAP_ID = 'llAracSaat';
    var OTURUM = 'kidefSaatBitis';
    var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    /* iki hazır şablon (öğretmenin seçimi): ilk ders 08:30 ya da 09:00, ders 40 dk */
    var SABLONLAR = [{ ilk: '08:30', ders: 40 }, { ilk: '09:00', ders: 40 }];
    var VARSAYILAN = { ilk: '08:30', ders: 40, teneffus: 10, ogle: 40, ogleSonra: 5, sayi: 8 };

    function kac(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function iki(n) { return (n < 10 ? '0' : '') + n; }
    /* "HH:MM" → gün içindeki dakika (geçersizse -1) */
    function dk(t) {
        var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim());
        if (!m) return -1;
        var h = +m[1], d = +m[2];
        return (h < 24 && d < 60) ? h * 60 + d : -1;
    }
    function saatYaz(d) { d = ((d % 1440) + 1440) % 1440; return iki(Math.floor(d / 60)) + ':' + iki(d % 60); }
    function tamSayi(v, alt, ust, vars) { var n = parseInt(v, 10); return (isNaN(n) || n < alt || n > ust) ? vars : n; }

    /* ------------------------------------------------------ ÇİZELGE */
    /* ayar → [{b, s}] : ilk ders, ders süresi, teneffüs; öğle arası «ogleSonra». dersten sonra */
    function kur(a) {
        var L = [], t = dk(a.ilk), i;
        if (t < 0) t = dk(VARSAYILAN.ilk);
        for (i = 1; i <= a.sayi; i++) {
            L.push({ b: saatYaz(t), s: saatYaz(t + a.ders) });
            t += a.ders + (i === a.ogleSonra ? a.ogle : a.teneffus);
        }
        return L;
    }
    function veri() { try { return (typeof data !== 'undefined' && data) ? data : null; } catch (e) { return null; } }
    function kurumId() {
        try {
            var a = window.llAktifSinif ? window.llAktifSinif() : null, d = veri();
            var lv = (a && a.lId && d && d.levels) ? d.levels[a.lId] : null;
            return (lv && lv.kurumId) ? String(lv.kurumId) : '_genel';
        } catch (e) { return '_genel'; }
    }
    function kurumAdi() {
        var d = veri(), k = kurumId();
        try { if (k !== '_genel' && d && d.kurumlar && d.kurumlar[k] && d.kurumlar[k].name) return d.kurumlar[k].name; } catch (e) { }
        return '';
    }
    function cizelge() {
        var d = veri(), c = d && d.dersSaatleri ? d.dersSaatleri[kurumId()] : null;
        if (!c || !c.liste || !c.liste.length) return null;
        return c;
    }
    function cizelgeYaz(c) {
        var d = veri();
        if (!d) return;
        if (!d.dersSaatleri || typeof d.dersSaatleri !== 'object') d.dersSaatleri = {};
        d.dersSaatleri[kurumId()] = c;
        try { if (typeof save === 'function') save(); } catch (e) { }
    }
    /* sıralı, geçerli dersler: [{no, b, s}] (dakika cinsinden) */
    function dersler() {
        var c = cizelge(), L = [];
        if (!c) return L;
        c.liste.forEach(function (x) {
            var b = dk(x.b), s = dk(x.s);
            if (b >= 0 && s > b) L.push({ b: b, s: s });
        });
        L.sort(function (x, y) { return x.b - y.b; });
        L.forEach(function (x, i) { x.no = i + 1; });
        return L;
    }

    /* ------------------------------------------------------ ELLE BİTİŞ (sınav) */
    function bugun() { var n = new Date(); return n.getFullYear() + '-' + iki(n.getMonth() + 1) + '-' + iki(n.getDate()); }
    function elleOku() {
        try {
            var v = JSON.parse(sessionStorage.getItem(OTURUM) || 'null');
            if (v && v.gun === bugun() && dk(v.s) >= 0) return v;
        } catch (e) { }
        return null;
    }
    function elleYaz(v) {
        try { if (v) sessionStorage.setItem(OTURUM, JSON.stringify(v)); else sessionStorage.removeItem(OTURUM); } catch (e) { }
    }

    /* ------------------------------------------------------ DURUM
       saniye cinsinden: simdi (gün içi), hedef, başlangıç (çubuk için) */
    function durum() {
        var n = new Date(), sn = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds();
        var e = elleOku();
        if (e) {
            var hs = dk(e.s) * 60, bs = dk(e.b) >= 0 ? dk(e.b) * 60 : -1;
            return { tur: 'elle', ad: e.ad || 'Sınav', bas: (e.ad ? e.ad : 'Bitişe') + ' kalan', hedef: hs, b: bs, sn: sn,
                     alt: (bs >= 0 ? saatYaz(bs / 60) + ' – ' : '') + saatYaz(hs / 60), no: e.no || 0 };
        }
        var L = dersler(), i;
        if (!L.length) return { tur: 'yok', sn: sn };
        for (i = 0; i < L.length; i++) {
            var b = L[i].b * 60, s = L[i].s * 60;
            if (sn < b) {
                var ara = i === 0 ? '' : (L[i].b - L[i - 1].s >= 25 ? 'Öğle arası · ' : 'Teneffüs · ');
                return { tur: 'bekle', bas: ara + L[i].no + '. ders başlangıcına kalan', hedef: b, b: i ? L[i - 1].s * 60 : -1, sn: sn,
                         alt: L[i].no + '. ders ' + saatYaz(L[i].b) + ' – ' + saatYaz(L[i].s), no: 0, sonraki: L[i].no };
            }
            if (sn < s) return { tur: 'ders', bas: L[i].no + '. ders bitişine kalan', hedef: s, b: b, sn: sn,
                                 alt: saatYaz(L[i].b) + ' – ' + saatYaz(L[i].s), no: L[i].no };
        }
        return { tur: 'bitti', sn: sn, alt: 'Son ders ' + saatYaz(L[L.length - 1].s) + '\'te bitti' };
    }
    function sureYaz(x) {
        x = Math.max(0, x);
        return iki(Math.floor(x / 3600)) + ':' + iki(Math.floor(x % 3600 / 60)) + ':' + iki(x % 60);
    }

    /* ------------------------------------------------------ BİÇİM */
    function stilKur() {
        if (document.getElementById('ssStil')) return;
        var K = '#' + KAP_ID;
        var s = document.createElement('style');
        s.id = 'ssStil';
        s.textContent = [
            K + ' .ss-ust{ display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin:0 0 10px; }',
            K + ' .ss-ust h3{ display:flex; align-items:center; gap:8px; margin:0; }',
            K + ' .ss-ust h3 svg{ width:26px; height:26px; flex:0 0 auto; }',
            K + ' .arac-tamekran-tus{ display:inline-flex; align-items:center; gap:7px; }',
            K + ' .arac-tamekran-tus svg{ width:16px; height:16px; }',
            K + ' .ss-kutu{ display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:14px; align-items:stretch; margin:0 0 16px; }',
            K + ' .ss-saat-kutu{ background:#2c3e50; color:#fff; border-radius:18px; padding:16px 14px 14px; text-align:center;',
            '  display:flex; flex-direction:column; justify-content:center; box-shadow:0 4px 14px rgba(0,0,0,.18); }',
            K + ' .ss-saat{ font-size:clamp(2.6rem, 6.4vw, 5.8rem); line-height:1; font-weight:800; letter-spacing:1px;',
            '  font-variant-numeric:tabular-nums; white-space:nowrap; }',
            K + ' .ss-saat .ss-sn{ color:#F5B041; }',
            K + ' .ss-tarih{ margin-top:8px; font-size:clamp(.85rem, 1.4vw, 1.05rem); color:#D6DEE6; font-weight:600; }',
            K + ' .ss-kalan{ border-radius:18px; padding:14px 16px; background:linear-gradient(135deg,#FFF6EC,#FFFFFF 75%);',
            '  border:1.5px solid #F3DCC2; display:flex; flex-direction:column; justify-content:center; gap:6px; min-width:0; }',
            K + ' .ss-kalan-bas{ font-size:.95rem; font-weight:800; color:#B9651A; }',
            K + ' .ss-kalan-sure{ font-size:clamp(2rem, 4.6vw, 4rem); line-height:1; font-weight:800; color:#2c3e50;',
            '  font-variant-numeric:tabular-nums; white-space:nowrap; }',
            K + ' .ss-kalan-sure.doldu{ color:#E74C3C; }',
            K + ' .ss-kalan-alt{ font-size:.86rem; color:#8A93A0; font-weight:600; }',
            K + ' .ss-cubuk{ height:9px; border-radius:99px; background:#F1E3D3; overflow:hidden; }',
            K + ' .ss-cubuk i{ display:block; height:100%; width:0; border-radius:inherit; background:linear-gradient(90deg,#F39C12,#D84315);',
            '  transition:width .9s linear; }',
            K + ' .ss-kalan.bos .ss-kalan-sure{ font-size:1.3rem; color:#8A93A0; }',
            K + ' .ss-blok{ background:#fff; border:1px solid #EDE3D8; border-radius:16px; padding:12px 14px; margin:0 0 12px; }',
            K + ' .ss-blok-bas{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin:0 0 10px; font-weight:800; color:#5A3E2B; }',
            K + ' .ss-blok-bas small{ font-weight:600; color:#8B6A57; }',
            K + ' .ss-blok-bas .ss-sag{ margin-inline-start:auto; display:flex; gap:8px; flex-wrap:wrap; }',
            K + ' .ss-dersler{ display:flex; flex-wrap:wrap; gap:8px; }',
            K + ' .ss-ders{ cursor:pointer; font-family:inherit; display:inline-flex; flex-direction:column; align-items:flex-start; gap:1px;',
            '  padding:7px 12px; border-radius:12px; border:1.5px solid #E7D5C4; background:#FFFBF6; color:#5A3E2B; line-height:1.2; }',
            K + ' .ss-ders b{ font-size:.88rem; }',
            K + ' .ss-ders small{ font-size:.8rem; color:#8B6A57; font-variant-numeric:tabular-nums; }',
            K + ' .ss-ders:hover{ border-color:#E67E22; }',
            K + ' .ss-ders.simdi{ border-color:#16A085; background:#E8F8F4; }',
            K + ' .ss-ders.simdi b::after{ content:" · şimdi"; color:#0E7C66; font-weight:800; }',
            K + ' .ss-ders.secili{ border-color:#D84315; background:linear-gradient(135deg,#FDEBD8,#FBDCC4); }',
            K + ' .ss-ara{ align-self:center; font-size:.76rem; font-weight:700; color:#8B6A57; padding:2px 8px; border-radius:99px;',
            '  background:#F6EFE7; }',
            K + ' .ss-elle{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; }',
            K + ' .ss-elle input[type=time], ' + K + ' .ss-satir input[type=time], ' + K + ' .ss-kur input{',
            '  font-family:inherit; font-size:1rem; padding:7px 10px; border:1.5px solid #E2C9B2; border-radius:10px; background:#fff; color:#2c3e50; }',
            K + ' .ss-kur input[type=number]{ width:74px; }',
            K + ' .ss-kur .ss-bitisik{ display:inline-flex; align-items:center; gap:3px; }',
            K + ' .ss-tus{ cursor:pointer; font-family:inherit; font-weight:800; font-size:.9rem; padding:8px 14px; border-radius:10px;',
            '  border:1.5px solid #E2C9B2; background:#fff; color:#5A3E2B; }',
            K + ' .ss-tus:hover{ border-color:#E67E22; color:#B9651A; }',
            K + ' .ss-tus.ana{ background:#16A085; border-color:#16A085; color:#fff; }',
            K + ' .ss-tus.ana:hover{ background:#0E9E86; color:#fff; }',
            K + ' .ss-tus.sil{ color:#C0392B; border-color:#F0C4BE; padding:6px 10px; }',
            K + ' .ss-sablonlar{ display:flex; gap:10px; flex-wrap:wrap; margin:0 0 12px; }',
            K + ' .ss-sablon{ cursor:pointer; font-family:inherit; text-align:left; padding:10px 16px; border-radius:14px;',
            '  border:2px solid #E7D5C4; background:#FFFBF6; color:#5A3E2B; }',
            K + ' .ss-sablon b{ display:block; font-size:1.25rem; font-variant-numeric:tabular-nums; }',
            K + ' .ss-sablon small{ font-size:.78rem; color:#8B6A57; font-weight:600; }',
            K + ' .ss-sablon.secili{ border-color:#16A085; background:#E8F8F4; }',
            K + ' .ss-kur{ display:flex; flex-wrap:wrap; gap:10px 18px; align-items:center; margin:0 0 10px; }',
            K + ' .ss-kur label{ display:flex; align-items:center; flex-wrap:wrap; gap:6px 8px; font-weight:700; color:#5A3E2B; font-size:.92rem; }',
            K + ' .ss-kur label span{ white-space:nowrap; }',
            K + ' .ss-ipucu{ font-size:.84rem; font-weight:600; color:#8B6A57; margin:-4px 0 10px; }',
            K + ' .ss-onizle{ font-size:.82rem; color:#6B5A4E; line-height:1.6; margin:0 0 10px; font-variant-numeric:tabular-nums; }',
            K + ' .ss-satirlar{ display:flex; flex-direction:column; gap:7px; margin:0 0 10px; }',
            K + ' .ss-satir{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; }',
            K + ' .ss-satir b{ min-width:64px; color:#5A3E2B; }',
            K + ' .ss-uyari{ color:#C0392B; font-weight:700; font-size:.85rem; }',
            K + ' .ss-uyari:empty{ display:none; }',
            K + ':fullscreen{ background:#243342; color:#fff; padding:4vh 4vw; overflow:auto; }',
            K + ':fullscreen .ss-ust h3{ color:#fff; }',
            K + ':fullscreen .ss-kutu{ grid-template-columns:1fr; gap:3vh; }',
            K + ':fullscreen .ss-saat-kutu{ background:transparent; box-shadow:none; }',
            K + ':fullscreen .ss-saat{ font-size:clamp(5rem, 17vw, 22rem); }',
            K + ':fullscreen .ss-tarih{ font-size:clamp(1rem, 2.4vw, 2.2rem); }',
            K + ':fullscreen .ss-kalan{ background:#2c3e50; border-color:#3E5468; text-align:center; align-items:center; }',
            K + ':fullscreen .ss-kalan-bas{ color:#F5B041; font-size:clamp(1rem, 2.6vw, 2.4rem); }',
            K + ':fullscreen .ss-kalan-sure{ color:#fff; font-size:clamp(3rem, 10vw, 12rem); }',
            K + ':fullscreen .ss-kalan-sure.doldu{ color:#FF6B5B; }',
            K + ':fullscreen .ss-kalan-alt{ color:#C9D3DD; font-size:clamp(.9rem, 1.8vw, 1.6rem); }',
            K + ':fullscreen .ss-cubuk{ width:min(80vw, 1100px); height:14px; background:#3E5468; }',
            K + ':fullscreen .ss-blok{ display:none; }',
            '@media (max-width: 700px){',
            '  ' + K + ' .ss-kutu{ grid-template-columns:1fr; }',
            '  ' + K + ' .ss-saat{ font-size:clamp(2.4rem, 13vw, 3.6rem); }',
            '  ' + K + ' .ss-kalan-sure{ font-size:clamp(1.8rem, 10vw, 2.6rem); }',
            '}',
            '@media (prefers-reduced-motion: reduce){ ' + K + ' .ss-cubuk i{ transition:none; } }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
    }

    var SAAT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.4" fill="#FFF6EC" stroke="#E67E22" stroke-width="1.8"/>' +
        '<path d="M12 6.6V12l3.6 2.2" fill="none" stroke="#2c3e50" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="1.3" fill="#D84315"/></svg>';
    var TAM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    /* ------------------------------------------------------ ÇİZİM */
    var duzenle = false, kurAc = false, taslak = null, sablonIlk = null;

    function iskelet(kap) {
        var ad = kurumAdi();
        kap.innerHTML =
            '<div class="ss-ust"><h3>' + SAAT_SVG + 'Saat</h3>' +
            '<button type="button" class="arac-tamekran-tus" onclick="llTamEkran(\'' + KAP_ID + '\')" title="Tüm sınıfın görmesi için tam ekran (sınavda)">' +
            TAM_SVG + 'Tam Ekran</button></div>' +
            '<div class="ss-kutu">' +
            '<div class="ss-saat-kutu" role="group" aria-label="Saat"><div class="ss-saat" id="ssSaat">--:--<span class="ss-sn">:--</span></div>' +
            '<div class="ss-tarih" id="ssTarih"></div></div>' +
            '<div class="ss-kalan" id="ssKalan" role="group" aria-label="Bitişe kalan süre"><div class="ss-kalan-bas" id="ssKalanBas"></div>' +
            '<div class="ss-kalan-sure" id="ssKalanSure"></div><div class="ss-cubuk"><i id="ssCubuk"></i></div>' +
            '<div class="ss-kalan-alt" id="ssKalanAlt"></div></div>' +
            '</div>' +
            '<div class="ss-blok" id="ssDersBlok"></div>' +
            '<div class="ss-blok"><div class="ss-blok-bas">Sınav ya da elle bitiş saati <small>kalan süre bu saate göre sayılır</small></div>' +
            '<div class="ss-elle"><input type="time" id="ssBitis" step="60" aria-label="Bitiş saati">' +
            '<button type="button" class="ss-tus ana" onclick="KidefSinifSaat.elleBaslat()">Say</button>' +
            '<button type="button" class="ss-tus" onclick="KidefSinifSaat.kendiliginden()">Kendiliğinden</button>' +
            '<span class="ss-uyari" id="ssElleUyari"></span></div></div>';
        kap.setAttribute('data-kurum', kurumId());
        kap.title = ad ? ad + ' · ders saatleri' : '';
    }

    function dersBlok() {
        var blok = document.getElementById('ssDersBlok');
        if (!blok) return;
        var c = cizelge(), ad = kurumAdi();
        if (!c || kurAc) { blok.innerHTML = kurHtml(c); onizle(); return; }
        if (duzenle) { blok.innerHTML = duzenHtml(); return; }
        var L = dersler(), d = durum(), e = elleOku(), h = '';
        L.forEach(function (x, i) {
            if (i > 0) {
                var ara = x.b - L[i - 1].s;
                if (ara >= 25) h += '<span class="ss-ara">Öğle arası ' + ara + ' dk</span>';
            }
            var simdi = d.tur === 'ders' && !e && d.no === x.no, secili = e && e.no === x.no;
            h += '<button type="button" class="ss-ders' + (simdi ? ' simdi' : '') + (secili ? ' secili' : '') + '" data-no="' + x.no + '"' +
                ' onclick="KidefSinifSaat.dersSec(' + x.no + ')" title="Bu dersin bitişine göre say (sınav)">' +
                '<b>' + x.no + '. ders</b><small>' + saatYaz(x.b) + ' – ' + saatYaz(x.s) + '</small></button>';
        });
        blok.innerHTML = '<div class="ss-blok-bas">Ders saatleri' + (ad ? ' <small>· ' + kac(ad) + '</small>' : '') +
            '<span class="ss-sag"><button type="button" class="ss-tus" onclick="KidefSinifSaat.duzenleAc()">Ders saatlerini düzenle</button></span></div>' +
            '<div class="ss-dersler">' + h + '</div>';
    }

    /* ilk kurulum: şablon (08:30 / 09:00, ders 40 dk) + teneffüs + öğle arası + ders sayısı */
    function kurHtml(c) {
        var a = taslak || (c && c.ayar) || VARSAYILAN;
        taslak = { ilk: a.ilk, ders: a.ders, teneffus: a.teneffus, ogle: a.ogle, ogleSonra: a.ogleSonra, sayi: a.sayi };
        var sb = SABLONLAR.map(function (s) {
            var sec = taslak.ilk === s.ilk && taslak.ders === s.ders;
            return '<button type="button" class="ss-sablon' + (sec ? ' secili' : '') + '" onclick="KidefSinifSaat.sablon(\'' + s.ilk + '\',' + s.ders + ')">' +
                '<b>' + s.ilk + '</b><small>ilk ders · ' + s.ders + ' dk ders</small></button>';
        }).join('');
        var gir = function (id, v, alt, ust, ad) {
            return '<input type="number" id="' + id + '" min="' + alt + '" max="' + ust + '" value="' + v + '" aria-label="' + ad + '"' +
                ' oninput="KidefSinifSaat.taslakOku()">';
        };
        var ad = kurumAdi();
        return '<div class="ss-blok-bas">Ders saatlerini kuralım' + (ad ? ' <small>· ' + kac(ad) + '</small>' : '') + '</div>' +
            '<div class="ss-ipucu">İlk dersi, teneffüsü ve öğle arasını seç — çizelge ona göre hazırlanır.</div>' +
            '<div class="ss-sablonlar">' + sb + '</div>' +
            '<div class="ss-kur">' +
            '<label>İlk ders <input type="time" id="ssKurIlk" step="60" value="' + taslak.ilk + '" oninput="KidefSinifSaat.taslakOku()"></label>' +
            '<label>Ders ' + gir('ssKurDers', taslak.ders, 20, 90, 'Ders süresi (dakika)') + ' dk</label>' +
            '<label>Teneffüs ' + gir('ssKurTen', taslak.teneffus, 0, 60, 'Teneffüs (dakika)') + ' dk</label>' +
            '<label><span>Öğle arası</span>' + gir('ssKurOgle', taslak.ogle, 0, 120, 'Öğle arası (dakika)') + '<span>dk,</span><span class="ss-bitisik">' +
            gir('ssKurOgleSonra', taslak.ogleSonra, 0, 12, 'Öğle arası kaçıncı dersten sonra') + '<span>. dersten sonra</span></span></label>' +
            '<label>Ders sayısı ' + gir('ssKurSayi', taslak.sayi, 1, 12, 'Ders sayısı') + '</label>' +
            '</div><div class="ss-onizle" id="ssOnizle"></div>' +
            '<div class="ss-elle"><button type="button" class="ss-tus ana" onclick="KidefSinifSaat.kurKaydet()">Çizelgeyi kur</button>' +
            (c ? '<button type="button" class="ss-tus" onclick="KidefSinifSaat.vazgec()">Vazgeç</button>' : '') + '</div>';
    }
    function taslakOku() {
        var g = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
        if (!taslak) taslak = Object.assign({}, VARSAYILAN);
        var ilk = g('ssKurIlk');
        if (dk(ilk) >= 0) taslak.ilk = saatYaz(dk(ilk));
        taslak.ders = tamSayi(g('ssKurDers'), 20, 90, taslak.ders);
        taslak.teneffus = tamSayi(g('ssKurTen'), 0, 60, taslak.teneffus);
        taslak.ogle = tamSayi(g('ssKurOgle'), 0, 120, taslak.ogle);
        taslak.ogleSonra = tamSayi(g('ssKurOgleSonra'), 0, 12, taslak.ogleSonra);
        taslak.sayi = tamSayi(g('ssKurSayi'), 1, 12, taslak.sayi);
        [].forEach.call(document.querySelectorAll('#' + KAP_ID + ' .ss-sablon'), function (b, i) {
            var s = SABLONLAR[i]; b.classList.toggle('secili', !!s && s.ilk === taslak.ilk && s.ders === taslak.ders);
        });
        onizle();
    }
    function onizle() {
        var o = document.getElementById('ssOnizle');
        if (!o || !taslak) return;
        var L = kur(taslak), h = [];
        L.forEach(function (x, i) {
            h.push((i + 1) + '. ' + x.b + '–' + x.s);
            if (i + 1 === taslak.ogleSonra && i + 1 < L.length && taslak.ogle > 0) h.push('öğle arası ' + x.s + '–' + L[i + 1].b);
        });
        o.textContent = h.join(' · ');
    }
    function sablon(ilk, ders) {
        taslakOku();
        taslak.ilk = ilk; taslak.ders = ders;
        var i = document.getElementById('ssKurIlk'), d = document.getElementById('ssKurDers');
        if (i) i.value = ilk;
        if (d) d.value = ders;
        taslakOku();
    }
    function kurKaydet() {
        taslakOku();
        cizelgeYaz({ ayar: Object.assign({}, taslak), liste: kur(taslak), t: Date.now() });
        kurAc = false; duzenle = false; taslak = null;
        dersBlok(); tik(true);
    }

    /* elle düzenleme: her dersin başlangıç ve bitişi */
    var duzenSatir = null;
    function duzenHtml() {
        if (!duzenSatir) duzenSatir = (cizelge() ? cizelge().liste : []).map(function (x) { return { b: x.b, s: x.s }; });
        var h = duzenSatir.map(function (x, i) {
            return '<div class="ss-satir"><b>' + (i + 1) + '. ders</b>' +
                '<input type="time" step="60" value="' + kac(x.b) + '" aria-label="' + (i + 1) + '. ders başlangıcı" oninput="KidefSinifSaat.satir(' + i + ',\'b\',this.value)">' +
                '<span>–</span><input type="time" step="60" value="' + kac(x.s) + '" aria-label="' + (i + 1) + '. ders bitişi" oninput="KidefSinifSaat.satir(' + i + ',\'s\',this.value)">' +
                '<button type="button" class="ss-tus sil" onclick="KidefSinifSaat.satirSil(' + i + ')" title="Bu dersi sil" aria-label="' + (i + 1) + '. dersi sil">Sil</button></div>';
        }).join('');
        return '<div class="ss-blok-bas">Ders saatlerini düzenle <small>her dersin başlangıç ve bitiş saatini yaz</small></div>' +
            '<div class="ss-satirlar">' + h + '</div>' +
            '<div class="ss-elle"><button type="button" class="ss-tus" onclick="KidefSinifSaat.satirEkle()">+ Ders ekle</button>' +
            '<button type="button" class="ss-tus ana" onclick="KidefSinifSaat.duzenKaydet()">Kaydet</button>' +
            '<button type="button" class="ss-tus" onclick="KidefSinifSaat.vazgec()">Vazgeç</button>' +
            '<button type="button" class="ss-tus" onclick="KidefSinifSaat.yenidenKur()">Yeniden kur (teneffüs, öğle arası)</button>' +
            '<span class="ss-uyari" id="ssDuzenUyari"></span></div>';
    }
    function satir(i, k, v) { if (duzenSatir && duzenSatir[i]) duzenSatir[i][k] = v; }
    function satirSil(i) { if (duzenSatir) { duzenSatir.splice(i, 1); dersBlok(); } }
    function satirEkle() {
        if (!duzenSatir) duzenSatir = [];
        var son = duzenSatir.length ? dk(duzenSatir[duzenSatir.length - 1].s) : -1;
        var b = son >= 0 ? son + 10 : dk(VARSAYILAN.ilk);
        duzenSatir.push({ b: saatYaz(b), s: saatYaz(b + 40) });
        dersBlok();
    }
    function duzenKaydet() {
        var u = document.getElementById('ssDuzenUyari'), L = [], hata = '';
        (duzenSatir || []).forEach(function (x, i) {
            var b = dk(x.b), s = dk(x.s);
            if (b < 0 || s < 0) hata = hata || ((i + 1) + '. dersin saati eksik.');
            else if (s <= b) hata = hata || ((i + 1) + '. dersin bitişi başlangıcından sonra olmalı.');
            else L.push({ b: saatYaz(b), s: saatYaz(s) });
        });
        if (!hata && !L.length) hata = 'En az bir ders olmalı.';
        L.sort(function (x, y) { return dk(x.b) - dk(y.b); });
        for (var i = 1; !hata && i < L.length; i++) if (dk(L[i].b) < dk(L[i - 1].s)) hata = (i + 1) + '. ders öncekiyle çakışıyor.';
        if (hata) { if (u) u.textContent = hata; return; }
        var c = cizelge() || {};
        cizelgeYaz({ ayar: c.ayar || null, liste: L, t: Date.now(), elle: true });
        duzenle = false; duzenSatir = null;
        dersBlok(); tik(true);
    }

    /* ------------------------------------------------------ SINAVDA OTURUM AÇIK
       oturumguvenlik.js'in hareket kaydı (oynayan video da böyle sayılıyor). Yalnız elle bitiş sayılırken,
       Saat ekrandayken ve sekme önündeyken; kalan en çok 3 saat; yarım dakikada bir. */
    var sonCanli = 0;
    function oturumCanli(d, kalan) {
        if (d.tur !== 'elle' || kalan <= 0 || kalan > 3 * 3600 || document.hidden) return;
        var t = Date.now();
        if (Math.abs(t - sonCanli) < 30000) return;
        sonCanli = t;
        try { if (window.KidefGuvenlik && typeof KidefGuvenlik._hareketYaz === 'function') KidefGuvenlik._hareketYaz(); } catch (e) { }
    }

    /* ------------------------------------------------------ SAYAÇ */
    var zaman = null, sonSn = -1, sonSimdi = -1;
    function gorunur() {
        var k = document.getElementById(KAP_ID);
        if (!k) return false;
        if (document.fullscreenElement === k) return true;
        return k.style.display !== 'none' && !!k.offsetParent;
    }
    function tik(zorla) {
        var k = document.getElementById(KAP_ID);
        if (!k || !gorunur()) { durdur(); return; }
        var n = new Date(), sn = n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds();
        if (!zorla && sn === sonSn) return;
        sonSn = sn;
        var s = document.getElementById('ssSaat');
        if (s) s.innerHTML = iki(n.getHours()) + ':' + iki(n.getMinutes()) + '<span class="ss-sn">:' + iki(n.getSeconds()) + '</span>';
        var t = document.getElementById('ssTarih');
        if (t) t.textContent = n.getDate() + ' ' + AYLAR[n.getMonth()] + ' ' + n.getFullYear() + ' · ' + GUNLER[n.getDay()];
        var d = durum(), kal = document.getElementById('ssKalan');
        var bas = document.getElementById('ssKalanBas'), sure = document.getElementById('ssKalanSure');
        var cub = document.getElementById('ssCubuk'), alt = document.getElementById('ssKalanAlt');
        if (!kal) return;
        if (d.tur === 'yok' || d.tur === 'bitti') {
            kal.classList.add('bos');
            bas.textContent = d.tur === 'yok' ? 'Bitişe kalan' : 'Dersler bitti';
            sure.textContent = d.tur === 'yok' ? 'Ders saatlerini kur ya da bitiş saati yaz' : '—';
            sure.classList.remove('doldu');
            cub.style.width = d.tur === 'bitti' ? '100%' : '0';
            alt.textContent = d.alt || '';
        } else {
            kal.classList.remove('bos');
            var kalan = d.hedef - d.sn, doldu = kalan <= 0;
            bas.textContent = doldu ? (d.tur === 'elle' ? 'Süre doldu' : d.bas) : d.bas;
            sure.textContent = sureYaz(kalan);
            sure.classList.toggle('doldu', doldu && d.tur === 'elle');
            var top = d.b >= 0 ? d.hedef - d.b : 0;
            cub.style.width = top > 0 ? Math.max(0, Math.min(100, (d.sn - d.b) / top * 100)).toFixed(2) + '%' : (doldu ? '100%' : '0');
            alt.textContent = d.alt || '';
            oturumCanli(d, kalan);
        }
        /* ders ya da teneffüs değişince çizelgedeki «şimdi» işareti tazelensin */
        var simdiki = (d.tur === 'ders' && !elleOku()) ? d.no : 0;
        if (zorla || simdiki !== sonSimdi) {
            sonSimdi = simdiki;
            [].forEach.call(document.querySelectorAll('#' + KAP_ID + ' .ss-ders'), function (b) {
                b.classList.toggle('simdi', +b.getAttribute('data-no') === simdiki);
            });
        }
    }
    function baslat() {
        if (zaman) return;
        sonSn = -1; sonSimdi = -1;
        zaman = setInterval(function () { tik(false); }, 250);
    }
    function durdur() { if (zaman) { clearInterval(zaman); zaman = null; } }

    /* ------------------------------------------------------ DIŞA AÇILAN */
    function ciz() {
        var kap = document.getElementById(KAP_ID);
        if (!kap) return;
        stilKur();
        var kid = kurumId();
        if (!kap.querySelector('#ssSaat') || kap.getAttribute('data-kurum') !== kid) {
            duzenle = false; kurAc = false; taslak = null; duzenSatir = null;
            iskelet(kap);
        }
        var e = elleOku(), bi = document.getElementById('ssBitis');
        if (bi && e && !bi.value) bi.value = e.s;
        dersBlok();
        tik(true);
        baslat();
    }
    function elleBaslat() {
        var bi = document.getElementById('ssBitis'), u = document.getElementById('ssElleUyari');
        var v = bi ? bi.value : '';
        if (dk(v) < 0) { if (u) u.textContent = 'Bitiş saatini yaz (ör. 10:40).'; return; }
        var n = new Date();
        if (dk(v) * 60 <= n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds()) {
            if (u) u.textContent = 'Bu saat geçti — ileri bir saat yaz.'; return;
        }
        if (u) u.textContent = '';
        elleYaz({ gun: bugun(), s: saatYaz(dk(v)), b: saatYaz(n.getHours() * 60 + n.getMinutes()), ad: 'Sınav bitişine', no: 0 });
        dersBlok(); tik(true);
    }
    function dersSec(no) {
        var e = elleOku();
        if (e && e.no === no) { kendiliginden(); return; }      /* aynı derse yeniden dokunmak: çizelgeye dön */
        var L = dersler(), x = null;
        L.forEach(function (y) { if (y.no === no) x = y; });
        if (!x) return;
        elleYaz({ gun: bugun(), s: saatYaz(x.s), b: saatYaz(x.b), ad: no + '. ders bitişine', no: no });
        var bi = document.getElementById('ssBitis');
        if (bi) bi.value = saatYaz(x.s);
        dersBlok(); tik(true);
    }
    function kendiliginden() {
        elleYaz(null);
        var bi = document.getElementById('ssBitis'), u = document.getElementById('ssElleUyari');
        if (bi) bi.value = '';
        if (u) u.textContent = '';
        dersBlok(); tik(true);
    }
    function duzenleAc() { duzenle = true; kurAc = false; duzenSatir = null; dersBlok(); }
    function yenidenKur() { duzenle = false; kurAc = true; duzenSatir = null; taslak = null; dersBlok(); }
    function vazgec() { duzenle = false; kurAc = false; duzenSatir = null; taslak = null; dersBlok(); tik(true); }

    /* tam ekrana girip çıkınca sayaç sürsün / dursun */
    document.addEventListener('fullscreenchange', function () {
        try { if (gorunur()) { baslat(); tik(true); } else durdur(); } catch (e) { }
    });
    /* sekme arka plandan dönünce saat hemen doğru göstersin */
    document.addEventListener('visibilitychange', function () {
        try { if (!document.hidden && gorunur()) { baslat(); tik(true); } } catch (e) { }
    });

    window.KidefSinifSaat = {
        ciz: ciz, durdur: durdur, elleBaslat: elleBaslat, dersSec: dersSec, kendiliginden: kendiliginden,
        duzenleAc: duzenleAc, yenidenKur: yenidenKur, vazgec: vazgec, sablon: sablon, taslakOku: taslakOku,
        kurKaydet: kurKaydet, satir: satir, satirSil: satirSil, satirEkle: satirEkle, duzenKaydet: duzenKaydet,
        /* deneme ve başka araçlar için */
        _kur: kur, _durum: durum, _dersler: dersler
    };
})();
