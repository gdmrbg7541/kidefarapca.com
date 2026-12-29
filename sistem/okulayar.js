/* ======================================================================
   OKUL AYARLARI — TEK AKORDİYON (25.12.2026)
   Geylani: "okulun köşesinde sadece bi tane ayar svg si olsun, ordan akordiyon sistemle görsel olmadan tüm ayarları
   yapalım, okul svg sinden sadece sınıflara girmek için kullanalım, akordiyon sistemde okul seviyeleri seviye sınıfları
   bi tasarım bütünlüğünde olsun".
   Kurum › seviye › şube iç içe, aynı satır biçimiyle. Her basamakta: ad, arşiv, silme, altındakiler ve ekleme. Seviyede
   ayrıca ödev, sınav, kura ve davranış ayarları (hesap/listelerim.js › lvlIzgara / lvlDoldur / saveLvlConfig).
   Her basamakta tek satır açık durur; seviyenin şubeleri de kapalı gelen bir satırdır, başka seviyeye geçince her şey
   kapanır (Geylani: "okul ayarında şubeler de kapalı akordiyon olsun"). Veri hesap/listelerim.js'in `data`sıdır; silme ve arşiv oradaki işlevlerle
   (şifre + onay) yapılır, sonucu saat() izler: ağaç değişince hem akordiyon hem okul çizimi yenilenir.
     KidefOkulAyar.ac(kurumId?, seviyeId?)  ·  KidefOkulAyar.kapat()
   ====================================================================== */
