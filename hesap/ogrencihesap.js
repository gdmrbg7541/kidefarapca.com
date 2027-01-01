/* ==========================================================================
   OGRENCI HESAP SISTEMI  —  ogrencihesap.js
   --------------------------------------------------------------------------
   AKIS ("Kod bir kez -> sonra e-posta"):
     1) Ogretmen ogrenciyi ekler  -> zaten uretilen kisiye ozel kod
        (orn. TCH-4582-X8B2) buluta "davet" olarak yazilir.
     2) Ogrenci siteye E-POSTA ile kayit olur / giris yapar.
     3) Ogrenci bu kodu BIR KEZ girer -> ogretmene "istek" duser.
     4) Ogretmen onaylar -> hesap o ogrenci satirina KALICI baglanir.
     5) Bundan sonra ogrenci hep e-posta ile girer; kod bir daha sorulmaz
        ve kod tek kullanimliktir (kullanildi=true).

   E-POSTA ILE GIRIS YAPMAMIS HIC KIMSE MESAJ GONDEREMEZ.

   FIRESTORE KOLEKSIYONLARI
     davetler/{KOD}                       -> ogretmenin yayinladigi davet
     ogrenciBaglari/{ogrUid}__{ogtUid}    -> ogrencinin istegi / kalici baglantisi
     ogrenciOzet/{ogrUid}__{ogtUid}       -> ogretmenin yazdigi ayna kayit
     ogrenciMesaj/{otoId}                 -> ogrenciden ogretmene giden mesaj

   COKLU OGRETMEN
     Bir ogrenci BIRDEN COK ogretmenin ogrencisi olabilir. Bu yuzden bag ve
     ozet belgelerinin kimligi yalniz ogrencinin uid'i DEGIL, ogrenci+ogretmen
     ciftidir. Ogrenci bir ogretmene baglandiktan sonra ikinci bir ogretmene
     de kod girip istek gonderebilir; ekraninda kucuk bir SECICI ile hangi
     ogretmenin sinifini gordugunu degistirir.
     Eski (tek kimlikli) belgeler okunmaya devam eder; ogretmen girisinde
     bagTemizligi() onlari sessizce yeni kimlige tasir.

   NOT: Bu dosya listelerim.js'e DOKUNMADAN calisir; gerekli yerlerde
   mevcut fonksiyonlari sarmalar (save, ogrenciYeniMesaj, renderSidebar...).
   ========================================================================== */

