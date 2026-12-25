/* ======================================================================
   OKUL GÖRSELİ — DİZİLİŞ, SIĞDIRMA, YAKLAŞTIRMA, TAŞIMA (25.12.2026)
   Geylani: "artık sınıflar seviye grupları şeklinde değil her kapı müstakil şekilde dizilsin, böylece çok daha simetrik
   olabilir, bunun dışında kapıya basılı tutup istenen katta istenen sınıfın yanına eklenebilsin, mobilde okul svg si
   masaüstündekiyle aynı olsun ama görsel gibi olsun yani yaklaştırma uzaklaştırma olsun" · "mobilden açılınca bi kere
   tıklanınca büyüsün ama küçülme sadece iki parmağı kıstırarak olsun, ilk tıklamada kapılar açılmasın ama tıklamanın
   olduğu yer yaklaşsın".
     DİZİLİŞ: kapılar seviyeye göre küçükten büyüğe, alttan üste, eşit katlara bölünür. Öğretmen bir kapıyı taşıyınca
       diziliş kurumun kaydına yazılır: data.kurumlar[kId].katlar (kurumsuz bölümde data.genelKatlar) — en alt kattan
       başlayan satırlar, her satır «seviye/sınıf» kimlikleri boşlukla ayrılmış (Firestore iç içe dizi almaz).
     SIĞDIRMA: bina her ekranda aynı ölçüde çizilir (.okul-sahne), kutusuna (.okul-gorsel) sığacak kadar küçültülür.
     TELEFON: sığmış hâlde ilk dokunuş dokunulan yeri yaklaştırır, kapı açılmaz; yakınken kapılar açılır, tek parmak
       gezdirir; iki parmak yaklaştırır ve uzaklaştırır.
     TAŞIMA: kapıya basılı tutunca (farede sürükleyince de) kapı tutulur; turuncu çizgi gireceği yeri gösterir.
       Çatının altındaki şeride bırakılırsa yeni kat açılır.
   Çizen: hesap/listelerim.js › llOkulPopupAc. Ölçüyü sekmede sistem/sekme.js › okulSigdir de tazeler.
     KidefOkulGorsel.diz(kId, seviyeler) · en(katlar) · kur(pencere) · olc()
   ====================================================================== */
