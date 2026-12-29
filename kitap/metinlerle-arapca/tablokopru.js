/* =====================================================================
   METİNLERLE ARAPÇA → VEZİNLER TABLOSU                 (tablokopru.js)
   Geylani (29.12.2026): "muhadese.html den bi kelimeye bastın ordan
   kaliplartablosu.html açılıyor ya özellikle bundan bahsediyorum, bir de
   metinlerle arapça var".
   · «Kök» açıkken: kelimeye basınca çıkan kök penceresine (kitapzoom.js ›
     mcCicek) «Vezinler Tablosu» düğmesi konur.
   · «Kök» kapalıyken (öntanımlı): basılan kelimenin kökü biliniyorsa
     altta, kökün yazdığı aynı düğme çıkar; boş yere basınca gider.
   Tablo o kökle kendi sekmesinde öne gelir (sistem/sekme.js › vezKok),
   kitap olduğu yerde kalır.
   Ortak flipbook motoruna dokunmaz. İndirilen kitapta ve MEB kopyasında
   tablo olmadığı için çalışmaz.
   ===================================================================== */
(function () {
  'use strict';
  if (!/^https?:$/.test(location.protocol) || window.KITAP_MEB || !/\/kitap\/metinlerle-arapca\//.test(location.pathname)) return;
  var IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 14.7h18M9 4v16M15 4v16"/></svg>';
  var KOK = /^[\u0621-\u063A\u0641-\u064A]{3}$/;      /* haritada zamir ve edatlarda kök yerine açıklama yazar («İşaret: Bu») */
  function yazi(p, s) { var e = p.querySelector(s); return e ? e.textContent.trim() : ''; }
  function kokBul(p) {
    var k = yazi(p, '.mc-oz > b').replace(/[^\u0621-\u063A\u0641-\u064A]/g, '');      /* levha «كـ ـتـ ـب» → كتب */
    if (k) return k;
    var ar = yazi(p, '.mc-lk.akt .mc-lm > b') || yazi(p, '.mc-kart > b'), S = window.KITAP_SOZLUK || {};
    if (ar) for (var a in S) if (S[a] && S[a][2] === ar) return a;
    return '';
  }
  function dugme(k, sinif, yaz) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'vzt-tablo' + sinif; b.title = 'Bu kökü Vezinler Tablosu\'nda aç'; b.setAttribute('aria-label', b.title);
    b.innerHTML = IKON + '<span>Vezinler Tablosu</span>';
    if (yaz) { var h = document.createElement('b'); h.lang = 'ar'; h.dir = 'rtl'; h.textContent = k.split('').join(' '); b.appendChild(h); }
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      window.open(new URL('../../kaliplartablosu.html?kok=' + encodeURIComponent(k), location.href).href, 'kidefSarf');
    });
    ['pointerdown', 'touchstart'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    return b;
  }
  function koy(p) {
    if (p.querySelector('.vzt-tablo')) return;
    var k = kokBul(p), ust = p.querySelector('.mc-kust, .mc-lb'), b;
    if (!KOK.test(k)) return;
    b = dugme(k, ust ? ' vzt-ust' : '', false);
    if (ust) ust.insertBefore(b, ust.querySelector('.mc-tum') || ust.querySelector('.mc-kapat')); else p.appendChild(b);
  }
  /* --- «Kök» kapalıyken basılan kelime: kök haritası ilk basışta iner (motorun kullandığı dosya) */
  var HARITA = null, ELLE = null, SON = 0, alt = null;
  function sade(s) { return String(s || '').replace(/[^\u0621-\u063A\u0641-\u064A]/g, ''); }
  function haritaAl(f) {
    if (HARITA) { f(); return; }
    if (window.KIDEF_KOK_HARITA) { HARITA = window.KIDEF_KOK_HARITA; f(); return; }
    var s = document.createElement('script');
    s.src = 'kokharita.js'; s.onload = function () { HARITA = window.KIDEF_KOK_HARITA || {}; f(); };
    document.head.appendChild(s);
  }
  /* kitapta elle yazılmış kökler: [kelime, Türkçesi, sıra, kök] */
  function elleAl() {
    if (ELLE) return ELLE;
    ELLE = {};
    var S = (window.KITAP_SAYFALAR || {}).sayfa || {};
    Object.keys(S).forEach(function (n) { [].concat(S[n] || []).forEach(function (b) { ((b && b.c) || []).forEach(function (c) { ((c && c.w) || []).forEach(function (w) { if (typeof w[3] === 'string' && w[3]) ELLE[w[0]] = w[3].trim(); }); }); }); });
    return ELLE;
  }
  function kelimeKok(ar) {                             /* kitapzoom.js › mcKokBul ile aynı arama sırası */
    var e = elleAl()[ar], P = ar.split(/\s+/), yedek = '';
    if (e) return e === '-' ? '' : e;
    for (var i = 0; i < P.length; i++) {
      var s = sade(P[i]);
      if (s.length < 2) continue;
      var D = [s, s.replace(/^(وال|بال|فال|كال|لل|ال)/, ''), s.replace(/^[وفبلك]/, ''), s.replace(/^[وفبلك]?(ال)?/, '').replace(/(ي|ك|ه|ها|نا|كم|هم|ات|ون|ين|ة)$/, '')];
      for (var j = 0; j < D.length; j++) {
        var h = Object.prototype.hasOwnProperty.call(HARITA, D[j]) && HARITA[D[j]];
        if (!h) continue;
        if (/^[\u0621-\u064A]{3}$/.test(h[0])) return h[0];
        if (!yedek) yedek = h[0];
      }
    }
    return yedek;
  }
  function altSil() { SON++; if (alt) { alt.remove(); alt = null; } }
  document.addEventListener('click', function (e) {
    var t = e.target, w = t && t.closest ? t.closest('.hs-calisma .mc-w') : null, no;
    if (t && t.closest && t.closest('.vzt-tablo')) return;
    altSil();
    if (!w || w.closest('.mc-kok')) return;
    no = SON;
    haritaAl(function () {
      var b = w.querySelector('b'), k = b && no === SON ? kelimeKok(b.textContent.trim()) : '';
      if (KOK.test(k)) document.body.appendChild(alt = dugme(k, ' vzt-alt', true));
    });
  }, true);

  var st = document.createElement('style');
  st.textContent = '.vzt-tablo{position:fixed;right:18px;bottom:18px;z-index:4;margin:0;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px;border:0;border-radius:99em;background:#1F6FB8;color:#fff;font:700 clamp(14px,2.2vmin,20px)/1.1 "Poppins",system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(15,42,67,.4);-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '.vzt-tablo:hover{background:#17568F}.vzt-tablo:focus-visible{outline:3px solid #FFC107;outline-offset:2px}.vzt-tablo>b{font:700 1.35em/1.2 Arakom,"Noto Naskh Arabic",serif;padding-left:10px;border-left:1.5px solid rgba(255,255,255,.5)}.vzt-alt{z-index:60;bottom:76px;animation:vztGel .2s ease-out}@keyframes vztGel{from{opacity:0;translate:0 8px}}@media (prefers-reduced-motion:reduce){.vzt-alt{animation:none}}.vzt-tablo svg{width:22px;height:22px;flex:none}' +
    '#mcCicek .vzt-ust{position:static;flex:none;min-height:40px;box-shadow:none;font-size:15px}' +
    '#mcCicek .mc-lb .vzt-ust{margin-inline-start:auto}' +
    '@media (max-width:700px){#mcCicek .vzt-ust{width:44px;min-height:44px;padding:0;justify-content:center}#mcCicek .vzt-ust span{display:none}#mcCicek .vzt-ust~.mc-tum{padding:0 10px;font-size:13px}}' +
    '@media (orientation:portrait){.vzt-tablo:not(.vzt-ust){right:50%;transform:translateX(50%);bottom:26px;white-space:nowrap}.vzt-tablo.vzt-alt{bottom:122px}}';
  document.head.appendChild(st);
  new MutationObserver(function (L) {
    L.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.id === 'mcCicek') koy(n); }); });
  }).observe(document.body, { childList: true });
})();