(function () {
    'use strict';
    var ID = 'llOkulAyar', acik = { k: null, l: null, s: false, c: null }, notDugum = null, notL = null, kirli = false, bekci = null, iz = '';

    function kok() { return document.getElementById(ID); }
    function kac(s) { return behKacis(s); }
    function sade(x) { return String(x || '').replace(/[\s\-\/.]/g, '').toLocaleUpperCase('tr-TR'); }
    function kurumlar() { return data.kurumlar || {}; }
    function seviyeler(kId) {
        var idler = (data.levelOrder || Object.keys(data.levels || {})).filter(function (l) {
            var v = data.levels[l];
            return v && ((v.kurumId && kurumlar()[v.kurumId]) ? v.kurumId : 'GENEL') === kId;
        });
        return llKatSirala(idler);
    }
    function siniflar(lId) { return Object.keys((data.levels[lId] || {}).classes || {}); }
    function imza() {
        return JSON.stringify([kurumlar(), Object.keys(data.levels || {}).map(function (l) {
            var v = data.levels[l] || {};
            return [l, v.name, v.kurumId, siniflar(l).map(function (c) { return [c, v.classes[c].name, (v.classes[c].students || []).length]; })];
        }), (data.arsiv || []).length]);
    }

    /* ------------------------------------------------------- PARÇALAR */
    var OK = '<svg class="oa-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor"' +
        ' stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function satir(tur, id, ad, ozet, ac, govde) {
        return '<div class="oa-oge ' + tur + (ac ? ' acik' : '') + '" data-tur="' + tur + '" data-id="' + kac(id) + '">' +
            '<button type="button" class="oa-bas" data-is="katla" aria-expanded="' + !!ac + '">' + OK +
            '<b>' + kac(ad) + '</b><small>' + ozet + '</small></button>' +
            (ac ? '<div class="oa-govde">' + govde() + '</div>' : '') + '</div>';
    }
    function kimlik(etiket, ad) {
        return '<div class="oa-satir"><label class="oa-alan"><span>' + etiket + '</span>' +
            '<input type="text" class="oa-ad" maxlength="80" autocomplete="off" value="' + kac(ad) + '"></label>' +
            '<button type="button" class="oa-tus" data-is="ad">Adı kaydet</button>' +
            '<button type="button" class="oa-tus" data-is="arsiv">Arşivle</button>' +
            '<button type="button" class="oa-tus sil" data-is="sil">Sil</button></div>';
    }
    function ekle(tur, baslik, hazir, ipucu) {
        return '<div class="oa-ekle" data-ekle="' + tur + '"><span class="oa-ekle-bas">' + baslik + '</span>' +
            hazir.map(function (h) { return '<button type="button" class="oa-hazir" data-is="ekle" data-deger="' + kac(h[0]) + '">+ ' + kac(h[1]) + '</button>'; }).join('') +
            '<span class="oa-ekle-yaz"><input type="text" maxlength="60" autocomplete="off" placeholder="' + ipucu + '" aria-label="' + baslik + '">' +
            '<button type="button" class="oa-tus" data-is="ekle">Ekle</button></span></div>';
    }
    function altBas(yazi, ek) { return '<p class="oa-alt-bas">' + yazi + (ek ? ' <small>' + ek + '</small>' : '') + '</p>'; }

    /* ------------------------------------------------------- AĞAÇ */
    function sinifHtml(lId, cId) {
        var c = data.levels[lId].classes[cId];
        return satir('sinif', cId, c.name, (c.students || []).length + ' öğrenci', acik.c === cId, function () { return kimlik('Şube adı', c.name); });
    }
    function seviyeHtml(lId) {
        var l = data.levels[lId], cs = siniflar(lId);
        return satir('seviye', lId, l.name, cs.length + ' şube', acik.l === lId, function () {
            var no = llSeviyeNo(l.name), var_ = {};
            cs.forEach(function (c) { var_[sade(l.classes[c].name)] = 1; });
            var harf = !no ? [] : 'ABCDEFGHIJKL'.split('').filter(function (h) { return !var_[no + h]; }).slice(0, 4)
                .map(function (h) { return [no + h, no + h]; });
            return kimlik('Seviye adı', l.name) + satir('subeler', lId, 'Şubeler', cs.length + ' şube', acik.s, function () {
                return cs.map(function (c) { return sinifHtml(lId, c); }).join('') + ekle('sinif', 'Şube ekle', harf, 'Başka ad');
            }) +
                altBas('Not ayarları', 'bu seviyenin bütün şubelerinde geçerli') + '<div class="oa-not-yuva"></div>';
        });
    }
    function kurumHtml(kId, ad) {
        var ls = seviyeler(kId), ss = ls.reduce(function (t, l) { return t + siniflar(l).length; }, 0);
        return satir('kurum', kId, ad, ls.length + ' seviye · ' + ss + ' şube', acik.k === kId, function () {
            var var_ = {};
            ls.forEach(function (l) { var n = llSeviyeNo(data.levels[l].name); if (n) var_[n] = 1; });
            return (kId === 'GENEL' ? '' : kimlik('Okul adı', ad)) + altBas('Seviyeler') +
                ls.map(seviyeHtml).join('') +
                ekle('seviye', 'Seviye ekle', [5, 6, 7, 8, 9, 10].filter(function (n) { return !var_[n]; })
                    .map(function (n) { return [n, n + '. sınıf']; }), 'Başka ad') +
                (KidefOkulGorsel.elle(kId) ? '<button type="button" class="oa-tus oa-diz" data-is="diz">Kapıları kendiliğinden sırala</button>' : '');
        });
    }

    /* Not ayarları tek düğümdür: ağaç yeniden çizilince kaydedilmemiş değerleriyle yerine geri konur. */
    function notKur() {
        var yuva = kok().querySelector('.oa-not-yuva');
        if (!yuva) { notDugum = null; notL = null; kirli = false; return; }
        if (notDugum && notL === acik.l) { yuva.replaceWith(notDugum); return; }
        var m = document.getElementById('lvlModal');
        if (m) m.innerHTML = '';                              /* ortak id'ler bir arada durmasın */
        window._lvlSinif = null;
        var beh = lvlHazirla(acik.l), d = document.createElement('div');
        d.className = 'oa-not';
        d.innerHTML = lvlIzgara(beh) + '<button type="button" class="oa-tus ana" data-is="not">Not ayarlarını kaydet</button>';
        yuva.replaceWith(d);
        notDugum = d; notL = acik.l; kirli = false;
        lvlDoldur(data.levels[acik.l], beh);
        [].forEach.call(d.querySelectorAll('.lvl-kart > h4'), function (h) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'oa-bas'; b.setAttribute('data-is', 'kart'); b.setAttribute('aria-expanded', 'false');
            b.innerHTML = OK + '<b>' + kac(h.textContent.trim()) + '</b>';
            h.replaceWith(b);
        });
        d.addEventListener('input', function () { kirli = true; });
        d.addEventListener('click', function (e) { if (e.target.closest('button:not([data-is])')) kirli = true; });
    }

    function ciz() {
        var g = kok() && kok().querySelector('.oa-ic');
        if (!g) return;
        var ust = g.scrollTop, ks = kurumlar();
        if (acik.k !== 'GENEL' && !ks[acik.k]) acik.k = null;
        if (!data.levels[acik.l]) acik.l = null;
        if (!acik.l || siniflar(acik.l).indexOf(acik.c) < 0) acik.c = null;
        var h = Object.keys(ks).map(function (k) { return kurumHtml(k, ks[k].name); }).join('');
        if (seviyeler('GENEL').length) h += kurumHtml('GENEL', 'Genel');
        g.innerHTML = h + ekle('kurum', 'Okul ekle', [], 'Okul ya da kurs adı') +
            '<button type="button" class="oa-tus oa-arsiv" data-is="arsivac">Arşiv (' + (data.arsiv || []).length + ')</button>';
        notKur();
        g.scrollTop = ust;
        iz = imza();
    }

    /* ------------------------------------------------------- İŞLER */
    /* Kaydedilmemiş not ayarı varken başka yere geçilirse sorulur. */
    function birak(devam) {
        if (!kirli) { devam(); return; }
        llOnay('Not ayarlarındaki değişiklikler kaydedilmedi. Kaydetmeden devam edilsin mi?',
            function () { kirli = false; devam(); }, { evet: 'Kaydetmeden devam et' });
    }
    function yenile() {
        ciz();
        if (document.getElementById('llOkulPopup')) try { llOkulPopupAc(); } catch (e) { }
    }
    function kaydet() { save(); yenile(); }
    function katla(tur, id) {
        if (tur === 'sinif') { acik.c = acik.c === id ? null : id; ciz(); return; }
        if (tur === 'subeler') { acik.s = !acik.s; acik.c = null; if (acik.s) kartAc(null); ciz(); return; }
        birak(function () {
            notDugum = null;
            if (tur === 'seviye') acik.l = acik.l === id ? null : id;
            else { acik.k = acik.k === id ? null : id; acik.l = null; }
            acik.s = false; acik.c = null;
            ciz();
            gorunsun();
        });
    }
    /* seviyenin bölümlerinden (şubeler, not kartları) biri açık durur */
    function kartAc(kart) {
        [].forEach.call(notDugum ? notDugum.querySelectorAll('.lvl-kart') : [], function (x) {
            x.classList.toggle('acik', x === kart);
            x.querySelector('.oa-bas').setAttribute('aria-expanded', String(x === kart));
        });
    }
    function gorunsun() {
        var a = kok().querySelectorAll('.oa-oge.acik'), b = a[a.length - 1];
        if (b) b.querySelector('.oa-bas').scrollIntoView({ block: 'nearest' });
    }
    function adKaydet(tur, id, kutu) {
        var ad = kutu.value.trim();
        if (!ad) { kutu.focus(); return; }
        if (tur === 'sinif') {
            var lId = acik.l, c = data.levels[lId].classes[id];
            if (c.name === ad) return;
            islemSifresiSor(function () {                    /* şube adı eskiden beri hesap şifresiyle değişir */
                var s = data.levels[lId] && data.levels[lId].classes[id];
                if (s) { s.name = ad; kaydet(); }
            });
            return;
        }
        var o = tur === 'kurum' ? kurumlar()[id] : data.levels[id];
        if (!o || o.name === ad) return;
        o.name = ad;
        kaydet();
    }
    function ekleIs(kutu, tus) {
        var tur = kutu.getAttribute('data-ekle'), gir = kutu.querySelector('input');
        var deger = tus && tus.hasAttribute('data-deger') ? tus.getAttribute('data-deger') : gir.value.trim();
        if (!deger) { gir.focus(); return; }
        if (tur === 'sinif') {
            var l = data.levels[acik.l];
            if (siniflar(acik.l).some(function (c) { return sade(l.classes[c].name) === sade(deger); })) {
                llBilgi('Bu seviyede «' + deger + '» zaten var.', 'Şube ekle'); return;
            }
            if (!l.classes) l.classes = {};
            l.classes['C' + Date.now()] = { name: deger, students: [] };
            kaydet();
            return;
        }
        birak(function () {
            notDugum = null; acik.s = false; acik.c = null;
            if (tur === 'kurum') {
                if (!data.kurumlar) data.kurumlar = {};
                acik.k = 'K' + Date.now(); acik.l = null;
                data.kurumlar[acik.k] = { name: deger };
                kaydet();
            } else {
                var s = llSeviyeKur(acik.k, /^\d+$/.test(deger) ? parseInt(deger, 10) : deger);
                if (s) { acik.l = s.lId; acik.s = true; }                 /* yeni seviye: sıradaki iş şubeleri */
                yenile();
            }
            gorunsun();
        });
    }
    function notKaydet() {
        var eL = curLId, eC = curCId;
        /* açık sınıf başka seviyedeyse onun notları yeniden çizilmesin */
        if (eL !== acik.l) curCId = null;
        curLId = acik.l;
        try { if (saveLvlConfig()) kirli = false; } finally { curLId = eL; curCId = eC; }
    }
    var ISLEM = {
        arsiv: { kurum: function (k) { kurumArsivle(k); }, seviye: function (l) { seviyeArsivle(l); }, sinif: function (c) { sinifArsivle(acik.l, c); } },
        sil: { kurum: function (k) { kurumSil(k); }, seviye: function (l) { deleteLevel(l); }, sinif: function (c) { deleteClass(acik.l, c); } }
    };
    function tikla(e) {
        if (e.target === kok()) { kapat(); return; }
        var b = e.target.closest('[data-is]');
        if (!b) return;
        var is = b.getAttribute('data-is'), o = b.closest('.oa-oge');
        var tur = o && o.getAttribute('data-tur'), id = o && o.getAttribute('data-id');
        if (is === 'kapat') kapat();
        else if (is === 'katla') katla(tur, id);
        else if (is === 'kart') {
            var kart = b.parentNode.classList.contains('acik') ? null : b.parentNode;
            kartAc(kart);
            if (kart && acik.s) { acik.s = false; acik.c = null; ciz(); }
        }
        else if (is === 'diz') { KidefOkulGorsel.sifirla(id); ciz(); }
        else if (is === 'ad') adKaydet(tur, id, b.parentNode.querySelector('.oa-ad'));
        else if (is === 'ekle') ekleIs(b.closest('.oa-ekle'), b);
        else if (is === 'not') notKaydet();
        else if (is === 'arsivac') arsivAc();
        else if (ISLEM[is]) ISLEM[is][tur](id);
    }
    function tus(e) {
        if (!kok()) return;
        if (e.key === 'Escape') {
            /* üstte şifre, onay, bilgi, ödev önerisi ya da arşiv penceresi varsa Esc onundur */
            if (['llSifreModal', 'llOnayModal', 'llBilgiModal', 'llOdevOneri', 'llArsivModal'].some(function (i) {
                var m = document.getElementById(i); return m && m.style.display !== 'none';
            })) return;
            e.stopPropagation(); kapat();
        } else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && kok().contains(e.target)) {
            var ek = e.target.closest('.oa-ekle');
            if (ek) { e.preventDefault(); ekleIs(ek, null); }
            else if (e.target.classList.contains('oa-ad')) {
                var o = e.target.closest('.oa-oge');
                e.preventDefault(); adKaydet(o.getAttribute('data-tur'), o.getAttribute('data-id'), e.target);
            }
        }
    }

    /* ------------------------------------------------------- AÇ / KAPAT */
    function ac(kId, lId) {
        if (llSaltGorunumMu()) return;
        if (window.KidefSekme && KidefSekme.kilitli && KidefSekme.kilitli()) { KidefSekme.kilitSor(function () { ac(kId, lId); }); return; }      /* tahta kilidi (sistem/sekme.js) */
        stil();
        var ks = Object.keys(kurumlar()), k = kok();
        if (k) k.remove();
        notDugum = null; kirli = false;
        acik = { k: kId || (ks.length === 1 ? ks[0] : null), l: lId || null, s: !!lId, c: null };
        k = document.createElement('div');
        k.id = ID;
        k.innerHTML = '<div class="oa-kutu" role="dialog" aria-modal="true" aria-labelledby="oaBas"><div class="oa-ust"><h3 id="oaBas">Okul ayarları</h3>' +
            '<button type="button" class="oa-kapat" data-is="kapat" title="Kapat" aria-label="Kapat">&times;</button></div><div class="oa-ic"></div></div>';
        k.addEventListener('click', tikla);
        document.body.appendChild(k);
        document.addEventListener('keydown', tus, true);
        clearInterval(bekci);
        bekci = setInterval(function () { if (imza() !== iz) yenile(); }, 300);
        ciz();
        gorunsun();
        k.querySelector('.oa-kapat').focus({ preventScroll: true });
    }
    function kapat() {
        birak(function () {
            clearInterval(bekci);
            document.removeEventListener('keydown', tus, true);
            notDugum = null;
            if (kok()) kok().remove();
        });
    }

    /* ------------------------------------------------------- BİÇİM */
    function stil() {
        if (document.getElementById('oaStil')) return;
        var s = document.createElement('style'), A = '#' + ID + ' ';
        s.id = 'oaStil';
        s.textContent = [
            '#' + ID + '{position:fixed;inset:0;z-index:10080;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,25,40,.55);',
            '  --primary:#D84315;--secondary:#E67E22;--accent:#F39C12;--success:#16A085;--danger:#C0392B;color:#3E2A20}',
            A + '*{box-sizing:border-box}',
            A + '.oa-kutu{display:flex;flex-direction:column;width:min(760px,100%);max-height:100%;background:#FFFCF8;border-radius:18px;overflow:hidden;box-shadow:0 24px 64px rgba(15,23,42,.35)}',
            A + '.oa-ust{flex:none;display:flex;align-items:center;justify-content:space-between;padding:12px 14px 12px 20px;background:#2F4358;color:#fff}',
            /* yazı boyutu: site ayarlarındaki «Ayar pencereleri» (sistem/sekme.js › YAZI) */
            A + '.oa-ust h3,' + A + '.oa-ic{zoom:var(--ks-yz-ayar,1)}',
            A + '.oa-ust h3{margin:0;font-size:1.2rem;color:#fff}',
            A + '.oa-kapat{width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:1.5rem;line-height:1;cursor:pointer}',
            A + '.oa-ic{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px}',
            /* bütün basamaklar ve not kartları aynı satır */
            A + '.oa-oge,' + A + '.oa-not .lvl-kart{margin:0 0 8px;border:1px solid #E6D9CA;border-radius:12px;background:#fff;overflow:hidden}',
            /* RENKLİ BÖLÜMLER (Geylani, 26.12.2026: "her satır biraz renkli olsun bi menüye ait alt sekmeler anlaşılsın … seviye ayarlarında da
               aynı şekilde"): --r satırın rengi, --t açık tonu. Kapalı satır açık tonda; açılınca başlığı dolu renk, altındakiler aynı tonda. */
            A + '.kurum{--r:#2F4358;--t:#E8EDF3}' + A + '.seviye{--r:#0B6E5A;--t:#E1F4EE}' + A + '.subeler{--r:#1B5CB8;--t:#E4EEFB}' + A + '.sinif{--r:#1B5CB8;--t:#fff}',
            A + '#lvlKartHw{--r:#A84D08;--t:#FDEEDC}' + A + '#lvlKartEx{--r:#B3261E;--t:#FCE8E6}' + A + '#lvlKartKura{--r:#6A3CC0;--t:#EEE8FB}' + A + '#lvlKartBeh{--r:#B0225F;--t:#FCE6EF}',
            A + '.oa-oge,' + A + '.oa-not .lvl-kart{border:1.5px solid var(--t);border-inline-start:5px solid var(--r);background:var(--t)}',
            A + '.oa-oge.sinif{border-color:#C9DCF5;border-inline-start-color:var(--r)}',
            A + '.oa-oge.acik,' + A + '.oa-not .lvl-kart.acik{border-color:var(--r)}',
            A + '.oa-bas{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:8px 14px 8px 10px;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}',
            A + '.oa-oge>.oa-bas,' + A + '.lvl-kart>.oa-bas{color:var(--r)}',
            A + '.oa-bas:hover{box-shadow:inset 0 0 0 1.5px var(--r)}',
            A + '.acik>.oa-bas{background:var(--r);color:#fff}',
            A + '.acik>.oa-bas small{color:#fff}',
            A + '.oa-bas b{flex:1;min-width:0;font-size:1rem;font-weight:800;overflow-wrap:anywhere}',
            A + '.oa-bas small{flex:none;font-size:.84rem;color:#5B5048}',
            A + '.oa-ok{flex:none;width:20px;height:20px;transition:transform .15s}',
            A + '.acik>.oa-bas .oa-ok{transform:rotate(90deg)}',
            A + '.oa-govde,' + A + '.oa-not .lvl-kart>:not(.oa-bas){margin-inline:14px}',
            A + '.oa-govde{padding:12px 0 6px}',
            A + '.oa-not .lvl-kart:not(.acik)>:not(.oa-bas){display:none!important}',
            A + '.oa-not .lvl-kart.acik>.oa-bas{margin-bottom:12px}',
            A + '.oa-not .lvl-kart.acik{padding-bottom:12px}',
            A + '.oa-not .lvl-kart>.btn-add{width:calc(100% - 28px)!important}',
            A + '.oa-not .lvl-kart>.btn-add{background:var(--r)!important}',
            A + '.oa-satir,' + A + '.oa-ekle{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px}',
            A + '.oa-alan{flex:1 1 230px;display:flex;align-items:center;gap:10px;min-width:0}',
            A + '.oa-alan span,' + A + '.oa-ekle-bas{flex:none;font-size:.9rem;font-weight:700;color:#6B4A38}',
            A + '.oa-ic input[type=text],' + A + '.oa-ic input[type=number]{min-height:40px;padding:8px 11px!important;border:1px solid #D9C8B6!important;border-radius:9px!important;background:#fff;color:#3E2A20;font:inherit}',
            A + '.oa-ic input:focus{outline:2px solid #16A085;outline-offset:0}',
            A + '.oa-ad{flex:1;width:100%;min-width:0}',
            A + '.oa-ekle{margin-top:4px;padding:10px 12px;border:1px dashed #D9C1A6;border-radius:12px}',
            A + '.oa-ekle-yaz{flex:1 1 200px;display:flex;gap:8px;min-width:0}',
            A + '.oa-ekle-yaz input{flex:1;width:100%;min-width:0}',
            A + '.oa-tus,' + A + '.oa-hazir{flex:none;min-height:40px;padding:8px 14px;border:1px solid #D9C8B6;border-radius:9px;background:#fff;color:#5A3A28;font:inherit;font-size:.92rem;font-weight:700;cursor:pointer}',
            A + '.oa-tus:hover{background:#FBF4EB}',
            A + '.oa-hazir{border-color:#9AD3C5;color:#0E6B57}',
            A + '.oa-hazir:hover{background:#EFF8F5}',
            A + '.oa-tus.sil{color:#B4231E;border-color:#EBC2BC}',
            A + '.oa-tus.sil:hover{background:#FEF0F0}',
            A + '.oa-tus.ana{display:block;width:100%;margin:4px 0 12px;background:#16A085;border-color:#16A085;color:#fff}',
            A + '.oa-tus.ana:hover{background:#0E7C66}',
            A + '.oa-alt-bas{margin:4px 0 8px;font-weight:800;font-size:.95rem;color:#9C3B0C}',
            A + '.oa-alt-bas small{font-weight:500;color:#80695A}',
            A + 'button:focus-visible{outline:3px solid #F39C12;outline-offset:-2px}',
            '@media (max-width:600px){#' + ID + '{padding:0}' + A + '.oa-kutu{height:100%;border-radius:0}' + A + '.oa-ic{padding:10px}',
            A + '.oa-govde,' + A + '.oa-not .lvl-kart>:not(.oa-bas){margin-inline:9px}' + A + '.oa-not .lvl-kart>.btn-add{width:calc(100% - 18px)!important}}',
            '@media (prefers-reduced-motion:reduce){' + A + '.oa-ok{transition:none}}'
        ].join('\n');
        document.head.appendChild(s);
    }
    window.KidefOkulAyar = { ac: ac, kapat: kapat };
})();
