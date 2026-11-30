/* =====================================================================
   KIDEF · ÖĞRETMEN DEFTERİ — SALT OKUNUR GÖRÜNÜM            (sistem/defterizle.js)
   ---------------------------------------------------------------------
   30.11.2026 — yönetici: "[öğrenci] kendi öğretmeninin defterine de bakabilsin ama öğretmenin defterini
   sadece görebilecek, bi şey yazamayacak ve eklemeyecek, öğretmen defteri olarak kitaplar ve belgeler
   kısmında metinlerle arapça flipbookun yanında olsun, ve sadece ilerleme ve sayfalar arasında gezmeye
   göre tasarla".

   defter.html?izle=1&o=<öğretmen uid>    öğrencinin Sınıfım'ındaki «Öğretmen Defteri» kitabı açar
   defter.html?izle=1&l=<lId>&c=<cId>      öğretmen: defter menüsündeki «Öğrenci görünümü» (kendi şube defteri)

   NEREDEN OKUR  (öğretmenin tarayıcısı yazar: sistem/yazisayfasi.js › SINIF DEFTERİ BULUTTA)
     ogrenciBaglari/{ogrenci__ogretmen}    → öğrencinin sınıfı (durum 'onayli', lId, cId)
     sinifDefter/{ogretmen__lId__cId}      → dizin: bas, sayfa, ozet[], guncelleme, acik     (canlı dinlenir)
     sinifDefter/{…}/sayfalar/sNNN         → { i, kod }                                      (yalnız değişen okunur)
   Kimin okuyabileceğine veritabanı kuralı karar verir: o şubenin onaylı öğrencisi ve öğretmenin kendisi.

   SALT OKUNUR: burada kalem, silgi, kayıt YOK; defter motoru açılmaz. Sayfalar motorun çizim işleviyle
   (KidefYaziSayfasi.sayfaCiz) tuvale çizilir. Yapılabilen tek şey gezmek: ▲ ▼ (önce sayfanın görünmeyen
   kalanı, sonra komşu sayfa), kaydırma, klavye, «Tüm sayfalar». Hiçbir şey saklanmaz, hiçbir şey yazılmaz.
   · Açılış: son sayfa (en yeni ders). Öğretmen yazdıkça sayfalar kendiliğinden yenilenir.
   · Bellek: yalnız ekrana yakın sayfaların tuvali durur.
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefDefterIzle) return;

  var EN_COK = 300, UST_PAY = 10, ALT_PAY = 96, KW = 240;
  var CIZ = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  var IK = {
    ev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path d="M11.3 2.9a1.1 1.1 0 0 1 1.4 0l9.1 7.6c.8.7.3 2-.7 2H20v7.9A1.6 1.6 0 0 1 18.4 22H5.6A1.6 1.6 0 0 1 4 20.4v-7.9H2.9c-1 0-1.5-1.3-.7-2Z" fill="#E74C3C"/>' +
        '<rect x="9.6" y="14.2" width="4.8" height="7.8" rx="1.1" fill="#fff"/></svg>',
    izgara: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/>' +
        '<rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
    yukari: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
    asagi: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    carpi: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    goz: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9"/></svg>'
  };
  var MESAJ = {
    'bag-yok':  ['Öğretmen defteri yok', 'Öğretmenin seni sınıfına ekleyince sınıf defterini burada görürsün.'],
    'ogretmen': ['Öğrenci görünümü', 'Bu sayfa, öğrencinin gördüğü defterdir. Bir şubenin defterini açıp menüdeki «Öğrenci görünümü» düğmesine bas.'],
    'yok':      ['Defter henüz boş', 'Öğretmenin bu sınıfın defterine yazınca sayfalar burada görünür.'],
    'yok-ogt':  ['Defter henüz gönderilmedi', 'Bu şubenin defterine yazınca öğrencilerinin gördüğü sayfalar burada belirir.'],
    'kapali':   ['Defter şu an kapalı', 'Öğretmenin bu defteri öğrencilere kapattı.'],
    'izin':     ['Defter açılamadı', 'Bu defteri görme iznin yok ya da öğretmen defteri henüz açılmadı.'],
    'hata':     ['Bağlantı kurulamadı', 'İnternet bağlantını denetleyip sayfayı yenile.']
  };
  var S = null;

  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sayfaAd(i) { return 's' + ('00' + i).slice(-3); }
  function zaman(ms) {
    var d = new Date(ms);
    if (!ms || isNaN(d.getTime())) return '';
    var b = new Date(); b.setHours(0, 0, 0, 0);
    var g = new Date(ms); g.setHours(0, 0, 0, 0);
    var f = Math.round((b - g) / 864e5), saat = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (f === 0) return 'bugün ' + saat;
    if (f === 1) return 'dün ' + saat;
    var gun = '';
    try { gun = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }); } catch (e) { gun = d.getDate() + '.' + (d.getMonth() + 1); }
    return gun + ' ' + saat;
  }

  /* ------------------------------------------------------------ açılış */
  function ac(o) {
    if (S || !o || !o.db || !o.uid) return false;
    S = { db: o.db, uid: String(o.uid), rol: String(o.rol || 'student'), goster: o.goster || function () { }, gizle: o.gizle || function () { },
          id: '', ref: null, kes: null, tok: 0, onizleme: false, sinifAd: '', ogretmenAd: '', dizin: null, govde: [], govdeOzet: [], L: null, el: null,
          boy: null, aktif: 0, durum: 'bekle', goz: null, cizili: {}, kz: 0, bz: null, tumTok: 0, yz: null };
    hedefBul(o).then(basla, function (e) { mesaj((e && e.kod) || 'hata'); });
    return true;
  }
  function hedefBul(o) {
    var temiz = function (x) { x = String(x == null ? '' : x); return (x && x.length <= 80 && x.indexOf('/') < 0) ? x : ''; };
    var l = temiz(o.lId), c = temiz(o.cId);
    if (S.rol === 'teacher' || S.rol === 'admin') {
      if (!l || !c) return Promise.reject({ kod: 'ogretmen' });
      S.onizleme = true;
      return Promise.resolve({ id: S.uid + '__' + l + '__' + c });
    }
    var kol = S.db.collection('ogrenciBaglari'), og = temiz(o.ogretmen);
    var oku = og
      ? kol.doc(S.uid + '__' + og).get().then(function (s) { return (s && s.exists) ? [s.data() || {}] : []; }, function () { return []; })
      : kol.where('uid', '==', S.uid).get().then(function (q) { var L = []; q.forEach(function (d) { L.push(d.data() || {}); }); return L; }, function () { return []; });
    return oku.then(function (L) {
      var b = L.filter(function (x) { return x && x.durum === 'onayli' && x.ogretmenUid && x.lId && x.cId && (!og || String(x.ogretmenUid) === og); })[0];
      if (!b) return Promise.reject({ kod: 'bag-yok' });
      return { id: b.ogretmenUid + '__' + b.lId + '__' + b.cId, sinifAd: String(b.sinifAd || ''), ogretmenAd: String(b.ogretmenAd || '') };
    });
  }
  function basla(h) {
    if (!S) return;
    S.id = h.id; S.sinifAd = h.sinifAd || ''; S.ogretmenAd = h.ogretmenAd || '';
    S.ref = S.db.collection('sinifDefter').doc(h.id);
    S.kes = S.ref.onSnapshot(dizinGeldi, function (e) { mesaj((e && e.code === 'permission-denied') ? 'izin' : 'hata'); });
  }
  function mesaj(kod) {
    if (!S) return;
    if (kod === 'yok' && S.onizleme) kod = 'yok-ogt';
    var m = MESAJ[kod] || MESAJ.hata;
    S.durum = kod;
    if (S.el) S.el.ort.hidden = true;
    S.goster(m[0], m[1]);
  }

  /* ------------------------------------------------------------ veri */
  function dizinGeldi(s) {
    if (!S) return;
    var tok = ++S.tok;
    if (!s || !s.exists) { mesaj('yok'); return; }
    var v = s.data() || {};
    if (v.sinifAd && !S.sinifAd) S.sinifAd = String(v.sinifAd);
    if (v.acik === false && !S.onizleme) { mesaj('kapali'); return; }
    var n = Math.max(0, Math.min(EN_COK, +v.sayfa || 0)), ozet = Array.isArray(v.ozet) ? v.ozet.map(String) : [];
    if (!n || !v.bas) { mesaj('yok'); return; }
    var d = { bas: String(v.bas), n: n, ozet: ozet, guncelleme: +v.guncelleme || 0, acik: v.acik !== false };
    var gerek = [];
    for (var i = 0; i < n; i++) if (S.govde[i] == null || S.govdeOzet[i] !== (ozet[i] || '')) gerek.push(i);
    sayfalariGetir(gerek, d).then(function () {
      if (!S || tok !== S.tok) return;
      S.dizin = d;
      S.govde.length = n; S.govdeOzet.length = n;
      var f = (window.KidefYaziSayfasi && window.KidefYaziSayfasi.fontHazir) ? window.KidefYaziSayfasi.fontHazir() : null;
      if (f && f.then && !S.L) f.then(function () { if (S && tok === S.tok) ciz(); }); else ciz();
    }, function (e) {
      if (!S || tok !== S.tok || S.L) return;                        /* açık defter varsa o kalır; sonraki değişiklikte yeniden denenir */
      mesaj((e && e.code === 'permission-denied') ? 'izin' : 'hata');
    });
  }
  function sayfalariGetir(gerek, d) {
    if (!gerek.length) return Promise.resolve();
    var kol = S.ref.collection('sayfalar');
    var koy = function (i, kod) { if (i >= 0 && i < d.n) { S.govde[i] = String(kod == null ? '' : kod); S.govdeOzet[i] = d.ozet[i] || ''; } };
    if (gerek.length > 3) {                                            /* çoğu değişmiş (ilk açılış): tek sorgu */
      return kol.get().then(function (q) {
        var geldi = {};
        q.forEach(function (x) { var v = x.data() || {}; if (v.i != null) { koy(+v.i, v.kod); geldi[+v.i] = 1; } });
        gerek.forEach(function (i) { if (!geldi[i]) koy(i, ''); });   /* dizinde var, sayfası yok: boş çizilir, sonraki gönderimde gelir */
      });
    }
    return Promise.all(gerek.map(function (i) {
      return kol.doc(sayfaAd(i)).get().then(function (x) { koy(i, (x && x.exists) ? (x.data() || {}).kod : ''); });
    }));
  }

  /* ------------------------------------------------------------ çizim */
  function ciz() {
    var d = S.dizin, parca = [], L = null, i;
    for (i = 0; i < d.n; i++) parca.push(S.govde[i] == null ? '' : S.govde[i]);
    try { L = window.KidefYaziSayfasi.coz(d.bas + parca.join('\n')); } catch (e) { L = null; }
    if (!L || !L.length) { mesaj('hata'); return; }
    var ilk = !S.L, eskiN = S.L ? S.L.length : 0, eskiBoy = S.L ? S.L.pw + 'x' + S.L.ph : '';
    S.L = L;
    S.durum = 'acik';
    S.gizle();
    if (!S.el) kur();
    S.el.ort.hidden = false;
    baslikYaz();
    if (ilk || eskiN !== L.length || eskiBoy !== L.pw + 'x' + L.ph) listeKur(); else degisenleriCiz();
    if (ilk) { git(L.length - 1, false); try { S.el.sahne.focus({ preventScroll: true }); } catch (e) { } }
    else if (L.length > eskiN) bildir('Yeni sayfa eklendi: ' + L.length + '. sayfa');
    else bildir('Defter güncellendi');
  }
  function olcu() {
    var kenar = S.el.sahne.clientWidth < 620 ? 8 : 14;
    var w = Math.max(220, Math.min(S.el.sahne.clientWidth - 2 * kenar, 1000));
    return { w: Math.round(w), h: Math.round(w * S.L.ph / S.L.pw) };
  }
  function listeKur() {
    var o = olcu(), h = '';
    for (var i = 0; i < S.L.length; i++) {
      h += '<section class="dz-sayfa" data-i="' + i + '" style="width:' + o.w + 'px;height:' + o.h + 'px" aria-label="' + (i + 1) + '. sayfa">' +
           '<span class="dz-no">' + (i + 1) + '</span></section>';
    }
    S.el.liste.innerHTML = h;
    S.cizili = {}; S.boy = o;
    S.aktif = Math.max(0, Math.min(S.aktif, S.L.length - 1));
    gozKur();
    sayiYaz();
  }
  function gozKur() {
    if (S.goz) { try { S.goz.disconnect(); } catch (e) { } S.goz = null; }
    var K = S.el.liste.children, i;
    if (!('IntersectionObserver' in window)) { for (i = 0; i < K.length; i++) sayfaCiz(i); return; }
    S.goz = new IntersectionObserver(function (G) {
      if (!S) return;
      G.forEach(function (g) {
        var j = +g.target.getAttribute('data-i');
        if (g.isIntersecting) sayfaCiz(j); else sayfaBirak(j);
      });
    }, { root: S.el.sahne, rootMargin: '110% 0px' });
    for (i = 0; i < K.length; i++) S.goz.observe(K[i]);
  }
  function ozetOf(i) { return (S.dizin && S.dizin.ozet[i]) || ('#' + i); }
  function sayfaCiz(i) {
    var el = S.el.liste.children[i];
    if (!el || !S.L[i]) return;
    var c = el.querySelector('canvas');
    if (c && S.cizili[i] === ozetOf(i)) return;
    if (!c) { c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); el.insertBefore(c, el.firstChild); }
    var w = S.boy.w, h = S.boy.h;
    var dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3400000 / (w * h))));
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    try { window.KidefYaziSayfasi.sayfaCiz(c, S.L, i); S.cizili[i] = ozetOf(i); } catch (e) { }
  }
  function sayfaBirak(i) {
    var el = S.el.liste.children[i], c = el && el.querySelector('canvas');
    if (c) { c.width = 1; c.height = 1; el.removeChild(c); }
    delete S.cizili[i];
  }
  function degisenleriCiz() {
    [].forEach.call(S.el.liste.children, function (el) {
      var i = +el.getAttribute('data-i');
      if (el.querySelector('canvas') && S.cizili[i] !== ozetOf(i)) sayfaCiz(i);
    });
  }
  function baslikYaz() {
    var alt = [S.sinifAd, S.onizleme ? 'öğrenci görünümü' : S.ogretmenAd].filter(Boolean).join(' · ');
    S.el.alt.textContent = alt;
    S.el.zaman.textContent = S.dizin.guncelleme ? 'son yazı: ' + zaman(S.dizin.guncelleme) : '';
    S.el.serit.hidden = !(S.onizleme && !S.dizin.acik);
    try { document.title = 'Öğretmen defteri' + (S.sinifAd ? ' · ' + S.sinifAd : '') + ' — Kidef Arapça'; } catch (e) { }
  }

  /* ------------------------------------------------------------ gezme */
  function kaydir(y, yumusak) {
    var sh = S.el.sahne;
    y = Math.max(0, Math.min(y, sh.scrollHeight - sh.clientHeight));
    try { sh.scrollTo({ top: y, behavior: yumusak ? 'smooth' : 'auto' }); } catch (e) { sh.scrollTop = y; }
  }
  function git(i, yumusak) {
    var K = S.el.liste.children;
    i = Math.max(0, Math.min(K.length - 1, i));
    if (!K[i]) return;
    kaydir(K[i].offsetTop - UST_PAY, yumusak);
    S.aktif = i;
    sayiYaz();
  }
  /* ▲ ▼ — önce açık sayfanın ekranda görünmeyen kalanı, sonra komşu sayfa: hiçbir satır atlanmaz */
  function ilerle(yon) {
    var sh = S.el.sahne, vh = sh.clientHeight, st = sh.scrollTop, K = S.el.liste.children, el = K[S.aktif];
    if (!el) return;
    var ust = el.offsetTop, alt = ust + el.offsetHeight, gor = Math.max(120, vh - ALT_PAY), adim = Math.max(100, gor - 70);
    if (yon > 0) {
      if (alt - (st + gor) > 24) kaydir(Math.min(st + adim, alt - gor + 8), true);
      else if (S.aktif < K.length - 1) git(S.aktif + 1, true);
      else kaydir(sh.scrollHeight, true);
    } else {
      if (st - (ust - UST_PAY) > 24) kaydir(Math.max(st - adim, ust - UST_PAY), true);
      else if (S.aktif > 0) { var o = K[S.aktif - 1]; kaydir(Math.max(o.offsetTop - UST_PAY, o.offsetTop + o.offsetHeight - gor + 8), true); }
      else kaydir(0, true);
    }
  }
  function kaydi() {
    if (!S || S.kz) return;
    S.kz = requestAnimationFrame(function () {
      if (!S) return;
      S.kz = 0;
      var sh = S.el.sahne, cizgi = sh.scrollTop + sh.clientHeight * 0.38, K = S.el.liste.children, a = 0;
      for (var i = 0; i < K.length; i++) { if (K[i].offsetTop <= cizgi) a = i; else break; }
      S.aktif = a;
      sayiYaz();
    });
  }
  function sayiYaz() {
    var n = S.L ? S.L.length : 0, sh = S.el.sahne;
    S.el.sayi.textContent = (Math.min(S.aktif, Math.max(0, n - 1)) + 1) + ' / ' + n;
    S.el.geri.disabled = sh.scrollTop <= 2;
    S.el.ileri.disabled = sh.scrollTop + sh.clientHeight >= sh.scrollHeight - 2;
  }
  function boyut() {
    if (!S || !S.L || !S.el || S.el.ort.hidden) return;
    clearTimeout(S.yz);
    S.yz = setTimeout(function () {
      if (!S || !S.L) return;
      var o = olcu();
      if (S.boy && o.w === S.boy.w && o.h === S.boy.h) { sayiYaz(); return; }
      var a = S.aktif;
      listeKur();
      git(a, false);
    }, 120);
  }
  function tus(e) {
    if (!S || !S.el || S.el.ort.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (k === 'Escape') { if (!S.el.tum.hidden) { tumKapat(); e.preventDefault(); } return; }
    if (!S.el.tum.hidden) return;
    if (k === 'PageDown' || k === 'ArrowLeft' || k === ' ' || k === 'Spacebar') ilerle(1);
    else if (k === 'PageUp' || k === 'ArrowRight') ilerle(-1);
    else if (k === 'Home') git(0, true);
    else if (k === 'End') git(S.L.length - 1, true);
    else return;                                                     /* ↑ ↓: tarayıcının kendi ince kaydırması */
    e.preventDefault();
  }

  /* ------------------------------------------------------------ tüm sayfalar */
  function tumAc() {
    var n = S.L.length, KH = Math.round(KW * S.L.ph / S.L.pw), h = '';
    for (var i = 0; i < n; i++) {
      h += '<button type="button" class="dz-kucuk' + (i === S.aktif ? ' simdi' : '') + '" data-git="' + i + '" aria-label="' + (i + 1) + '. sayfaya git">' +
           '<canvas width="' + KW + '" height="' + KH + '" aria-hidden="true"></canvas><span>' + (i + 1) + '</span></button>';
    }
    S.el.tumIc.innerHTML = h;
    S.el.tum.hidden = false;
    var K = S.el.tumIc.querySelectorAll('canvas'), j = 0, tok = ++S.tumTok;
    (function parti() {
      if (!S || tok !== S.tumTok || S.el.tum.hidden) return;
      for (var s = 0; s < 4 && j < K.length; s++, j++) { try { window.KidefYaziSayfasi.sayfaCiz(K[j], S.L, j); } catch (e) { } }
      if (j < K.length) setTimeout(parti, 24);
    })();
    var sim = S.el.tumIc.querySelector('.simdi');
    try { if (sim) sim.scrollIntoView({ block: 'center' }); } catch (e) { }
  }
  function tumKapat() { S.tumTok++; S.el.tum.hidden = true; S.el.tumIc.innerHTML = ''; }

  function bildir(m) {
    var b = S.el.bildiri;
    b.textContent = m; b.hidden = false;
    clearTimeout(S.bz);
    S.bz = setTimeout(function () { if (S && S.el) S.el.bildiri.hidden = true; }, 2600);
  }

  /* ------------------------------------------------------------ kabuk */
  function tikla(e) {
    var t = e.target, b = (t && t.closest) ? t.closest('[data-is],[data-git]') : null;
    if (!b || !S) return;
    if (b.hasAttribute('data-git')) { var i = +b.getAttribute('data-git'); tumKapat(); git(i, false); return; }
    var is = b.getAttribute('data-is');
    if (is === 'ileri') ilerle(1);
    else if (is === 'geri') ilerle(-1);
    else if (is === 'tum') { if (S.el.tum.hidden) tumAc(); else tumKapat(); }
    else if (is === 'tumKapat') tumKapat();
    else if (is === 'ev') {
      e.preventDefault();                                           /* adlı sekme: kapanır; kapanamazsa ana sayfaya gider */
      try { window.close(); } catch (x) { }
      setTimeout(function () { try { if (!window.closed) location.href = 'index.html'; } catch (x) { } }, 350);
    }
  }
  function kur() {
    stil();
    var o = document.createElement('div');
    o.id = 'dzOrt';
    o.hidden = true;
    o.innerHTML =
      '<header class="dz-ust">' +
        '<a class="dz-t dz-ev" href="index.html" data-is="ev" title="Ana sayfa — Kidef Arapça" aria-label="Ana sayfaya git">' + IK.ev + '</a>' +
        '<div class="dz-ad"><b>Öğretmen Defteri</b><small></small></div>' +
        '<span class="dz-bos"></span>' +
        '<span class="dz-zaman"></span>' +
        '<span class="dz-rozet" title="Bu defter yalnız okunur: yazılamaz, eklenemez">' + IK.goz + '<span>Yalnız okuma</span></span>' +
        '<button type="button" class="dz-t" data-is="tum" title="Tüm sayfalar" aria-label="Tüm sayfalar">' + IK.izgara + '</button>' +
      '</header>' +
      '<div class="dz-serit" hidden>Öğrencilere kapalı — bu görünümü şu an yalnız sen görüyorsun.</div>' +
      '<main class="dz-sahne" tabindex="0" aria-label="Defter sayfaları"><div class="dz-liste"></div></main>' +
      '<nav class="dz-nav" aria-label="Sayfalar">' +
        '<button type="button" class="dz-t dz-ok" data-is="geri" title="Geri — sayfanın üstü, sonra önceki sayfa" aria-label="Geri">' + IK.yukari + '</button>' +
        '<span class="dz-sayi" aria-live="polite">1 / 1</span>' +
        '<button type="button" class="dz-t dz-ok" data-is="ileri" title="İleri — sayfanın devamı, sonra sonraki sayfa" aria-label="İleri">' + IK.asagi + '</button>' +
      '</nav>' +
      '<div class="dz-tum" role="dialog" aria-label="Tüm sayfalar" hidden>' +
        '<div class="dz-tum-bas"><b>Tüm sayfalar</b><button type="button" class="dz-t" data-is="tumKapat" title="Kapat (Esc)" aria-label="Kapat">' + IK.carpi + '</button></div>' +
        '<div class="dz-tum-ic"></div></div>' +
      '<div class="dz-bildiri" role="status" hidden></div>';
    document.body.appendChild(o);
    try { document.body.style.overflow = 'hidden'; } catch (e) { }
    S.el = { ort: o, sahne: o.querySelector('.dz-sahne'), liste: o.querySelector('.dz-liste'), alt: o.querySelector('.dz-ad small'), zaman: o.querySelector('.dz-zaman'),
             serit: o.querySelector('.dz-serit'), sayi: o.querySelector('.dz-sayi'), geri: o.querySelector('[data-is="geri"]'), ileri: o.querySelector('[data-is="ileri"]'),
             tum: o.querySelector('.dz-tum'), tumIc: o.querySelector('.dz-tum-ic'), bildiri: o.querySelector('.dz-bildiri') };
    o.addEventListener('click', tikla);
    o.addEventListener('contextmenu', function (e) { if (e.target && e.target.tagName === 'CANVAS') e.preventDefault(); });
    S.el.sahne.addEventListener('scroll', kaydi, { passive: true });
    window.addEventListener('resize', boyut);
    document.addEventListener('keydown', tus);
  }
  function stil() {
    if (document.getElementById('dz-stil')) return;
    var s = document.createElement('style');
    s.id = 'dz-stil';
    s.textContent = [
      '#dzOrt{position:fixed; inset:0; z-index:5; display:flex; flex-direction:column; background:#E9EDF2; color:#2C3E50;',
      '  font-family:Arakom, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; -webkit-user-select:none; user-select:none;}',
      '#dzOrt[hidden]{display:none;}',
      '.dz-ust{flex:none; display:flex; align-items:center; gap:10px; padding:7px 10px; padding-top:calc(7px + env(safe-area-inset-top, 0px));',
      '  background:#fff; box-shadow:0 1px 0 #E2E7EE, 0 4px 14px rgba(15,23,42,.05); position:relative; z-index:3;}',
      '.dz-t{border:0; background:#F2F5F9; color:#2C3E50; height:46px; min-width:46px; padding:0 11px; border-radius:14px; display:inline-flex;',
      '  align-items:center; justify-content:center; gap:8px; cursor:pointer; font:inherit; font-weight:800; text-decoration:none; flex:none;',
      '  -webkit-tap-highlight-color:transparent; touch-action:manipulation;}',
      '.dz-t:hover{background:#E5EBF3;} .dz-t:disabled{opacity:.36; cursor:default;}',
      '.dz-t svg{width:24px; height:24px; flex:none;}',
      '.dz-t.dz-ev{background:transparent; padding:0;} .dz-t.dz-ev svg{width:34px; height:34px;}',
      '.dz-ad{display:flex; flex-direction:column; min-width:0; line-height:1.15;}',
      '.dz-ad b{font-size:1rem; font-weight:900; color:#1F3A68; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}',
      '.dz-ad small{font-size:.74rem; font-weight:700; color:#8A94A3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}',
      '.dz-bos{flex:1 1 auto;}',
      '.dz-zaman{font-size:.74rem; font-weight:700; color:#8A94A3; white-space:nowrap;}',
      '.dz-rozet{display:inline-flex; align-items:center; gap:6px; height:32px; padding:0 11px; border-radius:999px; background:#EAF1FB; color:#1F3A68;',
      '  font-size:.76rem; font-weight:800; white-space:nowrap; flex:none;}',
      '.dz-rozet svg{width:17px; height:17px; flex:none;}',
      '.dz-serit{flex:none; padding:7px 14px; background:#FFF4D6; color:#7A5B00; font-size:.82rem; font-weight:700; text-align:center;}',
      '.dz-serit[hidden]{display:none;}',
      '.dz-sahne{position:relative; flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; outline:0;',
      '  overscroll-behavior:contain;}',
      '.dz-liste{display:flex; flex-direction:column; align-items:center; gap:14px; padding:10px 0 110px;}',
      '.dz-sayfa{position:relative; flex:none; background:#fff; border-radius:6px; overflow:hidden;',
      '  box-shadow:0 2px 10px rgba(15,23,42,.10), 0 0 0 1px rgba(15,23,42,.05);}',
      '.dz-sayfa canvas{display:block; width:100%; height:100%; pointer-events:none;}',
      '.dz-no{position:absolute; top:7px; left:11px; font-size:.82rem; font-weight:800; color:#9AA6B4; pointer-events:none;}',
      '.dz-nav{position:absolute; left:50%; bottom:calc(14px + env(safe-area-inset-bottom, 0px)); transform:translateX(-50%); z-index:4; display:flex;',
      '  align-items:center; gap:6px; padding:6px 8px; width:max-content; background:rgba(255,255,255,.92); border-radius:999px;',
      '  -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); box-shadow:0 8px 26px rgba(15,23,42,.16), 0 0 0 1px rgba(15,23,42,.07);}',
      '.dz-nav .dz-ok{width:66px; min-width:66px; height:52px; padding:0; border-radius:999px; background:#fff; color:#1F3A68; box-shadow:0 0 0 1px #D5DFEE;}',
      '.dz-nav .dz-ok:hover{background:#EAF1FB;} .dz-nav .dz-ok svg{width:36px; height:36px;}',
      '.dz-sayi{min-width:78px; text-align:center; font-size:1.1rem; font-weight:900; font-variant-numeric:tabular-nums; color:#2C3E50;}',
      '.dz-tum{position:absolute; inset:0; z-index:6; background:#EEF1F5; display:flex; flex-direction:column;}',
      '.dz-tum[hidden]{display:none;}',
      '.dz-tum-bas{flex:none; display:flex; align-items:center; justify-content:space-between; padding:8px 10px 8px 16px;',
      '  padding-top:calc(8px + env(safe-area-inset-top, 0px)); background:#fff; box-shadow:0 1px 0 #E2E7EE;}',
      '.dz-tum-bas b{font-size:1rem; font-weight:900; color:#1F3A68;}',
      '.dz-tum-ic{flex:1 1 auto; overflow-y:auto; display:grid; grid-template-columns:repeat(auto-fill, minmax(132px, 1fr)); gap:14px; padding:16px;',
      '  align-content:start; -webkit-overflow-scrolling:touch;}',
      '.dz-kucuk{position:relative; border:0; padding:0; background:#fff; border-radius:8px; overflow:hidden; cursor:pointer; font:inherit;',
      '  box-shadow:0 2px 8px rgba(15,23,42,.10), 0 0 0 1px rgba(15,23,42,.06); -webkit-tap-highlight-color:transparent;}',
      '.dz-kucuk canvas{display:block; width:100%; height:auto; pointer-events:none;}',
      '.dz-kucuk span{position:absolute; left:6px; bottom:6px; min-width:26px; height:24px; padding:0 7px; border-radius:999px; box-sizing:border-box;',
      '  background:rgba(31,58,104,.88); color:#fff; font-size:.78rem; font-weight:800; display:inline-flex; align-items:center; justify-content:center;}',
      '.dz-kucuk.simdi{box-shadow:0 0 0 3px #1F3A68;}',
      '.dz-bildiri{position:absolute; left:50%; bottom:calc(92px + env(safe-area-inset-bottom, 0px)); transform:translateX(-50%); z-index:5; padding:9px 16px;',
      '  border-radius:999px; background:rgba(31,41,55,.92); color:#fff; font-size:.86rem; font-weight:700; white-space:nowrap; pointer-events:none;}',
      '.dz-bildiri[hidden]{display:none;}',
      '@media (max-width:620px){.dz-rozet span{display:none;} .dz-rozet{padding:0 8px;} .dz-zaman{display:none;} .dz-ust{gap:8px;}',
      '  .dz-nav .dz-ok{width:54px; min-width:54px; height:46px;} .dz-nav .dz-ok svg{width:30px; height:30px;} .dz-sayi{min-width:62px; font-size:1rem;}',
      '  .dz-liste{gap:10px; padding-top:8px;} .dz-tum-ic{grid-template-columns:repeat(auto-fill, minmax(104px, 1fr)); gap:10px; padding:12px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  window.KidefDefterIzle = {
    ac: ac,
    /* deneme için */
    durum: function () {
      if (!S) return null;
      return { durum: S.durum, id: S.id, onizleme: S.onizleme, n: S.L ? S.L.length : 0, aktif: S.aktif, guncelleme: S.dizin ? S.dizin.guncelleme : 0,
               cizili: Object.keys(S.cizili).length, tuval: S.el ? S.el.liste.querySelectorAll('canvas').length : 0 };
    },
    git: function (i) { if (S && S.L) git(i, false); },
    ilerle: function (y) { if (S && S.L) ilerle(y); }
  };
})();
