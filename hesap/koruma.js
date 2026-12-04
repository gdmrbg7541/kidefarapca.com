/* =====================================================================
   KİDEF · HESAP KORUMA VE ENGEL                          (hesap/koruma.js)
   ---------------------------------------------------------------------
   04.12.2026 — Yönetici: "bazı öğretmenler ikinci bi hesapla öğrenci hesabı açıyor ve oradan normalde kilitli
   olan içerikleri ücretsiz kullanıyorlar nasıl önleyebiliriz" — seçimler: öğretmenine bağla · aynı cihaz kuralı ·
   yönetici listesini güçlendir · "bu özellikleri gizliden uygula öğretmene herhangi bi bildirim gitmesin".
   Ardından: "istediğim bi öğrenci veya öğretmene mesajlı şartlı engel atabilir miyim, mesela öğretmen olduğunuz
   tespit edildi gibi, bunu çeşitlendir, ücreti ödedikten sonra tekrar kullanabilirler vs".

   1) SESSİZ ÖNLEMLER (KidefKoruma) — öğretmene hiçbir yazı, bildirim ya da iz gösterilmez. Öğrenci yalnız «deneme
      hakkı» görür (sistem/hak.js, sebep 'ogrenci-sinirli': yazılar yansız; öğretmen, ödeme, tespit sözü yok).
      · ÖĞRETMENİNE BAĞLI SINIRSIZLIK: öğretmene bağlı öğrencinin ders araçlarındaki (kalıplar, muhâdese, flipbook
        kalemi, ders modu, defter PDF'i…) sınırsızlığı bağlı olduğu öğretmenin durumuna bağlı. Öğretmen sınırsızsa
        (destekçi, ilk ayında, dönem payı belli değilken…) öğrenci de sınırsız; değilse öğrenci 5 deneme hakkıyla.
        Öğretmenin durumunu yönetici paneli sayımda yazar: ogretmenDurum/{öğretmen} = {s, bit, g}
        (hesap/destek.js › ogtDurumEsitle; kural eki). Okunamazsa (ek yayında değil) ya da kayıt yoksa eskisi gibi
        sınırsız. Kendi desteği açık öğrenci (ogrDestek) her durumda sınırsız.
      · AYNI CİHAZ: bu tarayıcıda son 90 günde açılan hesaplar yerelde tutulur (localStorage kidefSonHesaplar,
        yönetici hesabı tutulmaz). Öğretmen hesabı açılmış bir tarayıcıda öğrenci hesabı açılırsa o öğrenci sınırlı;
        öğrencinin belgesine cihazOgt {öğretmen: ms}, öğretmeninkine cihazOgr {öğrenci: ms} yazılır (günde en çok bir
        kez; yalnız yönetici listesi okur). Öğretmen bir bağ isteğini, o öğrencinin hesabı açılmış bir tarayıcıdan
        onaylarsa bağa ky: 1 yazılır (hesap/ogrencihesap.js › istekOnayla); o bağ sınırsızlık vermez. Yönetici
        «Öğrenci» dediyse (inceleme.karar: 'ogrenci') aynı cihaz kuralları o öğrenciye uygulanmaz.
      · YÖNETİCİ LİSTESİ (hesap/teacher-admin.js «Öğretmen olabilecek öğrenciler»): aynı cihaz, aynı cihazdan onaylı
        bağ, ad / e-posta benzerliği, tahta-kumanda süresi; kartta «Engelle».
   2) MESAJLI ŞARTLI ENGEL (KidefEngel) — kullanicilar/{uid}.engel = {tur, baslik, mesaj, kosul, bit, ogt, t, yazan}
      · kosul 'odeme': yönetici bu hesabın (ya da ogt öğretmen hesabının) ödemesini onaylayınca kendiliğinden kalkar
        (hesap/destek.js › onayla ve elleEkle → KidefEngel.odemeGeldi) · 'sure': bit anında kendiliğinden kalkar ·
        'yonetici': yönetici kaldırana dek. Kalkınca engelSon = {tur, baslik, t, kalkti, neden} kalır.
      · Hazır mesajlar: öğretmen olduğunuz tespit edildi · dönem ücreti ödenmedi · ödeme bekleniyor · hesap paylaşımı ·
        kullanım şartları · bilgi doğrulama · geçici askı · özel. Başlık ve metin yönetici penceresinde değişir.
      · Engelli hesap ana sayfada tam ekran perdeyle karşılanır: başlık, mesaj, şart; «Ödeme yap» (şart ödemeyse;
        rolüne göre ödeme penceresi), «Yöneticiye yaz» (hazır WhatsApp mesajı), «Çıkış yap». Öbür sayfalar ana sayfaya
        gider (sistem/kapi.js; yerel kayıt kidefEngelDurum = {uid, e}). Yönetici hiç engellenmez. Hiçbir veri silinmez.
      · Yönetici: öğretmen penceresinde, öğrenci kartında ve «Öğretmen olabilecek öğrenciler»de «Engelle»; «Engelli
        hesaplar» bölümü (e-postayla bul, liste, düzenle, kaldır). Kural eki: engel ve inceleme alanlarına hesap sahibi
        dokunamaz (_kaynak/firestore-kurallar-tam-2026-12-04c.rules).
   Hesabın kendi belgesi sistem/erisim.js'in dinleyicisinden gelir (KidefErisim._belge); ek okuma yok.
   DÜRÜSTLÜK NOTU: perde ve sınır tarayıcıdadır (kapı perdesi); asıl koruma kural ekindedir.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefKoruma) return;
    var K = window.KidefKoruma = { surum: '2026-12-04' };
    var EG = window.KidefEngel = { surum: '2026-12-04' };

    var GUN = 86400000, CIHAZ_GUN = 90;
    var K_SON = 'kidefSonHesaplar', K_OGT = 'kidefOgtDurum', K_ENGEL = 'kidefEngelDurum';

    /* ------------------------------------------------------------ yardımcı */
    function al(k, v) { try { var x = localStorage.getItem(k); return x ? JSON.parse(x) : v; } catch (e) { return v; } }
    function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
    function sil(k) { try { localStorage.removeItem(k); } catch (e) { } }
    function db() {
        try { return (window.firebase && firebase.apps && firebase.apps.length && firebase.firestore) ? firebase.firestore() : null; }
        catch (e) { return null; }
    }
    function FV() { try { return firebase.firestore.FieldValue; } catch (e) { return null; } }
    function E() { return window.KidefErisim || {}; }
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function ms(t) {
        if (!t) return 0;
        if (typeof t === 'number') return t;
        try { if (t.toMillis) return t.toMillis(); } catch (e) { }
        try { if (t.toDate) return t.toDate().getTime(); } catch (e) { }
        if (typeof t.seconds === 'number') return t.seconds * 1000 + Math.floor((+t.nanoseconds || 0) / 1e6);
        var d = new Date(t);
        return isNaN(d.getTime()) ? 0 : d.getTime();
    }
    function hataYaz(e) { return String((e && (e.code || e.message)) || e || 'bilinmeyen hata'); }
    function uyar(m) {
        try { if (typeof window.showCustomAlert === 'function') { window.showCustomAlert(m); return; } } catch (e) { }
        try { window.alert(m); } catch (e) { }
    }
    function sor(m) {
        try { if (typeof window.showCustomConfirm === 'function') return Promise.resolve(window.showCustomConfirm(m)); } catch (e) { }
        return Promise.resolve(window.confirm(m));
    }
    /* oturumdaki hesap ve kendi belgesi (sistem/erisim.js dinler) — _uid: undefined bilinmiyor, null oturum kapalı */
    function benim() {
        var e = E(), b = e._belge || null;
        return { uid: e._uid, belge: b, rol: (b && b.role) || e._rol || '' };
    }
    function tarihYaz(t) {
        var d = new Date(t);
        if (!t || isNaN(d.getTime())) return '';
        try {
            return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' ' +
                   d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        } catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
    }
    function gunYaz(t) {
        var d = new Date(t);
        if (!t || isNaN(d.getTime())) return '';
        try { return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); }
        catch (e) { return d.toISOString().slice(0, 10); }
    }

    /* ==================================================================== 1) SESSİZ ÖNLEMLER */

    /* ---- cihaz belleği: bu tarayıcıda son 90 günde açılan hesaplar {uid: {r: 't' | 's', t}} ---- */
    function bellek() {
        var b = al(K_SON, null), sinir = Date.now() - CIHAZ_GUN * GUN;
        if (!b || typeof b !== 'object' || !b.L || typeof b.L !== 'object') b = { v: 1, L: {} };
        Object.keys(b.L).forEach(function (u) {
            var x = b.L[u];
            if (!x || !(+x.t > sinir) || (x.r !== 't' && x.r !== 's')) delete b.L[u];
        });
        return b;
    }
    function bellekYaz(uid, rol) {
        var r = rol === 'teacher' ? 't' : (rol === 'student' ? 's' : '');
        if (!uid || !r) return;                                            /* yönetici ve rolü belirsiz hesap tutulmaz */
        var b = bellek(), x = b.L[uid];
        if (x && x.r === r && Date.now() - x.t < 3600e3) return;            /* saatte bir tazelenir */
        b.L[uid] = { r: r, t: Date.now() };
        var U = Object.keys(b.L).sort(function (a, c) { return b.L[c].t - b.L[a].t; });
        U.slice(30).forEach(function (u) { delete b.L[u]; });                /* en çok 30 hesap */
        yaz(K_SON, b);
    }
    function cihazdaki(r, haric) {
        var b = bellek();
        return Object.keys(b.L).filter(function (u) { return u !== haric && b.L[u].r === r; });
    }
    K.cihazOgretmenleri = function (haric) { return cihazdaki('t', haric); };
    K.cihazOgrencileri = function (haric) { return cihazdaki('s', haric); };

    /* ---- iz: hesabın belgesine bu tarayıcıda görülen karşı rol (yalnız yönetici okur); günde en çok bir kez ---- */
    function izYaz(uid, rol, belge) {
        var D = db();
        if (!D || !uid || !belge) return;
        var alan = rol === 'student' ? 'cihazOgt' : (rol === 'teacher' ? 'cihazOgr' : '');
        if (!alan) return;
        var L = cihazdaki(rol === 'student' ? 't' : 's', uid);
        if (!L.length) return;
        var var_ = (belge[alan] && typeof belge[alan] === 'object') ? belge[alan] : {}, simdi = Date.now(), y = {}, n = 0;
        if (Object.keys(var_).length >= 40) return;
        L.forEach(function (u) { if (!(+var_[u] > simdi - GUN)) { y[u] = simdi; n++; } });
        if (!n) return;
        var v = {};
        v[alan] = y;
        D.collection('kullanicilar').doc(uid).set(v, { merge: true }).catch(function () { });
    }

    /* ---- öğretmenin durumu: ogretmenDurum/{öğretmen} — yerelde saklanır: sınırsızsa 1 sa, kayıt yoksa 30 dk, sınırlıysa ya da
            okunamadıysa (kural eki yayında değil) 10 dk; sonra yeniden okunur ---- */
    var _ogtOku = {};
    function ogtKayit() { var c = al(K_OGT, null); return (c && typeof c === 'object') ? c : {}; }
    function ogtYaz(t, x) {
        var c = ogtKayit();
        c[t] = x;
        var U = Object.keys(c);
        if (U.length > 20) U.sort(function (a, b) { return (+c[a].z || 0) - (+c[b].z || 0); })
            .slice(0, U.length - 20).forEach(function (u) { delete c[u]; });
        yaz(K_OGT, c);
    }
    function ogtOku(t) {
        var D = db();
        if (!D || _ogtOku[t]) return;
        _ogtOku[t] = 1;
        D.collection('ogretmenDurum').doc(t).get().then(function (s) {
            var v = s.exists ? (s.data() || {}) : null;
            ogtYaz(t, v ? { s: v.s === true, bit: ms(v.bit), z: Date.now() } : { yok: 1, z: Date.now() });
        }, function () {
            ogtYaz(t, { x: 1, z: Date.now() });                               /* kural eki yayında değil */
        }).then(function () { delete _ogtOku[t]; });
    }
    function ogtDurumlari(T) {
        var c = ogtKayit(), simdi = Date.now(), R = {};
        T.forEach(function (t) {
            var x = c[t];
            if (x && typeof x === 'object') R[t] = x;
            var omur = !x ? 0 : (x.x ? 10 : (x.yok ? 30 : (x.s ? 60 : 10))) * 60e3;
            if (!(simdi - (+(x && x.z) || 0) < omur)) ogtOku(t);
        });
        return R;
    }
    K.ogtDurumUnut = function () { sil(K_OGT); };

    /* ---- öğrencinin sınırı: hesap/destek.js › hakTazele her yoklamada sorar.
            {sinirli, neden} ya da null (karar yok ya da bağsız: eskisi gibi) ---- */
    K.ogrSinir = function (uid) {
        var OH = window.OH, bb = OH && OH.bagBilgisi;
        if (!uid || !bb || bb.uid !== uid || bb.bagli !== true) return null;
        var d = al('kidefDestekDurum', null), og = (d && d.uid === uid && d.ogr && typeof d.ogr === 'object') ? d.ogr : null;
        if (og && og.acik && !(+og.bit && +og.bit <= Date.now())) return { sinirli: false, neden: 'destek' };
        var b = benim(), belge = (b.uid === uid) ? b.belge : null, simdi = Date.now();
        var kefil = !!(belge && belge.inceleme && belge.inceleme.karar === 'ogrenci');       /* yönetici «Öğrenci» dedi */
        if (!kefil) {
            var co = (belge && belge.cihazOgt && typeof belge.cihazOgt === 'object') ? belge.cihazOgt : {};
            if (cihazdaki('t', uid).length || Object.keys(co).some(function (u) { return +co[u] > simdi - CIHAZ_GUN * GUN; })) {
                return { sinirli: true, neden: 'cihaz' };
            }
        }
        var B = ((OH.onayliBaglar && OH.onayliBaglar()) || []).filter(function (x) { return kefil || !x.ky; });
        if (!B.length) return { sinirli: true, neden: 'onay' };
        var T = [], eski = false;
        B.forEach(function (x) {
            if (!x.ogretmenUid) { eski = true; return; }
            if (T.indexOf(String(x.ogretmenUid)) < 0) T.push(String(x.ogretmenUid));
        });
        if (eski || !T.length) return { sinirli: false, neden: 'bilinmiyor' };
        var R = ogtDurumlari(T), bekle = false;
        for (var i = 0; i < T.length; i++) {
            var x = R[T[i]];
            if (!x) { bekle = true; continue; }
            if (x.x || x.yok) return { sinirli: false, neden: 'bilinmiyor' };
            if (x.s && (!x.bit || x.bit > simdi)) return { sinirli: false, neden: 'ogretmen' };
        }
        return bekle ? null : { sinirli: true, neden: 'ogretmen' };
    };

    /* ---- öğretmen bir bağ isteğini onaylarken (hesap/ogrencihesap.js › istekOnayla): öğrencinin hesabı bu tarayıcıda
            açıldıysa bağa sessiz işaret ---- */
    K.bagEki = function (ogrUid) {
        var b = benim();
        if (!ogrUid || !b.uid || b.rol !== 'teacher') return {};
        return cihazdaki('s', b.uid).indexOf(String(ogrUid)) >= 0 ? { ky: 1 } : {};
    };

    var _izUid = null;
    function korumaTur() {
        var b = benim();
        if (!b.uid || !b.belge) return;
        bellekYaz(b.uid, b.rol);
        if (_izUid !== b.uid) {
            _izUid = b.uid;
            var u = b.uid;
            setTimeout(function () { var x = benim(); if (x.uid === u && x.belge) izYaz(u, x.rol, x.belge); }, 6000);
        }
    }

    /* ==================================================================== 2) MESAJLI ŞARTLI ENGEL */
    var SVG = {
        kilit: '<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
        ogretmen: '<circle cx="9" cy="8" r="3.6"/><path d="M2.8 20.2c.3-3.4 2.9-6 6.2-6s5.9 2.6 6.2 6"/><path d="M16.6 7.4l4.2 4.2M20.8 7.4l-4.2 4.2"/>',
        odeme: '<rect x="3" y="5.8" width="18" height="13" rx="2.6"/><path d="M3 10.3h18"/><path d="M7 15.2h4"/>',
        paylasim: '<circle cx="8.5" cy="8.4" r="3.2"/><circle cx="17" cy="9.6" r="2.6"/><path d="M2.8 19.6c.2-3.2 2.6-5.6 5.7-5.6s5.5 2.4 5.7 5.6"/><path d="M15 14.4c.6-.2 1.3-.3 2-.3 2.4 0 4.3 2 4.4 4.6"/>',
        kural: '<path d="M12 3.6 2.6 19.8h18.8z"/><path d="M12 10v4.6"/><path d="M12 17.3v.1"/>',
        aski: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>',
        dogrulama: '<rect x="3" y="5" width="18" height="14" rx="2.6"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.4c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4"/><path d="M14.6 10h4M14.6 13.6h3"/>',
        ozel: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2"/><path d="M12 7.8v.1"/>',
        wp: '<path d="M20 3.9A11 11 0 0 0 3.6 18.5L2.5 22.5l4.1-1.1A11 11 0 1 0 20 3.9zm-8 18a9 9 0 0 1-4.6-1.3l-.3-.2-2.7.7.7-2.7-.2-.3A9 9 0 1 1 12 21.9zm5-6.7c-.3-.1-1.6-.8-1.9-.9s-.4-.1-.6.1-.7.9-.8 1-.3.2-.5.1a7.4 7.4 0 0 1-3.7-3.2c-.3-.5.3-.5.8-1.5.1-.2 0-.4 0-.5s-.6-1.5-.9-2c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3A3 3 0 0 0 6 10.5a5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c2.2.9 2.2.6 2.6.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/>',
        cik: '<path d="M15 4.5h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3"/><path d="M10 16.5 14.5 12 10 7.5"/><path d="M14.5 12H4"/>',
        saat: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>'
    };
    function svg(ad, dolu) {
        return dolu ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + SVG[ad] + '</svg>'
                    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (SVG[ad] || SVG.kilit) + '</svg>';
    }
    /* hazır mesajlar (rol: yalnız o roldeki hesaba önerilir) — başlık ve metin yönetici penceresinde değişir */
    var TURLER = [
        { id: 'ogretmen', ad: 'Öğretmen tespit edildi', rol: 'student', kosul: 'odeme', ik: 'ogretmen', renk: ['#FDECEA', '#C0392B'],
          baslik: 'Öğretmen olduğunuz tespit edildi',
          mesaj: 'Bu öğrenci hesabının bir öğretmen tarafından kullanıldığı tespit edildi. Öğrenci hesapları yalnız öğrencilere ' +
                 'açıktır; öğretmenler siteyi kendi öğretmen hesaplarıyla, dönem ücretini ödeyerek kullanır.' },
        { id: 'donem', ad: 'Dönem ücreti', rol: 'teacher', kosul: 'odeme', ik: 'odeme', renk: ['#FEF1E4', '#D35400'],
          baslik: 'Dönem ücreti ödenmedi',
          mesaj: 'Bu dönemin ücreti ödenmediği için hesabınız kullanıma kapatıldı. Ödemenizi aşağıdaki «Ödeme yap» düğmesinden ' +
                 'yapıp bildirebilirsiniz.' },
        { id: 'odeme', ad: 'Ödeme bekleniyor', kosul: 'odeme', ik: 'odeme', renk: ['#FEF1E4', '#D35400'],
          baslik: 'Ödemeniz bekleniyor',
          mesaj: 'Hesabınız, ödemeniz tamamlanana dek kullanıma kapatıldı. Ödemenizi aşağıdaki «Ödeme yap» düğmesinden yapıp ' +
                 'bildirebilirsiniz.' },
        { id: 'paylasim', ad: 'Hesap paylaşımı', kosul: 'yonetici', ik: 'paylasim', renk: ['#F1EBFB', '#6C3FB5'],
          baslik: 'Hesap paylaşımı tespit edildi',
          mesaj: 'Bu hesabın birden fazla kişi tarafından kullanıldığı görüldü. Her kullanıcının kendi hesabıyla giriş yapması ' +
                 'gerekir. Hesabınızın yeniden açılması için yöneticiyle iletişime geçin.' },
        { id: 'kural', ad: 'Kullanım şartları', kosul: 'yonetici', ik: 'kural', renk: ['#FDECEA', '#C0392B'],
          baslik: 'Kullanım şartlarına aykırı kullanım',
          mesaj: 'Hesabınızda kullanım şartlarına aykırı bir kullanım görüldü ve hesabınız kapatıldı. Ayrıntı için yöneticiyle ' +
                 'iletişime geçebilirsiniz.' },
        { id: 'dogrulama', ad: 'Bilgi doğrulama', kosul: 'yonetici', ik: 'dogrulama', renk: ['#E3F5F0', '#0E7C66'],
          baslik: 'Hesap bilgileriniz doğrulanamadı',
          mesaj: 'Hesabınızdaki bilgiler doğrulanamadı. Yöneticiye yazıp bilgilerinizi doğruladığınızda hesabınız yeniden açılır.' },
        { id: 'aski', ad: 'Geçici askı', kosul: 'sure', gun: 7, ik: 'aski', renk: ['#E8F1FB', '#1F6FB2'],
          baslik: 'Hesabınız geçici olarak askıya alındı',
          mesaj: 'Hesabınız bir süreliğine kullanıma kapatıldı.' },
        { id: 'ozel', ad: 'Özel mesaj', kosul: 'yonetici', ik: 'ozel', renk: ['#EEF2F6', '#41505F'], baslik: '', mesaj: '' }
    ];
    function turBul(id) { for (var i = 0; i < TURLER.length; i++) if (TURLER[i].id === id) return TURLER[i]; return TURLER[TURLER.length - 1]; }
    EG.TURLER = TURLER;

    function aktif(e, t) {
        if (!e || typeof e !== 'object') return false;
        if (e.kosul === 'sure') return ms(e.bit) > (t || Date.now());
        return e.kosul === 'odeme' || e.kosul === 'yonetici';
    }
    EG.aktif = aktif;
    function duz(e) {                                                       /* yerel kayıt için: zamanlar ms */
        return { tur: String(e.tur || ''), baslik: String(e.baslik || ''), mesaj: String(e.mesaj || ''), kosul: String(e.kosul || ''),
                 bit: ms(e.bit), ogt: String(e.ogt || ''), t: ms(e.t) };
    }
    function kosulYazi(e) {
        if (e.kosul === 'odeme') return 'Ödemeniz onaylandığında hesabınız kendiliğinden yeniden açılır.';
        if (e.kosul === 'sure') return 'Hesabınız ' + tarihYaz(ms(e.bit)) + ' tarihinde kendiliğinden yeniden açılır.';
        return 'Hesabınız, yönetici engeli kaldırdığında yeniden açılır.';
    }
    EG.kosulYazi = kosulYazi;

    /* ---------------------------------------------------- perde (engelli hesabın ana sayfası) */
    var PERDE = 'hesapEngelPerde', _odeme = 0;
    function perdeStil() {
        if (document.getElementById('hepStil')) return;
        var s = document.createElement('style');
        s.id = 'hepStil';
        s.textContent = [
            '#hesapEngelPerde{position:fixed;inset:0;z-index:2147482000;display:none;align-items:center;justify-content:center;padding:22px;',
            ' box-sizing:border-box;overflow:auto;background:linear-gradient(160deg,#21405F 0%,#172C44 58%,#0F1D30 100%);',
            " font-family:'Arakom','Marhey',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}",
            'html.hep-odeme #hesapEngelPerde{z-index:9980}',
            'html.hep-engelli,html.hep-engelli body{overflow:hidden!important}',
            '#hesapEngelPerde .hep-kutu{width:min(560px,100%);margin:auto;background:#fff;border-radius:24px;padding:32px 28px 22px;text-align:center;',
            ' box-shadow:0 30px 80px rgba(0,0,0,.35);box-sizing:border-box}',
            '#hesapEngelPerde .hep-ikon{width:72px;height:72px;margin:0 auto 14px;border-radius:22px;display:flex;align-items:center;justify-content:center}',
            '#hesapEngelPerde .hep-ikon svg{width:36px;height:36px}',
            '#hesapEngelPerde h2{margin:0 0 10px;font-size:1.5rem;line-height:1.3;color:#14263A}',
            '#hesapEngelPerde .hep-mesaj{margin:0 0 6px;font-size:1.02rem;line-height:1.65;color:#41505F;white-space:pre-line}',
            '#hesapEngelPerde .hep-kosul{display:flex;gap:10px;align-items:flex-start;text-align:start;margin:16px 0 2px;padding:12px 14px;',
            ' border-radius:14px;background:#F4F7FB;border:1px solid #E1E8F0;color:#2C3E50;font-size:.95rem;line-height:1.5}',
            '#hesapEngelPerde .hep-kosul svg{flex:none;width:20px;height:20px;margin-top:1px;color:#5B6B7F}',
            '#hesapEngelPerde .hep-tus{display:flex;flex-direction:column;gap:10px;margin:20px 0 6px}',
            '#hesapEngelPerde .hep-tus button,#hesapEngelPerde .hep-tus a{display:flex;align-items:center;justify-content:center;gap:9px;min-height:50px;',
            ' border-radius:14px;border:0;cursor:pointer;font-family:inherit;font-weight:800;font-size:1rem;text-decoration:none;box-sizing:border-box;padding:0 18px}',
            '#hesapEngelPerde .hep-tus svg{width:20px;height:20px;flex:none}',
            '#hesapEngelPerde .hep-ode{background:#E8830C;color:#fff;box-shadow:0 8px 18px rgba(232,131,12,.3)}',
            '#hesapEngelPerde .hep-wp{background:#25D366;color:#fff}',
            '#hesapEngelPerde .hep-cik{background:#EDF1F7;color:#41505F}',
            '#hesapEngelPerde .hep-dip{margin:10px 0 0;font-size:.85rem;color:#8A93A0;line-height:1.5}',
            '@media (max-width:480px){#hesapEngelPerde{padding:14px}#hesapEngelPerde .hep-kutu{padding:26px 18px 18px;border-radius:20px}',
            ' #hesapEngelPerde h2{font-size:1.3rem}}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
    }
    function wpBag(e) {
        var n = E().wpNumara;
        if (!n) return '';
        var k = E()._kisi || {}, b = benim().belge || {};
        var ad = k.ad || ((b.name && b.name !== 'Belirtilmedi') ? b.name : ''), ep = k.email || b.email || '';
        var L = ['Merhaba, kidefarapca.com hesabım kullanıma kapalı görünüyor' + (e.baslik ? ' («' + e.baslik + '»)' : '') +
                 '. Yardımcı olabilir misiniz?', ''];
        if (ad) L.push('Ad Soyad: ' + ad);
        if (ep) L.push('E-posta: ' + ep);
        return 'https://wa.me/' + encodeURIComponent(n) + '?text=' + encodeURIComponent(L.join('\n'));
    }
    function perdeHtml(e) {
        var T = turBul(e.tur), wp = wpBag(e);
        return '<div class="hep-kutu">' +
            '<div class="hep-ikon" style="background:' + T.renk[0] + ';color:' + T.renk[1] + ';">' + svg(T.ik) + '</div>' +
            '<h2>' + esc(e.baslik || 'Hesabınız kullanıma kapatıldı') + '</h2>' +
            (e.mesaj ? '<p class="hep-mesaj">' + esc(e.mesaj) + '</p>' : '') +
            '<div class="hep-kosul">' + svg(e.kosul === 'odeme' ? 'odeme' : (e.kosul === 'sure' ? 'saat' : 'kilit')) +
              '<span>' + esc(kosulYazi(e)) + '</span></div>' +
            '<div class="hep-tus">' +
              (e.kosul === 'odeme' ? '<button type="button" class="hep-ode" data-hep="ode">' + svg('odeme') + 'Ödeme yap</button>' : '') +
              (wp ? '<a class="hep-wp" href="' + esc(wp) + '" target="_blank" rel="noopener">' + svg('wp', true) + 'Yöneticiye yaz</a>' : '') +
              '<button type="button" class="hep-cik" data-hep="cik">' + svg('cik') + 'Çıkış yap</button>' +
            '</div>' +
            '<p class="hep-dip">Verileriniz silinmez; hesabınız açıldığında kaldığınız yerden devam edersiniz.</p>' +
            '</div>';
    }
    function perdeGoster(e) {
        if (!document.body) return;
        perdeStil();
        var p = document.getElementById(PERDE);
        if (!p) {
            p = document.createElement('div');
            p.id = PERDE;
            p.setAttribute('role', 'dialog');
            p.setAttribute('aria-modal', 'true');
            p.addEventListener('click', perdeTik);
            document.body.appendChild(p);
        }
        var imza = JSON.stringify([e.tur, e.baslik, e.mesaj, e.kosul, ms(e.bit), !!E().wpNumara]);
        if (p.getAttribute('data-imza') !== imza) { p.innerHTML = perdeHtml(e); p.setAttribute('data-imza', imza); }
        if (p.style.display !== 'flex') {
            p.style.display = 'flex';
            try { var lm = document.getElementById('login-modal'); if (lm) lm.classList.remove('active'); } catch (x) { }
        }
        document.documentElement.classList.add('hep-engelli');
    }
    function perdeKaldir() {
        var p = document.getElementById(PERDE);
        if (p) p.style.display = 'none';
        document.documentElement.classList.remove('hep-engelli');
        document.documentElement.classList.remove('hep-odeme');
    }
    function perdeTik(ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest('[data-hep]') : null;
        if (!t) return;
        var is = t.getAttribute('data-hep');
        if (is === 'cik') {
            if (E().cikis) E().cikis();
            else { try { firebase.auth().signOut().then(function () { location.reload(); }); } catch (x) { location.reload(); } }
        } else if (is === 'ode') {
            var D = window.KidefDestek;
            if (!D || typeof D.engelOde !== 'function') { uyar('Ödeme penceresi şu an açılamıyor; biraz sonra yeniden deneyin.'); return; }
            _odeme = Date.now();
            document.documentElement.classList.add('hep-odeme');                /* ödeme penceresi ve uyarılar perdenin üstünde */
            D.engelOde();
        }
    }
    /* Firebase'in tarayıcıdaki oturum kaydı (yalnız localStorage; sistem/kapi.js'teki gibi) */
    function yerelOturum() {
        try {
            for (var i = 0; i < localStorage.length; i++) {
                var k = localStorage.key(i);
                if (k && k.indexOf('firebase:authUser:') === 0) {
                    var v = JSON.parse(localStorage.getItem(k) || 'null');
                    if (v && v.uid && !v.isAnonymous) return v.uid;
                }
            }
        } catch (e) { }
        return null;
    }
    /* her 1,5 sn: belge geldiyse karar onun; gelmediyse bu tarayıcıdaki son bilinen (kidefEngelDurum) */
    EG.uygula = function () {
        var b = benim(), uid = b.uid;
        if (document.documentElement.classList.contains('hep-odeme')) {
            if (document.getElementById('dstOrt')) _odeme = Date.now();
            else if (Date.now() - _odeme > 15000) document.documentElement.classList.remove('hep-odeme');
        }
        if (uid === null) { perdeKaldir(); return; }                         /* oturum kapalı */
        if (uid && b.belge) {
            var en = b.belge.engel;
            if (b.belge.role !== 'admin' && aktif(en)) { yaz(K_ENGEL, { uid: uid, e: duz(en) }); perdeGoster(en); }
            else {
                var c = al(K_ENGEL, null);
                if (c && c.uid === uid) sil(K_ENGEL);
                perdeKaldir();
            }
            return;
        }
        var c2 = al(K_ENGEL, null), ou = uid || yerelOturum();
        if (c2 && ou && c2.uid === ou && aktif(c2.e)) perdeGoster(c2.e); else perdeKaldir();
    };

    /* ---------------------------------------------------- ödeme onayı: şartı ödeme olan engeller kalkar */
    function kaldirYaz(uid, e, neden) {
        var D = db(), F = FV();
        if (!D || !F) return Promise.reject(new Error('bağlantı yok'));
        var g = { engel: F.delete() };
        if (e) g.engelSon = { tur: String(e.tur || ''), baslik: String(e.baslik || ''), t: ms(e.t), kalkti: Date.now(), neden: neden || 'yonetici' };
        return D.collection('kullanicilar').doc(uid).update(g);
    }
    /* hesap/destek.js › onayla ve elleEkle: uid'nin ödemesi onaylandı → kendi engeli ve ogt'si uid olan engeller (şart ödeme) */
    EG.odemeGeldi = function (uid) {
        var D = db();
        if (!D || !uid) return Promise.resolve(0);
        var n = 0, ad = [];
        var kaldir = function (u, v) {
            return kaldirYaz(u, v.engel, 'odeme').then(function () {
                n++; bilinenYaz(u, null);
                ad.push((v.name && v.name !== 'Belirtilmedi') ? v.name : (v.email || u));
            }, function () { });
        };
        var p1 = D.collection('kullanicilar').doc(uid).get().then(function (s) {
            var v = s.exists ? (s.data() || {}) : {};
            if (v.engel && v.engel.kosul === 'odeme') return kaldir(uid, v);
        }, function () { });
        var p2 = D.collection('kullanicilar').where('engel.ogt', '==', uid).get().then(function (q) {
            var L = [];
            q.forEach(function (d) {
                var v = d.data() || {};
                if (d.id !== uid && v.engel && v.engel.kosul === 'odeme') L.push(kaldir(d.id, v));
            });
            return Promise.all(L);
        }, function () { });
        return Promise.all([p1, p2]).then(function () { EG.sonKalkan = ad; if (n) listeTazele(); return n; });
    };

    /* ==================================================================== yönetici */
    var _bilinen = {};                                                       /* bu oturumda yazılan / kaldırılan (önbellekten önce) */
    function bilinenYaz(uid, e) {
        _bilinen[uid] = e;
        tusTazele(uid);
        try { document.dispatchEvent(new CustomEvent('kidef:engel', { detail: { uid: uid, engel: e } })); } catch (x) { }
    }
    function durumu(uid, e) { return Object.prototype.hasOwnProperty.call(_bilinen, uid) ? _bilinen[uid] : e; }
    EG.durumu = durumu;
    function yStil() {
        if (document.getElementById('hepYStil')) return;
        var s = document.createElement('style');
        s.id = 'hepYStil';
        var F = 'font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;';
        s.textContent = [
            '.hep-eng-tus{display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#FDECEA;color:#B03A2E;cursor:pointer}',
            '.hep-eng-tus svg{width:16px;height:16px;flex:none}',
            '.hep-eng-tus.var{background:#C0392B;color:#fff}',
            '#ogdKutu .ogd-tus.hep-eng-tus{background:#FDECEA;color:#B03A2E}',
            '#ogdKutu .ogd-tus.hep-eng-tus.var{background:#C0392B;color:#fff}',
            '#student-card-overlay .sc-engel{padding:12px 14px;border:none;border-radius:10px;font-weight:700;font-family:inherit;font-size:.95rem}',
            '.hep-eng-rozet{display:inline-block;font-size:.72rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#FDECEA;color:#B03A2E;',
            ' border:1px solid #F5C6C1;margin-left:6px;vertical-align:middle;white-space:nowrap}',
            '.hep-eng-rozet[hidden]{display:none}',
            '#hepYonOrt{position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;',
            ' padding:16px;box-sizing:border-box;' + F + '}',
            '#hepYonOrt .hy-kutu{width:min(640px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:20px;',
            ' box-shadow:0 30px 70px rgba(15,23,42,.3);color:#2C3E50;box-sizing:border-box}',
            '#hepYonOrt .hy-yuk{margin:0;padding:28px;text-align:center;color:#7f8c8d}',
            '#hepYonOrt .hy-bas{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #EEF2F6;position:sticky;top:0;background:#fff;z-index:1}',
            '#hepYonOrt .hy-bas .hy-ik{width:40px;height:40px;border-radius:12px;background:#FDECEA;color:#C0392B;display:flex;align-items:center;justify-content:center;flex:none}',
            '#hepYonOrt .hy-bas .hy-ik svg{width:22px;height:22px}',
            '#hepYonOrt .hy-bas .hy-kim{min-width:0}',
            '#hepYonOrt .hy-bas b{display:block;font-size:1.05rem}',
            '#hepYonOrt .hy-bas small{display:block;color:#8A94A3;font-size:.82rem;overflow-wrap:anywhere}',
            '#hepYonOrt .hy-kapat{margin-left:auto;flex:none;border:0;background:#F1F5F9;border-radius:12px;width:44px;height:44px;font-size:1.5rem;cursor:pointer;color:#5B6B7F}',
            '#hepYonOrt .hy-bol{padding:14px 16px;border-bottom:1px solid #F3F5F8}',
            '#hepYonOrt .hy-et{font-size:.74rem;font-weight:800;letter-spacing:.06em;color:#8A94A3;margin:0 0 8px}',
            '#hepYonOrt .hy-sablon{display:flex;flex-wrap:wrap;gap:8px}',
            '#hepYonOrt .hy-sablon button{display:inline-flex;align-items:center;gap:7px;border:1px solid #E3E9F1;background:#F7F9FC;color:#2C3E50;',
            ' border-radius:999px;padding:0 14px;font-weight:700;font-size:.88rem;cursor:pointer;min-height:42px;font-family:inherit}',
            '#hepYonOrt .hy-sablon button svg{width:17px;height:17px;flex:none}',
            '#hepYonOrt .hy-sablon button.sec{background:#2C3E50;border-color:#2C3E50;color:#fff}',
            '#hepYonOrt .hy-l{display:block;font-size:.8rem;font-weight:800;color:#5B6B7F;margin:10px 0 5px}',
            '#hepYonOrt .hy-l:first-child{margin-top:0}',
            '#hepYonOrt input[type=text],#hepYonOrt textarea,#hepYonOrt select{width:100%;box-sizing:border-box;border:1px solid #D8E2EC;border-radius:12px;',
            ' padding:11px 12px;font:inherit;font-size:.95rem;color:#1F2A37;background:#fff}',
            '#hepYonOrt textarea{min-height:120px;resize:vertical;line-height:1.5}',
            '#hepYonOrt .hy-kosullar{display:grid;gap:8px}',
            '#hepYonOrt .hy-kosul{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border:1px solid #E3E9F1;border-radius:14px;cursor:pointer;background:#fff}',
            '#hepYonOrt .hy-kosul.sec{border-color:#2C3E50;background:#F4F7FB;box-shadow:inset 0 0 0 1px #2C3E50}',
            '#hepYonOrt .hy-kosul input[type=radio]{margin:2px 0 0;width:20px;height:20px;flex:none}',
            '#hepYonOrt .hy-kosul b{display:block;font-size:.95rem}',
            '#hepYonOrt .hy-kosul small{display:block;color:#6B7886;font-size:.82rem;margin-top:2px;line-height:1.45}',
            '#hepYonOrt .hy-kosul input[type=number]{width:84px;border:1px solid #D8E2EC;border-radius:10px;padding:7px 8px;font:inherit;margin:0 6px}',
            '#hepYonOrt .hy-ogt{margin-top:8px}',
            '#hepYonOrt .hy-mevcut{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;background:#FDECEA;border:1px solid #F5C6C1;border-radius:14px;',
            ' padding:12px 14px;color:#7B241C}',
            '#hepYonOrt .hy-mevcut .hy-m-yazi{flex:1 1 240px;min-width:0;font-size:.9rem;line-height:1.5}',
            '#hepYonOrt .hy-mevcut b{display:block;font-size:.98rem}',
            '#hepYonOrt .hy-kaldir{flex:none;border:0;background:#fff;color:#1E8449;border-radius:12px;padding:0 14px;min-height:44px;font-weight:800;',
            ' cursor:pointer;box-shadow:inset 0 0 0 1px #BFE6CF;font-family:inherit}',
            '#hepYonOrt .hy-onizleme{background:#F4F7FB}',
            '#hepYonOrt .hy-on{background:#fff;border-radius:16px;padding:16px;text-align:center;box-shadow:0 4px 14px rgba(15,42,67,.08)}',
            '#hepYonOrt .hy-on-ik{width:48px;height:48px;margin:0 auto 6px;border-radius:15px;display:flex;align-items:center;justify-content:center}',
            '#hepYonOrt .hy-on-ik svg{width:26px;height:26px}',
            '#hepYonOrt .hy-on h4{margin:4px 0 6px;font-size:1.05rem;color:#14263A}',
            '#hepYonOrt .hy-on p{margin:0 0 8px;font-size:.88rem;color:#41505F;line-height:1.55;white-space:pre-line}',
            '#hepYonOrt .hy-on-k{font-size:.82rem;color:#5B6B7F;background:#F4F7FB;border-radius:10px;padding:6px 10px;display:inline-block}',
            '#hepYonOrt .hy-tus{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:12px 16px;position:sticky;bottom:0;background:#fff;border-top:1px solid #EEF2F6}',
            '#hepYonOrt .hy-tus button{border:0;border-radius:12px;padding:0 20px;min-height:46px;font-weight:800;font-size:.95rem;cursor:pointer;font-family:inherit}',
            '#hepYonOrt .hy-vazgec{background:#F1F5F9;color:#2C3E50}',
            '#hepYonOrt .hy-kaydet{background:#C0392B;color:#fff;box-shadow:0 6px 16px rgba(192,57,43,.25)}',
            '#hepYonOrt .hy-kaydet[disabled]{opacity:.6;cursor:default}',
            '#hepYonOrt .hy-hata{color:#B03A2E;font-size:.85rem;font-weight:700;margin:8px 0 0;min-height:1em}',
            '#admin-engel .hl-ust{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}',
            '#admin-engel .hl-ust input{flex:1 1 220px;min-width:0;border:1px solid #D8E2EC;border-radius:10px;padding:10px 12px;font:inherit;font-size:.92rem}',
            '#admin-engel .hl-ust button{border:0;border-radius:10px;padding:0 14px;min-height:42px;font-weight:800;cursor:pointer;font-family:inherit}',
            '#admin-engel .hl-bul{background:#2C3E50;color:#fff}',
            '#admin-engel .hl-yenile{background:#F1F5F9;color:#2C3E50}',
            '#admin-engel .hl-say{font-size:.88rem;color:#5B6B7F;font-weight:800;margin:0 0 10px}',
            '#admin-engel .hl-kart{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:flex-start;padding:12px 14px;margin:0 0 10px;border-radius:14px;',
            ' background:#fff;border:1px solid #E6ECF3;box-shadow:0 2px 8px rgba(15,42,67,.05)}',
            '#admin-engel .hl-kart.bitti{opacity:.75}',
            '#admin-engel .hl-sol{flex:1 1 260px;min-width:0}',
            '#admin-engel .hl-ad{font-weight:800;color:#2c3e50}',
            '#admin-engel .hl-alt{font-size:.8rem;color:#8A94A3;overflow-wrap:anywhere}',
            '#admin-engel .hl-baslik{margin-top:6px;font-weight:700;color:#7B241C;overflow-wrap:anywhere}',
            '#admin-engel .hl-cipler{display:flex;flex-wrap:wrap;gap:6px;margin-top:7px}',
            '#admin-engel .hl-cip{font-size:.76rem;font-weight:800;padding:3px 9px;border-radius:999px;background:#F4F7FB;color:#4A5A6B;border:1px solid #E3E9F1}',
            '#admin-engel .hl-cip.odeme{background:#FEF1E4;color:#B9690F;border-color:#F8DDB8}',
            '#admin-engel .hl-cip.sure{background:#E8F1FB;color:#1F6FB2;border-color:#CFE3F7}',
            '#admin-engel .hl-cip.yonetici{background:#FDECEA;color:#B03A2E;border-color:#F5C6C1}',
            '#admin-engel .hl-cip.bitti{background:#EEF2F6;color:#7F8C8D}',
            '#admin-engel .hl-tus{display:flex;gap:8px;flex-wrap:wrap}',
            '#admin-engel .hl-tus button{border:0;border-radius:10px;padding:0 14px;min-height:42px;font-weight:800;font-size:.86rem;cursor:pointer;font-family:inherit}',
            '#admin-engel .hl-duzen{background:#F1F5F9;color:#2C3E50}',
            '#admin-engel .hl-kaldir{background:#E8F6EF;color:#1E8449}',
            '#admin-engel .hl-bos{color:#7f8c8d;font-size:.9rem;margin:0}',
            '#admin-engel-badge .hl-rozet{background:#C0392B;color:#fff;border-radius:12px;padding:1px 9px;font-size:.75rem;margin-left:8px}',
            '@media (max-width:520px){#hepYonOrt{padding:0;align-items:stretch}#hepYonOrt .hy-kutu{max-height:100vh;border-radius:0;width:100%}}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
    }
    /* «Engelle» düğmesi (öğretmen penceresi, öğrenci kartı, öğretmen olabilecek öğrenciler); sayfadaki bütün düğmeler
       ve rozetler yazınca / kaldırınca yerinde tazelenir */
    function tusIc(a) { return svg('kilit') + '<span>' + (a ? 'Engelli' : 'Engelle') + '</span>'; }
    EG.tusHtml = function (uid, engel, sinif, bilgi) {
        yStil();
        bilgi = bilgi || {};
        var e = durumu(uid, engel), a = aktif(e);
        return '<button type="button" class="' + esc(sinif || '') + ' hep-eng-tus' + (a ? ' var' : '') + '" data-eng-uid="' + esc(uid) + '"' +
            (bilgi.ad ? ' data-eng-ad="' + esc(bilgi.ad) + '"' : '') + (bilgi.email ? ' data-eng-ep="' + esc(bilgi.email) + '"' : '') +
            (bilgi.rol ? ' data-eng-rol="' + esc(bilgi.rol) + '"' : '') +
            (bilgi.ogtler && bilgi.ogtler.length ? ' data-eng-ogt="' + esc(bilgi.ogtler.filter(Boolean).join(',')) + '"' : '') +
            ' title="' + esc(a ? 'Engelli: ' + (e.baslik || '') : 'Mesajlı, şartlı engel') + '">' + tusIc(a) + '</button>';
    };
    EG.rozetHtml = function (uid, engel) {
        yStil();
        var e = durumu(uid, engel), a = aktif(e);
        return '<span class="hep-eng-rozet" data-eng-rozet="' + esc(uid) + '"' + (a ? ' title="' + esc(e.baslik || '') + '"' : ' hidden') + '>Engelli</span>';
    };
    function tusTazele(uid) {
        var e = _bilinen[uid], a = aktif(e);
        var s = String(uid).replace(/["\\]/g, '\\$&');
        [].forEach.call(document.querySelectorAll('[data-eng-uid="' + s + '"]'), function (b) {
            b.classList.toggle('var', a);
            b.innerHTML = tusIc(a);
            b.title = a ? 'Engelli: ' + (e.baslik || '') : 'Mesajlı, şartlı engel';
        });
        [].forEach.call(document.querySelectorAll('[data-eng-rozet="' + s + '"]'), function (r) {
            if (a) { r.removeAttribute('hidden'); r.title = e.baslik || ''; } else r.setAttribute('hidden', '');
        });
    }
    document.addEventListener('click', function (ev) {
        var t = ev.target && ev.target.closest ? ev.target.closest('[data-eng-uid]') : null;
        if (!t) return;
        ev.preventDefault(); ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        EG.yonet(t.getAttribute('data-eng-uid'), { ad: t.getAttribute('data-eng-ad') || '', email: t.getAttribute('data-eng-ep') || '',
            rol: t.getAttribute('data-eng-rol') || '',
            ogtler: String(t.getAttribute('data-eng-ogt') || '').split(',').filter(Boolean).map(function (u) { return { uid: u, ad: '' }; }) });
    }, true);

    function adminMi() {
        var b = benim();
        if (b.rol === 'admin') return true;
        try { return typeof appState !== 'undefined' && appState && appState.userRole === 'admin'; } catch (e) { return false; }
    }
    function yKapat() {
        var o = document.getElementById('hepYonOrt');
        if (o) o.remove();
        document.removeEventListener('keydown', yEsc, true);
    }
    function yEsc(e) {
        if (e.key !== 'Escape' || !document.getElementById('hepYonOrt')) return;
        e.preventDefault(); e.stopPropagation();
        yKapat();
    }
    function yOrtam() {
        yStil();
        var o = document.getElementById('hepYonOrt');
        if (!o) {
            o = document.createElement('div');
            o.id = 'hepYonOrt';
            o.addEventListener('click', function (e) { if (e.target === o) yKapat(); });
            document.body.appendChild(o);
            document.addEventListener('keydown', yEsc, true);
        }
        return o;
    }
    /* aday öğretmenlerin adları: yönetici panelindeki öğretmen listesinden, yoksa belgesinden (en çok 6) */
    function adlarTamamla(A) {
        var D = db(), T = window._adminOgretmenler || {}, oku = [];
        Object.keys(A).forEach(function (u) {
            if (!A[u] && T[u]) A[u] = T[u].ad || T[u].email || '';
            if (!A[u] && oku.length < 6) oku.push(u);
        });
        return Promise.all(oku.map(function (u) {
            return D.collection('kullanicilar').doc(u).get().then(function (s) {
                var v = s.exists ? (s.data() || {}) : null;
                if (!v || (v.role !== 'teacher' && v.role !== 'admin')) { delete A[u]; return; }
                A[u] = (v.name && v.name !== 'Belirtilmedi') ? v.name : (v.email || u);
            }, function () { A[u] = A[u] || u; });
        })).then(function () { return A; });
    }
    /* yönetici penceresi: uid'nin engeli (yoksa yeni) — bilgi: {ad, email, rol, ogtler: [{uid, ad}]} */
    EG.yonet = function (uid, bilgi) {
        bilgi = bilgi || {};
        var D = db();
        if (!uid || !D) return;
        if (!adminMi()) { uyar('Bu işlem yalnız yöneticiye açık.'); return; }
        if (uid === benim().uid) { uyar('Kendi hesabını engelleyemezsin.'); return; }
        var o = yOrtam();
        o.innerHTML = '<div class="hy-kutu" role="dialog" aria-modal="true" aria-label="Hesabı engelle"><p class="hy-yuk">Yükleniyor…</p></div>';
        Promise.all([
            D.collection('kullanicilar').doc(uid).get(),
            D.collection('ogrenciBaglari').where('uid', '==', uid).get().then(null, function () { return null; })
        ]).then(function (r) {
            var v = r[0].exists ? (r[0].data() || {}) : null;
            if (!v) throw new Error('hesap bulunamadı');
            if (v.role === 'admin') { yKapat(); uyar('Yönetici hesabı engellenemez.'); return null; }
            var A = {};
            if (v.role !== 'teacher') {
                var co = (v.cihazOgt && typeof v.cihazOgt === 'object') ? v.cihazOgt : {};
                Object.keys(co).forEach(function (u) { A[u] = ''; });
                if (r[1]) r[1].forEach(function (d) {
                    var b = d.data() || {};
                    if (b.ogretmenUid && b.durum === 'onayli') A[String(b.ogretmenUid)] = A[String(b.ogretmenUid)] || String(b.ogretmenAd || '');
                });
                (bilgi.ogtler || []).forEach(function (x) { if (x && x.uid) A[x.uid] = A[x.uid] || x.ad || ''; });
            }
            delete A[uid];
            return adlarTamamla(A).then(function (A2) { yCiz(uid, v, A2, bilgi); });
        }).catch(function (e) { yKapat(); uyar('Hesap okunamadı: ' + hataYaz(e)); });
    };
    function onHtml(S) {
        var T = turBul(S.tur), e = { kosul: S.kosul, bit: Date.now() + (S.gun || 7) * GUN };
        return '<div class="hy-on"><div class="hy-on-ik" style="background:' + T.renk[0] + ';color:' + T.renk[1] + ';">' + svg(T.ik) + '</div>' +
            '<h4>' + esc(S.baslik || 'Başlık yazın') + '</h4>' + (S.mesaj ? '<p>' + esc(S.mesaj) + '</p>' : '') +
            '<span class="hy-on-k">' + esc(kosulYazi(e)) + '</span></div>';
    }
    function yCiz(uid, v, A, bilgi) {
        var o = document.getElementById('hepYonOrt');
        if (!o) return;
        var rol = v.role === 'teacher' ? 'teacher' : 'student';
        var ad = (v.name && v.name !== 'Belirtilmedi') ? v.name : (bilgi.ad || v.email || uid);
        var e = v.engel && typeof v.engel === 'object' ? v.engel : null, var_ = aktif(e);
        var L = TURLER.filter(function (t) { return !t.rol || t.rol === rol; });
        var ilk = var_ ? turBul(e.tur) : L[0];
        var kalanGun = (var_ && e.kosul === 'sure') ? Math.max(1, Math.ceil((ms(e.bit) - Date.now()) / GUN)) : (ilk.gun || 7);
        var S = { tur: ilk.id, baslik: var_ ? String(e.baslik || '') : ilk.baslik, mesaj: var_ ? String(e.mesaj || '') : ilk.mesaj,
                  kosul: var_ ? e.kosul : ilk.kosul, gun: kalanGun, ogt: var_ ? String(e.ogt || '') : '' };
        var adaylar = Object.keys(A);
        var mevcut = !e ? '' :
            '<div class="hy-bol"><div class="hy-mevcut"><div class="hy-m-yazi"><b>' + (var_ ? 'Şu an engelli' : 'Süresi dolmuş engel') + ': ' +
              esc(e.baslik || '') + '</b>' + esc(kosulYazi(e)) + (ms(e.t) ? ' · ' + esc(gunYaz(ms(e.t))) + ' tarihinde kondu' : '') +
              (e.ogt && A[e.ogt] ? ' · ' + esc(A[e.ogt]) + ' ödeyince de kalkar' : '') + '</div>' +
              '<button type="button" class="hy-kaldir" data-hy="kaldir">' + (var_ ? 'Engeli kaldır' : 'Kaydı temizle') + '</button></div></div>';
        o.innerHTML =
            '<div class="hy-kutu" role="dialog" aria-modal="true" aria-label="Hesabı engelle">' +
              '<div class="hy-bas"><span class="hy-ik">' + svg('kilit') + '</span><span class="hy-kim"><b>' + (var_ ? 'Engeli düzenle' : 'Hesabı engelle') +
                '</b><small>' + esc(ad) + (v.email && v.email !== ad ? ' · ' + esc(v.email) : '') + ' · ' + (rol === 'teacher' ? 'öğretmen' : 'öğrenci') +
                '</small></span><button type="button" class="hy-kapat" data-hy="kapat" aria-label="Kapat">&times;</button></div>' +
              mevcut +
              '<div class="hy-bol"><div class="hy-et">HAZIR MESAJ</div><div class="hy-sablon">' +
                L.map(function (t) {
                    return '<button type="button" data-hy-tur="' + t.id + '"' + (t.id === S.tur ? ' class="sec"' : '') + '>' + svg(t.ik) + esc(t.ad) + '</button>';
                }).join('') + '</div></div>' +
              '<div class="hy-bol"><label class="hy-l" for="hyBaslik">Başlık</label><input type="text" id="hyBaslik" maxlength="90" value="' + esc(S.baslik) + '">' +
                '<label class="hy-l" for="hyMesaj">Mesaj</label><textarea id="hyMesaj" maxlength="900">' + esc(S.mesaj) + '</textarea></div>' +
              '<div class="hy-bol"><div class="hy-et">NE ZAMAN KALKSIN</div><div class="hy-kosullar">' +
                '<label class="hy-kosul" data-hy-k="odeme"><input type="radio" name="hyKosul" value="odeme"><span><b>Ödeme yapınca</b>' +
                  '<small>Bu hesabın ödemesini onayladığında kendiliğinden kalkar; hesap sahibine «Ödeme yap» düğmesi çıkar.</small>' +
                  (rol === 'student' && adaylar.length
                    ? '<select class="hy-ogt" id="hyOgt"><option value="">Yalnız bu hesabın ödemesi</option>' + adaylar.map(function (u) {
                        return '<option value="' + esc(u) + '"' + (u === S.ogt ? ' selected' : '') + '>' + esc(A[u] || u) + ' (öğretmen hesabı) ödeyince de</option>';
                      }).join('') + '</select>' : '') + '</span></label>' +
                '<label class="hy-kosul" data-hy-k="sure"><input type="radio" name="hyKosul" value="sure"><span><b>Süre dolunca</b>' +
                  '<small><input type="number" id="hyGun" min="1" max="365" step="1" inputmode="numeric" value="' + S.gun + '">gün sonra kendiliğinden kalkar.</small></span></label>' +
                '<label class="hy-kosul" data-hy-k="yonetici"><input type="radio" name="hyKosul" value="yonetici"><span><b>Ben kaldırana dek</b>' +
                  '<small>Yalnız «Engelli hesaplar» bölümünden ya da bu pencereden kaldırılır.</small></span></label>' +
              '</div><p class="hy-hata" id="hyHata" role="alert"></p></div>' +
              '<div class="hy-bol hy-onizleme"><div class="hy-et">HESAP SAHİBİ BUNU GÖRÜR</div><div id="hyOn"></div></div>' +
              '<div class="hy-tus"><button type="button" class="hy-vazgec" data-hy="kapat">Vazgeç</button>' +
                '<button type="button" class="hy-kaydet" data-hy="kaydet">' + (var_ ? 'Engeli güncelle' : 'Engelle') + '</button></div>' +
            '</div>';
        var kutu = o.querySelector('.hy-kutu');
        var oku = function () {
            var k = kutu.querySelector('input[name=hyKosul]:checked');
            S.kosul = k ? k.value : S.kosul;
            S.baslik = String(kutu.querySelector('#hyBaslik').value || '').trim();
            S.mesaj = String(kutu.querySelector('#hyMesaj').value || '').trim();
            S.gun = Math.round(+kutu.querySelector('#hyGun').value || 0);
            var so = kutu.querySelector('#hyOgt');
            S.ogt = so ? so.value : '';
        };
        var ciz = function () {
            [].forEach.call(kutu.querySelectorAll('[data-hy-k]'), function (l) {
                var on = l.getAttribute('data-hy-k') === S.kosul;
                l.classList.toggle('sec', on);
                l.querySelector('input[type=radio]').checked = on;
            });
            kutu.querySelector('#hyOn').innerHTML = onHtml(S);
        };
        kutu.addEventListener('click', function (ev) {
            var t = ev.target;
            var tb = t.closest && t.closest('[data-hy-tur]');
            if (tb) {
                oku();
                var T = turBul(tb.getAttribute('data-hy-tur'));
                S.tur = T.id; S.baslik = T.baslik; S.mesaj = T.mesaj; S.kosul = T.kosul;
                if (T.gun) S.gun = T.gun;
                kutu.querySelector('#hyBaslik').value = S.baslik;
                kutu.querySelector('#hyMesaj').value = S.mesaj;
                kutu.querySelector('#hyGun').value = S.gun;
                [].forEach.call(kutu.querySelectorAll('[data-hy-tur]'), function (b) { b.classList.toggle('sec', b === tb); });
                ciz();
                if (T.id === 'ozel') kutu.querySelector('#hyBaslik').focus();
                return;
            }
            var is = t.closest && t.closest('[data-hy]');
            if (!is) return;
            var ne = is.getAttribute('data-hy');
            if (ne === 'kapat') yKapat();
            else if (ne === 'kaldir') yKaldir(uid, ad, e);
            else if (ne === 'kaydet') { oku(); yKaydet(uid, ad, rol, S, is); }
        });
        kutu.addEventListener('change', function (ev) {
            if (ev.target && ev.target.name === 'hyKosul') { oku(); ciz(); }
            else if (ev.target && ev.target.id === 'hyOgt') { oku(); if (S.ogt) { S.kosul = 'odeme'; ciz(); } }
        });
        kutu.addEventListener('input', function (ev) {
            var id = ev.target && ev.target.id;
            if (id === 'hyBaslik' || id === 'hyMesaj' || id === 'hyGun') { oku(); if (id === 'hyGun') S.kosul = 'sure'; ciz(); }
        });
        ciz();
        try { kutu.querySelector('.hy-kaydet').focus({ preventScroll: true }); } catch (x) { }
    }
    function yKaydet(uid, ad, rol, S, tus) {
        var h = document.getElementById('hyHata'), D = db(), F = FV();
        var hata = function (m) { if (h) h.textContent = m; };
        if (!S.baslik) return hata('Başlık yazın.');
        if (!S.mesaj) return hata('Mesaj yazın.');
        if (S.kosul === 'sure' && !(S.gun >= 1 && S.gun <= 365)) return hata('Süre 1 ile 365 gün arasında olmalı.');
        if (!D || !F) return hata('Bağlantı yok.');
        var veri = { tur: S.tur, baslik: S.baslik.slice(0, 90), mesaj: S.mesaj.slice(0, 900), kosul: S.kosul,
                     bit: S.kosul === 'sure' ? Date.now() + S.gun * GUN : 0, ogt: (S.kosul === 'odeme' && S.ogt) ? S.ogt : '',
                     t: F.serverTimestamp(), yazan: benim().uid || '' };
        tus.disabled = true;
        hata('');
        D.collection('kullanicilar').doc(uid).update({ engel: veri }).then(function () {
            var yerel = {};
            Object.keys(veri).forEach(function (k) { yerel[k] = veri[k]; });
            yerel.t = Date.now();
            bilinenYaz(uid, yerel);
            yKapat();
            uyar('«' + ad + '» engellendi: ' + veri.baslik + '. ' + (veri.kosul === 'odeme' ? 'Ödemesi onaylanınca kendiliğinden kalkar.'
                 : veri.kosul === 'sure' ? gunYaz(veri.bit) + ' tarihinde kendiliğinden kalkar.' : 'Sen kaldırana dek sürer.'));
            listeTazele();
        }, function (e) { tus.disabled = false; hata('Yazılamadı: ' + hataYaz(e)); });
    }
    function yKaldir(uid, ad, e) {
        sor('«' + ad + '» hesabının engeli kaldırılsın mı? Hesap hemen yeniden kullanılabilir olur.').then(function (evet) {
            if (!evet) return;
            kaldirYaz(uid, e, 'yonetici').then(function () {
                bilinenYaz(uid, null);
                yKapat();
                uyar('«' + ad + '» hesabının engeli kaldırıldı.');
                listeTazele();
            }, function (x) { uyar('Kaldırılamadı: ' + hataYaz(x)); });
        });
    }

    /* ---------------------------------------------------- «Engelli hesaplar» bölümü (hesap/teacher-admin.js) */
    var _liste = null;
    function listeTazele() {
        var k = document.getElementById('admin-engel');
        if (k && _liste) EG.listeCiz(k);
    }
    function kosulCip(e) {
        if (!aktif(e)) return '<span class="hl-cip bitti">süresi doldu</span>';
        if (e.kosul === 'odeme') return '<span class="hl-cip odeme">ödeme yapınca kalkar</span>';
        if (e.kosul === 'sure') {
            var g = Math.max(1, Math.ceil((ms(e.bit) - Date.now()) / GUN));
            return '<span class="hl-cip sure">' + g + ' gün kaldı · ' + esc(gunYaz(ms(e.bit))) + '</span>';
        }
        return '<span class="hl-cip yonetici">sen kaldırana dek</span>';
    }
    function rozetSay(n) {
        var r = document.getElementById('admin-engel-badge');
        if (r) r.innerHTML = n ? '<span class="hl-rozet">' + n + '</span>' : '';
    }
    EG.listeCiz = function (kap) {
        kap = kap || document.getElementById('admin-engel');
        var D = db();
        if (!kap) return;
        yStil();
        if (!D) { kap.innerHTML = '<p class="hl-bos">Bu bölüm çevrimdışıyken kullanılamaz.</p>'; return; }
        if (!kap.querySelector('.hl-ust')) {
            kap.innerHTML = '<div class="hl-ust"><input type="search" id="hlAra" placeholder="E-postayla hesap bul (öğrenci ya da öğretmen)"' +
                ' autocomplete="off" inputmode="email"><button type="button" class="hl-bul" data-hl="bul">Bul</button>' +
                '<button type="button" class="hl-yenile" data-hl="yenile">Yenile</button></div><div id="hlListe"><p class="hl-bos">Yükleniyor…</p></div>';
            kap.addEventListener('click', function (ev) {
                var t = ev.target && ev.target.closest ? ev.target.closest('[data-hl]') : null;
                if (!t || !kap.contains(t)) return;
                var ne = t.getAttribute('data-hl'), kart = t.closest('[data-hl-uid]'), u = kart && kart.getAttribute('data-hl-uid');
                if (ne === 'yenile') EG.listeCiz(kap);
                else if (ne === 'bul') bul(kap);
                else if (ne === 'duzen' && u) EG.yonet(u, {});
                else if (ne === 'kaldir' && u) {
                    var x = (_liste || []).filter(function (y) { return y.uid === u; })[0];
                    if (x) yKaldir(u, x.ad, x.e);
                }
            });
            kap.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter' && ev.target && ev.target.id === 'hlAra') { ev.preventDefault(); bul(kap); }
            });
        }
        var L = kap.querySelector('#hlListe');
        D.collection('kullanicilar').where('engel.kosul', 'in', ['odeme', 'sure', 'yonetici']).get().then(function (snap) {
            var X = [];
            snap.forEach(function (d) {
                var v = d.data() || {}, e = v.engel;                         /* sunucudan taze: bu oturumun kaydı da güncellenir */
                if (Object.prototype.hasOwnProperty.call(_bilinen, d.id)) _bilinen[d.id] = e || null;
                if (!e) return;
                X.push({ uid: d.id, ad: (v.name && v.name !== 'Belirtilmedi') ? v.name : (v.email || d.id), email: v.email || '',
                         rol: v.role === 'teacher' ? 'öğretmen' : 'öğrenci', e: e, a: aktif(e) });
            });
            X.sort(function (a, b) { return (b.a - a.a) || (ms(b.e.t) - ms(a.e.t)); });
            _liste = X;
            var n = X.filter(function (x) { return x.a; }).length;
            rozetSay(n);
            if (!X.length) { L.innerHTML = '<p class="hl-bos">Engelli hesap yok. Bir hesabı engellemek için yukarıda e-postasını ara ya da ' +
                                           'öğretmen penceresindeki, öğrenci kartındaki «Engelle»ye bas.</p>'; return; }
            L.innerHTML = '<p class="hl-say">' + n + ' engelli hesap' + (X.length > n ? ' · ' + (X.length - n) + ' süresi dolmuş' : '') + '</p>' +
                X.map(function (x) {
                    return '<div class="hl-kart' + (x.a ? '' : ' bitti') + '" data-hl-uid="' + esc(x.uid) + '">' +
                        '<div class="hl-sol"><div class="hl-ad">' + esc(x.ad) + '</div><div class="hl-alt">' + esc(x.email) + ' · ' + x.rol + '</div>' +
                          '<div class="hl-baslik">' + esc(x.e.baslik || '') + '</div>' +
                          '<div class="hl-cipler">' + kosulCip(x.e) + '<span class="hl-cip">' + esc(turBul(x.e.tur).ad) + '</span>' +
                            (ms(x.e.t) ? '<span class="hl-cip">' + esc(gunYaz(ms(x.e.t))) + '</span>' : '') + '</div></div>' +
                        '<div class="hl-tus"><button type="button" class="hl-duzen" data-hl="duzen">Düzenle</button>' +
                          '<button type="button" class="hl-kaldir" data-hl="kaldir">' + (x.a ? 'Kaldır' : 'Temizle') + '</button></div></div>';
                }).join('');
        }, function (e) {
            L.innerHTML = '<p class="hl-bos" style="color:#B03A2E;">Liste alınamadı: ' + esc(hataYaz(e)) + '</p>';
        });
    };
    function bul(kap) {
        var D = db(), g = kap.querySelector('#hlAra'), v = g ? String(g.value || '').trim() : '';
        if (!v) { if (g) g.focus(); return; }
        if (!D) return;
        var ara = function (x) {
            return D.collection('kullanicilar').where('email', '==', x).get().then(function (q) {
                var ilk = null;
                q.forEach(function (d) { if (!ilk) ilk = d; });
                return ilk;
            });
        };
        ara(v).then(function (ilk) {                                       /* yazıldığı gibi, olmazsa küçük harfle */
            return (ilk || v.toLowerCase() === v) ? ilk : ara(v.toLowerCase());
        }).then(function (ilk) {
            if (!ilk) { uyar('Bu e-postayla kayıtlı hesap bulunamadı: ' + v); return; }
            EG.yonet(ilk.id, {});
        }, function (e) { uyar('Aranamadı: ' + hataYaz(e)); });
    }
    /* yönetici paneli açılınca rozet bir kez (10 dk'da bir) */
    var _rozetZ = 0;
    function rozetBak() {
        if (!document.getElementById('admin-engel-badge') || !adminMi() || Date.now() - _rozetZ < 10 * 60e3) return;
        var D = db();
        if (!D) return;
        _rozetZ = Date.now();
        D.collection('kullanicilar').where('engel.kosul', 'in', ['odeme', 'sure', 'yonetici']).get().then(function (snap) {
            var n = 0;
            snap.forEach(function (d) { if (aktif((d.data() || {}).engel)) n++; });
            rozetSay(n);
        }, function () { });
    }

    /* ------------------------------------------------------------ akış */
    function tur() {
        try { korumaTur(); } catch (e) { }
        try { EG.uygula(); } catch (e) { }
        try { rozetBak(); } catch (e) { }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tur); else tur();
    setInterval(tur, 1500);
})();
