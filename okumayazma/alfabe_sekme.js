/* =====================================================================
   ALFABE — HER UYGULAMA KENDİ SEKMESİNDE     (okumayazma/alfabe_sekme.js)
   ---------------------------------------------------------------------
   Geylani (27.12.2026): "Alfabe html deki sol menüdeki her uygulama
   indexte sekme olarak açılsın, hepsine özel svg ayarla sekmelerde aynı
   svg ler olmasın".

   · alfabe.html?uyg=<ad> sayfayı doğrudan o bölümle açar. Adsız adres
     Harf Tanıtımı'dır. «dene-<ad>» o bölümün Kendini Dene'sidir.
   · Sayfa sitenin sekmesindeyse (ana sayfa ya da kumanda / tahta) menüden
     başka bir bölüme basınca o bölüm kendi sekmesinde açılır; açıksa o
     sekme öne gelir. Bu sekmedeki bölüm olduğu gibi kalır.
   · Kendini Dene ve İstenen Harfi Yaz sekmesinde ✕ / Esc sekmeyi kapatır.
   · Sekme yoksa (adres doğrudan açıldı, canlı ders) menü eskisi gibi
     sayfanın içinde gezdirir.
   Adlar ve simgeler: sistem/sekme.js › ALF. Menüdeki simgeler de oradan
   alınır ki menüyle sekmede aynı çizim görünsün.
   ===================================================================== */
(function () {
    'use strict';
    var ILK = 'harf-tanitimi';
    /* ad → sayfadaki panel; ihf'nin paneli yok, konu anlatımı katmanıdır */
    var PANEL = {
        'harf-tanitimi': 'p1', 'istenen-harfi-yaz': 'ihf', 'harf-birlestirme': 'p5', 'okuma': 'p8',
        'dinle-yaz': 'p7', 'kartlar': 'p2', 'hafiza': 'p3', 'sinav': 'p6', 'yarisma': 'p4'
    };
    var UYG = (/[?&]uyg=([a-z-]+)/.exec(location.search) || [0, ILK])[1];
    if (!PANEL.hasOwnProperty(UYG.replace(/^dene-/, ''))) UYG = ILK;

    function sekmeli() { return !!(window.__kidefSekme || window.__kidefSekmeli); }
    function panelAd(p) { for (var k in PANEL) if (PANEL[k] === p) return k; return ''; }
    /* menü düğmesinin bölümü; indirme bağlantılarında '' */
    function tusAd(t) {
        if (t.tagName === 'A') return '';
        if (t.classList.contains('ak-konu')) return 'istenen-harfi-yaz';
        if (t.classList.contains('ak-tetik')) { var d = panelAd(t.getAttribute('data-ak')); return d ? 'dene-' + d : ''; }
        var m = /ui\.tab\(event, '(p\d)'\)/.exec(t.getAttribute('onclick') || '');
        return m ? panelAd(m[1]) : '';
    }
    function tuslar() { return [].slice.call(document.querySelectorAll('.nav-tabs .tab-trigger')); }
    /* öbür sorgular (ör. ?gorev=) korunur: ödevin puanı yeni sekmede de işlensin */
    function adres(ad) {
        var a = new URL(location.href);
        a.hash = '';
        a.searchParams.delete('uyg');
        if (ad !== ILK) a.searchParams.set('uyg', ad);
        return a.href;
    }

    document.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target.closest('.nav-tabs .tab-trigger') : null, ad = t && sekmeli() ? tusAd(t) : '';
        if (!ad || ad === UYG) return;                    /* açık olana basmak eskisi gibi çekmeceyi katlar */
        e.preventDefault(); e.stopImmediatePropagation();
        if (typeof window.navKapat === 'function') window.navKapat();
        window.open(adres(ad), '_blank');
    }, true);

    function simgeler() {
        var C = null;
        try { C = window.parent.KidefSekmeCekirdek; } catch (e) { }
        if (!C || !C.alfabe) return;
        tuslar().forEach(function (t) {
            var ad = tusAd(t), s = ad && t.querySelector('svg.tab-ikon');
            if (!s) return;
            s.innerHTML = C.alfabe('/alfabe.html?uyg=' + ad).ic;
            s.setAttribute('fill', 'none'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
        });
    }

    function katmanIzle() {
        var k = window.AlfabeAkordiyon.katman();
        if (k) new MutationObserver(function () { if (k.hidden && sekmeli()) window.close(); }).observe(k, { attributes: true, attributeFilter: ['hidden'] });
    }
    function ac() {
        var dene = /^dene-/.test(UYG), p = PANEL[UYG.replace(/^dene-/, '')];
        if (UYG === ILK) return;
        if (dene) window.AlfabeAkordiyon.ac(p);
        else if (p === 'ihf') window.AlfabeAkordiyon.yazAc();
        else {
            ui.tab(null, p);
            tuslar().forEach(function (t) { t.classList.toggle('active', tusAd(t) === UYG); });
            window.navAdYaz();
            if (p === 'p8' && window.ocAc) window.ocAc();
            if (p === 'p7') window.dvyAc();
        }
        if (dene || p === 'ihf') katmanIzle();
    }
    function kur() {
        try { ac(); } finally { document.documentElement.classList.remove('alf-uyg'); }
        simgeler();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
