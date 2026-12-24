/* =====================================================================
   KİDEF · YENİ SEKME ve kategori listeleri          (sistem/yenisekme.js)
   ---------------------------------------------------------------------
                                                            23.12.2026
   Öğretmen: "yeni sekmeye basınca ızgara şeklinde svg ler büyük yazılar
   küçük olsun, dikey ve yataya göre yap".
     «+»          bütün yerler tek ızgarada: büyük simge, altında küçük ad
     ?g=oyunlar   bir kategorinin kartları (oyunlar, kitaplar, temel-beceriler…)
   İki yerde çizilir: ana sayfaya gömülü (gölge kök, sistem/sekme.js › gomuAc)
   ve kendi sayfasında (yenisekme.html; kumandada). Yerlerin simge ve
   renkleri sistem/sekme.js › YER, kartlar ana sayfadaki bölümlerden.
   24.12.2026 (Geylani): "svg ler site anasayfada nasılsa yeni sekme
   menüsünde de aynı olsun, animasyonları da olsun". Çizimler ana sayfanın
   kendi kartlarından ve kategori başlıklarından alınır (evCizimi), hareket
   kuralları da onun stillerinden toplanır (hareketTopla): orada değişen
   burada da değişir.
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefYeniSekme) return;
  var C = window.KidefSekmeCekirdek;

  function kd(k, tr) { try { var m = window.KidefDil && window.KidefDil.metin ? window.KidefDil.metin(k, tr) : tr; return m == null ? tr : m; } catch (e) { return tr; } }
  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function svg(ic) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; }
  var EV = svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5V14h4v5.5"/>'), GERI = svg('<path d="m15 5-7 7 7 7"/>'), KITAPLIK = svg('<path d="M12 6.5C9.5 4.8 6.5 4.5 3 5v13.5c3.5-.5 6.5-.2 9 1.5 2.5-1.7 5.5-2 9-1.5V5c-3.5-.5-6.5-.2-9 1.5ZM12 6.5V20"/>'), DEGER = svg('<path d="M20 14.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 10.5Z"/><path d="m17 4 .7 1.8L19.5 6.5l-1.8.7L17 9l-.7-1.8L14.5 6.5l1.8-.7z"/>');

  /* ana sayfadaki bölümler: [section kimliği, yedek ad, renk, simge (sistem/sekme.js'te yeri yoksa)] */
  var BOLUM = [
    ['temel-beceriler', 'Alan Becerileri & Dilbilgisi', '#7C3AED'],
    ['oyunlar', 'Oyunlar', '#5A50E0'],
    ['etkilesimli-kitaplar', 'Etkileşimli Kitaplar', '#2E86DE', KITAPLIK],
    ['sinifici-materyaller', 'Sınıfiçi Materyaller', '#C2255C'],
    ['degerler-egitimi', 'Değerler Eğitimi', '#2B8A3E', DEGER]
  ];
  /* ders kitapları: ana sayfadaki DERS_BASKILARI ile aynı liste (yeni baskı eklenince buraya da bir satır) */
  var KITAP = [
    ['5-sinif-2026-2027', '5. sınıf', '2026-2027'], ['5-sinif-2025-2026', '5. sınıf', '2025-2026'], ['5-sinif-2024-2025', '5. sınıf', '2024-2025'],
    ['6-sinif-2026-2027', '6. sınıf', '2026-2027'],
    ['7-sinif-devlet-2026-2027', '7. sınıf', 'Devlet 2026-27'], ['7-sinif-2026-2027', '7. sınıf', 'Mektep 2025-26'], ['7-sinif-mektep-2024-2025', '7. sınıf', 'Mektep 2024-25'],
    ['8-sinif-2026-2027', '8. sınıf', '2026-2027'], ['9-sinif-2026-2027', '9. sınıf', '2026-2027'],
    ['10-sinif-2026-2027', '10. sınıf', 'Maarif 2026-27'], ['10-sinif-secmeli', '10. sınıf', 'Seçmeli']
  ];
  var OYUN_RENK = { mor: '#5A50E0', yesil: '#16A085', sarf: '#334155', mavi: '#2E86DE', turunc: '#E8590C', camgob: '#0B7285', kirmiz: '#C92A2A' };

  /* ana sayfada kartı ya da başlığı olmayan yerler (aynı tarzda; Sınıflarım = bölüm başlığındaki okul, bayrağı dalgalanır) */
  var OZEL = {
    ana: '<svg viewBox="0 0 64 64" class="kg" aria-hidden="true"><circle class="kga-duman" cx="47" cy="12" r="3.4" fill="#cfd8e3"/><circle class="kga-duman g2x" cx="49" cy="10" r="4" fill="#dde5ee"/><rect x="43" y="14" width="7" height="13" rx="1.6" fill="#8f9aa8"/><path d="M13 30v23a3 3 0 0 0 3 3h32a3 3 0 0 0 3-3V30L32 13Z" fill="#fff" stroke="#16A085" stroke-width="2.6" stroke-linejoin="round"/><path d="M6 33 32 9l26 24" fill="none" stroke="#E8590C" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="26" y="37" width="12" height="19" rx="2" fill="#F39C12"/><circle cx="35" cy="47" r="1.3" fill="#fff"/><g fill="#CFE7F5" stroke="#8FB8D4" stroke-width="1.4"><rect x="17" y="35" width="6" height="7" rx="1.2"/><rect x="41" y="35" width="6" height="7" rx="1.2"/></g></svg>',
    okul: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6V.2" stroke="#7f8c8d" stroke-width=".7"/><path class="yt-bayrak" d="M12.2.3h4.4l-1 1.3 1 1.3h-4.4z" fill="#e74c3c"/><path d="M12 3.2l9.4 4.6v1.4H2.6V7.8z" fill="#C8372B"/><path d="M4.4 9.2h15.2v12.6H4.4z" fill="#ecf0f1" stroke="#90A4AE" stroke-width=".9"/><rect x="10.2" y="14.8" width="3.6" height="7" fill="#8d6e63"/><g fill="#3498db"><rect x="6" y="11.8" width="3" height="3" rx=".5"/><rect x="15" y="11.8" width="3" height="3" rx=".5"/><rect x="6" y="16.8" width="3" height="3" rx=".5"/><rect x="15" y="16.8" width="3" height="3" rx=".5"/></g></svg>',
    defter: '<svg viewBox="0 0 64 64" class="kg" aria-hidden="true"><path d="M32 17C25 12 15 11 6 13v36c9-2 19-1 26 4 7-5 17-6 26-4V13c-9-2-19-1-26 4Z" fill="#fff" stroke="#C0392B" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 17v36" stroke="#C0392B" stroke-width="2"/><g stroke="#F3C6C1" stroke-width="2" stroke-linecap="round"><path d="M12 22c5-.6 10 0 14 1.6M12 30c5-.6 10 0 14 1.6M12 38c5-.6 10 0 14 1.6"/></g><path class="yt-yazi" d="M54 25c-3-5-5 3-8 0s-5-3-8 1M53 35c-3-4-5 2-7 0s-5-2-8 1" fill="none" stroke="#0f2a43" stroke-width="2.2" stroke-linecap="round"/><g class="yt-kalem"><path d="m52 32 6 6-15 15-8 2 2-8Z" fill="#F39C12" stroke="#B9770E" stroke-width="1.8" stroke-linejoin="round"/><path d="m35 55 2-8 6 6Z" fill="#FCE5C2"/></g></svg>',
    kitaplar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="yt-kt1" x="3.2" y="6.4" width="4" height="14.4" rx="1" fill="#e74c3c"/><rect class="yt-kt2" x="8" y="4.6" width="4" height="16.2" rx="1" fill="#3498db"/><rect class="yt-kt3" x="12.8" y="7.4" width="4" height="13.4" rx="1" fill="#27ae60"/><path d="M17.6 9l4.6 1.4-3 10.4-4.6-1.4z" fill="#f39c12"/></svg>'
  };
  function temizSvg(v) {
    v = v.cloneNode(true);
    [].forEach.call(v.querySelectorAll('script,foreignObject'), function (x) { x.remove(); });
    return v.outerHTML;
  }
  /* bir yerin ana sayfadaki çizimi: kategori → başlığındaki, sayfa → kartındaki; yoksa '' */
  function evCizimi(d, u) {
    var m = /[?]g=([a-z-]+)/.exec(u), yol = u.split(/[?#]/)[0], v = null;
    if (m && OZEL[m[1]]) return OZEL[m[1]];
    if (/okul=1/.test(u)) return OZEL.okul;
    if (yol === 'defter.html') return OZEL.defter;
    if (m) { m = d.getElementById(m[1]); v = m && m.querySelector('h2 svg.kbas'); }
    else if (/sunumlar\.html$/.test(yol)) v = d.querySelector('#sunumSatir .sk-on svg');
    else [].some.call(d.querySelectorAll('a.game-card[href]'), function (a) { return a.getAttribute('href').split(/[?#]/)[0] === yol && (v = a.querySelector('.default-game-emoji svg')); });
    return v ? temizSvg(v) : '';
  }
  /* HAREKETLER: çizimlerde geçen sınıfların (kga-, kb-, spa-, skp-…) kuralları ve @keyframes'leri. sayfalar = CSSStyleSheet listesi */
  function hareketTopla(sayfalar, cizim) {
    var ad = {}, kare = {}, css = '', gerek = {};
    cizim.replace(/class="([^"]+)"/g, function (_, c) { c.split(/\s+/).forEach(function (x) { if (/^(kga?|kb|spa|skp|mgz)(-|$)/.test(x)) ad[x] = 1; }); });
    function uyar(p) { return /\[class[\^*]=" ?(kga|kb)-/.test(p) || (p.match(/\.[\w-]+/g) || []).some(function (x) { return ad[x.slice(1)]; }); }
    function gez(kural) {
      var h = '';
      [].forEach.call(kural, function (r) {
        if (r.type === 7) { kare[r.name] = r.cssText; return; }
        if (r.type === 4) { var ic = gez(r.cssRules); if (ic) h += '@media ' + r.media.mediaText + '{' + ic + '}'; return; }
        if (r.type !== 1) return;
        var p = r.selectorText.split(/,(?![^(]*\))/).filter(uyar).map(function (x) { return x.trim().replace(/^html\.dusuk-guc /, '.dusuk-guc ').replace(/^#sunumSatir /, ''); });
        if (p.length) h += p.join(',') + '{' + r.style.cssText + '}';
      });
      return h;
    }
    [].forEach.call(sayfalar, function (s) { var k = null; try { k = s.cssRules; } catch (e) { } if (k) css += gez(k); });
    Object.keys(kare).forEach(function (k) { if (new RegExp('[\\s:,]' + k + '(?![\\w-])').test(css)) gerek[k] = 1; });
    return Object.keys(gerek).map(function (k) { return kare[k]; }).join('') + css;
  }

  /* kart: k = { u, ad, alt, ic (svg), renk, res (kapak) } */
  function karo(k) {
    return '<a class="yt-k' + (k.res ? ' kapak' : '') + '" href="' + kac(k.u) + '"' + (k.renk ? ' style="--r:' + k.renk + (k.kart === 2 ? '24' : '') + '"' : '') + '>' +
      (k.res ? '<img src="' + kac(k.res) + '" alt="" loading="lazy">' : '<i' + (k.kart ? ' class="kart' + (k.kart === 2 ? ' ton' : k.renk ? ' dolu' : '') + '"' : '') + '>' + k.ic + '</i>') +
      '<span dir="auto">' + kac(k.ad) + (k.alt ? '<small>' + kac(k.alt) + '</small>' : '') + '</span></a>';
  }
  function kartTopla(d) {
    function yazi(e) {
      var k = e && (e.getAttribute('data-i18n') ? e : e.querySelector('[data-i18n]')), t = e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
      return k ? kd(k.getAttribute('data-i18n'), t) || t : t;
    }
    return BOLUM.map(function (b) {
      var s = d.getElementById(b[0]), gor = {};
      if (!s || (window.KidefDil && document.documentElement.getAttribute('data-kd-tr') === '0' && s.hasAttribute('data-kd-yalniz-tr'))) return null;
      var K = [].map.call(s.querySelectorAll('a.game-card[href],a[href^="kitap/kidef-arapca"]'), function (a) {
        var u = a.getAttribute('href'), h = a.querySelector('h3,h4');
        if (/^(https?:|mailto:|#|javascript:)/i.test(u) || gor[u.split(/[?#]/)[0]]) return null;
        if (a.closest('[data-kd-yalniz-tr]') && document.documentElement.getAttribute('data-kd-tr') === '0') return null;
        var ad = yazi(h).replace(/\s*📖\s*/, '');
        if (/^kitap\/kidef-arapca/.test(u)) ad = 'Kidef Arapça';
        if (!ad) return null;
        gor[u.split(/[?#]/)[0]] = 1;
        var v = a.querySelector('svg'), m = /oyun-(mor|yesil|sarf|mavi|turunc|camgob|kirmiz)/.exec(a.className);
        return { u: u, ad: ad, ic: v ? temizSvg(v) : KITAPLIK, renk: m ? OYUN_RENK[m[1]] : v ? '' : b[2], kart: !!v };
      }).filter(Boolean);
      if (b[0] === 'etkilesimli-kitaplar') K.forEach(function (k) { if (/^kitap\/kidef-arapca/.test(k.u)) k.res = 'kitap/kidef-arapca-2-baski/kapak.webp'; });
      var bas = s.querySelector('h2 [data-i18n], h2[data-i18n]');
      return K.length ? { id: b[0], ad: (bas && kd(bas.getAttribute('data-i18n'), b[1])) || b[1], kart: K } : null;
    }).filter(Boolean);
  }

  /* KUR: kok = içinde #ytBaslik ve #ytListe olan belge ya da gölge kök; sorgu = «?g=oyunlar»; g = ana sayfaya gömülü.
     Dönen: { tazele, git(sorgu) } */
  function kur(kok, sorgu, g) {
    var LISTE = kok.getElementById('ytListe'), BAS = kok.getElementById('ytBaslik'), SITE = null, EVDE = null, TEK = '', imza = null, HRK = null;
    function oku() { TEK = (/[?&]g=([a-z-]+)/.exec(sorgu) || [])[1] || ''; }
    function trDisi() { return document.documentElement.getAttribute('data-kd-tr') === '0'; }
    function bolumAd(b) { var s = (SITE || []).filter(function (x) { return x.id === b[0]; })[0]; return s ? s.ad : b[1]; }
    /* d: ana sayfanın belgesi, sayfalar: onun stilleri */
    function evdenAl(d, sayfalar) {
      SITE = kartTopla(d); EVDE = d;
      if (HRK) return;
      var c = C.YER.map(function (y) { return evCizimi(d, y[0]); }).concat(BOLUM.map(function (b) { return evCizimi(d, '?g=' + b[0]); }), SITE.map(function (b) { return b.kart.map(function (k) { return k.ic; }).join(''); }), OZEL.ana).join('');
      HRK = document.createElement('style');
      HRK.textContent = hareketTopla(sayfalar, c);
      (kok.head || kok).appendChild(HRK);
    }
    function ev(k, no) {
      var c = EVDE && (k.u === 'index.html' ? OZEL.ana : evCizimi(EVDE, k.u));
      if (c) { k.ic = no > 1 ? c.replace('#C8372B', C.kurumRenk(no)) : c; k.kart = 2; }
      return k;
    }
    function hepsi() {
      var var_ = {}, l = [ev({ u: 'index.html', ad: kd('nav.anasayfa', 'Ana sayfa'), ic: EV, renk: '#0f2a43' })];
      C.YER.forEach(function (y) {
        if (/okul=1/.test(y[0]) && C.ogrenciMi()) return;
        if (/g=kitaplar|sunumlar/.test(y[0]) && trDisi()) return;
        var m = /[?]g=([a-z-]+)/.exec(y[0]);
        if (m) var_[m[1]] = 1;
        var K = y === C.YER[0] && C.kurumlar();
        if (K && K.l.length) { K.l.forEach(function (k, i) { l.push(ev({ u: C.kurumYolu(k, i), ad: k.ad, ic: C.yerSim(C.kurumYolu(k, i), i + 1), renk: C.kurumRenk(i + 1) }, i + 1)); }); return; }      /* her kuruma bir Sınıflarım */
        l.push(ev({ u: y[0], ad: kd(y[2], y[1]), ic: svg(y[3]), renk: y === C.YER[0] ? C.kurumRenk(1) : y[4] }));
      });
      BOLUM.forEach(function (b) {
        if (!var_[b[0]] && (SITE || []).some(function (x) { return x.id === b[0]; })) l.push(ev({ u: 'yenisekme.html?g=' + b[0], ad: bolumAd(b), ic: b[3], renk: b[2] }));
      });
      return l;
    }
    function ciz() {
      var ad = kd('ks.yeni', 'Yeni sekme'), l;
      if (TEK === 'kitaplar') {
        ad = kd('yt.kitaplar', 'Ders Kitapları');
        l = KITAP.map(function (k) { return { u: 'kitap/' + k[0] + '/index.html', ad: k[1], alt: k[2], res: 'kitap/' + k[0] + '/kapak.webp' }; });
      } else if (TEK) {
        BOLUM.forEach(function (b) { if (b[0] === TEK) ad = bolumAd(b); });
        l = [].concat.apply([], (SITE || []).filter(function (b) { return b.id === TEK; }).map(function (b) { return b.kart; }));
      } else l = hepsi();
      var h = '<div class="yt-iz' + (SITE ? '' : ' bekle') + (document.documentElement.classList.contains('dusuk-guc') ? ' dusuk-guc' : '') + (TEK ? ' tek' : '') + (TEK === 'kitaplar' ? ' kitap' : '') + '">' + l.map(karo).join('') + '</div>';
      if (!g) document.title = ad;
      if (h + ad === imza) return;
      imza = h + ad;
      BAS.innerHTML = (TEK ? '<a class="yt-geri" href="yenisekme.html" aria-label="' + kac(kd('ks.yeni', 'Yeni sekme')) + '">' + GERI + '</a>' : '') + '<span dir="auto">' + kac(ad) + '</span>';
      BAS.className = TEK ? '' : 'gizli';
      LISTE.innerHTML = h;
      LISTE.setAttribute('aria-busy', String(!SITE));
    }
    oku();
    if (g) {
      var tazele = function () { evdenAl(document, document.styleSheets); ciz(); };
      tazele();
      document.addEventListener('kidef:dil', tazele);
      return { tazele: tazele, git: function (s) { sorgu = s; oku(); tazele(); } };
    }
    ciz();
    fetch('index.html').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), l = d.querySelector('link[href^="index.css"]');
      return (l ? fetch(l.getAttribute('href')).then(function (r) { return r.ok ? r.text() : ''; }, function () { return ''; }) : Promise.resolve('')).then(function (c) {
        /* ana sayfanın stilleri bu sayfaya uygulanmaz (media), yalnız kuralları okunur */
        var S = [c].concat([].map.call(d.querySelectorAll('style'), function (x) { return x.textContent; })).map(function (x) {
          var y = document.createElement('style'); y.media = 'not all'; y.textContent = x; document.head.appendChild(y); return y;
        });
        function topla() { evdenAl(d, S.map(function (y) { return y.sheet; })); ciz(); }
        topla();
        S.forEach(function (y) { y.remove(); });
        document.addEventListener('kidef:dil', topla);
      });
    }).catch(function () {                                      /* bağlantı yok: bölümler ana sayfadaki yerlerine gider */
      EVDE = null; SITE = BOLUM.map(function (b) { return { id: b[0], ad: b[1], kart: [{ u: 'index.html#' + b[0], ad: b[1], ic: b[3] || EV, renk: b[2] }] }; });
      ciz();
    });
  }

  window.KidefYeniSekme = { kur: kur };
  if (!document.getElementById('ytListe')) return;                              /* ana sayfa: sistem/sekme.js kurar */
  if (/[?&]g=siniflar(&|$)/.test(location.search)) { location.replace('index.html?okul=1'); return; }      /* ilk günkü Sınıflarım adresi: artık okul binası */
  /* kumandada «+» › Defter: açık sınıfın defteri (sistem/tahta.js › skDefterAc) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !C.defterMi(a.href)) return;
    try { if (window.parent !== window && window.parent.KidefTahta && window.parent.KidefTahta.defterAc()) e.preventDefault(); } catch (x) { }
  }, true);
  kur(document, location.search, false);
})();