(function () {
    'use strict';
    var KAPI = 88, EN_AZ = 900, PAY = 90;                    /* kasa eni, binanın en dar hâli, kenar payı (px) */
    var gorunum = {};                                         /* kurum → { z, x, y }: yeniden çizilince aynı yerde kalsın */
    var surukle = null, yut = false;                          /* tutulan kapı · hareketten sonra gelen tıklama yutulur */

    /* ------------------------------------------------------- DİZİLİŞ */
    function kayit(kId) { return kId === 'GENEL' ? data.genelKatlar : (data.kurumlar[kId] || {}).katlar; }
    function kaydet(kId, katlar) {
        var y = katlar && katlar.map(function (k) { return k.join(' '); });
        var o = kId === 'GENEL' ? data : data.kurumlar[kId], a = kId === 'GENEL' ? 'genelKatlar' : 'katlar';
        if (y) o[a] = y; else delete o[a];
        save();
        llOkulPopupAc();
    }
    function katBoyu(n) { return Math.max(8, Math.ceil(Math.sqrt(n * 2.4))); }
    function diz(kId, seviyeler) {
        var hepsi = [], var_ = {};
        llKatSirala(seviyeler).forEach(function (l) {
            var cs = data.levels[l].classes || {};
            Object.keys(cs).sort(function (a, b) {
                return String(cs[a].name).localeCompare(String(cs[b].name), 'tr', { numeric: true });
            }).forEach(function (c) { hepsi.push(l + '/' + c); var_[l + '/' + c] = 1; });
        });
        var boy = katBoyu(hepsi.length), eski = kayit(kId), katlar = [];
        if (!Array.isArray(eski)) {
            for (var kat = Math.ceil(hepsi.length / boy), i = 0; kat; kat--) {
                var n = Math.ceil((hepsi.length - i) / kat);
                katlar.push(hepsi.slice(i, i + n));
                i += n;
            }
            return katlar;
        }
        eski.forEach(function (s) {
            var k = String(s).split(' ').filter(function (x) { var v = var_[x]; delete var_[x]; return v; });
            if (k.length) katlar.push(k);
        });
        /* sonradan eklenen sınıf: kendi seviyesinin son kapısının yanına, seviyesi yoksa en üst kata */
        hepsi.forEach(function (x) {
            if (!var_[x]) return;
            var sv = x.split('/')[0] + '/', yer = null;
            katlar.forEach(function (k) { k.forEach(function (y, j) { if (y.indexOf(sv) === 0) yer = [k, j + 1]; }); });
            if (yer) yer[0].splice(yer[1], 0, x);
            else if (katlar.length && katlar[katlar.length - 1].length < boy) katlar[katlar.length - 1].push(x);
            else katlar.push([x]);
        });
        return katlar;
    }
    /* binanın eni ve kapılar arası, en kalabalık kata göre */
    function en(katlar) {
        var n = katlar.reduce(function (m, k) { return Math.max(m, k.length); }, 1);
        var w = Math.max(EN_AZ, PAY + n * KAPI + (n - 1) * 26);
        return '--okul-w:' + w + 'px;--okul-ara:' + Math.min(64, Math.floor(n > 1 ? (w - PAY - n * KAPI) / (n - 1) : 26)) + 'px';
    }

    /* ------------------------------------------------------- SIĞDIRMA */
    function parmakli() { return window.matchMedia('(pointer: coarse)').matches; }
    function sahne(g) { return g.querySelector('.okul-sahne'); }
    function gor(g) { var k = g.getAttribute('data-kurum'); return gorunum[k] || (gorunum[k] = { z: 1, x: 0, y: 0 }); }
    function yaz(g) {
        var o = g._o, v = gor(g), s = o.k * v.z, h = Math.min(o.h * s, Math.max(o.yer, o.h * o.k));
        v.x = o.w * s <= g.clientWidth + 1 ? (g.clientWidth - o.w * s) / 2 : Math.min(0, Math.max(g.clientWidth - o.w * s, v.x));
        v.y = Math.min(0, Math.max(h - o.h * s, v.y));
        g.style.height = h + 'px';
        g.classList.toggle('yakin', v.z > 1.01);
        sahne(g).style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + s + ')';
    }
    function olcBir(g) {
        if (surukle || !g.clientWidth) return;
        var s = sahne(g), kap = g.closest('.ks-gom.okul'), yer;
        if (kap) {
            var ust = g.getBoundingClientRect().top - kap.getBoundingClientRect().top + kap.scrollTop;
            var kac = [].filter.call(kap.querySelectorAll('.okul-gorsel'), function (x) { return x.clientWidth; }).length;
            yer = kac > 1 ? kap.clientHeight * .8 : kap.clientHeight - ust - 36;
        } else yer = window.innerHeight * .8;
        g._o = { w: s.offsetWidth, h: s.offsetHeight, yer: Math.max(260, yer) };
        g._o.k = Math.min(kap ? 1.2 : 1, g.clientWidth / g._o.w, g._o.yer / g._o.h);
        g._en = g.clientWidth;
        yaz(g);
    }
    function olc() { [].forEach.call(document.querySelectorAll('.okul-gorsel'), olcBir); }
    /* içerik noktası (cx, cy) kutunun (px, py) noktasına gelsin */
    function yaklas(g, z, cx, cy, px, py) {
        var v = gor(g), o = g._o;
        v.z = Math.max(1, Math.min(Math.max(1, 1.8 / o.k), z));
        v.x = px - cx * o.k * v.z;
        v.y = py - cy * o.k * v.z;
        yaz(g);
    }
    function nokta(g, x, y) {
        var r = g.getBoundingClientRect(), v = gor(g), s = g._o.k * v.z;
        x -= r.left; y -= r.top;
        return { px: x, py: y, cx: (x - v.x) / s, cy: (y - v.y) / s };
    }
    function kucukMu(g) { return parmakli() && g._o && g._o.k < .7 && gor(g).z <= 1.01; }
    function ilkDokunus(g, x, y) {
        var n = nokta(g, x, y), o = g._o, z = .9 / o.k;
        g.classList.add('gecis');
        yaklas(g, z, n.cx, n.cy, g.clientWidth / 2, Math.min(o.yer, o.h * o.k * z) / 2);
        setTimeout(function () {
            g.classList.remove('gecis');
            if (g.isConnected) g.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 300);
    }

    /* ------------------------------------------------------- TAŞIMA */
    function katlari(g) { return [].slice.call(g.querySelectorAll('.okul-kat.sira')); }   /* en alt kattan üste */
    function kapilari(kat) { return [].slice.call(kat.querySelectorAll('.okul-kapi-yuva')); }
    function tut(g, yuva, x, y) {
        if (llSaltGorunumMu()) return;
        var isaret = document.createElement('i'), yeni = document.createElement('div');
        isaret.className = 'okul-isaret';
        yeni.className = 'okul-yeni-kat';
        yeni.textContent = 'Yeni kat: buraya bırak';
        g.querySelector('.okul-kat-ekle').appendChild(yeni);
        sahne(g).appendChild(isaret);
        surukle = { g: g, yuva: yuva, isaret: isaret, yeni: yeni, n: nokta(g, x, y), x: x, y: y, hedef: null };
        g.classList.add('tasima');
        yuva.classList.add('tasiniyor');
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) { }
        surukleme(x, y);
        surukle.kare = requestAnimationFrame(kenar);
    }
    /* yakınken kapı kenara götürülünce görüntü o yana kayar */
    function kenar() {
        if (!surukle) return;
        var g = surukle.g, r = g.getBoundingClientRect(), v = gor(g), x = surukle.x, y = surukle.y;
        if (v.z > 1.01) {
            var dx = x < r.left + 45 ? 7 : x > r.right - 45 ? -7 : 0, dy = y < r.top + 45 ? 6 : y > r.bottom - 45 ? -6 : 0;
            if (dx || dy) { v.x += dx; v.y += dy; yaz(g); surukleme(x, y); }
        }
        surukle.kare = requestAnimationFrame(kenar);
    }
    function surukleme(x, y) {
        var d = surukle, g = d.g, n = nokta(g, x, y), kr = sahne(g).getBoundingClientRect(), s = g._o.k * gor(g).z;
        d.x = x; d.y = y;
        d.yuva.style.transform = 'translate(' + (n.cx - d.n.cx) + 'px,' + (n.cy - d.n.cy) + 'px) scale(1.06)';
        var katlar = katlari(g), kendi = d.yuva.closest('.okul-kat'), hedef = null, enYakin = 1e9;
        var ust = d.yeni.getBoundingClientRect().bottom;
        d.hedef = null;
        d.isaret.style.display = 'none';
        d.yeni.classList.toggle('uste', y < ust);
        if (y < ust) { if (kapilari(kendi).length > 1 || katlar.length - 1 !== katlar.indexOf(kendi)) d.hedef = { kat: katlar.length, sira: 0 }; return; }
        katlar.forEach(function (k, i) {
            var r = k.getBoundingClientRect(), u = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
            if (u < enYakin) { enYakin = u; hedef = i; }
        });
        var kap = kapilari(katlar[hedef]).filter(function (k) { return k !== d.yuva; }).map(function (k) { return k.getBoundingClientRect(); });
        if (!kap.length) return;                              /* kendi katında tek başına: yeri değişmez */
        var sira = kap.filter(function (r) { return r.left + r.width / 2 < x; }).length;
        var a = kap[sira - 1], b = kap[sira], ara = 14 * s;
        /* kendi eski yeri de arada boşluk bırakır: çizgi parmağa yakın kapının dibinde dursun */
        var yer = !a ? b.left - ara : !b ? a.right + ara : b.left - a.right < 70 * s ? (a.right + b.left) / 2 : x - a.right < b.left - x ? a.right + ara : b.left - ara;
        d.hedef = { kat: hedef, sira: sira };
        d.isaret.style.cssText = 'left:' + (yer - kr.left) / s + 'px;top:' + (kap[0].top - kr.top) / s + 'px;height:' + kap[0].height / s + 'px';
    }
    function birak(uygula) {
        var d = surukle, g = d.g, h = d.hedef;
        surukle = null;
        cancelAnimationFrame(d.kare);
        d.isaret.remove(); d.yeni.remove();
        d.yuva.style.transform = '';
        d.yuva.classList.remove('tasiniyor');
        g.classList.remove('tasima');
        yut = true;
        setTimeout(function () { yut = false; }, 350);
        if (!uygula || !h) return;
        var kimlik = function (y) { return y.querySelector('.okul-kapi').getAttribute('data-kapi'); }, bu = kimlik(d.yuva);
        var eski = katlari(g).map(function (k) { return kapilari(k).map(kimlik); });
        var katlar = eski.map(function (k) { return k.filter(function (x) { return x !== bu; }); });
        if (h.kat === katlar.length) katlar.push([bu]); else katlar[h.kat].splice(h.sira, 0, bu);
        katlar = katlar.filter(function (k) { return k.length; });
        if (JSON.stringify(eski) !== JSON.stringify(katlar)) kaydet(g.getAttribute('data-kurum'), katlar);
    }

    /* ------------------------------------------------------- PARMAK VE FARE */
    function bagla(g) {
        var bas = null, sure = 0, kis = null;
        function vazgec() { clearTimeout(sure); sure = 0; }
        function basildi(e, x, y, ms) {
            var yuva = e.target.closest('.okul-kapi-yuva');
            vazgec();
            bas = { x: x, y: y, yuva: yuva };
            if (yuva) sure = setTimeout(function () { sure = 0; tut(g, yuva, x, y); }, ms);
        }
        function ikili(e) {
            var a = e.touches[0], b = e.touches[1];
            return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, u: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 };
        }
        g.addEventListener('touchstart', function (e) {
            if (!g._o) return;
            if (e.touches.length === 1) { basildi(e, e.touches[0].clientX, e.touches[0].clientY, 450); return; }
            vazgec();
            if (surukle) birak(false);
            var i = ikili(e);
            bas = null;
            kis = { u: i.u, z: gor(g).z, n: nokta(g, i.x, i.y) };
            if (e.cancelable) e.preventDefault();
        }, { passive: false });
        g.addEventListener('touchmove', function (e) {
            if (kis && e.touches.length > 1) {
                var i = ikili(e), r = g.getBoundingClientRect();
                e.preventDefault();
                yut = true;
                yaklas(g, kis.z * i.u / kis.u, kis.n.cx, kis.n.cy, i.x - r.left, i.y - r.top);
                return;
            }
            if (!bas) { if (kis && e.cancelable) e.preventDefault(); return; }
            var t = e.touches[0], x = t.clientX, y = t.clientY;
            if (surukle) { e.preventDefault(); surukleme(x, y); return; }
            if (!bas.gez && Math.hypot(x - bas.x, y - bas.y) < 9) return;
            vazgec();
            if (gor(g).z <= 1.01) return;                    /* sığmış hâlde sayfa kayar */
            e.preventDefault();
            var v = gor(g);
            if (bas.gez) { v.x += x - bas.x; v.y += y - bas.y; yaz(g); }
            bas.gez = true; bas.x = x; bas.y = y;
            yut = true;
        }, { passive: false });
        function bitti(e) {
            vazgec();
            if (surukle) { if (e.cancelable) e.preventDefault(); birak(e.type === 'touchend'); }
            if (e.touches.length) { if (kis) bas = null; return; }
            if (kis && gor(g).z < 1.12) { gor(g).z = 1; yaz(g); }
            kis = null; bas = null;
            if (yut) setTimeout(function () { yut = false; }, 350);
        }
        g.addEventListener('touchend', bitti);
        g.addEventListener('touchcancel', bitti);

        g.addEventListener('mousedown', function (e) {
            if (e.button || !g._o || kucukMu(g) || !e.target.closest('.okul-kapi-yuva')) return;
            basildi(e, e.clientX, e.clientY, 350);
            var oynat = function (m) {
                if (!surukle && bas && Math.hypot(m.clientX - bas.x, m.clientY - bas.y) > 6) { vazgec(); tut(g, bas.yuva, bas.x, bas.y); }
                if (surukle) { m.preventDefault(); surukleme(m.clientX, m.clientY); }
            };
            var son = function () {
                vazgec(); bas = null;
                document.removeEventListener('mousemove', oynat);
                document.removeEventListener('mouseup', son);
                if (surukle) birak(true);
            };
            document.addEventListener('mousemove', oynat);
            document.addEventListener('mouseup', son);
        });
        g.addEventListener('contextmenu', function (e) { if (parmakli() && e.target.closest('.okul-kapi-yuva')) e.preventDefault(); });
        g.addEventListener('dragstart', function (e) { e.preventDefault(); });
        g.addEventListener('click', function (e) {
            if (yut) { yut = false; e.preventDefault(); e.stopPropagation(); return; }
            if (!e.detail || !kucukMu(g)) return;             /* detail 0: klavye ya da ekran okuyucu */
            e.preventDefault(); e.stopPropagation();
            ilkDokunus(g, e.clientX, e.clientY);
        }, true);
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && surukle) { e.stopPropagation(); birak(false); }
    }, true);

    /* bölüm açılıp kapanınca, pencere boyu değişince yeniden ölçülür */
    var gozcu = window.ResizeObserver ? new ResizeObserver(function (l) {
        l.forEach(function (x) { if (x.target.clientWidth !== x.target._en) olcBir(x.target); });
    }) : null;
    window.addEventListener('resize', olc);
    function kur(pencere) {
        if (gozcu) gozcu.disconnect();
        if (surukle) birak(false);
        [].forEach.call(pencere.querySelectorAll('.okul-gorsel'), function (g) {
            bagla(g);
            if (gozcu) gozcu.observe(g);
            olcBir(g);
        });
    }
    window.KidefOkulGorsel = {
        diz: diz, en: en, kur: kur, olc: olc,
        elle: function (kId) { return Array.isArray(kayit(kId)); },
        sifirla: function (kId) { kaydet(kId, null); }
    };
})();