(function () {
    'use strict';

    var OH = window.OH = window.OH || {};

    var C_DAVET = 'davetler';
    var C_BAG   = 'ogrenciBaglari';
    var C_OZET  = 'ogrenciOzet';
    var C_MSG   = 'ogrenciMesaj';

    /* ---------------------------------------------------------------- 0. YARDIMCILAR */

    function fb() {
        return (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) ? firebase : null;
    }
    function oturum() {
        var f = fb();
        try { return (f && f.auth) ? f.auth().currentUser : null; } catch (e) { return null; }
    }
    function veri() {
        var f = fb();
        if (!f) return null;
        try {
            if (typeof db !== 'undefined' && db) return db;
            return f.firestore();
        } catch (e) { return null; }
    }
    function zamanDamga() {
        var f = fb();
        try { return f.firestore.FieldValue.serverTimestamp(); } catch (e) { return Date.now(); }
    }
    function esc(s) {
        if (typeof behKacis === 'function') return behKacis(s);
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }
    function ikon(n, c) { return (typeof llIcon === 'function') ? llIcon(n, c) : ''; }

    function rol() {
        try { return (typeof appState !== 'undefined' && appState.userRole) ? appState.userRole : ''; } catch (e) { return ''; }
    }
    function ogretmenMi() { var r = rol(); return r === 'teacher' || r === 'admin'; }

    /* Girilen kodu tek bicime indirger: bosluk, farkli tire karakterleri,
       Turkce 'i/I' ve kucuk harf sorunlari burada temizlenir. */
    function kodDuzelt(s) {
        return String(s == null ? '' : s)
            .replace(/[\u2010-\u2015\u2212]/g, '-')
            .replace(/[\s\u00A0]+/g, '')
            .replace(/\u0131/g, 'i').replace(/\u0130/g, 'i')
            .toUpperCase();
    }
    OH.kodDuzelt = kodDuzelt;

    /* "TCH-4582-X8B2" -> "TCH-4582"   |   "TCH-4582" -> "TCH-4582" */
    function ogretmenKisim(k) {
        var m = /^([A-Z]{2,6}-[0-9]{3,6})/.exec(kodDuzelt(k));
        return m ? m[1] : '';
    }
    function ogretmenKoduMu(k) { return /^[A-Z]{2,6}-[0-9]{3,6}$/.test(kodDuzelt(k)); }

    /* Yeni ogrenci giris kodunun rastgele parcasi (karisan harfler yok). */
    function rastgeleParca() {
        var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
        for (var i = 0; i < 4; i++) r += c.charAt(Math.floor(Math.random() * c.length));
        return r;
    }

    /* Ogretmen panelinde "hangi sinifa eklensin?" listesi. */
    function siniflarSecenek() {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return '<option value="">\u2014 s\u0131n\u0131f bulunamad\u0131 \u2014</option>';
        var sira = (d.levelOrder && d.levelOrder.length) ? d.levelOrder : Object.keys(d.levels);
        var o = ['<option value="">\u2014 seviye / s\u0131n\u0131f se\u00e7 \u2014</option>'];
        sira.forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId] || {};
                o.push('<option value="' + esc(lId + '|||' + cId) + '">' +
                    esc(lvl.name || lId) + ' / ' + esc(cls.name || cId) + '</option>');
            });
        });
        return o.join('');
    }

    function tarihYaz(d) {
        var i = function (n) { return String(n).padStart(2, '0'); };
        return i(d.getDate()) + '.' + i(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + i(d.getHours()) + ':' + i(d.getMinutes());
    }

    /* Ogrencinin yerel oturum kaydi (listelerim.js'in bekledigi bicim). */
    function yerelOgrenci() {
        try { return JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return null; }
    }

    OH.bag = null;          // AKTIF bag (ekranda hangi ogretmen gorunuyorsa o)
    OH.baglar = [];         // ogrencinin BUTUN baglari (birden cok ogretmen)
    OH.istekler = [];       // ogretmen: bekleyen istekler
    OH._kurulum = false;

    /* ---- COKLU OGRETMEN: belge kimligi ---------------------------------
       Kimlik ogrenci+ogretmen ciftidir. Kuralin TEK kaynagi burasidir;
       listelerim.js, teacher-admin.js, gorevkopru.js ve surekontrol.html
       bu dosyadan once yuklenebildigi icin ayni satiri kendi iclerinde de
       tasirlar — degistirirsen HEPSINI degistir.                          */
    var AYRAC = '__';
    OH.bagId  = function (ogrenciUid, ogretmenUid) {
        return String(ogrenciUid || '') + AYRAC + String(ogretmenUid || '');
    };
    OH.ozetId = function (ogrenciUid, ogretmenUid) {
        return OH.bagId(ogrenciUid, ogretmenUid);
    };
    /* Eski kayitlarda kimlik yalnizca ogrencinin uid'iydi. */
    OH.eskiKimlikMi = function (id, ogrenciUid) { return String(id) === String(ogrenciUid); };

    /* SINIF TAZELİĞİ (08.11.2026) — bir öğretmen yazdı: öğrenci 7. sınıfı seçip istek gönderiyor, onaydan
       sonra öğrencide 6A görünüyor; sınıftan çıkarıp yeniden eklemek de düzeltmiyor, öğretmende ise 7A.
         1) Öğrencinin gördüğü sınıf bağ belgesinden (lId, cId, sIdx, seviyeAd, sinifAd) okunuyordu ve bu
            alanlar yalnız onay anında yazılıyordu; öğretmen öğrenciyi taşıyınca ya da sınıfın adını
            değiştirince eski kalıyordu. Artık öğretmenin tarayıcısı kayıttan sonra (yerleşim değiştiyse)
            bağları kendi verisine eşitler (OH.baglariEsitle; bağ temizliği de adları ve sırayı tazeler),
            öğrenci de ayna kayıttaki (ogrenciOzet) güncel sınıfı esas alır (OH.ogrenciVeriKur).
         2) Aynı hesap birden çok satırda olabilir («Kodla Ekle»): ayna kayıt son satırı, bağ temizliği ilk
            satırı alıyordu. Tek kural: en son onaylanan satır (hesapT), eşitse sonuncusu (OH.ogrenciYerleri).
         3) «Yönetici onayladı» işareti ve önerilen sınıf istek belgesinde kalıcı duruyordu; öğrenci yeniden
            istek gönderince öğretmenin tarayıcısı eski onayla öğrenciyi eski sınıfa ekliyordu. Onay, istekten
            (istekTarih) sonra verildiyse geçerlidir (OH.yoneticiOnayGecerli).
         4) Öğretmen koduyla yeniden gelen istekte eski satırın koordinatı kutuda hazır seçili geliyordu;
            «Bilmiyorum» seçilince önceki öneri kalıyordu. İkisi de giderildi.                            */
    function zamanMs(t) {
        try {
            if (!t) return 0;
            if (typeof t === 'number') return t;
            if (typeof t.toMillis === 'function') return t.toMillis() || 0;
            if (typeof t.toDate === 'function') return t.toDate().getTime() || 0;
            if (typeof t.seconds === 'number') return t.seconds * 1000;
        } catch (e) { }
        return 0;
    }
    OH.yoneticiOnayGecerli = function (b) {
        if (!b || !b.yoneticiOnay) return false;
        var y = zamanMs(b.yoneticiOnayTarih), i = zamanMs(b.istekTarih);
        return !(y && i && y < i);
    };
    /* Önerilen sınıf eskimiş bir yönetici onayıyla birlikte yazıldıysa (öğrenci kendisi seçmediyse) o da eskidir. */
    OH.oneriGecerli = function (b) {
        if (!b || !b.onerilenLId || !b.onerilenCId) return false;
        return !(b.yoneticiOnay && !OH.yoneticiOnayGecerli(b) && !b.onerenOgrenci);
    };
    /* Öğretmenin verisinde her hesabın ASIL satırı:
       { ogrenciUid: { lId, cId, sIdx, seviyeAd, sinifAd, kod, t, n } }   (n: hesabın kaç satırda geçtiği) */
    OH.ogrenciYerleri = function (d) {
        var H = {};
        if (!d || !d.levels) return H;
        Object.keys(d.levels).forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId] || {};
                (cls.students || []).forEach(function (s, si) {
                    if (!s || !s.hesapUid) return;
                    var k = String(s.hesapUid), t = parseInt(s.hesapT, 10) || 0, o = H[k];
                    if (o && t < o.t) { o.n++; return; }
                    H[k] = { lId: String(lId), cId: String(cId), sIdx: si, t: t, n: (o ? o.n : 0) + 1,
                             seviyeAd: String(lvl.name || lId), sinifAd: String(cls.name || cId),
                             kod: String(s.loginCode || '').trim().toUpperCase() };
                });
            });
        });
        return H;
    };
    /* Yerleşim imzası: asıl satır + satır sayısı (kopyası silinen hesabın kopuk bağı da yakalansın) */
    function yerImza(uid, H) {
        return String(uid) + '#' + Object.keys(H).sort().map(function (k) {
            var y = H[k];
            return [k, y.lId, y.cId, y.sIdx, y.seviyeAd, y.sinifAd, y.n].join('|');
        }).join('~');
    }

    OH.bagliMi = function () { return !!(OH.bag && OH.bag.durum === 'onayli'); };
    OH.bekliyorMu = function () { return !!(OH.bag && OH.bag.durum === 'bekliyor'); };

    /* Ogrencinin ONAYLI baglari (ogretmen secicisi bunlari gosterir). */
    OH.onayliBaglar = function () {
        return (OH.baglar || []).filter(function (b) { return b && b.durum === 'onayli'; });
    };
    /* Secicide gosterilebilecek baglar: ogretmeni BELLI olanlar.
       (ogretmenUid'i olmayan eski kayit bagli sayilir ama secicide yer
       almaz; tiklaninca gidilecek bir ogretmen yok.)                  */
    OH.seciciBaglar = function () {
        return OH.onayliBaglar().filter(function (b) { return !!b.ogretmenUid; });
    };
    /* Bekleyen istekler (ogrenci gozunden). */
    OH.bekleyenBaglar = function () {
        return (OH.baglar || []).filter(function (b) { return b && b.durum === 'bekliyor'; });
    };
    /* Belirli bir ogretmene bagi var mi? (ayni ogretmene ikinci istek atilmasin) */
    OH.ogretmeneBag = function (ogretmenUid) {
        var t = String(ogretmenUid || '');
        var bulunan = null;
        (OH.baglar || []).forEach(function (b) {
            if (b && String(b.ogretmenUid || '') === t && !bulunan) bulunan = b;
        });
        return bulunan;
    };

    /* Ogrencinin sectigi ogretmen (tarayicida saklanir). */
    function aktifSecim() {
        try { return localStorage.getItem('oh_aktif_ogretmen') || ''; } catch (e) { return ''; }
    }
    function aktifSecimYaz(v) {
        try { if (v) localStorage.setItem('oh_aktif_ogretmen', v);
              else localStorage.removeItem('oh_aktif_ogretmen'); } catch (e) { }
    }
    OH.aktifOgretmenUid = function () { return (OH.bag && OH.bag.ogretmenUid) || ''; };

    /* Hangi bag aktif olsun? Once ogrencinin secimi, sonra ilk onayli,
       en sonunda ilk bekleyen. */
    function aktifiSec() {
        var liste = OH.baglar || [];
        var secili = aktifSecim(), bulunan = null;
        if (secili) {
            liste.forEach(function (b) {
                if (!bulunan && b.durum === 'onayli' && String(b.ogretmenUid) === secili) bulunan = b;
            });
        }
        if (!bulunan) liste.forEach(function (b) { if (!bulunan && b.durum === 'onayli') bulunan = b; });
        if (!bulunan) liste.forEach(function (b) { if (!bulunan && b.durum === 'bekliyor') bulunan = b; });
        if (!bulunan && liste.length) bulunan = liste[0];
        OH.bag = bulunan || null;
        if (bulunan && bulunan.durum === 'onayli') aktifSecimYaz(bulunan.ogretmenUid);
        return OH.bag;
    }
    OH._aktifiSec = aktifiSec;

    /* Secici tusu: ogrenci ogretmen degistirir. */
    OH.ogretmenSec = function (ogretmenUid) {
        var b = OH.ogretmeneBag(ogretmenUid);
        if (!b || b.durum !== 'onayli') return;
        if (OH.bag && OH.bag.ogretmenUid === ogretmenUid) return;
        aktifSecimYaz(ogretmenUid);
        OH.bag = b;
        /* Ekrandaki ayna veri SECILEN ogretmene gore yeniden kurulur. */
        if (OH._ozetAbone) { try { OH._ozetAbone(); } catch (e) { } OH._ozetAbone = null; }
        OH.ozetiDinle();
        OH.bannerGuncelle();
    };

    /* E-posta ile gercek bir oturum var mi? (anonim/misafir sayilmaz) */
    OH.epostaGirisiVar = function () {
        var u = oturum();
        return !!(u && !u.isAnonymous && u.email);
    };

    /* ================================================================ 1. OGRETMEN: DAVETLERI YAYINLA */

    /* Her ogrenci satirindaki loginCode'u buluta "davet" olarak yazar.
       Yalnizca degisenler yazilir (imza karsilastirmasi) -> gereksiz yazma olmaz. */
    OH.davetleriYayinla = function (zorla) {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return Promise.resolve(0);
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return Promise.resolve(0);

        var anahtarDepo = 'oh_yayin_' + u.uid;
        var yayin = {};
        try { yayin = JSON.parse(localStorage.getItem(anahtarDepo) || '{}'); } catch (e) { yayin = {}; }

        var tKod = localStorage.getItem('teacher_static_code') || '';
        var tAd = '';
        try {
            tAd = (typeof appState !== 'undefined' && appState.currentUserName) ? appState.currentUserName : '';
        } catch (e) { }
        if (!tAd || tAd === 'Belirtilmedi') tAd = (u.email || 'Ogretmen');

        var isler = [];
        var sira = (d.levelOrder && d.levelOrder.length) ? d.levelOrder : Object.keys(d.levels);

        sira.forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId];
                var ogr = (cls && cls.students) || [];
                ogr.forEach(function (s, si) {
                    var kod = (s.loginCode || '').toString().trim().toUpperCase();
                    if (!kod) return;
                    var imza = [lId, cId, si, s.name || '', s.hesapUid || ''].join('~');
                    if (!zorla && yayin[kod] === imza) return;
                    yayin[kod] = imza;
                    isler.push(D.collection(C_DAVET).doc(kod).set({
                        kod: kod,
                        ogretmenUid: u.uid,
                        ogretmenAd: tAd,
                        ogretmenKod: tKod,
                        lId: lId, cId: cId, sIdx: si,
                        ad: s.name || '',
                        seviyeAd: lvl.name || '',
                        sinifAd: (cls.name || cId),
                        kullanildi: !!s.hesapUid,
                        ogrenciUid: s.hesapUid || null,
                        guncelleme: Date.now()
                    }, { merge: true }));
                });
            });
        });

        if (!isler.length) return Promise.resolve(0);
        return Promise.all(isler).then(function () {
            try { localStorage.setItem(anahtarDepo, JSON.stringify(yayin)); } catch (e) { }
            return isler.length;
        }).catch(function (e) {
            OH._sonYayinHata = (e && (e.code || e.message)) || 'bilinmeyen';
            console.warn('OH davet yayini:', OH._sonYayinHata,
                '\u2192 konsola OH.tani() yaz\u0131p sebebi g\u00f6rebilirsin.');
            return 0;
        });
    };

    /* ---------------------------------------------------------------- 1b. OGRETMEN KODU DAVETI

       Ogretmenin SABIT kodu (orn. TCH-4582) da bir davet dokumani olarak
       yayinlanir. Boylece ogrenci kisisel kodunu bilmese/kaybetse bile
       dogrudan ogretmen kodunu girip istek gonderebilir.
       Bu dokumanda lId/cId/sIdx YOKTUR; ogretmen onaylarken sinifi secer
       ve ogrenci satiri o an olusturulur.                                    */
    /* SINIF SEÇİMİ (05.11.2026) — yönetici: "bi öğrenci öğretmen kodunu yazıp eşleşmek istediğinde o
       öğretmenin sınıflarından hangi sınıftaysa seçebilsin". Öğretmen kodu davetine öğretmenin seviye/sınıf
       listesi de yazılır (yalnız kimlik ve adlar; öğrenci adı yok). Öğrenci kodu girince listeden sınıfını
       seçer; seçim isteğe ÖNERİ olarak gider (onerilenLId/onerilenCId/onerilenAd, onerenOgrenci) — satırı
       yine öğretmen (ya da yönetici onayıyla öğretmenin tarayıcısı) açar. Liste yalnız bulut verisi
       indikten sonra yazılır (yeni cihazdaki demo veri sızmasın); değişmediyse yazılmaz (imza). */
    function sinifListesi() {
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return null;
        var sira = (d.levelOrder && d.levelOrder.length) ? d.levelOrder : Object.keys(d.levels), L = [];
        sira.forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId] || {};
                L.push({ lId: String(lId), cId: String(cId), seviyeAd: String(lvl.name || lId), sinifAd: String(cls.name || cId) });
            });
        });
        return L;
    }
    OH.sinifListesi = sinifListesi;

    OH.ogretmenDavetiYayinla = function (zorla) {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return Promise.resolve('');
        var kod = kodDuzelt(OH.ogretmenKodu());
        if (!kod) return Promise.resolve('');

        var tAd = '';
        try { tAd = (typeof appState !== 'undefined' && appState.currentUserName) ? appState.currentUserName : ''; } catch (e) { }
        if (!tAd || tAd === 'Belirtilmedi') tAd = (u.email || '\u00d6\u011fretmen');

        /* sınıf listesi: yalnız bu hesabın bulut verisi indiyse (SINIF SEÇİMİ, 05.11.2026) */
        var L = null;
        try { if (window._llBulutGeldi === u.uid) L = sinifListesi(); } catch (e) { L = null; }
        var imza = kod + '~' + tAd + (L ? '~' + JSON.stringify(L) : '');

        var anahtar = 'oh_tkod_' + u.uid;
        try { if (!zorla && localStorage.getItem(anahtar) === imza) return Promise.resolve(kod); } catch (e) { }

        var belge = {
            kod: kod,
            tur: 'ogretmen',
            ogretmenUid: u.uid,
            ogretmenAd: tAd,
            ogretmenKod: kod,
            guncelleme: Date.now()
        };
        if (L) { belge.siniflar = L; belge.siniflarGuncelleme = Date.now(); }
        return D.collection(C_DAVET).doc(kod).set(belge, { merge: true }).then(function () {
            try { localStorage.setItem(anahtar, imza); } catch (e) { }
            OH._sonYayinHata = '';
            return kod;
        }).catch(function (e) {
            OH._sonYayinHata = (e && (e.code || e.message)) || 'bilinmeyen';
            console.warn('OH \u00f6\u011fretmen kodu daveti yay\u0131nlanamad\u0131:', OH._sonYayinHata,
                '\u2192 konsola OH.tani() yaz\u0131p sebebi g\u00f6rebilirsin.');
            return '';
        });
    };

    /* ================================================================ 2. OGRETMEN: OGRENCI AYNA KAYITLARI */

    /* Onayli her ogrenci icin ogrenciOzet/{uid} yazar.
       Ogrenci ogretmenin ana verisini (kullanicilar/{ogretmenUid}.userData)
       ASLA okuyamaz; yalnizca kendi dilimini gorur. */
    /* Seviye ayarlarinin ogrenciye gerekli KADARI: not kolonlari (ad+agirlik),
       donem listesi/aktif donem ve davranis puani ayari. Ogrenci profili
       "Genel Sonuclarim" icindeki not ozetini bununla hesaplar. */
    function konfigOzet(lvl) {
        var c = (lvl && lvl.config) || {};
        var kolon = function (dizi) {
            return (Array.isArray(dizi) ? dizi : []).map(function (x) {
                return { n: (x && x.n) || '', w: parseFloat(x && x.w) || 0 };
            });
        };
        var beh = c.beh || null;
        return {
            hw: kolon(c.hw),
            ex: kolon(c.ex),
            donemler: (Array.isArray(c.donemler) && c.donemler.length) ? c.donemler : ['1. Dönem'],
            aktifDonem: parseInt(c.aktifDonem) || 0,
            beh: beh ? { aktif: !!beh.aktif, ortEtki: !!beh.ortEtki, ortKat: parseFloat(beh.ortKat) || 0 } : null
        };
    }

    OH.ozetleriYaz = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return Promise.resolve(0);
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return Promise.resolve(0);
        var yerler = OH.ogrenciYerleri(d);     /* SINIF TAZELİĞİ (08.11.2026) */

        var mesajlar = (Array.isArray(d.mesajlar) ? d.mesajlar : []);
        var isler = [];
        var tAd = '';
        try { tAd = (typeof appState !== 'undefined' && appState.currentUserName) ? appState.currentUserName : (u.email || ''); } catch (e) { tAd = u.email || ''; }

        Object.keys(d.levels).forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId];
                var ogr = (cls && cls.students) || [];
                ogr.forEach(function (s, si) {
                    if (!s || !s.hesapUid) return;
                    /* SINIF TAZELİĞİ (08.11.2026): hesap birden çok satırdaysa ayna kayıt YALNIZ asıl satırdan
                       yazılır (eskiden hepsi aynı belgeye sırayla yazıyordu, bağ başka satırı gösterebiliyordu) */
                    var asil = yerler[String(s.hesapUid)];
                    if (asil && (asil.lId !== String(lId) || asil.cId !== String(cId) || asil.sIdx !== si)) return;
                    var K = lId + '|' + cId + '|' + si;
                    /* Yalnizca bu ogrenciye gelen mesajlar + kendi cevaplari */
                    var benim = mesajlar.filter(function (m) {
                        return (m.hedef || []).indexOf(K) > -1;
                    }).map(function (m) {
                        return {
                            id: m.id, baslik: m.baslik || '', metin: m.metin || '',
                            tarih: m.tarih || '', ts: m.ts || 0,
                            gonderen: m.gonderen || 'ogretmen',
                            etiket: m.etiket || '',
                            hedef: [K],
                            okuyan: (m.okuyan || []).indexOf(K) > -1 ? [K] : [],
                            ozel: !!m.ozel,
                            cevaplar: (m.cevaplar || []).filter(function (c) { return c.k === K; })
                        };
                    });
                    /* Ayna kaydin kimligi de ogrenci+ogretmen ciftidir:
                       ayni ogrenci iki ogretmenin ogrencisiyse iki ayri
                       ozet belgesi olur, biri digerini ezmez. */
                    isler.push(D.collection(C_OZET).doc(OH.ozetId(s.hesapUid, u.uid)).set({
                        ogretmenUid: u.uid,
                        ogretmenAd: tAd,
                        ogrenciUid: s.hesapUid,
                        lId: lId, cId: cId, sIdx: si,
                        ad: s.name || '',
                        seviyeAd: lvl.name || '',
                        sinifAd: (cls.name || cId),
                        odev: s.hw || [],
                        sinav: s.ex || [],
                        odevD: s.hwD || {},
                        sinavD: s.exD || {},
                        behLog: s.behLog || [],
                        konfig: konfigOzet(lvl),
                        beceri: s.skills || {},
                        gorevler: s.personalMissions || [],
                        mesajlar: benim,
                        guncelleme: Date.now()
                    }, { merge: true }));
                });
            });
        });

        if (!isler.length) return Promise.resolve(0);
        return Promise.all(isler).then(function () { return isler.length; })
            .catch(function (e) { console.warn('OH ozet yazimi:', e && (e.code || e.message)); return 0; });
    };

    /* save() sonrasi tek seferde (gecikmeli) calisir. */
    var _kayitZaman = null;
    OH.kaydetSonrasi = function () {
        if (!ogretmenMi() || !oturum()) return;
        if (_kayitZaman) clearTimeout(_kayitZaman);
        _kayitZaman = setTimeout(function () {
            _kayitZaman = null;
            OH.ogretmenDavetiYayinla();          /* sınıf listesi değiştiyse (SINIF SEÇİMİ, 05.11.2026) */
            OH.davetleriYayinla();
            OH.ozetleriYaz();
            OH.baglariEsitle();                  /* öğrencinin sınıfı bağda da güncel (SINIF TAZELİĞİ, 08.11.2026) */
        }, 1500);
    };

    /* SINIF TAZELİĞİ (08.11.2026) — öğretmen öğrenciyi başka sınıfa aldığında, sınıfın ya da seviyenin adını
       değiştirdiğinde, öğrenciyi bir sınıftan silip «Kodla Ekle» ile eklediği başka sınıfta tuttuğunda
       öğrencinin bağ belgesi (ogrenciBaglari: lId, cId, sIdx, seviyeAd, sinifAd) öğretmenin verisine eşitlenir.
       · Yalnız bu hesabın bulut verisi indiyse (yeni cihazdaki demo veri bağları bozmasın).
       · Yerleşim imzası değişmediyse hiçbir şey okunmaz; her kayıtta sorgu atılmaz.
       · Onaylı bağ güncellenir; KOPUK bağ, öğrenci hâlâ bir satırda duruyorsa onarılır (bağ temizliğiyle aynı
         kural). Bağ burada hiç oluşturulmaz, hiç koparılmaz. */
    OH._bagEsitImza = '';
    OH._bagEsitSuruyor = false;
    OH._bagEsitTekrar = false;
    OH.baglariEsitle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return Promise.resolve(0);
        if (window._llBulutGeldi !== u.uid) return Promise.resolve(0);
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return Promise.resolve(0);
        var yerler = OH.ogrenciYerleri(d), imza = yerImza(u.uid, yerler);
        if (imza === OH._bagEsitImza) return Promise.resolve(0);
        if (OH._bagEsitSuruyor) { OH._bagEsitTekrar = true; return Promise.resolve(0); }
        OH._bagEsitSuruyor = true;
        return D.collection(C_BAG).where('ogretmenUid', '==', u.uid).get().then(function (snap) {
            var isler = [];
            snap.forEach(function (doc) {
                var v = doc.data() || {};
                if (v.durum !== 'onayli' && v.durum !== 'kopuk') return;
                var ogrUid = String(v.uid || String(doc.id).split(AYRAC)[0]);
                var y = yerler[ogrUid];
                if (!y) return;
                if (v.durum === 'onayli' && String(v.lId) === y.lId && String(v.cId) === y.cId && v.sIdx === y.sIdx &&
                    String(v.seviyeAd || '') === y.seviyeAd && String(v.sinifAd || '') === y.sinifAd) return;
                var yeni = { lId: y.lId, cId: y.cId, sIdx: y.sIdx, seviyeAd: y.seviyeAd, sinifAd: y.sinifAd, guncelleme: Date.now() };
                var onar = (v.durum === 'kopuk');
                if (onar) yeni.durum = 'onayli';
                var kod = y.kod || String(v.kod || '').trim().toUpperCase();
                isler.push(D.collection(C_BAG).doc(doc.id).set(yeni, { merge: true }).then(function () {
                    /* onarılan bağın giriş kodu yeniden «kullanıldı» (koparırken boşa çıkarılmıştı) */
                    if (onar && kod) return D.collection(C_DAVET).doc(kod)
                        .set({ kod: kod, ogretmenUid: u.uid, kullanildi: true, ogrenciUid: ogrUid, guncelleme: Date.now() }, { merge: true })
                        .catch(function () { });
                }));
            });
            return Promise.all(isler).then(function () {
                OH._bagEsitImza = imza;
                if (isler.length) console.log('OH: ' + isler.length + ' öğrencinin bağı güncel sınıfa eşitlendi.');
                return isler.length;
            });
        }).catch(function (e) {
            console.warn('OH bağ eşitleme:', e && (e.code || e.message));
            return 0;
        }).then(function (n) {
            OH._bagEsitSuruyor = false;
            if (OH._bagEsitTekrar) {
                OH._bagEsitTekrar = false;
                setTimeout(function () { try { OH.baglariEsitle(); } catch (e) { } }, 300);
            }
            return n;
        });
    };

    /* ================================================================ 3. OGRETMEN: BEKLEYEN ISTEKLER */

    OH._istekAbone = null;

    OH.istekleriDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        if (OH._istekAbone) { try { OH._istekAbone(); } catch (e) { } OH._istekAbone = null; }
        try {
            OH._istekAbone = D.collection(C_BAG)
                .where('ogretmenUid', '==', u.uid)
                .where('durum', '==', 'bekliyor')
                .onSnapshot(function (snap) {
                    OH.istekler = [];
                    snap.forEach(function (doc) {
                        var v = doc.data() || {};
                        v._id = doc.id;
                        OH.istekler.push(v);
                    });
                    OH.rozetGuncelle();
                    try { OH.yoneticiOnaylariIsle(); } catch (e) { }   /* YÖNETİCİ ONAYI (05.11.2026) */
                    var g = document.getElementById('ohIstekGovde');
                    if (g && document.getElementById('ohIstekModal') &&
                        document.getElementById('ohIstekModal').style.display !== 'none') OH.istekCiz();
                }, function (e) { console.warn('OH istek dinleyici:', e && (e.code || e.message)); });
        } catch (e) { console.warn('OH istek dinleyici kurulamadi', e); }
    };

    OH.rozetGuncelle = function () {
        var n = OH.istekler.length;

        /* 1) Listelerim perdesindeki eski tus (varsa) */
        var b = document.getElementById('ohIstekTus');
        if (b) {
            var r = document.getElementById('ohIstekRozet');
            if (r) {
                r.textContent = n ? String(n) : '';
                r.style.display = n ? 'inline-flex' : 'none';
            }
            b.style.display = 'flex';
        }

        /* 2) BASLIKTAKI ZIL — sitenin her sayfasinda gorunur. UC HAL:
              ogretmen/yonetici -> bekleyen ogrenci istekleri
              ogrenci (hesapli) -> KENDI ogretmenleri + "baska ogretmene katil"
              digerleri         -> hic gorunmez
              DIKKAT: ogrenci dalinin olmasi sart. Eskiden zil yalniz
              ogretmende cizilir, ogrenci girisinde ise HIC DOKUNULMAZDI;
              ayni sekmede once ogretmen girdiyse zil ogretmenin sayisiyla
              ekranda kalip tiklandiginda ogretmen panelini aciyordu.     */
        var z = document.getElementById('tab-istekler');
        var zr = document.getElementById('tab-istek-rozet');
        var zilYaz = function (goster, baslik, sayi) {
            if (!z) return;
            /* 27.12.2026: zil artık bildirim merkezini açar (sistem/bildirimmerkezi.js); bekleyen istekler
               orada en üstte durur. Akıllı tahtadaki uygulamada merkez yoktur, zil eskisi gibi çalışır.
               Öğrencinin kendi katılım isteği öğretmenini bekler: yazısı görünür, sayısı zile eklenmez. */
            OH.zilDurumu = { sayi: goster && ogretmenMi() ? sayi : 0, yazi: goster ? baslik : '' };
            if (window.KidefMerkez) { KidefMerkez.rozet(OH.zilDurumu); return; }
            z.style.display = goster ? 'inline-flex' : 'none';
            if (!goster) { z.classList.remove('kd-var'); if (zr) zr.style.display = 'none'; return; }
            z.title = baslik;
            z.setAttribute('aria-label', baslik);
            if (sayi) z.classList.add('kd-var'); else z.classList.remove('kd-var');
            if (zr) {
                zr.textContent = sayi ? String(sayi) : '';
                zr.style.display = sayi ? 'block' : 'none';
            }
        };
        if (ogretmenMi()) {
            zilYaz(true, n ? (n + ' öğrenci hesabını sınıfına bağlamak istiyor')
                           : 'Bekleyen öğrenci isteği yok', n);
        } else if (OH.epostaGirisiVar()) {
            var bek = 0, ony = 0;
            try { bek = OH.bekleyenBaglar().length; ony = OH.onayliBaglar().length; } catch (e) { }
            zilYaz(true, bek ? (bek + ' katılım isteğin onay bekliyor. Öğretmenlerini görmek için dokun.')
                             : (ony ? 'Öğretmenlerini gör ya da başka bir öğretmene katıl.'
                                    : 'Öğretmeninin kodunu girip sınıfına katıl.'), bek);
        } else {
            zilYaz(false);
        }

        /* 3) Panel aciksa listeyi de tazele (yonetici yeni istek tanimlamis
              olabilir; ogretmen paneli acikken sayinin degismesi yetmez). */
        try {
            var m = document.getElementById('ohIstekModal');
            if (m && m.style.display !== 'none' && document.getElementById('ohIstekGovde')) OH.istekCiz();
        } catch (e) { }
    };

    /* Sidebar'a "Bekleyen Istekler" tusunu yerlestirir.
       NOT: Basliktaki zil (#tab-istekler) index.html'de HAZIR duruyor; onun
       gorunurlugunu rozetGuncelle yonetir. Bu yuzden Listelerim perdesi hic
       acilmasa bile once rozeti tazeliyoruz. */
    OH.tusYerlestir = function () {
        if (!ogretmenMi()) return;
        OH.rozetGuncelle();
        /* SINIF SEÇİMİ · YÖNETİCİ ONAYI (05.11.2026): renderSidebar bulut verisi inince de çağrılır —
           sınıf listesi davete yazılır (değiştiyse), bekleyen yönetici onayları işlenir. */
        try { OH.ogretmenDavetiYayinla(); } catch (e) { }
        try { OH.yoneticiOnaylariIsle(); } catch (e) { }
        /* bulut verisi indikten sonra bağlar bir kez eşitlenir (SINIF TAZELİĞİ, 08.11.2026) */
        try { if (OH._bagTemizlendi) OH.baglariEsitle(); } catch (e) { }
        var nav = document.getElementById('levelNav');
        if (!nav || document.getElementById('ohIstekTus')) return;
        var b = document.createElement('button');
        b.id = 'ohIstekTus';
        b.type = 'button';
        b.title = 'Hesabini baglamak isteyen ogrenciler';
        b.setAttribute('style',
            'display:flex; align-items:center; justify-content:center; gap:8px; width:calc(100% - 10px);' +
            'margin:0 5px 12px 5px; padding:9px 10px; border-radius:9px; cursor:pointer;' +
            'background:#fff; color:#B34700; border:1px solid #F0DACA;' +
            'box-shadow:0 1px 3px rgba(216,67,21,.07); font-family:inherit; font-size:.82rem; font-weight:700;');
        b.innerHTML = ikon('kullanici') + '<span>Bekleyen İstekler</span>' +
            '<span id="ohIstekRozet" style="display:none; align-items:center; justify-content:center;' +
            'min-width:20px; height:20px; padding:0 6px; border-radius:10px; background:#E74C3C; color:#fff;' +
            'font-size:.72rem; line-height:20px;"></span>';
        b.onclick = function () { OH.istekPaneliAc(); };
        /* Yeni yeri: SOL SUTUN kabi (#teacher-code-display) — ogretmen kodunun
           hemen altina. Kap yoksa eski davranis (levelNav) surer. */
        var kap = document.getElementById('teacher-code-display') || nav;
        var kod = kap.querySelector('.teacher-code-area') || nav.querySelector('.teacher-code-area');
        if (kod && kod.parentNode) kod.parentNode.insertBefore(b, kod.nextSibling);
        else kap.appendChild(b);
        OH.rozetGuncelle();
    };

    function istekKatman() {
        var k = document.getElementById('ohIstekModal');
        if (k) return k;
        k = document.createElement('div');
        k.id = 'ohIstekModal';
        k.setAttribute('style',
            'display:none; position:fixed; inset:0; z-index:10050; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML =
            '<div style="background:#fff; width:100%; max-width:640px; max-height:86vh; border-radius:18px;' +
            'overflow:hidden; display:flex; flex-direction:column; box-shadow:0 18px 46px rgba(0,0,0,.35);">' +
            '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff;' +
            'padding:14px 18px; display:flex; align-items:center; justify-content:space-between;">' +
            '<strong style="font-size:1.02rem;">Hesap Bağlama İstekleri</strong>' +
            '<span id="ohIstekKapat" style="cursor:pointer; font-size:26px; line-height:1;">&times;</span></div>' +
            '<div id="ohIstekGovde" style="flex:1; overflow-y:auto; padding:16px; background:#FFF8F2;"></div>' +
            '<div id="ohIstekAlt" style="display:none; padding:11px 16px; background:#fff;' +
            'border-top:1px solid #F3E2D3; gap:9px; align-items:center;"></div>' +
            '</div>';
        document.body.appendChild(k);
        k.querySelector('#ohIstekKapat').onclick = function () { OH.istekPaneliKapat(); };
        /* Bosluga basinca kapansin + Escape */
        k.addEventListener('click', function (e) { if (e.target === k) OH.istekPaneliKapat(); });
        return k;
    }

    OH.istekPaneliAc = function () {
        /* Zil ogretmende de ogrencide de ayni <a> — panel role gore ayrilir.
           Ogretmen olmayan biri bu paneli HICBIR sekilde gormemeli: icinde
           ogretmenin ogrenci adlari/e-postalari var. */
        if (!ogretmenMi()) { OH.ogretmenPaneliAc(); return; }
        var k = istekKatman();
        OH.istekCiz();
        k.style.display = 'flex';
        if (!OH._escBagli) {
            OH._escBagli = true;
            document.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                var m = document.getElementById('ohIstekModal');
                if (m && m.style.display === 'flex') { e.stopPropagation(); OH.istekPaneliKapat(); }
            }, true);
        }
    };
    OH.istekPaneliKapat = function () {
        var k = document.getElementById('ohIstekModal');
        if (k) k.style.display = 'none';
    };

    /* ================================================================ 3b. OGRENCININ ZIL PANELI

       Basliktaki zile basan OGRENCI burayi gorur: hangi ogretmenlerin
       ogrencisi oldugu, bekleyen istekleri ve BASKA BIR OGRETMENIN KODUNU
       girip istek gonderme tusu. Liste OH.ogretmenlerHtml() ile tek
       yerden gelir (ogrenci paneli ve profildeki kartla ayni cizim).   */
    function ogtKatman() {
        var k = document.getElementById('ohOgtModal');
        if (k) return k;
        k = document.createElement('div');
        k.id = 'ohOgtModal';
        k.setAttribute('style',
            'display:none; position:fixed; inset:0; z-index:10050; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML =
            '<div style="background:#fff; width:100%; max-width:470px; max-height:86vh; border-radius:18px;' +
            'overflow:hidden; display:flex; flex-direction:column; box-shadow:0 18px 46px rgba(0,0,0,.35);">' +
            '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff;' +
            'padding:14px 18px; display:flex; align-items:center; justify-content:space-between;">' +
            '<strong id="ohOgtBaslik" style="font-size:1.02rem;">Öğretmenlerim</strong>' +
            '<span id="ohOgtKapat" style="cursor:pointer; font-size:26px; line-height:1;">&times;</span></div>' +
            '<div id="ohOgtGovde" style="flex:1; overflow-y:auto; padding:16px; background:#FFF8F2;"></div>' +
            '</div>';
        document.body.appendChild(k);
        k.querySelector('#ohOgtKapat').onclick = function () { OH.ogretmenPaneliKapat(); };
        k.addEventListener('click', function (e) { if (e.target === k) OH.ogretmenPaneliKapat(); });
        return k;
    }

    OH.ogretmenPaneliCiz = function () {
        var g = document.getElementById('ohOgtGovde');
        if (!g) return;
        var b = document.getElementById('ohOgtBaslik');

        if (!OH.epostaGirisiVar()) {
            if (b) b.textContent = 'Öğretmene Katıl';
            g.innerHTML =
                '<p style="margin:0 0 14px; color:#6B4A38; line-height:1.6;">Bir öğretmenin sınıfına ' +
                'katılmak için önce <b>e-posta ile giriş</b> yapmalısın.</p>' +
                '<button type="button" onclick="OH.ogretmenPaneliKapat(); ' +
                'if(typeof showLoginModal===\'function\') showLoginModal();" ' +
                'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer;' +
                'font-family:inherit; font-weight:700; font-size:1rem; color:#fff;' +
                'background:linear-gradient(135deg,#F39C12,#D84315);">E-posta ile giriş yap</button>';
            return;
        }

        var ic = OH.ogretmenlerHtml ? OH.ogretmenlerHtml() : '';
        if (ic) {
            var coklu = 0;
            try { coklu = OH.seciciBaglar().length; } catch (e) { }
            if (b) b.textContent = coklu > 1 ? 'Öğretmenlerim' : 'Öğretmenim';
            g.innerHTML = ic;
            return;
        }

        /* Hic bagi yok: dogrudan kod cagrisi. */
        if (b) b.textContent = 'Öğretmene Katıl';
        g.innerHTML =
            '<p style="margin:0 0 14px; color:#6B4A38; line-height:1.6;">Henüz bir öğretmene bağlı değilsin. ' +
            'Öğretmeninin sana verdiği <b>kodu</b> girerek sınıfına katılma isteği gönderebilirsin. ' +
            'Öğretmenin onaylayınca görevler, sonuçlar ve mesajlaşma açılır.</p>' +
            '<button type="button" onclick="OH.ogretmenPaneliKapat(); OH.kodModalAc();" ' +
            'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer;' +
            'font-family:inherit; font-weight:700; font-size:1rem; color:#fff;' +
            'background:linear-gradient(135deg,#F39C12,#D84315);">🎫 Kodu gir</button>';
    };

    OH.ogretmenPaneliAc = function () {
        var k = ogtKatman();
        OH.ogretmenPaneliCiz();
        k.style.display = 'flex';
        if (!OH._ogtEsc) {
            OH._ogtEsc = true;
            document.addEventListener('keydown', function (e) {
                if (e.key !== 'Escape') return;
                var m = document.getElementById('ohOgtModal');
                if (m && m.style.display === 'flex') { e.stopPropagation(); OH.ogretmenPaneliKapat(); }
            }, true);
        }
    };
    OH.ogretmenPaneliKapat = function () {
        var k = document.getElementById('ohOgtModal');
        if (k) k.style.display = 'none';
    };

    /* Ogretmenin EN SON onayladigi sinif; yeni istekte hazir secili gelir.
       Bir sinif dolduruluyorsa her istekte listeyi tekrar tarama derdi biter. */
    function sonSinif() {
        try { return localStorage.getItem('oh_son_sinif') || ''; } catch (e) { return ''; }
    }
    function sonSinifYaz(v) {
        try { if (v) localStorage.setItem('oh_son_sinif', v); } catch (e) { }
    }
    OH._sonSinifYaz = sonSinifYaz;

    /* Istegin sinif kutusunda hangi secenek acik gelmeli?
         1) yonetici bir sinif onerdiyse o,
         2) istegin kendi koordinati varsa o,
         3) yoksa ogretmenin en son kullandigi sinif.                        */
    function onSecim(it) {
        if (OH.oneriGecerli(it)) return it.onerilenLId + '|||' + it.onerilenCId;
        /* öğretmen koduyla gelen istekte koordinat olmaz; varsa önceki onaydan kalmadır (SINIF TAZELİĞİ, 08.11.2026) */
        if (it.lId && it.cId && it.tur !== 'ogretmen') return it.lId + '|||' + it.cId;
        return sonSinif();
    }

    function istekTarih(it) {
        try {
            var t = it.istekTarih;
            var d = (t && t.toDate) ? t.toDate() : (typeof t === 'number' ? new Date(t) : null);
            return d ? tarihYaz(d) : '';
        } catch (e) { return ''; }
    }

    /* Sitenin kendi bilgi penceresi varsa onu kullan; yoksa alert. */
    OH.bilgi = function (m) {
        if (typeof window.llBilgi === 'function') return window.llBilgi(m);
        if (typeof window.showCustomAlert === 'function') return window.showCustomAlert(m);
        alert(m);
    };

    OH.istekCiz = function () {
        var g = document.getElementById('ohIstekGovde');
        var alt = document.getElementById('ohIstekAlt');
        if (!g) return;
        if (!OH.istekler.length) {
            g.innerHTML =
                '<div style="text-align:center; padding:34px 12px; color:#8B6A57;">' +
                '<div style="opacity:.5;">' + ikon('kullanici', 'lli-xxl') + '</div>' +
                '<p style="margin:14px 0 6px; font-size:1rem;">Bekleyen istek yok.</p>' +
                '<p style="margin:0 0 4px; font-size:.86rem; color:#A6836E;">Öğrencin e-posta ile kayıt olup ' +
                'kodunu girdiğinde ya da yönetici seni bir öğrenciye tanımladığında isteği burada belirir.</p>' +
                '<p style="margin:10px 0 0; font-size:.82rem; color:#B99A86;">Kodun: <b>' +
                esc(OH.ogretmenKodu() || '—') + '</b></p></div>';
            if (alt) alt.style.display = 'none';
            return;
        }

        var secenekler = siniflarSecenek();   /* bir kez uret, her karta ver */

        g.innerHTML = OH.istekler.map(function (it) {
            /* Ogretmen koduyla / yonetici eliyle gelen istekte ogrenci satiri
               henuz YOK: ogretmen sinifi secer, satir onayda olusur.
               Kisisel kodla gelende satir vardir ama ogretmen yine de baska
               bir sinifa alabilsin diye kutu HER kartta duruyor.            */
            var yeniMi = (it.tur === 'ogretmen' || !it.lId);
            var sec = onSecim(it);
            var kaynak = it.yoneticiTanimli
                ? '<span style="display:inline-block; padding:2px 9px; border-radius:999px; background:#EAF3FF;' +
                  'color:#1B4F9C; font-size:.72rem; font-weight:700;">Yönetici tanımladı</span>'
                : (yeniMi
                    ? '<span style="display:inline-block; padding:2px 9px; border-radius:999px; background:#FFF1E2;' +
                      'color:#B5670A; font-size:.72rem; font-weight:700;">Öğretmen kodu</span>'
                    : '<span style="display:inline-block; padding:2px 9px; border-radius:999px; background:#E8F6EF;' +
                      'color:#1E8449; font-size:.72rem; font-weight:700;">Kendi kodu</span>');

            var trh = istekTarih(it);
            var yer = yeniMi ? '' : (esc(it.seviyeAd || '') + (it.sinifAd ? ' / ' + esc(it.sinifAd) : ''));
            /* kendi koduyla gelen istekte satırın ŞU ANKİ sınıfı yazılır; istekteki ad davetin yazıldığı günden
               kalmadır (öğrenci başka sınıfa alınmış olabilir) — SINIF TAZELİĞİ (08.11.2026) */
            if (!yeniMi && it.kod) {
                try {
                    var kodB = String(it.kod).toUpperCase();
                    Object.keys(data.levels || {}).forEach(function (l) {
                        var lv = data.levels[l];
                        Object.keys((lv && lv.classes) || {}).forEach(function (c) {
                            (lv.classes[c].students || []).forEach(function (st) {
                                if (st && String(st.loginCode || '').toUpperCase() === kodB)
                                    yer = esc(lv.name || l) + ' / ' + esc(lv.classes[c].name || c);
                            });
                        });
                    });
                } catch (e) { }
            }
            /* SINIF SEÇİMİ (05.11.2026): öğrencinin seçtiği / yöneticinin önerdiği ya da onayladığı sınıf */
            var oneri = '';
            if (OH.oneriGecerli(it)) {          /* eskimiş öneri gösterilmez (SINIF TAZELİĞİ, 08.11.2026) */
                var oAd = it.onerilenAd || (it.onerilenLId + ' / ' + it.onerilenCId), oVar = false;
                try { oVar = !!(data.levels[it.onerilenLId].classes[it.onerilenCId]); } catch (e) { oVar = false; }
                oneri = '<div style="font-size:.8rem; color:#9C3B0C; margin:0 0 8px;">' +
                    (OH.yoneticiOnayGecerli(it)
                        ? '\u2705 <b>Y\u00f6netici onaylad\u0131</b> \u00b7 s\u0131n\u0131f: <b>' + esc(oAd) + '</b> \u2014 ' +
                          (oVar ? 'kendili\u011finden eklenir' : 'bu s\u0131n\u0131f listende yok; s\u0131n\u0131f\u0131 se\u00e7ip onayla')
                        : (it.onerenOgrenci
                            ? '\ud83c\udf93 \u00d6\u011frencinin se\u00e7ti\u011fi s\u0131n\u0131f: <b>' + esc(oAd) + '</b>'
                            : '\ud83e\uddd1\u200d\ud83d\udcbc Y\u00f6neticinin \u00f6nerdi\u011fi s\u0131n\u0131f: <b>' + esc(oAd) + '</b>')) +
                    '</div>';
            } else if (OH.yoneticiOnayGecerli(it)) {
                oneri = '<div style="font-size:.8rem; color:#9C3B0C; margin:0 0 8px;">\u2705 <b>Y\u00f6netici onaylad\u0131</b> \u2014 kendili\u011finden eklenir</div>';
            }

            /* Secenek listesinde on secimi isaretle (yalniz ilk esleme). */
            var opts = sec ? secenekler.replace('value="' + esc(sec) + '"',
                                                'value="' + esc(sec) + '" selected') : secenekler;

            return '' +
                '<div id="ohKart_' + esc(it._id) + '" style="background:#fff; border:1px solid #F3E2D3; border-radius:13px;' +
                'padding:13px 15px; margin-bottom:11px; box-shadow:0 2px 7px rgba(216,67,21,.06);">' +
                '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">' +
                '<strong style="font-size:1.02rem; color:#9C3B0C;">' + esc(it.ad || 'Öğrenci') + '</strong>' + kaynak +
                '</div>' +
                '<div style="font-size:.84rem; color:#6B4A38; margin-bottom:2px;">' + esc(it.email || '') + '</div>' +
                '<div style="font-size:.78rem; color:#A6836E; margin-bottom:10px;">' +
                (yer ? yer + ' &nbsp;·&nbsp; ' : '') +
                (it.kod ? 'Kod: ' + esc(it.kod) : 'Kod: onayda üretilecek') +
                (trh ? ' &nbsp;·&nbsp; ' + esc(trh) : '') + '</div>' +

                /* Sinif kutusu YALNIZ satiri henuz olmayan istekte cikar.
                   Kendi kisisel koduyla gelen ogrencinin satiri zaten belli
                   bir sinifta duruyor; oradan tasimak diger ogrencilerin
                   sIdx sirasini kaydiracagi icin burada sinif degistirilmez
                   (baska sinifa da eklemek icin: Listelerim > Kodla Ekle). */
                oneri +
                (yeniMi
                  ? '<div style="margin:0 0 10px; padding:9px 10px; background:#FFF6EC; border:1px dashed #F0C9A6;' +
                    'border-radius:10px;">' +
                    '<div style="font-size:.78rem; color:#A6836E; margin-bottom:5px;">Hangi sınıfa eklensin?' +
                    (OH.oneriGecerli(it) ? ' <span style="color:#B34700;">(\u00f6neri haz\u0131r se\u00e7ili; de\u011fi\u015ftirebilirsin)</span>' : '') + '</div>' +
                    '<select id="ohSinifSec_' + esc(it._id) + '" style="width:100%; box-sizing:border-box; padding:9px;' +
                    'border:1px solid #E8A87C; border-radius:9px; font-family:inherit; font-size:.88rem;' +
                    'color:#B34700; background:#fff;">' + opts + '</select></div>'
                  : '') +

                '<div style="display:flex; gap:8px;">' +
                '<button type="button" onclick="OH.istekOnayla(\'' + esc(it._id) + '\')" ' +
                'style="flex:1; padding:10px; border:none; border-radius:9px; cursor:pointer; font-family:inherit;' +
                'font-weight:700; color:#fff; background:linear-gradient(135deg,#20C997,#16A085);">Onayla</button>' +
                '<button type="button" onclick="OH.istekReddet(\'' + esc(it._id) + '\')" ' +
                'style="padding:10px 16px; border:1px solid #F0DACA; border-radius:9px; cursor:pointer;' +
                'font-family:inherit; font-weight:700; color:#B34700; background:#fff;">Reddet</button>' +
                '</div></div>';
        }).join('');

        /* Alt serit: birden fazla istek varsa toplu onay. */
        if (alt) {
            if (OH.istekler.length > 1) {
                alt.style.display = 'flex';
                alt.innerHTML =
                    '<span style="flex:1; font-size:.82rem; color:#8B6A57;">' + OH.istekler.length +
                    ' bekleyen istek</span>' +
                    '<button type="button" onclick="OH.hepsiniOnayla()" ' +
                    'style="padding:9px 16px; border:none; border-radius:9px; cursor:pointer; font-family:inherit;' +
                    'font-weight:700; color:#fff; background:linear-gradient(135deg,#20C997,#16A085);">' +
                    'Hepsini Onayla</button>';
            } else { alt.style.display = 'none'; alt.innerHTML = ''; }
        }
    };

    /* Sirayla onaylar; sinifi secilmemis olan atlanir ve sonunda soylenir. */
    OH.hepsiniOnayla = function () {
        var liste = OH.istekler.slice();
        var atlanan = 0, i = 0;
        (function sonraki() {
            if (i >= liste.length) {
                if (atlanan) OH.bilgi(atlanan + ' istek için sınıf seçilmediğinden atlandı.');
                return;
            }
            var it = liste[i++];
            var yeniMi = (it.tur === 'ogretmen' || !it.lId);
            var s = document.getElementById('ohSinifSec_' + it._id);
            /* Satiri olmayan istek sinifsiz onaylanamaz; onu atla. */
            if (yeniMi && (!s || !s.value)) { atlanan++; return sonraki(); }
            var p = OH.istekOnayla(it._id, true);
            if (p && p.then) p.then(sonraki, sonraki); else setTimeout(sonraki, 40);
        })();
    };

    /* YÖNETİCİ ONAYI (05.11.2026) — yönetici panelinden «öğretmen adına onayla»: istek belgesinde
       yoneticiOnay:true (+ önerilen sınıf). Öğrenci satırı öğretmenin KENDİ verisinde yaşadığı için ekleme
       burada, öğretmenin tarayıcısında yapılır: istek düşünce ya da bulut verisi inince önerilen sınıfa
       kendiliğinden eklenir (kendi koduyla gelen istekte satır zaten bellidir). Sınıf bulunamazsa istek
       bekler, öğretmen kendi seçer. Her istek bir kez denenir. */
    OH._otoOnay = {};
    OH.yoneticiOnaylariIsle = function () {
        var u = oturum();
        if (!u || !ogretmenMi() || typeof save !== 'function') return;
        if (window._llBulutGeldi !== u.uid) return;            /* bulut verisi inmeden satır açılmaz */
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) return;
        (OH.istekler || []).forEach(function (it) {
            /* öğrenci sonradan yeniden istek gönderdiyse eski onay sayılmaz (SINIF TAZELİĞİ, 08.11.2026) */
            if (!it || !OH.yoneticiOnayGecerli(it) || it.durum !== 'bekliyor' || OH._otoOnay[it._id]) return;
            var yeniMi = (it.tur === 'ogretmen' || !it.lId), deg = '';
            if (yeniMi) {
                var var_ = false;
                try { var_ = !!(it.onerilenLId && it.onerilenCId && d.levels[it.onerilenLId].classes[it.onerilenCId]); } catch (e) { var_ = false; }
                if (!var_) return;
                deg = it.onerilenLId + '|||' + it.onerilenCId;
            }
            OH._otoOnay[it._id] = 1;
            var p = OH.istekOnayla(it._id, true, deg);
            if (p && p.then) p.then(function (ok) {
                if (ok) OH.mujde((it.ad || '\u00d6\u011frenci') + ' y\u00f6neticinin onay\u0131yla ' +
                                 (it.onerilenAd || it.sinifAd || 's\u0131n\u0131fa') + ' eklendi.');
            });
        });
    };

    /* Onay: hesap ogrenci satirina kalici baglanir, kod tuketilir.
       toplu=true iken pencere acmaz, yalniz Promise doner (Hepsini Onayla). */
    /* bagKimlik: ogrenciBaglari BELGESININ kimligi (ogrenci uid'i DEGIL).
       Ogrencinin uid'i istegin 'uid' alanindan okunur — kimlik artik
       ogrenci+ogretmen cifti oldugu icin ikisi ayni sey degil.          */
    /* HESAP KORUMA (04.12.2026): öğrencinin hesabı bu tarayıcıda açıldıysa bağa sessiz işaret (hesap/koruma.js › bagEki) */
    function bagEk(v, ogrUid) {
        try {
            var x = (window.KidefKoruma && window.KidefKoruma.bagEki) ? window.KidefKoruma.bagEki(ogrUid) : null;
            if (x) Object.keys(x).forEach(function (k) { v[k] = x[k]; });
        } catch (e) { }
        return v;
    }
    OH.istekOnayla = function (bagKimlik, toplu, secimDeg) {
        var u = oturum(), D = veri();
        if (!u || !D) return Promise.resolve(false);
        var it = OH.istekler.filter(function (x) { return x._id === bagKimlik; })[0];
        if (!it) return Promise.resolve(false);
        var ogrUid = it.uid || bagKimlik;

        var d = (typeof data !== 'undefined' && data) ? data : null;
        var satir = null;

        /* --- OGRETMEN KODUYLA gelen istek: ogrenci satiri henuz YOK.
               Ogretmen paneldeki listeden sinifi secer, satir burada acilir
               ve kisiye ozel kod (TCH-4582-XXXX) o an uretilir.          --- */
        if (it.tur === 'ogretmen' || !it.lId) {
            var sec = document.getElementById('ohSinifSec_' + it._id);
            var deg = secimDeg || (sec && sec.value) || '';          /* secimDeg: yönetici onayı (05.11.2026) */
            if (!deg) {
                if (!toplu) OH.bilgi('\u00d6nce \u00f6\u011frencinin eklenece\u011fi seviye/s\u0131n\u0131f\u0131 se\u00e7.');
                return Promise.resolve(false);
            }
            var pr = deg.split('|||'), nlId = pr[0], ncId = pr[1], ncls = null;
            try { ncls = d.levels[nlId].classes[ncId]; } catch (e) { ncls = null; }
            if (!ncls) {
                if (!toplu) OH.bilgi('Se\u00e7ilen s\u0131n\u0131f bulunamad\u0131.');
                return Promise.resolve(false);
            }
            sonSinifYaz(deg);   /* bir sonraki istekte hazir secili gelsin */
            if (!Array.isArray(ncls.students)) ncls.students = [];

            var tKod = kodDuzelt(OH.ogretmenKodu() || 'TCH');
            var yeniKod = tKod + '-' + rastgeleParca();
            var yeniSatir = {
                name: it.ad || it.email || '\u00d6\u011frenci',
                loginCode: yeniKod,
                hw: [], ex: [], history: [], personalMissions: [],
                skills: { 'Konu\u015fma': 5, 'Yazma': 5, 'Okuma': 5, 'Vezin': 5, 'S\u00f6zl\u00fck': 5, 'Terc\u00fcme': 5 },
                notes: ''
            };
            /* SINIF TAZELİĞİ (08.11.2026): öğrenci bu sınıfta aynı hesapla zaten duruyorsa ikinci satır açılmaz */
            var varOlan = -1;
            ncls.students.forEach(function (s, i) {
                if (varOlan < 0 && s && s.hesapUid && String(s.hesapUid) === String(ogrUid)) varOlan = i;
            });
            if (varOlan >= 0) {
                satir = ncls.students[varOlan];
                if (!satir.loginCode) satir.loginCode = yeniKod;
                it.sIdx = varOlan;
                it.kod = String(satir.loginCode).trim().toUpperCase();
            } else {
                ncls.students.push(yeniSatir);
                satir = yeniSatir;
                it.sIdx = ncls.students.length - 1;
                it.kod = yeniKod;
            }
            it.lId = nlId; it.cId = ncId;
            it.seviyeAd = (d.levels[nlId] && d.levels[nlId].name) || nlId;
            it.sinifAd = (ncls.name || ncId);
            it.tur = 'ogrenci';
        } else {
            try { satir = d.levels[it.lId].classes[it.cId].students[it.sIdx]; } catch (e) { satir = null; }
        }

        /* Koordinat kaymissa kodla yeniden bul (ogrenci silinip eklenmis olabilir). */
        if (!satir || (satir.loginCode || '').toUpperCase() !== (it.kod || '').toUpperCase()) {
            var bulundu = null;
            try {
                Object.keys(d.levels).forEach(function (lId) {
                    var lvl = d.levels[lId];
                    if (!lvl || !lvl.classes || bulundu) return;
                    Object.keys(lvl.classes).forEach(function (cId) {
                        if (bulundu) return;
                        var ogr = (lvl.classes[cId].students) || [];
                        for (var i = 0; i < ogr.length; i++) {
                            if ((ogr[i].loginCode || '').toUpperCase() === (it.kod || '').toUpperCase()) {
                                bulundu = { s: ogr[i], lId: lId, cId: cId, sIdx: i };
                                return;
                            }
                        }
                    });
                });
            } catch (e) { }
            if (!bulundu) {
                if (!toplu) OH.bilgi('Bu koda ait öğrenci satırı listenizde bulunamadı. Öğrenci silinmiş olabilir.');
                return Promise.resolve(false);
            }
            satir = bulundu.s; it.lId = bulundu.lId; it.cId = bulundu.cId; it.sIdx = bulundu.sIdx;
        }

        satir.hesapUid = ogrUid;
        satir.hesapEmail = it.email || '';
        satir.hesapT = Date.now();     /* en son onaylanan satır hesabın asıl satırıdır (SINIF TAZELİĞİ, 08.11.2026) */
        /* bağa yazılacak adlar satırın ŞU ANKİ yerinden: kişisel kodla gelen istekte satır kaymış olabilir,
           istekteki adlar davetin yazıldığı günden kalmadır (SINIF TAZELİĞİ, 08.11.2026) */
        try {
            var yerLv = d.levels[it.lId], yerCl = yerLv.classes[it.cId];
            it.seviyeAd = String(yerLv.name || it.lId);
            it.sinifAd = String(yerCl.name || it.cId);
        } catch (e) { }
        if (typeof save === 'function') save();

        var tAdO = '';
        try { tAdO = (typeof appState !== 'undefined' && appState.currentUserName) ? appState.currentUserName : ''; } catch (e) { }
        if (!tAdO || tAdO === 'Belirtilmedi') tAdO = (u.email || '\u00d6\u011fretmen');

        var yaz = [
            D.collection(C_BAG).doc(bagKimlik).set(bagEk({
                durum: 'onayli', lId: it.lId, cId: it.cId, sIdx: it.sIdx,
                kod: it.kod, tur: 'ogrenci',
                seviyeAd: it.seviyeAd || '', sinifAd: it.sinifAd || '',
                onayTarih: zamanDamga()
            }, ogrUid), { merge: true }),
            /* TAM alanlarla yaziyoruz: davet dokumani yeni olusuyorsa
               kurallar "create" icin ogretmenUid alanini zorunlu kilar. */
            D.collection(C_DAVET).doc(it.kod).set({
                kod: it.kod,
                ogretmenUid: u.uid,
                ogretmenAd: tAdO,
                ogretmenKod: kodDuzelt(OH.ogretmenKodu() || ''),
                lId: it.lId, cId: it.cId, sIdx: it.sIdx,
                ad: satir.name || '',
                seviyeAd: it.seviyeAd || '',
                sinifAd: it.sinifAd || '',
                kullanildi: true, ogrenciUid: ogrUid, guncelleme: Date.now()
            }, { merge: true })
        ];
        return Promise.all(yaz).then(function () {
            return OH.ozetleriYaz();
        }).then(function () {
            OH.istekCiz();
            if (!toplu) {
                OH.mujde((satir.name || 'Öğrenci') + ' · ' + (it.sinifAd || '') +
                         ' sınıfına bağlandı. Kodu: ' + (it.kod || ''));
            }
            return true;
        }).catch(function (e) {
            if (!toplu) OH.bilgi('Onay kaydedilemedi: ' + (e && (e.message || e.code)));
            return false;
        });
    };

    /* Kisa, kendiliginden sonen yesil bildirim (onay sonrasi). */
    OH.mujde = function (m) {
        var t = document.getElementById('ohMujde');
        if (!t) {
            t = document.createElement('div');
            t.id = 'ohMujde';
            t.setAttribute('style',
                'position:fixed; left:50%; bottom:26px; transform:translateX(-50%) translateY(14px);' +
                'z-index:2147483001; max-width:min(520px,92vw); padding:12px 18px; border-radius:12px;' +
                'background:linear-gradient(135deg,#20C997,#16A085); color:#fff; font-family:inherit;' +
                'font-size:.92rem; font-weight:700; box-shadow:0 10px 28px rgba(22,160,133,.35);' +
                'opacity:0; transition:opacity .25s ease, transform .25s ease; pointer-events:none;');
            document.body.appendChild(t);
        }
        t.textContent = m;
        requestAnimationFrame(function () {
            t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(0)';
        });
        clearTimeout(OH._mujdeSaat);
        OH._mujdeSaat = setTimeout(function () {
            t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(14px)';
        }, 3400);
    };

    /* bagKimlik: belgenin kimligi (bkz. istekOnayla). */
    OH.istekReddet = function (bagKimlik) {
        var D = veri();
        if (!D) return;
        var devam = function () {
            D.collection(C_BAG).doc(bagKimlik).set({ durum: 'red', onayTarih: zamanDamga() }, { merge: true })
                .then(function () { OH.istekCiz(); })
                .catch(function (e) { alert('İşlem yapılamadı: ' + (e && (e.message || e.code))); });
        };
        /* Site tasarimli onay penceresi (listelerim.js yuklu degilse ham confirm) */
        if (typeof window.llOnay === 'function') window.llOnay('Bu isteği reddetmek istediğinize emin misiniz?', devam, { evet: 'Reddet' });
        else if (confirm('Bu isteği reddetmek istediğinize emin misiniz?')) devam();
    };

    /* ================================================================ 4. OGRETMEN: UZAKTAN GELEN OGRENCI MESAJLARI */

    OH._msgAbone = null;

    OH.mesajlariDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        if (OH._msgAbone) { try { OH._msgAbone(); } catch (e) { } OH._msgAbone = null; }
        try {
            OH._msgAbone = D.collection(C_MSG)
                .where('ogretmenUid', '==', u.uid)
                .where('islendi', '==', false)
                .onSnapshot(function (snap) {
                    if (snap.empty) return;
                    var d = (typeof data !== 'undefined' && data) ? data : null;
                    if (!d) return;
                    if (!Array.isArray(d.mesajlar)) d.mesajlar = [];
                    var eklendi = 0, kapat = [];
                    snap.forEach(function (doc) {
                        var v = doc.data() || {};
                        var K = v.lId + '|' + v.cId + '|' + v.sIdx;
                        /* Ayni mesaj iki kez islenmesin */
                        var varMi = d.mesajlar.some(function (m) { return m.id === 'B' + doc.id; });
                        if (!varMi) {
                            var t = new Date(v.ts || Date.now());
                            d.mesajlar.push({
                                id: 'B' + doc.id,
                                kapsam: { tur: 'ogrenci', lId: v.lId, cId: v.cId, si: v.sIdx },
                                etiket: 'Öğrenciden mesaj',
                                baslik: '',
                                metin: String(v.metin || '').slice(0, 1000),
                                ts: v.ts || Date.now(),
                                tarih: v.tarih || tarihYaz(t),
                                gonderen: 'ogrenci',
                                ad: v.ad || 'Öğrenci',
                                ozel: true,
                                ogretmenOkudu: false,
                                hedef: [K],
                                okuyan: [K],
                                cevaplar: []
                            });
                            eklendi++;
                        }
                        kapat.push(doc.ref.set({ islendi: true }, { merge: true }));
                    });
                    if (eklendi && typeof save === 'function') save();
                    if (eklendi) {
                        try { if (typeof imCiz === 'function') imCiz(); } catch (e) { }
                        try { if (typeof duyuruSayacGuncelle === 'function') duyuruSayacGuncelle(); } catch (e) { }
                    }
                    Promise.all(kapat).catch(function () { });
                }, function (e) { console.warn('OH mesaj dinleyici:', e && (e.code || e.message)); });
        } catch (e) { console.warn('OH mesaj dinleyici kurulamadi', e); }
    };

    /* ================================================================ 5. OGRENCI: KOD GIRME EKRANI */

    function kodKatman() {
        var k = document.getElementById('ohKodModal');
        if (k) return k;
        k = document.createElement('div');
        k.id = 'ohKodModal';
        k.setAttribute('style',
            'display:none; position:fixed; inset:0; z-index:10060; background:rgba(0,0,0,.6);' +
            'backdrop-filter:blur(5px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML =
            '<div style="background:#fff; width:100%; max-width:470px; border-radius:20px; overflow:hidden;' +
            'box-shadow:0 18px 46px rgba(0,0,0,.4);">' +
            '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff;' +
            'padding:16px 20px; display:flex; align-items:center; justify-content:space-between;">' +
            '<strong style="font-size:1.05rem;">Sınıfıma Katıl</strong>' +
            '<span id="ohKodKapat" style="cursor:pointer; font-size:26px; line-height:1;">&times;</span></div>' +
            '<div id="ohKodGovde" style="padding:20px; background:#FFF8F2;"></div></div>';
        document.body.appendChild(k);
        k.querySelector('#ohKodKapat').onclick = function () { OH.kodModalKapat(); };
        return k;
    }

    OH.kodModalAc = function () {
        var k = kodKatman();
        OH.kodCiz();
        k.style.display = 'flex';
    };
    OH.kodModalKapat = function () {
        var k = document.getElementById('ohKodModal');
        if (k) k.style.display = 'none';
        OH._ekleKipi = false;          /* pencere kapaninca kip sifirlanir */
    };

    /* BASKA BIR OGRETMENE KATIL.
       Bagli bir ogrencide kod penceresi normalde "Hesabin bagli" der ve
       giris kutusunu gostermez; bu kip o erken donusu atlar.            */
    OH._ekleKipi = false;
    OH.baskaOgretmenEkle = function () {
        OH._ekleKipi = true;
        OH.kodModalAc();
    };

    OH.kodCiz = function (mesaj, hataMi) {
        var g = document.getElementById('ohKodGovde');
        if (!g) return;

        if (!OH.epostaGirisiVar()) {
            g.innerHTML =
                '<p style="margin:0 0 14px; color:#6B4A38; line-height:1.6;">Öğretmeninin sınıfına katılmak için ' +
                'önce <b>e-posta ile giriş</b> yapmalısın. E-posta ile giriş yapmadan mesaj gönderemezsin.</p>' +
                '<button type="button" onclick="OH.kodModalKapat(); if(typeof showLoginModal===\'function\') showLoginModal();" ' +
                'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer; font-family:inherit;' +
                'font-weight:700; color:#fff; background:linear-gradient(135deg,#20C997,#16A085);">Giriş Yap / Kayıt Ol</button>';
            return;
        }

        /* EKLEME KIPI: ogrenci zaten bagli olsa da kod kutusu gosterilir. */
        if (OH._ekleKipi) {
            var mevcut = OH.onayliBaglar().map(function (x) {
                return esc(x.ogretmenAd || '\u00d6\u011fretmen');
            }).join(', ');
            g.innerHTML =
                '<p style="margin:0 0 6px; color:#6B4A38; line-height:1.6;">' +
                (mevcut ? '\u015eu an <b>' + mevcut + '</b> ile \u00e7al\u0131\u015f\u0131yorsun. ' : '') +
                'Ba\u015fka bir \u00f6\u011fretmenin sana verdi\u011fi kodu buraya gir; o \u00f6\u011fretmene de ' +
                'kat\u0131l\u0131m iste\u011fi gider. <b>Eski \u00f6\u011fretmenin ve s\u0131n\u0131f\u0131n aynen kal\u0131r.</b></p>' +
                '<p style="margin:0 0 14px; color:#A6836E; font-size:.82rem;">\u0130ki kod da ge\u00e7erlidir: sana \u00f6zel kod ' +
                '(\u00f6rn. <b>TCH-4582-X8B2</b>) ya da \u00f6\u011fretmeninin kodu (\u00f6rn. <b>TCH-4582</b>).</p>' +
                '<input type="text" id="ohKodGiris" maxlength="40" placeholder="YEN\u0130 \u00d6\u011eRETMEN KODU" autocomplete="off" ' +
                'style="width:100%; box-sizing:border-box; padding:14px; border:1px solid #E8A87C; border-radius:12px;' +
                'font-family:inherit; font-size:1.05rem; letter-spacing:1px; text-transform:uppercase; text-align:center;' +
                'color:#B34700; background:#fff;">' +
                '<p id="ohKodNot" style="min-height:18px; margin:9px 0; font-size:.85rem; color:' +
                (hataMi ? '#E74C3C' : '#16A085') + ';">' + esc(mesaj || '') + '</p>' +
                '<button type="button" id="ohKodTus" onclick="OH.kodGonder()" ' +
                'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer; font-family:inherit;' +
                'font-weight:700; font-size:1rem; color:#fff;' +
                'background:linear-gradient(135deg,#20C997,#16A085);">\u0130stek G\u00f6nder</button>';
            var gr = document.getElementById('ohKodGiris');
            if (gr) setTimeout(function () { try { gr.focus(); } catch (e) { } }, 60);
            return;
        }

        if (OH.bagliMi()) {
            g.innerHTML =
                '<div style="text-align:center; padding:10px 0 4px;">' + ikon('onay', 'lli-xxl') + '</div>' +
                '<p style="margin:12px 0 6px; text-align:center; color:#16A085; font-size:1.05rem;">Hesabın bağlı.</p>' +
                '<p style="margin:0 0 16px; text-align:center; color:#6B4A38; font-size:.9rem;">' +
                esc(OH.bag.seviyeAd || '') + (OH.bag.sinifAd ? ' / ' + esc(OH.bag.sinifAd) : '') +
                '<br>Öğretmenin: ' + esc(OH.bag.ogretmenAd || '') + '</p>' +
                '<p style="margin:0 0 14px; text-align:center; color:#A6836E; font-size:.83rem;">Bundan sonra sadece ' +
                'e-posta ile giriş yapman yeterli; kod bir daha sorulmaz.</p>' +
                '<button type="button" onclick="OH.baskaOgretmenEkle()" ' +
                'style="width:100%; padding:12px; border:1px solid #F0DACA; border-radius:12px; cursor:pointer;' +
                'font-family:inherit; font-weight:700; color:#B34700; background:#FFF6EC;">' +
                '+ Başka bir öğretmene de katıl</button>';
            return;
        }

        /* Sinif ARSIVDE: ogretmen geri yukleyince otomatik baglanir. */
        if (OH.bag && OH.bag.durum === 'arsiv') {
            g.innerHTML =
                '<div style="text-align:center; padding:10px 0 4px; font-size:2rem;">🗄</div>' +
                '<p style="margin:12px 0 6px; text-align:center; color:#B34700; font-size:1.05rem;">Sınıfın arşive kaldırıldı</p>' +
                '<p style="margin:0 0 6px; text-align:center; color:#6B4A38; font-size:.9rem;">Öğretmenin ' +
                esc(OH.bag.ogretmenAd || '') + ' sınıfını arşive aldı. Sınıf geri yüklendiğinde hesabın ' +
                'kendiliğinden yeniden bağlanır; bir şey yapman gerekmez.</p>' +
                '<p style="margin:14px 0 0; text-align:center; color:#A6836E; font-size:.82rem;">Kodun: ' +
                esc(OH.bag.kod || '') + '</p>';
            return;
        }

        if (OH.bekliyorMu()) {
            g.innerHTML =
                '<div style="text-align:center; padding:10px 0 4px;">' + ikon('bekle', 'lli-xxl') + '</div>' +
                '<p style="margin:12px 0 6px; text-align:center; color:#B34700; font-size:1.05rem;">Onay bekleniyor</p>' +
                '<p style="margin:0 0 6px; text-align:center; color:#6B4A38; font-size:.9rem;">İsteğin ' +
                esc(OH.bag.ogretmenAd || 'öğretmenine') + ' iletildi. Onaylandığında sınıfın açılır.</p>' +
                /* SINIF SEÇİMİ (05.11.2026): seçilen sınıf, yönetici onayı */
                (OH.bag.onerilenAd && OH.oneriGecerli(OH.bag)
                    ? '<p style="margin:0 0 6px; text-align:center; color:#9C3B0C; font-size:.88rem;">Seçtiğin sınıf: <b>' +
                      esc(OH.bag.onerilenAd) + '</b>' + (OH.bag.onerenOgrenci ? ' — öğretmenin onaylarken değiştirebilir.' : '') + '</p>'
                    : '') +
                (OH.yoneticiOnayGecerli(OH.bag)
                    ? '<p style="margin:0 0 6px; text-align:center; color:#1E8449; font-size:.88rem;">✅ Yönetici onayladı; öğretmenin siteye girince sınıfın açılır.</p>'
                    : '') +
                '<p style="margin:14px 0 0; text-align:center; color:#A6836E; font-size:.82rem;">Kod: ' +
                esc(OH.bag.kod || '') + '</p>';
            return;
        }

        /* Sinif SILINMISSE: eski bag 'kopuk' — ogrenci hala ogrencidir,
           yeni (veya ayni) kodla yeniden baglanabilir. */
        var kopukNot = (OH.bag && OH.bag.durum === 'kopuk')
            ? '<div style="margin:0 0 12px; padding:10px 12px; background:#FDEDEC; border:1px solid #F5B7B1;' +
              'border-radius:10px; color:#943126; font-size:.85rem; line-height:1.5;">⚠️ Önceki sınıfın öğretmenin ' +
              'tarafından kaldırıldı. Öğrenciliğin ve geçmiş sonuçların duruyor; öğretmenin seni yeni sınıfa ' +
              'ekleyince aynı kodla ya da vereceği yeni kodla tekrar bağlanabilirsin.</div>'
            : '';
        g.innerHTML = kopukNot +
            '<p style="margin:0 0 6px; color:#6B4A38; line-height:1.6;">Öğretmeninin sana verdiği kodu buraya ' +
            '<b>bir kez</b> gir. Öğretmenin onayladıktan sonra bu kod bir daha sorulmaz; ' +
            'her zaman e-posta ile giriş yaparsın.</p>' +
            '<p style="margin:0 0 14px; color:#A6836E; font-size:.82rem;">İki kod da geçerlidir: sana özel kod ' +
            '(örn. <b>TCH-4582-X8B2</b>) ya da öğretmeninin kodu (örn. <b>TCH-4582</b>).</p>' +
            '<input type="text" id="ohKodGiris" maxlength="40" placeholder="ÖĞRETMEN KODUN" autocomplete="off" ' +
            'style="width:100%; box-sizing:border-box; padding:14px; border:1px solid #E8A87C; border-radius:12px;' +
            'font-family:inherit; font-size:1.05rem; letter-spacing:1px; text-transform:uppercase; text-align:center;' +
            'color:#B34700; background:#fff;">' +
            '<p id="ohKodNot" style="min-height:18px; margin:9px 0; font-size:.85rem; color:' +
            (hataMi ? '#E74C3C' : '#16A085') + ';">' + esc(mesaj || '') + '</p>' +
            '<button type="button" id="ohKodTus" ' +
            'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer; font-family:inherit;' +
            'font-weight:700; font-size:1rem; color:#fff;' +
            'background:linear-gradient(135deg,#F39C12,#D84315);">İstek Gönder</button>';

        var inp = document.getElementById('ohKodGiris');
        var tus = document.getElementById('ohKodTus');
        if (tus) tus.onclick = function () { OH.kodGonder(); };
        if (inp) {
            inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); OH.kodGonder(); } };
            setTimeout(function () { try { inp.focus(); } catch (e) { } }, 60);
        }
    };

    /* Cekirdek: verilen kodla ogretmene istek gonderir. ARAYUZDEN BAGIMSIZ;
       hem kod penceresi (kodGonder) hem kayit formundan kalan bekleyen kod
       (bekleyenKoduIsle) bunu kullanir.
       Donen deger: { ok:true }  ya da  { ok:false, mesaj:'...' }            */
    OH.kodIstekGonder = function (hamKod, secim) {
        var u = oturum(), D = veri();
        if (!u || !D) return Promise.resolve({ ok: false, mesaj: 'Ba\u011flant\u0131 kurulamad\u0131. Sayfay\u0131 yenileyip tekrar dene.' });
        var kod = kodDuzelt(hamKod);
        if (!kod) return Promise.resolve({ ok: false, mesaj: 'L\u00fctfen kodunu yaz.' });

        var ara = function (k) { return D.collection(C_DAVET).doc(k).get(); };

        return ara(kod).then(function (doc) {
            /* Kisisel kod bulunamadiysa OGRETMEN KODUNU dene: ogrenci
               "TCH-4582-X8B2" yerine yalnizca "TCH-4582" yazmis olabilir. */
            if (doc.exists) return doc;
            var tk = ogretmenKisim(kod);
            if (tk && tk !== kod) return ara(tk);
            return doc;
        }).then(function (doc) {
            if (!doc || !doc.exists) {
                return { ok: false, mesaj: ogretmenKoduMu(kod)
                    ? 'Bu \u00f6\u011fretmen kodu hen\u00fcz sistemde kay\u0131tl\u0131 de\u011fil. \u00d6\u011fretmeninin siteye bir kez giri\u015f yapmas\u0131 yeterli, sonra tekrar dene.'
                    : 'Bu kod bulunamad\u0131. \u00d6\u011fretmeninin kodunu da yazabilirsin (\u00f6rn. TCH-4582).' };
            }
            var v = doc.data() || {};
            var gercekKod = kodDuzelt(v.kod || doc.id);

            /* COKLU OGRETMEN: baska bir ogretmene istek gondermek serbesttir;
               yalniz AYNI ogretmene ikinci kez gonderilmez.                */
            var oncekiBag = OH.ogretmeneBag(v.ogretmenUid);
            if (oncekiBag && oncekiBag.durum === 'onayli') {
                return { ok: false, mesaj: 'Zaten ' +
                    ((oncekiBag.ogretmenAd || v.ogretmenAd || 'bu \u00f6\u011fretmenin')) +
                    ' s\u0131n\u0131f\u0131ndas\u0131n. Ba\u015fka bir \u00f6\u011fretmenin kodunu girebilirsin.' };
            }
            if (oncekiBag && oncekiBag.durum === 'bekliyor') {
                return { ok: false, mesaj: 'Bu \u00f6\u011fretmene g\u00f6nderdi\u011fin istek zaten onay bekliyor.' };
            }
            /* Ogretmen kodu daveti YA "tur" alanindan YA DA koordinat
               yoklugundan anlasilir: lId'siz bir davete koordinat yazilmaz
               (undefined alan Firestore'da gecersizdir).                    */
            var ogretmenKoduIle = (v.tur === 'ogretmen') || (v.lId == null);

            if (!ogretmenKoduIle && v.kullanildi && v.ogrenciUid && v.ogrenciUid !== u.uid) {
                return { ok: false, mesaj: 'Bu kod daha \u00f6nce ba\u015fka bir hesaba ba\u011flanm\u0131\u015f.' };
            }

            /* SINIF SEÇİMİ (05.11.2026): öğretmen kodu daveti sınıf listesi taşıyorsa ve öğrenci henüz
               seçmediyse (secim === undefined) önce sınıf sorulur. secim: 'lId|||cId' ya da '' (öğretmen seçsin). */
            var siniflar = (ogretmenKoduIle && Array.isArray(v.siniflar))
                ? v.siniflar.filter(function (c) { return c && c.lId && c.cId; }) : [];
            if (ogretmenKoduIle && siniflar.length && secim === undefined) {
                return { ok: false, sinifSec: { kod: gercekKod, ham: hamKod, ogretmenAd: v.ogretmenAd || '', siniflar: siniflar } };
            }
            var secilen = null;
            if (ogretmenKoduIle && secim) {
                secilen = siniflar.filter(function (c) { return c.lId + '|||' + c.cId === secim; })[0] || null;
            }

            var ad = '';
            try { ad = (typeof appState !== 'undefined' && appState.currentUserName) ? appState.currentUserName : ''; } catch (e) { }
            if (!ad || ad === 'Belirtilmedi' || ad === '\u00d6\u011frenci') ad = v.ad || (u.email || '');

            var kayit = {
                uid: u.uid,
                email: u.email || '',
                ad: ad,
                kod: gercekKod,
                tur: ogretmenKoduIle ? 'ogretmen' : 'ogrenci',
                ogretmenUid: v.ogretmenUid,
                ogretmenAd: v.ogretmenAd || '',
                seviyeAd: v.seviyeAd || '',
                sinifAd: v.sinifAd || '',
                durum: 'bekliyor',
                istekTarih: zamanDamga()
            };
            /* Ogretmen kodunda koordinat yoktur; undefined yazmak Firestore'da hatadir. */
            if (!ogretmenKoduIle) { kayit.lId = v.lId; kayit.cId = v.cId; kayit.sIdx = v.sIdx; }
            /* öğrencinin seçtiği sınıf: ÖNERİ (satırı öğretmen açar) — SINIF SEÇİMİ (05.11.2026) */
            if (secilen) {
                kayit.onerilenLId = String(secilen.lId); kayit.onerilenCId = String(secilen.cId);
                kayit.onerilenAd = String(secilen.seviyeAd || secilen.lId) + ' / ' + String(secilen.sinifAd || secilen.cId);
                kayit.onerenOgrenci = true;
            } else {
                /* önceki istekten kalan öneri yeni isteğe taşınmasın (belge merge ile yazılır) — SINIF TAZELİĞİ (08.11.2026) */
                kayit.onerilenLId = ''; kayit.onerilenCId = ''; kayit.onerilenAd = ''; kayit.onerenOgrenci = false;
            }

            /* Kimlik ogrenci+ogretmen cifti: ayni ogrenci baska bir
               ogretmene istek gonderdiginde onceki bag EZILMEZ.          */
            var kimlik = OH.bagId(u.uid, v.ogretmenUid);
            return D.collection(C_BAG).doc(kimlik).set(kayit, { merge: true }).then(function () {
                var yeni = {
                    uid: u.uid, email: u.email || '', ad: ad, kod: gercekKod,
                    tur: kayit.tur,
                    ogretmenUid: v.ogretmenUid, ogretmenAd: v.ogretmenAd || '',
                    lId: kayit.lId, cId: kayit.cId, sIdx: kayit.sIdx,
                    seviyeAd: v.seviyeAd || '', sinifAd: v.sinifAd || '',
                    onerilenLId: kayit.onerilenLId, onerilenCId: kayit.onerilenCId,
                    onerilenAd: kayit.onerilenAd || '', onerenOgrenci: !!kayit.onerenOgrenci,
                    durum: 'bekliyor', _id: kimlik, _eski: false
                };
                OH.baglar = (OH.baglar || []).filter(function (b) {
                    return String(b.ogretmenUid) !== String(v.ogretmenUid);
                });
                OH.baglar.push(yeni);
                /* Onayli bir ogretmen varsa ekran ONDA kalsin; yeni istek
                   onaylanana kadar ogrencinin gordugu sinif degismemeli. */
                if (!OH.onayliBaglar().length) OH.bag = yeni;
                try { bagSonucu(u.uid); } catch (e) { }          /* CANLI BAĞ: bekleyen istek not edilir */
                OH.baglariDinle();
                return { ok: true };
            });
        }).catch(function (e) {
            return { ok: false, mesaj: '\u0130stek g\u00f6nderilemedi: ' + (e && (e.message || e.code)) };
        });
    };

    /* Kod penceresindeki "Istek Gonder" tusu.
       secim (SINIF SEÇİMİ, 05.11.2026): sınıf ekranından 'lId|||cId' ya da '' gelir; ilk basışta
       yoktur — öğretmen kodunun sınıf listesi varsa kodIstekGonder önce sınıf ekranını ister. */
    OH.kodGonder = function (secim) {
        var el = document.getElementById('ohKodGiris');
        var not = document.getElementById('ohKodNot');
        var ham = (el && el.value) || (OH._sinifSec && OH._sinifSec.ham) || '';
        if (not) { not.style.color = '#16A085'; not.textContent = 'Kod kontrol ediliyor\u2026'; }
        var ekleme = OH._ekleKipi;
        OH.kodIstekGonder(ham, secim).then(function (r) {
            if (r && r.sinifSec) { OH.sinifSecCiz(r.sinifSec); return; }
            OH._sinifSec = null;
            if (r && r.ok) {
                OH._ekleKipi = false;
                if (ekleme) {
                    /* Aktif bag hala ESKI ogretmende oldugu icin kodCiz
                       "Hesabin bagli" derdi; ikinci istegin gonderildigini
                       ayrica soylemek gerekiyor. */
                    var g2 = document.getElementById('ohKodGovde');
                    var son = OH.bekleyenBaglar();
                    var sonB = son.length ? son[son.length - 1] : null;
                    var kim = sonB ? (sonB.ogretmenAd || 'öğretmenine') : 'öğretmenine';
                    if (g2) g2.innerHTML =
                        '<div style="text-align:center; padding:10px 0 4px;">' + ikon('bekle', 'lli-xxl') + '</div>' +
                        '<p style="margin:12px 0 6px; text-align:center; color:#B34700; font-size:1.05rem;">İstek gönderildi</p>' +
                        '<p style="margin:0 0 6px; text-align:center; color:#6B4A38; font-size:.9rem;">' +
                        'Katılım isteğin iletildi: <b>' + esc(kim) + '</b>' +
                        (sonB && sonB.onerilenAd ? ' (seçtiğin sınıf: <b>' + esc(sonB.onerilenAd) + '</b>)' : '') +
                        '. Onaylandığında ekranın üstünde iki öğretmen arasında geçiş yapabileceğin bir seçici çıkar.</p>' +
                        '<p style="margin:14px 0 0; text-align:center; color:#A6836E; font-size:.82rem;">' +
                        'Eski öğretmenin ve sınıfın aynen duruyor.</p>';
                } else OH.kodCiz();
                OH.bannerGuncelle();
            }
            else {
                OH.kodCiz((r && r.mesaj) || '\u0130stek g\u00f6nderilemedi.', true);
                var i2 = document.getElementById('ohKodGiris');
                if (i2 && ham && !i2.value) i2.value = ham;          /* yazdığı kod kaybolmasın */
            }
        });
    };

    /* SINIF SEÇME EKRANI (05.11.2026) — yönetici: "bi öğrenci öğretmen kodunu yazıp eşleşmek istediğinde o
       öğretmenin sınıflarından hangi sınıftaysa seçebilsin". Öğretmen kodu çözülünce davetteki sınıf
       listesi burada sorulur; seçim (ya da «öğretmenim seçsin») isteğe eklenir. */
    OH._sinifSec = null;
    OH.sinifSecCiz = function (s, hata) {
        var g = document.getElementById('ohKodGovde');
        if (!g || !s) return;
        OH._sinifSec = s;
        var satir = function (deg, ad, alt) {
            return '<label class="oh-snf" style="display:flex; align-items:center; gap:10px; padding:10px 12px; margin:0 0 7px;' +
                   'border-radius:11px; cursor:pointer; border:1.5px solid #F0DACA; background:#fff;">' +
                   '<input type="radio" name="ohSinif" value="' + esc(deg) + '" onchange="OH.sinifSecIsaretle()" ' +
                   'style="width:18px; height:18px; margin:0; flex:none; accent-color:#D84315;">' +
                   '<span style="flex:1; min-width:0;"><b style="display:block; color:#9C3B0C; font-size:.95rem;">' + esc(ad) + '</b>' +
                   (alt ? '<span style="font-size:.78rem; color:#A6836E;">' + esc(alt) + '</span>' : '') + '</span></label>';
        };
        g.innerHTML =
            '<p style="margin:0 0 4px; color:#6B4A38; line-height:1.6;">\u00d6\u011fretmenin: <b>' + esc(s.ogretmenAd || '\u00d6\u011fretmen') + '</b> ' +
            '<span style="color:#A6836E; font-size:.82rem;">(' + esc(s.kod || '') + ')</span></p>' +
            '<p style="margin:0 0 12px; color:#9C3B0C; font-weight:700; font-size:1.02rem;">Hangi s\u0131n\u0131ftas\u0131n?</p>' +
            '<div id="ohSinifListe" style="max-height:46vh; overflow-y:auto; margin:0 0 4px;">' +
            s.siniflar.map(function (c) {
                return satir(c.lId + '|||' + c.cId, String(c.seviyeAd || c.lId) + ' / ' + String(c.sinifAd || c.cId), '');
            }).join('') +
            satir('', 'Bilmiyorum \u2014 \u00f6\u011fretmenim se\u00e7sin', '\u0130ste\u011fin s\u0131n\u0131fs\u0131z gider; \u00f6\u011fretmenin onaylarken se\u00e7er.') +
            '</div>' +
            '<p id="ohKodNot" style="min-height:18px; margin:9px 0; font-size:.85rem; color:' + (hata ? '#E74C3C' : '#16A085') + ';">' + esc(hata || '') + '</p>' +
            '<button type="button" id="ohKodTus" onclick="OH.sinifSecGonder()" ' +
            'style="width:100%; padding:13px; border:none; border-radius:12px; cursor:pointer; font-family:inherit;' +
            'font-weight:700; font-size:1rem; color:#fff; background:linear-gradient(135deg,#F39C12,#D84315);">\u0130stek G\u00f6nder</button>' +
            '<button type="button" onclick="OH.sinifSecGeri()" ' +
            'style="width:100%; margin-top:8px; padding:10px; border:1px solid #F0DACA; border-radius:12px; cursor:pointer;' +
            'font-family:inherit; font-weight:700; color:#B34700; background:#fff;">\u2190 Kodu de\u011fi\u015ftir</button>';
    };
    OH.sinifSecIsaretle = function () {
        var L = document.querySelectorAll('#ohSinifListe .oh-snf');
        for (var i = 0; i < L.length; i++) {
            var r = L[i].querySelector('input'), sec = !!(r && r.checked);
            L[i].style.borderColor = sec ? '#E67E22' : '#F0DACA';
            L[i].style.background = sec ? '#FFF1E2' : '#fff';
        }
        var not = document.getElementById('ohKodNot');
        if (not) not.textContent = '';
    };
    OH.sinifSecGonder = function () {
        var r = document.querySelector('#ohSinifListe input[name="ohSinif"]:checked');
        if (!r) {
            var not = document.getElementById('ohKodNot');
            if (not) { not.style.color = '#E74C3C'; not.textContent = '\u00d6nce s\u0131n\u0131f\u0131n\u0131 se\u00e7 (bilmiyorsan son se\u00e7ene\u011fi i\u015faretle).'; }
            return;
        }
        OH.kodGonder(r.value);
    };
    OH.sinifSecGeri = function () {
        var s = OH._sinifSec; OH._sinifSec = null;
        OH.kodCiz();
        var inp = document.getElementById('ohKodGiris');
        if (inp && s) inp.value = s.ham || s.kod || '';
    };

    /* KAYIT FORMUNDA girilen ogretmen kodu (oh_beklenen_kod):
       giris tamamlaninca burada otomatik isleme alinir.
       Basarili da olsa hatali da olsa kod penceresi acilip sonuc gosterilir. */
    OH.bekleyenKoduIsle = function () {
        var kod = '';
        try { kod = localStorage.getItem('oh_beklenen_kod') || ''; } catch (e) { }
        if (!kod) return;
        if (ogretmenMi() || !OH.epostaGirisiVar()) return;
        /* Ogrenci zaten bir ogretmene bagli olsa bile bekleyen kod islenir:
           kod BASKA bir ogretmene ait olabilir. Ayni ogretmenin kodu ise
           kodIstekGonder zaten kibarca reddeder. */
        OH.kodIstekGonder(kod).then(function (r) {
            try { localStorage.removeItem('oh_beklenen_kod'); } catch (e) { }
            OH.bannerGuncelle();
            OH.kodModalAc();
            if (r && r.sinifSec) { OH.sinifSecCiz(r.sinifSec); return; }     /* SINIF SEÇİMİ (05.11.2026) */
            if (!(r && r.ok)) OH.kodCiz((r && r.mesaj) || '\u0130stek g\u00f6nderilemedi.', true);
        });
    };

    /* ================================================================ 6. OGRENCI: VERI KURULUMU (AYNA) */

    OH._ozetAbone = null;

    /* Onayli ogrenci icin, listelerim.js'in bekledigi bicimde YEREL bir veri
       iskeleti kurar. Boylece mevcut ogrenci ekranlari (mesaj kutusu, rozet)
       hicbir degisiklik olmadan calisir. */
    OH.ogrenciVeriKur = function (ozet) {
        if (!OH.bag || !ozet) return;
        OH.sonOzet = ozet;   /* profil not ozeti (gorev.js) buradan okur */
        /* SINIF TAZELİĞİ (08.11.2026): ayna kayıt öğretmenin her kaydında öğrencinin GÜNCEL satırıyla yazılır;
           bağ belgesi eskimiş olabilir (öğretmen taşıdı, sınıfın adını değiştirdi). Aynı öğretmenin kaydıysa
           sınıf bilgisi buradan alınır: «Sınıfım», mesajlar ve bağlantı ekranı güncel sınıfı gösterir. */
        if (ozet.ogretmenUid && String(ozet.ogretmenUid) === String(OH.bag.ogretmenUid || '')) {
            var oncekiYer = [OH.bag.lId, OH.bag.cId, OH.bag.sIdx, OH.bag.seviyeAd, OH.bag.sinifAd].join('|');
            if (ozet.lId != null && ozet.lId !== '' && ozet.cId != null && ozet.cId !== '') {
                OH.bag.lId = String(ozet.lId); OH.bag.cId = String(ozet.cId);
                if (typeof ozet.sIdx === 'number' && ozet.sIdx >= 0) OH.bag.sIdx = ozet.sIdx;
            }
            if (ozet.seviyeAd) OH.bag.seviyeAd = String(ozet.seviyeAd);
            if (ozet.sinifAd) OH.bag.sinifAd = String(ozet.sinifAd);
            if (oncekiYer !== [OH.bag.lId, OH.bag.cId, OH.bag.sIdx, OH.bag.seviyeAd, OH.bag.sinifAd].join('|'))
                setTimeout(function () { try { OH.bannerGuncelle(); } catch (e) { } }, 0);
        }
        var lId = OH.bag.lId, cId = OH.bag.cId, si = OH.bag.sIdx;
        var ogrenciler = [];
        for (var i = 0; i < si; i++) ogrenciler.push({ name: '', loginCode: '', hw: [], ex: [], skills: {}, notes: '' });
        ogrenciler.push({
            name: ozet.ad || OH.bag.ad || 'Öğrenci',
            loginCode: OH.bag.kod || '',
            hw: ozet.odev || [],
            ex: ozet.sinav || [],
            hwD: ozet.odevD || {},
            exD: ozet.sinavD || {},
            behLog: ozet.behLog || [],
            skills: ozet.beceri || {},
            personalMissions: ozet.gorevler || [],
            history: [],
            notes: '',
            hesapUid: OH.bag.uid
        });

        var yeni = { levels: {}, levelOrder: [lId], mesajlar: (ozet.mesajlar || []) };
        yeni.levels[lId] = {
            name: ozet.seviyeAd || OH.bag.seviyeAd || '',
            classes: {},
            planText: {},
            config: (ozet.konfig ? {
                hw: ozet.konfig.hw || [], ex: ozet.konfig.ex || [],
                donemler: ozet.konfig.donemler || ['1. Dönem'],
                aktifDonem: parseInt(ozet.konfig.aktifDonem) || 0,
                beh: ozet.konfig.beh || null
            } : { hw: [], ex: [] })
        };
        yeni.levels[lId].classes[cId] = {
            name: ozet.sinifAd || OH.bag.sinifAd || '',
            students: ogrenciler
        };

        try {
            localStorage.setItem('schoolData', JSON.stringify(yeni));
            if (typeof loadDataFromLocal === 'function') loadDataFromLocal();
        } catch (e) { console.warn('OH veri kurulumu', e); }

        try {
            localStorage.setItem('logged_student', JSON.stringify({
                lId: lId, cId: cId, sIdx: si,
                name: ozet.ad || OH.bag.ad || 'Öğrenci',
                role: 'student',
                uid: OH.bag.uid,
                bulut: true
            }));
        } catch (e) { }

        try { if (typeof renderStudentDashboardContent === 'function') renderStudentDashboardContent(); } catch (e) { }
        try { if (typeof ogrMesajCiz === 'function' && document.getElementById('ogrMesajGovde')) ogrMesajCiz(); } catch (e) { }
        /* Profil aciksa not ozeti (Genel Sonuclarim) tazelensin */
        try { if (window.GV && GV.profilKartiGuncelle) GV.profilKartiGuncelle(); } catch (e) { }
    };

    OH.ozetiDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !OH.bagliMi()) return;
        if (OH._ozetAbone) { try { OH._ozetAbone(); } catch (e) { } OH._ozetAbone = null; }
        var ogt = OH.bag.ogretmenUid;
        var yeniKimlik = OH.ozetId(u.uid, ogt);
        /* AKTIF ogretmenin ayna kaydi dinlenir. Ogretmen henuz yeni kimlikle
           kaydetmediyse eski tek kimlikli belgeye duseriz; ogretmen bir kez
           kaydettiginde yeni belge olusur ve dinleyici ona gecer. */
        var kur = function (kimlik) {
            OH._ozetAbone = D.collection(C_OZET).doc(kimlik).onSnapshot(function (doc) {
                if (!doc.exists) return;
                var v = doc.data() || {};
                /* Eski belge baska bir ogretmene aitse kullanma. */
                if (v.ogretmenUid && ogt && String(v.ogretmenUid) !== String(ogt)) return;
                OH.ogrenciVeriKur(v);
            }, function (e) { console.warn('OH ozet dinleyici:', e && (e.code || e.message)); });
        };
        try {
            D.collection(C_OZET).doc(yeniKimlik).get().then(function (doc) {
                kur(doc && doc.exists ? yeniKimlik : u.uid);
            }).catch(function () { kur(u.uid); });
        } catch (e) { }
    };

    /* ================================================================ 7. OGRENCI: MESAJ KOPRUSU */

    /* Ogrencinin yazdigi mesaj, ogretmenin cihazinda olmadigi icin dogrudan
       ogretmenin verisine yazilamaz -> ogrenciMesaj koleksiyonuna dusurulur,
       ogretmenin uygulamasi oradan alip kendi listesine ekler. */
    OH.mesajGonder = function (metin) {
        var u = oturum(), D = veri();
        if (!u || !D || !OH.bagliMi()) return false;
        var t = new Date();
        var g = yerelOgrenci() || {};
        try {
            D.collection(C_MSG).add({
                ogretmenUid: OH.bag.ogretmenUid,
                ogrenciUid: u.uid,
                email: u.email || '',
                ad: g.name || OH.bag.ad || 'Öğrenci',
                lId: OH.bag.lId, cId: OH.bag.cId, sIdx: OH.bag.sIdx,
                metin: String(metin || '').slice(0, 1000),
                ts: t.getTime(),
                tarih: tarihYaz(t),
                islendi: false
            }).catch(function (e) { console.warn('OH mesaj gonderilemedi:', e && (e.code || e.message)); });
        } catch (e) { return false; }
        return true;
    };

    /* ================================================================ 8. BANNER (ILETISIM POP-UP) */

    /* Ogretmen adi kisa gosterim (secicide sigsin). */
    function kisaAd(b) {
        var a = String((b && (b.ogretmenAd || b.sinifAd)) || '\u00d6\u011fretmen').trim();
        return a.length > 22 ? a.slice(0, 21) + '\u2026' : a;
    }

    /* OGRETMEN SECICI: ogrenci birden cok ogretmene bagliysa hangisinin
       sinifini gordugunu buradan degistirir. Tek ogretmen varsa secici
       cizilmez — ekran eskisi gibi durur. */
    function seciciHtml() {
        var onayli = OH.seciciBaglar();
        if (onayli.length < 2) return '';
        var h = '<div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">' +
                '<span style="font-size:.78rem; color:#6B4A38; font-weight:700;">\u00d6\u011fretmenin:</span>';
        onayli.forEach(function (b) {
            var secili = OH.bag && String(OH.bag.ogretmenUid) === String(b.ogretmenUid);
            h += '<button type="button" onclick="OH.ogretmenSec(\'' +
                 String(b.ogretmenUid).replace(/'/g, "\\'") + '\')" ' +
                 'style="padding:5px 12px; border-radius:999px; cursor:pointer; font-family:inherit;' +
                 'font-size:.8rem; font-weight:700; border:1px solid ' +
                 (secili ? '#16A085; background:#16A085; color:#fff;' : '#E2CDBC; background:#fff; color:#6B4A38;') +
                 '">' + esc(kisaAd(b)) +
                 (b.sinifAd ? ' <span style="opacity:.75; font-weight:600;">\u00b7 ' + esc(b.sinifAd) + '</span>' : '') +
                 '</button>';
        });
        h += '</div>';
        return h;
    }

    /* ÖĞRETMENLERİM LİSTESİ — tek kaynak.
       Ayni liste iki yerde gorunur: ogrenci panelinde (listelerim.js
       renderStudentDashboardContent) ve ogrenci profilinde (gorev.js
       profilKartiGuncelle). Ikisi de burayi cagirir ki metin, renk ve
       davranis tek yerden degissin.
       Bos dizge donerse cagiran taraf kartini HIC cizmez.
       sec.ekle === false -> "+ Baska ogretmen" tusu cizilmez.           */
    OH.ogretmenlerHtml = function (sec) {
        try {
            sec = sec || {};
            if (ogretmenMi()) return '';
            var onayli = OH.onayliBaglar();
            var bekleyen = OH.bekleyenBaglar();
            if (!onayli.length && !bekleyen.length) return '';

            var aktif = String((OH.bag && OH.bag.ogretmenUid) || '');
            var cokluMu = OH.seciciBaglar().length > 1;
            var satirlar = onayli.map(function (b) {
                var acik = !!b.ogretmenUid && String(b.ogretmenUid) === aktif;
                /* Baska ogretmene GECIS ancak secilebilir birden cok bag
                   varsa anlamlidir; tek ogretmenlide satir sadece bilgi. */
                var gecilir = cokluMu && b.ogretmenUid && !acik;
                return '<div' +
                    (gecilir ? ' onclick="event.stopPropagation(); OH.ogretmenSec(\'' +
                        String(b.ogretmenUid).replace(/'/g, "\\'") + '\')"' : '') +
                    ' style="display:flex; align-items:center; justify-content:space-between; gap:8px;' +
                    'padding:9px 13px; margin-top:8px; border-radius:12px; border:1px solid ' +
                    (acik ? '#16A085; background:#16A085; color:#fff;' : '#F0DACA; background:#fff; color:#6B4A38;') +
                    (gecilir ? ' cursor:pointer;' : '') + '">' +
                    '<span style="font-weight:700; font-size:.92rem;">' + esc(kisaAd(b)) +
                    (b.sinifAd ? '<span style="font-weight:600; opacity:.8;"> · ' + esc(b.sinifAd) + '</span>' : '') +
                    '</span>' +
                    '<span style="font-size:.74rem; opacity:.85; white-space:nowrap;">' +
                    (acik ? 'açık' : (gecilir ? 'geç →' : '')) + '</span></div>';
            }).join('');

            var bekNot = bekleyen.length
                ? '<div style="margin-top:8px; padding:9px 13px; border-radius:12px; background:#FEF5E7;' +
                  'border:1px solid #F5D9A8; color:#B9770E; font-size:.82rem;">' +
                  bekleyen.length + ' katılım isteğin onay bekliyor: ' +
                  /* SINIF SEÇİMİ (05.11.2026): öğretmen + seçilen sınıf */
                  bekleyen.map(function (b) {
                      return '<b>' + esc(kisaAd(b)) + '</b>' + (b.onerilenAd && OH.oneriGecerli(b) ? ' · ' + esc(b.onerilenAd) : '') +
                             (OH.yoneticiOnayGecerli(b) ? ' (yönetici onayladı)' : '');
                  }).join(', ') + '</div>'
                : '';

            var ekleTus = (sec.ekle === false)
                ? ''
                : '<button type="button" onclick="event.stopPropagation(); OH.baskaOgretmenEkle()"' +
                  ' style="width:100%; margin-top:12px; padding:11px; border:1px dashed #E2A879;' +
                  'border-radius:12px; background:#fff; color:#B34700; cursor:pointer;' +
                  'font-family:inherit; font-weight:700; font-size:.9rem;">+ Başka öğretmen</button>';

            var ipucu = cokluMu
                ? '<p style="margin:10px 0 0; font-size:.75rem; color:#A6836E;">' +
                  'Bir öğretmene dokununca onun sınıfı açılır.</p>'
                : '<p style="margin:10px 0 0; font-size:.75rem; color:#A6836E;">' +
                  'Aynı anda birden çok öğretmenin öğrencisi olabilirsin.</p>';

            return satirlar + bekNot + ekleTus + ipucu;
        } catch (e) { return ''; }
    };

    /* Serit her durumda tek yerden cizilir. */
    OH.bannerGuncelle = function () {
        /* Zil de baglara bakiyor (bekleyen istek sayisi); serit ne zaman
           tazeleniyorsa zil de o anda tazelensin — ayri cagri yeri aramaya
           gerek kalmasin. Banner elemani olmasa bile zil guncellenir.   */
        try { OH.rozetGuncelle(); } catch (e) { }
        try {
            var op = document.getElementById('ohOgtModal');
            if (op && op.style.display === 'flex') OH.ogretmenPaneliCiz();
        } catch (e) { }
        var b = document.getElementById('ohBanner');
        if (!b) return;
        if (ogretmenMi() || !OH.epostaGirisiVar()) { b.style.display = 'none'; return; }

        var onayli = OH.onayliBaglar();
        var bekleyen = OH.bekleyenBaglar();
        var kutu = function (renk, kenar, yazi, ic) {
            return '<div style="padding:10px 14px; background:' + renk + '; border-bottom:1px solid ' + kenar +
                   '; color:' + yazi + '; font-size:.86rem; line-height:1.5; display:flex; gap:12px;' +
                   'align-items:center; flex-wrap:wrap;">' + ic + '</div>';
        };
        var katilTus = '<span onclick="OH.baskaOgretmenEkle()" style="cursor:pointer; color:#D84315; font-weight:700;' +
                       'text-decoration:underline; white-space:nowrap;">Ba\u015fka \u00f6\u011fretmene kat\u0131l</span>';

        /* 1) Hic bagi yok -> kod cagrisi (eski davranis) */
        if (!onayli.length && !bekleyen.length) {
            b.style.display = 'block';
            b.innerHTML = kutu('#FFF1E6', '#F3DCC9', '#6B4A38',
                '<span style="flex:1;">\u00d6\u011fretmeninin verdi\u011fi kodu girerek s\u0131n\u0131f\u0131na kat\u0131labilirsin.</span>' +
                '<span onclick="OH.kodModalAc()" style="cursor:pointer; color:#D84315; font-weight:700;' +
                'text-decoration:underline;">Kodu gir</span>');
            return;
        }

        /* 2) Onayli yok ama bekleyen var -> eski bekleme yazisi */
        if (!onayli.length) {
            b.style.display = 'block';
            b.innerHTML = kutu('#FFF1E6', '#F3DCC9', '#B34700',
                '<span style="flex:1;">\u00d6\u011fretmenine g\u00f6nderdi\u011fin kat\u0131l\u0131m iste\u011fi <b>onay bekliyor</b>.</span>' +
                katilTus);
            return;
        }

        /* 3) En az bir onayli bag var. Tek ogretmenliyse serit yalniz
              "baska ogretmene katil" baglantisini tasir; iki ve uzerinde
              secici de cizilir. */
        /* Secici yalniz iki ve uzeri onayli bagda cizilir; tek
           ogretmenlide serit yine kimin sinifinda oldugunu soylesin. */
        var ic = seciciHtml();
        if (!ic) ic = '<span style="font-size:.82rem;">\u00d6\u011fretmenin: <b>' +
                      esc(kisaAd(OH.bag || onayli[0])) + '</b></span>';
        var bekNot = bekleyen.length
            ? '<span style="font-size:.8rem; color:#B34700;">' + bekleyen.length +
              ' istek onay bekliyor</span>' : '';
        b.style.display = 'block';
        b.innerHTML = kutu('#F4FBF8', '#D6EFE6', '#2C6B5B',
            '<span style="flex:1;">' + ic + '</span>' + bekNot + katilTus);
    };

    /* ================================================================ 9. SARMALAMALAR */

    function sarmala() {
        if (OH._kurulum) return;

        /* save() -> davet + ozet yayini */
        if (typeof window.save === 'function' && !window.save._oh) {
            var _save = window.save;
            var yeniSave = function () {
                var r = _save.apply(this, arguments);
                try { OH.kaydetSonrasi(); } catch (e) { }
                return r;
            };
            yeniSave._oh = true;
            window.save = yeniSave;
        }

        /* renderSidebar() -> "Bekleyen Istekler" tusu */
        if (typeof window.renderSidebar === 'function' && !window.renderSidebar._oh) {
            var _rs = window.renderSidebar;
            var yeniRS = function () {
                var r = _rs.apply(this, arguments);
                try { OH.tusYerlestir(); } catch (e) { }
                return r;
            };
            yeniRS._oh = true;
            window.renderSidebar = yeniRS;
        }

        /* ogrenciYeniMesaj() -> buluta da yaz + e-posta zorunlulugu */
        if (typeof window.ogrenciYeniMesaj === 'function' && !window.ogrenciYeniMesaj._oh) {
            var _oym = window.ogrenciYeniMesaj;
            var yeniOYM = function (metin) {
                var g = yerelOgrenci();
                /* Buluta bagli ogrenci: e-posta oturumu sart. */
                if (g && g.bulut) {
                    if (!OH.epostaGirisiVar() || !OH.bagliMi()) {
                        alert('Mesaj göndermek için e-posta ile giriş yapmış ve öğretmenin tarafından onaylanmış olman gerekir.');
                        return false;
                    }
                    OH.mesajGonder(metin);
                }
                return _oym.apply(this, arguments);
            };
            yeniOYM._oh = true;
            window.ogrenciYeniMesaj = yeniOYM;
        }

        /* ogrenciCevapYaz() -> ayni koprü */
        if (typeof window.ogrenciCevapYaz === 'function' && !window.ogrenciCevapYaz._oh) {
            var _ocy = window.ogrenciCevapYaz;
            var yeniOCY = function (id, metin) {
                var g = yerelOgrenci();
                if (g && g.bulut) {
                    if (!OH.epostaGirisiVar() || !OH.bagliMi()) {
                        alert('Mesaj göndermek için e-posta ile giriş yapmış ve öğretmenin tarafından onaylanmış olman gerekir.');
                        return false;
                    }
                    OH.mesajGonder(metin);
                }
                return _ocy.apply(this, arguments);
            };
            yeniOCY._oh = true;
            window.ogrenciCevapYaz = yeniOCY;
        }

        /* openMyMessages() -> banner */
        if (typeof window.openMyMessages === 'function' && !window.openMyMessages._oh) {
            var _omm = window.openMyMessages;
            var yeniOMM = async function () {
                var r = await _omm.apply(this, arguments);
                try { OH.bannerGuncelle(); } catch (e) { }
                return r;
            };
            yeniOMM._oh = true;
            window.openMyMessages = yeniOMM;
        }

        OH._kurulum = true;
    }

    /* ================================================================ 10. ACILIS */

    OH.baglantiyiYukle = function () {
        var u = oturum(), D = veri();
        OH.bag = null; OH.baglar = [];
        if (!u || !D) { OH.bannerGuncelle(); return Promise.resolve(null); }
        if (ogretmenMi()) { OH.bannerGuncelle(); return Promise.resolve(null); }

        /* IKI KAYNAK BIRDEN okunur:
             - uid alanina gore sorgu  -> yeni ({ogr}__{ogt}) ve alani olan
               eski belgelerin hepsi,
             - dogrudan doc(uid)       -> 'uid' alani yazilmamis cok eski
               kayitlar da gozden kacmasin.
           Ayni ogretmene ait iki kayit varsa YENI kimlikli olan kazanir;
           boylece tasima sirasinda ogrenci cift satir gormez.            */
        var okundu = { sorgu: false, eski: false };
        var sorgu = D.collection(C_BAG).where('uid', '==', u.uid).get()
            .then(function (r) { okundu.sorgu = true; return r; })
            .catch(function (e) {
                /* Kurallar henuz yayimlanmadiysa bu sorgu REDDEDILIR;
                   bu "bag yok" demek degildir. */
                console.warn('OH bag sorgusu:', e && (e.code || e.message));
                return { forEach: function () { } };
            });
        var eski = D.collection(C_BAG).doc(u.uid).get()
            .then(function (r) { okundu.eski = true; return r; })
            .catch(function () { return { exists: false }; });

        return Promise.all([sorgu, eski]).then(function (r) {
            var harita = {};       /* ogretmenUid -> bag */
            var koy = function (id, v) {
                if (!v) return;
                v._id = id;
                v._eski = OH.eskiKimlikMi(id, u.uid);
                /* ogretmenUid ALANI OLMAYAN kayit da tutulur.
                   listelerim.js'in bazi yollari baga yalniz
                   {durum, lId, cId, ...} yaziyor; o kayit tek basina
                   olusmussa ogretmenUid tasimaz. Eski kod boyle bir sart
                   aramadigi icin bu ogrenciler bagli gorunuyordu; elemek
                   onlari birden "bagsiz" yapar ve iletisim penceresi
                   ogretmen kutusu yerine yonetici yazismasini acardi.
                   Anahtar olarak belge kimligi kullanilir — cakismaz. */
                var t = v.ogretmenUid ? String(v.ogretmenUid) : ('?' + id);
                var onceki = harita[t];
                /* Yeni kimlikli kayit eskisini ezer. */
                if (!onceki || (onceki._eski && !v._eski)) harita[t] = v;
            };
            r[0].forEach(function (doc) { koy(doc.id, doc.data() || {}); });
            if (r[1] && r[1].exists) koy(u.uid, r[1].data() || {});

            OH.baglar = Object.keys(harita).map(function (k) { return harita[k]; });
            aktifiSec();
            /* BAĞSIZ ÖĞRENCİ (02.11.2026): bağ bilgisi yalnız sorgu GERÇEKTEN okunduysa kesin;
               hesap/destek.js bunu sistem/hak.js'e yazar (bağsız öğrenciye deneme hakkı) */
            if (okundu.sorgu) OH.bagBilgisi = { uid: u.uid, t: Date.now(),
                bagli: OH.baglar.some(function (b) { return !!b && b.durum === 'onayli'; }) };
            if (OH.bagliMi()) {
                OH.ozetiDinle();
            } else {
                /* Onaysiz/kopuk/arsiv kullanicida ESKI SINIFTAN KALAN hicbir
                   sey gorunmesin: yerel ogrenci oturumu, ayna okul verisi ve
                   ozet dinleyicisi temizlenir.
                   AMA yalniz veriyi GERCEKTEN okuyabildiysek. Okuma basarisiz
                   olduysa (ag koptu, kural reddetti) "bag yok" sonucu
                   cikarilamaz; silersek ogrencinin ekrani bos kalir. */
                var g = (okundu.sorgu || okundu.eski) ? yerelOgrenci() : null;
                if (g && g.bulut) {
                    try { localStorage.removeItem('logged_student'); } catch (e) { }
                    try { localStorage.removeItem('schoolData'); } catch (e) { }
                }
                if (OH._ozetAbone) { try { OH._ozetAbone(); } catch (e) { } OH._ozetAbone = null; }
            }
            OH.bannerGuncelle();
            /* CANLI BAĞ (27.12.2026): kilit yenilemeden açılsın, bağlanınca animasyon */
            try { if (window.KidefDestek && KidefDestek.hakTazele) KidefDestek.hakTazele(); } catch (e) { }
            try { bagSonucu(u.uid); } catch (e) { console.warn('OH bağ sonucu:', e); }
            return OH.bag;
        }).catch(function (e) {
            console.warn('OH baglanti okunamadi:', e && (e.code || e.message));
            OH.bannerGuncelle();
            return null;
        });
    };

    /* ================================================================ 7b. CANLI BAĞ (27.12.2026)

       Geylani: "bi öğretmene bağlanınca kalem açılıyor ama uygulamayı yenilemeden kalem kilidi açılmıyor, bunu
       uygulamayı yenilemeden açılacak şekilde ayarlayalım, ayrıca öğretmene bağlayınca güzel bi animasyon çıksın
       merkezde". Bağlar yalnız açılışta bir kez okunuyordu; öğretmen sonradan onaylayınca öğrencinin sayfası
       habersiz kalıyordu. Artık öğrencinin bağları dinlenir: durum değişince baştan okunur ve deneme hakkı hemen
       yeniden hesaplanır (açık kitaplar localStorage olayıyla öğrenir, sistem/hak.js).
       ANİMASYON (hesap/baglandi.js): bu cihazda «bekliyor» görülmüş bağ «onayli» olunca bir kez. Bekleyenler
       oh_bekleyen_bag'da tutulur; onay uygulama kapalıyken geldiyse sonraki açılışta oynar. */
    var K_BEKLEYEN = 'oh_bekleyen_bag';
    function bekleyenOku() {
        try { var x = JSON.parse(localStorage.getItem(K_BEKLEYEN) || '{}'); return (x && typeof x === 'object') ? x : {}; } catch (e) { return {}; }
    }
    /* site içi sekmedeki ikinci ana sayfa (Sınıflarım) saymaz; yenilenen kabuğun içindeki asıl sayfa sayar */
    function asilSayfa() { return !window.__kidefSekme || !!window.__kidefUst; }
    function bagSonucu(uid) {
        if (!asilSayfa()) return;
        var B = bekleyenOku(), degisti = false, yeni = [];
        (OH.baglar || []).forEach(function (b) {
            if (!b || !b.ogretmenUid) return;
            var k = OH.bagId(uid, b.ogretmenUid);
            if (b.durum === 'bekliyor') { if (!B[k]) { B[k] = 1; degisti = true; } }
            else if (B[k]) { delete B[k]; degisti = true; if (b.durum === 'onayli') yeni.push(b); }
        });
        if (degisti) { try { localStorage.setItem(K_BEKLEYEN, JSON.stringify(B)); } catch (e) { return; } }
        if (!yeni.length) return;
        /* «Onay bekleniyor» penceresi açık kaldıysa kapanır */
        if (!OH._ekleKipi && !OH._sinifSec) OH.kodModalKapat();
        yeni.forEach(function (b) {
            if (window.KidefBaglandi) KidefBaglandi.goster({
                ogretmen: b.ogretmenAd || '', sinif: [b.seviyeAd, b.sinifAd].filter(Boolean).join(' / ')
            });
        });
    }
    /* öğretmen -> durum; aynı öğretmenin yeni kimlikli kaydı eskisini ezer (baglantiyiYukle ile aynı kural) */
    function bagImza(L) {
        var H = {};
        L.forEach(function (b) {
            if (!b || !b.ogretmenUid) return;
            var t = String(b.ogretmenUid);
            if (!H[t] || (H[t]._eski && !b._eski)) H[t] = b;
        });
        return Object.keys(H).sort().map(function (t) { return t + ':' + H[t].durum; }).join('|');
    }
    OH._bagAbone = null; OH._bagAboneUid = '';
    var _bagZ = null;
    OH.baglariBirak = function () {
        clearTimeout(_bagZ);
        if (OH._bagAbone) { try { OH._bagAbone(); } catch (e) { } }
        OH._bagAbone = null; OH._bagAboneUid = '';
    };
    OH.baglariDinle = function () {
        var u = oturum(), D = veri();
        if (!u || !D || u.isAnonymous || ogretmenMi()) { OH.baglariBirak(); return; }
        if (OH._bagAbone && OH._bagAboneUid === u.uid) return;
        OH.baglariBirak();
        var uid = u.uid, islenen = null;
        OH._bagAboneUid = uid;
        OH._bagAbone = D.collection(C_BAG).where('uid', '==', uid).onSnapshot({ includeMetadataChanges: true }, function (snap) {
            /* yalnız sunucunun kesin bilgisi: önbellek ve henüz yazılmamış kendi isteğimiz sayılmaz */
            if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
            var L = [];
            snap.forEach(function (d) { var v = d.data() || {}; v._eski = OH.eskiKimlikMi(d.id, uid); L.push(v); });
            var imza = bagImza(L);
            clearTimeout(_bagZ);
            /* kısa bekleme: kendi gönderdiğimiz istek o arada OH.baglar'a da yazılır, boşuna okunmaz */
            _bagZ = setTimeout(function () {
                var s = oturum();
                if (!s || s.uid !== uid || ogretmenMi() || imza === islenen) return;
                islenen = imza;
                if (imza === bagImza(OH.baglar || [])) return;
                OH.baglantiyiYukle();
            }, 500);
        }, function (e) {
            console.warn('OH bağ dinleyici:', e && (e.code || e.message));
            OH._bagAbone = null; OH._bagAboneUid = '';      /* sonraki açılışta yeniden denenir */
        });
    };

    /* ================================================================ 8. OGRETMEN KODU (SABIT KOD) GARANTISI

       Ogretmenin sabit kodu (teacher_static_code) TEK kaynaktan gelir:
         kullanicilar/{uid}.teacherStaticCode
       Eskiden bu alan yalnizca listelerim.js'in kendi kayit/giris ekraninda
       yaziliyordu; auth.js uzerinden giren ogretmende ya da alanin
       eklenmesinden onceki hesaplarda kod HIC olusmuyordu -> profilde
       "Ogretmen Kodu" gorunmuyordu ve ogrenci davet kodlari "TCH-xxxx"
       yerine sadece "TCH" onekiyle uretiliyordu.

       Bu fonksiyon:
         1) Buluttaki kodu okur, varsa localStorage'a AYNEN yansitir.
         2) Yoksa uid'den TURETILMIS (deterministik) bir kod uretir,
            {merge:true} ile yazar ve yansitir.
       MEVCUT BIR KOD ASLA DEGISTIRILMEZ; cunku ogrenci giris kodlari
       "${teacher_static_code}-XXXX" bicimindedir ve kod degisirse
       daha once dagitilmis tum davetler gecersiz olurdu.                    */

    function koduTuret(uid) {
        var h = 0, s = String(uid || '');
        for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
        var n = Math.abs(h) % 9000 + 1000;      /* 1000..9999 */
        return 'TCH-' + n;
    }

    /* Kodu ÜRETEN kural tek yerde dursun: onay mesajında öğretmene kendi
       kodunu yazabilmek için sistem/erisim.js de bunu kullanıyor. Ayrı bir
       kopya çıkarılırsa kural değiştiğinde mesaj yanlış kod söyler. */
    OH.koduTuret = koduTuret;

    OH.ogretmenKodu = function () {
        try { return localStorage.getItem('teacher_static_code') || ''; } catch (e) { return ''; }
    };

    OH.ogretmenKoduSagla = function () {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return Promise.resolve('');
        return D.collection('kullanicilar').doc(u.uid).get().then(function (doc) {
            var mevcut = (doc && doc.exists && doc.data() && doc.data().teacherStaticCode) || '';
            if (mevcut) {
                try { localStorage.setItem('teacher_static_code', mevcut); } catch (e) { }
                OH.koduYansit(mevcut);
                return mevcut;
            }
            var yeni = koduTuret(u.uid);
            return D.collection('kullanicilar').doc(u.uid)
                .set({ teacherStaticCode: yeni }, { merge: true })
                .then(function () {
                    try { localStorage.setItem('teacher_static_code', yeni); } catch (e) { }
                    OH.koduYansit(yeni);
                    return yeni;
                }).catch(function (e) {
                    console.warn('OH ogretmen kodu yazilamadi:', e && (e.code || e.message));
                    /* Bulut yazilamasa bile yerelde kullanilabilir olsun. */
                    try { if (!localStorage.getItem('teacher_static_code')) localStorage.setItem('teacher_static_code', yeni); } catch (e2) { }
                    OH.koduYansit(yeni);
                    return yeni;
                });
        }).catch(function (e) {
            console.warn('OH ogretmen kodu okunamadi:', e && (e.code || e.message));
            return OH.ogretmenKodu();
        });
    };

    /* Kod gec geldiyse ekrandaki alanlari sessizce tazele. */
    OH.koduYansit = function (kod) {
        if (!kod) return;
        try {
            var a = document.querySelectorAll('.tk-kod, .tch-kod-deger, .tch-kod-satir');
            for (var i = 0; i < a.length; i++) a[i].textContent = kod;
        } catch (e) { }
        try { if (typeof renderSidebar === 'function' && ogretmenMi()) renderSidebar(); } catch (e) { }
    };

    /* Panodaki kopyalama (profil kartindaki tus kullanir). */
    OH.koduKopyala = function (btn) {
        var kod = OH.ogretmenKodu();
        if (!kod) return;
        var bitti = function () {
            if (!btn) return;
            var eski = btn.textContent;
            btn.textContent = 'Kopyalandı ✓';
            setTimeout(function () { btn.textContent = eski; }, 1600);
        };
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(kod).then(bitti, function () { bitti(); });
                return;
            }
        } catch (e) { }
        try {
            var t = document.createElement('textarea');
            t.value = kod; document.body.appendChild(t); t.select();
            document.execCommand('copy'); document.body.removeChild(t); bitti();
        } catch (e) { }
    };

    /* ================================================================ 9. TANI (KONSOL)

       Tarayici konsoluna  OH.tani()  yazip Enter'a basmak yeterli:
       sistemin hangi asamada takildigi tek bakista gorunur.               */
    OH.tani = function () {
        var u = oturum(), D = veri(), c = console;
        c.log('%c\u2014 OH TANI \u2014', 'font-weight:700;color:#D84315;font-size:13px');
        c.log('firebase :', !!fb(), '| firestore:', !!D);
        c.log('oturum   :', u ? (u.email || '(anonim)') : 'YOK', '| uid:', u ? u.uid : '-');
        c.log('rol      :', rol() || '(yok)', '| ogretmenMi:', ogretmenMi());
        c.log('ogr.kodu :', OH.ogretmenKodu() || '(yok)');
        if (OH._sonYayinHata) c.log('son yayin hatasi :', OH._sonYayinHata);

        var d = (typeof data !== 'undefined' && data) ? data : null;
        var n = 0, nk = 0;
        try {
            Object.keys(d.levels).forEach(function (l) {
                var cl = d.levels[l].classes || {};
                Object.keys(cl).forEach(function (cx) {
                    ((cl[cx].students) || []).forEach(function (st) { n++; if (st.loginCode) nk++; });
                });
            });
        } catch (e) { }
        c.log('ogrenci  :', n, '| giris kodu olan:', nk);

        if (!u || !D) return Promise.resolve();
        return D.collection('kullanicilar').doc(u.uid).get().then(function (doc) {
            var v = (doc.exists && doc.data()) || {};
            c.log('kullanicilar/{uid}.role :', v.role || '(ALAN YOK \u2192 kurallar davet yazmayi REDDEDER)');
            c.log('kullanicilar/{uid}.teacherStaticCode :', v.teacherStaticCode || '(yok)');
            var k = kodDuzelt(OH.ogretmenKodu());
            if (!k) { c.log('davetler kontrolu: ogretmen kodu yok, atlandi'); return null; }
            return D.collection(C_DAVET).doc(k).get().then(function (dd) {
                c.log('davetler/' + k + ' :', dd.exists ? 'VAR \u2713' : 'YOK \u2717 (ogretmen kodu yayinlanmamis)');
                return null;
            });
        }).catch(function (e) {
            c.warn('TANI hatasi:', e && (e.code || e.message));
        });
    };

    /* ================================================================ 8b. HAYALET BAG TEMIZLIGI

       Sinif GECMISTE silinmis olabilir (bu ozellik eklenmeden once) ya da
       ogrenci listeden cikarilmistir. Ogretmen girisinde taranir:
       ONAYLI gorunen ama artik HICBIR sinifta bulunmayan hesaplarin
       - bagi 'kopuk' yapilir (ogrenci girisinde eski sinif gorunmez),
       - ayna ozeti (ogrenciOzet) silinir,
       - davet kodu yeniden kullanilabilir olur.
       Arsivlenen siniflarin baglari (durum 'arsiv') taramaya girmez.        */
    OH.bagTemizligi = function (deneme) {
        var u = oturum(), D = veri();
        if (!u || !D || !ogretmenMi()) return;
        var d = (typeof data !== 'undefined' && data) ? data : null;
        if (!d || !d.levels) {
            if ((deneme || 0) < 5) setTimeout(function () { OH.bagTemizligi((deneme || 0) + 1); }, 2500);
            return;
        }
        D.collection(C_BAG).where('ogretmenUid', '==', u.uid).get().then(function (snap) {
            var iyilesen = 0;
            /* SINIF TAZELİĞİ (08.11.2026): ayna kayıtla aynı asıl satır; adlar/sıra yalnız bulut verisiyle */
            var yerler = OH.ogrenciYerleri(d), bulutVar = (window._llBulutGeldi === u.uid);
            snap.forEach(function (doc) {
                var v = doc.data() || {};
                if (v.durum !== 'onayli' && v.durum !== 'kopuk') return;
                /* Ogrencinin uid'i ALANDAN okunur; belge kimligi artik
                   ogrenci+ogretmen ciftidir (eski kayitlarda ikisi aynidir). */
                var ogrUid = v.uid || doc.id;
                var ozetKimlik = OH.ozetId(ogrUid, u.uid);

                /* ESKI KIMLIKLI KAYDI YENIYE TASI: bir kez calisir, sonra
                   dosyadaki butun okuma/yazmalar yeni kimligi kullanir.
                   Once yeni belge yazilir, sonra eskisi silinir; arada
                   kesinti olsa bile ogrenci bagsiz kalmaz. */
                if (OH.eskiKimlikMi(doc.id, ogrUid) && ogrUid) {
                    var tasinan = {};
                    Object.keys(v).forEach(function (k) { tasinan[k] = v[k]; });
                    tasinan.uid = ogrUid;
                    tasinan.tasindi = Date.now();
                    D.collection(C_BAG).doc(OH.bagId(ogrUid, u.uid)).set(tasinan, { merge: true })
                        .then(function () { return D.collection(C_BAG).doc(doc.id).delete(); })
                        .then(function () {
                            console.log('OH: "' + (v.ad || ogrUid) + '" bagi yeni kimlige tasindi.');
                        }).catch(function (e) {
                            console.warn('OH bag tasima:', e && (e.code || e.message));
                        });
                }

                /* Ogrenci su an hangi sinifta? (varsa yerini de al)
                   SINIF TAZELİĞİ (08.11.2026): birden çok satırdaysa asıl satır (OH.ogrenciYerleri) */
                var yer = yerler[String(ogrUid)] || null;
                /* eski kimlikli belge yukarıda yeni kimliğe taşınıyor: aşağıdaki yazmalar YENİ belgeye gider
                   (eskisini silindikten sonra yarım belge olarak yeniden yaratmasın) — SINIF TAZELİĞİ (08.11.2026) */
                var hedefId = (OH.eskiKimlikMi(doc.id, ogrUid) && ogrUid) ? OH.bagId(ogrUid, u.uid) : doc.id;

                if (v.durum === 'onayli' && !yer) {
                    /* onayli ama hicbir sinifta yok -> bagi kopar */
                    D.collection(C_BAG).doc(hedefId).set({ durum: 'kopuk', guncelleme: Date.now() }, { merge: true }).catch(function () { });
                    /* Ayna kayit iki kimlikte de olabilir (tasima oncesi/sonrasi) */
                    D.collection(C_OZET).doc(ozetKimlik).delete().catch(function () { });
                    if (ozetKimlik !== ogrUid) D.collection(C_OZET).doc(ogrUid).delete().catch(function () { });
                    if (v.kod) D.collection(C_DAVET).doc(String(v.kod).toUpperCase())
                        .set({ kullanildi: false, ogrenciUid: null, guncelleme: Date.now() }, { merge: true }).catch(function () { });
                    console.log('OH: "' + (v.ad || doc.id) + '" hiçbir sınıfta bulunamadı — bağı koparıldı.');
                } else if (v.durum === 'kopuk' && yer) {
                    /* KOPUK ama ogrenci SINIFTA DURUYOR -> bagi kendiliginden ONAR
                       (sinif yeniden olusturuldugunda ogrenciye tekrar kod
                       girdirmeye gerek kalmaz). */
                    iyilesen++;
                    D.collection(C_BAG).doc(hedefId).set({
                        durum: 'onayli',
                        lId: yer.lId, cId: yer.cId, sIdx: yer.sIdx,
                        seviyeAd: yer.seviyeAd, sinifAd: yer.sinifAd,
                        guncelleme: Date.now()
                    }, { merge: true }).catch(function () { });
                    if (v.kod) D.collection(C_DAVET).doc(String(v.kod).toUpperCase())
                        .set({ kullanildi: true, ogrenciUid: ogrUid, guncelleme: Date.now() }, { merge: true }).catch(function () { });
                    console.log('OH: "' + (v.ad || ogrUid) + '" sınıfta bulundu — bağ yeniden ONARILDI (' + yer.seviyeAd + '/' + yer.sinifAd + ').');
                } else if (v.durum === 'onayli' && yer && (String(v.lId) !== yer.lId || String(v.cId) !== yer.cId ||
                           (bulutVar && (v.sIdx !== yer.sIdx || String(v.seviyeAd || '') !== yer.seviyeAd ||
                                         String(v.sinifAd || '') !== yer.sinifAd)))) {
                    /* sinif degismis/tasinmis -> koordinatlari tazele; bulut verisi indiyse sıra ve adlar da
                       (sınıfın adı değişmiş olabilir) — SINIF TAZELİĞİ (08.11.2026) */
                    D.collection(C_BAG).doc(hedefId).set({
                        lId: yer.lId, cId: yer.cId, sIdx: yer.sIdx,
                        seviyeAd: yer.seviyeAd, sinifAd: yer.sinifAd,
                        guncelleme: Date.now()
                    }, { merge: true }).catch(function () { });
                    console.log('OH: "' + (v.ad || doc.id) + '" sınıf bilgisi güncellendi.');
                }
            });
            /* bağlar bu yerleşime eşitlendi: kayıttan sonraki eşitleme yeniden okumasın (SINIF TAZELİĞİ, 08.11.2026) */
            OH._bagTemizlendi = true;
            if (bulutVar) OH._bagEsitImza = yerImza(u.uid, yerler);
            /* Onarilan varsa ozet kayitlarini yeniden yaz (notlar ogrenciye aksin) */
            if (iyilesen && typeof OH.ozetleriYaz === 'function')
                setTimeout(function () { try { OH.ozetleriYaz(); } catch (e) { } }, 1200);
        }).catch(function (e) { console.warn('OH bağ temizliği:', e && (e.code || e.message)); });
    };

    OH.baslat = function () {
        sarmala();
        var u = oturum();
        if (!u) {
            OH.baglariBirak();
            /* Cikis yapildi: bulut kaynakli ogrenci oturumunu temizle. */
            var g = yerelOgrenci();
            if (g && g.bulut) {
                try { localStorage.removeItem('logged_student'); localStorage.removeItem('schoolData'); } catch (e) { }
            }
            OH.bag = null;
            if (OH._ozetAbone) { try { OH._ozetAbone(); } catch (e) { } OH._ozetAbone = null; }
            if (OH._istekAbone) { try { OH._istekAbone(); } catch (e) { } OH._istekAbone = null; }
            if (OH._msgAbone) { try { OH._msgAbone(); } catch (e) { } OH._msgAbone = null; }
            OH.istekler = [];
            try { OH.istekPaneliKapat(); OH.ogretmenPaneliKapat(); } catch (e) { }
            try { OH.rozetGuncelle(); } catch (e) { }   /* zil sonmeli */
            return;
        }
        /* rol daha gelmedi: öğretmene öğrenci ekranı kurulmasın; basariliGiris rolle birlikte yeniden çağırır (01.01.2027) */
        try { if (!u.isAnonymous && appState.currentUser === 'Misafir Öğrenci') return; } catch (e) { }
        if (ogretmenMi()) {
            OH.baglariBirak();
            /* Ayni tarayicida once ogrenci olarak girilmisse, eski ozet
               dinleyicisi ogretmenin verisini ezmesin -> kapat. */
            if (OH._ozetAbone) { try { OH._ozetAbone(); } catch (e) { } OH._ozetAbone = null; }
            OH.bag = null;
            /* Ogretmen/yonetici hesabinda ARTIK yerel ogrenci oturumu olamaz;
               kalintisi ogretmen yuzeyini kilitler -> temizle. */
            if (yerelOgrenci()) { try { localStorage.removeItem('logged_student'); } catch (e) { } }
            OH.istekleriDinle();
            OH.mesajlariDinle();
            /* Sabit ogretmen kodu YOKSA burada olusur; davetler kod hazir
               olduktan SONRA yayinlanmali -> zincirleme calistiriyoruz. */
            OH.ogretmenKoduSagla().then(function () {
                /* Once OGRETMEN KODU daveti (ogrenciler bunu da girebilsin),
                   sonra kisiye ozel ogrenci davetleri. */
                OH.ogretmenDavetiYayinla();
                setTimeout(function () { OH.davetleriYayinla(); }, 1200);
                setTimeout(function () { OH.bagTemizligi(); }, 2600);
                /* Ayna ozetleri girişte bir kez tazele: notlar/konfig ogrenciye
                   ogretmen hicbir sey kaydetmese de aksin. */
                setTimeout(function () { try { OH.ozetleriYaz(); } catch (e) { } }, 4200);
            });
            setTimeout(function () { OH.tusYerlestir(); }, 900);
        } else {
            /* OGRETMEN KALINTISI: ayni sekmede once ogretmen girdiyse istek
               dinleyicisi hala calisiyor, OH.istekler dolu ve basliktaki ZIL
               ogretmenin sayisini gosteriyor olur. Ogrenci ogretmenin
               verisini bir an bile gormemeli -> dinleyici kapanir, liste
               bosalir, acik kalmis ogretmen paneli kapanir, zil tazelenir. */
            if (OH._istekAbone) { try { OH._istekAbone(); } catch (e) { } OH._istekAbone = null; }
            OH.istekler = [];
            try { OH.istekPaneliKapat(); } catch (e) { }
            try { OH.rozetGuncelle(); } catch (e) { }

            var p = OH.baglantiyiYukle();
            /* Baglanti durumu OGRENILDIKTEN sonra kayittan kalan kod islenir;
               boylece zaten bagli/bekleyen hesaba ikinci istek atilmaz. */
            if (p && p.then) p.then(function () { OH.bekleyenKoduIsle(); OH.baglariDinle(); });
            else OH.bekleyenKoduIsle();
            /* BAĞSIZ ÖĞRENCİ (02.11.2026): deneme hakkı biten araçtan «Öğretmenimin kodu var»
               (index.html#ogretmen-kodu) → kod penceresi */
            if (location.hash === '#ogretmen-kodu') {
                try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { }
                setTimeout(function () { try { OH.kodModalAc(); } catch (e) { } }, 600);
            }
        }
    };

    /* Rol Firestore'dan geldikten SONRA baslatilmali -> basariliGiris sarmalanir. */
    function girisSarmala() {
        if (typeof window.basariliGiris === 'function' && !window.basariliGiris._oh) {
            var _bg = window.basariliGiris;
            var yeniBG = function () {
                var r = _bg.apply(this, arguments);
                try { setTimeout(function () { OH.baslat(); }, 300); } catch (e) { }
                return r;
            };
            yeniBG._oh = true;
            window.basariliGiris = yeniBG;
        }
        if (typeof window.initAppAsGuest === 'function' && !window.initAppAsGuest._oh) {
            var _ig = window.initAppAsGuest;
            var yeniIG = function () {
                var r = _ig.apply(this, arguments);
                try { OH.baslat(); } catch (e) { }
                return r;
            };
            yeniIG._oh = true;
            window.initAppAsGuest = yeniIG;
        }
    }

    function kur() {
        sarmala();
        girisSarmala();
        /* Sayfa zaten acikken (yeniden yukleme) durumu yakala. */
        setTimeout(function () { try { OH.baslat(); } catch (e) { } }, 1800);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur);
    else kur();

})();
