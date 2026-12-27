/* =====================================================================
   KİDEF · SINIF MATERYALLERİ SEKMESİ      (sistem/sinifmateryal.js)
   ---------------------------------------------------------------------
   Öğretmen (06.10.2026): "eğer imam hatipten bi sınıfı varsa, 5-10 arası
   sınıf tanımlayınca otomatik olarak imam hatip seviyelerindeki belgeler
   etkinlik kartları da kendi sınıfları için bi kopya oluşsun, yani
   pratiklik olsun."

   NE YAPAR
   Sınıf panelinde "Materyaller" sekmesi açılır; içinde o sınıfın
   SEVİYESİNE ait İmam Hatip belgeleri (üstte) ve etkinlik kartları
   (altta) durur. Seviye, sınıfın bağlı olduğu seviyenin adındaki
   rakamdan okunur: "7. Sınıflar" → 7. Yani öğretmen 7-B'yi açtığı anda
   7. sınıf materyalleri onun sınıfının içinde olur; ayrıca bir şey
   yapması gerekmez.

   NİYE GERÇEK KOPYA DEĞİL
   Belge ve kart listesi KOPYALANMIYOR, aynı kaynaktan çiziliyor
   (index.html → ihdocKur / mhKur; ikisini window.ihIcKur çağırıyor).
   Sebebi şu: siteye yeni bir 7. sınıf belgesi eklendiğinde bütün 7.
   sınıflarda kendiliğinden belirsin. Gerçek kopya üretseydik eski
   kopyalar olduğu yerde kalır, zamanla her sınıfta farklı bir liste
   olurdu — aranan pratiklik tersine dönerdi.

   ÇİZİM MALİYETİ
   İmam Hatip bölümü de "tembel" kuruluyor (açılışta altı sınıfın
   hepsini çizmek sayfayı yavaşlatıyordu). Burası da öyle: sekmeye
   basılmadan hiçbir şey kurulmaz, kurulan da sınıf değişene kadar
   yerinde kalır.

   SEVİYESİ 5-10 DIŞINDA OLAN SINIF (Hazırlık, 11, kurs grubu…):
   SİTE KİTAPLIĞI (02.12.2026) — yönetici: "5-10 dışındaki bi sınıf
   oluşturulduğunda, tüm site materyalleri görünsün, okul kitapları
   hariç". Seçimler: ana sayfanın bölümleri · gizlenen yalnız MEB ders
   kitapları · öğrenci de aynı kitaplığı görür, Öğretmen Özel hariç
   (sistem/sinifim.js). Eskiden burada «hazır materyal yok» yazıyordu.
   Sekmede «H-A · Site Kitaplığı»; her bölüm bir raf: Alan Becerileri &
   Dilbilgisi (Ders Sunumları şeridiyle), Oyunlar, Etkileşimli Kitaplar,
   Sınıfiçi Materyaller, Değerler Eğitimi.
     ANA SAYFADAN KOPYA: kartlar çizim anında ana sayfadaki bölümlerden
     kopyalanır (cloneNode) — siteye yeni kart eklenince burada da çıkar,
     ayrı liste tutulmaz. Kopyada id'ler kalkar (sayfada yinelenmesin),
     yerine kd-sr-<id> sınıfı; SVG içindeki id'ler -ks<n> ekiyle yeniden
     adlanır (url(#…) bağlarıyla birlikte). Ders Sunumları şeridinin
     biçimi #sunumSatir'e yazılı: o kurallar çalışırken .kd-sr-sunumSatir
     için kopyalanır (#kdSiteStil).
     Raflar .ih-kartlar sınıfını taşır (data-sinif'siz): kartlar Etkinlikler
     rafındaki gibi küçük, her sıranın altında tahta (sistem/kitaplik.css);
     kap __ihKuruldu işaretli, ihIcKur rafları Muhâdese'yle değiştirmez.
     Okul ders kitabı (kitap/<n>-sinif-…) bağlantısı rafa girmez.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefSinifMateryal) return;

    var KAP_ID = 'llMateryalKap';
    var SEVIYELER = [5, 6, 7, 8, 9, 10];
    /* SİTE KİTAPLIĞI (02.12.2026): ana sayfadaki bölümler (index.html id'leri), bu sırayla raf olur */
    var SITE_RAFLAR = ['temel-beceriler', 'oyunlar', 'etkilesimli-kitaplar', 'sinifici-materyaller', 'degerler-egitimi'];
    /* öğrenciye çizilmez (index.html: html.kd-ogrenci #temel-beceriler …). 03.12.2026 — yönetici: "sınıfiçi materyaller …
       bu kategori sadece öğretmenlere ve yöneticiye açık olacak, etkileşimli kitaplar kategorisi de aynı şekilde" */
    var OGRETMEN_OZEL = ['temel-beceriler', 'etkilesimli-kitaplar', 'sinifici-materyaller'];
    var STIL_KOPYA = ['sunumSatir'];                  /* biçimi id'ye yazılı öğe: kuralları kopyasına taşınır */
    var OKUL_KITABI = /(?:^|\/)kitap\/\d+-sinif-/;   /* MEB ders kitabı klasörü (kitap/5-sinif-…/) */

    function kac(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* Seviye adındaki ilk sayı: "7. Sınıflar" → 7, "Hazırlık" → 0 */
    function seviyeNo(ad) {
        var n = 0;
        if (typeof window.llSeviyeNo === 'function') n = window.llSeviyeNo(ad);   /* «Yedinci», «5-A»… (21.10.2026) */
        else { var m = String(ad || '').match(/\d+/); n = m ? parseInt(m[0], 10) : 0; }
        return (SEVIYELER.indexOf(n) >= 0) ? n : 0;
    }

    /* Açık sınıfın seviyesi ve adı. listelerim.js'teki curLId/curCId
       modül içinde kaldığı için oradan küçük bir pencere açıldı
       (window.llAktifSinif). */
    function aktif() {
        try {
            var a = (typeof window.llAktifSinif === 'function') ? window.llAktifSinif() : null;
            /* sınıf seçilmeden açılan seviye (27.12.2026, sistem/sinifbag.js › MATERYAL) */
            var m = window.KidefSinifBag && KidefSinifBag.materyalModu();
            if (m) return { lId: '', cId: '', seviyeAd: m.no + '. Sınıf', sinifAd: '', no: m.no };
            if (!a || !a.lId) return null;
            var d = (typeof data !== 'undefined' && data) ? data : null;
            var lvl = d && d.levels ? d.levels[a.lId] : null;
            if (!lvl) return null;
            var sinif = (lvl.classes && a.cId) ? lvl.classes[a.cId] : null;
            return {
                lId: a.lId, cId: a.cId,
                seviyeAd: lvl.name || '',
                sinifAd: (sinif && sinif.name) || '',
                /* seviye adı tanınmazsa sınıfın adı ("Okulum" → 5-A → 5) */
                no: seviyeNo(lvl.name) || seviyeNo(sinif && sinif.name)
            };
        } catch (e) { return null; }
    }

    function stilKur() {
        if (document.getElementById('smtStil')) return;
        var s = document.createElement('style');
        s.id = 'smtStil';
        s.textContent = [
            '#' + KAP_ID + ' .smt-bas{ display:flex; align-items:center; gap:10px; flex-wrap:wrap;',
            '  margin:0 0 16px; padding:12px 16px; border-radius:14px;',
            '  background:linear-gradient(135deg,#FFF6EC 0%,#FFFFFF 70%);',
            '  border:1px solid #F3DCC2; border-left:5px solid #E67E22; }',
            '#' + KAP_ID + ' .smt-bas b{ color:#B9651A; font-size:1.02rem; }',
            '#' + KAP_ID + ' .smt-bas small{ color:#8A93A0; font-size:.85rem; flex-basis:100%; line-height:1.5; }',
            '#' + KAP_ID + ' .smt-yok{ padding:28px 18px; text-align:center; color:#8A93A0;',
            '  font-size:.95rem; line-height:1.6; }'
            /* .ihsec-ayirac ve öteki ince ayarlar sistem/materyalstil.css'te
               (İmam Hatip kurallarından üretiliyor); burada ezilmesin. */
        ].join('\n');
        document.head.appendChild(s);
    }

    /* -------------------------------------------------- SİTE KİTAPLIĞI */
    /* seçiciyi virgülden böl (parantez içindeki virgül bölmez) */
    function secBol(s) {
        var p = [], d = 0, b = 0, i, c;
        for (i = 0; i < s.length; i++) {
            c = s.charAt(i);
            if (c === '(') d++;
            else if (c === ')') d--;
            else if (c === ',' && d === 0) { p.push(s.slice(b, i)); b = i + 1; }
        }
        p.push(s.slice(b));
        return p;
    }
    /* #id → .kd-sr-id:not(#kdYok) (öncelik aynı kalsın). Yalnız parantez dışındaki geçiş çevrilir;
       id'si :has()/:not() içinde geçen parça alınmaz (o kurallar ana sayfanın düzenine ait). */
    function secCevir(sel, idler) {
        var cikti = [];
        secBol(sel).forEach(function (p) {
            var y = '', d = 0, i = 0, ust = false, ic = false, c, m, j;
            while (i < p.length) {
                c = p.charAt(i);
                if (c === '"' || c === "'") {
                    j = p.indexOf(c, i + 1); if (j < 0) j = p.length - 1;
                    y += p.slice(i, j + 1); i = j + 1; continue;
                }
                if (c === '(') d++;
                else if (c === ')') d--;
                if (c === '#' && (m = /^#([\w-]+)/.exec(p.slice(i))) && idler.indexOf(m[1]) >= 0) {
                    if (d === 0) { y += '.kd-sr-' + m[1] + ':not(#kdYok)'; ust = true; }
                    else { ic = true; y += m[0]; }
                    i += m[0].length; continue;
                }
                y += c; i++;
            }
            if (ust && !ic) cikti.push(y.trim());
        });
        return cikti.join(', ');
    }
    function kuralKopya(r, desen) {
        if (!r) return '';
        if (r.type === 1) {
            var st = String(r.selectorText || '');
            if (!desen.test(st)) return '';
            var s = secCevir(st, STIL_KOPYA);
            return s ? s + '{ ' + r.style.cssText + ' }' : '';
        }
        if ((r.type === 4 || r.type === 12) && r.cssRules) {
            var ic = [].map.call(r.cssRules, function (x) { return kuralKopya(x, desen); }).filter(Boolean).join('\n');
            if (!ic) return '';
            var kosul = r.conditionText || (r.media && r.media.mediaText) || '';
            return (r.type === 4 ? '@media ' : '@supports ') + kosul + '{\n' + ic + '\n}';
        }
        return '';
    }
    function siteStil() {
        if (document.getElementById('kdSiteStil')) return;
        var desen = new RegExp('#(' + STIL_KOPYA.join('|') + ')(?![\\w-])'), parca = [];
        [].forEach.call(document.styleSheets || [], function (sh) {
            var k = null;
            try { k = sh.cssRules; } catch (e) { return; }
            if (!k) return;
            [].forEach.call(k, function (r) { var t = kuralKopya(r, desen); if (t) parca.push(t); });
        });
        var s = document.createElement('style');
        s.id = 'kdSiteStil';
        s.textContent = parca.join('\n');
        (document.head || document.documentElement).appendChild(s);
    }
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var SVG_BAG = ['fill', 'stroke', 'clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end', 'href', 'xlink:href', 'style'];
    var ARIA_BAG = ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for'];
    function hepsi(k, sec) { return [k].concat([].slice.call(k.querySelectorAll(sec))); }
    var KOPYA_NO = 0;          /* her kitaplık çiziminde artar: SVG içindeki id'ler -ks<n> */
    /* ana sayfadaki bir parçanın kopyası: betik/biçim öğesi yok, id yinelenmez */
    function kopya(d) {
        var k = d.cloneNode(true), svgAd = {}, kalkan = {};
        [].forEach.call(k.querySelectorAll('script, style, template'), function (x) { x.parentNode.removeChild(x); });
        hepsi(k, '[id]').forEach(function (e) {
            var id = e.getAttribute && e.getAttribute('id');
            if (!id) return;
            if (e.namespaceURI === SVG_NS && String(e.tagName).toLowerCase() !== 'svg') {
                svgAd[id] = id + '-ks' + KOPYA_NO; e.setAttribute('id', svgAd[id]);
            } else {
                kalkan[id] = 1; e.removeAttribute('id');
                if (e.classList) e.classList.add('kd-sr-' + id);
            }
        });
        if (Object.keys(svgAd).length) {
            hepsi(k, '*').forEach(function (e) {
                SVG_BAG.forEach(function (a) {
                    var v = e.getAttribute && e.getAttribute(a);
                    if (!v || v.indexOf('#') < 0) return;
                    var y = v.replace(/#([\w-]+)/g, function (t, ad) { return svgAd[ad] ? '#' + svgAd[ad] : t; });
                    if (y !== v) e.setAttribute(a, y);
                });
            });
        }
        hepsi(k, '[aria-labelledby],[aria-describedby],[aria-controls],[for]').forEach(function (e) {
            ARIA_BAG.forEach(function (a) {
                var v = e.getAttribute && e.getAttribute(a);
                if (v && v.split(/\s+/).some(function (x) { return kalkan[x]; })) e.removeAttribute(a);
            });
        });
        /* «window.open(this.href…)» tıklaması: Materyaller sekmesinde bağlantıyı zaten
           materyalrapor.js açıyor (süre ölçümü) — ikinci sekme açılmasın */
        hepsi(k, 'a[onclick]').forEach(function (a) {
            if (/window\.open\(\s*this\.href/.test(a.getAttribute('onclick') || '')) a.removeAttribute('onclick');
        });
        return k;
    }
    /* ana sayfanın bir bölümü → bir raf (başlık + kart ızgaraları + sunu şeridi) */
    function siteRafi(b) {
        var id = b.id, raf = document.createElement('div');
        raf.className = 'ih-kartlar kd-site-raf kd-sr-' + id;
        raf.setAttribute('data-kaynak', id);
        if (b.hasAttribute('data-kd-yalniz-tr')) raf.setAttribute('data-kd-yalniz-tr', '');
        var h2 = b.querySelector('h2'), bas = document.createElement('h3');
        bas.className = 'kd-sr-bas';
        if (h2) {
            var sv = h2.querySelector('svg'), sp = h2.querySelectorAll(':scope > span'), x;
            if (sv) { x = document.createElement('span'); x.className = 'kd-sr-ik'; x.appendChild(kopya(sv)); bas.appendChild(x); }
            if (sp[0]) { x = kopya(sp[0]); x.classList.add('kd-sr-ad'); bas.appendChild(x); }
            if (sp[1]) { x = kopya(sp[1]); x.classList.add('kd-sr-rozet'); bas.appendChild(x); }
        }
        raf.appendChild(bas);
        /* bölümdeki sarmalayıcılar (yeşil blok vb.) alınmaz: yalnız ızgaralar ve şerit */
        [].forEach.call(b.querySelectorAll('.game-grid, .sunKat'), function (g) {
            if (g.parentNode && g.parentNode.closest && g.parentNode.closest('.game-grid, .sunKat')) return;
            raf.appendChild(kopya(g));
        });
        /* OKUL KİTAPLARI HARİÇ: MEB ders kitabına giden kart rafa girmez */
        [].forEach.call(raf.querySelectorAll('a[href]'), function (a) {
            if (!OKUL_KITABI.test(a.getAttribute('href') || '')) return;
            var kart = (a.closest && a.closest('.game-card, .a4-kart, .sk-kart')) || a;
            if (kart.parentNode) kart.parentNode.removeChild(kart);
        });
        return raf.querySelector('.game-card, .a4-kart, .sk-kart') ? raf : null;
    }
    /* kap: .kd-kitaplik kabı · sec.ogrenci → Öğretmen Özel bölümü yok. Kurulan raf sayısını döndürür. */
    function siteKitaplik(kap, sec) {
        if (!kap) return 0;
        sec = sec || {};
        siteStil();
        KOPYA_NO++;
        kap.__ihKuruldu = 1;          /* .ih-kartlar rafları ihIcKur'a (mhKur) girmesin */
        var n = 0;
        SITE_RAFLAR.forEach(function (id) {
            if (sec.ogrenci && OGRETMEN_OZEL.indexOf(id) >= 0) return;
            var b = document.getElementById(id), raf = b ? siteRafi(b) : null;
            if (raf) { kap.appendChild(raf); n++; }
        });
        return n;
    }

    /* ----------------------------------------------------------- ÇİZİM */
    var sonAnahtar = '';

    function ciz(zorla) {
        var panel = document.getElementById('tab13');
        if (!panel) return;
        var a = aktif();

        if (!a) {
            sonAnahtar = '';
            panel.innerHTML = '<div id="' + KAP_ID + '"><div class="smt-yok">' +
                'Önce bir sınıf seç.</div></div>';
            return;
        }

        /* Aynı sınıf için yeniden çizme: İmam Hatip bölümü gibi burası da
           ağır (SVG'li kartlar); sınıf değişmedikçe yerinde kalsın. */
        var anahtar = a.lId + '/' + a.cId + '/' + a.no;
        if (!zorla && anahtar === sonAnahtar && panel.querySelector('#' + KAP_ID)) return;
        sonAnahtar = anahtar;

        stilKur();

        if (!a.no) {
            /* SİTE KİTAPLIĞI (02.12.2026): 5–10 dışındaki sınıf — ana sayfanın bölümleri raf raf, okul ders kitapları hariç */
            panel.innerHTML = '<div id="' + KAP_ID + '" class="kd-kitaplik kd-site-kitaplik">' +
                '<div class="smt-bas">' +
                '<b>' + kac(a.sinifAd || a.seviyeAd || 'Sınıf') + ' · Site Kitaplığı</b>' +
                '<small>Seviye 5–10 dışında' + (a.seviyeAd ? ' (' + kac(a.seviyeAd) + ')' : '') +
                ': sitenin bütün materyalleri burada, okul ders kitapları hariç. Siteye yeni bir materyal ' +
                'eklendiğinde burada da kendiliğinden görünür; «Nerde kalmıştık?» bu sınıf için tutulur.</small>' +
                '</div></div>';
            var sk = document.getElementById(KAP_ID), sn = 0;
            try { sn = siteKitaplik(sk, {}); } catch (e) {
                try { console.warn('site kitaplığı kurulamadı:', e && e.message); } catch (x) { }
            }
            if (!sn) sk.insertAdjacentHTML('beforeend', '<div class="kd-yok">Sitenin materyalleri şu an açılamadı; sayfayı yenile.</div>');
            sinifiBagla(sk, a);
            setTimeout(function () { sinifiBagla(document.getElementById(KAP_ID), a); }, 400);
            return;
        }

        /* KİTAPLIK (26.10.2026) — öğretmen: "sınıf materyalleri de kapı açıldıktan
           sonra o sınıfın içinde bi kitaplıktan bakılıyormuş gibi olsun". Görünüm
           sistem/kitaplik.css (kd-kitaplik); okul penceresindeki rafla aynı. */
        panel.innerHTML = '<div id="' + KAP_ID + '" class="kd-kitaplik">' +
            '<div class="smt-bas">' +
            '<b>' + (a.lId ? kac(a.sinifAd || a.seviyeAd) + ' · ' : '') + a.no + '. Sınıf Kitaplığı</b>' +
            '<small>Ders kitabı, belgeler ve etkinlik kartları — ' + a.no + '. sınıfın hazır kitaplığı. ' +
            'Siteye yeni bir ' + a.no + '. sınıf belgesi eklendiğinde burada da kendiliğinden görünür; ' +
            (a.lId ? '«Nerde kalmıştık?» bu sınıf için tutulur.' : '«Nerde kalmıştık?» için yukarıdan sınıfını seç.') + '</small>' +
            '</div>' +
            '<div class="ihsec-item ihsec-bassiz"><div class="ihsec-panel"><div class="ihsec-panel-in">' +
            '<div class="ihdoc-acc" data-sinif="' + a.no + '"></div>' +
            '<div class="ihsec-ayirac" aria-hidden="true"></div>' +
            '<div class="ih-kartlar" data-sinif="' + a.no + '"></div>' +
            '</div></div></div></div>';

        /* Belgeleri ve kartları aynı kaynaktan kur (index.html → ihIcKur).
           ihIcKur bir kez kurduğu kabı işaretler; kabı her seferinde yeni
           oluşturduğumuz için işaret taze gelir. */
        try {
            var kap = document.getElementById(KAP_ID);
            if (window.ihIcKur) window.ihIcKur(kap);
            /* AÇIK SINIFI BAĞLANTILARA YAZ (15.10.2026, öğretmen: "bi
               sınıfın listesi açıkken materyallere tıklayıp merak köşesini
               açıyorsam otomatik olarak o sınıf seçili olsun"). Kartlar
               sonradan basılabildiği için bir de kısa gecikmeyle bakılıyor. */
            sinifiBagla(kap, a);
            setTimeout(function () { sinifiBagla(document.getElementById(KAP_ID), a); }, 400);
        } catch (e) {
            try { console.warn('materyal kurulamadı:', e && e.message); } catch (x) { }
        }
    }

    /* Sınıfa bağlı açılması gereken sayfalar: adreslerine açık sınıfın
       kimliği ekleniyor (?sinif=<lId>&sube=<cId> — sistem/sinifbag.js ile
       aynı yazım). Sayfa o sınıfı kendisi seçiyor. */
    var SINIFLI_SAYFA = ['merakcarki.html'];
    function sinifiBagla(kap, a) {
        if (!kap || !a || !a.lId || !a.cId) return;
        SINIFLI_SAYFA.forEach(function (sayfa) {
            var liste = kap.querySelectorAll('a[href^="' + sayfa + '"]');
            Array.prototype.forEach.call(liste, function (b) {
                var h = b.getAttribute('href') || '';
                if (h.indexOf('sinif=') >= 0) return;
                b.setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') +
                    'sinif=' + encodeURIComponent(a.lId) +
                    '&sube=' + encodeURIComponent(a.cId));
            });
        });
    }

    /* Kitap/veri yılı değişince İmam Hatip de tazeleniyor; burası da. */
    document.addEventListener('kidef:veriyili', function () {
        try { if (document.getElementById('tab13') && sonAnahtar) ciz(true); } catch (e) { }
    });

    window.KidefSinifMateryal = { ciz: ciz, seviyeNo: seviyeNo, aktif: aktif, siteKitaplik: siteKitaplik };
})();
