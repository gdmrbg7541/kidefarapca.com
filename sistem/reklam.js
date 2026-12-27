/* =====================================================================
   KİDEF · REKLAM ALANLARI                              (sistem/reklam.js)
   ---------------------------------------------------------------------
   23.12.2026 — Yönetici: "her türlü senaryo için hazırlayalım reklam
   olarak". Alanlar yönetici panelindeki «Site Erişim Kilidi»ne kendiliğinden
   uyar (sistem/kilit.js · ayarlar/site.kilit); ayar değişince açık sayfada da
   birkaç saniyede değişir:

     🌍 Açık               Google reklamı. Google hazır değilse ya da ziyaretçi
                           çereze izin vermediyse yerinde SPONSOR.
     🎓 Sadece Girişliler  yalnız SPONSOR: giriş ekranında ve girişten sonra
                           öğretmenin sayfalarında. Google burada istenmez:
                           giriş ekranı «içeriksiz ekran» sayılıyor, girişli
                           sayfaları da Google'ın tarayıcısı okuyamıyor.
     🔒 Sadece Yönetici    reklam yok.

   AÇMAK İÇİN (hepsi boşken bu dosya hiçbir şey göstermez)
     YAYINCI  AdSense kimliği ('ca-pub-…'); panelde «Otomatik reklamlar» KAPALI.
     YERLER   sayfa: dosya adı · sonra / once: alanın konacağı öğe ·
              birim: AdSense reklam biriminin numarası (boşsa orada Google yok).
     SPONSOR  gorsel: resim yolu · bag: https adresi · ad: firma adı ·
              bitis: 'YYYY-AA-GG' (son gün; geçince kendiliğinden kalkar).

   HİÇ ÇIKMAZ: çerçevede (tahta kabuğu, kitap içi etkinlik, canlı ders) ·
   öğrenci hesabında · sınıf ya da okul açıkken (?sinif= / ?okul=) · tam ekranda.
   Google betiği çerez izninden ÖNCE yüklenmez (KVKK). Ziyaretçilerin çoğu çocuk:
   Google'dan çocuk işaretiyle istenir (kişiye özel reklam kapalı).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefReklam) return;

  var YAYINCI = 'ca-pub-2902324820253079';
  var YERLER = [
    { sayfa: 'index.html', sonra: '#oyunlar', birim: '' },
    { sayfa: 'index.html', once: '#home-hub-section .site-footer', birim: '' },
    { sayfa: 'Dilbilgisi Konuları.html', sonra: '.topic-grid > :nth-child(10)', birim: '' },
    { sayfa: 'Dilbilgisi Konuları.html', sonra: '.topic-grid', birim: '' }
  ];
  var SPONSOR = { gorsel: '', bag: '', ad: '', bitis: '' };
  var IZIN = 'kidefReklamIzin';          /* localStorage: 'evet' | 'hayir' */

  var R = window.KidefReklam = {};
  var ayar = window.KIDEF_REKLAM_DENEME || {};      /* yalnız deneme doldurur */
  var yayinci = ayar.yayinci || YAYINCI, yerler = ayar.yerler || YERLER, sponsor = ayar.sponsor || SPONSOR;

  function al(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  function ogrenci() {
    try { if (typeof appState !== 'undefined' && appState && appState.userRole === 'student') return true; } catch (e) { }
    try { var d = JSON.parse(al('kidefDestekDurum') || 'null'); return !!(d && d.rol === 'student'); } catch (e) { return false; }
  }
  function yasak() {
    try { if (window.KIDEF_UYGULAMA || window.top.KIDEF_UYGULAMA) return true; } catch (e) { }      /* AdSense uygulama içinde gösterilemez */
    try { if (window.top !== window.self && !window.__kidefSekme) return true; } catch (e) { return true; }
    return /[?&](sinif|sube|okul|oda|canli)=/.test(location.search) || !!document.fullscreenElement || ogrenci();
  }
  function sayfaAdi() {
    var y = location.pathname;
    try { y = decodeURIComponent(y); } catch (e) { }
    return (y.split('/').pop() || 'index.html').normalize('NFC');
  }
  function buSayfa() {
    var ad = sayfaAdi();
    return yerler.filter(function (y) { return y.sayfa === ad; });
  }
  /* 'acik' | 'girisli' | 'yonetici'; henüz bilinmiyorsa '' (reklam bekler) */
  function kilit() {
    try { if (window.SiteKilit && SiteKilit.durum) return SiteKilit.durum; } catch (e) { }
    return al('siteKilitSon') || '';
  }
  function sponsorVar() {
    if (!sponsor.gorsel || !/^https:\/\//.test(sponsor.bag || '')) return false;
    return !sponsor.bitis || new Date() < new Date(sponsor.bitis + 'T23:59:59');
  }
  function gorunur(e) { return !!(e && e.offsetWidth); }

  function stil() {
    if (document.getElementById('kdReklamStil')) return;
    var s = document.createElement('style');
    s.id = 'kdReklamStil';
    s.textContent =
      '.kd-reklam{display:block;grid-column:1/-1;width:100%;max-width:970px;min-height:110px;margin:24px auto;text-align:center;clear:both}' +
      '.kd-reklam small{display:block;font-size:12px;color:#64748b;margin-bottom:4px}' +
      '.kd-sponsor{min-height:0}.kd-sponsor a{display:inline-block;max-width:100%}' +
      '.kd-sponsor img{display:block;max-width:100%;max-height:160px;height:auto;border-radius:12px}' +
      '#login-modal .kd-sponsor{margin:16px auto 0;max-width:760px}#login-modal .kd-sponsor img{max-height:100px}' +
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

  function kutu(sinif) {
    var k = document.createElement('aside');
    k.className = 'kd-reklam ' + sinif;
    k.setAttribute('aria-label', 'Reklam');
    k.innerHTML = '<small>Reklam</small>';
    return k;
  }
  function sponsorKutu() {
    var k = kutu('kd-sponsor'), a = document.createElement('a'), g = document.createElement('img');
    a.href = sponsor.bag; a.target = '_blank'; a.rel = 'sponsored noopener';
    g.src = sponsor.gorsel; g.alt = sponsor.ad || 'Sponsor';
    a.appendChild(g); k.appendChild(a);
    return k;
  }
  function googleKutu(birim) {
    var k = kutu('kd-google'), i = document.createElement('ins');
    i.className = 'adsbygoogle';
    i.style.display = 'block';
    i.setAttribute('data-ad-client', yayinci);
    i.setAttribute('data-ad-slot', birim);
    i.setAttribute('data-ad-format', 'auto');
    i.setAttribute('data-full-width-responsive', 'true');
    i.setAttribute('data-tag-for-age-treatment', '1');
    k.appendChild(i);
    return k;
  }
  function googleBetik() {
    if (document.getElementById('kdAdsense')) return;
    var b = document.createElement('script');
    b.id = 'kdAdsense';
    b.async = true;
    b.crossOrigin = 'anonymous';
    b.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(yayinci);
    document.head.appendChild(b);
  }

  /* Bir alanda ne duracak: 'google' | 'sponsor' | '' */
  function tur(y, k) {
    if (k === 'acik' && yayinci && y.birim && al(IZIN) === 'evet') return 'google';
    return (k === 'acik' || k === 'girisli') && sponsorVar() ? 'sponsor' : '';
  }
  function yerlestir(y, t, h) {
    if (y._k && (y._t !== t || !y._k.isConnected)) { y._k.remove(); y._k = null; }
    y._t = t;
    if (!t || y._k || !gorunur(h)) return;
    y._k = t === 'google' ? googleKutu(y.birim) : sponsorKutu();
    if (y.ic) h.appendChild(y._k);
    else h.insertAdjacentElement(y.sonra ? 'afterend' : 'beforebegin', y._k);
    if (t === 'google') {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.requestNonPersonalizedAds = 1;
      window.adsbygoogle.push({});
      googleBetik();
    }
  }

  /* GİRİŞ EKRANI: yalnız site kilitliyken kendiliğinden açılan ekranda; açık
     sitedeki giriş penceresi açılır pencere olduğu için boş kalır. */
  var GIRIS = { ic: 1 };
  function tazele() {
    var k = kilit(), yok = yasak(), L = buSayfa();
    L.forEach(function (y) {
      var h = document.querySelector(y.sonra || y.once);
      yerlestir(y, yok ? '' : tur(y, k), h);
    });
    if (sayfaAdi() === 'index.html') {
      var m = document.querySelector('#login-modal .modal-content');
      yerlestir(GIRIS, !yok && k === 'girisli' && gorunur(m) && sponsorVar() ? 'sponsor' : '', m);
    }
    var sorulsun = !yok && k === 'acik' && yayinci && !al(IZIN) && L.some(function (y) { return y.birim; });
    var p = document.querySelector('.kd-cerez');
    if (sorulsun && !p) sor();
    else if (!sorulsun && p && !p._elle) p.remove();
  }

  function sor(elle) {
    var eski = document.querySelector('.kd-cerez');
    if (eski) eski.remove();
    stil();
    var p = document.createElement('div');
    p.className = 'kd-cerez';
    p._elle = !!elle;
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
      if (c === 'hayir' && once === 'evet') location.reload();        /* yüklenmiş betik ancak böyle gider */
      else tazele();
    });
    document.body.appendChild(p);
  }

  R.acik = !!yayinci;
  R.izinSor = function () { sor(true); };                                                   /* gizlilik sayfasındaki düğme */

  function basla() {
    if (!yayinci && !sponsor.gorsel) return;
    try { if (window.top !== window.self && !window.__kidefSekme) return; } catch (e) { return; }
    if (!buSayfa().length) return;
    stil();
    tazele();
    setInterval(tazele, 2000);              /* kilit, giriş/çıkış ve ekran değişimi */
    document.addEventListener('fullscreenchange', tazele);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
