/* =====================================================================
   KİDEF · SINIFA DOĞRUDAN BAĞLANTI          (sistem/sinifbag.js)
   ---------------------------------------------------------------------
   Öğretmen (06.10.2026):
     "sınıf listesine tıklayınca ayrı sekmede açılsın."
     "ayrıca yeni sekme açılırken liste açılmalı, tekrar indexin yeni
      bi sekmede açılmasının anlamı yok."

   NE YAPIYOR: adrese sınıfa giden bir kapı açıyor —

       index.html?sinif=<seviyeId>&sube=<sinifId>

   Site TEK SAYFA olduğu için dosya yine index.html; ama öğretmen
   anasayfayı GÖRMÜYOR. Sayfa bu adresle açılırken daha ilk boyamadan
   önce üstüne sınıfın adını taşıyan bir "liste açılıyor" perdesi
   çekiliyor; arkada görünüm Listelerim'e geçip sınıf seçiliyor ve perde
   ancak liste OTURDUKTAN sonra kalkıyor. Öğretmenin gördüğü sıra:

       (perde: 5/A · liste açılıyor…)  →  5/A listesi

   Anasayfa, güncellemeler, galeri hiç görünmüyor.

   NİYE "OTURANA KADAR": sitenin açılış akışı (Firebase oturumu gelince
   çalışan yönlendirme) görünümü kendi başına anasayfaya çekiyor. Bir
   kez changeView çağırmak yetmiyordu — açılış akışı sonradan üstüne
   yazıp öğretmeni yine anasayfada bırakıyordu. Bu yüzden açılıştan
   sonra kısa bir KORUMA var: görünüm Listelerim'de ve doğru sınıf seçili
   değilse yeniden uygulanıyor; üst üste üç yoklamada (~0,9 sn) yerinde
   kalırsa perde kalkıyor. Koruma en çok 7 saniye sürer, öğretmen ekrana
   dokunduğu anda da biter — kendi tıklamasıyla hiçbir zaman yarışmaz.

   PERDE SADECE EMİN OLUNCA: perde, bu sınıfın bu tarayıcıda KAYITLI
   olduğu localStorage'dan sayfa açılır açılmaz doğrulanırsa çekiliyor.
   Sınıf yoksa (bağlantı eski, veri başka hesapta, giriş yapılmamış)
   perde HİÇ çekilmiyor — yoksa öğretmen giriş ekranını göremez, boş bir
   perdeye bakakalırdı. O durumda sayfa normal açılır, veri sonradan
   gelirse sınıf yine seçilir. Perdeye dokunmak da onu kaldırır (çıkış
   kapısı: iş uzarsa öğretmen beklemek zorunda kalmasın).

   ADRES KALIYOR: ?sinif=… adres çubuğunda bırakılıyor (ilk sürümde
   siliniyordu). Sebebi: sekme artık "o sınıfın sekmesi"; öğretmen
   yenilediğinde ya da yer imine eklediğinde aynı sınıf açılsın. Sekme
   içinde rozetten başka bir sınıfa geçilirse adres de ona göre
   güncelleniyor (llAktifSinif saniyede bir yoklanıyor) — böylece
   yenileme her zaman EKRANDAKİ sınıfı geri getiriyor.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefSinifBag) return;

    var PERDE_ID = 'sbPerde';
    var YALNIZ = 'sb-yalniz-sinif';   /* <html> işareti: bu sekme sınıf sekmesi */
    var YALNIZ_OKUL = 'sb-yalniz-okul'; /* <html> işareti: bu sekme okul sekmesi */
    var KORUMA_SURE = 60000;     /* görünümü koruma süresi (ms) — bulut
                                    verisi geç gelebiliyor, panel ancak o
                                    zaman gerçekten açılıyor */
    var DOKUNUS_PAYI = 1200;     /* ekran bir dokunuştan bu kadar sonra değiştiyse öğretmen değiştirmiştir (ms) */
    var KARARLI = 2;             /* kaç yoklama yerinde kalırsa perde kalkar */
    var YOKLAMA = 150;           /* koruma yoklama aralığı (ms) — perde liste
                                    hazır olduktan sonra boşuna beklemesin */

    function parametre() {
        try {
            var p = new URLSearchParams(location.search);
            var l = p.get('sinif'), c = p.get('sube'), m = +p.get('materyal');
            if (m >= 5 && m <= 10) return { no: m, kurum: p.get('kurum') || '' };
            return (l && c) ? { lId: l, cId: c } : null;
        } catch (e) { return null; }
    }

    /* KAZANIM DEFTERİ SEKMESİ (26.12.2026, sistem/sekme.js › kazanimMi): adreste bolum=kazanim varsa sınıfın yalnız haftalık öğrenme
       çıktıları (hesap/sinifdefteri.js, #tab12) görünür; sınıfın sekme çubuğu ve rapor dili gizlidir, sınıf listesi yandaki sekmededir. */
    var BOLUM = /[?&]bolum=kazanim(&|$)/.test(location.search) ? 'kazanim' : '';
    function bolumStil() {
        document.documentElement.classList.toggle('sb-kazanim', !!BOLUM);
        if (!BOLUM || document.getElementById('sbKazanimStil')) return;
        var s = document.createElement('style');
        s.id = 'sbKazanimStil';
        s.textContent = 'html.sb-kazanim #ll-root #content .tabs, html.sb-kazanim #mrp-dil{ display:none !important; }';
        (document.head || document.documentElement).appendChild(s);
    }
    function bolumAcikMi() { return !!document.querySelector('#tab12.active .sd-izgara'); }
    function bolumAc() { try { if (BOLUM && !bolumAcikMi() && typeof switchTab === 'function') switchTab(12); } catch (e) { } }

    /* Bir sınıfın adresi — anasayfadaki kartlar bunu kullanıyor. */
    function adres(lId, cId) {
        return 'index.html?sinif=' + encodeURIComponent(lId) +
               '&sube=' + encodeURIComponent(cId);
    }

    /* MATERYAL: SINIF SEÇMEDEN SEVİYENİN KİTAPLIĞI (27.12.2026) — Geylani: "rakamlara tıklayınca o sınıftaki materyaller kısmı açılsın
       sınıfa basınca ki gibi ama bi sınıf seçilmeden açılsınlar, burdaki sınıf listesi kısmında da sınıf seçerse listesi de açılsın".
       Adres: index.html?materyal=<5-10>&kurum=<kurumId>. Sınıf sayfasının aynısıdır: Materyaller açık gelir, sınıf seçili değildir.
       Sınıf Listesi, Sınıf Defteri ya da Sınıf Araçları'na basınca sınıf sorulur; seçilen sınıf bu sayfada, basılan bölümüyle açılır ve
       sayfa o sınıfın sayfası olur. MATERYAL: { no, kurum }, sınıf seçilince null. */
    var MATERYAL = null, istenenBolum = 0, sarildi = false;
    function materyalAdres(no, kurum) { return 'index.html?materyal=' + no + '&kurum=' + encodeURIComponent(kurum || 'GENEL'); }
    /* sınıfı olmayan seviyede materyal açılmaz (27.10.2026 kuralı) */
    function seviyedeSinifVar(h) {
        return Object.keys(data.levels).some(function (l) {
            var v = data.levels[l], c = v.classes || {};
            return Object.keys(c).some(function (x) { return llSinifSeviyeNo(v, c[x]) === h.no; });
        });
    }
    function materyalSar() {
        if (sarildi) return;
        sarildi = true;
        var sekme = window.switchTab, sec = window.selectClass;
        window.switchTab = function (idx) {
            if (!MATERYAL || idx === 13) return sekme.apply(this, arguments);
            istenenBolum = idx;
            if (!document.getElementById('llSinifSec')) llSinifListesiAc();
        };
        window.selectClass = function (lId, cId) {
            var b = MATERYAL ? istenenBolum : 0;
            if (data && data.levels[lId]) MATERYAL = null;
            istenenBolum = 0;
            try { return sec.apply(this, arguments); }
            finally { if (b) window.switchTab(b); }
        };
    }
    function materyalUygula(h) {
        materyalSar();
        MATERYAL = h; istenenBolum = 0;
        curLId = null; curCId = null;
        document.getElementById('content').style.display = 'block';
        document.getElementById('ll-select-hint').style.display = 'none';
        document.querySelector('#content .tabs').style.display = '';
        /* rozetin simgesini, «Sınıf Listesi» yazısını ve okul tuşunu sistem/sekmeanim.js ekler */
        if (!document.querySelector('#active-class-title.secilmedi')) document.getElementById('viewTitle').innerHTML =
            '<span id="active-class-title" class="ll-sinif-rozet secilmedi" onclick="switchTab(0)" title="Sınıf seç" role="button" tabindex="0"><span class="rz-ad">seç</span></span>';
        window.switchTab(13);
    }

    /* ---------------------------------------------------------------
       Perde için: sınıfın adını localStorage'dan SENKRON oku. Burada
       hesap/listelerim.js henüz çalışmamış olabilir; o yüzden veriye
       doğrudan bakılıyor. Bulunamazsa null döner ve perde çekilmez. */
    function kayitliAd(h) {
        try {
            var ham = localStorage.getItem('schoolData');
            if (!ham) return null;
            if (h.no) return { ad: h.no + '. Sınıf Materyalleri', kurum: '' };
            var d = JSON.parse(ham);
            var sv = d && d.levels && d.levels[h.lId];
            if (!sv) return null;
            var sn = sv.classes && sv.classes[h.cId];
            if (!sn) return null;
            var kurum = '';
            try {
                var kr = d.kurumlar && sv.kurumId && d.kurumlar[sv.kurumId];
                kurum = kr ? String(kr.name || '').trim() : '';
            } catch (x) { }
            return {
                ad: String(sn.name || sv.name || '').trim() || '—',
                kurum: kurum
            };
        } catch (e) { return null; }
    }

    /* ------------------------------------------------- ÜST ÇUBUK ----
       Öğretmen (06.10.2026): "yeni sekmede bi sınıf listesi açılınca
       header görülmesin, sadece sınıflar arasında gezilsin, anasayfa için
       diğer sekme kullanılsın."

       Bu sekme artık o sınıfın çalışma sekmesi: site başlığı (logo, menü,
       okul tuşu, profil) gizleniyor. Sınıflar arasında geçiş panelin kendi
       rozetinden — adın yanındaki ok — yapılıyor. Anasayfa, galeri, kurum
       işlemleri öbür sekmede.

       GİZLEME CSS İLE, satır içi stille değil: changeView her görünüm
       değişiminde header'ın display'ini kendisi eliyor (satır içi atama
       anında geri geliyordu).

       ÇIKMAZ SOKAK OLMASIN: sınıf açılamazsa ya da sekmede listeden
       çıkılırsa başlık geri geliyor — öğretmen başlıksız boş bir sayfada
       kalmasın. */
    function basligiGizle() {
        if (document.getElementById('sbYalnizStil')) return;
        var s = document.createElement('style');
        s.id = 'sbYalnizStil';
        s.textContent =
            'html.' + YALNIZ + ' header{ display:none !important; }\n' +
            'html.' + YALNIZ + ' #listelerim-section{ padding-top:10px; }';
        (document.head || document.documentElement).appendChild(s);
        document.documentElement.classList.add(YALNIZ);
    }

    function basligiGeriVer() {
        try { document.documentElement.classList.remove(YALNIZ); } catch (e) { }
    }

    /* ------------------------------------------------- SEKME ADI ----
       Öğretmen (06.10.2026): "bi sınıf açıldığında tarayıcı sekmesinde o
       sınıfın ismi görünsün."

       Tarayıcı sekmesi dar: yalnız ilk birkaç harf okunuyor. O yüzden
       sınıfın adı EN BAŞA konuyor ("5/A · kidefarapca.com"), site adı
       arkada kalıyor. Ad, perde için zaten senkron okunduğundan sayfa
       daha yüklenirken sekmede görünüyor; sınıf değişirse ad da
       değişiyor (aşağıdaki saniyelik yoklama). */
    var SITE_ADI = 'kidefarapca.com';

    function sekmeAdi(ad) {
        try {
            /* sınıf yokken «Ana sayfa · kidefarapca.com» (21.10.2026) */
            if (ad && BOLUM) ad = 'Kazanım · ' + ad;
            var yeni = (ad ? ad + ' · ' : 'Ana sayfa · ') + SITE_ADI;
            if (document.title !== yeni) document.title = yeni;
        } catch (e) { }
    }

    function kac(t) {
        return String(t == null ? '' : t).replace(/[&<>"]/g, function (k) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k];
        });
    }

    /* ----------------------------------------------------- PERDE ---- */
    function perdeAc(bilgi) {
        if (document.getElementById(PERDE_ID)) return;
        /* Sayfa yüklenirken ayrı perde açılmaz: ana sayfanın açılış ekranı sınıfın adıyla durur (24.12.2026, index.html › KidefAcilis). */
        if (window.KidefAcilis && KidefAcilis.tut(bilgi.ad, bilgi.kurum)) return;

        var s = document.createElement('style');
        s.id = 'sbPerdeStil';
        s.textContent = [
            '#' + PERDE_ID + '{',
            '  position:fixed; inset:0; z-index:99999;',
            '  display:flex; flex-direction:column; align-items:center;',
            '  justify-content:center; gap:16px;',
            '  background:#EEF1F5; color:#1F2430; cursor:default;',
            '  font-family:inherit; opacity:1; transition:opacity .26s ease; }',
            '#' + PERDE_ID + '.sb-kalk{ opacity:0; pointer-events:none; }',
            '#' + PERDE_ID + ' .sb-ad{ font-size:1.42rem; font-weight:800;',
            '  letter-spacing:.01em; }',
            '#' + PERDE_ID + ' .sb-kurum{ font-size:.9rem; color:#8A93A0;',
            '  margin-top:-10px; }',
            '#' + PERDE_ID + ' .sb-alt{ font-size:.92rem; color:#5B6471; }',
            '#' + PERDE_ID + ' .sb-okul{ width:74px; height:74px; }',
            '#' + PERDE_ID + ' .sb-cubuk{ width:132px; height:4px; border-radius:2px;',
            '  background:#DCE3EB; overflow:hidden; }',
            '#' + PERDE_ID + ' .sb-cubuk i{ display:block; width:40%; height:100%;',
            '  border-radius:2px; background:#16A085; animation:sbKay 1.15s ease-in-out infinite; }',
            '@keyframes sbKay{ 0%{ transform:translateX(-100%) } 100%{ transform:translateX(250%) } }',
            '@keyframes sbKapi{ 0%,55%{ transform:rotateY(0) } 100%{ transform:rotateY(-62deg) } }',
            '#' + PERDE_ID + ' .sb-kapi{ transform-origin:9.4px 50%;',
            '  animation:sbKapi 1.5s .25s ease-in-out forwards; }',
            '@media (prefers-reduced-motion: reduce){',
            '  #' + PERDE_ID + ' .sb-cubuk i{ animation:none; width:100% }',
            '  #' + PERDE_ID + ' .sb-kapi{ animation:none }',
            '  #' + PERDE_ID + '{ transition:none } }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);

        var p = document.createElement('div');
        p.id = PERDE_ID;
        p.setAttribute('role', 'status');
        p.setAttribute('aria-live', 'polite');
        /* Okul + açılan kapı: anasayfadaki sınıf kartlarıyla aynı dil. */
        p.innerHTML =
            '<svg class="sb-okul" viewBox="0 0 48 48" aria-hidden="true">' +
            '<path d="M24 4l19 9.6V17H5v-3.4z" fill="#D84315"/>' +
            '<rect x="8" y="17" width="32" height="25" rx="2.4" fill="#fff" stroke="#C7D0DA" stroke-width="1.6"/>' +
            '<rect x="12" y="21" width="7" height="6" rx="1.2" fill="#FDEBD0" stroke="#E0B37A" stroke-width="1.2"/>' +
            '<rect x="29" y="21" width="7" height="6" rx="1.2" fill="#FDEBD0" stroke="#E0B37A" stroke-width="1.2"/>' +
            '<rect x="19" y="30" width="10" height="12" rx="1.4" fill="#EAF6F3" stroke="#16A085" stroke-width="1.4"/>' +
            '<rect class="sb-kapi" x="19" y="30" width="10" height="12" rx="1.4" fill="#16A085"/>' +
            '</svg>' +
            '<div class="sb-ad">' + kac(bilgi.ad) + '</div>' +
            (bilgi.kurum ? '<div class="sb-kurum">' + kac(bilgi.kurum) + '</div>' : '') +
            '<div class="sb-cubuk"><i></i></div>' +
            '<div class="sb-alt">liste açılıyor…</div>';
        var acilis = Date.now();
        p.addEventListener('click', function () { if (Date.now() - acilis > 15000) { dur(); perdeKapa(); } });      /* sabırsız dokunuş açılışı bozmasın; takıldıysa perde kalkar */
        (document.body || document.documentElement).appendChild(p);

        /* body henüz yoksa (betik <head> içinde) hazır olunca taşı. */
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', function () {
                try { document.body.appendChild(p); } catch (e) { }
            }, { once: true });
        }
    }

    function perdeKapa() {
        if (window.KidefAcilis) KidefAcilis.birak();
        var p = document.getElementById(PERDE_ID);
        if (!p) return;
        p.classList.add('sb-kalk');
        setTimeout(function () {
            try { if (p.parentNode) p.parentNode.removeChild(p); } catch (e) { }
        }, 320);
    }

    /* ====================================================== OKUL SEKMESİ
       Öğretmen (06.10.2026): "okul svg sine basınca da ayrı sekme açılsın,
       okul svg sine basınca sadece okul svg si açılsın arka kısımda sınıf
       listeleri açılmasın; açık olan okul svg sinde bi sınıfa basınca da
       ayrı sekmede sınıf listesi açılsın."

       Adres:  index.html?okul=1

       O sekmede YALNIZ okul penceresi var: site başlığı gizli, pencerenin
       arka perdesi saydam değil mat (arkada anasayfa sızmasın), Listelerim
       görünümüne geçilmiyor ve son sınıf geri açılmıyor (bunu
       hesap/listelerim.js, KidefSinifBag.yalnizOkul'a bakarak yapıyor).
       Pencereden bir sınıf seçilince sınıf KENDİ sekmesinde açılıyor;
       okul penceresi açık kalıyor, arka arkaya birkaç sınıf açılabilsin.
       Pencere kapatılınca sekme kendini kapatıyor; tarayıcı izin vermezse
       (adres elle açılmışsa olur) başlık geri gelip anasayfaya dönülüyor. */
    var yalnizOkul = false;
    var okulZaman = null;

    function okulAdres() { return 'index.html?okul=1'; }

    function okulSekmesiAc() {
        /* noopener YOK: sekmenin kendini kapatabilmesi için açan pencereyle
           bağı gerekiyor. Aynı köken, kendi sayfamız. */
        try { window.open(okulAdres(), '_blank'); }
        catch (e) { try { location.href = okulAdres(); } catch (x) { } }
    }

    function okulModuMu() {
        try { return new URLSearchParams(location.search).get('okul') === '1'; }
        catch (e) { return false; }
    }

    function okulStil() {
        if (document.getElementById('sbOkulStil')) return;
        var s = document.createElement('style');
        s.id = 'sbOkulStil';
        s.textContent = [
            /* TAM BOY (23.12.2026) — öğretmen: "sınıflarım kısmında kısmi görünmesin okul svg si, normalde okul
               svg sinde okul ve sınıf tasarımı ... aynı olmalı". Bu sekmede bina pencere içinde değil: anasayfadaki
               Sınıflarım gibi sayfanın tamamını kaplar (ölçüler sistem/siniflarim.js › .sn-okul-ici). */
            'html.' + YALNIZ_OKUL + ' #llOkulPopup{',
            '  background:#FFF8F2 !important; backdrop-filter:none !important; padding:0; align-items:stretch; }',
            'html.' + YALNIZ_OKUL + ' #llOkulPopup .okul-panel{ max-width:none; max-height:none; border-radius:0; box-shadow:none; }',
            'html.' + YALNIZ_OKUL + ' #llOkulPopup .okul-baslik{ display:none; }',
            'html.' + YALNIZ_OKUL + ' #llOkulPopup .okul-icerik{ padding:22px 18px 24px; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(s);
        document.documentElement.classList.add(YALNIZ_OKUL);
    }

    /* Sınıf yeni sekmede açıldıktan sonra kapı animasyonunu başa al —
       pencere açık kalıyor, öğretmen hemen başka bir sınıfa basabilsin. */
    function kapiSifirla() {
        try {
            var k = document.getElementById('llOkulPopup');
            if (!k) return;
            k.querySelectorAll('.acildi').forEach(function (x) { x.classList.remove('acildi'); });
            k.querySelectorAll('.aciliyor').forEach(function (x) { x.classList.remove('aciliyor'); });
            k.querySelectorAll('.girildi').forEach(function (x) { x.classList.remove('girildi'); });
        } catch (e) { }
    }

    /* KURUM SEKMESİ (24.12.2026, sistem/sekme.js › kurumlar): birden çok kurumda her Sınıflarım sekmesi yalnız kendi kurumunu
       gösterir. Adreste kurum yoksa: kumandada ilk kurum (öbürlerinin sekmesi yanında), canlı derste ve tarayıcı sekmesinde hepsi. */
    function kurumSuz() {
        try {
            var C = window.KidefSekmeCekirdek, K = C && C.kurumlar(), id = new URLSearchParams(location.search).get('kurum'), T = null, n = 0, c = '';
            try { T = window.parent !== window && window.parent.KidefTahta; } catch (e) { }
            if (K && K.l.length) {
                if (id) K.l.forEach(function (k, i) { if (k.id === id) n = i + 1; });
                else if (T && !T.canli) n = 1;
                if (n) c = C.kurumSuz('#llOkulPopup', K.l[n - 1].id, n);
            }
            var s = document.getElementById('sbKurumStil');
            if (!s) { if (!c) return; s = document.createElement('style'); s.id = 'sbKurumStil'; document.head.appendChild(s); }
            if (s.textContent !== c) s.textContent = c;
        } catch (e) { }
    }

    function okulKur() {
        yalnizOkul = true;
        basligiGizle();
        okulStil();
        sekmeAdi('Sınıflarım');
        perdeAc({ ad: 'Okulum', kurum: 'sınıflarım açılıyor' });

        var tur = 0, acildi = false;
        okulZaman = setInterval(function () {
            var z = okulZaman;
            tur++;
            kurumSuz();
            if (!acildi) {
                if (typeof llOkulPopupAc === 'function') {
                    try { llOkulPopupAc(); acildi = true; perdeKapa(); } catch (e) { }
                } else if (tur > 60) {        /* ~15 sn: açılamadı */
                    clearInterval(z); okulZaman = null; perdeKapa(); basligiGeriVer();
                    try { document.documentElement.classList.remove(YALNIZ_OKUL); } catch (x) { }
                }
                return;
            }
            /* Pencere kapatıldıysa sekmeyi kapat. */
            if (!document.getElementById('llOkulPopup')) {
                clearInterval(z); okulZaman = null;
                try { window.close(); } catch (e) { }
                setTimeout(function () {         /* kapanmadıysa siteye dön */
                    try {
                        basligiGeriVer();
                        document.documentElement.classList.remove(YALNIZ_OKUL);
                        if (typeof changeView === 'function') changeView('home-hub-section');
                        history.replaceState(null, '', location.pathname);
                    } catch (x) { }
                }, 220);
            }
        }, 250);
    }

    /* OKUL PENCERESİNİ BU SEKMEDE AÇ (06.10.2026) — öğretmen: "sınıflarım
       kategorisinden bi sınıf ayrı bi sekmede açıldıktan sonra, sınıf
       değiştirince yeni sekmeden açılmasın."

       Sınıf sekmesindeki okul simgesi artık yeni sekme açmıyor: pencere bu
       sekmede açılıyor ve seçilen sınıf da bu sekmede geliyor. Böylece
       öğretmen bir sınıf sekmesinde kalıp sınıflar arasında geziyor, her
       geçişte yeni bir sekme birikmiyor.

       yalnizOkul bayrağı pencere açıkken kalkıyor; hesap/listelerim.js ona
       bakıp (a) arka planı değiştirmiyor, (b) sınıfı sinifaGec ile YERİNDE
       açıyor. Pencere seçim yapılmadan kapatılırsa bayrak iniyor. */
    function okulPencereAc() {
        var sinifSekmesi = !!parametre() ||
            document.documentElement.classList.contains(YALNIZ);
        /* KURUM SİMGESİNDEN AYRI SEKME (02.12.2026) — öğretmen: "kurum svg sinden bi sınıf açınca ayrı sekme
           olarak açılması lazım". Pencereden seçilen sınıf artık kendi sekmesinde açılıyor (hesap/listelerim.js,
           llOkulSinifSec). Ana sekmede sınıf listesi açıkken de pencere listenin üstünde açılır: eskiden
           anasayfadaki Sınıflarım onu kendi (gizli) bölümüne alıyordu, ekranda hiçbir şey görünmüyordu. Pencere
           kapanınca anasayfadaki bina yeniden kurulur. */
        var listede = false;
        try {
            var ls = document.getElementById('listelerim-section');
            listede = !!ls && getComputedStyle(ls).display !== 'none';
        } catch (e) { }
        if (!sinifSekmesi && !listede) {
            /* Anasayfa görünümü: pencere eskisi gibi. */
            try { if (typeof llOkulPopupAc === 'function') llOkulPopupAc(); } catch (e) { }
            return;
        }
        yalnizOkul = true;
        try { if (typeof llOkulPopupAc === 'function') llOkulPopupAc(); } catch (e) { }
        var z = setInterval(function () {        /* pencere kapandı (seçimle ya da seçimsiz) */
            var p = document.getElementById('llOkulPopup');
            if (p && !(p.closest && p.closest('#siniflarim'))) return;
            clearInterval(z);
            if (!okulModuMu()) yalnizOkul = false;
            if (!sinifSekmesi) { try { if (window.KidefSiniflarim) window.KidefSiniflarim.ciz(); } catch (e) { } }
        }, 400);
    }

    /* Okul sekmesinde ya da sınıf sekmesinde bir sınıfa basıldı: YENİ SEKME
       AÇMA, bu sekmeyi o sınıfın sekmesine çevir (06.10.2026 — öğretmen: "okul svg sine
       basınca ayrı bi sekme açılıyor ya, ordan bi sınıf açınca bi daha
       yeni sekmede açılmasın").
       Sayfa yeniden yüklenmiyor: pencere kapanıyor, okul sekmesi işareti
       kalkıyor, Listelerim'e geçilip sınıf seçiliyor, adres ve sekme adı
       o sınıfı gösteriyor. Yani sekme sayısı artmıyor; öğretmen okulu açtı,
       bir sınıfa girdi, aynı yerde kaldı.
       SİTE İÇİ SEKMEDE (23.12.2026) bu yol kullanılmaz: «her sınıf ayrı bi sekme olarak açılsın» —
       hesap/listelerim.js › llOkulSinifSec sınıfı kendi sekmesinde açar, bina yerinde kalır. */
    function sinifaGec(lId, cId) {
        if (okulZaman) { clearInterval(okulZaman); okulZaman = null; }  /* "pencere kapandı → sekmeyi kapat" izlemesi dursun */
        yalnizOkul = false;
        try { document.documentElement.classList.remove(YALNIZ_OKUL); } catch (e) { }
        try { if (typeof llOkulPopupKapat === 'function') llOkulPopupKapat(); } catch (e) { }

        var h = { lId: lId, cId: cId };
        basligiGizle();                       /* sınıf sekmesinde de başlık yok */
        var b = kayitliAd(h);
        if (b) { perdeAc(b); sekmeAdi(b.ad); }
        try { history.replaceState(null, '', adres(lId, cId) + location.hash); } catch (e) { }
        ac(h);                                /* görünüm + seçim + koruma */
        adresIzle();
    }

    /* ------------------------------------------------------ AÇILIŞ -- */
    function hazirMi(h) {
        try {
            if (typeof selectClass !== 'function') return false;
            if (typeof changeView !== 'function') return false;
            var d = (typeof data !== 'undefined' && data) ? data : null;
            if (h.no) return document.readyState !== 'loading' && !!(d && d.levels) && !!window.ihIcKur && !!window.KidefSinifMateryal && seviyedeSinifVar(h);
            if (!d || !d.levels || !d.levels[h.lId]) return false;
            var s = d.levels[h.lId].classes || {};
            return !!s[h.cId];
        } catch (e) { return false; }
    }

    /* Ekranda gerçekten o sınıfın listesi mi var?
       ÖLÇÜT DOM: appState her yerde pencereye bağlı değil (kapsamı
       betiğin içinde kalabiliyor), o yüzden "hangi ekrandayım" sorusu
       görünür gerçeğe soruluyor — Listelerim bölümü açık mı, ve açık
       sınıf bizim istediğimiz sınıf mı. */
    function yerindeMi(h) {
        try {
            var ls = document.getElementById('listelerim-section');
            if (!ls || getComputedStyle(ls).display === 'none') return false;

            /* PANEL GERÇEKTEN AÇIK MI (06.10.2026 — "sınıf açılmıyor").
               Sınıfın seçili olması yetmiyor: #content, #ll-root.logged-in
               gelene kadar CSS'te !important ile kapalı; ayrıca bulut
               verisi gelince çalışan showLLPlaceholder() paneli "bir sınıf
               seç" yer tutucusuna çeviriyor. İkisinde de curLId/curCId
               yerinde kalıyor, yani veriye bakan ölçüt "oldu" diyor ama
               ekran boş. Artık ekrana bakıyoruz. */
            var c = document.getElementById('content');
            if (!c || getComputedStyle(c).display === 'none') return false;
            var ipucu = document.getElementById('ll-select-hint');
            if (ipucu && getComputedStyle(ipucu).display !== 'none') return false;
            var cubuk = document.querySelector('#content .tabs');
            if (!BOLUM && cubuk && getComputedStyle(cubuk).display === 'none') return false;
            if (BOLUM && !document.querySelector('#tab12.active')) return false;
            /* Panellerden biri açık mı: yer tutucu hepsinin "active"ini
               siliyor, selectClass ise panel açmıyor. Çubuk görünüp altı
               boş kalabiliyordu. */
            if (!document.querySelector('#content .tab-panel.active')) return false;

            if (h.no) return !!document.querySelector('#tab13.active #llMateryalKap');
            if (!window.llAktifSinif) return true;      /* bilemiyorsak görünüm yeter */
            var a = window.llAktifSinif();
            return !!a && a.lId === h.lId && a.cId === h.cId;
        } catch (e) { return false; }
    }

    var ilkKurulum = true;
    function uygula(h) {
        try {
            changeView('listelerim-section');
            /* initListelerim TEK SEFER DEĞİL, GEREKTİĞİNDE (06.10.2026).
               O işlev veriyi ancak Firebase oturumu O AN hazırsa çekiyor;
               sınıf bağlantısı ise yerel kopyayı görür görmez başlıyor, o
               sırada currentUser henüz null oluyor. Tek çağrıda kalırsak
               verileriGetir hiç çalışmıyor, "logged-in" eklenmiyor ve
               panel CSS yüzünden hiç açılmıyor. Oturum sonradan gelince
               bir kez daha çağırıyoruz; kendi _llLoadedUid koruması veriyi
               iki kez çekmesini engelliyor. */
            try {
                var _u = (window.firebase && firebase.auth && firebase.auth().currentUser) || null;
                var _gerek = ilkKurulum || (_u && window._llLoadedUid !== _u.uid);
                if (_gerek && typeof initListelerim === 'function') {
                    ilkKurulum = false;
                    initListelerim();
                }
            } catch (e) {
                if (ilkKurulum && typeof initListelerim === 'function') {
                    ilkKurulum = false;
                    initListelerim();
                }
            }
            if (h.no) { materyalUygula(h); return; }
            try { selectClass(h.lId, h.cId); } catch (e) { }
            /* Yer tutucu paneli kapatmış olabilir; listelerim.js'in kendi
               llSonSinifAc'ında yaptığı gibi geri açıyoruz. */
            try {
                var c = document.getElementById('content');
                if (c) c.style.display = 'block';
                var ipucu = document.getElementById('ll-select-hint');
                if (ipucu) ipucu.style.display = 'none';
                var cubuk = document.querySelector('#content .tabs');
                if (cubuk) cubuk.style.display = '';
                /* Açık panel yoksa listeyi aç — rozete basınca olan şey. */
                if (!document.querySelector('#content .tab-panel.active') &&
                    typeof switchTab === 'function') switchTab(0);
            } catch (e) { }
            bolumAc();
        } catch (e) {
            try { console.warn('sınıf bağlantısı:', e && e.message); } catch (x) { }
        }
    }

    /* ----------------------------------------------------- KORUMA --- */
    /* İLK BASIŞTA AÇILMIYORDU (23.12.2026) — öğretmen: "bi sınıfa basınca açılmıyor ikinci üçüncü seferde açılıyor".
       İki sebep vardı, ikisi de oturum ve bulut verisi geç gelince (yavaş bilgisayar) ortaya çıkıyordu:
         · Sınıf yerel kopyadan açılınca koruma hemen bitiyordu; ardından oturum gelince initApp anasayfaya
           geçiyor, bulut verisi gelince de panel boşalıyordu. Sekmede sınıf yerine anasayfa kalıyordu.
         · Beklerken ekrana dokunmak korumayı durduruyordu: sınıf hiç açılmıyordu.
       Artık koruma KORUMA_SURE boyunca sürer. Ekran kendiliğinden değiştiyse sınıf geri açılır; öğretmenin
       dokunuşundan hemen sonra değiştiyse (başka sınıf, başka bölüm) onun seçimi kalır ve koruma biter. */
    var korumaZaman = null, basarili = false, sonDokunus = 0;
    function dokunusYaz() { sonDokunus = Date.now(); }
    function dur() {
        if (korumaZaman) { clearTimeout(korumaZaman); korumaZaman = null; }
        document.removeEventListener('pointerdown', dokunusYaz, true);
        document.removeEventListener('keydown', dokunusYaz, true);
    }

    function koru(h) {
        dur();
        var bitis = Date.now() + KORUMA_SURE, kararli = 0;
        document.addEventListener('pointerdown', dokunusYaz, true);
        document.addEventListener('keydown', dokunusYaz, true);
        (function bak() {
            korumaZaman = setTimeout(function () {
                if (Date.now() > bitis) {
                    dur(); perdeKapa();
                    if (!basarili) basligiGeriVer();   /* açılamadı: başlık geri */
                    return;
                }
                if (h.no && basarili && MATERYAL !== h) { dur(); perdeKapa(); return; }      /* öğretmen listeden sınıf seçti */
                if (yerindeMi(h)) {
                    basarili = true;
                    if (++kararli === KARARLI) perdeKapa();
                } else if (basarili && Date.now() - sonDokunus < DOKUNUS_PAYI) { dur(); return; }
                else { kararli = 0; if (hazirMi(h)) uygula(h); }
                bak();
            }, kararli >= KARARLI ? YOKLAMA * 2 : YOKLAMA);
        })();
    }

    function ac(h) {
        uygula(h);
        koru(h);
    }

    /* Sekme içinde başka sınıfa geçilirse adres de onu göstersin —
       böylece yenileme/yer imi her zaman EKRANDAKİ sınıfa gider. */
    var adresIzleniyor = false;
    function adresIzle() {
        if (adresIzleniyor) return;          /* iki kez başlamasın */
        adresIzleniyor = true;
        var kacir = 0, basligaBakiliyor = true;
        setInterval(function () {
            /* (a) sekmede listeden çıkıldıysa site başlığını geri ver —
               iki yoklama üst üste: koruma sırasındaki anlık geçişler
               başlığı boşuna geri getirmesin. */
            try {
                if (basligaBakiliyor && basarili) {
                    var ls = document.getElementById('listelerim-section');
                    var acik = !!ls && getComputedStyle(ls).display !== 'none';
                    kacir = acik ? 0 : kacir + 1;
                    if (kacir >= 2) { basligiGeriVer(); basligaBakiliyor = false; }
                }
            } catch (e) { }
            /* (b) sekme içinde sınıf değiştiyse adres ve SEKME ADI da
               onu göstersin. */
            try {
                if (!window.llAktifSinif) return;
                var a = window.llAktifSinif();
                if (MATERYAL || !a || !a.lId || !a.cId) return;
                var yeniAd = kayitliAd(a);
                if (yeniAd) sekmeAdi(yeniAd.ad);
                if (basarili) bolumAc();
                var su = parametre();
                if (su && su.lId === a.lId && su.cId === a.cId) return;
                history.replaceState(null, '', adres(a.lId, a.cId) + (BOLUM ? '&bolum=' + BOLUM : '') + location.hash);
            } catch (e) { }
        }, 1000);
    }

    if (okulModuMu()) okulKur();

    var hedef = parametre(), basladi = false;
    if (hedef) {
        bolumStil();
        var bilgi = kayitliAd(hedef);
        if (bilgi) {
            /* Sınıf bu tarayıcıda kayıtlı: hem perde hem başlıksız sekme.
               Kayıtlı değilse ikisi de yok — giriş ekranı ya da anasayfa
               başlığıyla birlikte normal açılsın. */
            perdeAc(bilgi);
            basligiGizle();
            sekmeAdi(bilgi.ad);          /* sekmede sınıf adı, daha yüklenirken */
        }

        var tur = 0;
        var zaman = setInterval(function () {
            tur++;
            if (hazirMi(hedef)) { clearInterval(zaman); basladi = true; ac(hedef); adresIzle(); return; }
            if (tur > 250) {                      /* ~30 sn: açılamadı */
                clearInterval(zaman); perdeKapa(); basligiGeriVer(); sekmeAdi('');
            }
        }, 120);
    }

    /* HAZIR SAYFA BAŞKA SINIFA GEÇER (26.12.2026, sistem/sekme.js › YEDEK): arkada yüklenmiş bu sayfa, basılan sınıfı perdesiz ve
       yeniden yüklenmeden gösterir. Sayfa daha yükleniyorsa açacağı sınıf değişir, açılış ekranında onun adı yazar.
       → geçildi mi (hayırsa sınıf olağan yoldan açılır) */
    function gec(lId, cId, bolum) { return gecilen({ lId: lId, cId: cId }, bolum); }
    function gecilen(h, bolum) {
        var b = kayitliAd(h);
        if (!hedef || !b) return false;
        if (basladi) {
            /* bu sayfa beklerken başka sekmede liste değişmiş olabilir: cihazdaki son hâli alınır */
            try { if (document.activeElement) document.activeElement.blur(); } catch (e) { }
            try { if (typeof llVeriGeldi === 'function') llVeriGeldi(localStorage.getItem('schoolData')); } catch (e) { }
            if (!hazirMi(h)) return false;
        } else if (!window.KidefAcilis) return false;
        hedef = h;
        BOLUM = bolum || ''; bolumStil();
        window.__kidefYedek = false;                 /* bundan sonra öğretmenin açtığı sınıftır: son sınıf olarak yazılır */
        basligiGizle(); sekmeAdi(b.ad);
        try { history.replaceState(null, '', h.no ? materyalAdres(h.no, h.kurum) : adres(h.lId, h.cId) + (BOLUM ? '&bolum=' + BOLUM : '')); } catch (e) { }
        if (!basladi) { KidefAcilis.tut(b.ad, b.kurum); return true; }
        if (!basarili) perdeAc(b);
        ac(h);
        return true;
    }

    window.KidefSinifBag = {
        gec: gec,
        gecMateryal: function (no, kurum) { return gecilen({ no: no, kurum: kurum }); },
        materyalAdres: materyalAdres, materyalModu: function () { return MATERYAL; },
        /* bu sekme bir sınıfın sekmesi mi: oturum gelince anasayfaya geçilmez (sistem/router.js › initApp) */
        sinifSekmesi: function () { return !!parametre() && document.documentElement.classList.contains(YALNIZ); },
        adres: adres, parametre: parametre, sekmeAdi: sekmeAdi,
        ac: ac, perdeKapa: perdeKapa,
        basligiGeriVer: basligiGeriVer,
        okulAdres: okulAdres, okulSekmesiAc: okulSekmesiAc,
        okulPencereAc: okulPencereAc, sinifaGec: sinifaGec,
        kapiSifirla: kapiSifirla,
        /* Anasayfada okul paneli AÇIK duruyorsa sistem/siniflarim.js bunu
           true yapıyor; hesap/listelerim.js buna bakıp (a) görünümü
           değiştirmiyor, (b) sınıfı yeni sekmede açıp paneli yerinde
           bırakıyor. */
        icerde: false,
        /* hesap/listelerim.js buna bakıyor: okul sekmesinde arka planı
           açmıyor ve sınıfı yeni sekmede açıyor. */
        get yalnizOkul() { return yalnizOkul; }
    };
})();
