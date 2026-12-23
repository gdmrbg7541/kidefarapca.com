/* =====================================================================
   KİDEF · REKLAM ALANLARI (Google AdSense)            (sistem/reklam.js)
   ---------------------------------------------------------------------
   23.12.2026 — Reklam yalnız burada yazılı yerlerde çıkar. «Otomatik
   reklamlar» AdSense panelinde KAPALI tutulur.

   AÇMAK İÇİN
     1) YAYINCI: AdSense'in verdiği kimlik ('ca-pub-…'). Boşken bu dosya
        hiçbir şey yapmaz: reklam da çerez penceresi de görünmez.
     2) YERLER: her satır bir alan. sayfa: dosya adı · sonra / once: alanın
        konacağı öğe (seçici) · birim: AdSense'teki reklam biriminin numarası.
        birim boşsa o alan görünmez.

   REKLAM HİÇ ÇIKMAZ
     · çerçevede (tahta kabuğu, kitap içindeki etkinlik, canlı ders)
     · öğrenci hesabıyla girilmişken
     · ana sayfada bir sınıf ya da okul açıkken (?sinif= / ?okul=)
     · tam ekrandayken
     · ziyaretçi reklam çerezlerine izin vermediyse (KVKK: AdSense betiği
       izinden ÖNCE yüklenmez)

   Ziyaretçilerin çoğu çocuk: her alan çocuk işaretiyle istenir
   (data-tag-for-age-treatment="1" → kişiye özel reklam kapalı).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefReklam) return;

  var YAYINCI = '';
  var YERLER = [
    { sayfa: 'Dilbilgisi Konuları.html', sonra: '.topic-grid > :nth-child(10)', birim: '' },
    { sayfa: 'Dilbilgisi Konuları.html', sonra: '.topic-grid', birim: '' }
  ];
  var IZIN = 'kidefReklamIzin';          /* localStorage: 'evet' | 'hayir' */

  var R = window.KidefReklam = {};
  var ayar = window.KIDEF_REKLAM_DENEME || {};      /* yalnız deneme sayfası doldurur */
  var yayinci = ayar.yayinci || YAYINCI, yerler = ayar.yerler || YERLER;

  function al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  function ogrenci() {
    try { if (typeof appState !== 'undefined' && appState && appState.userRole === 'student') return true; } catch (e) { }
    try { var d = JSON.parse(al('kidefDestekDurum') || 'null'); return !!(d && d.rol === 'student'); } catch (e) { return false; }
  }
  function yasak() {
    try { if (window.top !== window.self) return true; } catch (e) { return true; }
    return /[?&](sinif|sube|okul|oda|canli)=/.test(location.search) || !!document.fullscreenElement || ogrenci();
  }
  function sayfaAdi() {
    var y = location.pathname;
    try { y = decodeURIComponent(y); } catch (e) { }
    return (y.split('/').pop() || 'index.html').normalize('NFC');
  }
  function buSayfa() {
    var ad = sayfaAdi();
    return yerler.filter(function (y) { return y.birim && y.sayfa === ad; });
  }

  function stil() {
    if (document.getElementById('kdReklamStil')) return;
    var s = document.createElement('style');
    s.id = 'kdReklamStil';
    s.textContent =
      '.kd-reklam{display:block;grid-column:1/-1;width:100%;max-width:970px;min-height:110px;margin:24px auto;text-align:center;clear:both}' +
      '.kd-reklam small{display:block;font-size:12px;color:#64748b;margin-bottom:4px}' +
      '.kd-reklam:has(ins[data-ad-status="unfilled"]){display:none}' +
      ':fullscreen .kd-reklam{display:none}' +
      '@media print{.kd-reklam,.kd-cerez{display:none!important}}' +
      '.kd-cerez{position:fixed;left:12px;right:12px;bottom:12px;z-index:99990;max-width:720px;margin:0 auto;padding:16px 18px;' +
      'background:#fff;color:#1f2a37;border:1px solid #cfe3de;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18);font-size:15px;line-height:1.5}' +
      '.kd-cerez p{margin:0 0 12px}.kd-cerez a{color:#0E7C66}' +
      '.kd-cerez div{display:flex;gap:10px;flex-wrap:wrap}' +
      '.kd-cerez button{flex:1 1 150px;min-height:44px;padding:8px 16px;border-radius:10px;border:1.6px solid #0E7C66;' +
      'background:#fff;color:#0E7C66;font:inherit;cursor:pointer}';
    document.head.appendChild(s);
  }

  function reklamlariKoy() {
    if (yasak()) return;
    var konan = 0;
    buSayfa().forEach(function (y) {
      var h = document.querySelector(y.sonra || y.once);
      if (!h) return;
      var k = document.createElement('aside');
      k.className = 'kd-reklam';
      k.setAttribute('aria-label', 'Reklam');
      k.innerHTML = '<small>Reklam</small>';
      var i = document.createElement('ins');
      i.className = 'adsbygoogle';
      i.style.display = 'block';
      i.setAttribute('data-ad-client', yayinci);
      i.setAttribute('data-ad-slot', y.birim);
      i.setAttribute('data-ad-format', 'auto');
      i.setAttribute('data-full-width-responsive', 'true');
      i.setAttribute('data-tag-for-age-treatment', '1');
      k.appendChild(i);
      h.insertAdjacentElement(y.sonra ? 'afterend' : 'beforebegin', k);
      konan++;
    });
    if (!konan) return;
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = 1;
    for (var n = 0; n < konan; n++) window.adsbygoogle.push({});
    var b = document.createElement('script');
    b.async = true;
    b.crossOrigin = 'anonymous';
    b.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(yayinci);
    document.head.appendChild(b);
  }

  function sor() {
    var eski = document.querySelector('.kd-cerez');
    if (eski) eski.remove();
    stil();
    var p = document.createElement('div');
    p.className = 'kd-cerez';
    p.setAttribute('role', 'region');
    p.setAttribute('aria-label', 'Çerez izni');
    p.innerHTML = '<p>Bu sayfada Google reklamları gösterebilmemiz için reklam çerezlerine izin vermen gerekiyor. ' +
      'Reklamlar kişiye özel değildir. İzin vermezsen site aynı şekilde çalışır. ' +
      '<a href="/gizlilik.html#cerezler">Ayrıntılar</a></p>' +
      '<div><button type="button" data-c="hayir">İzin verme</button><button type="button" data-c="evet">İzin ver</button></div>';
    p.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      var once = al(IZIN);
      yaz(IZIN, c);
      p.remove();
      if (c === 'evet' && once !== 'evet') reklamlariKoy();
      else if (c === 'hayir' && once === 'evet') location.reload();   /* yüklenmiş betik ancak böyle gider */
    });
    document.body.appendChild(p);
  }

  R.acik = !!yayinci;
  R.izinSor = sor;                                                    /* gizlilik sayfasındaki düğme */

  function basla() {
    if (!yayinci || yasak() || !buSayfa().length) return;
    stil();
    var i = al(IZIN);
    if (i === 'evet') reklamlariKoy();
    else if (i !== 'hayir') sor();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
