/* =========================================================================
   KİDEF — KÖK HARFLERİ VEZNE UÇAR                    (kaliplartablosu.html)
   -------------------------------------------------------------------------
   Geylani (08.12.2026): "büyütme açıkken vezin büyüdükten sonra kelimenin
   nasıl türetileceği anlaşılamayabilir … vezin büyüdükten sonra bir vurgu
   olsun, dokunulunca kök vezne doğru klonlanıyormuş gibi olsun ama
   kahverengi kök levhası değil, sadece harfler."

   İki iş yapar; ana betiğe ve vezingezinti.js'e dokunmaz, ikisine de
   dışarıdan bağlanır:

   1) DAVET — vezin büyüyüp kelime henüz türemediğinde dev kutunun
      çevresinde yumuşak bir halka atar ve kutunun alt kenarında
      "dokun" eli belirir. Öğretmen (ya da öğrenci) bir sonraki adımın
      dev kutuya dokunmak olduğunu görür. Kelime türeyince ya da dev
      kutu kapanınca kendiliğinden gider.

   2) UÇUŞ — dev kutuya dokunulup kelime türeyince kökün üç harfi
      kahverengi levhanın İÇİNDEKİ yerlerinden kopar, kavis çizerek
      kelimedeki yerlerine (siyah kök harflerinin üstüne) uçar ve oraya
      oturur. Levha yerinde kalır; uçan yalnız harflerdir. Harfler
      inene kadar kelimedeki kök harfleri görünmez, son harf inince
      kelime tamamlanır.

   Büyütme kapalıyken uçuş tablodaki kutuya yapılır (davet yok).
   Hazır çekim hazırlığında (arka plan
   tıklamaları) ve "hareketi azalt" ayarı açık cihazlarda hiçbir şey
   yapmaz.
   ========================================================================= */
