/* =====================================================================
   KİDEF · UYGULAMADA ÖĞRENCİNİN KİTABI                (sistem/kitabim.js)
   ---------------------------------------------------------------------
   Geylani (27.12.2026): "Öğrenci uygulamada giriş yapınca her şey insin o
   sınıfla ilgili, tabi kitabını da seçsin, ve değiştirebilsin".
   Yalnız uygulamalarda (Windows, Pardus, Mac, Android, ana ekrana eklenen
   iPhone/iPad) ve öğrencide çalışır;
   tarayıcıda köprü (KIDEF_UYGULAMA.kitabim) yoktur, dosya boşta durur.
   Öğretmeni sınıfına alan öğrenciye bir kez «Kitabını seç» açılır; seçilen
   kitap ve o sınıfın ses, video, etkinlik ve belgeleri kendiliğinden iner.
   Sınıfın tek kitabı varsa ve bağlantı kablosuzsa sorulmadan başlar.
   Mobil veride boyutu yazılır, izin verilmezse kablosuz beklenir.
   Sonradan değiştirme: Sınıfım'daki «Kitabım» şeridi ya da üst menüdeki
   uygulama simgesi. İndirme kuralı ve hak uygulamanın içindedir:
   uygulama/src/uygulama.js › kitabim, uygulama-android › Kitabim.java.
     köprü: { boyut: {klasör: MB}, dinle(f), sec(klasör, mobil) → Promise<hata|''>, durdur(), tazele() }
     durum (sor: bağlantı türü bilinmiyor, sorulmadan inmez): { sor, ogrenci, acik, siniflar, kitap, mobil, hal: ''|bekliyor|iner|durdu|hazir, oran, inen, toplam, hata? }
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefKitabim || window !== window.top) return;
    var K = null;
    try { K = (window.KIDEF_UYGULAMA || {}).kitabim || null; } catch (e) { }
    if (!K) return;

    /* sınıf → [klasör, ad, ders verisinin yılı (sistem/sinifveri.js)]; klasörler uygulama/src/parcalar.js › KITAP ile aynı */
    var KITAP = {
        5: [['5-sinif-2026-2027', 'Maarif 2026-2027'], ['5-sinif-2025-2026', 'Maarif 2025-2026'], ['5-sinif-2024-2025', 'Eski kitap 2024-2025']],
        6: [['6-sinif-2026-2027', 'Maarif 2026-2027', '2026-2027']],
        7: [['7-sinif-devlet-2026-2027', 'Devlet Kitapları 2026-2027', '2026-2027'], ['7-sinif-2026-2027', 'Mektep Yayınları 2025-2026', '2025-2026'],
            ['7-sinif-mektep-2024-2025', 'Mektep Yayınları 2024-2025', '2024-2025']],
        8: [['8-sinif-2026-2027', '2026-2027']],
        9: [['9-sinif-2026-2027', 'Maarif 2026-2027']],
        10: [['10-sinif-2026-2027', 'Maarif 2026-2027', '2026-2027'], ['10-sinif-secmeli', 'Seçmeli Arapça', 'secmeli']]
    };
    var RENK = { 5: '#16A085', 6: '#D97706', 7: '#2563EB', 8: '#7C3AED', 9: '#D63B3C', 10: '#0E8A76' };
    var D = null, pencere = null, secili = '', hata = '', gonderiliyor = false, soruldu = false;

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function kitaplar() { return (D ? D.siniflar : []).reduce(function (L, n) { return L.concat((KITAP[n] || []).map(function (k) { return { no: n, k: k[0], ad: k[1], yil: k[2] }; })); }, []); }
    function bul(k) { return kitaplar().filter(function (x) { return x.k === k; })[0] || null; }
    /* yeni yılda sınıfı değişen öğrencinin eski kitabı seçilmiş sayılmaz: yeniden sorulur */
    function kitabi() { return D && D.kitap ? bul(D.kitap) : null; }
    function boy(k) { var b = (K.boyut || {})[k]; return b ? b + ' MB' : ''; }
    function gorunur() { return !!D && D.ogrenci && (!D.acik || D.siniflar.length > 0); }

    /* ------------------------------------------------------------ BİÇİM */
    function stil() {
        if (document.getElementById('ktbStil')) return;
        var s = document.createElement('style');
        s.id = 'ktbStil';
        s.textContent = [
            '.ktb-perde{position:fixed;inset:0;z-index:2147482400;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:rgba(15,42,67,.5)}',
            ".ktb-kart{display:flex;flex-direction:column;width:min(640px,100%);max-height:100%;box-sizing:border-box;border-radius:24px;background:#FFFDF8;color:#2C3E50;overflow:hidden;",
            " font-family:'Arakom','Marhey',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 30px 80px rgba(15,23,42,.35)}",
            '.ktb-bas{flex:none;display:flex;align-items:center;gap:10px;padding:14px 14px 12px 20px;border-bottom:1px solid #EFE7D8}',
            '.ktb-bas h3{flex:1;margin:0;font-size:1.3rem;line-height:1.3;color:#D84315}',
            '.ktb-x{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:#F3EDE1;color:#5D4037;cursor:pointer;display:flex;align-items:center;justify-content:center}',
            '.ktb-x svg{width:20px;height:20px}',
            '.ktb-ic{flex:1;min-height:0;overflow:auto;padding:16px 20px}',
            '.ktb-ic p{margin:0 0 14px;font-size:1rem;line-height:1.5}',
            '.ktb-izgara{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,170px));justify-content:center;gap:14px}',
            '.ktb-kitap{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 8px;border:3px solid transparent;border-radius:18px;background:#F6F1E6;color:inherit;font:inherit;cursor:pointer}',
            '.ktb-kitap[aria-pressed=true]{border-color:var(--r);background:#fff}',
            '.ktb-kapak{position:relative;display:flex;align-items:center;justify-content:center;width:112px;height:150px;border-radius:8px;overflow:hidden;background:var(--r);color:#fff;font-size:2.4rem;box-shadow:0 4px 12px rgba(15,23,42,.2)}',
            '.ktb-kapak img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
            '.ktb-kitap span{font-size:.95rem;line-height:1.3;text-align:center}.ktb-kitap small{color:#6B7785;font-size:.85rem}',
            '.ktb-isaret{position:absolute;top:6px;right:6px;width:28px;height:28px;border-radius:50%;background:var(--r);color:#fff;display:flex;align-items:center;justify-content:center}',
            '.ktb-isaret svg{width:16px;height:16px}',
            '.ktb-alt{flex:none;padding:12px 20px 16px;border-top:1px solid #EFE7D8}',
            '.ktb-alt:empty{display:none}',
            '.ktb-alt p{margin:0 0 10px;font-size:.95rem;line-height:1.45}.ktb-hata{color:#C62828}',
            '.ktb-tuslar{display:flex;flex-wrap:wrap;gap:10px}',
            '.ktb-tus{flex:1 1 200px;min-height:48px;padding:10px 16px;border:0;border-radius:14px;background:#16A085;color:#fff;font:inherit;font-size:1rem;cursor:pointer}',
            '.ktb-tus.sade{background:#E8EEF3;color:#2C3E50}.ktb-tus:disabled{opacity:.6;cursor:default}',
            '.ktb-cubuk{height:12px;border-radius:6px;background:#E8E1D3;overflow:hidden;margin:0 0 8px}',
            '.ktb-cubuk i{display:block;height:100%;width:100%;background:#16A085;transform-origin:0 50%;transition:transform .4s linear}',
            /* Sınıfım'daki şerit */
            ".ktb-serit{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin:0 0 14px;padding:10px 14px;border-radius:16px;background:#FFF8EA;border:1px solid #F1E2C2;color:#2C3E50;font-family:'Arakom','Marhey',system-ui,sans-serif}",
            '.ktb-serit .ktb-kapak{flex:none;width:42px;height:56px;border-radius:5px;font-size:1.2rem}',
            '.ktb-serit .ktb-yazi{flex:1 1 180px;min-width:0;line-height:1.35}.ktb-serit small{display:block;color:#5F6B78;font-size:.88rem}',
            '.ktb-serit .ktb-cubuk{height:7px;margin:5px 0 0}',
            '.ktb-serit .ktb-kucuk{min-height:44px;padding:8px 16px;border:0;border-radius:12px;background:#16A085;color:#fff;font:inherit;font-size:.95rem;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}',
            '.ktb-serit .ktb-kucuk.sade{background:#fff;color:#0E7C66;box-shadow:inset 0 0 0 1.5px #BFE3DA}',
            '@media (max-width:420px){.ktb-izgara{grid-template-columns:repeat(2,1fr)}.ktb-kapak{width:96px;height:128px}.ktb-ic{padding:14px 12px}}',
            '@media (max-height:420px){.ktb-kapak{width:72px;height:96px}.ktb-bas{padding:6px 8px 6px 16px}.ktb-alt{padding:8px 16px}}'
        ].join('');
        (document.head || document.documentElement).appendChild(s);
    }
    var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
    var TAMAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>';
    /* öbür baskının kapağı internetsizken gelmez: sınıfın rengi ve numarası görünür */
    function kapak(x) { return '<span class="ktb-kapak" style="--r:' + RENK[x.no] + '">' + x.no + '<img src="kitap/' + x.k + '/kapak.webp" alt="" onerror="this.remove()"></span>'; }
    function cubuk() { return '<div class="ktb-cubuk"><i data-ktb-oran style="transform:scaleX(' + (D.oran || 0) + ')"></i></div>'; }
    function inenYazi() { return D.toplam ? 'İniyor: ' + D.inen + ' / ' + D.toplam + ' MB' : 'İndirme hazırlanıyor'; }

    /* ----------------------------------------------------------- PENCERE */
    function icerik() {
        if (!D.acik) return '<p>Öğretmenin seni sınıfına alınca kitabın, sesleri, videoları ve etkinlikleriyle birlikte bu cihaza iner ve internetsiz de açılır.</p>';
        var L = kitaplar(), simdi = kitabi();
        return '<p>Kitabın; sesleri, videoları, etkinlikleri ve belgeleriyle birlikte bu cihaza iner, internetsiz de açılır.</p><div class="ktb-izgara">' + L.map(function (x) {
            return '<button type="button" class="ktb-kitap" style="--r:' + RENK[x.no] + '" data-ktb-kitap="' + x.k + '" aria-pressed="' + (x.k === secili) + '">' + kapak(x) +
                '<span>' + x.no + '. sınıf<br>' + esc(x.ad) + '</span><small>' + (simdi && simdi.k === x.k && D.hal === 'hazir' ? 'Bu cihazda' : boy(x.k)) + '</small>' +
                (x.k === secili ? '<i class="ktb-isaret">' + TAMAM + '</i>' : '') + '</button>';
        }).join('') + '</div>';
    }
    function tus(is, yazi, sade) { return '<button type="button" class="ktb-tus' + (sade ? ' sade' : '') + '" data-ktb="' + is + '"' + (gonderiliyor ? ' disabled' : '') + '>' + yazi + '</button>'; }
    function alt() {
        if (!D.acik) return '<div class="ktb-tuslar">' + tus('kod', 'Öğretmenimin kodu var') + tus('denetle', 'Yeniden denetle', true) + '</div>';
        var x = bul(secili), simdi = kitabi(), ayni = !!x && !!simdi && x.k === simdi.k, y = hata || D.hata, h = y ? '<p class="ktb-hata" role="alert">' + esc(y) + '</p>' : '';
        if (!x) return h;
        if (ayni && D.hal === 'iner') return h + cubuk() + '<p data-ktb-yazi>' + inenYazi() + '</p><div class="ktb-tuslar">' + tus('kapat', 'Siteye devam et') + tus('durdur', 'Durdur', true) + '</div>';
        if (ayni && D.hal === 'hazir') return h + '<div class="ktb-tuslar">' + tus('ac', 'Kitabı aç') + '</div>';
        if (simdi && !ayni && D.hal === 'hazir') h += '<p>Yeni kitap inince önceki kitap bu cihazdan silinir.</p>';
        var b = boy(x.k);
        if (D.mobil) return h + (ayni && D.hal === 'bekliyor' ? '<p>Kablosuz ağa bağlanınca kendiliğinden inecek.</p>' : '<p>Şu an mobil veri kullanıyorsun.</p>') + '<div class="ktb-tuslar">' +
            (ayni && D.hal === 'bekliyor' ? tus('kapat', 'Kablosuzu bekle') : tus('bekle', 'Kablosuz ağda insin')) + tus('mobil', 'Mobil veriyle indir' + (b ? ' (' + b + ')' : ''), true) + '</div>';
        if (D.sor) h += '<p>Mobil veri kullanıyorsan boyuta dikkat et. İndirme bitene kadar uygulamayı açık tut.</p>';
        return h + '<div class="ktb-tuslar">' + tus('indir', ayni ? 'İndirmeyi sürdür' : 'Bu kitabı indir' + (b ? ' (' + b + ')' : '')) + '</div>';
    }
    function pencereCiz() {
        if (!pencere) return;
        var im = [icerik(), alt().replace(/scaleX\([^)]*\)/, '').replace(/data-ktb-yazi>[^<]*/, '')].join('#');
        if (pencere._im !== im) {
            pencere._im = im;
            var ic = pencere.querySelector('.ktb-ic'), y = ic.scrollTop, o = document.activeElement, iz = o && pencere.contains(o) && o.getAttribute('data-ktb-kitap');
            pencere.querySelector('h3').textContent = D.acik ? (kitabi() ? 'Kitabım' : 'Kitabını seç') : 'Kitabım';
            ic.innerHTML = icerik(); pencere.querySelector('.ktb-alt').innerHTML = alt(); ic.scrollTop = y;
            if (iz) { var e = pencere.querySelector('[data-ktb-kitap="' + iz + '"]'); if (e) e.focus({ preventScroll: true }); }
        }
    }
    function tusla(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } }
    function ac() {
        if (!gorunur()) return false;
        stil(); hata = '';
        var s = kitabi(), L = kitaplar();
        secili = s ? s.k : L.length === 1 ? L[0].k : '';
        if (!pencere) {
            pencere = document.createElement('div');
            pencere.className = 'ktb-perde';
            pencere.innerHTML = '<div class="ktb-kart" role="dialog" aria-modal="true" aria-label="Kitabım"><div class="ktb-bas"><h3></h3><button type="button" class="ktb-x" data-ktb="kapat" aria-label="Kapat">' + X +
                '</button></div><div class="ktb-ic"></div><div class="ktb-alt"></div></div>';
            pencere.addEventListener('click', tikla);
            document.addEventListener('keydown', tusla, true);
            document.body.appendChild(pencere);
        }
        pencereCiz();
        pencere.querySelector('.ktb-x').focus({ preventScroll: true });
        return true;
    }
    function kapat() {
        if (!pencere) return;
        document.removeEventListener('keydown', tusla, true);
        pencere.remove(); pencere = null;
    }
    function kitabiAc(k) { var a = document.createElement('a'); a.href = 'kitap/' + k + '/index.html'; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
    function tikla(e) {
        if (e.target === pencere) { kapat(); return; }
        var k = e.target.closest('[data-ktb-kitap]'), t = e.target.closest('[data-ktb]'), is = t && t.getAttribute('data-ktb');
        if (k) { secili = k.getAttribute('data-ktb-kitap'); hata = ''; pencereCiz(); return; }
        if (!is) return;
        if (is === 'kapat') kapat();
        else if (is === 'ac') { kapat(); kitabiAc(secili); }
        else if (is === 'kod') { kapat(); if (window.OH && OH.kodModalAc) OH.kodModalAc(); }
        else if (is === 'denetle') K.tazele();
        else if (is === 'durdur') K.durdur();
        else indir(secili, is === 'mobil');
    }
    /* sec'in sözü indirme bitince gelir; ekran o arada durumla yenilenir */
    function indir(k, mobil) {
        var x = bul(k);
        if (!x) return;
        hata = ''; gonderiliyor = true; setTimeout(function () { gonderiliyor = false; pencereCiz(); }, 1500);
        try { if (x.yil && window.KidefSinifVeri && KidefSinifVeri.veriYiliSec) KidefSinifVeri.veriYiliSec(x.no, x.yil); } catch (e) { }
        K.sec(k, !!mobil).then(function (h) { hata = h || ''; gonderiliyor = false; if (hata && !pencere) { ac(); hata = h; } pencereCiz(); });
        pencereCiz();
    }

    /* ------------------------------------------------- SINIFIM'DAKİ ŞERİT */
    function serit() {
        if (!gorunur()) return '';
        stil();
        var x = kitabi(), t = function (yazi, sade) { return '<button type="button" class="ktb-kucuk' + (sade ? ' sade' : '') + '" onclick="KidefKitabim.ac()">' + yazi + '</button>'; };
        if (!D.acik) return '';                                       /* katılma yolu şeridin hemen altında zaten yazıyor */
        if (!x) return '<div class="ktb-serit"><span class="ktb-yazi">Kitabını seç, bu cihaza insin.<small>Sesleri, videoları ve etkinlikleriyle internetsiz de açılır.</small></span>' + t('Kitabını seç') + '</div>';
        var hal = { hazir: 'Bu cihazda, internetsiz de açılır.', bekliyor: 'Kablosuz ağa bağlanınca inecek.', durdu: 'İndirme yarım kaldı.', iner: inenYazi() }[D.hal] || '';
        return '<div class="ktb-serit">' + kapak(x) + '<span class="ktb-yazi">Kitabım: ' + esc(x.ad) + '<small data-ktb-yazi>' + hal + '</small>' + (D.hal === 'iner' ? cubuk() : '') + '</span>' +
            (D.hal === 'hazir' ? '<a class="ktb-kucuk" href="kitap/' + x.k + '/index.html" target="_blank" rel="noopener">Aç</a>' : '') +
            t(D.hal === 'hazir' ? 'Değiştir' : D.hal === 'durdu' ? 'Sürdür' : 'Ayrıntı', true) + '</div>';
    }
    function imza() { return gorunur() ? [D.acik, D.siniflar, D.kitap, D.hal].join('|') : ''; }

    /* ------------------------------------------------------------- DURUM */
    /* açılış ekranı ya da «öğretmenine bağlandın» animasyonu bitmeden sorulmaz */
    function sor() {
        if (soruldu || !D || !D.ogrenci || !D.acik || !D.siniflar.length || kitabi()) return;
        var a = document.getElementById('acilis');
        if (document.visibilityState === 'hidden' || (a && !a.classList.contains('ac-bitti')) || document.querySelector('.kb-perde')) { setTimeout(sor, 700); return; }
        soruldu = true;
        var L = kitaplar();
        if (L.length === 1 && !D.mobil && !D.sor) indir(L[0].k, false); else ac();
    }
    function geldi(d) {
        var once = D && imza();
        D = d;
        document.documentElement.classList.toggle('kd-kitabim', gorunur());
        if (!gorunur()) { kapat(); }
        else {
            pencereCiz();
            [].forEach.call(document.querySelectorAll('[data-ktb-oran]'), function (i) { i.style.transform = 'scaleX(' + (D.oran || 0) + ')'; });
            if (D.hal === 'iner') [].forEach.call(document.querySelectorAll('[data-ktb-yazi]'), function (y) { y.textContent = inenYazi(); });
            sor();
        }
        if (once !== imza()) try { if (window.KidefSinifim) KidefSinifim.ciz(); } catch (e) { }
    }
    window.KidefKitabim = { ac: ac, kapat: kapat, serit: serit, imza: imza, gorunur: gorunur };
    K.dinle(geldi);

    /* öğretmen onaylayınca uygulama hakkı hemen yeniden okusun (hesap/ogrencihesap.js bağı canlı dinler) */
    var bagli = '';
    setInterval(function () {
        var s = '';
        try { s = window.OH && OH.bag && OH.bag.durum === 'onayli' ? OH.bag.ogretmenUid + '|' + OH.bag.seviyeAd + '|' + OH.bag.sinifAd : ''; } catch (e) { }
        if (s && s !== bagli) { bagli = s; K.tazele(); }
    }, 2000);
})();
