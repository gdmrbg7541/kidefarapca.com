/* =====================================================================
   KİDEF · YENİ SEKME ve SINIFLARIM sayfası          (sistem/yenisekme.js)
   ---------------------------------------------------------------------
                                                            23.12.2026
   Bkz. yenisekme.html. Bölümler ana sayfadaki kartlardan, sınıflar
   Sınıflarım'ın verisinden okunur; burada hiçbir şey yazılmaz.
     Sınıflar: bu tarayıcıdaki kopya (schoolData + kidefSiniflarimSahip);
     kopya bu hesabın değilse hesaptaki kullanicilar/{uid}.userData.
     Öğrencide sınıf listesi hiç görünmez.
   Açık bölümler cihazda hatırlanır (kidefYeniSekme).
   ===================================================================== */
(function () {
  'use strict';
  var AYAR = {
    apiKey: 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w', authDomain: 'kidefarapca-98f9c.firebaseapp.com', projectId: 'kidefarapca-98f9c',
    storageBucket: 'kidefarapca-98f9c.firebasestorage.app', messagingSenderId: '503317118211', appId: '1:503317118211:web:a9c8cf15b854597e0b3d36'
  };
  var SINIF_SEKMESI = /[?&]g=siniflar(&|$)/.test(location.search);
  var TEK = (/[?&]g=([a-z-]+)/.exec(location.search) || [])[1] || '';                 /* yalnız bir bölüm: ?g=oyunlar */
  var LISTE = document.getElementById('ytListe'), DURUM = document.getElementById('ytDurum');

  function kd(k, tr) { try { var m = window.KidefDil && window.KidefDil.metin ? window.KidefDil.metin(k, tr) : tr; return m == null ? tr : m; } catch (e) { return tr; } }
  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function yerelAl(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function svg(ic) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; }
  var SIM = {
    ev: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5V14h4v5.5"/>'),
    sinif: svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.4-3.6 2.8-5.4 6-5.4s5.6 1.8 6 5.4"/><path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14c2.1.7 3.3 2.4 3.5 5"/>'),
    okul: svg('<path d="M4 20V9.5L12 5l8 4.5V20M2.5 20h19"/><path d="M12 5V2.5h4M10 20v-5h4v5M7.5 12.5h.01M16.5 12.5h.01"/>'),
    harf: svg('<path d="M4 18 9 6l5 12M5.7 14h6.6"/><path d="M17 11.5c0-1.5 3.5-1.5 3.5.5V18m0-3.5c-4 0-4.5 3.5-2 3.5 1 0 2-.7 2-1.7"/>'),
    sunum: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M10 7.5v5l4-2.5z"/>'),
    oyun: svg('<path d="M7.5 7h9a5 5 0 0 1 5 5.3c-.2 3-1.2 5.2-3 5.2-1.7 0-2-2-3.5-2H9c-1.5 0-1.8 2-3.5 2-1.8 0-2.8-2.2-3-5.2A5 5 0 0 1 7.5 7Z"/><path d="M8 10v3.5M6.2 11.7h3.6M15.5 11h.01M17.5 13h.01"/>'),
    kitap: svg('<path d="M12 6.5C9.5 4.8 6.5 4.5 3 5v13.5c3.5-.5 6.5-.2 9 1.5 2.5-1.7 5.5-2 9-1.5V5c-3.5-.5-6.5-.2-9 1.5ZM12 6.5V20"/>'),
    ders: svg('<path d="M5 4.5A2 2 0 0 1 7 3h12v15H7a2 2 0 0 0-2 2V4.5ZM5 20a1.5 1.5 0 0 0 1.5 1.5H19V18"/><path d="M9 7.5h6"/>'),
    materyal: svg('<path d="m14 4 6 6L9 21H3v-6L14 4ZM11.5 6.5l6 6"/>'),
    deger: svg('<path d="M20 14.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 10.5Z"/><path d="m17 4 .7 1.8L19.5 6.5l-1.8.7L17 9l-.7-1.8L14.5 6.5l1.8-.7z"/>'),
    ok: '<svg class="yt-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  /* ana sayfadaki bölümler: [section kimliği, simge, renk, yedek ad] */
  var BOLUM = [
    ['temel-beceriler', 'harf', '#7C3AED', 'Alan Becerileri & Dilbilgisi'],
    ['oyunlar', 'oyun', '#E8590C', 'Oyunlar'],
    ['etkilesimli-kitaplar', 'kitap', '#2E86DE', 'Etkileşimli Kitaplar'],
    ['sinifici-materyaller', 'materyal', '#C2255C', 'Sınıfiçi Materyaller'],
    ['degerler-egitimi', 'deger', '#2B8A3E', 'Değerler Eğitimi']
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
  var SINIF_RENK = ['#0E7C66', '#1F6FB8', '#6D3FC0', '#B4480B', '#B0235A', '#2B7A3B'];

  /* ------------------------------------------------------- akordiyon */
  var ACIK = yerelAl('kidefYeniSekme') || {};
  function acikMi(id, once) { return TEK === id ? true : typeof ACIK[id] === 'boolean' ? ACIK[id] : !!once; }
  function bolum(id, simge, renk, ad, alt, ic, once) {
    var a = acikMi(id, once), g = 'yt-' + id.replace(/[^A-Za-z0-9_-]/g, '_');
    return '<section class="yt-b' + (a ? ' acik' : '') + '" data-id="' + kac(id) + '" style="--r:' + renk + '">' +
      '<button type="button" class="yt-bas" aria-expanded="' + a + '" aria-controls="' + g + '"><span class="yt-ik">' + SIM[simge] + '</span>' +
      '<span class="yt-bad"><b dir="auto">' + kac(ad) + '</b>' + (alt ? '<small dir="auto">' + kac(alt) + '</small>' : '') + '</span>' + SIM.ok + '</button>' +
      '<div class="yt-govde" id="' + g + '"><div>' + ic + '</div></div></section>';
  }
  LISTE.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button.yt-bas') : null;
    if (!b) return;
    var s = b.parentNode, a = !s.classList.contains('acik');
    s.classList.toggle('acik', a); b.setAttribute('aria-expanded', a);
    ACIK[s.getAttribute('data-id')] = a;
    try { localStorage.setItem('kidefYeniSekme', JSON.stringify(ACIK)); } catch (x) { }
  });

  /* ------------------------------------------------------- sınıflar */
  var OKUL = null, OKUL_BEKLE = true, KIM = null;               /* KIM: {uid} · false = oturum yok · null = henüz belli değil */
  function ogrenciMi() {
    var d = yerelAl('kidefDestekDurum');
    return !!(d && (d.rol === 'student' || d.rol === 'parent') && (!KIM || KIM.uid === d.uid));
  }
  function gecerli(v) { return v && typeof v === 'object' && v.levels && typeof v.levels === 'object' ? v : null; }
  function okulYerel() {
    var s = yerelAl('kidefSiniflarimSahip');
    if (!s || !s.u || ogrenciMi() || (KIM && KIM.uid !== s.u)) return null;
    return gecerli(yerelAl('schoolData'));
  }
  /* kurum → seviye → şube; sıra Sınıflarım'daki gibi */
  function okulDuzen(v) {
    var lv = v.levels, kur = (v.kurumlar && typeof v.kurumlar === 'object') ? v.kurumlar : {}, sira = Array.isArray(v.levelOrder) ? v.levelOrder.slice() : [], kg = {};
    Object.keys(lv).forEach(function (id) { if (sira.indexOf(id) < 0) sira.push(id); });
    sira.forEach(function (lId, i) {
      var l = lv[lId];
      if (sira.indexOf(lId) !== i || !l || typeof l !== 'object') return;
      var S = [], c = (l.classes && typeof l.classes === 'object') ? l.classes : {};
      Object.keys(c).forEach(function (cId) {
        if (!c[cId] || typeof c[cId] !== 'object') return;
        var o = c[cId].students, n = Array.isArray(o) ? o.length : (o && typeof o === 'object' ? Object.keys(o).length : 0);
        S.push({ l: lId, c: cId, ad: String(c[cId].name || l.name || '—'), n: n });
      });
      if (!S.length) return;
      var k = l.kurumId && kur[l.kurumId] ? l.kurumId : '';
      (kg[k] = kg[k] || []).push({ id: lId, ad: String(l.name || ''), s: S });
    });
    return Object.keys(kur).concat(['']).filter(function (k) { return kg[k]; }).map(function (k) {
      return { id: k, ad: k ? String(kur[k].name || 'Kurum') : '', sev: kg[k] };
    });
  }
  function sinifKart(s, i) {
    return '<a class="yt-s" style="--r:' + SINIF_RENK[i % SINIF_RENK.length] + '" href="index.html?sinif=' + encodeURIComponent(s.l) + '&amp;sube=' + encodeURIComponent(s.c) + '"' +
      (SINIF_SEKMESI ? ' target="_blank" rel="opener"' : '') + '><b dir="auto">' + kac(s.ad) + '</b>' +
      (s.n ? '<small>' + kac(s.n + ' ' + kd('yt.ogrenci', 'öğrenci')) + '</small>' : '') + '</a>';
  }
  function izgara(S, i) { return '<div class="yt-izgara sinif">' + S.map(function (s) { return sinifKart(s, i); }).join('') + '</div>'; }
  function say(S) { return S + ' ' + kd('yt.sinif', 'sınıf'); }
  function sevIc(sev, r0) {
    return sev.map(function (l, i) { return (l.ad ? '<h2 class="yt-sev" dir="auto">' + kac(l.ad) + '</h2>' : '') + izgara(l.s, r0 + i); }).join('');
  }
  function toplam(sev) { return sev.reduce(function (t, l) { return t + l.s.length; }, 0); }
  function siniflarHtml() {
    var D = OKUL ? okulDuzen(OKUL) : [];
    if (!D.length) return '';
    var kurumlu = D.some(function (k) { return k.id; });
    if (!SINIF_SEKMESI) {
      return bolum('siniflarim', 'sinif', '#0E7C66', kd('nav.siniflarim', 'Sınıflarım'), say(D.reduce(function (t, k) { return t + toplam(k.sev); }, 0)),
        D.map(function (k) {
          return (kurumlu ? '<h2 class="yt-sev" dir="auto" style="color:#0f2a43;font-size:17px">' + kac(k.ad || kd('yt.diger', 'Diğer sınıflar')) + '</h2>' : '') + sevIc(k.sev, 0);
        }).join(''), true);
    }
    if (kurumlu) {
      return D.map(function (k, i) {
        return bolum('k:' + k.id, 'okul', SINIF_RENK[i % SINIF_RENK.length], k.ad || kd('yt.diger', 'Diğer sınıflar'), say(toplam(k.sev)), sevIc(k.sev, i), D.length < 4 || !i);
      }).join('');
    }
    return D[0].sev.map(function (l, i, T) {
      return bolum('l:' + l.id, 'sinif', SINIF_RENK[i % SINIF_RENK.length], l.ad || kd('nav.siniflarim', 'Sınıflarım'), say(l.s.length), izgara(l.s, i), T.length < 5 || !i);
    }).join('');
  }

  /* ------------------------------------------------- site bölümleri */
  var SITE = null;                                              /* [{id, ad, kart: [{u, ad, ic, renk}]}] */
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
        if (v) [].forEach.call(v.querySelectorAll('script,foreignObject'), function (x) { x.remove(); });
        return { u: u, ad: ad, ic: v ? v.outerHTML : '', renk: m ? OYUN_RENK[m[1]] : '' };
      }).filter(Boolean);
      if (b[0] === 'etkilesimli-kitaplar') K.forEach(function (k) { if (/^kitap\/kidef-arapca/.test(k.u)) k.res = 'kitap/kidef-arapca-2-baski/kapak.webp'; });
      var bas = s.querySelector('h2 [data-i18n], h2[data-i18n]');
      return K.length ? { id: b[0], ad: (bas && kd(bas.getAttribute('data-i18n'), b[3])) || b[3], simge: b[1], renk: b[2], kart: K } : null;
    }).filter(Boolean);
  }
  function kartHtml(k, simge) {
    var res = k.res ? '<img src="' + kac(k.res) + '" alt="" loading="lazy">'
      : '<span class="yt-res' + (k.renk || !k.ic ? ' dolu' : '') + (k.ic ? '' : ' cizgi') + '"' + (k.renk ? ' style="--r:' + k.renk + '"' : '') + '>' + (k.ic || SIM[simge]) + '</span>';
    return '<a class="yt-k" href="' + kac(k.u) + '">' + res + '<span dir="auto">' + kac(k.ad) + (k.alt ? '<small>' + kac(k.alt) + '</small>' : '') + '</span></a>';
  }
  function siteHtml() {
    var h = '<section class="yt-b git" style="--r:#0f2a43"><a class="yt-bas" href="index.html"><span class="yt-ik">' + SIM.ev + '</span><span class="yt-bad"><b>' + kac(kd('nav.anasayfa', 'Ana sayfa')) + '</b></span>' + SIM.ok + '</a></section>';
    h += siniflarHtml();
    if (TEK) h = '';
    var kitap = document.documentElement.getAttribute('data-kd-tr') === '0' ? '' :
      bolum('kitaplar', 'ders', '#D97706', kd('yt.kitaplar', 'Ders Kitapları'), '5, 6, 7, 8, 9 ve 10. sınıf', '<div class="yt-izgara">' + KITAP.map(function (k) {
        return kartHtml({ u: 'kitap/' + k[0] + '/index.html', ad: k[1], alt: k[2], res: 'kitap/' + k[0] + '/kapak.webp' });
      }).join('') + '</div>');
    if (TEK === 'kitaplar') return kitap;
    if (TEK) kitap = '';
    (SITE || []).forEach(function (b, i) {
      if (TEK && b.id !== TEK) return;
      h += bolum(b.id, b.simge, b.renk, b.ad, b.kart.map(function (k) { return k.ad; }).join(', '), '<div class="yt-izgara">' + b.kart.map(function (k) { return kartHtml(k, b.simge); }).join('') + '</div>');
      if (!i && !TEK) {
        h += kitap; kitap = '';
        if (b.id === 'temel-beceriler') h += '<section class="yt-b git" style="--r:#0B7285"><a class="yt-bas" href="sunum%20html/sunumlar.html"><span class="yt-ik">' + SIM.sunum + '</span><span class="yt-bad"><b>' + kac(kd('yt.sunumlar', 'Ders Sunumları')) + '</b></span>' + SIM.ok + '</a></section>';
      }
    });
    h += kitap;
    return h;
  }

  /* -------------------------------------------------------------- çiz */
  var imza = '';
  function ciz() {
    var h = SINIF_SEKMESI ? siniflarHtml() : siteHtml(), ad = SINIF_SEKMESI ? kd('nav.siniflarim', 'Sınıflarım') : kd('yt.yeni', 'Yeni sekme');
    if (TEK === 'kitaplar') ad = kd('yt.kitaplar', 'Ders Kitapları');
    else if (TEK) { BOLUM.forEach(function (b) { if (b[0] === TEK) ad = b[3]; }); (SITE || []).forEach(function (b) { if (b.id === TEK) ad = b.ad; }); }
    document.getElementById('ytBaslik').textContent = ad;
    document.title = ad;
    if (h !== imza) { imza = h; LISTE.innerHTML = h; }
    LISTE.setAttribute('aria-busy', String(SINIF_SEKMESI ? OKUL_BEKLE && !OKUL : !SITE));
    DURUM.innerHTML = !SINIF_SEKMESI || h ? '' : OKUL_BEKLE ? kac(kd('yt.yukleniyor', 'Sınıfların yükleniyor…')) :
      KIM === false ? kac(kd('yt.giris', 'Sınıflarını görmek için giriş yap.')) + ' <a href="index.html?giris=1">' + kac(kd('hesap.giris', 'Giriş yap')) + '</a>' :
      ogrenciMi() ? '' : kac(kd('yt.bos', 'Henüz sınıf eklemedin. Ana sayfadaki Sınıflarım bölümünden ekleyebilirsin.')) + ' <a href="index.html">' + kac(kd('nav.anasayfa', 'Ana sayfa')) + '</a>';
  }
  function okulTazele() { var v = okulYerel(); if (v) { OKUL = v; OKUL_BEKLE = false; } ciz(); }

  okulTazele();
  if (!SINIF_SEKMESI) {
    fetch('index.html').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      function topla() { SITE = kartTopla(d); ciz(); }
      topla();
      document.addEventListener('kidef:dil', topla);
    }).catch(function () {                                        /* bağlantı yok: bölümler ana sayfadaki yerlerine gider */
      SITE = BOLUM.map(function (b) { return { id: b[0], ad: b[3], simge: b[1], renk: b[2], kart: [{ u: 'index.html#' + b[0], ad: b[3], ic: '', renk: '' }] }; });
      ciz();
    });
  } else document.addEventListener('kidef:dil', ciz);
  window.addEventListener('storage', function (e) { if (e.key === 'schoolData' || e.key === 'kidefSiniflarimSahip') okulTazele(); });

  try {
    if (!firebase.apps.length) firebase.initializeApp(AYAR);
    firebase.auth().onAuthStateChanged(function (u) {
      KIM = u && !u.isAnonymous ? { uid: u.uid } : false;
      OKUL = okulYerel();
      if (OKUL || !KIM || ogrenciMi()) { OKUL_BEKLE = false; ciz(); return; }
      ciz();
      firebase.firestore().collection('kullanicilar').doc(KIM.uid).get().then(function (s) {
        var d = (s && s.exists && s.data()) || {};
        if (d.rol === 'student' || d.role === 'student') return;
        try { OKUL = gecerli(d.userData ? JSON.parse(d.userData) : null); } catch (e) { }
      }).catch(function () { }).then(function () { OKUL_BEKLE = false; ciz(); });
    });
  } catch (e) { OKUL_BEKLE = false; ciz(); }
})();