(function () {
    'use strict';

    var UCUS_MS = 760;          /* bir harfin uçuş süresi */
    var ARALIK_MS = 130;        /* harfler arası gecikme (sağdan sola) */

    function mobilMi() { return window.innerWidth <= 1024; }
    function buyutmeAcik() {
        if (mobilMi()) return false;
        var c = document.getElementById('zoomToggleCheckbox');
        return !!(c && c.checked);
    }
    function hareketAzMi() {
        try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
        catch (e) { return false; }
    }
    function hazirlikta() {
        return !!(document.body && document.body.classList.contains('fdm-hazirlik'));
    }

    /* ---------------------------------------------------------------- */
    /* BİÇİM                                                             */
    /* ---------------------------------------------------------------- */
    function stilKur() {
        if (document.getElementById('kok-ucus-stil')) return;
        var s = document.createElement('style');
        s.id = 'kok-ucus-stil';
        s.textContent =
            /* Davet halkası: kutunun kendi gölgesine dokunmadan, dışına
               çizilen ayrı bir halka (::after) — kutunun animasyonlarıyla
               çakışmaz. */
            '#crisp-zoom-clone.ku-davet::after{content:"";position:absolute;inset:-14px;' +
            'border-radius:30px;border:5px solid rgba(255,59,48,.55);pointer-events:none;' +
            'animation:kuHalka 1.5s ease-out infinite}' +
            '@keyframes kuHalka{0%{opacity:.95;transform:scale(.97)}70%{opacity:0;transform:scale(1.07)}100%{opacity:0;transform:scale(1.07)}}' +
            '#crisp-zoom-clone .ku-el{position:absolute;left:50%;bottom:-34px;width:68px;height:68px;' +
            'margin-left:-34px;pointer-events:none;color:#FF3B30;filter:drop-shadow(0 4px 8px rgba(0,0,0,.25));' +
            'animation:kuEl 1.5s ease-in-out infinite;z-index:2}' +
            '#crisp-zoom-clone .ku-el svg{width:100%;height:100%;display:block}' +
            '@keyframes kuEl{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(-10px) scale(1)}' +
            '60%{transform:translateY(-4px) scale(.9)}}' +
            /* Uçuş sürerken kelimedeki kök harfleri (siyah) gizli */
            '.ku-ucus .srf-char[style*="#000000"]{opacity:0 !important}' +
            '.ku-harf{position:fixed;left:0;top:0;z-index:1000005;pointer-events:none;' +
            "font-family:'Arakom',sans-serif;font-weight:normal;line-height:1;white-space:nowrap;" +
            'color:#5c3a21;direction:rtl;will-change:transform,opacity;' +
            'text-shadow:0 6px 14px rgba(92,58,33,.35)}' +
            '@media (prefers-reduced-motion: reduce){#crisp-zoom-clone.ku-davet::after,#crisp-zoom-clone .ku-el{animation:none}}';
        document.head.appendChild(s);
    }

    /* Dokunan el — SVG (arayüzde emoji yok) */
    var EL_SVG =
        '<svg viewBox="0 0 24 24" fill="#ffffff" stroke="currentColor" stroke-width="1.5" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        '<path d="M9 11.5V5.2a1.5 1.5 0 0 1 3 0v5.3"/>' +
        '<path d="M12 10.5V9.2a1.5 1.5 0 0 1 3 0v1.6"/>' +
        '<path d="M15 10.8v-.6a1.5 1.5 0 0 1 3 0v4.6a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.7-2.3l-2.6-3.4a1.5 1.5 0 0 1 2.2-2l1.7 1.6V11.5"/>' +
        '<path d="M6.2 4.2 4.9 3M10.5 2.2V.9M14.6 4.2l1.2-1.2" stroke-width="1.3"/></svg>';

    /* ---------------------------------------------------------------- */
    /* 1) DAVET                                                          */
    /* ---------------------------------------------------------------- */
    function davetKoy(kutu) {
        var klon = document.getElementById('crisp-zoom-clone');
        if (!klon || !kutu) return;
        if (kutu.classList.contains('kok-turendi')) return;
        if (kutu.getAttribute('data-tiklama-sayisi') !== '2') return;
        if (klon.classList.contains('ku-davet')) return;
        klon.classList.add('ku-davet');
        if (!klon.querySelector('.ku-el')) {
            var el = document.createElement('span');
            el.className = 'ku-el';
            el.innerHTML = EL_SVG;
            klon.appendChild(el);
        }
    }
    function davetKaldir() {
        var klon = document.getElementById('crisp-zoom-clone');
        if (!klon) return;
        klon.classList.remove('ku-davet');
        var el = klon.querySelector('.ku-el');
        if (el) el.remove();
    }

    /* Dev kutu tıklamadan ~10 ms sonra doğuyor ve 0,25 sn'lik açılış
       animasyonu var: davet birkaç kez yoklanır. */
    function davetBekle(kutu) {
        [40, 160, 380].forEach(function (ms) {
            setTimeout(function () { davetKoy(kutu); }, ms);
        });
    }

    /* ---------------------------------------------------------------- */
    /* 2) UÇUŞ                                                           */
    /* ---------------------------------------------------------------- */
    var HAREKE = /[ً-ْٰـ‌‍\s]/;

    /* Levhadaki her kök harfinin ekrandaki yeri (yazı aralığıyla ölçülür;
       levhaya hiçbir şey eklenmez). */
    function levhaYazisi() {
        /* Büyütmede dev kutunun altındaki levha; büyütme kapalıyken
           tablonun üstündeki kahverengi kök levhası. */
        var dev = document.getElementById('crisp-root-clone');
        if (dev) return dev.querySelector('.ar-root, .root-text-content');
        var hepsi = document.querySelectorAll('.draggable-root-clone');
        for (var i = 0; i < hepsi.length; i++) {
            var q = hepsi[i].getBoundingClientRect();
            if (q.width < 8 || q.height < 8) continue;
            if (window.getComputedStyle(hepsi[i]).visibility === 'hidden') continue;
            var y = hepsi[i].querySelector('.root-text-content, .ar-root');
            if (y) return y;
        }
        return null;
    }

    function levhaHarfleri() {
        var yazi = levhaYazisi();
        if (!yazi) return [];
        var sonuc = [];
        var yuruyen = document.createTreeWalker(yazi, NodeFilter.SHOW_TEXT, null, false);
        var dugum;
        while ((dugum = yuruyen.nextNode())) {
            var t = dugum.nodeValue || '';
            for (var i = 0; i < t.length; i++) {
                if (HAREKE.test(t[i])) continue;
                var r = document.createRange();
                r.setStart(dugum, i);
                r.setEnd(dugum, i + 1);
                var q = r.getBoundingClientRect();
                if (q.width > 0 && q.height > 0) sonuc.push({ harf: t[i], kutu: q });
            }
        }
        var punto = parseFloat(window.getComputedStyle(yazi).fontSize) || 130;
        sonuc.forEach(function (h) { h.punto = punto; });
        return sonuc;
    }

    /* Kelimedeki kök harfleri: renklendirici kök harflerini siyah yazıyor */
    function hedefHarfler(klon) {
        var hepsi = klon.querySelectorAll('.srf-char');
        var sonuc = [];
        for (var i = 0; i < hepsi.length; i++) {
            var st = hepsi[i].getAttribute('style') || '';
            if (st.indexOf('#000000') === -1) continue;
            var q = hepsi[i].getBoundingClientRect();
            /* Uçan harf, kelimedeki BİTİŞME BİÇİMİYLE uçar (ZWJ'ler
               korunur, harekeler atılır): indiğinde şekli kelimedeki
               harfle birebir aynı olur. */
            var bicim = (hepsi[i].textContent || '').replace(/[\u064B-\u0652\u0670]/g, '');
            if (q.width > 0 && q.height > 0) sonuc.push({ kutu: q, bicim: bicim });
        }
        return sonuc;
    }

    var ucusSuruyor = 0;
    var ucusBitis = 0;          /* son harfin ineceği an (emoji ondan sonra çıkar) */

    function hedefKap(kutu) {
        return buyutmeAcik() ? document.getElementById('crisp-zoom-clone') : kutu;
    }

    function uc(kutu) {
        var klon = hedefKap(kutu);
        if (!klon || typeof Element.prototype.animate !== 'function') return;
        var kaynak = levhaHarfleri();
        if (kaynak.length < 3) return;

        /* Hedefleri ölçerken kelime görünür olmalı; ölçü alınır alınmaz
           kök harfleri gizlenir (aynı karede, göz görmez). */
        klon.classList.remove('ku-ucus');
        var hedef = hedefHarfler(klon);
        if (!hedef.length) return;
        klon.classList.add('ku-ucus');
        var tur = ++ucusSuruyor;
        ucusBitis = Date.now() + UCUS_MS + 2 * ARALIK_MS;

        var n = Math.min(kaynak.length, hedef.length, 3);
        var bitti = 0;
        var hedefPunto = 0;
        var yazi = klon.querySelector('.ar, .ar-small');
        if (yazi) hedefPunto = parseFloat(window.getComputedStyle(yazi).fontSize) || 0;

        function hepsiIndi() {
            if (tur !== ucusSuruyor) return;
            klon.classList.remove('ku-ucus');
        }

        for (var i = 0; i < n; i++) {
            (function (i) {
                var s = kaynak[i], h = hedef[i].kutu;
                var d = document.createElement('div');
                d.className = 'ku-harf';
                d.textContent = hedef[i].bicim || s.harf;
                d.style.fontSize = s.punto + 'px';
                document.body.appendChild(d);
                /* Ölçüyü uçan harfin kendisinden al: merkezden merkeze uçsun */
                var b = d.getBoundingClientRect();
                var sx = s.kutu.left + s.kutu.width / 2 - b.width / 2;
                var sy = s.kutu.top + s.kutu.height / 2 - b.height / 2;
                var olcek = hedefPunto ? hedefPunto / s.punto : Math.max(1, h.height / Math.max(1, s.kutu.height));
                var tx = h.left + h.width / 2 - b.width / 2;
                var ty = h.top + h.height / 2 - b.height / 2;
                /* Kavis: yolun ortasında biraz yukarı kalkar */
                var mx = (sx + tx) / 2, my = Math.min(sy, ty) - 70;
                d.style.transform = 'translate(' + sx + 'px,' + sy + 'px)';
                var a = d.animate([
                    { transform: 'translate(' + sx + 'px,' + sy + 'px) scale(1)', opacity: 1, color: '#5c3a21' },
                    { transform: 'translate(' + mx + 'px,' + my + 'px) scale(' + ((1 + olcek) / 2 * 1.08) + ')', opacity: 1, offset: 0.5 },
                    { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + olcek + ')', opacity: 1, color: '#000000' }
                ], { duration: UCUS_MS, delay: i * ARALIK_MS, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
                a.onfinish = function () {
                    bitti++;
                    if (bitti >= n) hepsiIndi();
                    /* Gerçek harf ortaya çıkınca uçan harf yumuşakça söner */
                    var son = d.animate([{ opacity: 1 }, { opacity: 0 }],
                        { duration: 220, delay: bitti >= n ? 0 : (n - bitti) * ARALIK_MS + 40, fill: 'forwards' });
                    son.onfinish = function () { d.remove(); };
                };
                /* Emniyet: animasyon bir sebeple bitmezse harf havada kalmasın */
                setTimeout(function () { if (d.parentNode) d.remove(); hepsiIndi(); },
                           UCUS_MS + n * ARALIK_MS + 900);
            })(i);
        }
    }

    function ucusBaslat(kutu) {
        /* Kelime dev kutuya yazıldıktan ve ek güncellemeleri bittikten
           sonra ölçülür (ana betik yazıyı bir tık sonra yeniden yazabiliyor). */
        var klon = hedefKap(kutu);
        if (klon) klon.classList.add('ku-ucus');      /* aynı karede gizle: harfler önce görünüp kaybolmasın */
        requestAnimationFrame(function () {
            setTimeout(function () {
                try { uc(kutu); } catch (e) {
                    if (klon) klon.classList.remove('ku-ucus');
                }
            }, 20);
        });
    }

    /* ---------------------------------------------------------------- */
    /* 3) EMOJİ ANLAMDAN SONRA VE ANLAMIN ÜSTÜNDE (09.12.2026)            */
    /* ---------------------------------------------------------------- */
    /* Geylani: "büyütme açıkken ve kök vezne geçince anlam kısmı
       açıldıktan sonra emoji çıksın, emoji anlam kutusunun arkasına
       geçiyor görünmüyor".
       SEBEBİ: ana betik emojiyi dev kutunun İÇİNE koyuyor. Dev kutu
       kendi katmanını kuruyor (z-index 999999); emojinin 99999999'u
       yalnız o katmanın içinde geçerli. Emoji sağa doğru uçup anlam
       paneline (z-index 1000000) girince panelin ARKASINDA kalıyordu.
       ÇÖZÜM: emoji dev kutudan alınıp sayfanın en üst katmanına, aynı
       yere konuyor; kök harfleri yerine oturup anlam paneli açıldıktan
       sonra uçuşuna başlıyor. Ana betiğin emoji kuralına dokunulmadı. */
    var EMOJI_Z = 1000006;

    function emojiTasi(em) {
        var klon = document.getElementById('crisp-zoom-clone');
        if (!klon || !em || em._kuTasindi) return;
        em._kuTasindi = 1;
        var r = klon.getBoundingClientRect();
        em.remove();                                   /* dev kutunun katmanından çıkar */
        em.className = 'elegant-emoji';                /* uçuş şimdilik başlamasın */
        var kap = document.createElement('div');
        kap.className = 'ku-emoji-kap';
        kap.style.cssText = 'position:fixed;pointer-events:none;z-index:' + EMOJI_Z + ';' +
            'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
        kap.appendChild(em);
        document.body.appendChild(kap);
        /* Kök harfleri inene kadar bekle (en az 450 ms: anlam paneli
           açılsın), sonra uçur. */
        var basla = Date.now();
        function dene() {
            if (!kap.parentNode) return;
            var k = document.getElementById('crisp-zoom-clone');
            var ucuyor = !!document.querySelector('.ku-harf') || !!(k && k.classList.contains('ku-ucus'));
            var gecen = Date.now() - basla;
            if ((ucuyor || gecen < 450) && gecen < 3000) { setTimeout(dene, 80); return; }
            setTimeout(function () {
                if (!kap.parentNode) return;
                em.className = 'elegant-emoji pop-zoom-right';
                em.addEventListener('animationend', function () { kap.remove(); });
            }, ucuyor ? 0 : 200);
        }
        setTimeout(dene, 80);
        var bekle = 3400;
        /* Emniyet: animasyon bitmezse ekranda kalmasın */
        setTimeout(function () { if (kap.parentNode) kap.remove(); }, bekle + 3200);
    }

    function emojiGozcu() {
        if (emojiGozcu._kuruldu || typeof MutationObserver !== 'function' || !document.body) return;
        emojiGozcu._kuruldu = 1;
        new MutationObserver(function (kayitlar) {
            for (var i = 0; i < kayitlar.length; i++) {
                var hedef = kayitlar[i].target;
                if (!hedef || hedef.id !== 'crisp-zoom-clone') continue;
                var eklenen = kayitlar[i].addedNodes;
                for (var j = 0; j < eklenen.length; j++) {
                    var n = eklenen[j];
                    if (n && n.nodeType === 1 && n.classList.contains('pop-zoom-right')) emojiTasi(n);
                }
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---------------------------------------------------------------- */
    /* BAĞLANMA                                                          */
    /* ---------------------------------------------------------------- */
    function baglan() {
        stilKur();
        emojiGozcu();
        var asil = window.handleBoxClick;
        if (typeof asil !== 'function' || asil._kokUcus) return;
        var sarili = function (kutu) {
            var once = kutu && kutu.getAttribute ? kutu.getAttribute('data-tiklama-sayisi') : null;
            var turemisti = !!(kutu && kutu.classList && kutu.classList.contains('kok-turendi'));
            /* Uçuş sürerken kutuya yeniden dokunulursa uçuş yarıda kesilir:
               harfler silinir, kutudaki harfler hemen görünür. */
            try {
                if (kutu && kutu.classList && kutu.classList.contains('ku-ucus')) {
                    ucusSuruyor++;
                    kutu.classList.remove('ku-ucus');
                    document.querySelectorAll('.ku-harf').forEach(function (h) { h.remove(); });
                }
            } catch (e) { /* yoksay */ }
            var s = asil.apply(this, arguments);
            try {
                if (!kutu || hazirlikta()) return s;
                /* BÜYÜTME KAPALI (09.12.2026, Geylani: "bunu büyütme olmadan
                   da yapabilir miyiz"): kelime tablodaki kutuda türediği an
                   harfler tablonun üstündeki levhadan kutuya uçar. */
                if (!buyutmeAcik()) {
                    if (!turemisti && kutu.classList.contains('kok-turendi') && !hareketAzMi()) {
                        var q = kutu.getBoundingClientRect();
                        if (q.width > 0 && q.bottom > 0 && q.top < window.innerHeight) ucusBaslat(kutu);
                    }
                    return s;
                }
                var sonra = kutu.getAttribute('data-tiklama-sayisi');
                if (sonra === '2' && !kutu.classList.contains('kok-turendi')) {
                    davetBekle(kutu);
                } else if (sonra === '3' && once === '2' && !turemisti &&
                           kutu.classList.contains('kok-turendi') &&
                           document.getElementById('crisp-zoom-clone')) {
                    davetKaldir();
                    if (!hareketAzMi()) ucusBaslat(kutu);
                } else {
                    davetKaldir();
                }
            } catch (e) { /* yoksay */ }
            return s;
        };
        /* vezingezinti.js 'load'da kendi sarmalayıcısını yeniden kurmasın
           diye onun işaretini de taşı (iki kez sarılırsa anlam iki kez
           hesaplanırdı). */
        for (var k in asil) { if (Object.prototype.hasOwnProperty.call(asil, k)) sarili[k] = asil[k]; }
        sarili._kokUcus = 1;
        window.handleBoxClick = sarili;
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baglan);
    else baglan();
    window.addEventListener('load', baglan);
})();
