/* =====================================================================
   ALFABE — İSTENEN HARFİ PARMAKLA YAZ          (okumayazma/alfabe_elyazisi.js)
   ---------------------------------------------------------------------
   Öğretmen (27.12.2026): "İstenen harfi yazabilir misin kısmında parmakla
   o harfi ekrana da yazabilelim, harfin cevap olarak yazılış animasyonu
   çıktığında elle yazdığımız çizgiler soluklaşsın, ayrıca zaten harfin
   nasıl yazıldığı bilgileri var yazım tezgahında, ona göre 100 üzerinden
   yazılana bi puan da verilebilir."

   İKİ PARÇA
   1) puanla(cizgiler, satirY, bicim) — saf hesap. `bicim`, HARF_YAZIM'daki
      biçimdir (Yazım Tezgâhı'nın verisi: strokes = kalemin yolu ve sırası,
      taps = noktalar, y = 410 satır çizgisi). Ölçülenler:
        şekil   yazılan ile kalem yolu üst üste konur (yer, boy ve biraz en
                serbest; EĞİKLİK serbest değil), aradaki uzaklığa bakılır
        yön     kalem yolu aynı sırayla mı izlenmiş
        nokta   sayısı ve yeri (altta/üstte)
        satır   harf çizgiye göre yerinde mi
      Şekil tabandır; ötekiler ondan düşürür. Parmağı kaldırıp harfi birkaç
      parçada yazmak ceza değildir.
   2) kur(kutu, …) — kutunun üstüne yazı katmanı. Çizgiler SVG'dir: ekran
      dönünce kutuyla birlikte ölçeklenir, canlı derste de görünür.

   KUMANDA: çizgiler KidefTahta.kanal ile öbür cihaza gider ('ihy' kanalı).
   Her ileti çizimin TAMAMIDIR, iki kez uygulanması zarar vermez.
   alfabe_akordiyon.js'ten önce yüklenir; dosya yoksa bölüm eskisi gibi çalışır.
   ===================================================================== */
