/* =====================================================================
   KİDEF · İPHONE VE İPAD UYGULAMASI: BÖLÜM VE HAK KURALLARI   (sistem/iosparca.js)
   ---------------------------------------------------------------------
   İndirme menüsünün bölümleri bilgisayar ve Android uygulamasıyla aynıdır
   (uygulama/src/parcalar.js, uygulama-android › Paketler.java); biri değişirse
   bu dosya da değişir. Eşliği uygulama/test/iosparca.test.js denetler.
   Saf işlevler: ağ ve ekran yok. Kullanan: sistem/iosuygulama.js.
   ===================================================================== */
(function (kok) {
  'use strict';
  var SITE = 'kidefarapca.com', MATERYAL = 'kidefarapca-materyal-';
  var TURLER = { k: 'Kitap', m: 'Ses, video ve karekodlar', e: 'Etkinlikler', b: 'Belgeler' };
  var GENEL = { kidef: 'Kidef Arapça kitabı', sunum: 'Kidef kitabının sunumları', metin: 'Metinlerle Arapça', dosya: 'Genel belgeler' };
  var DUZEYLER = [5, 6, 7, 8, 9, 10], DEPO = { 5: '8', 6: '7', 7: '7', 8: '8', 9: '9', 10: '10' };
  /* yaklaşık boyut, MB (uygulama/src/boyut.json) */
  var BOYUT = { site: 90,
    k5: 506, m5: 1, e5: 1, b5: 51, k6: 301, m6: 1, e6: 1, b6: 48, k7: 517, m7: 77, e7: 33, b7: 65, k8: 122, m8: 843, e8: 1, b8: 47,
    k9: 216, m9: 742, e9: 27, b9: 39, k10: 143, m10: 1011, e10: 1, b10: 30, kidef: 298, sunum: 239, metin: 6, dosya: 47,
    '5-sinif-2026-2027': 345, '5-sinif-2025-2026': 431, '5-sinif-2024-2025': 176, '6-sinif-2026-2027': 350, '7-sinif-devlet-2026-2027': 215,
    '7-sinif-2026-2027': 298, '7-sinif-mektep-2024-2025': 464, '8-sinif-2026-2027': 1013, '9-sinif-2026-2027': 1025, '10-sinif-2026-2027': 1161, '10-sinif-secmeli': 438 };
  /* öğrencinin seçebildiği kitap → birlikte inmesi gereken baskılar */
  var KITAP = {
    5: { '5-sinif-2026-2027': [], '5-sinif-2025-2026': ['5-sinif-2026-2027'], '5-sinif-2024-2025': [] },
    6: { '6-sinif-2026-2027': [] },
    7: { '7-sinif-devlet-2026-2027': [], '7-sinif-2026-2027': [], '7-sinif-mektep-2024-2025': ['7-sinif-2026-2027'] },
    8: { '8-sinif-2026-2027': [] }, 9: { '9-sinif-2026-2027': [] },
    10: { '10-sinif-2026-2027': [], '10-sinif-secmeli': [] }
  };
  var GIZLI = ['7-sinif-2027-2028'];

  function duzey(yol) { var m = yol.match(/(?:^|[/-])(\d+)-sinif/) || yol.match(/(?:^|\/)arapca-(\d+)-/); return m && DUZEYLER.indexOf(+m[1]) >= 0 ? m[1] : ''; }
  function parca(depo, yol) {
    var n, e;
    if (depo !== SITE) {
      if (/^sunu\//.test(yol)) return 'sunum';
      if (/^kidef-/.test(yol)) return 'kidef';
      n = duzey(yol);
      return !n ? '' : (/^[^/]+\/(ses|video|sarki|eicerik)\//.test(yol) ? 'm' : 'k') + n;
    }
    if (!/^(kitapetkinlikleri|kitap|dosyalar)\//.test(yol) && !/\.(mp4|pdf|docx?|pptx?|zip|wav)$/i.test(yol)) return '';
    e = yol.match(/^kitapetkinlikleri\/(\d+)\/([^/]+)/);
    if (e) return (e[2] === 'belgeler' ? 'b' : /^(karekod|eicerik)$/.test(e[2]) ? 'm' : 'e') + e[1];
    if (yol.indexOf('kitap/') === 0) {
      if (/^kitap\/kidef-/.test(yol)) return 'kidef';
      if (/^kitap\/metinlerle-/.test(yol)) return 'metin';
      n = duzey(yol);
      return n ? 'k' + n : /\.(html|js|css)$/.test(yol) ? '' : 'dosya';
    }
    if (/^(alfabe|okumayazma)\//.test(yol) || /^[^/]+\.wav$/.test(yol)) return '';
    n = duzey(yol);
    return n ? 'b' + n : 'dosya';
  }
  /* sitede yayınlanmayan dosya (.vercelignore, vercel.json › redirects) inmez */
  function yayinda(y) {
    if (y.charAt(0) === '.') return false;
    var b = y.indexOf('/');
    if (b < 0) return !/^(_|firestore|firebase\.json|vercel\.json)/.test(y) && y !== 'listelerim.html' && !/\.(txt|md|rules|py|xsd)$/i.test(y);
    return !/^(functions|indir|uygulama)/.test(y);
  }
  /* neredeyse boş bölüm menüde yazılmaz, kitapla birlikte iner */
  function kucuk(p) { return /^[meb]\d/.test(p) && BOYUT[p] <= 1; }
  /* dosyanın indiği bölüm: 'site' (çekirdek), 'k5'…; yayında olmayanda '' */
  function bolumu(depo, yol) {
    if (depo === SITE && !yayinda(yol)) return '';
    var p = parca(depo, yol);
    if (!p) return depo === SITE ? 'site' : '';
    return kucuk(p) ? 'k' + p.slice(1) : p;
  }
  var HEPSI = [];
  DUZEYLER.forEach(function (n) { Object.keys(TURLER).forEach(function (t) { if (!kucuk(t + n)) HEPSI.push({ id: t + n, no: n, ad: TURLER[t], mb: BOYUT[t + n] }); }); });
  Object.keys(GENEL).forEach(function (p) { HEPSI.push({ id: p, no: 0, ad: GENEL[p], mb: BOYUT[p] }); });

  /* bölümlerin dosyaları hangi depolarda */
  function depolar(ids) {
    var D = [SITE];
    ids.forEach(function (p) {
      var d = /^[km]\d/.test(p) ? DEPO[p.slice(1)] : /^(kidef|sunum)$/.test(p) ? 'kidef' : '';
      if (d && D.indexOf(MATERYAL + d) < 0) D.push(MATERYAL + d);
    });
    return D;
  }
  function kitapNo(k) { return DUZEYLER.filter(function (n) { return Object.prototype.hasOwnProperty.call(KITAP[n], k); })[0] || 0; }
  function haric(kitaplar) {
    var gerek = {}, no = {}, L = [];
    kitaplar.forEach(function (k) { var n = kitapNo(k); if (!n) return; no[n] = gerek[k] = 1; KITAP[n][k].forEach(function (x) { gerek[x] = 1; }); });
    Object.keys(no).forEach(function (n) { Object.keys(KITAP[n]).concat(GIZLI).forEach(function (k) { if (k.indexOf(n + '-') === 0 && !gerek[k]) L.push(k); }); });
    return L;
  }
  function haricMi(yol, L) { return L.length > 0 && yol.split('/').some(function (x) { return L.indexOf(x) >= 0; }); }

  /* sınıf adından düzey: uygulama/src/siniflar.js › seviyeNo ile aynı */
  var SIRA = { 'birinci': 1, 'ikinci': 2, 'üçüncü': 3, 'ucuncu': 3, 'dördüncü': 4, 'dorduncu': 4, 'beşinci': 5, 'besinci': 5, 'altıncı': 6, 'altinci': 6, 'yedinci': 7, 'sekizinci': 8, 'dokuzuncu': 9, 'onuncu': 10,
    'beşler': 5, 'besler': 5, 'altılar': 6, 'altilar': 6, 'yediler': 7, 'sekizler': 8, 'dokuzlar': 9 };
  var ROMA = { V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 }, AYIR = /[^A-Za-zÇĞİIÖŞÜçğıiöşü]+/;
  function seviyeNo(ad) {
    var s = String(ad == null ? '' : ad).trim(), no = 0, R = (s.match(/\d+/g) || []).filter(function (x) { return x.length < 4; });
    if (R.length) no = +R[0];
    else {
      var k = s.toLocaleLowerCase('tr-TR').split(AYIR).filter(Boolean);
      for (var i = 0; i < k.length && !no; i++) no = k[i] === 'on' && k[i + 1] === 'birinci' ? 11 : k[i] === 'on' && k[i + 1] === 'ikinci' ? 12 : SIRA[k[i]] || 0;
      if (!no) s.split(AYIR).some(function (t) { no = ROMA[t] || 0; return no; });
    }
    return no >= 1 && no <= 12 ? no : 0;
  }
  /* öğretmenin onayladığı bağlar → indirebileceği düzeyler; bağ yoksa null (uygulama/src/uygulama.js › _ogrenciHakki) */
  function ogrenciSiniflari(baglar) {
    var B = baglar.filter(function (b) { return b.durum === 'onayli' && !b.ky; }), S = [];
    if (!B.length) return null;
    B.forEach(function (b) {
      var n = seviyeNo(b.seviyeAd);
      if (n < 5 || n > 10) n = seviyeNo(b.sinifAd);
      if (n >= 5 && n <= 10 && S.indexOf(n) < 0) S.push(n);
    });
    return S.sort(function (a, b) { return a - b; });
  }
  /* sitedeki adres: her parçası ayrı kodlanır; kidef-sw.js aynı biçimi kullanır */
  function siteYolu(depo, yol) { return (depo === SITE ? '' : depo + '/') + yol.split('/').map(encodeURIComponent).join('/'); }

  var P = { SITE: SITE, TURLER: TURLER, GENEL: GENEL, DUZEYLER: DUZEYLER, BOYUT: BOYUT, KITAP: KITAP, HEPSI: HEPSI, parca: parca, bolumu: bolumu, yayinda: yayinda, depolar: depolar,
    kitapNo: kitapNo, haric: haric, haricMi: haricMi, seviyeNo: seviyeNo, ogrenciSiniflari: ogrenciSiniflari, siteYolu: siteYolu };
  if (typeof module === 'object' && module.exports) module.exports = P; else kok.KidefIosParca = P;
})(this);
