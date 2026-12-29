/* Uygulamanın siteye eklediği köprü: sitenin betiklerinden önce, sitenin her sayfasında ve çerçevesinde çalışır. */
(function () {
  'use strict';
  var K = window.KidefKopru, D = __DURUM__, UST = window === window.top;
  if (!K || window.__kidefAndroid) return;
  window.__kidefAndroid = true;
  function yolla(o) { K.postMessage(JSON.stringify(o)); }
  var dinleyen = [];
  K.onmessage = function (e) { var o = JSON.parse(e.data); dinleyen.forEach(function (f) { f(o); }); };
  /* uygulamanın kendi sayfaları (indirilenler.html, secim.html) */
  window.KidefAndroid = { yolla: yolla, dinle: function (f) { dinleyen.push(f); yolla({ t: 'dinle' }); } };

  /* --- site uygulamada olduğunu bilsin; kişisel cihazda ayda bir giriş yeter (hesap/oturumguvenlik.js) --- */
  /* bildirimler (sistem/bildirim.js kullanır): yalnız kişisel telefon ve tablette, akıllı tahtada yok */
  var haber = D.kisisel ? Object.freeze({
    dinle: function (f) { dinleyen.push(function (o) { if (o.t === 'bildirim') f(o); }); yolla({ t: 'bildirim' }); },
    izin: function (ilk) { yolla({ t: 'bildirimIzin', ilk: !!ilk }); },
    acildi: function () { yolla({ t: 'bildirimAcildi' }); }
  }) : null;
  /* öğrencinin kitabı (sistem/kitabim.js, Kitabim.java): yalnız kişisel telefon ve tablette */
  var kitabimNo = 0, kitabim = D.kisisel ? Object.freeze({
    boyut: D.kitaplar,
    dinle: function (f) { dinleyen.push(function (o) { if (o.t === 'kitabim') f(o); }); yolla({ t: 'kitabim' }); },
    sec: function (kitap, mobil) {
      var no = ++kitabimNo;
      return new Promise(function (r) {
        dinleyen.push(function (o) { if (o.t === 'kitabimSonuc' && o.no === no) r(o.hata); });
        yolla({ t: 'kitabimSec', no: no, kitap: kitap, mobil: !!mobil });
      });
    },
    durdur: function () { yolla({ t: 'kitabimDurdur' }); },
    tazele: function () { try { oturumYolla(firebase.auth().currentUser); } catch (e) { } }
  }) : null;
  function oturumYolla(k) { if (k && !k.isAnonymous) k.getIdToken().then(function (j) { yolla({ t: 'oturum', uid: k.uid, jeton: j }); }, function () { }); }
  if (UST) {
    Object.defineProperty(window, 'KIDEF_UYGULAMA', { value: Object.freeze({ tur: 'ana', girisli: !!D.kisisel, android: true, play: !!D.play, bildirim: haber, kitabim: kitabim, uygulamaAc: function () { indirilenler(); },
      simge: function () { return D.simge; },
      simgeSec: function (ad) { D.simge = ad; yolla({ t: 'simge', ad: ad }); return Promise.resolve({ mesaj: 'Simge seçildi. Uygulamadan çıkınca ana ekranda değişir.' }); } }) });
    try { sessionStorage.setItem('kidefVitrin', '1'); } catch (e) { }
    if (D.temizle) {                                              /* bir ay doldu: saklanan giriş silinir, site giriş ister */
      try {
        Object.keys(localStorage).filter(function (k) { return k.indexOf('firebase:authUser:') === 0; }).forEach(function (k) { localStorage.removeItem(k); });
        indexedDB.deleteDatabase('firebaseLocalStorageDb');
      } catch (e) { }
      yolla({ t: 'temizlendi' });
    }
    oturumIzle(120);
  }
  /* sitede oturum kapalıyken uygulama kendini girişli sanmasın (çıkış haberi kaçtıysa yeniden verilir) */
  var oturumBelli = false;
  function cikisDenetle(o) {
    try { if (oturumBelli && o.girisli && !firebase.auth().currentUser) yolla({ t: 'cikti' }); } catch (e) { }
  }
  function oturumIzle(kalan) {
    var a = null;
    try { a = window.firebase && firebase.apps.length && firebase.auth(); } catch (e) { }
    if (!a) { if (kalan) setTimeout(function () { oturumIzle(kalan - 1); }, 500); return; }
    var ilk = true;
    a.onAuthStateChanged(function (k) {
      if (k || !ilk) oturumBelli = true;
      if (k && !k.isAnonymous) oturumYolla(k);
      else if (!k && !ilk) yolla({ t: 'cikti' });
      else if (!k) setTimeout(function () { oturumBelli = true; if (!a.currentUser) yolla({ t: 'cikti' }); }, 4000);
      ilk = false;
    });
  }

  /* --- sayfa tam ekranı yok, uygulama zaten bütün ekranı kullanır (uygulama/src/tamekransiz.js ile aynı): düğmeler gizlenir,
     isteğin kendisi boşa çıkar. Video gibi tek parçayı büyüten tam ekran çalışır. --- */
  [HTMLHtmlElement, HTMLBodyElement].forEach(function (S) {
    ['requestFullscreen', 'webkitRequestFullscreen', 'webkitRequestFullScreen'].forEach(function (a) {
      Object.defineProperty(S.prototype, a, { configurable: true, writable: true, value: function () { return Promise.resolve(); } });
    });
  });
  var GIZLI = ['.ks-dug[data-ks="tam"]', '.ks-satir[data-km="tam"]', '#fullscreen-btn', '#fullscreen-btn-home', '#fullscreen-btn-game', '#tTamEkran', '#tTam',
    'button#dTam', 'button#tamEkran', 'button#tamekran', 'button#tam', '#slaytTamEkran', '[onclick^="toggleFullScreen"]', '[onclick^="toggleFullscreen"]'];
  /* Google Play sürümünde ödeme yolu görünmez (hesap/destek.js › playSurumu) */
  if (D.play) GIZLI.push('#tpDestek', '#prfDestek', '#dstHatirlat', '.kh-destek', 'a[href*="#destek"]', '[onclick*="KidefDestek.odemeAc"]', '[onclick*="confirmPurchase"]');
  function gizle() {
    var s = document.createElement('style');
    s.textContent = GIZLI.join(',') + '{display:none!important} .ks-satir:has(> input[data-ka="tam"]){display:none!important}';
    (document.head || document.documentElement).appendChild(s);
  }
  if (document.documentElement) gizle(); else document.addEventListener('readystatechange', gizle, { once: true });

  /* --- sayfanın ürettiği dosya (PDF, zip, resim): tarayıcı gibi indirilir --- */
  function kaydet(adres, ad) {
    fetch(adres).then(function (y) { return y.blob(); }).then(function (b) {
      var no = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), BOY = 393216, i = 0;
      (function sonraki() {
        var o = new FileReader(), ilk = i === 0, p = b.slice(i, i + BOY);
        i += BOY;
        o.onload = function () {
          yolla({ t: 'kaydet', no: no, ad: ad, veri: String(o.result).split(',')[1] || '', ilk: ilk, son: i >= b.size });
          if (i < b.size) sonraki();
        };
        o.readAsDataURL(p);
      })();
    });
  }
  function indirmeMi(a) { return a && a.hasAttribute('download') && /^(blob|data):/.test(a.href); }
  var asilTik = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (indirmeMi(this)) kaydet(this.href, this.download || 'dosya'); else asilTik.call(this); };
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[download]');
    if (indirmeMi(a) && !e.defaultPrevented) { e.preventDefault(); kaydet(a.href, a.download || 'dosya'); }
  });

  /* --- yazdırma --- */
  window.print = function () {
    window.dispatchEvent(new Event('beforeprint'));
    var k = document.documentElement.cloneNode(true), A = document.querySelectorAll('canvas'), B = k.querySelectorAll('canvas'), i;
    for (i = 0; i < A.length; i++) try { var r = new Image(); r.src = A[i].toDataURL(); r.className = B[i].className; r.style.cssText = B[i].style.cssText; if (!r.style.width) r.style.width = A[i].clientWidth + 'px'; B[i].replaceWith(r); } catch (e) { }
    var G = document.querySelectorAll('input,textarea,select'), H = k.querySelectorAll('input,textarea,select');
    for (i = 0; i < G.length; i++) {
      if (G[i].tagName === 'TEXTAREA') H[i].textContent = G[i].value;
      else if (G[i].tagName === 'SELECT') { if (H[i].options[G[i].selectedIndex]) H[i].options[G[i].selectedIndex].setAttribute('selected', ''); }
      else if (G[i].type === 'checkbox' || G[i].type === 'radio') H[i].toggleAttribute('checked', G[i].checked);
      else H[i].setAttribute('value', G[i].value);
    }
    k.querySelectorAll('script').forEach(function (s) { s.remove(); });
    yolla({ t: 'yazdir', html: '<!doctype html>' + k.outerHTML, adres: location.href, ad: document.title });
    window.dispatchEvent(new Event('afterprint'));
  };

  /* --- sesli okuma: uygulama içi tarayıcıda yok, telefonun okuma motoruna gider --- */
  if (!('speechSynthesis' in window)) {
    var sayi = 0, sira = {}, SES = [['ar-SA', 'Arapça'], ['tr-TR', 'Türkçe'], ['en-US', 'İngilizce']].map(function (s, i) { return { lang: s[0], name: s[1], voiceURI: s[0], default: i === 1, localService: true }; });
    window.SpeechSynthesisUtterance = function (m) { var o = new EventTarget(); o.text = m || ''; o.lang = ''; o.rate = 1; o.pitch = 1; o.volume = 1; o.voice = null; return o; };
    var olay = function (u, ad) { var e = new Event(ad); if (typeof u['on' + ad] === 'function') u['on' + ad](e); u.dispatchEvent(e); };
    var S = new EventTarget();
    S.speaking = S.pending = S.paused = false;
    S.getVoices = function () { return SES; };
    S.speak = function (u) {
      if (!Object.keys(sira).length) dinleOku();
      var no = 's' + (++sayi);
      sira[no] = u; S.speaking = true;
      yolla({ t: 'oku', no: no, metin: u.text, dil: u.lang || (u.voice && u.voice.lang) || document.documentElement.lang || 'tr-TR', hiz: u.rate, ton: u.pitch });
    };
    S.cancel = function () { var L = sira; sira = {}; S.speaking = false; yolla({ t: 'sus' }); Object.keys(L).forEach(function (n) { olay(L[n], 'end'); }); };
    S.pause = S.resume = function () { };
    var dinliyor = false;
    var dinleOku = function () {
      if (dinliyor) return;
      dinliyor = true;
      dinleyen.push(function (o) {
        var u = o.t === 'okuma' && sira[o.no];
        if (!u) return;
        if (o.ne === 'basladi') { olay(u, 'start'); return; }
        delete sira[o.no]; S.speaking = Object.keys(sira).length > 0;
        olay(u, o.ne === 'bitti' ? 'end' : 'error');
      });
    };
    Object.defineProperty(window, 'speechSynthesis', { value: S });
  }

  /* --- sekme çubuğunda indirme göstergesi: ayarların solunda; basınca indirme sayfası ayar menüsü gibi yerinde açılır (Geylani, 25.12.2026) --- */
  if (!UST || location.pathname.indexOf('/__uygulama/') === 0) return;
  var OK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
  var dug = null, son = null;
  function ciz() {
    var m = document.querySelector('.ks-dug[data-ks="menu"]');
    if (!m || !son) return;
    if (!dug || !dug.isConnected) {
      dug = document.createElement('button');
      dug.type = 'button'; dug.className = 'ks-dug'; dug.id = 'kidef-indirme'; dug.setAttribute('aria-haspopup', 'dialog'); dug.setAttribute('aria-expanded', 'false');
      dug.addEventListener('click', function (e) { e.stopPropagation(); indirilenler(); });
      m.parentNode.insertBefore(dug, m);
    }
    var iner = son.suren && son.suren !== 'guncelleme';                /* arkadaki güncelleme görünmez */
    var y = iner ? (son.toplam ? '%' + Math.floor(100 * son.inen / son.toplam) : '…') : '', ic = iner && son.toplam ? '<b style="font:inherit;font-size:15px">' + y + '</b>' : OK;
    if (dug.__ic !== ic) dug.innerHTML = dug.__ic = ic;
    dug.title = iner ? 'İndiriliyor ' + y : 'İndirilenler'; dug.setAttribute('aria-label', dug.title);
  }
  var pano = null;
  function panoKapat() { if (!pano) return; pano.remove(); pano = null; if (dug) dug.setAttribute('aria-expanded', 'false'); }
  function indirilenler() {
    if (pano) { panoKapat(); return; }
    var k = dug && dug.isConnected ? dug.getBoundingClientRect() : { bottom: 0, right: innerWidth }, ust = Math.round(k.bottom + 8), f = document.createElement('iframe');
    pano = document.createElement('div');
    pano.id = 'kidef-indirme-pano'; pano.setAttribute('role', 'dialog'); pano.setAttribute('aria-label', 'İndirmeler');
    pano.style.cssText = 'position:fixed;z-index:2147483000;box-sizing:border-box;top:' + ust + 'px;right:' + Math.round(Math.max(8, Math.min(innerWidth - k.right, innerWidth - 448))) + 'px;width:min(440px,calc(100vw - 16px));height:min(760px,calc(100vh - ' + (ust + 8) + 'px));overflow:hidden;border:1px solid #dfe6ee;border-radius:16px;background:#f6f8fb;display:flex;flex-direction:column;box-shadow:0 12px 36px rgba(18,32,64,.35)';
    f.src = '/__uygulama/indirilenler.html'; f.title = 'İndirmeler'; f.style.cssText = 'flex:1;min-height:0;width:100%;border:0';
    pano.innerHTML = '<div style="flex:none;display:flex;align-items:center;justify-content:space-between;padding:6px 6px 6px 18px;background:linear-gradient(135deg,#ffc107,#f39c12 45%,#ef5350);color:#122040;font:21px/1.2 Arakom,system-ui,sans-serif">İndirmeler<button type="button" aria-label="Kapat" style="width:44px;height:44px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.88);color:#122040;font:26px/1 Arakom,system-ui,sans-serif">×</button></div>';
    pano.querySelector('button').addEventListener('click', panoKapat);
    pano.appendChild(f); document.body.appendChild(pano);
    if (dug) dug.setAttribute('aria-expanded', 'true');
  }
  /* dışına basınca, sekme değişince ya da geri tuşuyla kapanır */
  document.addEventListener('pointerdown', function (e) { if (pano && !pano.contains(e.target) && !(dug && dug.contains(e.target))) panoKapat(); }, true);
  window.addEventListener('blur', function () { setTimeout(function () { var o = document.activeElement; if (pano && o && o.tagName === 'IFRAME' && !pano.contains(o)) panoKapat(); }, 0); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pano) { panoKapat(); if (dug) dug.focus(); } });
  window.__kidefGeri = function () {
    if (pencere) { pencere.shadowRoot.querySelector('dialog').close(); return true; }
    if (pano) { panoKapat(); return true; }
    return false;
  };
  /* --- güncelleme vurgusu (Geylani, 25.12.2026: «güncelleme olduğunda vurgu olsun, tıklandığında detay görünsün ve indirilebilsin,
     overlay şeklinde»; 27.12.2026: «mümkün olduğunca arka plandan otomatik»): kendiliğinden inemeyen varsa (mobil veride 50 MB'tan büyük, yer yok, eski Android) sekme çubuğunda kırmızı düğme, basınca pencere. Bilgisayar uygulamasıyla eş (uygulama/src/indirmegosterge.js). --- */
  var STIL = '.vurgu{display:flex;align-items:center;min-height:36px;margin:0 6px;padding:0 10px;border:0;border-radius:10px;background:#c62828;color:#fff;font:15px/1.2 Arakom,system-ui,sans-serif;white-space:nowrap;animation:vur 1.6s ease-in-out infinite}' +
    '@keyframes vur{50%{box-shadow:0 0 0 4px rgba(255,255,255,.75)}}@media (prefers-reduced-motion:reduce){.vurgu{animation:none;box-shadow:0 0 0 3px rgba(255,255,255,.75)}}' +
    '@media (max-width:599px){.genis{display:none}}' +
    'button:focus-visible{outline:3px solid #e3a02a;outline-offset:2px}' +
    'dialog{box-sizing:border-box;width:min(460px,calc(100vw - 32px));max-height:calc(100vh - 48px);padding:0;overflow:auto;border:0;border-radius:18px;background:#fff;color:#122040;font:17px/1.45 Arakom,system-ui,sans-serif;box-shadow:0 18px 50px rgba(18,32,64,.35)}' +
    'dialog::backdrop{background:rgba(18,32,64,.5)}header{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;padding:10px 10px 10px 20px;background:linear-gradient(135deg,#ffc107,#f39c12 45%,#ef5350)}' +
    'h2,h3{margin:0;font-weight:normal}h2{font-size:23px}h3{font-size:20px;color:#0f7f69}section{padding:16px 20px;border-bottom:1px solid #dfe6ee}ul{margin:8px 0 0;padding-left:22px}' +
    '.carpi{width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.88);color:#122040;font-size:26px;line-height:1}' +
    '.indir{width:100%;min-height:48px;margin:12px 0 0;border:0;border-radius:24px;background:#0f7f69;color:#fff;font:inherit}.indir:disabled{opacity:.6}small{display:block;padding:14px 20px;color:#54627a;font-size:15px}';
  var vurgu = null, pencere = null, sonPencere = '';
  function el(ad, sinif, yazi) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  function golge(e) { var g = e.attachShadow({ mode: 'open' }), s = el('style', '', STIL); g.appendChild(s); return g; }
  function mb(b) { return Math.max(1, Math.round(b / 1e6)) + ' MB'; }
  function yenileri() { return son.arkada ? [] : son.paketler.filter(function (p) { return p.hazir && p.yeni && p.izin; }); }      /* izin: çıkış yapılınca bölümler önerilmez */
  function guncelleme() {
    var Y = yenileri(), m = document.querySelector('.ks-dug[data-ks="menu"]'), once = dug && dug.isConnected ? dug : m;
    if (!Y.length && !son.yeniSurum) { if (vurgu) vurgu.remove(); if (pencere) pencere.shadowRoot.querySelector('dialog').close(); return; }
    if (!once) return;
    if (!vurgu) {
      vurgu = el('span'); vurgu.id = 'kidef-guncelleme'; vurgu.style.cssText = 'flex:none;align-self:center';
      var d = el('button', 'vurgu'); d.type = 'button'; d.setAttribute('aria-haspopup', 'dialog');
      d.append(el('span', '', 'Güncelleme'), el('span', 'genis'));
      d.addEventListener('click', function (e) { e.stopPropagation(); pencereAc(); });
      golge(vurgu).appendChild(d);
    }
    if (vurgu.nextSibling !== once) once.parentNode.insertBefore(vurgu, once);
    var boyut = Y.reduce(function (a, p) { return a + p.yeni; }, son.yeniSurum && !son.yeniHazir ? son.yeniBoyut : 0);
    vurgu.shadowRoot.querySelector('.genis').textContent = '\u00a0var' + (boyut ? ' (' + mb(boyut) + ')' : '');
    vurgu.shadowRoot.querySelector('button').setAttribute('aria-label', 'Güncelleme var' + (boyut ? ', ' + mb(boyut) : '') + '. Ayrıntıları gör');
    if (pencere) pencereCiz();
  }
  function bolum(baslik, satirlar, dugme, kapali, is) {
    var b = el('section'), u = el('ul'), t = el('button', 'indir', dugme);
    satirlar.forEach(function (x) { u.appendChild(el('li', '', x)); });
    t.type = 'button'; t.disabled = kapali; t.addEventListener('click', is);
    b.appendChild(el('h3', '', baslik)); if (satirlar.length) b.appendChild(u); b.appendChild(t);
    return b;
  }
  function pencereAc() {
    if (pencere) return;
    pencere = el('div'); pencere.id = 'kidef-yenilik'; sonPencere = '';
    var d = el('dialog'); d.setAttribute('aria-label', 'Güncelleme var');
    golge(pencere).appendChild(d); document.body.appendChild(pencere);
    d.addEventListener('close', function () { pencere.remove(); pencere = null; });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    pencereCiz(); d.showModal();
  }
  function pencereCiz() {
    var Y = yenileri(), iner = Y.some(function (p) { return p.istendi || son.suren === p.id; }), toplam = Y.reduce(function (a, p) { return a + p.yeni; }, 0);
    var yazi = iner ? (son.toplam ? 'İniyor %' + Math.floor(100 * son.inen / son.toplam) : 'İniyor') : 'Hepsini indir (' + mb(toplam) + ')';
    var c = JSON.stringify([son.yeniSurum, son.yeniIniyor, son.yeniHazir, son.hata, yazi, Y.map(function (p) { return [p.id, p.yeni]; })]);
    if (c === sonPencere) return;
    sonPencere = c;
    var d = pencere.shadowRoot.querySelector('dialog'), ust = el('header'), k = el('button', 'carpi', '×'), P = [ust];
    k.type = 'button'; k.setAttribute('aria-label', 'Kapat'); k.addEventListener('click', function () { d.close(); });
    ust.append(el('h2', '', 'Güncelleme var'), k);
    if (son.hata) P.push(el('small', '', son.hata));
    if (son.yeniSurum) P.push(bolum('Uygulamanın yeni sürümü', son.yeniNotlar, son.yeniIniyor ? 'Hazırlanıyor' : son.yeniHazir ? 'Yeni sürümü kur' : 'Yeni sürümü indir (' + mb(son.yeniBoyut) + ')', son.yeniIniyor, function () { yolla({ t: 'kur' }); }));
    if (Y.length) P.push(bolum('İndirdiğin bölümlerin yenisi', Y.map(function (p) { return (p.no ? p.no + '. sınıf: ' : '') + p.ad + ', ' + mb(p.yeni); }), yazi, iner, function () { yolla({ t: 'indir', ids: yenileri().map(function (p) { return p.id; }) }); }));
    P.push(el('small', '', 'Kablosuz internette güncellemeler kendiliğinden iner. Mobil veride 50 MB\'tan büyükse sorulur.'));
    d.replaceChildren.apply(d, P);
  }
  function baslat() {
    window.KidefAndroid.dinle(function (o) {
      if (o.t === 'durum') { son = o; cikisDenetle(o); ciz(); guncelleme(); }
      if (o.t === 'bildirim' && o.ac === 'indirme') { yolla({ t: 'bildirimAcildi' }); if (!pano) indirilenler(); }      /* «indiriliyor» bildirimine dokunuldu */
    });
    var n = 0, z = setInterval(function () { ciz(); if (son) guncelleme(); if ((dug && dug.isConnected) || ++n > 60) clearInterval(z); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
