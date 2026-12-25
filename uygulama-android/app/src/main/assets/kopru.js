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
  if (UST) {
    Object.defineProperty(window, 'KIDEF_UYGULAMA', { value: Object.freeze({ tur: 'ana', girisli: !!D.kisisel, android: true, uygulamaAc: function () { indirilenler(); } }) });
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
  function oturumIzle(kalan) {
    var a = null;
    try { a = window.firebase && firebase.apps.length && firebase.auth(); } catch (e) { }
    if (!a) { if (kalan) setTimeout(function () { oturumIzle(kalan - 1); }, 500); return; }
    var ilk = true;
    a.onAuthStateChanged(function (k) {
      if (k && !k.isAnonymous) k.getIdToken().then(function (j) { yolla({ t: 'oturum', uid: k.uid, jeton: j }); }, function () { });
      else if (!k && !ilk) yolla({ t: 'cikti' });
      else if (!k) setTimeout(function () { if (!a.currentUser) yolla({ t: 'cikti' }); }, 4000);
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

  /* --- sekme çubuğunda indirme göstergesi: ayarların solunda; basınca «İndirilenler» sekmesi --- */
  if (!UST || location.pathname.indexOf('/__uygulama/') === 0) return;
  var OK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
  var dug = null, son = null;
  function ciz() {
    var m = document.querySelector('.ks-dug[data-ks="menu"]');
    if (!m || !son) return;
    if (!dug || !dug.isConnected) {
      dug = document.createElement('button');
      dug.type = 'button'; dug.className = 'ks-dug'; dug.id = 'kidef-indirme';
      dug.addEventListener('click', function (e) { e.stopPropagation(); indirilenler(); });
      m.parentNode.insertBefore(dug, m);
    }
    var y = son.suren ? (son.toplam ? '%' + Math.floor(100 * son.inen / son.toplam) : '…') : '', ic = son.suren && son.toplam ? '<b style="font:inherit;font-size:15px">' + y + '</b>' : OK;
    if (dug.__ic !== ic) dug.innerHTML = dug.__ic = ic;
    dug.title = son.suren ? 'İndiriliyor ' + y : 'İndirilenler'; dug.setAttribute('aria-label', dug.title);
  }
  function indirilenler() {
    var a = '/__uygulama/indirilenler.html';
    if (window.KidefSekme) window.KidefSekme.ac(a); else location.href = a;
  }
  function bant(yazi, dugme, is, sure) {
    if (document.getElementById('kidef-yeni') || !document.body) return false;
    var k = document.createElement('div');
    k.id = 'kidef-yeni'; k.setAttribute('role', 'status');
    k.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;box-sizing:border-box;width:max-content;max-width:92vw;padding:10px 12px 10px 18px;border-radius:14px;background:#122040;color:#fff;font:17px/1.35 Arakom,system-ui,sans-serif';
    k.innerHTML = '<span></span><button type="button" style="flex:none;min-height:44px;padding:6px 16px;border:0;border-radius:10px;background:#fff;color:#122040;font:inherit"></button>';
    k.firstChild.textContent = yazi; k.lastChild.textContent = dugme;
    k.lastChild.addEventListener('click', function () { k.remove(); is(); });
    document.body.appendChild(k);
    setTimeout(function () { k.remove(); }, sure);
    return true;
  }
  function yeniSite() { bant('Sitenin yeni sürümü indi.', 'Yenile', function () { location.reload(); }, 12000); }
  /* uygulamanın yeni sürümü: her açılışta bir kez söylenir, basılmadan inmez (mobil veri) */
  function yeniSurum() {
    try { if (sessionStorage.getItem('kidefYeniSurum') === son.yeniSurum) return; } catch (e) { }
    if (bant('Uygulamanın yeni sürümü var.', 'İndir (' + Math.max(1, Math.round(son.yeniBoyut / 1e6)) + ' MB)', function () { yolla({ t: 'kur' }); }, 20000)) try { sessionStorage.setItem('kidefYeniSurum', son.yeniSurum); } catch (e) { }
  }
  function baslat() {
    window.KidefAndroid.dinle(function (o) { if (o.t === 'durum') { son = o; ciz(); if (o.yeniSurum) yeniSurum(); } else if (o.t === 'yeniSite') yeniSite(); });
    var n = 0, z = setInterval(function () { ciz(); if ((dug && dug.isConnected) || ++n > 60) clearInterval(z); }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
