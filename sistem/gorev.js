/* SINAV GÖNDER + SINIF BAŞKANI (14.11.2026): Sınav ve Sınıf Başkanı sekmeleri → sistem/sinavgonder.js, sistem/sinifbaskan.js */
/* ==========================================================================
   GOREV SISTEMI  —  gorev.js  (index.html)
   --------------------------------------------------------------------------
   OGRETMEN / YONETICI:
     - Kenar cubugunda "Görev Gönder" tusu -> pencere:
         * Yeni Görev sekmesi: oyun + hedef (seviye/sinif/ogrenci) + son tarih
           + istege bagli PERFORMANS NOTU (agirlikla seviye ayarina islenir)
         * Sonuçlar sekmesi : kendi gorevleri + ogrenci sonuclari (canli)
           + performans gorevinde "Notlara işle" tusu
     - SADECE kendi gonderdigi gorevlerin sonuclarini gorur (ogretmenUid).

   OGRENCI (hesabi ogretmenine BAGLI olan):
     - Sag altta rozetli "Görevlerim" tusu -> bekleyen/biten gorev listesi;
       tiklayinca oyun  oyun.html?gorev=<id>  ile yeni sekmede acilir,
       sonuc gorevkopru.js uzerinden buluta yazilir.

   FIRESTORE:  gorevler/{id}  +  gorevSonuc/{id_ogrenciUid}

   TEK DİNLEYİCİ (27.10.2026) — öğretmen: "firebase kısmında reads kısmı
   hızlıca 50k ya yaklaşıyor, bunu nasıl daha verimli yaparız"
     - Görev Gönder / Etkinlikler sekmesi ve görev sonuçları her çizimde
       aboneliği kapatıp yeniden açıyordu; Firestore her yeni abonelikte
       BÜTÜN belgeleri baştan okur (her belge bir "read"). Artık aynı
       öğretmen için dinleyici açık kalır, sekme yeniden açılınca eldeki
       güncel veriden ANINDA çizilir; yeni / silinen / değişen kayıt açık
       dinleyiciyle yine canlı gelir. Yeniden abone: hesap değişince ya da
       dinleyici hata verince.
     - Sonuçlar: son 3 görevin dinleyicisi açık kalır (GV._snc).
     - Açılış: baslat sayfa yüklenirken iki kez çalışıyordu (kur +
       basariliGiris). Öğretmenin görev/sonuç/ilerleme taraması ve
       öğrencinin görev listesi aynı hesap için 60 sn içinde BİR KEZ okunur.
   ========================================================================== */