(function () {
    'use strict';
    if (window.IhyEl) return;
    var NS = 'http://www.w3.org/2000/svg';
    var SATIR = 410;                 /* yazım verisinde satır çizgisi */

    /* ------------------------------------------------ geometri */
    function kutusu(P) {
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        P.forEach(function (p) {
            if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
            if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
        });
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2,
                 kosegen: Math.hypot(x1 - x0, y1 - y0) };
    }
    function boyu(c) {
        var t = 0;
        for (var i = 1; i < c.length; i++) t += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
        return t;
    }
    /* Çizgileri, aralarındaki sıra korunarak eşit aralıklı `n` noktaya böler. */
    function ornekle(cizgiler, n) {
        var top = 0, cikti = [];
        var boylar = cizgiler.map(function (c) { var b = boyu(c); top += b; return b; });
        cizgiler.forEach(function (c, k) {
            var adet = Math.max(2, Math.round(n * boylar[k] / (top || 1)));
            var adim = boylar[k] / (adet - 1), i = 1, gecen = 0;
            for (var j = 0; j < adet; j++) {
                var hedef = adim * j, d = 0;
                while (i < c.length - 1 &&
                       gecen + (d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])) < hedef) { gecen += d; i++; }
                if (c.length < 2) { cikti.push(c[0].slice()); continue; }
                d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
                var f = d ? Math.max(0, Math.min(1, (hedef - gecen) / d)) : 0;
                cikti.push([c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f]);
            }
        });
        return cikti;
    }
    function enYakin(p, Q) {
        var en = 1e18, k = 0;
        for (var i = 0; i < Q.length; i++) {
            var dx = p[0] - Q[i][0], dy = p[1] - Q[i][1], d = dx * dx + dy * dy;
            if (d < en) { en = d; k = i; }
        }
        return { d: Math.sqrt(en), i: k };
    }
    function ort(a) { var t = 0; a.forEach(function (x) { t += x; }); return a.length ? t / a.length : 0; }
    function yuzdelik(a, q) { a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.min(a.length - 1, Math.floor(a.length * q))]; }
    function sinirla(x, a, b) { return Math.max(a, Math.min(b, x)); }
    /* iyi ve altı 1, kötü ve üstü 0, arası düz */
    function not01(x, iyi, kotu) { return sinirla((kotu - x) / (kotu - iyi), 0, 1); }

    /* ------------------------------------------------ yazım verisi → noktalar */
    var _bellek = [];
    function sablon(bicim) {
        for (var i = 0; i < _bellek.length; i++) if (_bellek[i].b === bicim) return _bellek[i].s;
        var yol = document.createElementNS(NS, 'path');
        var cizgiler = bicim.strokes.map(function (s) {
            yol.setAttribute('d', s.d);
            var L = yol.getTotalLength(), n = Math.max(2, Math.round(L / 6)), c = [];
            for (var j = 0; j <= n; j++) { var q = yol.getPointAtLength(L * j / n); c.push([q.x, q.y]); }
            return c;
        });
        /* Nokta sayısı ve ağırlık merkezi: geniş uçlu (w ≥ 100) kısa çizgi iki
           noktayı birden boyar, dar uçlusu tek noktadır. */
        var adet = 0, sx = 0, sy = 0;
        (bicim.taps || []).forEach(function (t) {
            yol.setAttribute('d', t.d);
            var q = yol.getPointAtLength(yol.getTotalLength() / 2), k = t.w >= 100 ? 2 : 1;
            adet += k; sx += q.x * k; sy += q.y * k;
        });
        var s = { cizgiler: cizgiler, P: ornekle(cizgiler, 96), nokta: adet,
                  merkez: adet ? [sx / adet, sy / adet] : null };
        s.kutu = kutusu(s.P);
        _bellek.push({ b: bicim, s: s });
        if (_bellek.length > 40) _bellek.shift();
        return s;
    }

    /* ------------------------------------------------ oturtma
       Yazılanı kalem yolunun üstüne koyar: yer ve boy serbest, en/boy oranı
       en çok %30 esner. Döndürme YOK (eğik yazılan harf eğik sayılır). */
    var ESNEK = 1.3;
    function oturt(U, T, bu, bt) {
        var sx, sy, tx, ty;
        function kis() {
            var g = Math.sqrt(sx * sy), o = sinirla(Math.sqrt(sx / sy), 1 / Math.sqrt(ESNEK), Math.sqrt(ESNEK));
            sx = g * o; sy = g / o;
        }
        var g0 = bt.kosegen / Math.max(1, bu.kosegen);
        sx = bu.w > bu.kosegen * 0.2 ? Math.max(bt.w, 1) / bu.w : g0;
        sy = bu.h > bu.kosegen * 0.2 ? Math.max(bt.h, 1) / bu.h : g0;
        sx = sinirla(sx, g0 * 0.6, g0 * 1.7); sy = sinirla(sy, g0 * 0.6, g0 * 1.7);
        kis();
        tx = bt.cx - bu.cx * sx; ty = bt.cy - bu.cy * sy;
        for (var tur = 0; tur < 14; tur++) {
            var V = U.map(function (p) { return [p[0] * sx + tx, p[1] * sy + ty]; });
            var A = [], B = [];
            V.forEach(function (p, i) { A.push(U[i]); B.push(T[enYakin(p, T).i]); });
            T.forEach(function (q) { A.push(U[enYakin(q, V).i]); B.push(q); });
            var ax = 0, ay = 0, bx = 0, by = 0, n = A.length, i;
            for (i = 0; i < n; i++) { ax += A[i][0]; ay += A[i][1]; bx += B[i][0]; by += B[i][1]; }
            ax /= n; ay /= n; bx /= n; by /= n;
            var xx = 0, xy = 0, yy = 0, yz = 0;
            for (i = 0; i < n; i++) {
                xx += (A[i][0] - ax) * (A[i][0] - ax); xy += (A[i][0] - ax) * (B[i][0] - bx);
                yy += (A[i][1] - ay) * (A[i][1] - ay); yz += (A[i][1] - ay) * (B[i][1] - by);
            }
            var g = (xy + yz) / Math.max(1e-6, xx + yy);         /* ortak ölçek */
            g = sinirla(g, g0 * 0.6, g0 * 1.7);
            sx = xx > 0.04 * (xx + yy) ? sinirla(xy / xx, g * 0.7, g * 1.4) : g;
            sy = yy > 0.04 * (xx + yy) ? sinirla(yz / yy, g * 0.7, g * 1.4) : g;
            kis();
            tx = bx - ax * sx; ty = by - ay * sy;
        }
        return function (p) { return [p[0] * sx + tx, p[1] * sy + ty]; };
    }

    /* Kalem yolu aynı sırayla izlenmiş mi: yazılanın her noktası, şablonda hep
       İLERİ giderek eşlenir (atlamak serbest). Ters yazılan harfte bu eşleme,
       serbest eşlemeden çok daha uzağa düşer. */
    function siraliUzaklik(V, T) {
        var f = new Float64Array(T.length), i, j;
        for (i = 0; i < V.length; i++) {
            var en = Infinity;
            for (j = 0; j < T.length; j++) {
                if (f[j] < en) en = f[j];
                f[j] = en + Math.hypot(V[i][0] - T[j][0], V[i][1] - T[j][1]);
            }
        }
        var s = Infinity;
        for (j = 0; j < T.length; j++) if (f[j] < s) s = f[j];
        return s / V.length;
    }

    /* ------------------------------------------------ puan */
    function puanla(cizgiler, satirY, bicim) {
        cizgiler = (cizgiler || []).filter(function (c) { return c && c.length; });
        if (!cizgiler.length || !bicim) return null;
        var S = sablon(bicim);
        var olcu = cizgiler.map(function (c) { return kutusu(c); });
        var buyuk = Math.max.apply(null, olcu.map(function (o) { return o.kosegen; }));
        if (buyuk <= 0) return null;
        /* Gövde mi nokta mı: noktalı harfte gövdeye göre küçük kalan çizgi
           noktadır. Noktasız harfte yalnız çok küçük iz (fazladan nokta). */
        var esik = buyuk * (S.nokta ? 0.36 : 0.13), govde = [], noktalar = [];
        cizgiler.forEach(function (c, i) { (olcu[i].kosegen > esik ? govde : noktalar).push(i); });
        /* Tek noktalı harfte uzunca bir çizgi nokta olamaz, gövdenin parçasıdır
           (ortadaki/sondaki ج'nin girişi). */
        if (S.nokta === 1) noktalar = noktalar.filter(function (i) {
            var o = olcu[i];
            if (o.kosegen < buyuk * 0.17 || Math.max(o.w, o.h) < 1.8 * Math.min(o.w, o.h) &&
                o.kosegen < buyuk * 0.28) return true;
            govde.push(i); return false;
        });
        govde.sort(function (x, y) { return x - y; });               /* yazılış sırası */
        var U = ornekle(govde.map(function (i) { return cizgiler[i]; }), 96);
        var bu = kutusu(U), T = S.P, D = sinirla(S.kutu.kosegen, 200, 320);
        var gec = oturt(U, T, bu, S.kutu), V = U.map(gec);

        var a = V.map(function (p) { return enYakin(p, T).d; });
        var b = T.map(function (q) { return enYakin(q, V).d; });
        var hata = Math.max(0, (ort(a) + ort(b)) / 2 - 4) / D;          /* genel uzaklık */
        var uc = Math.max(0, Math.max(yuzdelik(a, 0.92), yuzdelik(b, 0.92)) - 10) / D;   /* eksik / fazla parça */
        var sekil = not01((hata + uc) / 2, SINIR.sekil[0], SINIR.sekil[1]);

        var yon = not01((siraliUzaklik(V, T) - ort(a)) / D, SINIR.yon[0], SINIR.yon[1]);

        var satir = typeof satirY === 'number'
            ? not01(Math.abs(gec([0, satirY])[1] - SATIR) / Math.max(150, S.kutu.h), SINIR.satir[0], SINIR.satir[1]) : 1;

        /* Noktalar: bitişik çekilen iki nokta (kısa çizgi) iki sayılır. */
        var nokta = 1, adet = 0, nyer = true;
        if (S.nokta || noktalar.length) {
            var mx = 0, my = 0;
            noktalar.forEach(function (i) {
                var o = olcu[i], k = S.nokta > 1 && noktalar.length < S.nokta &&
                    Math.max(o.w, o.h) > buyuk * 0.15 && Math.max(o.w, o.h) > 2.2 * Math.min(o.w, o.h) ? 2 : 1;
                var m = gec([o.cx, o.cy]);
                adet += k; mx += m[0] * k; my += m[1] * k;
            });
            if (!S.nokta) nokta = 0.2;                                 /* noktasız harfe nokta kondu */
            else if (!adet) nokta = 0;
            else {
                var uzak = Math.hypot(mx / adet - S.merkez[0], my / adet - S.merkez[1]) / D;
                var yer = not01(uzak, SINIR.nokta[0], SINIR.nokta[1]);
                nyer = yer > 0.35;
                nokta = adet === S.nokta ? 0.3 + 0.7 * yer : 0.4 * yer;
            }
        }
        var puan = 100 * sekil * (1 - 0.2 * (1 - yon)) * (1 - 0.1 * (1 - satir)) * (1 - 0.5 * (1 - nokta));
        return { puan: Math.round(sinirla(puan, 0, 100)), sekil: sekil, yon: yon, satir: satir, nokta: nokta,
                 noktaAdet: adet, noktaIstenen: S.nokta, noktaYeri: nyer, _h: hata, _u: uc };
    }
    /* [tam not, sıfır] — bozularak yazdırılmış bütün harflerle ayarlandı (27.12.2026) */
    var SINIR = { sekil: [0.004, 0.13], yon: [0.03, 0.2], satir: [0.14, 0.6], nokta: [0.1, 0.4] };

    /* Puanın yanındaki söz ve (varsa) düzeltilecek EN ÖNEMLİ şey. */
    function yorumla(r) {
        var soz = r.puan >= 90 ? 'Harika!' : r.puan >= 75 ? 'Çok güzel!' : r.puan >= 55 ? 'Güzel, biraz daha dikkat' : 'Bir daha dene';
        var n = '';
        if (r.sekil < 0.45) n = 'Harfin şekline bak';
        else if (r.noktaIstenen && !r.noktaAdet) n = r.noktaIstenen > 1 ? 'Noktaları unuttun' : 'Noktayı unuttun';
        else if (!r.noktaIstenen && r.noktaAdet) n = 'Bu harfin noktası yok';
        else if (r.noktaIstenen && r.noktaAdet !== r.noktaIstenen) n = r.noktaIstenen + ' nokta olmalı';
        else if (!r.noktaYeri) n = r.noktaIstenen > 1 ? 'Noktaların yerine bak' : 'Noktanın yerine bak';
        else if (r.yon < 0.5) n = 'Kalemin gidiş yönüne bak';
        else if (r.satir < 0.5) n = 'Harfin satır çizgisindeki yerine bak';
        else if (r.puan < 90) n = 'Harfin şekline bak';
        return { soz: soz, ipucu: n };
    }

    /* ------------------------------------------------ yazı katmanı */
    var SVG_GERI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var SVG_SIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var E = null;      /* açık olan tek yazı alanı */

    function stilKur() {
        if (document.getElementById('ihyElStil')) return;
        var st = document.createElement('style');
        st.id = 'ihyElStil';
        st.textContent = [
            '#ak-tam .ihy-cizgi.iel-acik{cursor:crosshair;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
            '#ak-tam .iel-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:hidden;border-radius:24px;',
            '  opacity:1;transition:opacity .7s ease}',
            '#ak-tam .iel-svg path{fill:none;stroke:#E8590C;stroke-linecap:round;stroke-linejoin:round}',
            /* cevap yazılırken elle yazılan soluk kalır */
            '#ak-tam .ihy-dolu .iel-svg{opacity:.3}',
            '#ak-tam .iel-var .ihy-bos,#ak-tam .iel-var .iel-ipucu{visibility:hidden}',
            '#ak-tam .iel-ipucu{position:absolute;left:0;right:0;bottom:clamp(8px,2vh,22px);text-align:center;pointer-events:none;',
            '  font-size:clamp(13px,2.2vh,26px);color:#8aa0ab}',
            '#ak-tam .iel-tuslar{position:absolute;top:clamp(8px,1.4vh,16px);right:clamp(8px,1.4vh,16px);display:flex;gap:8px;z-index:3}',
            '#ak-tam .iel-tuslar[hidden]{display:none}',
            '#ak-tam .iel-tus{width:clamp(44px,6.4vh,68px);height:clamp(44px,6.4vh,68px);padding:0;border-radius:50%;cursor:pointer;',
            '  border:2px solid #bfe3d8;background:#fff;color:#0E6655;display:flex;align-items:center;justify-content:center}',
            '#ak-tam .iel-tus:hover{background:#eefaf6}',
            '#ak-tam .iel-tus svg{width:56%;height:56%}',
            /* puan: kutunun sol üstünde halka, altta söz */
            '#ak-tam .iel-puan{position:absolute;top:clamp(8px,1.6vh,20px);left:clamp(8px,1.6vh,20px);z-index:3;pointer-events:none;',
            '  width:clamp(74px,15vh,168px);height:clamp(74px,15vh,168px);color:var(--iel);animation:ielGel .45s ease-out}',
            '#ak-tam .iel-puan svg{width:100%;height:100%;display:block;transform:rotate(-90deg)}',
            '#ak-tam .iel-puan circle{fill:#fff;stroke:#e6eef0;stroke-width:8}',
            '#ak-tam .iel-puan circle+circle{fill:none;stroke:var(--iel);stroke-linecap:round}',
            '#ak-tam .iel-say{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}',
            '#ak-tam .iel-say b{font-size:clamp(26px,5.6vh,62px)}',
            '#ak-tam .iel-say small{font-size:clamp(10px,1.8vh,20px);color:#7b8b97;margin-top:.15em}',
            '#ak-tam .iel-soz{position:absolute;left:8px;right:8px;bottom:clamp(6px,1.4vh,16px);z-index:3;text-align:center;pointer-events:none;',
            '  font-size:clamp(14px,2.5vh,30px);line-height:1.25;color:#51636f;animation:ielGel .45s ease-out}',
            '#ak-tam .iel-soz b{color:var(--iel)}',
            '@keyframes ielGel{from{opacity:0;transform:scale(.86)}}',
            '@media (prefers-reduced-motion:reduce){#ak-tam .iel-puan,#ak-tam .iel-soz{animation:none}#ak-tam .iel-svg{transition:none}}'
        ].join('\n');
        document.head.appendChild(st);
    }

    function yolYaz(c) {
        if (c.length === 1) return 'M' + c[0][0] + ' ' + c[0][1] + 'h.01';           /* tek dokunuş: nokta */
        var d = 'M' + c[0][0] + ' ' + c[0][1];
        for (var i = 1; i < c.length - 1; i++) {                                      /* ara noktalar yumuşatılır */
            d += 'Q' + c[i][0] + ' ' + c[i][1] + ' ' + (c[i][0] + c[i + 1][0]) / 2 + ' ' + (c[i][1] + c[i + 1][1]) / 2;
        }
        return d + 'L' + c[i][0] + ' ' + c[i][1];
    }
    function yolEkle(c) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('stroke-width', (E.h * 0.042).toFixed(1));
        p.setAttribute('d', yolYaz(c));
        E.svg.appendChild(p);
        return p;
    }
    /* Kutunun o anki ölçüsü çizimin ölçüsü olur; ekran dönerse SVG ölçekler. */
    function olcuAl(w, h) {
        E.w = w || E.kutu.clientWidth || 1; E.h = h || E.kutu.clientHeight || 1;
        E.svg.setAttribute('viewBox', '0 0 ' + E.w + ' ' + E.h);
    }
    function yenidenCiz() {
        while (E.svg.firstChild) E.svg.removeChild(E.svg.firstChild);
        E.cizgiler.forEach(yolEkle);
        tazele();
    }
    function tazele() {
        var v = E.cizgiler.length > 0;
        E.kutu.classList.toggle('iel-var', v);
        E.tuslar.hidden = !v || E.kilitli;
    }
    function nokta(e) {
        var m = E.svg.getScreenCTM();
        if (!m) return null;
        var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        return [Math.round(sinirla(q.x, 0, E.w) * 10) / 10, Math.round(sinirla(q.y, 0, E.h) * 10) / 10];
    }

    function bas(e) {
        if (!E || E.kilitli || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (e.target.closest && e.target.closest('.iel-tuslar')) return;
        if (E.par !== null) {
            /* Kalem inince avuç içinin başlattığı çizgi silinir; onun dışında
               ikinci parmak yok sayılır. */
            if (e.pointerType !== 'pen' || E.tur === 'pen') return;
            E.cizgiler.pop(); if (E.yol) E.yol.remove();
        }
        if (!E.cizgiler.length) olcuAl();
        var p = nokta(e); if (!p) return;
        e.preventDefault();
        E.par = e.pointerId; E.tur = e.pointerType;
        try { E.kutu.setPointerCapture(e.pointerId); } catch (x) { }
        E.cizgiler.push([p]);
        E.yol = yolEkle([p]);
        tazele();
        gonder(true);
    }
    function git(e) {
        if (!E || E.par === null || e.pointerId !== E.par) return;
        var c = E.cizgiler[E.cizgiler.length - 1];
        var L = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
        (L.length ? L : [e]).forEach(function (o) {
            var p = nokta(o), s = c[c.length - 1];
            if (p && Math.hypot(p[0] - s[0], p[1] - s[1]) >= 2) c.push(p);
        });
        E.yol.setAttribute('d', yolYaz(c));
        gonder(true);
    }
    function birak(e) {
        if (!E || E.par === null || (e && e.pointerId !== E.par)) return;
        E.par = null; E.yol = null;
        gonder(false);
    }
    function geriAl() { if (!E || E.kilitli) return; birak(); E.cizgiler.pop(); yenidenCiz(); gonder(false); }
    function temizle() { if (!E || E.kilitli) return; birak(); E.cizgiler = []; yenidenCiz(); gonder(false); }

    /* ---- kumanda: çizimin tamamı öbür cihaza ---- */
    var kanal = null, gonderZ = null, bekleyen = null;
    function kabuk() {
        try { var p = window.parent; return p && p !== window && p.KidefTahta && p.KidefTahta.kanal ? p.KidefTahta : null; }
        catch (e) { return null; }
    }
    function hal() {
        if (!E) return { t: 'c', s: '' };
        /* düz sayı dizileri: [x,y,x,y…] */
        return { t: 'c', s: E.soru, w: E.w, h: E.h, c: E.cizgiler.map(function (c) {
            var d = []; c.forEach(function (p) { d.push(Math.round(p[0]), Math.round(p[1])); }); return d;
        }) };
    }
    function gonder(seyrek) {
        if (!kanal) return;
        if (seyrek) { if (!gonderZ) gonderZ = setTimeout(function () { gonderZ = null; yolla(); }, 160); return; }
        clearTimeout(gonderZ); gonderZ = null; yolla();
    }
    function yolla() { try { var d = kanal.durum(); if (d.oturum && d.lider) kanal.gonder(hal()); } catch (e) { } }
    function geldi(m) {
        if (!m) return;
        if (!E || m.s !== E.soru) { bekleyen = m; return; }       /* soru burada henüz açılmadı */
        E.cizgiler = (m.c || []).map(function (d) {
            var c = []; for (var i = 0; i + 1 < d.length; i += 2) c.push([d[i], d[i + 1]]); return c;
        }).filter(function (c) { return c.length; });
        E.par = null;
        if (m.w && m.h) olcuAl(m.w, m.h);
        yenidenCiz();
        if (E.kilitli) puanGoster();                 /* cevap burada daha önce açıldıysa */
    }
    function kanalKur() {
        if (kanal) return;
        var k = kabuk(); if (!k) return;
        try { kanal = k.kanal.kur('ihy', { belge: document, gelen: geldi, anlik: hal }) || null; } catch (e) { kanal = null; }
    }

    /* ---- dışarıya ---- */
    /* soru: iki cihazda aynı olan soru adı (sıra + harf + yazılış) */
    function kur(kutu, soru, bicim) {
        kapat();
        if (!kutu || !bicim || !window.PointerEvent) return;
        stilKur();
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'iel-svg');
        var ip = document.createElement('div');
        ip.className = 'iel-ipucu'; ip.textContent = 'Parmağınla buraya yazabilirsin';
        var t = document.createElement('div');
        t.className = 'iel-tuslar'; t.hidden = true;
        t.innerHTML = '<button type="button" class="iel-tus" data-iel="geri" title="Son çizgiyi geri al" aria-label="Son çizgiyi geri al">' + SVG_GERI + '</button>' +
            '<button type="button" class="iel-tus" data-iel="sil" title="Hepsini sil" aria-label="Hepsini sil">' + SVG_SIL + '</button>';
        t.addEventListener('click', function (e) {
            var b = e.target.closest('[data-iel]'); if (!b) return;
            e.stopPropagation();
            if (b.dataset.iel === 'geri') geriAl(); else temizle();
        });
        E = { kutu: kutu, svg: svg, tuslar: t, soru: String(soru), bicim: bicim, cizgiler: [], par: null, tur: '', yol: null, kilitli: false, w: 1, h: 1 };
        kutu.appendChild(svg); kutu.appendChild(ip); kutu.appendChild(t);
        kutu.classList.add('iel-acik');
        olcuAl();
        kutu.addEventListener('pointerdown', bas);
        kutu.addEventListener('pointermove', git);
        kutu.addEventListener('pointerup', birak);
        kutu.addEventListener('pointercancel', birak);
        kanalKur();
        if (bekleyen && bekleyen.s === E.soru) geldi(bekleyen);
        bekleyen = null;
        gonder(false);
    }
    function kapat() {
        clearTimeout(gonderZ); gonderZ = null;
        if (!E) return;
        E.kutu.removeEventListener('pointerdown', bas);
        E.kutu.removeEventListener('pointermove', git);
        E.kutu.removeEventListener('pointerup', birak);
        E.kutu.removeEventListener('pointercancel', birak);
        E = null;
    }
    /* Cevap açıldı: yazı kilitlenir, soluklaşır (.ihy-dolu), puanı çıkar.
       Kutunun içi harfin SVG'siyle yenilendiği için çizgiler geri konur. */
    function cevap() {
        if (!E || E.kilitli) return null;
        birak();
        E.kilitli = true;
        E.kutu.classList.remove('iel-acik');
        E.tuslar.hidden = true;
        E.kutu.appendChild(E.svg);
        return puanGoster();
    }
    function puanGoster() {
        [].forEach.call(E.kutu.querySelectorAll('.iel-puan,.iel-soz'), function (x) { x.remove(); });
        /* Kazara dokunuş yazı sayılmaz: bir şey yazılmadıysa puan da yok. */
        if (!E.cizgiler.length || kutusu([].concat.apply([], E.cizgiler)).kosegen < E.h * 0.08) return null;
        var r = null;
        /* kutudaki çizgi, cevabın satır çizgisiyle aynı yerde (%56) */
        try { r = puanla(E.cizgiler, E.h * SATIR_ORAN, E.bicim); } catch (e) { r = null; }
        if (!r) return null;
        var y = yorumla(r), cevre = 2 * Math.PI * 44;
        var renk = r.puan >= 75 ? '#12876F' : r.puan >= 55 ? '#B9770E' : '#C0560C';
        var p = document.createElement('div');
        p.className = 'iel-puan'; p.style.setProperty('--iel', renk);
        p.setAttribute('role', 'img'); p.setAttribute('aria-label', '100 üzerinden ' + r.puan);
        p.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" stroke-dasharray="' +
            (cevre * r.puan / 100).toFixed(1) + ' 999"' + (r.puan ? '' : ' visibility="hidden"') + '/></svg>' +
            '<span class="iel-say"><b>' + r.puan + '</b><small>/ 100</small></span>';
        var s = document.createElement('div');
        s.className = 'iel-soz'; s.style.setProperty('--iel', renk);
        s.innerHTML = '<b>' + y.soz + '</b>' + (y.ipucu ? ' · ' + y.ipucu : '');
        E.kutu.appendChild(p); E.kutu.appendChild(s);
        return r;
    }
    var SATIR_ORAN = 0.56;

    window.IhyEl = { kur: kur, cevap: cevap, kapat: kapat, puanla: puanla, yorumla: yorumla, SINIR: SINIR };
})();