(function () {
    'use strict';

    var GV = window.GV = window.GV || {};

    var C_GRV = 'gorevler';
    var C_SNC = 'gorevSonuc';

    /* Gorev verilebilen oyunlar (kopru baglananlar). */
    GV.OYUNLAR = [
        { d: 'hangiharf.html',     ad: 'Hangi Harf?' },
        { d: 'klavyeoyunu.html',   ad: 'Klavye Oyunu' },
        { d: 'testkapismasi.html', ad: 'Test Kapışması' },
        /* Renkler KALDIRILDI (08.10.2026): oyun kategorisinden çıkarıldı;
           yayındaki renkler.html zaten köprüyü yüklemiyordu, görev
           gönderilse de sonuç hiç dönmüyordu. */
        { d: 'kokutani.html',      ad: 'Kökü Tanı' },
        { d: 'zamanlayaris.html',  ad: 'Zamanla Yarış' },
        /* Alfabe sayfasindaki Yarisma sekmesi — puan YALNIZ tek kisilik
           moddan gelir (iki kisilik mod sonuc gondermez). */
        /* 08.10.2026 — alfabe.html artık İKİ yerden puan bildiriyor:
           Yarışma sekmesi (tek kişilik) ve Kendini Dene akordiyonu
           (Harf Tanıtımı · Harf Birleştirme · Okuma · Dinle ve Yaz).
           Köprü sayfa düzeyinde çalıştığı için ikisi tek görevde
           toplanır; hangisinin yapıldığı sonuçlardaki DETAY alanında
           yazar ("Kendini Dene — Harf Birleştirme" gibi). */
        { d: 'alfabe.html',        ad: 'Alfabe: Yarışma ve Kendini Dene (Tek Kişilik)' },
        /* Kaliplar tablosuna bagli oyunlar. (ikikidijital OLCULEMEZ:
           tamamen iki kisilik + hakem puanli — katalog disi birakildi.
           bilgiyarismasikacom SISTEME BAGLANMAZ: ogretmen sinifta uygular.) */
        { d: 'harekeavcisi.html',  ad: 'Hareke Avcısı (Tek Kişilik)' },
        /* Alfabe Sinavi KENDI sayfasindadir (alfabesinav.html): alfabe.html
           zaten "Yarisma" puanini raporluyor, ikisi ayri olcusun diye.
           Her tur 20 soru x 5 puan = 100 puan. */
        { d: 'alfabesinav.html',   ad: 'Alfabe Sınavı (20 soruluk tur)' },
        { d: 'koktengovdeye.html', ad: 'Kökten Gövdeye' },
        /* kaliplartablosudijital.html KATALOGA ALINMADI (08.10.2026):
           index'e bağlı değil (öksüz sayfa) ve yüklediği KÖK kopyası
           kaliplartablosudijital.js bildir çağırmıyor — görev
           gönderilse sonuç dönmezdi (Renkler'in aynı hatası).
           Dijital tur zaten koktengovdeye.html üzerinden sayılıyor. */
        /* Tamlama ve Cumleler sayfasindaki TEST paneli. Sayfanin kendisi
           anlatim/zoom ekranidir; puani YALNIZ "Test" turundan gelir.
           Her tur 10 soru x 10 puan = 100 puan. */
        { d: 'tamlamavecumleler.html', ad: 'Tamlama ve Cümleler Testi (10 soruluk tur)' },
        /* SURE TAKIPLI icerikler (Beceri • Ogretmen Ozel): puan uretmez,
           yalniz sayfada kalinan sure + oturum sayisi raporlanir. */
        { d: 'sarf.html',                 ad: 'Sarf: Kelime Fabrikası (Konu Anlatımı)', tur: 'sure' },
        { d: 'kaliplartablosu.html',      ad: 'Sarf Motoru (Kalıplar Tablosu)',          tur: 'sure' },
        { d: 'kaliplartablosumobil.html', ad: 'Sarf Motoru (Mobil)',                     tur: 'sure' },
        { d: 'kelimecarki.html',          ad: 'Kelime Çarkı (Vezin Simülasyonu)',        tur: 'sure' },
        { d: 'okuma.html',                ad: 'Okuma',                                   tur: 'sure' },
        { d: 'dinleveyaz.html',           ad: 'Dinle ve Yaz',                            tur: 'sure' },
        { d: 'sozluksimulasyonu.html',    ad: 'Sözlük Simülasyonu',                      tur: 'sure' },
        { d: 'fiiller.html',              ad: 'Fiil Çekim Atlası',                       tur: 'sure' },
        { d: 'yenisozlukdedektifi.html',  ad: 'Sözlük Dedektifi',                        tur: 'sure' },
        { d: 'muhadese.html',             ad: 'Muhadese',                                tur: 'sure' },
        /* İsim x 4: dört adımlı çözümleme oyunu, puan üretmiyor —
           süre takipli olarak eklendi. (08.10.2026) */
        { d: 'isimx4.html',               ad: 'İsim x 4 (Çözümleme)',                    tur: 'sure' }
    ];
    /* ============ PUANLI DOSYA SAYISI ============
       Sistemde puan ureten (tur != 'sure') dosya adedi. "3/48 puanli
       dosya" gibi KAPSAM bilgisinde kullanilir.
       ONEMLI — 2026-08 degisikligi: bu sayi artik BOLEN DEGILDIR.
       Eskiden ogrencinin basarisi rekorToplam / puanliSayisi olarak
       hesaplaniyordu; acilmamis her dosya 0 sayildigi icin bir oyundan
       %70 alan ogrenci ekranda %4 gorunuyordu. Ogretmenin istegi uzerine
       ekranlarda artik ORTALAMA degil EN YUKSEK REKOR gosteriliyor
       (Etkinlikler halkasi, sinif ozeti, Genel Sonuc kartlari).
       Not: 'sure' turundeki icerikler (konu anlatimi/simulasyon) puan
       uretmez, bu yuzden bu sayiya GIRMEZ. */
    GV.puanliSayisi = function () {
        var n = 0;
        for (var i = 0; i < GV.OYUNLAR.length; i++)
            if ((GV.OYUNLAR[i].tur || 'puan') !== 'sure') n++;
        return n;
    };

    /* Bir icerigin olcum turu: 'puan' (yuzde) | 'sure' (kalinan zaman). */
    GV.oyunTuru = function (d) {
        for (var i = 0; i < GV.OYUNLAR.length; i++)
            if (GV.OYUNLAR[i].d === d) return GV.OYUNLAR[i].tur || 'puan';
        return 'puan';
    };

    /* ---------------------------------------------------------------- yardimcilar */
    function fb() { return (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) ? firebase : null; }
    function oturum() { var f = fb(); try { return (f && f.auth) ? f.auth().currentUser : null; } catch (e) { return null; } }
    function veri() {
        var f = fb(); if (!f) return null;
        try { if (typeof db !== 'undefined' && db) return db; return f.firestore(); } catch (e) { return null; }
    }
    function rol() { try { return (typeof appState !== 'undefined' && appState.userRole) ? appState.userRole : ''; } catch (e) { return ''; } }
    function ogretmenMi() { var r = rol(); return r === 'teacher' || r === 'admin'; }
    /* Sitenin animasyonlu SVG ikon katalogu (emoji yerine). */
    function gIkon(ad, ek) { return (typeof window.llIcon === 'function') ? window.llIcon(ad, ek) : ''; }
    /* Sekme cubugundaki detayli roket — tab9 basligi ayni gorseli kullanir. */
    var G_ROKET = '<svg class="lli" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<g class="li-roket"><path d="M12 1.6c3.2 2.4 4.8 5.9 4.6 9.9-.1 1.7-.5 3.3-1.2 4.9H8.6c-.7-1.6-1.1-3.2-1.2-4.9-.2-4 1.4-7.5 4.6-9.9z" fill="#F4F6F7" stroke="#78909C" stroke-width="1.1" stroke-linejoin="round"/>' +
        '<path d="M12 1.6c1.9 1.4 3.2 3.2 3.9 5.3H8.1c.7-2.1 2-3.9 3.9-5.3z" fill="#e74c3c" stroke="#B03A2E" stroke-width="1" stroke-linejoin="round"/>' +
        '<circle cx="12" cy="10" r="2.3" fill="#5DADE2" stroke="#2C3E50" stroke-width="1"/><circle cx="12.8" cy="9.2" r="0.6" fill="#fff"/>' +
        '<path d="M7.6 12.4 4.2 16.4l3.6-.3z" fill="#e74c3c" stroke="#B03A2E" stroke-width="1" stroke-linejoin="round"/>' +
        '<path d="M16.4 12.4l3.4 4-3.6-.3z" fill="#e74c3c" stroke="#B03A2E" stroke-width="1" stroke-linejoin="round"/>' +
        '<path d="M9.4 16.4h5.2l-.6 1.9h-4z" fill="#546E7A" stroke="#37474F" stroke-width="0.8" stroke-linejoin="round"/></g>' +
        '<path class="li-alev" d="M12 18.9c1.5 1.5 2 3 0 4.9-2-1.9-1.5-3.4 0-4.9z" fill="#F39C12" stroke="#E67E22" stroke-width="0.8"/>' +
        '<path class="li-alev" d="M12 19.4c.8.9 1.1 1.8 0 3-1.1-1.2-.8-2.1 0-3z" fill="#F7DC6F"/></svg>';
    function esc(s) {
        if (typeof behKacis === 'function') return behKacis(s);
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }
    function ikon(n, c) { return (typeof llIcon === 'function') ? llIcon(n, c) : ''; }
    function oyunAdi(d) {
        if (d === 'sinavcoz.html') return 'Sınav';      /* SINAV GÖNDER (14.11.2026) */
        for (var i = 0; i < GV.OYUNLAR.length; i++) if (GV.OYUNLAR[i].d === d) return GV.OYUNLAR[i].ad;
        return d;
    }
    function trTarih(ts) {
        if (!ts) return '';
        var d = new Date(ts), i = function (n) { return String(n).padStart(2, '0'); };
        return i(d.getDate()) + '.' + i(d.getMonth() + 1) + '.' + d.getFullYear();
    }
    /* ---- ZORLUK / SURE etiketleri (kopru v4 alanlari) ---- */
    GV.zorlukEtiket = function (z) {          /* saf islev: test edilebilir */
        if (z == null || z === '') return null;
        var e = {
            easy: { ad: 'Kolay', renk: '#1E8449', ak: '#E8F8F0' },
            medium: { ad: 'Orta', renk: '#B7950B', ak: '#FEF5E7' },
            hard: { ad: 'Zor', renk: '#C0392B', ak: '#FDEDEC' }
        }[String(z).toLowerCase()];
        return e || { ad: String(z), renk: '#7B1FA2', ak: '#F4ECF7' };
    };
    function zorlukRozet(z) {
        var e = GV.zorlukEtiket(z);
        if (!e) return '';
        return '<span class="gv-rozet" style="padding:3px 9px; border-radius:999px; font-weight:800;' +
            ' font-size:.7rem; white-space:nowrap; background:' + e.ak + '; color:' + e.renk + ';">' + esc(e.ad) + '</span>';
    }
    GV.sureYaz = function (sn) {              /* saf islev: test edilebilir */
        sn = parseInt(sn);
        if (!isFinite(sn) || sn < 0) return '';
        if (sn < 60) return sn + ' sn';
        var dk = Math.floor(sn / 60), k = sn % 60;
        return dk + ' dk' + (k ? ' ' + k + ' sn' : '');
    };
    function yeniId() {
        var h = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
        for (var i = 0; i < 6; i++) r += h.charAt(Math.floor(Math.random() * h.length));
        return 'G' + Date.now().toString(36).toUpperCase() + r;
    }

    /* ================================================================ OGRETMEN */

    GV.gorevlerim = [];      /* kendi gonderdigi gorevler   */
    GV._grvAbone = null;
    GV._sncAbone = null;
    GV._grvUid = null;       /* TEK DİNLEYİCİ: açık dinleyicinin hesabı */
    GV._grvHata = false;

    /* Kenar cubugu tusu KALDIRILDI: Gorev Gonder artik sinif sekmelerinde
       yasar (tab9 -> GV.sekmeGorevCiz). Eski surumden kalan tus temizlenir. */
    GV.eskiTusuKaldir = function () {
        var t = document.getElementById('gvTus');
        if (t) t.remove();
    };

    /* ---------------- SEKME: GOREV GONDER (sinif gorunumu, tab9) ---------------- */
    GV.sekmeGorevCiz = function () {
        var p = document.getElementById('tab9');
        if (!p || !ogretmenMi()) return;
        GV._grvAcik = GV._grvAcik || {};
        p.innerHTML =
            '<h3 style="margin:0 0 6px; display:flex; align-items:center; gap:10px;">' + G_ROKET + ' Görev Gönder</h3>' +
            '<p style="margin:0 0 14px; font-size:.85rem; color:#8B6A57;">Seçili sınıfa, bütün seviyeye ya da tek öğrenciye ' +
            'ölçülebilir oyunlardan görev gönder. Sonuçlar aşağıda canlı birikir; performans notu seçersen seviye ayarına ' +
            'otomatik sütun eklenir.</p>' +
            '<div id="gvIstatistik" style="display:flex; gap:12px; flex-wrap:wrap; margin-bottom:18px;"></div>' +
            akordiyon('gvAkorYeni', '#D84315', G_ROKET + '<span>Yeni Görev Gönder</span>' +
                '<span id="gvOyunSayac" title="Görev olarak gönderilebilecek ölçülebilir oyun sayısı"' +
                ' style="display:inline-flex; align-items:center; justify-content:center; min-width:22px;' +
                ' height:22px; padding:0 9px; border-radius:11px; background:#D84315; color:#fff;' +
                ' font-size:.76rem;">' + GV.OYUNLAR.length + ' oyun</span>',
                '<div id="gvYeniKutu"></div>', !!GV._gvYeniAcik) +
            /* SINAV GÖNDER + SINIF BAŞKANI (14.11.2026): sınıf görünümünde iki akordiyon */
            akordiyon('gvAkorSinav', '#C0392B', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C0392B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 12h6M10 16h4"/></svg>' +
                '<span>Sınav Gönder</span><span style="display:inline-flex; align-items:center; height:22px; padding:0 9px; border-radius:11px; background:#C0392B; color:#fff; font-size:.76rem;">100 puan</span>',
                '<div id="gvSinavKutu"></div>', !!GV._gvSinavAcik) +
            akordiyon('gvAkorBaskan', '#8E44AD', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#8E44AD" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>' +
                '<span>Sınıf Başkanı</span>', '<div id="gvBaskanKutu"></div>', !!GV._gvBaskanAcik) +
            akordiyon('gvAkorListe', '#7B1FA2', gIkon('grafik') + '<span>Gönderilen Görevler &amp; Sonuçlar</span>' +
                '<span id="gvListeSayac" style="display:inline-flex; align-items:center; justify-content:center;' +
                ' min-width:22px; height:22px; padding:0 7px; border-radius:11px; background:#7B1FA2; color:#fff;' +
                ' font-size:.76rem;">0</span>',
                '<div id="gvFiltreNot"></div><div id="gvGorevListe"></div>', !!GV._gvListeAcik);
        GV.yeniCiz('gvYeniKutu');
        try {                                                     /* SINAV GÖNDER + SINIF BAŞKANI (14.11.2026) */
            var on_ = { lId: (typeof curLId !== 'undefined' && curLId) || '', cId: (typeof curCId !== 'undefined' && curCId) || '' };
            if (window.KidefSinav) KidefSinav.ciz('gvSinavKutu', on_);
            if (window.KidefBaskan) KidefBaskan.ciz('gvBaskanKutu', on_);
        } catch (e) { }
        /* Sinif baglami hazir gelsin: acik seviye/sinif onceden secili */
        try {
            if (typeof curLId !== 'undefined' && curLId && document.getElementById('gvSeviye')) {
                document.getElementById('gvSeviye').value = curLId;
                if (typeof curCId !== 'undefined' && curCId) {
                    document.getElementById('gvHedefTur').value = 'sinif';
                    GV.hedefCiz();
                    if (document.getElementById('gvSinif')) document.getElementById('gvSinif').value = curCId;
                    GV.ogrenciDoldur();
                } else GV.hedefCiz();
            }
        } catch (e) { }
        /* Akordiyonlarin acik/kapali tercihi sekme icinde hatirlansin.
           "Gonderilen Gorevler & Sonuclar" VARSAYILAN KAPALI acilir. */
        try {
            var ya = document.getElementById('gvAkorYeni');
            if (ya) ya.addEventListener('toggle', function () { GV._gvYeniAcik = ya.open; });
            var la = document.getElementById('gvAkorListe');
            if (la) la.addEventListener('toggle', function () { GV._gvListeAcik = la.open; });
            var sa = document.getElementById('gvAkorSinav');
            if (sa) sa.addEventListener('toggle', function () { GV._gvSinavAcik = sa.open; if (!sa.open && window.KidefKlavyeAlt) KidefKlavyeAlt.kapat(); });
            var ba = document.getElementById('gvAkorBaskan');
            if (ba) ba.addEventListener('toggle', function () { GV._gvBaskanAcik = ba.open; });
        } catch (e) { }
        GV.gorevleriDinle();
        GV.gorevListesiCiz();
    };

    /* ---------------- SEKME: ETKINLIKLER (tab11) ----------------
       Ogretmene bagli TUM ogrencilerin oynadigi olculebilir etkinliklerin
       verisi: rekorlar, gelisim cizgileri, son durum, 30 gunluk ilerleme. */
    GV.sekmeEtkinlikCiz = function () {
        var p = document.getElementById('tab11');
        if (!p || !ogretmenMi()) return;
        p.innerHTML =
            '<h3 style="margin:0 0 6px; display:flex; align-items:center; gap:10px;">' + gIkon('kosucu') + ' Etkinlikler — Öğrenci Gelişimi</h3>' +
            '<p style="margin:0 0 14px; font-size:.85rem; color:#8B6A57;">BU SINIFA kayıtlı, hesabı bağlı öğrencilerin ' +
            'ölçülebilir oyunlardaki bütün etkinliği görevden bağımsız olarak buraya düşer: rekorlar, gelişim çizgisi, ' +
            'son oynanış ve 30 günlük ilerleme. Öğrenci oynadıkça tablo kendiliğinden güncellenir.<br>' +
            '<b>Halkadaki yüzde öğrencinin en yüksek rekorudur</b> — ortalama değil. Bir oyunu 50 alıp sonra 70 alan ' +
            'öğrenci %70 görünür.</p>' +
            '<div id="gvEtkOzet" style="display:flex; gap:12px; flex-wrap:wrap; margin-bottom:16px;"></div>' +
            '<div id="gvEtkGovde"><p style="color:#A6836E; font-size:.85rem;">Yükleniyor…</p></div>';
        GV.ilerlemeDinle();
        GV.etkinlikCiz();
    };

    /* ACIK SINIFIN hesap bagli ogrencileri: { hesapUid: adi } */
    function acikSinifOgrencileri() {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        var set = {};
        try {
            var ogr = d.levels[curLId].classes[curCId].students || [];
            ogr.forEach(function (s) { if (s.hesapUid) set[s.hesapUid] = s.name || ''; });
        } catch (e) { }
        return set;
    }

    /* HIC ACILMAMIS dosya icin YER TUTUCU kayit.
       Ogretmen "neyi yapmamis" listesini de gormek ister: ogrenci bir oyunu
       hic acmadiysa Firestore'da kaydi olmaz, dolayisiyla eskiden satir hic
       cizilmezdi. Burada katalogdaki her dosya icin sifir degerli sahte bir
       kayit uretiyoruz; puanli dosya %0, sure takipli dosya 0 sn gorunur.
       _hicAcilmadi bayragi satiri sonuk cizmek ve ISTATISTIKLERE KATMAMAK
       icin kullanilir (bkz. puanOyun sayaci). */
    function bosKayit(uid, o) {
        return {
            ogrenciUid: uid, oyun: o.d, tur: (o.tur || 'puan'),
            rekor: 0, oynama: 0, sonTarih: 0, gecmis: [], toplamSureSn: 0,
            _hicAcilmadi: true
        };
    }
    /* Ogrencinin gercek kayitlarini TUM oyun katalogu ile birlestirir. */
    function katalogTamamla(uid, mevcut) {
        var bulunan = {};
        mevcut.forEach(function (r) { bulunan[r.oyun] = 1; });
        var tam = mevcut.slice();
        GV.OYUNLAR.forEach(function (o) { if (!bulunan[o.d]) tam.push(bosKayit(uid, o)); });
        return tam;
    }

    GV.etkinlikCiz = function () {
        var govde = document.getElementById('gvEtkGovde');
        if (!govde) return;
        var ozet = document.getElementById('gvEtkOzet');

        /* SADECE acik siniftaki ogrencilerin kayitlari — baska siniflarin
           verisi bu sekmede gorunmez. */
        var sinif = acikSinifOgrencileri();
        var kayitlar = GV.ilerlemeler.filter(function (r) { return sinif[r.ogrenciUid] != null; });
        var sinifUidler = Object.keys(sinif);

        /* Bos durum ARTIK "kayit yok" degil, "hesabi bagli ogrenci yok"tur:
           ogrenci varsa hic oynamamis olsa bile tum dosyalar %0 listelenir. */
        if (!sinifUidler.length) {
            if (ozet) ozet.innerHTML = '';
            govde.innerHTML = '<div style="text-align:center; padding:30px 12px; color:#8B6A57; background:#FFF8F2;' +
                'border:1px dashed #F0C9A6; border-radius:14px;">' +
                '<p style="margin:0; font-size:.95rem;">Bu sınıfta hesabı bağlı öğrenci yok.</p>' +
                '<p style="margin:8px 0 0; font-size:.83rem; color:#A6836E;">Bir öğrenci sınıf listesinden hesabını ' +
                'bağladığında bütün oyun ve etkinlikler burada %0 olarak listelenir, oynadıkça kendiliğinden dolar.</p></div>';
            return;
        }

        /* ozet istatistikler
           ORTALAMA DEGIL REKOR: eskiden buradaki yuzde "butun puanli dosyalar
           uzerinden ortalama" idi; ogrencinin acmadigi her dosya 0 sayildigi
           icin 50 alip sonra 70 alan ogrenci bile ekranda %3 gorunuyordu.
           Artik sinifin EN YUKSEK rekoru yaziliyor; ortalama yalniz ipucu
           balonunda duruyor. */
        var simdi = Date.now(), hafta = 7 * 24 * 60 * 60 * 1000;
        var uidler = {}, toplamOyun = 0, sonHafta = {};
        var sinifRekor = 0, sinifRekorKim = '', enIyiler = {};
        kayitlar.forEach(function (r) {
            uidler[r.ogrenciUid] = 1;
            toplamOyun += (r.oynama || 0);
            if (r.tur !== 'sure') {
                var y = r.rekor || 0;
                if (y > (enIyiler[r.ogrenciUid] || 0)) enIyiler[r.ogrenciUid] = y;
                if (y > sinifRekor) {
                    sinifRekor = y;
                    sinifRekorKim = (sinif[r.ogrenciUid] || 'Öğrenci') + ' · ' + oyunAdi(r.oyun);
                }
            }
            if ((r.sonTarih || 0) > simdi - hafta) sonHafta[r.ogrenciUid] = 1;
        });
        var kutu = function (deger, etiket, renk, ipucu) {
            return '<div' + (ipucu ? ' title="' + esc(ipucu) + '"' : '') +
                ' style="flex:1; min-width:130px; background:#fff; border:1px solid #F3E2D3; border-radius:13px;' +
                'padding:13px; text-align:center; box-shadow:0 2px 7px rgba(216,67,21,.05);">' +
                '<div style="font-size:1.7rem; font-weight:800; color:' + renk + ';">' + deger + '</div>' +
                '<div style="font-size:.76rem; color:#8B6A57; margin-top:3px;">' + etiket + '</div></div>';
        };
        var puanliTum = GV.puanliSayisi(), ogrN = Object.keys(uidler).length;
        var sinifN = sinifUidler.length;   /* hic oynamamis ogrenci de paydadadir */
        /* Ipucu icin: ogrencilerin KENDI en iyilerinin ortalamasi (oynamayan
           ogrenci 0 sayilir) — buyuk rakam degil, yalnizca ek bilgi. */
        var eiTop = 0;
        sinifUidler.forEach(function (u) { eiTop += (enIyiler[u] || 0); });
        var eiOrt = sinifN ? Math.round(eiTop / sinifN) : 0;
        if (ozet) ozet.innerHTML =
            kutu(ogrN + '/' + sinifN, 'etkin öğrenci', '#D84315') +
            kutu(toplamOyun, 'toplam oynama', '#B7950B') +
            kutu(sinifRekor ? '%' + sinifRekor : '—', 'sınıf rekoru', '#16A085',
                 (sinifRekorKim ? 'Rekor: ' + sinifRekorKim + '\n' : '') +
                 'Öğrencilerin kendi en iyi rekorlarının ortalaması: %' + eiOrt +
                 ' (' + sinifN + ' öğrenci üzerinden)') +
            kutu(Object.keys(sonHafta).length, 'son 7 günde oynayan', '#7B1FA2');

        /* ogrenci kartlari (ad, sinif listesindeki satirdan gelir) */
        var grup = {};
        /* Once SINIFIN TUM ogrencileri: hic kaydi olmayan ogrenci de kartini alir. */
        sinifUidler.forEach(function (uid) {
            grup[uid] = { ad: sinif[uid] || uidAdBul(uid) || 'Öğrenci', oyunlar: [] };
        });
        kayitlar.forEach(function (r) {
            if (!grup[r.ogrenciUid]) grup[r.ogrenciUid] = { ad: sinif[r.ogrenciUid] || uidAdBul(r.ogrenciUid) || r.ad || r.email || 'Öğrenci', oyunlar: [] };
            grup[r.ogrenciUid].oyunlar.push(r);
        });
        /* Sonra HER ogrencinin listesini tum katalogla tamamla: acmadigi
           oyun/etkinlik de %0 (veya 0 sn) satiri olarak gorunsun. */
        Object.keys(grup).forEach(function (uid) {
            grup[uid].oyunlar = katalogTamamla(uid, grup[uid].oyunlar);
        });
        GV._etkAcik = GV._etkAcik || {};   /* hangi ogrenci akordiyonu acik? */
        govde.innerHTML = Object.keys(grup).map(function (uid) {
            var o = grup[uid];
            /* ONCE oynananlar (en yeni ustte), SONRA hic acilmamislar (katalog sirasi) */
            o.oyunlar.sort(function (a, b) {
                var fa = a._hicAcilmadi ? 1 : 0, fb = b._hicAcilmadi ? 1 : 0;
                if (fa !== fb) return fa - fb;
                return (b.sonTarih || 0) - (a.sonTarih || 0);
            });
            var tOyun = 0, rTop = 0, ayTop = 0, sonT = 0, puanOyun = 0, sureGercek = 0;
            var enIyi = 0, enIyiOyun = '';   /* ogrencinin EN YUKSEK rekoru ve hangi oyunda */
            var satirlar = o.oyunlar.map(function (r) {
                tOyun += (r.oynama || 0);
                if ((r.sonTarih || 0) > sonT) sonT = r.sonTarih;
                /* HIC ACILMAMIS satir: sonuk, %0 / 0 sn — istatistige katilmaz */
                if (r._hicAcilmadi) {
                    var sureMi = (r.tur === 'sure');
                    return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-top:1px dashed #F3E2D3;' +
                        ' flex-wrap:wrap; opacity:.62;" title="Bu öğrenci bu dosyayı hiç açmadı.">' +
                        '<span style="flex:1; min-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                        'font-size:.86rem; color:#8B6A57;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                        (sureMi
                            ? '<span style="font-weight:800; color:#95A5A6; display:inline-flex; align-items:center; gap:5px;">' +
                              gIkon('saat') + ' 0 sn</span>'
                            : '<span style="width:52px; text-align:right; font-weight:800; color:#95A5A6;">%0</span>') +
                        '<span style="width:' + (sureMi ? '190' : '170') + 'px; text-align:right; font-size:.73rem; color:#B9987F;">' +
                        'hiç açılmadı</span>' +
                        (sureMi ? '' : '<span style="width:96px; text-align:right; font-size:.73rem; color:#B9987F;">0 oyun</span>') +
                        '</div>';
                }
                if (r.tur === 'sure') {
                    sureGercek++;
                    /* SURE TAKIPLI icerik satiri: yuzde/grafik yok — kalinan sure */
                    return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-top:1px dashed #F3E2D3; flex-wrap:wrap;">' +
                        '<span style="flex:1; min-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                        'font-size:.86rem; color:#6B4A38;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                        '<span style="font-weight:800; color:#2471A3; display:inline-flex; align-items:center; gap:5px;">' +
                        gIkon('saat') + ' ' + (GV.sureYaz(r.toplamSureSn) || '0 sn') + '</span>' +
                        '<span style="width:190px; text-align:right; font-size:.73rem; color:#A6836E;">' +
                        (r.oynama || 0) + ' oturum · son giriş: ' + trTarih(r.sonTarih) + '</span></div>';
                }
                rTop += (r.rekor || 0); puanOyun++;
                if ((r.rekor || 0) > enIyi) { enIyi = r.rekor || 0; enIyiOyun = oyunAdi(r.oyun); }
                var fark = sonAyFarki(r.gecmis, r.rekor);
                ayTop += fark;
                var renk = r.rekor >= 85 ? '#1E8449' : (r.rekor >= 50 ? '#B7950B' : '#C0392B');
                return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-top:1px dashed #F3E2D3; flex-wrap:wrap;">' +
                    '<span style="flex:1; min-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                    'font-size:.86rem; color:#6B4A38;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                    minigrafik(r.gecmis) +
                    '<span style="width:52px; text-align:right; font-weight:800; color:' + renk + ';">%' + (r.rekor || 0) + '</span>' +
                    (r.sonZorluk ? zorlukRozet(r.sonZorluk) : '') +
                    '<span style="width:170px; text-align:right; font-size:.73rem; color:#A6836E;"' +
                    (r.sonDetay ? ' title="' + esc(r.sonDetay) + '"' : '') + '>son: %' + (r.sonYuzde != null ? r.sonYuzde : (r.rekor || 0)) +
                    ' · ' + trTarih(r.sonTarih) +
                    (r.sonSureSn != null ? ' · ' + GV.sureYaz(r.sonSureSn) : '') + '</span>' +
                    '<span style="width:96px; text-align:right; font-size:.73rem; color:#A6836E;">' + (r.oynama || 0) + ' oyun' +
                    (fark > 0 ? ' · <b style="color:#16A085;">+' + fark + '</b>' : '') + '</span></div>';
            }).join('');
            /* HALKA = ORTALAMA DEGIL, EN YUKSEK REKOR.
               Eskiden burada rTop/puanliTumO vardi: ogrencinin hic acmadigi
               dosyalar da 0 puanla paydaya giriyordu, dolayisiyla %70 alan
               ogrenci bile halkada %4 gorunuyordu. Artik halka ogrencinin
               en iyi rekorunu gosteriyor; kac dosya oynadigi alt satirda. */
            var puanliTumO = GV.puanliSayisi();
            var oRenk = enIyi >= 85 ? '#1E8449' : (enIyi >= 50 ? '#B7950B' : '#C0392B');
            /* Saat ikonu SADECE gercekten yalniz sure takipli kaydi olan
               ogrenci icindir. Hic kaydi olmayan ogrenci %0 halkasi gorur. */
            var ozetGorsel = (puanOyun || !sureGercek) ? pastaHalka(enIyi, oRenk, 'En iyi rekor')
                : '<span style="display:inline-flex; width:46px; height:46px; align-items:center;' +
                  ' justify-content:center; font-size:1.9rem; flex:none;" title="Yalnız süre takipli içerik">' + gIkon('saat') + '</span>';
            return '<details class="profile-accordion gv-etk-akor" data-uid="' + uid + '"' + (GV._etkAcik[uid] ? ' open' : '') +
                ' style="background:#fff; border:1px solid #F3E2D3; border-radius:13px;' +
                ' margin-bottom:12px; box-shadow:0 2px 7px rgba(216,67,21,.06);">' +
                '<summary style="cursor:pointer; display:flex; align-items:center; gap:12px; padding:11px 15px; flex-wrap:wrap;">' +
                ozetGorsel +
                '<span style="flex:1; min-width:150px;">' +
                '<span style="display:block; font-size:1.02rem; font-weight:700; color:#9C3B0C;">' + esc(o.ad) + '</span>' +
                '<span style="display:block; font-size:.76rem; color:#A6836E; margin-top:2px;" ' +
                'title="Halkadaki yüzde öğrencinin EN YÜKSEK rekorudur (ortalama değil). ' +
                'Sistemde ' + puanliTumO + ' puanlı dosya var.">' +
                (enIyiOyun ? 'en iyi: ' + esc(enIyiOyun) + ' · ' : '') +
                puanOyun + '/' + puanliTumO + ' puanlı dosya · ' +
                tOyun + ' oynama · son etkinlik ' + trTarih(sonT) + '</span></span>' +
                (ayTop > 0 ? '<span title="Son 30 günde rekor gelişimi" style="background:#E8F8F2; color:#16A085; font-weight:800;' +
                    ' font-size:.74rem; padding:4px 9px; border-radius:20px; white-space:nowrap;">30 günde +' + ayTop + '</span>' : '') +
                '<span class="acc-chevron" style="color:#D84315; font-size:1.1rem; transition:transform .2s;">▸</span></summary>' +
                '<div style="padding:0 15px 13px;">' + satirlar + '</div></details>';
        }).join('');
        /* acik/kapali durumu hatirla — canli guncelleme (onSnapshot) yeniden
           cizdiginde acik akordiyonlar kapanmasin. */
        try {
            Array.prototype.slice.call(govde.querySelectorAll('details.gv-etk-akor')).forEach(function (dt) {
                dt.addEventListener('toggle', function () { GV._etkAcik[dt.getAttribute('data-uid')] = dt.open; });
            });
        } catch (e) { }
    };

    function katman() {
        var k = document.getElementById('gvModal');
        if (k) return k;
        k = document.createElement('div');
        k.id = 'gvModal';
        k.setAttribute('style',
            'display:none; position:fixed; inset:0; z-index:10060; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML =
            '<div style="background:#fff; width:100%; max-width:760px; max-height:88vh; border-radius:18px;' +
            'overflow:hidden; display:flex; flex-direction:column; box-shadow:0 18px 46px rgba(0,0,0,.35);">' +
            '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff;' +
            'padding:14px 18px; display:flex; align-items:center; justify-content:space-between;">' +
            '<strong style="font-size:1.02rem;">📋 Görevler</strong>' +
            '<span id="gvKapat" style="cursor:pointer; font-size:26px; line-height:1;">&times;</span></div>' +
            '<div style="display:flex; gap:0; border-bottom:1px solid #F3E2D3; background:#FFF3E9;">' +
            '<button type="button" id="gvSekmeYeni" class="gv-sekme" style="flex:1; padding:11px; border:none;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:.9rem; background:#fff; color:#D84315;">Yeni Görev</button>' +
            /* SINAV GÖNDER + SINIF BAŞKANI (14.11.2026): iki yeni sekme */
            '<button type="button" id="gvSekmeSinav" class="gv-sekme" style="flex:1; padding:11px; border:none;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:.9rem; background:transparent; color:#8B6A57;">Sınav</button>' +
            '<button type="button" id="gvSekmeSonuc" class="gv-sekme" style="flex:1; padding:11px; border:none;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:.9rem; background:transparent; color:#8B6A57;">Sonuçlar</button>' +
            '<button type="button" id="gvSekmeIlerleme" class="gv-sekme" style="flex:1; padding:11px; border:none;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:.9rem; background:transparent; color:#8B6A57;">İlerleme</button>' +
            '<button type="button" id="gvSekmeBaskan" class="gv-sekme" style="flex:1; padding:11px; border:none;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:.9rem; background:transparent; color:#8B6A57;">Sınıf Başkanı</button></div>' +
            '<div id="gvGovde" style="flex:1; overflow-y:auto; padding:16px; background:#FFF8F2;"></div></div>';
        document.body.appendChild(k);
        k.querySelector('#gvKapat').onclick = function () { k.style.display = 'none'; };
        k.querySelector('#gvSekmeYeni').onclick = function () { GV.sekme('yeni'); };
        k.querySelector('#gvSekmeSonuc').onclick = function () { GV.sekme('sonuc'); };
        k.querySelector('#gvSekmeIlerleme').onclick = function () { GV.sekme('ilerleme'); };
        k.querySelector('#gvSekmeSinav').onclick = function () { GV.sekme('sinav'); };      /* SINAV GÖNDER (14.11.2026) */
        k.querySelector('#gvSekmeBaskan').onclick = function () { GV.sekme('baskan'); };
        k.querySelector('#gvKapat').addEventListener('click', function () { if (window.KidefKlavyeAlt) KidefKlavyeAlt.kapat(); });
        return k;
    }

    GV.panelAc = function () {
        var k = katman();
        GV.sekme('yeni');
        k.style.display = 'flex';
        GV.gorevleriDinle();
    };
    GV.sekme = function (ad) {
        var tuslar = { yeni: 'gvSekmeYeni', sinav: 'gvSekmeSinav', sonuc: 'gvSekmeSonuc', ilerleme: 'gvSekmeIlerleme', baskan: 'gvSekmeBaskan' };
        if (window.KidefKlavyeAlt) KidefKlavyeAlt.kapat();                  /* SINAV GÖNDER (14.11.2026) */
        Object.keys(tuslar).forEach(function (k) {
            var el = document.getElementById(tuslar[k]);
            if (!el) return;
            el.style.background = (ad === k) ? '#fff' : 'transparent';
            el.style.color = (ad === k) ? '#D84315' : '#8B6A57';
        });
        if (ad === 'yeni') GV.yeniCiz();
        else if (ad === 'sinav' && window.KidefSinav) KidefSinav.ciz('gvGovde');
        else if (ad === 'baskan' && window.KidefBaskan) KidefBaskan.ciz('gvGovde');
        else if (ad === 'ilerleme') GV.ilerlemeCiz();
        else GV.sonucCiz();
    };

    /* -------------------------------------------------- YENI GOREV SEKMESI */
    function seviyeSecenek() {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return '';
        var sira = (d.levelOrder && d.levelOrder.length) ? d.levelOrder : Object.keys(d.levels);
        return sira.map(function (lId) {
            var lvl = d.levels[lId];
            return lvl ? '<option value="' + esc(lId) + '">' + esc(lvl.name || lId) + '</option>' : '';
        }).join('');
    }

    GV.yeniCiz = function (hedefId) {
        var g = document.getElementById(hedefId || 'gvGovde');
        if (!g) return;
        var secenek = function (o) { return '<option value="' + esc(o.d) + '">' + esc(o.ad) + '</option>'; };
        var puanli = GV.OYUNLAR.filter(function (o) { return (o.tur || 'puan') !== 'sure'; });
        var sureli = GV.OYUNLAR.filter(function (o) { return o.tur === 'sure'; });
        var oyunlar =
            '<optgroup label="🎮 Puanlı Oyunlar (' + puanli.length + ')">' + puanli.map(secenek).join('') + '</optgroup>' +
            (sureli.length
                ? '<optgroup label="⏱ Süre Takipli İçerikler — Beceri • Öğretmen Özel (' + sureli.length + ')">' +
                  sureli.map(secenek).join('') + '</optgroup>'
                : '');
        var kutu = 'width:100%; box-sizing:border-box; padding:11px; border:1px solid #E8A87C; border-radius:10px;' +
            'font-family:inherit; font-size:.92rem; color:#6B4A38; background:#fff;';
        var etiket = 'display:block; margin:0 0 5px; font-size:.82rem; font-weight:700; color:#9C3B0C;';
        g.innerHTML =
            '<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">' +
            '<div style="grid-column:1/-1;"><label style="' + etiket + '">Oyun ' +
            '<small style="font-weight:700; color:#B9987F;">(' + GV.OYUNLAR.length + ' gönderilebilir görev)</small></label>' +
            '<select id="gvOyun" style="' + kutu + '" onchange="GV.basligiDoldur()">' + oyunlar + '</select></div>' +
            '<div><label style="' + etiket + '">Kime</label>' +
            '<select id="gvHedefTur" style="' + kutu + '" onchange="GV.hedefCiz()">' +
            '<option value="seviye">Bütün seviyeye</option>' +
            '<option value="sinif">Bir sınıfa</option>' +
            '<option value="ogrenci">Tek öğrenciye</option></select></div>' +
            '<div><label style="' + etiket + '">Seviye</label>' +
            '<select id="gvSeviye" style="' + kutu + '" onchange="GV.hedefCiz()">' + seviyeSecenek() + '</select></div>' +
            '<div id="gvSinifKutu" style="display:none;"><label style="' + etiket + '">Sınıf</label>' +
            '<select id="gvSinif" style="' + kutu + '" onchange="GV.ogrenciDoldur()"></select></div>' +
            '<div id="gvOgrenciKutu" style="display:none;"><label style="' + etiket + '">Öğrenci</label>' +
            '<select id="gvOgrenci" style="' + kutu + '"></select></div>' +
            '<div><label style="' + etiket + '">Son tarih (isteğe bağlı)</label>' +
            '<input type="date" id="gvTarih" style="' + kutu + '"></div>' +
            '<div style="grid-column:1/-1; background:#FFF6EC; border:1px dashed #F0C9A6; border-radius:12px; padding:12px;">' +
            '<label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:700; color:#9C3B0C; font-size:.88rem;">' +
            '<input type="checkbox" id="gvNot" onchange="document.getElementById(\'gvNotAyar\').style.display=this.checked?\'flex\':\'none\';">' +
            'Performans notu olsun</label>' +
            '<div id="gvNotAyar" style="display:none; align-items:center; gap:10px; margin-top:10px;">' +
            '<label style="font-size:.84rem; color:#6B4A38;">Ağırlık (%):</label>' +
            '<input type="number" id="gvAgirlik" min="1" max="50" value="10" style="width:90px; padding:8px;' +
            'border:1px solid #E8A87C; border-radius:9px; font-family:inherit; text-align:center;">' +
            '<span style="font-size:.78rem; color:#A6836E;">Seviye ayarına yeni sütun eklenir; diğer ağırlıklar orantılı küçültülüp toplam %100\'de tutulur.</span></div></div>' +
            '</div>' +
            '<p id="gvYeniNot" style="min-height:18px; margin:12px 0 8px; font-size:.85rem; color:#16A085;"></p>' +
            '<button type="button" onclick="GV.gonder()" style="width:100%; padding:13px; border:none; border-radius:12px;' +
            'cursor:pointer; font-family:inherit; font-weight:700; font-size:1rem; color:#fff;' +
            'background:linear-gradient(135deg,#F39C12,#D84315);">Görevi Gönder</button>';
        GV.basligiDoldur();
        GV.hedefCiz();
    };

    /* GÖREV BAŞLIĞI ALANI KALDIRILDI (08.10.2026) — öğretmen: "yeni görev
       gönderde görev başlığı olmasın, zaten her görevin kendi ismi
       yeterince ayırt edici bi özellik." Başlık artık seçilen etkinliğin
       adıdır (bkz. gonder). Bu işlev adıyla kaldı çünkü hâlâ seçime göre
       performans notu kutusunu açıp kapatıyor. */
    GV.basligiDoldur = function () {
        var o = document.getElementById('gvOyun');
        /* SURE TAKIPLI icerikte yuzde olmadigindan performans notu anlamsiz:
           kutu gizlenir ve isareti kaldirilir. */
        try {
            var not = document.getElementById('gvNot');
            var sarma = not ? not.closest('div') : null;
            var sureli = o && GV.oyunTuru(o.value) === 'sure';
            if (sarma) sarma.style.display = sureli ? 'none' : '';
            if (sureli && not) {
                not.checked = false;
                var ayar = document.getElementById('gvNotAyar');
                if (ayar) ayar.style.display = 'none';
            }
        } catch (e) { }
    };

    GV.hedefCiz = function () {
        var tur = (document.getElementById('gvHedefTur') || {}).value || 'seviye';
        var sk = document.getElementById('gvSinifKutu'), ok = document.getElementById('gvOgrenciKutu');
        if (sk) sk.style.display = (tur === 'sinif' || tur === 'ogrenci') ? 'block' : 'none';
        if (ok) ok.style.display = (tur === 'ogrenci') ? 'block' : 'none';
        /* sinif listesi */
        var d = (typeof data !== 'undefined' && data) ? data : null;
        var lId = (document.getElementById('gvSeviye') || {}).value;
        var ss = document.getElementById('gvSinif');
        if (ss && d && d.levels[lId] && d.levels[lId].classes) {
            ss.innerHTML = Object.keys(d.levels[lId].classes).map(function (cId) {
                return '<option value="' + esc(cId) + '">' + esc(d.levels[lId].classes[cId].name || cId) + '</option>';
            }).join('');
        }
        GV.ogrenciDoldur();
    };

    GV.ogrenciDoldur = function () {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        var lId = (document.getElementById('gvSeviye') || {}).value;
        var cId = (document.getElementById('gvSinif') || {}).value;
        var os = document.getElementById('gvOgrenci');
        if (!os || !d) return;
        var ogr = [];
        try { ogr = d.levels[lId].classes[cId].students || []; } catch (e) { ogr = []; }
        os.innerHTML = ogr.map(function (s, i) {
            var not = s.hesapUid ? '' : ' (hesap bağlı değil)';
            return '<option value="' + i + '"' + (s.hesapUid ? '' : ' disabled') + '>' + esc(s.name || ('Öğrenci ' + (i + 1))) + not + '</option>';
        }).join('') || '<option value="">— öğrenci yok —</option>';
    };

    GV.gonder = function () {
        var u = oturum(), D = veri();
        var not = document.getElementById('gvYeniNot');
        var yaz = function (m, hata) { if (not) { not.style.color = hata ? '#E74C3C' : '#16A085'; not.textContent = m; } };
        if (!u || !D || !ogretmenMi()) { yaz('Bağlantı yok ya da yetki yok.', true); return; }

        var oyun = (document.getElementById('gvOyun') || {}).value || '';
        var baslik = oyunAdi(oyun);     /* başlık = etkinliğin kendi adı */
        var tur = (document.getElementById('gvHedefTur') || {}).value || 'seviye';
        var lId = (document.getElementById('gvSeviye') || {}).value || '';
        var cId = (document.getElementById('gvSinif') || {}).value || '';
        var tarihStr = (document.getElementById('gvTarih') || {}).value || '';
        var notMu = !!((document.getElementById('gvNot') || {}).checked);
        var agirlik = Math.min(50, Math.max(1, parseInt((document.getElementById('gvAgirlik') || {}).value) || 10));

        if (!oyun || !lId) { yaz('Oyun ve seviye seçmelisin.', true); return; }

        var d = (typeof data !== 'undefined' && data) ? data : null;
        var hedef = { tur: tur, lId: lId };
        var hedefAd = (d && d.levels[lId] && d.levels[lId].name) || lId;
        if (tur === 'sinif' || tur === 'ogrenci') {
            if (!cId) { yaz('Sınıf seçmelisin.', true); return; }
            hedef.cId = cId;
            try { hedefAd += ' / ' + (d.levels[lId].classes[cId].name || cId); } catch (e) { }
        }
        if (tur === 'ogrenci') {
            var si = parseInt((document.getElementById('gvOgrenci') || {}).value);
            var ogr = null;
            try { ogr = d.levels[lId].classes[cId].students[si]; } catch (e) { ogr = null; }
            if (!ogr || !ogr.hesapUid) { yaz('Hesabı bağlı bir öğrenci seçmelisin.', true); return; }
            hedef.ogrenciUid = ogr.hesapUid;
            hedefAd += ' / ' + (ogr.name || '');
        }

        var sonTarih = null;
        if (tarihStr) {
            var t = new Date(tarihStr + 'T23:59:59');
            if (!isNaN(t.getTime())) sonTarih = t.getTime();
        }

        var id = yeniId();
        /* HEDEF OGRENCILERIN UID LISTESI de kaydedilir: ogrencinin bag
           kaydindaki sinif koordinati (lId/cId) eskimis olsa bile gorev
           UID uzerinden eslesir — "ogrenci gorevi goremiyor" olmaz. */
        var uids = [];
        try {
            if (hedef.tur === 'ogrenci') uids = [hedef.ogrenciUid];
            else if (hedef.tur === 'sinif') {
                (d.levels[lId].classes[cId].students || []).forEach(function (s) {
                    if (s && s.hesapUid) uids.push(s.hesapUid);
                });
            } else {   /* seviye: tum siniflarin bagli ogrencileri */
                var cls = (d.levels[lId] && d.levels[lId].classes) || {};
                Object.keys(cls).forEach(function (ck) {
                    (cls[ck].students || []).forEach(function (s) {
                        if (s && s.hesapUid) uids.push(s.hesapUid);
                    });
                });
            }
        } catch (e) { }
        var kayit = {
            id: id,
            ogretmenUid: u.uid,
            oyun: oyun,
            baslik: baslik,
            hedefTur: hedef.tur,
            lId: hedef.lId,
            cId: hedef.cId || null,
            ogrenciUid: hedef.ogrenciUid || null,
            uids: uids,
            hedefAd: hedefAd,
            tur: GV.oyunTuru(oyun),
            sonTarih: sonTarih,
            performans: notMu ? { agirlik: agirlik,
                donem: (typeof window.llAktifDonem === 'function' ? window.llAktifDonem(lId) : 0) } : null,
            aktif: true,
            olusturma: Date.now()
        };

        yaz('Gönderiliyor…');
        D.collection(C_GRV).doc(id).set(kayit).then(function () {
            if (notMu) GV.notSutunuEkle(lId, baslik, agirlik, id);
            yaz('✓ Görev gönderildi: ' + baslik + ' → ' + hedefAd +
                (notMu ? ' (performans notu, %' + agirlik + ')' : ''));
        }).catch(function (e) {
            var m = (e && (e.message || e.code)) || 'bilinmeyen hata';
            var ipucu = /permission|insufficient/i.test(m)
                ? ' — Firestore kuralları güncel değil: firestore.rules dosyasının tamamını Firebase konsolunda Firestore Database → Rules sekmesine yapıştırıp Publish etmelisin.'
                : '';
            yaz('Gönderilemedi: ' + m + ipucu, true);
        });
    };

    /* Performans gorevi: seviyenin odev (hw) yapisina yeni sutun ekler,
       oteki agirliklari orantili kucultup toplami 100'de tutar. */
    GV.notSutunuEkle = function (lId, baslik, agirlik, gorevId) {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels[lId]) return;
        var lvl = d.levels[lId];
        if (!lvl.config) lvl.config = {};
        if (!Array.isArray(lvl.config.hw)) lvl.config.hw = [];
        var hw = lvl.config.hw;
        if (hw.some(function (c) { return c.gorevId === gorevId; })) return;

        var eskiToplam = hw.reduce(function (t, c) { return t + (parseFloat(c.w) || 0); }, 0);
        if (eskiToplam > 0) {
            var oran = (100 - agirlik) / eskiToplam;
            hw.forEach(function (c) { c.w = Math.max(1, Math.round((parseFloat(c.w) || 0) * oran)); });
            /* yuvarlama farkini en buyuk sutunda kapat */
            var yeniToplam = hw.reduce(function (t, c) { return t + c.w; }, 0);
            var fark = (100 - agirlik) - yeniToplam;
            if (fark !== 0 && hw.length) {
                var enB = hw[0];
                hw.forEach(function (c) { if (c.w > enB.w) enB = c; });
                enB.w = Math.max(1, enB.w + fark);
            }
        }
        hw.push({ n: baslik, w: agirlik, gorevId: gorevId });
        if (typeof save === 'function') save();
        try { if (typeof renderGrades === 'function') renderGrades('hw'); } catch (e) { }
    };

    /* -------------------------------------------------- SONUCLAR SEKMESI */
    GV.gorevleriDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        /* TEK DİNLEYİCİ (27.10.2026): aynı öğretmenin dinleyicisi canlıysa
           yeniden abone olunmaz (yeni abonelik bütün görevleri baştan okur).
           Çağıran (sekmeGorevCiz / panelAc / sonucCiz) eldeki GV.gorevlerim'den
           çizer; yeni / silinen / iptal edilen görev bu dinleyiciyle gelir. */
        if (GV._grvAbone && GV._grvUid === u.uid && !GV._grvHata) return;
        if (GV._grvAbone) { try { GV._grvAbone(); } catch (e) { } GV._grvAbone = null; }
        if (GV._grvUid !== u.uid) GV.gorevlerim = [];   /* başka hesabın listesi bir an bile çizilmesin */
        GV._grvUid = u.uid;
        GV._grvHata = false;
        GV._grvAbone = D.collection(C_GRV).where('ogretmenUid', '==', u.uid)
            .onSnapshot(function (snap) {
                GV.gorevlerim = [];
                snap.forEach(function (doc) { var v = doc.data() || {}; v._id = doc.id; GV.gorevlerim.push(v); });
                GV.gorevlerim.sort(function (a, b) { return (b.olusturma || 0) - (a.olusturma || 0); });
                var g = document.getElementById('gvGovde');
                if (g && g.getAttribute('data-sekme') === 'sonuc') GV.sonucCiz();
                if (document.getElementById('gvGorevListe')) GV.gorevListesiCiz();
            }, function (e) { GV._grvHata = true; console.warn('GV gorev dinleyici:', e && (e.code || e.message)); });
    };

    /* ---------------- SINIF SUZGECI + GOREV AKORDIYON LISTESI (tab9) ----------------
       Acik sinif varsa YALNIZ o sinifi ilgilendiren gorevler listelenir:
       - sinif gorevi: ayni seviye + ayni sinif
       - seviye gorevi: ayni seviye (bu sinifi da kapsar)
       - ogrenci gorevi: ogrenci bu sinifin listesinde (uid/uids) ya da koordinat eslesir */
    GV.gorevSinifta = function (v, lId, cId, uidler) {   /* saf islev: test edilebilir */
        if (!v) return false;
        uidler = uidler || {};
        if (v.hedefTur === 'sinif') return v.lId === lId && v.cId === cId;
        if (v.hedefTur === 'seviye') return v.lId === lId;
        if (v.hedefTur === 'ogrenci') {
            if (v.ogrenciUid && uidler[v.ogrenciUid]) return true;
            if (Array.isArray(v.uids)) {
                for (var i = 0; i < v.uids.length; i++) if (uidler[v.uids[i]]) return true;
            }
            return v.lId === lId && v.cId === cId;
        }
        return false;
    };
    GV._tumGorevler = false;
    GV.tumGorevGoster = function (ac) { GV._tumGorevler = !!ac; GV.gorevListesiCiz(); };

    function sinifGorevleri() {
        var hepsi = GV.gorevlerim || [];
        var d = (typeof data !== 'undefined' && data) ? data : null;
        var lId = (typeof curLId !== 'undefined') ? curLId : null;
        var cId = (typeof curCId !== 'undefined') ? curCId : null;
        if (GV._tumGorevler || !d || !lId || !cId || !d.levels[lId] || !d.levels[lId].classes[cId])
            return { liste: hepsi, suzgec: false, sinifAd: '' };
        var uidler = {};
        ((d.levels[lId].classes[cId] || {}).students || []).forEach(function (s) {
            if (s && s.hesapUid) uidler[s.hesapUid] = 1;
        });
        return {
            liste: hepsi.filter(function (v) { return GV.gorevSinifta(v, lId, cId, uidler); }),
            suzgec: true,
            sinifAd: d.levels[lId].classes[cId].name || cId
        };
    }

    /* Secili gorevin eylem tuslari (iptal / yeniden yayinla / kalici sil). */
    function gorevEylemHtml(id, vSec) {
        var eylemTus = 'padding:9px 15px; border:none; border-radius:9px; cursor:pointer;' +
            ' font-family:inherit; font-weight:700; font-size:.84rem;';
        return '<div style="display:flex; gap:9px; flex-wrap:wrap; align-items:center; margin:0 0 12px;">' +
            ((vSec && vSec.aktif === false)
                ? '<span style="display:inline-flex; align-items:center; gap:6px; padding:8px 13px; border-radius:9px; background:#FDEDEC; color:#C0392B;' +
                  ' font-weight:700; font-size:.82rem;">' + gIkon('uyari') + ' İptal edildi — öğrencilere görünmüyor</span>' +
                  '<button type="button" onclick="GV.gorevAktifEt(\'' + esc(id) + '\')" style="' + eylemTus +
                  ' background:#27ae60; color:#fff;">' + gIkon('oynat') + ' Yeniden Yayınla</button>' +
                  '<button type="button" onclick="GV.gorevSil(\'' + esc(id) + '\')" style="' + eylemTus +
                  ' background:#7B241C; color:#fff;">' + gIkon('cop') + ' Kalıcı Sil</button>'
                : '<button type="button" onclick="GV.gorevIptal(\'' + esc(id) + '\')" style="' + eylemTus +
                  ' background:#fff; color:#C0392B; border:1px solid #F5B7B1;">' + gIkon('kapat') + ' Görevi İptal Et</button>') +
            '</div>';
    }

    GV.gorevListesiCiz = function () {
        var kap = document.getElementById('gvGorevListe');
        if (!kap) return;
        GV._grvAcik = GV._grvAcik || {};
        var s = sinifGorevleri();
        var sayac = document.getElementById('gvListeSayac');
        if (sayac) sayac.textContent = s.liste.length;
        var simdi = Date.now();

        /* ust ozet kutulari — Etkinlikler sekmesindeki desenin aynisi */
        var ist = document.getElementById('gvIstatistik');
        if (ist) {
            var yayinda = 0, dolan = 0, iptalN = 0;
            s.liste.forEach(function (v) {
                if (v.aktif === false) iptalN++;
                else if (v.sonTarih && simdi > v.sonTarih) dolan++;
                else yayinda++;
            });
            var kutu = function (deger, etiket, renk) {
                return '<div style="flex:1; min-width:130px; background:#fff; border:1px solid #F3E2D3; border-radius:13px;' +
                    ' padding:13px; text-align:center; box-shadow:0 2px 7px rgba(216,67,21,.05);">' +
                    '<div class="gv-ist-sayi" style="font-weight:800; color:' + renk + ';">' + deger + '</div>' +
                    '<div class="gv-alt" style="color:#8B6A57; margin-top:3px;">' + etiket + '</div></div>';
            };
            ist.innerHTML =
                kutu(s.liste.length, s.suzgec ? 'sınıfın görevi' : 'toplam görev', '#D84315') +
                kutu(yayinda, 'yayında', '#1E8449') +
                kutu(dolan, 'süresi dolan', '#B7950B') +
                kutu(iptalN, 'iptal edilen', '#C0392B');
        }

        /* suzgec bilgi seridi */
        var notEl = document.getElementById('gvFiltreNot');
        if (notEl) {
            if (s.suzgec) {
                notEl.innerHTML = '<p style="margin:0 0 12px; font-size:.82rem; color:#8B6A57; background:#F4ECF7;' +
                    ' border:1px dashed #D2B4DE; border-radius:10px; padding:9px 13px;">' + gIkon('hedef') + ' Yalnız <b style="color:#7B1FA2;">' +
                    esc(s.sinifAd) + '</b> sınıfını ilgilendiren görevler gösteriliyor. ' +
                    '<a onclick="GV.tumGorevGoster(true)" style="color:#7B1FA2; font-weight:700; cursor:pointer;' +
                    ' text-decoration:underline;">Tümünü göster</a></p>';
            } else if (GV._tumGorevler) {
                notEl.innerHTML = '<p style="margin:0 0 12px; font-size:.82rem; color:#8B6A57; background:#F4ECF7;' +
                    ' border:1px dashed #D2B4DE; border-radius:10px; padding:9px 13px;">' + gIkon('kitaplar') + ' Bütün görevler gösteriliyor. ' +
                    '<a onclick="GV.tumGorevGoster(false)" style="color:#7B1FA2; font-weight:700; cursor:pointer;' +
                    ' text-decoration:underline;">Yalnız bu sınıf</a></p>';
            } else notEl.innerHTML = '';
        }

        if (!GV.gorevlerim.length) {
            kap.innerHTML = '<div style="text-align:center; padding:30px 12px; color:#8B6A57; background:#FFF8F2;' +
                ' border:1px dashed #F0C9A6; border-radius:14px;">' +
                '<div style="font-size:2.2em; line-height:1;">' + G_ROKET + '</div>' +
                '<p style="margin:10px 0 0; font-size:1rem;">Henüz görev göndermedin.</p>' +
                '<p class="gv-alt" style="margin:8px 0 0; color:#A6836E;">İlk görevini yukarıdaki "Yeni Görev Gönder" bölümünden yollayabilirsin.</p></div>';
            return;
        }
        if (!s.liste.length) {
            kap.innerHTML = '<div style="text-align:center; padding:30px 12px; color:#8B6A57; background:#FFF8F2;' +
                ' border:1px dashed #F0C9A6; border-radius:14px;">' +
                '<div style="font-size:2.2em; line-height:1;">' + gIkon('hedef') + '</div>' +
                '<p style="margin:10px 0 0; font-size:1rem;">Bu sınıf için gönderilmiş görev yok.</p>' +
                '<p class="gv-alt" style="margin:8px 0 0; color:#A6836E;">Başka sınıfların görevlerini görmek için "Tümünü göster" bağlantısını kullanabilirsin.</p></div>';
            return;
        }

        kap.innerHTML = s.liste.map(function (v) {
            var acik = !!GV._grvAcik[v._id];
            var rozet = v.aktif === false
                ? '<span class="gv-rozet" style="display:inline-flex; align-items:center; gap:5px; padding:4px 11px; border-radius:999px; background:#FDEDEC; color:#C0392B; font-weight:800; font-size:.74rem; white-space:nowrap;">' + gIkon('kapat') + ' iptal</span>'
                : (v.sonTarih && simdi > v.sonTarih
                    ? '<span class="gv-rozet" style="display:inline-flex; align-items:center; gap:5px; padding:4px 11px; border-radius:999px; background:#FEF5E7; color:#B9770E; font-weight:800; font-size:.74rem; white-space:nowrap;">' + gIkon('kumSaati') + ' süresi doldu</span>'
                    : '<span class="gv-rozet" style="display:inline-flex; align-items:center; gap:5px; padding:4px 11px; border-radius:999px; background:#E8F8F0; color:#1E8449; font-weight:800; font-size:.74rem; white-space:nowrap;">' + gIkon('nokta') + ' yayında</span>');
            var basIkon = v.aktif === false ? gIkon('kapat')
                : (v.sonTarih && simdi > v.sonTarih ? gIkon('kumSaati') : gIkon('hedef'));
            return '<details class="profile-accordion gv-grv-akor" data-gid="' + esc(v._id) + '"' + (acik ? ' open' : '') +
                ' style="background:#fff; border:1px solid #F3E2D3; border-radius:13px; margin-bottom:12px;' +
                ' box-shadow:0 2px 7px rgba(216,67,21,.06);">' +
                '<summary style="cursor:pointer; display:flex; align-items:center; gap:12px; padding:12px 15px; flex-wrap:wrap; list-style:none;">' +
                '<span class="gv-gicon" style="flex:none; display:inline-flex;">' + basIkon + '</span>' +
                '<span style="flex:1; min-width:170px;">' +
                '<span style="display:block; font-weight:700; color:#9C3B0C; font-size:1.02rem;">' + esc(v.baslik || oyunAdi(v.oyun)) + '</span>' +
                '<span class="gv-alt" style="display:block; font-size:.76rem; color:#A6836E; margin-top:2px;">' + esc(oyunAdi(v.oyun)) +
                ' · ' + esc(v.hedefAd || '') + (v.sonTarih ? ' · son: ' + trTarih(v.sonTarih) : '') + '</span></span>' +
                rozet +
                '<span id="gvOzet_' + esc(v._id) + '" class="gv-rozet" style="font-size:.8rem; color:#8B6A57; font-weight:700;"></span>' +
                '<span class="acc-chevron" style="color:#7B1FA2; font-size:1.1rem; transition:transform .2s;">▸</span></summary>' +
                '<div style="padding:0 15px 14px;">' + gorevEylemHtml(v._id, v) +
                '<div id="gvSonucListe_' + esc(v._id) + '" style="min-height:40px;">' +
                '<p style="color:#A6836E; font-size:.85rem;">Yükleniyor…</p></div></div></details>';
        }).join('');

        /* acilis/kapanis: durumu hatirla + acilinca sonuclari canli getir */
        try {
            Array.prototype.slice.call(kap.querySelectorAll('details.gv-grv-akor')).forEach(function (dt) {
                dt.addEventListener('toggle', function () {
                    var gid = dt.getAttribute('data-gid');
                    GV._grvAcik[gid] = dt.open;
                    if (dt.open) { GV._seciliGorev = gid; GV.sonuclariGetir(gid); }
                });
            });
        } catch (e) { }
        /* yeniden cizimde acik duran gorevin sonuclarini tazele */
        if (GV._seciliGorev && GV._grvAcik[GV._seciliGorev] &&
            document.getElementById('gvSonucListe_' + GV._seciliGorev)) GV.sonuclariGetir(GV._seciliGorev);
    };

    GV.sonucCiz = function (secili) {
        var g = document.getElementById('gvGovde');
        if (!g) return;
        g.setAttribute('data-sekme', 'sonuc');
        if (!GV.gorevlerim.length) {
            g.innerHTML = '<div style="text-align:center; padding:34px 12px; color:#8B6A57;">' +
                '<p style="margin:0; font-size:1rem;">Henüz görev göndermedin.</p>' +
                '<p style="margin:8px 0 0; font-size:.85rem; color:#A6836E;">"Yeni Görev" sekmesinden ilk görevini gönderebilirsin.</p></div>';
            return;
        }
        var id = secili || GV._seciliGorev || GV.gorevlerim[0]._id;
        GV._seciliGorev = id;
        var sec = '<select id="gvSonucSec" onchange="GV.sonucCiz(this.value)" style="width:100%; box-sizing:border-box;' +
            'padding:11px; border:1px solid #E8A87C; border-radius:10px; font-family:inherit; font-size:.92rem;' +
            'color:#6B4A38; background:#fff; margin-bottom:12px;">' +
            GV.gorevlerim.map(function (v) {
                return '<option value="' + esc(v._id) + '"' + (v._id === id ? ' selected' : '') + '>' +
                    (v.aktif === false ? '⛔ ' : '') +
                    esc(v.baslik || v.oyun) + ' → ' + esc(v.hedefAd || '') +
                    (v.sonTarih ? ' (son: ' + trTarih(v.sonTarih) + ')' : '') + '</option>';
            }).join('') + '</select>';
        /* --- secili gorevin IPTAL / YENIDEN YAYINLA / SIL tuslari --- */
        var vSec = null;
        for (var si2 = 0; si2 < GV.gorevlerim.length; si2++) if (GV.gorevlerim[si2]._id === id) vSec = GV.gorevlerim[si2];
        g.innerHTML = sec + gorevEylemHtml(id, vSec) +
            '<div id="gvSonucListe" style="min-height:60px;"><p style="color:#A6836E; font-size:.85rem;">Yükleniyor…</p></div>';
        GV.sonuclariGetir(id);
    };

    /* ---------------- GOREV IPTAL / YENIDEN YAYINLA / KALICI SIL ----------------
       Iptal = aktif:false (ogrenciler goremez, vade dolunca not islenmez,
       sonuclar durur, geri alinabilir). Kalici sil = gorev tanimi silinir
       (ogrenci sonuc/rekor kayitlari YERINDE kalir). */
    GV.gorevIptal = function (id) {
        var D = veri(); if (!D) return;
        var yap = function () {
            D.collection(C_GRV).doc(id).set({ aktif: false, iptalTs: Date.now() }, { merge: true })
                .catch(function (e) { alert('İptal edilemedi: ' + ((e && (e.message || e.code)) || '')); });
        };
        if (typeof window.llOnay === 'function')
            llOnay('Bu görevi iptal etmek istiyor musun?\n\nÖğrencilerin listesinden kalkar, süresi dolsa da not işlenmez. Mevcut sonuçlar silinmez; istediğinde yeniden yayınlayabilirsin.\n\nGörev performans notuysa: Seviye Ayarları\'ndaki ödev sütununu ayrıca silmen gerekir.',
                yap, { evet: 'İptal Et', ton: 'kirmizi', baslik: '🚫 Görevi İptal Et' });
        else if (confirm('Görev iptal edilsin mi?')) yap();
    };
    GV.gorevAktifEt = function (id) {
        var D = veri(); if (!D) return;
        D.collection(C_GRV).doc(id).set({ aktif: true, iptalTs: null }, { merge: true })
            .catch(function (e) { alert('Yayınlanamadı: ' + ((e && (e.message || e.code)) || '')); });
    };
    GV.gorevSil = function (id) {
        var D = veri(); if (!D) return;
        var yap = function () {
            D.collection(C_GRV).doc(id).delete()
                .then(function () { GV._seciliGorev = null; })
                .catch(function (e) { alert('Silinemedi: ' + ((e && (e.message || e.code)) || '')); });
        };
        if (typeof window.llOnay === 'function')
            llOnay('Görev KALICI olarak silinsin mi?\n\nGörev tanımı geri getirilemez. (Öğrencilerin sonuç ve rekor kayıtları silinmez.)',
                yap, { evet: 'Kalıcı Sil', ton: 'kirmizi', baslik: '🗑 Görevi Sil' });
        else if (confirm('Kalıcı silinsin mi?')) yap();
    };

    /* TEK DİNLEYİCİ (27.10.2026): görev sonuçları her açılışta yeniden
       okunmaz. Son 3 görevin dinleyicisi açık kalır (GV._snc[gorevId]);
       aynı görev yeniden açılınca eldeki listeden ANINDA çizilir, öğrenci
       sonuç gönderdikçe açık dinleyici getirir. 4. görev açılınca en eski
       dinleyici kapanır; hesap değişince hepsi kapanır. */
    GV._snc = {};
    GV._sncSira = [];            /* en son istenen sonda */
    GV._SNC_EN_FAZLA = 3;
    function sncKapat(gid) {
        var k = GV._snc[gid];
        if (k && k.abone) { try { k.abone(); } catch (e) { } }
        delete GV._snc[gid];
        var i = GV._sncSira.indexOf(gid);
        if (i >= 0) GV._sncSira.splice(i, 1);
    }
    /* Bu görevin sonuçları şu an ekranda mı? Akordiyondaki kendi kutusu ya
       da pencerede SEÇİLİ görev. Arka plandaki dinleyici başka görevin
       kutusuna çizmesin. */
    function sncGorunur(gid) {
        if (document.getElementById('gvSonucListe_' + gid)) return true;
        return GV._seciliGorev === gid && !!document.getElementById('gvSonucListe');
    }
    GV.sonuclariGetir = function (gorevId) {
        var u = oturum(), D = veri();
        if (!u || !D) return;
        Object.keys(GV._snc).forEach(function (gid) { if (GV._snc[gid].uid !== u.uid) sncKapat(gid); });
        var k = GV._snc[gorevId];
        if (k && !k.hata) {                      /* canlı: okuma yok, eldekinden çiz */
            var i = GV._sncSira.indexOf(gorevId);
            if (i >= 0) GV._sncSira.splice(i, 1);
            GV._sncSira.push(gorevId);
            GV._sncAbone = k.abone;
            if (k.liste && sncGorunur(gorevId)) GV.sonucListeCiz(gorevId, k.liste);
            return;
        }
        if (k) sncKapat(gorevId);
        while (GV._sncSira.length >= GV._SNC_EN_FAZLA) sncKapat(GV._sncSira[0]);
        k = GV._snc[gorevId] = { uid: u.uid, liste: null, hata: false, abone: null };
        GV._sncSira.push(gorevId);
        k.abone = GV._sncAbone = D.collection(C_SNC)
            .where('ogretmenUid', '==', u.uid)
            .where('gorevId', '==', gorevId)
            .onSnapshot(function (snap) {
                var liste = [];
                snap.forEach(function (doc) { liste.push(doc.data() || {}); });
                k.liste = liste;
                if (sncGorunur(gorevId)) GV.sonucListeCiz(gorevId, liste);
            }, function (e) {
                k.hata = true;
                if (!sncGorunur(gorevId)) return;
                var el = document.getElementById('gvSonucListe_' + gorevId) || document.getElementById('gvSonucListe');
                if (el) el.innerHTML = '<p style="color:#E74C3C; font-size:.85rem;">Sonuçlar okunamadı: ' + esc(e && (e.code || e.message)) + '</p>';
            });
    };

    /* Hedefe giren ogrenci satirlarini (ad + hesapUid) getirir. */
    function hedefOgrencileri(v) {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        var sonuc = [];
        if (!d || !d.levels[v.lId]) return sonuc;
        var siniflar = d.levels[v.lId].classes || {};
        Object.keys(siniflar).forEach(function (cId) {
            if ((v.hedefTur === 'sinif' || v.hedefTur === 'ogrenci') && cId !== v.cId) return;
            (siniflar[cId].students || []).forEach(function (s) {
                if (v.hedefTur === 'ogrenci' && s.hesapUid !== v.ogrenciUid) return;
                sonuc.push(s);
            });
        });
        return sonuc;
    }

    GV.sonucListeCiz = function (gorevId, liste) {
        var el = document.getElementById('gvSonucListe_' + gorevId) || document.getElementById('gvSonucListe');
        if (!el) return;
        var v = null;
        for (var i = 0; i < GV.gorevlerim.length; i++) if (GV.gorevlerim[i]._id === gorevId) v = GV.gorevlerim[i];
        if (!v) { el.innerHTML = ''; return; }
        var surelimi = (v.tur === 'sure' || GV.oyunTuru(v.oyun) === 'sure');

        var harita = {};
        liste.forEach(function (r) { harita[r.ogrenciUid] = r; });
        var ogrenciler = hedefOgrencileri(v);
        if (v.tur === 'sinav' && window.KidefSinav) { KidefSinav.sonucCiz(el, v, liste, ogrenciler, gorevId); return; }   /* SINAV GÖNDER (14.11.2026) */
        var yapan = 0;

        var satirlar = ogrenciler.map(function (s) {
            var r = s.hesapUid ? harita[s.hesapUid] : null;
            if (r) yapan++;
            var durum = !s.hesapUid
                ? '<span style="color:#A6836E; font-size:.8rem;">hesap bağlı değil</span>'
                : (r ? ((surelimi || r.tur === 'sure')
                    /* SURE TAKIPLI icerik: yuzde yok — kalinan sure + oturum */
                    ? '<span style="font-weight:800; color:#2471A3; display:inline-flex; align-items:center; gap:5px;">' +
                      gIkon('saat') + ' ' + (GV.sureYaz(r.sureSn) || '0 sn') + '</span>' +
                      '<span style="color:#A6836E; font-size:.76rem;"> · ' + (r.deneme || 1) + ' oturum' +
                      ' · son: ' + trTarih(r.bitis) +
                      (r.gec ? ' · <b style="color:#E74C3C;">geç</b>' : '') + '</span>'
                    : (r.zorluk ? zorlukRozet(r.zorluk) + ' ' : '') +
                    '<span style="font-weight:800; color:' + (r.yuzde >= 85 ? '#1E8449' : (r.yuzde >= 50 ? '#B7950B' : '#C0392B')) + ';">%' + (r.yuzde || 0) + '</span>' +
                    '<span style="color:#A6836E; font-size:.76rem;"' +
                    (r.sonDetay ? ' title="' + esc(r.sonDetay) + '"' : '') + '> · ' + (r.deneme || 1) + ' deneme' +
                    (r.sureSn != null ? ' · ' + GV.sureYaz(r.sureSn) : '') +
                    (r.gec ? ' · <b style="color:#E74C3C;">geç</b>' : '') + '</span>')
                    : '<span style="color:#B34700; font-size:.8rem;">' + (surelimi ? 'henüz girmedi' : 'bekleniyor') + '</span>');
            return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px;' +
                'background:#fff; border:1px solid #F3E2D3; border-radius:11px; padding:10px 13px; margin-bottom:8px;">' +
                '<span style="color:#6B4A38; font-size:.9rem;">' + esc(s.name || 'Öğrenci') + '</span>' +
                '<span>' + durum + '</span></div>';
        }).join('');

        var notTus = (v.performans && v.performans.agirlik)
            ? (v.notlandi ? '<p style="margin:10px 0 0; font-size:.8rem; color:#16A085;">✓ Süresi dolduğunda sonuçlar ' +
                'notlara otomatik işlendi. Geç gelen sonuçları eklemek istersen tuşa tekrar basabilirsin.</p>' : '') +
            '<button type="button" onclick="GV.notlaraIsle(\'' + esc(gorevId) + '\')" style="width:100%; margin-top:10px;' +
            'padding:12px; border:none; border-radius:11px; cursor:pointer; font-family:inherit; font-weight:700;' +
            'color:#fff; background:linear-gradient(135deg,#20C997,#16A085);">Sonuçları performans notlarına işle (%' + v.performans.agirlik + ')</button>' +
            '<p id="gvNotIsleNot" style="min-height:16px; margin:8px 0 0; font-size:.82rem; color:#16A085;"></p>'
            : '';

        el.innerHTML =
            '<div style="display:flex; justify-content:space-between; margin:0 0 10px; font-size:.83rem; color:#8B6A57;">' +
            '<span>' + oyunAdi(v.oyun) + (v.sonTarih ? ' · son tarih ' + trTarih(v.sonTarih) : '') + '</span>' +
            '<span><b>' + yapan + '</b> / ' + ogrenciler.length + (surelimi ? ' girdi' : ' tamamladı') + '</span></div>' +
            (satirlar || '<p style="color:#A6836E; font-size:.85rem;">Bu hedefte öğrenci yok.</p>') + notTus;
        /* akordiyon basligindaki kisa ozet: kac ogrenci tamamladi/girdi */
        var oz = document.getElementById('gvOzet_' + gorevId);
        if (oz) oz.innerHTML = yapan + '/' + ogrenciler.length + ' ' + gIkon(surelimi ? 'saat' : 'onay');
        GV._sonSonuclar = liste;
        GV._sonSonuclarId = gorevId;     /* TEK DİNLEYİCİ (27.10.2026): liste hangi görevin */
    };

    /* CEKIRDEK: gorevin sonuclarini, gorevin actigi hw sutununa yazar.
       Donen deger: islenen ogrenci sayisi; sutun yoksa -1. Hem eldeki
       "notlara isle" tusu hem SURESI DOLAN gorevlerin otomatik islenmesi
       bunu kullanir. */
    function notaIsleCekirdek(v, sonuclar) {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!v || !d || !d.levels[v.lId]) return -1;
        var hw = (d.levels[v.lId].config && d.levels[v.lId].config.hw) || [];
        var ci = -1;
        for (var j = 0; j < hw.length; j++) if (hw[j].gorevId === v._id) ci = j;
        if (ci < 0) return -1;

        var harita = {};
        (sonuclar || []).forEach(function (r) { harita[r.ogrenciUid] = r; });

        /* Not, gorev HANGI DONEMDE verildiyse o donemin dizisine yazilir. */
        var dnm = (v.performans && parseInt(v.performans.donem)) || 0;
        var diziAl = function (s) {
            if (typeof window.llDonemNotlari === 'function') return window.llDonemNotlari(s, 'hw', dnm);
            if (!Array.isArray(s.hw)) s.hw = [];
            return s.hw;
        };
        var say = 0;
        Object.keys(d.levels[v.lId].classes || {}).forEach(function (cId) {
            (d.levels[v.lId].classes[cId].students || []).forEach(function (s) {
                if (!s.hesapUid || !harita[s.hesapUid]) return;
                diziAl(s)[ci] = harita[s.hesapUid].yuzde || 0;
                say++;
            });
        });
        if (typeof save === 'function') save();
        try { if (typeof renderGrades === 'function') renderGrades('hw'); } catch (e) { }
        return say;
    }

    /* Sonuclari, gorevin actigi hw sutununa yazar (eldeki tus). */
    GV.notlaraIsle = function (gorevId) {
        var v = null;
        for (var i = 0; i < GV.gorevlerim.length; i++) if (GV.gorevlerim[i]._id === gorevId) v = GV.gorevlerim[i];
        var notEl = document.getElementById('gvNotIsleNot');
        var yaz = function (m, hata) { if (notEl) { notEl.style.color = hata ? '#E74C3C' : '#16A085'; notEl.textContent = m; } };
        if (!v) { yaz('Görev bulunamadı.', true); return; }
        /* TEK DİNLEYİCİ (27.10.2026): birden çok sonuç dinleyicisi açık
           kalabildiği için «en son çizilen liste» değil BU görevin listesi */
        var kSnc = GV._snc && GV._snc[gorevId];
        var sncListe = (kSnc && kSnc.liste) || (GV._sonSonuclarId === gorevId ? GV._sonSonuclar : null);
        if (!sncListe) { yaz('Sonuçlar henüz yüklenmedi; birkaç saniye sonra yeniden dene.', true); return; }
        var say = notaIsleCekirdek(v, sncListe);
        if (say < 0) { yaz('Bu görevin not sütunu bulunamadı (görev performans notu olarak gönderilmemiş olabilir).', true); return; }
        yaz('✓ ' + say + ' öğrencinin notu işlendi.');
        /* Elle islendiyse otomatik tarama ayni gorevi bir daha islemesin. */
        var D = veri();
        if (D) D.collection(C_GRV).doc(v._id).set({ notlandi: true, notlanma: Date.now(), notlanan: say }, { merge: true })
            .catch(function () { });
    };

    /* SURESI DOLAN performans gorevleri: sonuclar OTOMATIK nota islenir.
       Her gorev bir kez islenir (notlandi damgasi); son tarihten sonra
       gelen gec sonuclari ogretmen isterse eldeki tusla tazeler. */
    GV._vadeCalisiyor = false;
    GV.vadesiGelenleriIsle = function (deneme) {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi() || GV._vadeCalisiyor) return;
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) {                   /* seviye verisi gec yuklenebilir */
            if ((deneme || 0) < 5) setTimeout(function () { GV.vadesiGelenleriIsle((deneme || 0) + 1); }, 2500);
            return;
        }
        GV._vadeCalisiyor = true;
        var simdi = Date.now();
        D.collection(C_GRV).where('ogretmenUid', '==', u.uid).get().then(function (snap) {
            var vadesi = [];
            snap.forEach(function (doc) {
                var v = doc.data() || {}; v._id = doc.id;
                if (v.performans && v.performans.agirlik && v.sonTarih && simdi > v.sonTarih && v.tur !== 'sinav'
                    && !v.notlandi && v.aktif !== false) vadesi.push(v);
            });
            var sirayla = Promise.resolve();
            vadesi.forEach(function (v) {
                sirayla = sirayla.then(function () {
                    return D.collection(C_SNC).where('ogretmenUid', '==', u.uid).where('gorevId', '==', v._id).get()
                        .then(function (s2) {
                            var liste = [];
                            s2.forEach(function (doc) { liste.push(doc.data() || {}); });
                            var say = notaIsleCekirdek(v, liste);
                            if (say < 0) return null;   /* sutun yoksa damga vurma */
                            return D.collection(C_GRV).doc(v._id)
                                .set({ notlandi: true, notlanma: simdi, notlanan: say }, { merge: true })
                                .then(function () {
                                    console.log('GV: "' + (v.baslik || v.oyun) + '" süresi dolduğu için ' +
                                        say + ' öğrencinin notu otomatik işlendi.');
                                });
                        })
                        .catch(function (e) { console.warn('GV otomatik notlama:', e && (e.code || e.message)); });
                });
            });
            return sirayla;
        }).catch(function (e) {
            console.warn('GV vade taraması:', e && (e.code || e.message));
        }).then(function () { GV._vadeCalisiyor = false; });
    };

    /* -------------------------------------------------- ILERLEME SEKMESI

       Kaynak: ogrenciIlerleme/{uid_oyun} — gorevkopru.js her oynayista yazar
       (gorevden BAGIMSIZ). Ogretmen burada ogrencilerinin geldigi yeri,
       rekor gecmisini (mini cizgi) ve son 30 gunluk gelisimi gorur.         */

    GV.ilerlemeler = [];
    GV._ilerAbone = null;
    GV._ilerUid = null;      /* TEK DİNLEYİCİ: açık dinleyicinin hesabı */
    GV._ilerHata = false;

    GV.ilerlemeDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        /* TEK DİNLEYİCİ (27.10.2026): Etkinlikler sekmesi / İlerleme penceresi
           her açılışta öğretmenin BÜTÜN ilerleme kayıtlarını baştan okutmasın.
           Aynı öğretmen için dinleyici açık kalır; çağıran (sekmeEtkinlikCiz /
           ilerlemeCiz) eldeki GV.ilerlemeler'den hemen çizer, öğrenci
           oynadıkça açık dinleyici yeni kaydı getirir. */
        if (GV._ilerAbone && GV._ilerUid === u.uid && !GV._ilerHata) return;
        if (GV._ilerAbone) { try { GV._ilerAbone(); } catch (e) { } GV._ilerAbone = null; }
        if (GV._ilerUid !== u.uid) GV.ilerlemeler = [];
        GV._ilerUid = u.uid;
        GV._ilerHata = false;
        GV._ilerAbone = D.collection('ogrenciIlerleme').where('ogretmenUid', '==', u.uid)
            .onSnapshot(function (snap) {
                GV.ilerlemeler = [];
                snap.forEach(function (doc) { GV.ilerlemeler.push(doc.data() || {}); });
                var g = document.getElementById('gvGovde');
                if (g && g.getAttribute('data-sekme') === 'ilerleme') GV.ilerlemeCiz(true);
                if (document.getElementById('gvEtkGovde')) GV.etkinlikCiz();
            }, function (e) { GV._ilerHata = true; console.warn('GV ilerleme dinleyici:', e && (e.code || e.message)); });
    };

    /* Ogrencinin uid'inden listedeki adini bulur (ayna: hesapUid). */
    function uidAdBul(uid) {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return '';
        var ad = '';
        try {
            Object.keys(d.levels).forEach(function (lId) {
                var cl = d.levels[lId].classes || {};
                Object.keys(cl).forEach(function (cId) {
                    (cl[cId].students || []).forEach(function (s) {
                        if (s.hesapUid === uid && !ad) ad = s.name || '';
                    });
                });
            });
        } catch (e) { }
        return ad;
    }

    /* Kucuk pasta (halka) grafigi — kapali ogrenci akordiyonundaki ozet.
       r=15.915 -> cevre ~100 birim: dasharray degeri dogrudan yuzde olur. */
    function pastaHalka(yuzde, renk, etiket) {
        var y = Math.max(0, Math.min(100, Math.round(yuzde || 0)));
        return '<svg width="46" height="46" viewBox="0 0 36 36" style="flex:none;">' +
            '<title>' + (etiket || 'Rekor') + ': %' + y + '</title>' +
            '<circle cx="18" cy="18" r="15.915" fill="none" stroke="#F6E8DC" stroke-width="3.8"/>' +
            (y > 0 ? '<circle cx="18" cy="18" r="15.915" fill="none" stroke="' + renk + '" stroke-width="3.8"' +
                ' stroke-linecap="round" stroke-dasharray="' + y + ' ' + (100 - y) + '" transform="rotate(-90 18 18)"/>' : '') +
            '<text x="18" y="21.7" text-anchor="middle" font-size="9.6" font-weight="800" fill="' + renk + '">%' + y + '</text></svg>';
    }

    /* Mini gelisim cizgisi (rekor noktalari) — satir ici SVG. */
    function minigrafik(gecmis) {
        var g = Array.isArray(gecmis) ? gecmis : [];
        if (g.length < 2) return '<span style="color:#D5BFAE; font-size:.72rem;">— tek nokta —</span>';
        var W = 110, H = 26, P = 2;
        var t0 = g[0].t, t1 = g[g.length - 1].t || (t0 + 1);
        var ts = Math.max(1, t1 - t0);
        var pts = g.map(function (n) {
            var x = P + (W - 2 * P) * ((n.t - t0) / ts);
            var y = H - P - (H - 2 * P) * (Math.max(0, Math.min(100, n.y)) / 100);
            return x.toFixed(1) + ',' + y.toFixed(1);
        }).join(' ');
        return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" ' +
            'style="vertical-align:middle;"><polyline points="' + pts + '" fill="none" ' +
            'stroke="#D84315" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<circle cx="' + pts.split(' ').pop().split(',')[0] + '" cy="' + pts.split(' ').pop().split(',')[1] +
            '" r="2.6" fill="#16A085"/></svg>';
    }

    /* Son 30 gunluk rekor artisi: +X puan. */
    function sonAyFarki(gecmis, rekor) {
        var g = Array.isArray(gecmis) ? gecmis : [];
        if (!g.length) return 0;
        var sinir = Date.now() - 30 * 24 * 60 * 60 * 1000;
        var eskiRekor = null;
        for (var i = 0; i < g.length; i++) if (g[i].t <= sinir) eskiRekor = g[i].y;
        if (eskiRekor == null) eskiRekor = g[0].y;          /* hepsi son 30 gunde: ilk noktadan olcul */
        return Math.max(0, (rekor || 0) - eskiRekor);
    }

    GV.ilerlemeCiz = function (icten) {
        var g = document.getElementById('gvGovde');
        if (!g) return;
        g.setAttribute('data-sekme', 'ilerleme');
        if (!icten) GV.ilerlemeDinle();

        if (!GV.ilerlemeler.length) {
            g.innerHTML = '<div style="text-align:center; padding:34px 12px; color:#8B6A57;">' +
                '<p style="margin:0; font-size:1rem;">Henüz ilerleme kaydı yok.</p>' +
                '<p style="margin:8px 0 0; font-size:.85rem; color:#A6836E;">Hesabı bağlı bir öğrenci ölçülebilir ' +
                'oyunlardan birini oynadığında sonucu kendiliğinden buraya düşer — görev göndermen şart değil.</p></div>';
            return;
        }

        /* ogrenciye gore grupla */
        var grup = {};
        GV.ilerlemeler.forEach(function (r) {
            if (!grup[r.ogrenciUid]) grup[r.ogrenciUid] = { ad: uidAdBul(r.ogrenciUid) || r.ad || r.email || 'Öğrenci', oyunlar: [] };
            grup[r.ogrenciUid].oyunlar.push(r);
        });

        var kartlar = Object.keys(grup).map(function (uid) {
            var o = grup[uid];
            o.oyunlar.sort(function (a, b) { return (b.sonTarih || 0) - (a.sonTarih || 0); });
            var toplamOyun = 0, rekorToplam = 0, ayToplam = 0;
            var enIyiI = 0, enIyiAdI = '';   /* ogrencinin EN YUKSEK rekoru */
            var satirlar = o.oyunlar.map(function (r) {
                toplamOyun += (r.oynama || 0);
                if ((r.tur || 'puan') !== 'sure') {
                    rekorToplam += (r.rekor || 0);
                    if ((r.rekor || 0) > enIyiI) { enIyiI = r.rekor || 0; enIyiAdI = oyunAdi(r.oyun); }
                }
                var fark = sonAyFarki(r.gecmis, r.rekor);
                ayToplam += fark;
                var renk = r.rekor >= 85 ? '#1E8449' : (r.rekor >= 50 ? '#B7950B' : '#C0392B');
                return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-top:1px dashed #F3E2D3;">' +
                    '<span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                    'font-size:.85rem; color:#6B4A38;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                    minigrafik(r.gecmis) +
                    '<span style="width:52px; text-align:right; font-weight:800; color:' + renk + ';">%' + (r.rekor || 0) + '</span>' +
                    '<span style="width:88px; text-align:right; font-size:.74rem; color:#A6836E;">' +
                    (r.oynama || 0) + ' oyun' + (fark > 0 ? ' · <b style="color:#16A085;">+' + fark + '</b>' : '') + '</span></div>';
            }).join('');
            /* ORTALAMA DEGIL EN YUKSEK REKOR — Etkinlikler sekmesiyle ayni
               kural. Eskiden rekorToplam/puanliTumI yaziliyordu; acilmamis
               dosyalar 0 sayildigi icin rakam gercegi yansitmiyordu. */
            var puanliTumI = GV.puanliSayisi();
            var eiRenk = enIyiI >= 85 ? '#1E8449' : (enIyiI >= 50 ? '#B7950B' : '#C0392B');
            return '<div style="background:#fff; border:1px solid #F3E2D3; border-radius:13px; padding:13px 15px;' +
                'margin-bottom:12px; box-shadow:0 2px 7px rgba(216,67,21,.06);">' +
                '<div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:6px;">' +
                '<span style="font-size:1rem; font-weight:700; color:#9C3B0C;">' + esc(o.ad) + '</span>' +
                '<span style="font-size:.76rem; color:#A6836E;" title="Öğrencinin bütün ' +
                'oyunlardaki EN YÜKSEK rekoru (ortalama değil). Sistemde ' + puanliTumI +
                ' puanlı dosya var.">en iyi rekor ' +
                '<b style="color:' + eiRenk + ';">%' + enIyiI + '</b>' +
                (enIyiAdI ? ' <span style="color:#B9987F;">(' + esc(enIyiAdI) + ')</span>' : '') +
                ' · ' + toplamOyun + ' oynama' +
                (ayToplam > 0 ? ' · 30 günde <b style="color:#16A085;">+' + ayToplam + '</b> puan' : '') + '</span></div>' +
                satirlar + '</div>';
        }).join('');

        g.innerHTML =
            '<p style="margin:0 0 12px; font-size:.8rem; color:#A6836E;">Bu tablo görevden bağımsızdır: bağlı öğrencilerin ' +
            'ölçülebilir oyunlardaki <b>rekorları</b> ve gelişim çizgileri her oynayışta kendiliğinden güncellenir. ' +
            'Başlıktaki yüzde öğrencinin <b>en yüksek rekorudur</b>, ortalama değildir. ' +
            'Yeşil nokta son rekoru, <b style="color:#16A085;">+X</b> son 30 günlük ilerlemeyi gösterir.</p>' + kartlar;
    };

    /* ================================================================ OGRENCI */

    GV.ogrGorevler = [];
    GV.ogrSonuclar = {};

    /* ---- Profil sayfasindaki ogrenci kategorileri (akordiyon) ----
       Kisisel Bilgilerim'deki desenin aynisi: <details class="profile-accordion">.
       Uc kategori: Görevlerim / Genel Sonuçlarım / Öğrenci Kodum.
       (Eski yuzen alt tus kaldirildi; gorevler artik profilde yasar.)      */

    function akordiyon(id, renk, baslikHtml, icerik, acik) {
        return '<details id="' + id + '" class="glass-card profile-accordion"' + (acik ? ' open' : '') +
            ' style="margin-bottom:25px; border-bottom:4px solid ' + renk + ';">' +
            '<summary style="cursor:pointer; display:flex; align-items:center; gap:8px; color:#16A085;' +
            'font-weight:700; font-size:1.15rem; list-style:none;">' + baslikHtml +
            '<span class="acc-chevron" style="margin-left:auto; color:#16A085; transition:transform 0.2s;">▸</span></summary>' +
            '<div style="margin-top:16px; text-align:left;">' + icerik + '</div></details>';
    }

    /* ---- AVATAR YESIL NOKTA: sag ustteki profil resminde yanan bildirim
       isigi. Ogrencide: bekleyen gorev varsa. Ogretmende: yeni tamamlanan
       gorev / etkinlik varsa. "Gordum" ya da is kalmayinca soner. ---- */
    GV.noktaGuncelle = function (goster) {
        var ui = document.getElementById('user-info');
        if (!ui) return;
        var n = document.getElementById('llAvatarNokta');
        if (!goster) { if (n) n.remove(); return; }
        if (!document.getElementById('gvNoktaStil')) {
            var st = document.createElement('style');
            st.id = 'gvNoktaStil';
            st.textContent = '@keyframes llNoktaNabiz{0%{box-shadow:0 0 0 0 rgba(46,204,113,.65)}' +
                '70%{box-shadow:0 0 0 9px rgba(46,204,113,0)}100%{box-shadow:0 0 0 0 rgba(46,204,113,0)}}';
            document.head.appendChild(st);
        }
        if (!n || !ui.contains(n)) {          /* giris cizimi innerHTML'i tazeleyebilir */
            if (n) n.remove();
            n = document.createElement('span');
            n.id = 'llAvatarNokta';
            n.setAttribute('style', 'position:absolute; top:-3px; right:-3px; width:14px; height:14px;' +
                ' border-radius:50%; background:#2ECC71; border:2.5px solid #fff; z-index:6; pointer-events:none;' +
                ' animation:llNoktaNabiz 1.7s infinite;');
            ui.appendChild(n);
        }
    };

    /* ---- NOT OZETI: sinav + performans notlari ve ANLIK genel ortalama.
       Veri, ogretmenin yazdigi ayna kayittan (ogrenciOzet: odev/sinav +
       konfig + behLog) gelir; hesap ogretmen tarafindaki agirlikli
       ortalamanin birebir aynisidir (davranis etkisi dahil, 0-100 kisit). */
    function notOzetiHTML() {
        var oz = (window.OH && OH.sonOzet) || null;
        if (!oz) return '';
        var k = oz.konfig;
        if (!k || (!(k.hw || []).length && !(k.ex || []).length))
            return '<p style="margin:0 0 16px; font-size:.8rem; color:#A6836E; background:#FFF6EC;' +
                ' border:1px dashed #F0C9A6; border-radius:10px; padding:10px 14px;">📊 Sınav ve performans notların, ' +
                'öğretmenin bir sonraki kaydından sonra burada görünmeye başlayacak.</p>';
        var di = parseInt(k.aktifDonem) || 0;
        var dAd = (k.donemler && k.donemler[di]) || '1. Dönem';
        var hwN = di ? ((oz.odevD || {})[di] || []) : (oz.odev || []);
        var exN = di ? ((oz.sinavD || {})[di] || []) : (oz.sinav || []);
        var hw = 0, ex = 0;
        (k.hw || []).forEach(function (c, i) { hw += (parseFloat(hwN[i]) || 0) * ((parseFloat(c.w) || 0) / 100); });
        (k.ex || []).forEach(function (c, i) { ex += (parseFloat(exN[i]) || 0) * ((parseFloat(c.w) || 0) / 100); });
        var etki = 0;
        if (k.beh && k.beh.aktif && k.beh.ortEtki) {
            var net = 0;
            (oz.behLog || []).forEach(function (l) { net += parseInt(l && l.d) || 0; });
            var e2 = net * (parseFloat(k.beh.ortKat) || 0);
            if (e2) { var sonr = Math.max(0, Math.min(100, hw + e2)); etki = sonr - hw; hw = sonr; }
        }
        var genel = (hw + ex) / 2;
        var gRenk = genel >= 85 ? '#1E8449' : (genel >= 50 ? '#B7950B' : '#C0392B');
        var kolon = function (cfg, notlar, bosMetin) {
            if (!(cfg || []).length) return '<p style="margin:0; font-size:.78rem; color:#A6836E;">' + bosMetin + '</p>';
            return (cfg || []).map(function (c, i) {
                var v = parseFloat(notlar[i]);
                return '<div style="display:flex; justify-content:space-between; gap:10px; padding:4px 0;' +
                    ' border-bottom:1px dashed #F0E4D8; font-size:.84rem;">' +
                    '<span style="color:#6B4A38; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
                    esc(c.n || ('#' + (i + 1))) + ' <small style="color:#B9987F;">%' + (parseFloat(c.w) || 0) + '</small></span>' +
                    '<b style="color:#9C3B0C;">' + (isFinite(v) ? v : '—') + '</b></div>';
            }).join('');
        };
        var kutu = function (icerik) {
            return '<div style="flex:1; min-width:150px; background:#fff; border:1px solid #EFE3F5;' +
                ' border-radius:13px; padding:12px; text-align:center;">' + icerik + '</div>';
        };
        return '<div style="margin-bottom:20px;">' +
            '<div style="font-weight:800; color:#7B1FA2; margin:0 0 10px; font-size:.95rem;">📊 Notlarım ' +
            '<small style="color:#A6836E; font-weight:600;">(' + esc(dAd) + ')</small></div>' +
            '<div style="display:flex; gap:12px; flex-wrap:wrap; align-items:stretch; margin-bottom:12px;">' +
            kutu('<div style="font-size:1.55rem; font-weight:800; color:#8E44AD;">' + ex.toFixed(2) + '</div>' +
                '<div style="font-size:.75rem; color:#8B6A57; margin-top:3px;">📝 Sınav Ortalaması</div>') +
            kutu('<div style="font-size:1.55rem; font-weight:800; color:#2471A3;">' + hw.toFixed(2) +
                (etki ? ' <small style="font-size:.68rem; color:' + (etki > 0 ? '#16A085' : '#C0392B') + ';">' +
                    (etki > 0 ? '+' : '') + etki.toFixed(2) + ' davranış</small>' : '') + '</div>' +
                '<div style="font-size:.75rem; color:#8B6A57; margin-top:3px;">🎯 Performans Ortalaması</div>') +
            '<div title="Genel ortalama = (Performans + Sınav) / 2 · Şu an: ' + genel.toFixed(2) + '"' +
            ' style="flex:1; min-width:150px; background:#fff; border:2px solid ' + gRenk + '55; border-radius:13px;' +
            ' padding:8px 12px; text-align:center; display:flex; flex-direction:column; align-items:center;' +
            ' justify-content:center; gap:2px;">' +
            pastaHalka(genel, gRenk, 'Genel ortalama') +
            '<div style="font-size:.75rem; color:#8B6A57;">⭐ Genel Ortalama</div></div></div>' +
            '<div style="display:flex; gap:14px; flex-wrap:wrap;">' +
            '<div style="flex:1; min-width:210px;">' +
            '<div style="font-size:.8rem; font-weight:800; color:#8E44AD; margin-bottom:4px;">📝 Sınav Notları</div>' +
            kolon(k.ex, exN, 'Tanımlı sınav yok.') + '</div>' +
            '<div style="flex:1; min-width:210px;">' +
            '<div style="font-size:.8rem; font-weight:800; color:#2471A3; margin-bottom:4px;">🎯 Performans Notları</div>' +
            kolon(k.hw, hwN, 'Tanımlı performans görevi yok.') + '</div></div></div>';
    }

    GV.profilKartiGuncelle = function () {
        var eskiTus = document.getElementById('gvOgrTus');   /* eski surumden kalma yuzen tus */
        if (eskiTus) eskiTus.remove();
        var sec = document.getElementById('student-profile-section');
        if (!sec) return;
        var kart = document.getElementById('gvProfilKart');
        var bagli = window.OH && OH.bagliMi && OH.bagliMi();
        if (ogretmenMi()) { if (kart) kart.remove(); return; }

        /* BAGLI DEGILSE: profilde "Ogretmene Baglan / istek durumu" kategorisi
           gorunur — kod girme penceresine buradan ulasilir. */
        if (!bagli) {
            if (!kart || !sec.contains(kart)) {
                if (kart) kart.remove();
                kart = document.createElement('div');
                kart.id = 'gvProfilKart';
                var hedefB = document.getElementById('prfSatinAlma');
                if (hedefB && hedefB.parentElement === sec) sec.insertBefore(kart, hedefB);
                else sec.appendChild(kart);
            }
            var bg = (window.OH && OH.bag) || null;
            var durum = bg && bg.durum;
            var metin, tus;
            if (durum === 'bekliyor') {
                metin = 'Katılım isteğin <b>' + esc((bg && bg.ogretmenAd) || 'öğretmenine') +
                    '</b> iletildi — onay bekleniyor. Onaylanınca sınıfın burada açılır.';
                tus = 'Durumu Gör';
            } else if (durum === 'arsiv') {
                metin = 'Sınıfın öğretmenin tarafından <b>arşive kaldırıldı</b>. Sınıf geri yüklendiğinde ' +
                    'hesabın kendiliğinden yeniden bağlanır; bir şey yapman gerekmez.';
                tus = 'Durumu Gör';
            } else if (durum === 'kopuk') {
                metin = 'Önceki sınıfın öğretmenin tarafından kaldırıldı. Öğrenciliğin ve geçmiş sonuçların ' +
                    'duruyor — öğretmeninin vereceği kodla (ya da aynı kodla) <b>yeniden bağlanabilirsin</b>.';
                tus = '🎫 Kod Gir';
            } else {
                metin = 'Henüz bir öğretmene bağlı değilsin. Öğretmeninin sana verdiği kodu girerek ' +
                    'sınıfına katıl; görevler, sonuçlar ve mesajlaşma bağlandıktan sonra açılır.';
                tus = '🎫 Kod Gir';
            }
            kart.innerHTML = akordiyon('prfBaglan', '#D84315', '<span>🎓 Öğretmene Bağlan</span>' +
                (durum === 'bekliyor' ? '<span style="font-size:.72rem; font-weight:700; padding:2px 9px; border-radius:999px; background:#FEF5E7; color:#B9770E;">onay bekleniyor</span>' : ''),
                '<p style="margin:0 0 14px; font-size:.9rem; color:#6B4A38; line-height:1.6;">' + metin + '</p>' +
                '<button type="button" onclick="if(window.OH&&OH.kodModalAc)OH.kodModalAc()" style="width:100%; padding:13px;' +
                'border:none; border-radius:12px; cursor:pointer; font-family:inherit; font-weight:700; font-size:1rem;' +
                'color:#fff; background:linear-gradient(135deg,#F39C12,#D84315);">' + tus + '</button>', true) +
                /* 29.09.2026 (öğretmen isteği): ÖĞRETMENE BAĞLI OLMAYAN öğrenci
                   de kendi karnesini görsün. Kayıtlar zaten öğrencinin kendi
                   uid'siyle tutuluyor (ogrenciIlerleme) ve Firestore kuralı
                   öğrencinin kendi kaydını okumasına izin veriyor; eksik olan
                   yalnız bu ekrandı. Not özeti (sınav/performans) BURADA YOK:
                   o notları öğretmen giriyor, bağsız öğrencide karşılığı yok. */
                akordiyon('prfSonuclar', '#7B1FA2', '<span>🏆 Genel Sonuçlarım</span>',
                    '<p style="margin:0 0 12px; font-size:.84rem; color:#8B6A57; line-height:1.6;">' +
                    'Bu tablo öğretmenden bağımsızdır: ölçülebilir oyunlarda aldığın <b>rekorlar</b> ve ' +
                    'süre takipli sayfalarda geçirdiğin <b>zaman</b>, bir öğretmene bağlı olmasan da ' +
                    'burada birikir. Bir öğretmene bağlandığında aynı kayıtlar ona da görünür.</p>' +
                    '<div id="gvPrfProfilSonuc"><p style="margin:0; font-size:.85rem; color:#A6836E;">Yükleniyor…</p></div>',
                    false);
            GV.sonuclariDoldur('gvPrfProfilSonuc');
            GV.noktaGuncelle(false);
            return;
        }
        if (!kart || !sec.contains(kart)) {
            if (kart) kart.remove();
            kart = document.createElement('div');
            kart.id = 'gvProfilKart';
            /* Satin alma akordiyonundan hemen ONCE yerlestir */
            var hedef = document.getElementById('prfSatinAlma');
            if (hedef && hedef.parentElement === sec) sec.insertBefore(kart, hedef);
            else sec.appendChild(kart);
        }
        var bag = (window.OH && OH.bag) || {};
        var bekleyen = GV.ogrGorevler.filter(function (v) { return !GV.ogrSonuclar[v._id]; }).length;

        var gorevBaslik = '<span>📋 Görevlerim</span>' +
            (bekleyen ? '<span style="display:inline-flex; align-items:center; justify-content:center; min-width:22px;' +
                'height:22px; padding:0 7px; border-radius:11px; background:#27AE60; color:#fff; font-size:.76rem;">' +
                bekleyen + '</span>' : '');

        var kodIcerik =
            '<div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">' +
            '<span style="font-size:1.25rem; font-weight:800; letter-spacing:2px; color:#D84315;' +
            'background:#FFF6EC; border:1px dashed #F0C9A6; border-radius:10px; padding:10px 18px;">' +
            esc(bag.kod || '—') + '</span>' +
            '<button type="button" onclick="GV.koduKopyala(this)" style="padding:9px 16px; border:1px solid #F0DACA;' +
            'border-radius:9px; background:#fff; color:#B34700; cursor:pointer; font-family:inherit; font-size:.82rem;' +
            'font-weight:700;">Kopyala</button></div>' +
            '<p style="margin:10px 0 0; font-size:.8rem; color:#A6836E;">Bu kod hesabını öğretmenine bağlayan koddur; ' +
            'bir daha girmen gerekmez. Öğretmenin: <b style="color:#9C3B0C;">' + esc(bag.ogretmenAd || '—') + '</b>' +
            (bag.seviyeAd ? ' · ' + esc(bag.seviyeAd) + (bag.sinifAd ? ' / ' + esc(bag.sinifAd) : '') : '') + '</p>';

        /* YESIL BILDIRIM SERIDI: ogretmen gorev paylastiginda profilde yanar */
        var bildirimSeridi = bekleyen
            ? '<div class="glass-card" style="margin-bottom:25px; border-left:5px solid #27AE60; display:flex;' +
              ' align-items:center; gap:14px; flex-wrap:wrap; cursor:pointer;"' +
              ' onclick="var d=document.getElementById(\'prfGorevler\'); if(d){ d.setAttribute(\'open\',\'\');' +
              ' d.scrollIntoView({behavior:\'smooth\', block:\'start\'}); }">' +
              '<span style="display:inline-flex; width:40px; height:40px; border-radius:50%; background:#E8F8F0;' +
              ' align-items:center; justify-content:center; font-size:1.35rem; flex:none;">🔔</span>' +
              '<span style="flex:1; min-width:180px; color:#5A4034;"><b style="color:#1E8449;">Öğretmenin görev paylaştı</b>' +
              ' — <b>' + bekleyen + ' bekleyen görevin var!</b> ' +
              '<small style="color:#8B6A57;">Görmek için tıkla.</small></span>' +
              '<span style="width:11px; height:11px; border-radius:50%; background:#2ECC71; flex:none;' +
              ' animation:llNoktaNabiz 1.7s infinite;"></span></div>'
            : '';
        /* MESAJ BILDIRIMI: ogretmenden okunmamis mesaj varsa turuncu serit —
           tiklaninca dogrudan MESAJ KUTUSU acilir (bildirim ilgili yere goturur). */
        var yeniMesaj = 0;
        try { if (typeof ogrMesajOkunmamis === 'function') yeniMesaj = parseInt(ogrMesajOkunmamis()) || 0; } catch (e) { }
        var mesajSeridi = yeniMesaj
            ? '<div class="glass-card" style="margin-bottom:25px; border-left:5px solid #E67E22; display:flex;' +
              ' align-items:center; gap:14px; flex-wrap:wrap; cursor:pointer;" title="Mesaj kutusunu aç"' +
              ' onclick="try{ if (typeof ogrMesajAc === \'function\') ogrMesajAc(); }catch(e){}">' +
              '<span style="display:inline-flex; width:40px; height:40px; border-radius:50%; background:#FFF3E0;' +
              ' align-items:center; justify-content:center; font-size:1.35rem; flex:none;">💬</span>' +
              '<span style="flex:1; min-width:180px; color:#5A4034;"><b style="color:#B34700;">Öğretmeninden ' +
              yeniMesaj + ' yeni mesaj var!</b> <small style="color:#8B6A57;">Mesaj kutusunu açmak için tıkla.</small></span>' +
              '<span style="width:11px; height:11px; border-radius:50%; background:#E67E22; flex:none;' +
              ' animation:llNoktaNabiz 1.7s infinite;"></span></div>'
            : '';
        /* ÖĞRETMENLERİM: bir ogrenci birden cok ogretmenin ogrencisi
           olabilir. Zaten bagli olan ogrenci ikinci bir ogretmene
           BURADAN katilir; listenin kendisi OH.ogretmenlerHtml() ile
           tek yerden gelir (ogrenci panelindeki kartla ayni cizim). */
        var ogtIc = (window.OH && OH.ogretmenlerHtml) ? OH.ogretmenlerHtml() : '';
        var ogtBek = 0;
        try { ogtBek = (window.OH && OH.bekleyenBaglar) ? OH.bekleyenBaglar().length : 0; } catch (e) { }
        var ogtAkordiyon = ogtIc
            ? akordiyon('prfOgretmenler', '#16A085', '<span>🎓 Öğretmenlerim</span>' +
                (ogtBek ? '<span style="font-size:.72rem; font-weight:700; padding:2px 9px; border-radius:999px;' +
                    'background:#FEF5E7; color:#B9770E;">onay bekleniyor</span>' : ''),
                ogtIc, ogtBek > 0)
            : '';

        kart.innerHTML = bildirimSeridi + mesajSeridi +
            akordiyon('prfGorevler', '#D84315', gorevBaslik, ogrListeHTML(6), bekleyen > 0) +
            (window.KidefBaskan ? KidefBaskan.ogrHtml(akordiyon) : '') +      /* SINIF BAŞKANI (14.11.2026): Sınıfım */
            (window.KidefMeydan ? KidefMeydan.ogrHtml(akordiyon) : '') +      /* MEYDAN OKUMA (15.11.2026) */
            akordiyon('prfSonuclar', '#7B1FA2', '<span>🏆 Genel Sonuçlarım</span>',
                notOzetiHTML() +
                '<div style="font-weight:800; color:#7B1FA2; margin:0 0 8px; font-size:.95rem;">🎮 Etkinlik Sonuçlarım</div>' +
                '<div id="gvPrfProfilSonuc"><p style="margin:0; font-size:.85rem; color:#A6836E;">Yükleniyor…</p></div>', false) +
            ogtAkordiyon +
            akordiyon('prfKodum', '#F39C12', '<span>🎫 Öğrenci Kodum</span>', kodIcerik, false);

        GV.sonuclariDoldur('gvPrfProfilSonuc');
        GV.noktaGuncelle(bekleyen > 0 || yeniMesaj > 0);   /* avatarda yesil isik */
    };

    /* ---------------- OGRETMEN BILDIRIMI: yeni tamamlanan gorevler ----------------
       Ogrenci bir gorevi bitirince (gorevSonuc kaydi), ogretmen profilinde
       "N gorev tamamlandi" seridi cikar. "Gordum" son gorulme zamanini
       kaydeder; ondan yeni kayitlar tekrar sayilir. */
    /* GÖRDÜM HESAPTA (11.12.2026) — öğretmen: «yeni bi tarayıcıdan girdiğimde, eskiden defalarca gördüm'e tıklasam da
       hâlâ eski bir öğrencinin yaptığı etkinlikler bildirim olarak geliyor». «Gördüm» zamanı yalnız bu tarayıcıda
       (localStorage) tutuluyordu; artık hesapta da (kullanicilar/{uid}.bildirimGoruldu.gvSonuc) — hangi tarayıcıdan
       girilirse girilsin en yenisi geçerli. Hiç «Gördüm» kaydı yoksa son 7 günden eskisi bildirim sayılmaz. */
    GV.sonucGoruldu = function () {
        var u = oturum(); if (!u) return;
        var t = Date.now();
        try { localStorage.setItem('gvSonucGoruldu_' + u.uid, String(t)); } catch (e) { }
        try {
            var D = veri();
            if (D) D.collection('kullanicilar').doc(u.uid).set({ bildirimGoruldu: { gvSonuc: t } }, { merge: true })
                .catch(function (e) { console.warn('GV gördüm (bulut):', e && (e.code || e.message)); });
        } catch (e) { }
        window._gvYeniSonuc = { n: 0, son: null, etk: 0 };
        GV.noktaGuncelle(false);
    };
    GV.yeniSonucSay = function (sonuclar, sonGorulme) {   /* saf islev: test edilebilir */
        var n = 0, son = null;
        (sonuclar || []).forEach(function (r) {
            var t = parseInt(r && r.bitis) || 0;
            if (t > sonGorulme) {
                n++;
                if (!son || t > (parseInt(son.bitis) || 0)) son = r;
            }
        });
        return { n: n, son: son };
    };
    GV.ogretmenBildirimYukle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        var yerelGorulme = 0, sonGorulme = 0, bulutGorulme = null;
        try { yerelGorulme = parseInt(localStorage.getItem('gvSonucGoruldu_' + u.uid)) || 0; } catch (e) { }
        /* GÖRDÜM HESAPTA: hesaptaki «Gördüm» zamanı da okunur, en yenisi geçerli */
        D.collection('kullanicilar').doc(u.uid).get().then(function (d) {
            var v = d && d.exists ? (d.data() || {}) : {};
            bulutGorulme = parseInt(v.bildirimGoruldu && v.bildirimGoruldu.gvSonuc) || 0;
            bitir();
        }).catch(function () { bulutGorulme = 0; bitir(); });
        /* Iki kaynak birden sayilir: gorev sonuclari (gorevSonuc) VE gorevden
           bagimsiz etkinlik oynanislari (ogrenciIlerleme.sonTarih). Ikisi de
           gelince serit + avatar yesil nokta guncellenir. */
        var sonuclar = null, etkinlik = null;
        var bitir = function () {
            if (sonuclar === null || etkinlik === null || bulutGorulme === null) return;
            sonGorulme = Math.max(yerelGorulme, bulutGorulme);
            if (bulutGorulme > yerelGorulme) { try { localStorage.setItem('gvSonucGoruldu_' + u.uid, String(bulutGorulme)); } catch (e) { } }
            if (!sonGorulme) sonGorulme = Date.now() - 7 * 864e5;      /* hiç «Gördüm» yok: son 7 gün */
            var yb = GV.yeniSonucSay(sonuclar, sonGorulme);
            var etkSay = GV.yeniSonucSay(etkinlik.map(function (r) {
                return { bitis: r.sonTarih, baslik: oyunAdi(r.oyun), email: r.email,
                         ad: r.ad, ogrenciUid: r.ogrenciUid,
                         yuzde: r.sonYuzde != null ? r.sonYuzde : r.rekor };
            }), sonGorulme);
            yb.etk = etkSay.n;
            /* "Son" kaydi iki kaynagin EN YENISI olsun (tiklaninca dogru
               ogrencinin sinifina gidilebilsin) */
            if (etkSay.son && (!yb.son || (parseInt(etkSay.son.bitis) || 0) > (parseInt(yb.son.bitis) || 0)))
                yb.son = etkSay.son;
            window._gvYeniSonuc = yb;
            GV.noktaGuncelle((yb.n + yb.etk) > 0);
            try {
                if (window.appState && appState.currentView === 'student-profile-section' &&
                    appState.userRole === 'teacher' && typeof window.renderTeacherProfile === 'function') {
                    window.renderTeacherProfile();
                }
            } catch (e) { }
        };
        D.collection(C_SNC).where('ogretmenUid', '==', u.uid).get().then(function (snap) {
            sonuclar = [];
            snap.forEach(function (doc) { sonuclar.push(doc.data() || {}); });
            bitir();
        }).catch(function (e) { sonuclar = []; bitir(); console.warn('GV bildirim:', e && (e.code || e.message)); });
        D.collection('ogrenciIlerleme').where('ogretmenUid', '==', u.uid).get().then(function (snap) {
            etkinlik = [];
            snap.forEach(function (doc) { etkinlik.push(doc.data() || {}); });
            bitir();
        }).catch(function () { etkinlik = []; bitir(); });
    };

    /* Gorev ogrenciyle eslesiyor mu? (saf islev: test edilebilir)
       1) UID listesinde varsa KESIN gorunur — bag'daki sinif koordinati
          eskimis olsa bile ("ogrenci gorevi goremiyor" cozumu).
       2) Yoksa eski yontem: koordinat/uid eslesmesi. */
    GV.gorevEslesir = function (v, uid, bag) {
        if (!v || v.aktif === false) return false;
        if (Array.isArray(v.uids) && v.uids.indexOf(uid) >= 0) return true;
        if (v.hedefTur === 'ogrenci') return v.ogrenciUid === uid;
        if (v.hedefTur === 'sinif') return v.lId === (bag && bag.lId) && v.cId === (bag && bag.cId);
        return v.lId === (bag && bag.lId);      /* seviye */
    };

    GV.ogrYukle = function (zorla) {
        var u = oturum(), D = veri();
        var bag = (window.OH && OH.bag) || null;
        if (!u || !D || !bag || bag.durum !== 'onayli' || !bag.ogretmenUid) return;
        /* AÇILIŞTA TEK OKUMA (27.10.2026): baslat sayfa açılışında iki kez
           gelir; öğretmenin BÜTÜN görevleri her öğrencide iki kez okunuyordu.
           Aynı hesap + aynı öğretmen/sınıf bağı için 60 sn içinde bir kez.
           «Görevlerim» penceresi açılınca (zorla) her zaman tazelenir. */
        var anahtar = [u.uid, bag.ogretmenUid, bag.lId || '', bag.cId || ''].join('|');
        if (!zorla && GV._ogrOkuma && GV._ogrOkuma.a === anahtar && Date.now() - GV._ogrOkuma.t < 60000) return;
        var buOkuma = GV._ogrOkuma = { a: anahtar, t: Date.now() };

        D.collection(C_GRV).where('ogretmenUid', '==', bag.ogretmenUid).get().then(function (snap) {
            var hepsi = [];
            snap.forEach(function (doc) { var v = doc.data() || {}; v._id = doc.id; hepsi.push(v); });
            GV.ogrGorevler = hepsi.filter(function (v) { return GV.gorevEslesir(v, u.uid, bag); });
            GV.ogrGorevler.sort(function (a, b) { return (b.olusturma || 0) - (a.olusturma || 0); });
            return D.collection(C_SNC).where('ogrenciUid', '==', u.uid).get();
        }).then(function (snap) {
            if (!snap) return;
            GV.ogrSonuclar = {};
            snap.forEach(function (doc) { var r = doc.data() || {}; GV.ogrSonuclar[r.gorevId] = r; });
            GV.profilKartiGuncelle();
            try { if (window.KidefSinav) KidefSinav.ogrNotYukle(); if (window.KidefBaskan) KidefBaskan.ogrYukle(); } catch (e) { }   /* SINAV GÖNDER + SINIF BAŞKANI (14.11.2026) */
            try { if (window.KidefMeydan) KidefMeydan.yukle(); } catch (e) { }   /* MEYDAN OKUMA (15.11.2026) */
            var p = document.getElementById('gvOgrGovde');
            if (p && document.getElementById('gvOgrModal') &&
                document.getElementById('gvOgrModal').style.display !== 'none') GV.ogrListeCiz();
        }).catch(function (e) { if (GV._ogrOkuma === buOkuma) GV._ogrOkuma = null; console.warn('GV ogrenci gorevleri:', e && (e.code || e.message)); });
    };

    function ogrKatman() {
        var k = document.getElementById('gvOgrModal');
        if (k) return k;
        k = document.createElement('div');
        k.id = 'gvOgrModal';
        k.setAttribute('style',
            'display:none; position:fixed; inset:0; z-index:10060; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML =
            '<div style="background:#fff; width:100%; max-width:560px; max-height:86vh; border-radius:18px;' +
            'overflow:hidden; display:flex; flex-direction:column; box-shadow:0 18px 46px rgba(0,0,0,.35);">' +
            '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff;' +
            'padding:14px 18px; display:flex; align-items:center; justify-content:space-between;">' +
            '<strong style="font-size:1.02rem;">📋 Görevlerim</strong>' +
            '<span id="gvOgrKapat" style="cursor:pointer; font-size:26px; line-height:1;">&times;</span></div>' +
            '<div id="gvOgrGovde" style="flex:1; overflow-y:auto; padding:16px; background:#FFF8F2;"></div></div>';
        document.body.appendChild(k);
        k.querySelector('#gvOgrKapat').onclick = function () { k.style.display = 'none'; };
        return k;
    }

    GV.ogrPanelAc = function () {
        var k = ogrKatman();
        GV.ogrListeCiz();
        k.style.display = 'flex';
        GV.ogrYukle(true);          /* pencere açılınca her zaman taze */
    };

    /* Gorev listesi HTML'i — hem pencerede hem profil kartinda kullanilir.
       limit verilirse o kadari gosterilir, kalani "Tümünü gör" tusuna kalir. */
    function ogrListeHTML(limit) {
        if (!GV.ogrGorevler.length) {
            return '<div style="text-align:center; padding:20px 12px; color:#8B6A57;">' +
                '<p style="margin:0; font-size:.95rem;">Şimdilik görev yok.</p>' +
                '<p style="margin:8px 0 0; font-size:.83rem; color:#A6836E;">Öğretmenin görev gönderince burada görünür.</p></div>';
        }
        var simdi = Date.now();
        var liste = limit ? GV.ogrGorevler.slice(0, limit) : GV.ogrGorevler;
        var kuyruk = (limit && GV.ogrGorevler.length > limit)
            ? '<button type="button" onclick="GV.ogrPanelAc()" style="margin-top:10px; width:100%; padding:10px;' +
            'border:1px solid #F0DACA; border-radius:10px; background:#FFF6EC; color:#B34700; cursor:pointer;' +
            'font-family:inherit; font-weight:700; font-size:.82rem;">Tümünü gör (' + GV.ogrGorevler.length + ')</button>'
            : '';
        return liste.map(function (v) {
            var r = GV.ogrSonuclar[v._id];
            if (v.tur === 'sinav' && window.KidefSinav) return KidefSinav.ogrKart(v, r);   /* SINAV GÖNDER (14.11.2026) */
            var doldu = !!(v.sonTarih && simdi > v.sonTarih);
            var durum = r
                ? '<span style="font-weight:800; color:#1E8449;">✓ %' + (r.yuzde || 0) + '</span>'
                : (doldu ? '<span style="color:#E74C3C; font-weight:700;">süresi doldu</span>'
                    : '<span style="color:#B34700; font-weight:700;">seni bekliyor</span>');
            var tus = '<a href="' + esc(v.oyun) + '?gorev=' + esc(v._id) + '" target="_blank" rel="opener" ' +
                'style="display:inline-block; padding:9px 16px; border-radius:9px; text-decoration:none;' +
                'font-weight:700; font-size:.85rem; color:#fff; background:linear-gradient(135deg,' +
                (r ? '#20C997,#16A085' : '#F39C12,#D84315') + ');">' + (r ? 'Tekrar oyna' : 'Göreve başla') + '</a>';
            return '<div data-gorev="' + esc(v._id) + '" style="background:#fff; border:1px solid #F3E2D3; border-radius:13px; padding:13px 15px;' +
                'margin-bottom:11px; box-shadow:0 2px 7px rgba(216,67,21,.06);">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">' +
                '<span style="font-size:.98rem; color:#9C3B0C; font-weight:700;">' + esc(v.baslik || oyunAdi(v.oyun)) + '</span>' + durum + '</div>' +
                '<div style="font-size:.8rem; color:#A6836E; margin-bottom:10px;">' + esc(oyunAdi(v.oyun)) +
                (v.sonTarih ? ' · son tarih: ' + trTarih(v.sonTarih) : '') +
                (r && r.deneme > 1 ? ' · ' + r.deneme + ' deneme' : '') + '</div>' + tus + '</div>';
        }).join('') + kuyruk;
    }

    GV.ogrListeCiz = function () {
        var g = document.getElementById('gvOgrGovde');
        if (g) g.innerHTML = ogrListeHTML(0);
    };

    /* NOT: burada "Ogrenci Dunyam" ekrani vardi (GV.profilAc / profilCiz /
       profilKapat / profilVerileriYukle). Basliktaki ROKET simgesinden
       aciliyordu; roket kaldirilinca profilAc hicbir yerden cagrilmaz
       oldu, yani ekran ulasilamaz olu koda dondu ve silindi.
       Ogrencinin gercekten gordugu profil GV.profilKartiGuncelle()
       ile cizilen #student-profile-section kartidir.                    */

    /* CANLI: profilKartiGuncelle icindeki "Ogrenci Kodum" akordiyonu
       bu islevi cagirir (silinmez). */
    GV.koduKopyala = function (btn) {
        var kod = (window.OH && OH.bag && OH.bag.kod) || '';
        if (!kod) return;
        var bitti = function () {
            if (!btn) return;
            var eski = btn.textContent;
            btn.textContent = '✓';
            setTimeout(function () { btn.textContent = eski; }, 1400);
        };
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(kod).then(bitti, bitti); return;
            }
        } catch (e) { }
        try {
            var t = document.createElement('textarea');
            t.value = kod; document.body.appendChild(t); t.select();
            document.execCommand('copy'); document.body.removeChild(t); bitti();
        } catch (e) { }
    };

    /* Kendi rekorlarini verilen elemana cizer. */
    GV.sonuclariDoldur = function (elId) {
        var u = oturum(), D = veri();
        if (!u || !D || !document.getElementById(elId)) return;
        D.collection('ogrenciIlerleme').where('ogrenciUid', '==', u.uid).get().then(function (snap) {
            var el = document.getElementById(elId);
            if (!el) return;
            var liste = [];
            snap.forEach(function (doc) { liste.push(doc.data() || {}); });
            if (!liste.length) {
                el.innerHTML = '<p style="margin:0; font-size:.88rem; color:#A6836E;">Henüz kayıtlı sonucun yok. ' +
                    'Ölçülebilir oyunlardan birini oynadığında rekorların burada birikir.</p>';
                return;
            }
            liste.sort(function (a, b) { return (b.rekor || 0) - (a.rekor || 0); });
            el.innerHTML = liste.map(function (r) {
                if (r.tur === 'sure') {
                    /* SURE TAKIPLI icerik: ogrenci de yalniz kalinan sureyi gorur */
                    return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-bottom:1px dashed #E8E0F5;">' +
                        '<span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                        'font-size:.88rem; color:#6B4A38;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                        '<span style="font-weight:800; color:#2471A3; font-size:.82rem; display:inline-flex; align-items:center; gap:5px;">' +
                        gIkon('saat') + ' ' + (GV.sureYaz(r.toplamSureSn) || '0 sn') + '</span>' +
                        '<span style="width:64px; text-align:right; font-size:.72rem; color:#A6836E;">' + (r.oynama || 0) + ' oturum</span></div>';
                }
                var renk = r.rekor >= 85 ? '#1E8449' : (r.rekor >= 50 ? '#B7950B' : '#C0392B');
                return '<div style="display:flex; align-items:center; gap:10px; padding:7px 0; border-bottom:1px dashed #E8E0F5;">' +
                    '<span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;' +
                    'font-size:.88rem; color:#6B4A38;">' + esc(oyunAdi(r.oyun)) + '</span>' +
                    minigrafik(r.gecmis) +
                    (r.sonZorluk ? zorlukRozet(r.sonZorluk) : '') +
                    '<span style="width:50px; text-align:right; font-weight:800; color:' + renk + ';">%' + (r.rekor || 0) + '</span>' +
                    '<span style="width:56px; text-align:right; font-size:.72rem; color:#A6836E;">' + (r.oynama || 0) + ' oyun</span></div>';
            }).join('');
        }).catch(function (e) {
            var el = document.getElementById(elId);
            if (el) el.innerHTML = '<p style="margin:0; font-size:.85rem; color:#E74C3C;">Sonuçlar okunamadı: ' + esc(e && (e.code || e.message)) + '</p>';
        });
    };

    /* ================================================================ BASLATMA */

    var denemeSayisi = 0;
    GV.baslat = function () {
        if (ogretmenMi()) {
            GV.eskiTusuKaldir();
            var eskiTus = document.getElementById('gvOgrTus');
            if (eskiTus) eskiTus.remove();
            /* AÇILIŞTA TEK TARAMA (27.10.2026): baslat sayfa açılışında iki kez
               gelir (kur + basariliGiris). Vade taraması ve bildirim sayımı
               öğretmenin BÜTÜN görev / sonuç / ilerleme kayıtlarını okur; aynı
               hesap için 60 sn içinde bir kez yeter. */
            var ogt = oturum();
            if (ogt && veri()) {
                if (GV._ogtTarama && GV._ogtTarama.uid === ogt.uid && Date.now() - GV._ogtTarama.t < 60000) return;
                GV._ogtTarama = { uid: ogt.uid, t: Date.now() };
            }
            GV.vadesiGelenleriIsle();
            setTimeout(function () { try { GV.ogretmenBildirimYukle(); } catch (e) { } }, 1800);
            setTimeout(function () { try { if (window.KidefBaskan) KidefBaskan.ogtDinle(); } catch (e) { } }, 4000);   /* SINIF BAŞKANI (14.11.2026) */
        } else if (window.OH && OH.bagliMi && OH.bagliMi()) {
            GV.ogrYukle();
        } else if (denemeSayisi < 20) {
            /* Ogrenci baglantisi (OH.bag) gec yuklenir -> kisa araliklarla dene. */
            denemeSayisi++;
            setTimeout(GV.baslat, 1500);
        }
    };

    function sarmala() {
        if (typeof window.basariliGiris === 'function' && !window.basariliGiris._gv) {
            var _bg = window.basariliGiris;
            var yeni = function () {
                var r = _bg.apply(this, arguments);
                try { denemeSayisi = 0; setTimeout(GV.baslat, 900); } catch (e) { }
                return r;
            };
            yeni._gv = true;
            window.basariliGiris = yeni;
        }
        /* Profil sayfasi her cizildiginde "Görevlerim" karti yeniden yerlesir
           (renderStudentProfile innerHTML'i bastan kurar, kart silinir).     */
        if (typeof window.renderStudentProfile === 'function' && !window.renderStudentProfile._gv) {
            var _rp = window.renderStudentProfile;
            var yeniRp = function () {
                var r = _rp.apply(this, arguments);
                try { setTimeout(function () { GV.profilKartiGuncelle(); }, 80); } catch (e) { }
                return r;
            };
            yeniRp._gv = true;
            window.renderStudentProfile = yeniRp;
        }
        /* Kenar cubugu (levelNav) her yeniden cizildiginde icerik sifirdan
           kurulur ve tuslar SILINIR. Cizimden sonra "Görev Gönder" (ve OH'nin
           "Bekleyen İstekler") tuslari geri yerlestirilir.                   */
        if (typeof window.renderSidebar === 'function' && !window.renderSidebar._gv) {
            var _rs = window.renderSidebar;
            var yeniRs = function () {
                var r = _rs.apply(this, arguments);
                try {
                    setTimeout(function () {
                        if (ogretmenMi()) {
                            if (window.OH && typeof OH.tusYerlestir === 'function') OH.tusYerlestir();
                            GV.eskiTusuKaldir();
                        }
                    }, 60);
                } catch (e) { }
                return r;
            };
            yeniRs._gv = true;
            window.renderSidebar = yeniRs;
        }
    }

    function kur() {
        sarmala();
        setTimeout(function () { try { GV.baslat(); } catch (e) { } }, 2200);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
    else kur();
})();
