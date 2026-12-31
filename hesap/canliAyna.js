/* ======================================================================
   KIDEF · CANLI DERS — ÖĞRETMENİN SAYFASI (AYNA) — hesap/canliAyna.js
   ----------------------------------------------------------------------
                                                            02.12.2026
   Yönetici: "ekranı paylaşma yerine sadece siteyi yansıtmak istiyorum, öğrenci kendi
   sayfasını değil öğretmenin sayfasını görmeli, yani öğretmenin sayfası tüm öğrencilere
   siteye hepsinin cihazından girmiş gibi olmalı" · "kumanda özelliğini iki farklı cihazda
   aynı hesabı açmak üzere kurduk ama canlı derste bi hesap öğretmen diğerleri öğrenci".
   Seçim: KARMA.

   SORUN. Canlı derste öğrencinin kabuğu (sistem/tahta.js) öğretmenin açtığı adresi KENDİ
   hesabıyla açar ve hareketleri kendi sayfasında tekrarlar. Hesaba göre değişen sayfalarda
   (ana sayfa, Sınıflarım, listeler, Öğretmen Özel, cevaplar…) öğrenci kendi görünümünü görür
   ya da öğretmene özel düğme onda olmadığı için hareket boşa düşer.

   KARMA.
   · Herkese aynı görünen sayfa (kitap, flipbook, oyun, sözlük…): eskisi gibi öğrencinin
     cihazında açılır (en akıcı, en az veri).
   · Hesaba göre değişen sayfa: öğretmenin çerçevesindeki sayfanın KENDİSİ (yapısı ve her
     değişikliği) öğrencilere aktarılır; öğrencide bu kopya kendi ekranında, keskin çizilir
     (video değil). Öğrencinin hesabı hiç devreye girmez, sayfanın betikleri öğrencide çalışmaz.
     Kayıt ve oynatma: rrweb 2.3.1 (MIT) — sistem/rrweb-kayit.js (öğretmende, sayfanın içine),
     sistem/rrweb-oynat.js (öğrencide); ikisi de yalnız gerekince yüklenir.
   · Hangi sayfa hesaba bağlı: (1) her zaman: ana sayfa, defter.html, listelerim.html,
     kitapcik.html; (2) KENDİLİĞİNDEN: öğretmen sayfanın yazı izini (sayılar hariç metnin özeti)
     yazar, öğrenci kendi sayfasınınkiyle karşılaştırır; iki yoklamada da farklıysa «bu sayfada
     öğretmenin görünümü» ister ve o sayfa sonuna dek aynadan gösterilir.
   · Söz bir öğrencideyken (o kullanıyorken) ayna yok: herkes eskisi gibi lideri izler. Aynadayken
     öğrencinin dokunuşu öğretmenin sayfasına gitmez (öğretmenin hesabı öğrenci elinde kullanılmasın).
   · Öğrenci aynayı izlerken kendi çerçevesi arkada sayfayı yine izler (ayna kapanınca bekleme yok),
     oradaki ses ve videolar susturulur.

   VERİ (kural eki yok: canli/<oda> öğretmene yazılır, çağrılana okunur; öğrencinin istekleri kendi
   varlık kaydında — oda/izle/<cihaz>, zaten yazabildiği yer):
     canli/<oda>/ayna/durum   = { d (sayfa sayacı), on (gerekli), acik (görüntü hazır), n, k, imza:{d,n,h}, ts }
     canli/<oda>/ayna/tam/<n> = { z: 'gz'|'', s: [parçalar], k }       — sayfanın tam görüntüsü (başlangıç)
     canli/<oda>/ayna/akis/<k> = { z, s }                               — değişiklikler (≈ 8 kez/sn, sıkıştırılmış)
     canli/<oda>/oda/izle/<öğrenci cihazı>.ay = d (bu sayfada fark var), .an = jeton (bana tam görüntü)
   Yeni katılan öğrenci taze bir tam görüntü ister; arada kopukluk olursa yeniden ister.
   AYNI BİÇİM + FARE (02.12.2026) — yönetici: "öğretmen bilgisayarının tam ekran formatını belirleyip öğrencide aynı
   formatta yansıtamaz mıyız, ayrıca farenin de görünmesini istiyorum".
   · Öğretmen sayfasının görünüm boyunu yazar (canli/<oda>/gorunum = { w, h }). Öğrencinin çerçevesi (kendi cihazında açılan
     sayfa da) o boyda dizilir ve ekranına sığacak şekilde küçültülüp büyütülür, ortalanır: sayfa öğretmendekiyle aynı
     düzende görünür (telefonda da bilgisayar düzeni). Lazer ve büyüteç ölçeği bilir (sistem/tahta.js __kidefCerceveOlcek).
   · Öğretmenin faresi: sayfanın üstünde gezerken konumu (görünüme göre oran) ≈ 14 kez/sn yazılır (canli/<oda>/fare =
     { x, y, g, d }); öğrencide ok imleci aynı yerde, yumuşak geçişle. Dokunmatik ve kalem sayılmaz; fare sayfadan çıkınca
     ya da 5 sn kıpırdamazsa gizlenir. Söz öğrencideyken görünmez. Aynada da aynı imleç (rrweb'inki gizli).
   ÇAĞRI GECİKMESİ (10.12.2026) — öğretmen: "Canlı derse öğrenci çağırınca sesi gelmiyor geç hareket ediyor".
   · Aynadan gösterilecek sayfayı (öğretmen kullanıyor ve sayfa her zaman aynalı) öğrencinin çerçevesi kendi hesabıyla ayrıca
     açmaz: sistem/canli-yer.html (boş, hafif) açılır; telefonda ana sayfanın yüklenmesi aynayı yavaşlatmaz. Ayna 9 sn'de
     gelmezse sayfa öğrencinin cihazında açılır (eskisi gibi).
   · Oynatıcı (rrweb-oynat.js) ve kayıt (rrweb-kayit.js) derse girer girmez arkada indirilir; taze görüntü en çok 1,2 sn beklenir.
   · Büyüteç aynada aynadaki kopyayı büyütür (__kidefAynaBelge).
   BEKLEME SİMGESİ (10.12.2026) — öğretmen: "beklenmesi gereken bi saniye varsa bunu bi zaman simgesi vs ile sitede gösterelim ki
   çalışmadığı düşünülmesin". Öğrencide:
   · Derse girerken sayfa gelene dek boş ekran yerine ortada kart: dönen saat + «Derse bağlanılıyor…» (öğretmen yoksa
     «Öğretmen bekleniyor…»).
   · Öğretmen sayfa değiştirince yeni sayfa açılana dek üstte küçük şerit: saat + «Sayfa açılıyor…» (0,4 sn'den kısa
     beklemede görünmez; 10 sn'yi geçerse «bağlantı yavaş»). Sayfa görünür kalır, dokunuş geçer.
   · «Öğretmenin sayfası açılıyor…» perdesinde de aynı saat. Ses ve ekran beklemeleri pencerede (hesap/canliOda.js).
   DEFTER VE ÇİZİMLER (31.12.2026). Kopyada tuval (canvas) boş kalıyordu: öğretmenin deftere yazdığı öğrencide görünmüyordu.
   · Öğretmen: görünen tuvallerin yalnız DEĞİŞEN parçası küçük resim olarak akışa eklenir (olay türü 5, etiket «kd-tuval»:
     { i: düğüm no, g, y: ölçülen boy, b: ekrandaki kutusu, k: [x, y, g, y], u: resim ya da '' (silindi) }). Dokunuş ya da sayfa değişikliği varken
     ≈ 0,35 sn'de bir, boştayken 2,5 sn'de bir bakılır; büyük parçalar seyrekleşir (en çok ≈ 40 KB/sn).
     Yeni tam görüntüden sonra hepsi baştan gönderilir. Okunamayan (başka siteden resimli) tuval atlanır.
   · Öğrenci: parçalar birleştirilip aynı düğümdeki tuvalin arka plan resmi yapılır (ogrTuval; kopyada betik kapalı kalır).
   İz: KidefCanliAyna.iz (son 120 olay), KidefCanliAyna.durum().
   ====================================================================== */
(function () {
  'use strict';
  var T = window.KidefTahta;
  if (!T || !T.canli || window.KidefCanliAyna) return;

  var OGR = !!T.canliOgr;
  var A = window.KidefCanliAyna = { surum: '2026-12-02', iz: [] };
  var SURUM_KAYIT = 'sistem/rrweb-kayit.js?v=9bc4ace4';
  var SURUM_OYNAT = 'sistem/rrweb-oynat.js?v=204cc4b4';
  /* her zaman öğretmenin görünümüyle gösterilen sayfalar (site köküne göre) */
  var SABIT = { '': 1, 'index.html': 1, 'defter.html': 1, 'listelerim.html': 1, 'kitapcik.html': 1 };
  var PARCA = 240000;                 /* veritabanına bir parçada yazılan en çok karakter */
  var TAMPON_MS = 120;                /* değişiklikler bu aralıkla toplanıp gönderilir */
  var KOK_URL = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function simdi() { return Date.now(); }
  function iz(m) {
    A.iz.push(new Date().toISOString().slice(11, 23) + ' ' + m);
    if (A.iz.length > 120) A.iz.shift();
  }
  function goreli(u) {
    try {
      var a = new URL(u, location.href), k = new URL(KOK_URL);
      if (a.origin !== k.origin || a.pathname.indexOf(k.pathname) !== 0) return null;
      return decodeURIComponent(a.pathname.slice(k.pathname.length));
    } catch (e) { return null; }
  }
  function sabitMi(u) { var g = goreli(u || ''); return g !== null && has(SABIT, g); }
  A.sabitMi = sabitMi;

  /* ---------------------------------------------------------- veritabanı */
  var vtKok = null;
  function kok() {
    if (vtKok) return vtKok;
    if (!T.S.kok || !window.firebase || !firebase.database) return null;
    try { vtKok = firebase.database().ref('canli/' + T.canli + '/ayna'); } catch (e) { vtKok = null; }
    return vtKok;
  }

  /* ---------------------------------------------------------- sıkıştırma */
  function b64(u8) {
    var s = '', i, A8 = 0x8000;
    for (i = 0; i < u8.length; i += A8) s += String.fromCharCode.apply(null, u8.subarray(i, i + A8));
    return btoa(s);
  }
  function b64Coz(s) {
    var b = atob(s), u8 = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
    return u8;
  }
  function parcala(s) { var l = []; for (var i = 0; i < s.length; i += PARCA) l.push(s.slice(i, i + PARCA)); if (!l.length) l.push(''); return l; }
  function sikistir(metin) {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') return Promise.resolve({ z: '', s: parcala(metin) });
    try {
      var akis = new Blob([metin]).stream().pipeThrough(new CompressionStream('gzip'));
      return new Response(akis).arrayBuffer().then(function (b) { return { z: 'gz', s: parcala(b64(new Uint8Array(b))) }; },
        function () { return { z: '', s: parcala(metin) }; });
    } catch (e) { return Promise.resolve({ z: '', s: parcala(metin) }); }
  }
  function parcalar(v) {
    var s = v && v.s;
    if (typeof s === 'string') return s;
    if (Array.isArray(s)) return s.join('');
    if (s && typeof s === 'object') return Object.keys(s).sort(function (a, b) { return a - b; }).map(function (k) { return s[k]; }).join('');
    return '';
  }
  function ac(v) {
    var s = parcalar(v);
    if (!v || v.z !== 'gz') return Promise.resolve(s);
    var akis = new Blob([b64Coz(s)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(akis).text();
  }

  /* ---------------------------------------------------------- yazı izi */
  /* sayfadaki görünür metnin özeti (betik, biçim yok; rakamlar sayılmaz: saat, sayaç, puan yüzünden fark çıkmasın) */
  function imzaAl(d) {
    try {
      if (!d || !d.body) return '';
      var w = d.createTreeWalker(d.body, 4, null), n, h = 2166136261 >>> 0, uz = 0, ATLA = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEMPLATE: 1 };
      while ((n = w.nextNode())) {
        var p = n.parentNode;
        if (!p || ATLA[p.nodeName]) continue;
        var t = n.nodeValue.replace(/[0-9٠-٩۰-۹]/g, '').replace(/\s+/g, ' ');
        if (t === ' ' || !t) continue;
        for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
        uz += t.length;
      }
      return h.toString(36) + '.' + uz;
    } catch (e) { return ''; }
  }
  A.imzaAl = imzaAl;

  /* ---------------------------------------------------------- dosya yükleme */
  var KOD = {};
  function kodAl(yol) {
    if (KOD[yol]) return KOD[yol];
    KOD[yol] = fetch(KOK_URL + yol, { cache: 'force-cache' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); });
    KOD[yol].catch(function () { delete KOD[yol]; });
    return KOD[yol];
  }
  function betikYukle(yol, ad) {
    if (window[ad]) return Promise.resolve(window[ad]);
    return kodAl(yol).then(function (kod) {
      if (!window[ad]) (0, eval)('(function(){var define,module,exports;' + kod + '\n}).call(window);');
      if (!window[ad]) throw new Error(ad + ' yok');
      return window[ad];
    });
  }

  /* ====================================================== ÖĞRETMEN */
  var K = {
    d: null, w: null, sayfa: -1, gerek: false, sebep: '', kayit: null, durdur: null, n: 0, k: 0, alt: 0, tamK: {},
    tampon: [], tamTop: null, flushZ: null, cekZ: null, sonCek: 0, sunulan: {}, istek: {}, imza: { h: null, n: null, z: 0 },
    yaz: 0, bayt: 0, temiz: false
  };
  function ogtTick() {
    var r = kok();
    if (!r) return;
    if (!K.temiz) { K.temiz = true; try { r.remove(); } catch (e) { } }   /* önceki dersten kalan */
    var d = T.Y.belge, w = T.Y.win;
    ogtGorunum(w);
    ogtFare(T.lider() ? d : null, w);
    if (!T.lider() || !d || !w) { if (K.d) ogtBirak(T.lider() ? 'belge yok' : 'lider değil'); return; }
    if (d !== K.d) ogtYeniSayfa(w, d);
    ogtIstekler();
    if (K.gerek && !K.kayit && d.readyState !== 'loading') ogtKayitBaslat();
    if (K.kayit === 'acik') tuvalKur();
    if (!K.gerek) ogtImza();
  }
  function ogtDurum(ek) {
    var r = kok(); if (!r) return;
    var v = { d: K.sayfa, on: !!K.gerek, acik: !!(K.gerek && K.n > 0), n: K.n, k: K.tamK[K.n] || 0, ts: firebase.database.ServerValue ? firebase.database.ServerValue.TIMESTAMP : simdi() };
    if (K.sebep) v.sebep = K.sebep;
    if (ek) for (var a in ek) if (has(ek, a)) v[a] = ek[a];
    r.child('durum').update(v);
  }
  function ogtBirak(neden) {
    ogtKayitDurdur();
    if (K.d) iz('öğretmen: ayna bırakıldı (' + neden + ')');
    K.d = null; K.w = null; K.gerek = false; K.sebep = '';
    var r = kok(); if (r) r.child('durum').update({ on: false, acik: false });
  }
  function ogtYeniSayfa(w, d) {
    ogtKayitDurdur();
    K.d = d; K.w = w; K.sayfa = T.Y.d; K.n = 0; K.k = 0; K.alt = 0; K.tamK = {}; K.sunulan = {}; K.imza = { h: null, n: null, z: 0 };
    var u = '';
    try { u = w.location.href; } catch (e) { }
    K.gerek = sabitMi(u); K.sebep = K.gerek ? 'sabit' : '';
    /* önceki sayfanın kayıtları silinir (öğrenciler yeni sayfayı baştan alır) */
    var r = kok();
    if (r) r.set({ durum: { d: K.sayfa, on: K.gerek, acik: false, n: 0, k: 0, sebep: K.sebep || null, ts: firebase.database.ServerValue ? firebase.database.ServerValue.TIMESTAMP : simdi() } });
    iz('öğretmen: sayfa ' + K.sayfa + ' ' + (goreli(u) || u) + (K.gerek ? ' → ayna (her zaman)' : ''));
  }
  /* öğrencilerin istekleri: varlık kayıtlarında ay (bu sayfada fark var) ve an (tam görüntü) */
  function ogtIstekler() {
    var l = T.S.izle || {};
    for (var c in l) {
      if (!has(l, c)) continue;
      var v = l[c];
      if (!v || !v.cevrimici || v.cihaz !== 'tahta') continue;
      if (!K.gerek && v.ay === K.sayfa) {
        K.gerek = true; K.sebep = 'fark';
        iz('öğretmen: ' + (v.ad || c) + ' bu sayfada farklı görüyor → ayna');
        ogtDurum();
      }
      if (v.an && K.sunulan[c] !== v.an) {
        K.sunulan[c] = v.an;
        if (K.kayit) ogtCekZamanla(); /* kayıt yeni başlıyorsa ilk görüntü zaten taze */
      }
    }
  }
  function ogtCekZamanla() {
    if (K.cekZ) return;
    var bekle = Math.max(0, 1200 - (simdi() - K.sonCek));
    K.cekZ = setTimeout(function () {
      K.cekZ = null;
      if (!K.kayit || !K.w) return;
      try { K.w.rrwebRecord.record.takeFullSnapshot(true); K.sonCek = simdi(); iz('öğretmen: taze görüntü'); } catch (e) { iz('öğretmen: taze görüntü olmadı ' + e); }
    }, bekle);
  }
  function ogtKayitBaslat() {
    var d = K.d, w = K.w;
    K.kayit = 'yukleniyor';
    kodAl(SURUM_KAYIT).then(function (kod) {
      if (K.d !== d || K.kayit !== 'yukleniyor') return;
      if (!w.rrwebRecord) {
        /* sayfanın içinde çalışır (kayıt o belgeyi gözler); öğe hemen kaldırılır, kayda girmez */
        var s = d.createElement('script');
        s.textContent = '(function(){var define,module,exports;' + kod + '\n}).call(window);';
        (d.head || d.documentElement).appendChild(s);
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      if (!w.rrwebRecord || !w.rrwebRecord.record) throw new Error('kayıt yüklenmedi');
      K.tampon = []; K.tamTop = null;
      K.durdur = w.rrwebRecord.record({
        emit: function (e, c) { ogtOlay(d, e, c); },
        recordCanvas: false,              /* tuvaller ayrıca gönderilir: tuvalBak */
        recordAfter: 'DOMContentLoaded',  /* resimleri beklemeden */
        sampling: { mousemove: 90, scroll: 40, media: 800, input: 'last' },   /* kaydırma sık: öğrencide akıcı (02.12.2026) */
        inlineStylesheet: false,          /* stil dosyaları öğrencide adresinden yüklenir (aynı site) */
        slimDOMOptions: 'all',
        maskInputOptions: { password: true },
        blockSelector: '[data-kd-ayna-gizle]',
        errorHandler: function (e) { iz('kayıt hatası ' + (e && e.message)); return true; }
      });
      K.kayit = 'acik';
      iz('öğretmen: kayıt başladı');
    }).catch(function (e) { if (K.d === d) { K.kayit = null; iz('öğretmen: kayıt başlamadı ' + e); } });
  }
  function ogtKayitDurdur() {
    clearTimeout(K.flushZ); K.flushZ = null; clearTimeout(K.cekZ); K.cekZ = null;
    tuvalBirak();
    if (K.durdur) { try { K.durdur(); } catch (e) { } }
    K.durdur = null; K.kayit = null; K.tampon = []; K.tamTop = null;
  }
  /* kopyada betik çalışmaz; sayfadaki satır içi olay öznitelikleri (onclick, ontoggle…) ve javascript: bağlantıları hiç gönderilmez */
  function oznitelikAyikla(at) {
    if (!at || typeof at !== 'object') return;
    for (var a in at) {
      if (!has(at, a)) continue;
      if (/^on/i.test(a)) delete at[a];
      else if (typeof at[a] === 'string' && /^[\s\u0000-\u001f]*javascript:/i.test(at[a])) at[a] = '#';
      else if (a === 'srcdoc') delete at[a];         /* iç çerçevenin içeriği ayrıca kaydediliyor */
    }
  }
  function dugumAyikla(n, derin) {
    if (!n || derin > 400) return;
    if (n.attributes) oznitelikAyikla(n.attributes);
    var c = n.childNodes;
    if (c) for (var i = 0; i < c.length; i++) dugumAyikla(c[i], derin + 1);
  }
  function olayAyikla(e) {
    try {
      if (e.type === 2 && e.data) dugumAyikla(e.data.node, 0);
      else if (e.type === 3 && e.data && e.data.source === 0) {
        (e.data.adds || []).forEach(function (x) { dugumAyikla(x.node, 0); });
        (e.data.attributes || []).forEach(function (x) { oznitelikAyikla(x.attributes); });
      }
    } catch (x) { }
    return e;
  }
  function ogtOlay(d, e, checkout) {
    if (d !== K.d || !K.kayit) return;
    olayAyikla(e);
    if (e.type === 4) {                          /* Meta: yeni tam görüntü başlıyor */
      ogtGonder();
      K.tamTop = [e];
      return;
    }
    if (e.type === 2 && K.tamTop) {              /* FullSnapshot */
      K.tamTop.push(e);
      var l = K.tamTop; K.tamTop = null;
      ogtTamYaz(l);
      return;
    }
    if (K.tamTop) { K.tamTop.push(e); return; }
    if (e.type === 3) {
      TV.is = simdi();
      if (e.data && e.data.source === 0) (e.data.attributes || []).forEach(function (x) {      /* boyu değişen tuval silinir: baştan */
        if (x.attributes && (has(x.attributes, 'width') || has(x.attributes, 'height'))) delete TV.on[x.id];
      });
    }
    K.tampon.push(e);
    if (K.tampon.length > 400) ogtGonder();
    else if (!K.flushZ) K.flushZ = setTimeout(ogtGonder, (e.type === 3 && e.data && e.data.source === 3) ? 50 : TAMPON_MS);   /* kaydırma beklemez */
  }
  function ogtGonder() {
    clearTimeout(K.flushZ); K.flushZ = null;
    if (!K.tampon.length) return;
    var l = K.tampon; K.tampon = [];
    var anahtar = K.k++, sayfa = K.sayfa, r = kok();
    sikistir(JSON.stringify(l)).then(function (v) {
      if (K.sayfa !== sayfa || !r) return;
      K.yaz++; K.bayt += parcalar(v).length;
      r.child('akis/' + anahtar).set(v);
    });
  }
  function ogtTamYaz(l) {
    var n = ++K.n, k = K.k, sayfa = K.sayfa, r = kok();
    K.tamTop = null;
    TV.on = {}; TV.is = simdi();                 /* yeni kopyada tuvaller boş: hepsi baştan gönderilir */
    K.tamK[n] = k;
    sikistir(JSON.stringify(l)).then(function (v) {
      if (K.sayfa !== sayfa || !r) return;
      v.k = k;
      K.yaz++; K.bayt += parcalar(v).length;
      iz('öğretmen: tam görüntü ' + n + ' (' + Math.round(parcalar(v).length / 1024) + ' KB)');
      r.child('tam/' + n).set(v, function () {
        if (K.sayfa !== sayfa) return;
        ogtDurum({ n: n, k: k, acik: true, tz: firebase.database.ServerValue ? firebase.database.ServerValue.TIMESTAMP : simdi() });
        ogtBuda(n);
      });
    });
  }
  /* tuvaller (defter, çizim alanı): değişen parça küçük resim olarak akışa eklenir */
  var TV = { on: {}, is: 0, z: null, d: null, f: null, son: 0, ara: 350, calis: false, kap: null };
  var TV_EN = 1600;                              /* ölçülen en uzun kenar (piksel) */
  function tuvalKur() {
    if (TV.d === K.d) return;
    tuvalBirak();
    TV.d = K.d; TV.is = simdi();
    TV.f = function () { TV.is = simdi(); };
    ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'click', 'input'].forEach(function (t) { TV.d.addEventListener(t, TV.f, { capture: true, passive: true }); });
    TV.z = setInterval(tuvalBak, 120);
  }
  function tuvalBirak() {
    clearInterval(TV.z); TV.z = null;
    if (TV.d && TV.f) { try { ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'click', 'input'].forEach(function (t) { TV.d.removeEventListener(t, TV.f, true); }); } catch (e) { } }
    TV.d = null; TV.f = null; TV.on = {}; TV.ara = 350; TV.calis = false;
  }
  function tuvalBak() {
    var t = simdi(), d = K.d;
    if (TV.calis || K.kayit !== 'acik' || !K.n || K.tamTop || TV.d !== d || document.hidden) return;
    if (t - TV.son < (t - TV.is < 1500 ? TV.ara : Math.max(2500, TV.ara))) return;
    TV.son = t;
    var ayna = K.w.rrwebRecord && K.w.rrwebRecord.record && K.w.rrwebRecord.record.mirror, l = d.getElementsByTagName('canvas'), is = [], i;
    if (!ayna) return;
    for (i = 0; i < l.length && i < 40; i++) {
      var c = l[i], no = ayna.getId(c), b = c.getBoundingClientRect();
      if (!(no > 0) || !c.width || !c.height || b.width < 24 || b.height < 24 || b.bottom < -200 || b.top > K.w.innerHeight + 200) continue;
      var p = tuvalFark(c, no);
      if (p) is.push(p);
    }
    if (!is.length) { TV.ara = 350; return; }
    TV.calis = true;
    var on = TV.on, bayt = 0;
    Promise.all(is.map(function (p) {
      if (!p.kap) return p.v;
      return new Promise(function (tamam) { p.kap.toBlob(tamam, 'image/webp', 0.85); }).then(function (bl) {
        return new Promise(function (tamam) { var o = new FileReader(); o.onload = o.onerror = function () { p.v.u = String(o.result || ''); bayt += p.v.u.length; tamam(p.v); }; if (bl) o.readAsDataURL(bl); else tamam(null); });
      });
    })).then(function (vl) {
      TV.calis = false;
      if (K.d !== d || TV.on !== on) return;     /* arada yeni sayfa / tam görüntü: baştan gönderilecek */
      TV.ara = Math.max(350, Math.round(bayt / 40));
      vl.forEach(function (v) { if (v) ogtOlay(d, { type: 5, data: { tag: 'kd-tuval', payload: v }, timestamp: simdi() }); });
    }, function () { TV.calis = false; TV.on = {}; });
  }
  /* tuvalin son gönderilenden farklı dikdörtgeni; değişmediyse null */
  function tuvalFark(c, no) {
    var e = TV.on[no];
    if (e && e.kotu) return null;
    var s = Math.min(1, TV_EN / Math.max(c.width, c.height)), g = Math.max(1, Math.round(c.width * s)), y = Math.max(1, Math.round(c.height * s));
    if (!e || e.g !== g || e.y !== y || e.cw !== c.width || e.ch !== c.height) e = TV.on[no] = { g: g, y: y, cw: c.width, ch: c.height, p: new Uint32Array(g * y) };
    var k = TV.kap || (TV.kap = document.createElement('canvas'));
    if (k.width < g) k.width = g;
    if (k.height < y) k.height = y;
    var x = k.getContext('2d', { willReadFrequently: true }), yeni;
    try {
      x.clearRect(0, 0, g, y); x.drawImage(c, 0, 0, g, y);
      yeni = new Uint32Array(x.getImageData(0, 0, g, y).data.buffer);
    } catch (h) { e.kotu = true; TV.kap = null; return null; }
    var a = e.p, sol = g, sag = -1, ust = -1, alt = -1, dolu = false, j, i, o;
    for (j = 0; j < y; j++) for (i = 0, o = j * g; i < g; i++, o++) if (a[o] !== yeni[o]) {
      if (ust < 0) ust = j;
      alt = j;
      if (i < sol) sol = i;
      if (i > sag) sag = i;
      if (yeni[o]) dolu = true;
    }
    e.p = yeni;
    if (sag < 0) return null;
    var v = { i: no, g: g, y: y, b: [c.offsetWidth, c.offsetHeight], k: [sol, ust, sag - sol + 1, alt - ust + 1], u: '' };
    if (!dolu) for (j = ust; j <= alt && !dolu; j++) for (i = sol; i <= sag; i++) if (yeni[j * g + i]) { dolu = true; break; }
    if (!dolu) return { v: v };                  /* parça silindi */
    var q = document.createElement('canvas'); q.width = v.k[2]; q.height = v.k[3];
    q.getContext('2d').drawImage(k, sol, ust, v.k[2], v.k[3], 0, 0, v.k[2], v.k[3]);
    return { v: v, kap: q };
  }
  /* son iki tam görüntü kalır; daha eskisinin öncesindeki değişiklikler silinir */
  function ogtBuda(n) {
    var r = kok(); if (!r || n < 3) return;
    var sayfa = K.sayfa;
    setTimeout(function () {
      if (K.sayfa !== sayfa) return;
      var g = {}, sinir = K.tamK[n - 1] || 0, i;
      for (i = 1; i <= n - 2; i++) if (has(K.tamK, i)) { g['tam/' + i] = null; delete K.tamK[i]; }
      for (i = K.alt; i < sinir; i++) g['akis/' + i] = null;
      K.alt = Math.max(K.alt, sinir);
      if (Object.keys(g).length) r.update(g);
    }, 15000);
  }
  /* ---------------------------------------------------------- görünüm boyu ve fare */
  function odaRef(y) { try { return firebase.database().ref('canli/' + T.canli + '/' + y); } catch (e) { return null; } }
  var G = { w: 0, h: 0 };
  function ogtGorunum(w) {
    var a = 0, b = 0;
    try { a = w ? w.innerWidth : 0; b = w ? w.innerHeight : 0; } catch (e) { }
    if (!a || !b) { a = window.innerWidth; b = window.innerHeight; }
    if (a === G.w && b === G.h) return;
    G.w = a; G.h = b;
    var r = odaRef('gorunum'); if (r) r.set({ w: a, h: b });
  }
  var F = { d: null, w: null, x: 0, y: 0, g: false, son: 0, yz: 0, z: null, yazilan: '' };
  function ogtFare(d, w) {
    if (d !== F.d) {
      if (F.d) { try { F.d.removeEventListener('pointermove', F.f, true); F.d.removeEventListener('pointerdown', F.f, true); F.d.removeEventListener('mouseout', F.c, true); } catch (e) { } }
      F.d = d; F.w = w;
      if (d) {
        F.f = function (e) {
          if (e.pointerType && e.pointerType !== 'mouse') return;
          var W = w.innerWidth || 1, H = w.innerHeight || 1;
          F.x = Math.max(0, Math.min(1, e.clientX / W)); F.y = Math.max(0, Math.min(1, e.clientY / H)); F.g = true; F.son = simdi();
          fareYazZamanla();
        };
        F.c = function (e) { if (!e.relatedTarget) { F.g = false; fareYazZamanla(); } };
        try { d.addEventListener('pointermove', F.f, true); d.addEventListener('pointerdown', F.f, true); d.addEventListener('mouseout', F.c, true); } catch (e) { }
      }
      if (F.g) { F.g = false; fareYazZamanla(); }
    }
    if (F.g && simdi() - F.son > 5000) { F.g = false; fareYazZamanla(); }
  }
  function fareYazZamanla() {
    if (F.z) return;
    F.z = setTimeout(function () {
      F.z = null; F.yz = simdi();
      var v = { x: Math.round(F.x * 10000) / 10000, y: Math.round(F.y * 10000) / 10000, g: !!F.g, d: T.Y.d };
      var j = JSON.stringify(v);
      if (j === F.yazilan) return;
      F.yazilan = j;
      var r = odaRef('fare'); if (r) r.set(v);
    }, Math.max(0, 70 - (simdi() - F.yz)));
  }

  /* yazı izi: öğrenci kendi sayfasıyla karşılaştırsın (yalnız ayna kapalı sayfalarda) */
  function ogtImza() {
    var z = simdi();
    if (z - K.imza.z < 1500 || !K.d || K.d.readyState === 'loading') return;
    K.imza.z = z;
    var h = imzaAl(K.d), n = T.Y.n;
    if (!h || (h === K.imza.h && n === K.imza.n)) return;
    K.imza.h = h; K.imza.n = n;
    var r = kok(); if (r) r.child('durum/imza').set({ d: K.sayfa, n: n, h: h });
  }

  /* ====================================================== ÖĞRENCİ */
  var O = {
    D: null, R: null, d: -1, n: 0, k: 0, bek: {}, zincir: null, ts: 0, akis: null, kap: null, ic: null, etiket: null,
    w: 0, h: 0, yukle: null, perdeZ: 0, fark: { d: -1, h: null, say: 0, z: 0, sonN: null, sonNz: 0, istendi: -1 },
    susan: [], bosZ: 0, olcuZ: null, gorunur: false, tuval: {}
  };
  var STIL = [
    '.kd-ayna{position:fixed;inset:0;z-index:22;background:#1b2733;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}',
    '.kd-ayna[hidden]{display:none}',
    '.kd-ayna-ic{position:absolute;left:0;top:0;transform-origin:0 0}',
    '.kd-ayna .replayer-wrapper{position:relative;background:#fff}',
    '.kd-ayna .replayer-wrapper>iframe{border:0;display:block;pointer-events:none;background:#fff}',
    '.kd-ayna .replayer-mouse{position:absolute;width:20px;height:20px;transition:left .05s linear,top .05s linear;pointer-events:none;',
    'background:no-repeat center/contain url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M4 2l15 11-6.5 1 3.6 7.3-2.7 1.3-3.6-7.4L4 19z%27 fill=%27%23fff%27 stroke=%27%230f2a43%27 stroke-width=%271.6%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E")}',
    '.kd-ayna .replayer-mouse.touch-device{background:none;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid rgba(239,68,68,.75)}',
    '.kd-ayna .replayer-mouse.touch-device.touch-active{background:rgba(239,68,68,.18)}',
    '.kd-ayna .replayer-mouse:after{content:none}',
    '.kd-ayna .replayer-mouse:not([style*="left"]){display:none}',
    '.kd-ayna .replayer-mouse.active{animation:kdAynaTik .3s ease-in-out 1}',
    '@keyframes kdAynaTik{50%{transform:scale(.8)}}',
    '.kd-ayna-perde{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;',
    'font:500 16px/1.4 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;padding:24px;background:#1b2733}',
    '.kd-ayna-perde[hidden]{display:none}',
    '.kd-saat{width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;flex:none}',
    '.kd-saat-a{transform-origin:12px 12px;animation:kdSaat 1.2s linear infinite}',
    '.kd-saat-y{transform-origin:12px 12px;animation:kdSaat 14.4s linear infinite}',
    '@keyframes kdSaat{to{transform:rotate(360deg)}}',
    /* derse girerken: ortada kart */
    '.kd-giris{position:fixed;inset:0;z-index:23;display:flex;align-items:center;justify-content:center;padding:20px;background:#eef3f7;',
    'font:500 17px/1.4 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f2a43;text-align:center}',
    '.kd-giris[hidden]{display:none}',
    '.kd-giris-k{display:flex;flex-direction:column;align-items:center;gap:12px;background:#fff;border-radius:22px;padding:26px 30px;box-shadow:0 14px 40px rgba(15,42,67,.14);max-width:340px}',
    '.kd-giris-k .kd-saat{width:52px;height:52px;color:#16A085}',
    '.kd-giris-k small{display:block;font-size:14px;color:#5b6b7a}',
    /* sayfa değişirken: üstte şerit */
    '.kd-serit{position:fixed;z-index:27;left:50%;top:10px;transform:translate(-50%,-6px);display:flex;align-items:center;gap:8px;padding:7px 14px 7px 10px;',
    'border-radius:999px;background:rgba(15,42,67,.92);color:#fff;font:500 14px/1.2 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;',
    'box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;opacity:0;transition:opacity .25s ease,transform .25s ease;white-space:nowrap}',
    '.kd-serit.acik{opacity:1;transform:translate(-50%,0)}',
    '.kd-serit .kd-saat{width:20px;height:20px;stroke-width:2}',
    '@media (prefers-reduced-motion:reduce){.kd-saat-a,.kd-saat-y{animation-duration:6s}.kd-serit{transition:none}}',
    '.kd-ayna .replayer-mouse{display:none !important}',
    '.kd-fare{position:fixed;left:0;top:0;z-index:27;width:22px;height:22px;margin:-2px 0 0 -3px;pointer-events:none;opacity:0;',
    'transition:transform 75ms linear,opacity .2s ease;will-change:transform;filter:drop-shadow(0 1px 2px rgba(0,0,0,.35))}',
    '.kd-fare.acik{opacity:1}',
    '.kd-fare svg{width:100%;height:100%;display:block}',
    '.kd-ayna-etiket{position:fixed;z-index:27;left:50%;top:10px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:7px 14px 7px 10px;',
    'border-radius:999px;background:rgba(15,42,67,.9);color:#fff;font:500 14px/1.2 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;',
    'box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none;opacity:0;transition:opacity .35s ease;white-space:nowrap;max-width:calc(100vw - 24px)}',
    '.kd-ayna-etiket.acik{opacity:1}',
    '.kd-ayna-etiket svg{width:18px;height:18px;flex:none}',
    '@media (prefers-reduced-motion:reduce){.kd-ayna-etiket{transition:none}}'
  ].join('\n');
  var SAAT = '<svg class="kd-saat" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="kd-saat-a" d="M12 12V7.5"/><path class="kd-saat-y" d="M12 12h3.5"/></svg>';
  var IK_GOZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><circle cx="12" cy="10" r="2.2"/></svg>';
  function ogrKurArayuz() {
    if (O.kap) return;
    var st = document.createElement('style'); st.id = 'kdAynaStil'; st.textContent = STIL; document.head.appendChild(st);
    var k = document.createElement('div'); k.className = 'kd-ayna'; k.id = 'kdAyna'; k.hidden = true;
    k.setAttribute('aria-label', 'Öğretmenin sayfası');
    k.innerHTML = '<div class="kd-ayna-ic"></div>' +
      '<div class="kd-ayna-perde" hidden>' + SAAT + '<div>Öğretmenin sayfası açılıyor…</div></div>' +
      '';
    document.body.appendChild(k);
    var et = document.createElement('div'); et.className = 'kd-ayna-etiket'; et.setAttribute('role', 'status');
    et.innerHTML = IK_GOZ + '<span>Öğretmenin sayfası</span>'; document.body.appendChild(et);
    var fa = document.createElement('div'); fa.className = 'kd-fare'; fa.id = 'kdFare'; fa.setAttribute('aria-hidden', 'true');
    fa.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2l15 11-6.5 1 3.6 7.3-2.7 1.3-3.6-7.4L4 19z" fill="#fff" stroke="#0f2a43" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.appendChild(fa);
    var gi = document.createElement('div'); gi.className = 'kd-giris'; gi.id = 'kdGiris'; gi.hidden = true; gi.setAttribute('role', 'status');
    gi.innerHTML = '<div class="kd-giris-k">' + SAAT + '<div><span>Derse bağlanılıyor…</span><small>Öğretmenin açtığı sayfa birazdan burada.</small></div></div>';
    document.body.appendChild(gi);
    var sr = document.createElement('div'); sr.className = 'kd-serit'; sr.id = 'kdSerit'; sr.setAttribute('role', 'status'); sr.setAttribute('aria-live', 'polite');
    sr.innerHTML = SAAT + '<span>Sayfa açılıyor…</span>';
    document.body.appendChild(sr);
    O.kap = k; O.ic = k.firstChild; O.perde = k.querySelector('.kd-ayna-perde'); O.etiket = et; O.fare = fa; O.giris = gi; O.serit = sr;
    /* aynaya dokunmak öğretmenin sayfasına gitmez; söz bu öğrencideyse kısa bir not */
    var dokun = function (e) {
      e.stopPropagation();
      if (e.type === 'pointerdown' && T.soz && T.soz.kim && T.soz.kim() === T.S.uid) etiketGoster('Öğretmenin sayfası · burada yalnız izlenir', 2600);
    };
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'wheel'].forEach(function (t) { k.addEventListener(t, dokun, { passive: true }); });
    window.addEventListener('resize', function () { olcekle(); cerceveOlcekle(); });
  }
  function ogrKur() {
    ogrKurArayuz();
    if (O.dinleGF || !kok()) return;
    O.dinleGF = true;
    var rg = odaRef('gorunum'), rf = odaRef('fare');
    if (rg) rg.on('value', function (s) { var v = s.val(); O.GV = (v && v.w > 0 && v.h > 0) ? v : null; cerceveOlcekle(); }, function () { });
    if (rf) rf.on('value', function (s) { O.FV = s.val(); fareCiz(); }, function () { });
  }
  function etiketGoster(yazi, ms) {
    if (!O.etiket) return;
    O.etiket.lastChild.textContent = yazi || 'Öğretmenin sayfası';
    O.etiket.classList.add('acik');
    clearTimeout(O.etiketZ);
    O.etiketZ = setTimeout(function () { O.etiket.classList.remove('acik'); }, ms || 3000);
  }
  function olcekle() {
    if (!O.R || !O.w || !O.h || !O.ic) return;
    var W = window.innerWidth, H = window.innerHeight, s = Math.min(W / O.w, H / O.h);
    if (!(s > 0)) return;
    O.s = s; O.ox = Math.round((W - O.w * s) / 2); O.oy = Math.round((H - O.h * s) / 2);
    O.ic.style.width = O.w + 'px'; O.ic.style.height = O.h + 'px';
    O.ic.style.transform = 'translate(' + O.ox + 'px,' + O.oy + 'px) scale(' + s + ')';
    cevirNotu(s, W, H);
    fareCiz();
  }
  /* dikey telefonda bilgisayarın sayfası çok küçülür: bir kez «yan çevir» notu */
  function cevirNotu(s, W, H) {
    if (s < 0.5 && H > W && !O.cevirDendi && (O.gorunur ? O.hazir : true)) { O.cevirDendi = true; setTimeout(function () { etiketGoster('Daha büyük görmek için telefonu yan çevir', 4500); }, O.gorunur ? 3400 : 0); }
  }
  /* AYNI BİÇİM: öğrencinin kendi çerçevesi öğretmenin görünüm boyunda dizilir, ekrana sığdırılır */
  var CE = { s: 1, ox: 0, oy: 0, uyg: false };
  function cerceveOlcekle() {
    var C = document.getElementById('tahtaCerceve'), V = O.GV;
    if (!C) return;
    if (!V) {
      if (CE.uyg) { ['left', 'top', 'width', 'height', 'transform', 'transformOrigin', 'maxWidth', 'maxHeight'].forEach(function (a) { C.style[a] = ''; }); CE.uyg = false; CE.s = 1; window.__kidefCerceveOlcek = 1; document.documentElement.style.background = ''; document.body.style.background = ''; }
      return;
    }
    var W = window.innerWidth, H = window.innerHeight, s = Math.min(W / V.w, H / V.h);
    if (!(s > 0)) return;
    CE.s = s; CE.ox = Math.round((W - V.w * s) / 2); CE.oy = Math.round((H - V.h * s) / 2);
    window.__kidefCerceveOlcek = s;
    if (C.classList.contains('th-buyuk')) return;            /* büyüteç yedeği çerçeveyi kendisi büyütüyor */
    var st = C.style;
    st.left = CE.ox + 'px'; st.top = CE.oy + 'px'; st.width = V.w + 'px'; st.height = V.h + 'px';
    st.transformOrigin = '0 0'; st.transform = Math.abs(s - 1) < 0.002 ? '' : 'scale(' + s + ')';
    st.maxWidth = 'none'; st.maxHeight = 'none';
    document.documentElement.style.background = '#1b2733'; document.body.style.background = '#1b2733';   /* kenarlar koyu: sayfanın sınırı belli */
    CE.uyg = true;
    cevirNotu(s, W, H);
    fareCiz();
  }
  function fareCiz() {
    var f = O.fare, v = O.FV, y = T.S.yayin;
    if (!f) return;
    var ac = !!(v && v.g && y && y.cevrimici && y.cihaz === 'bilgisayar' && v.d === y.d);
    var bx, by;
    if (ac && O.gorunur && O.hazir && O.w) { bx = O.ox + v.x * O.w * O.s; by = O.oy + v.y * O.h * O.s; }
    else if (ac && O.GV) { bx = CE.ox + v.x * O.GV.w * CE.s; by = CE.oy + v.y * O.GV.h * CE.s; }
    else ac = false;
    if (ac) f.style.transform = 'translate(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px)';
    f.classList.toggle('acik', ac);
  }
  A.fareCiz = fareCiz;
  /* BEKLEME SİMGESİ: derse girerken kart, sayfa değişirken şerit (ayna görünürken ve perde varken gösterilmez) */
  var BK = { ilk: false, z: 0, d: null };
  function beklemeCiz() {
    if (!O.giris) return;
    var y = T.S.yayin, Z = T.Z, canli = !!(y && y.cevrimici && !y.baska);
    var hazir = !!(canli && Z.belge && Z.hazir && Z.d === y.d);
    var aynada = O.gorunur;                                      /* ayna ya da perdesi görünüyor: kendi bekleme yazısı var */
    if (hazir || aynada) BK.ilk = true;
    /* 1) ilk giriş: henüz hiç sayfa yok */
    var kart = !BK.ilk && !aynada && !hazir;
    if (kart) {
      var yazi = !T.S.kok ? 'Derse bağlanılıyor…' : (!y ? 'Derse bağlanılıyor…' : (!y.cevrimici ? 'Öğretmen bekleniyor…' : 'Sayfa açılıyor…'));
      var alt = (y && !y.cevrimici) ? 'Öğretmen dersi açınca sayfa burada kendiliğinden görünür.' : 'Öğretmenin açtığı sayfa birazdan burada.';
      var sp = O.giris.querySelector('span'), sm = O.giris.querySelector('small');
      if (sp.textContent !== yazi) sp.textContent = yazi;
      if (sm.textContent !== alt) sm.textContent = alt;
    }
    if (O.giris.hidden === kart) O.giris.hidden = !kart;
    /* 2) sayfa değişiyor: eski sayfa görünürken üstte şerit */
    var bekle = BK.ilk && canli && !aynada && !hazir;
    if (bekle) {
      if (BK.d !== y.d) { BK.d = y.d; BK.z = simdi(); }
      var gecen = simdi() - BK.z;
      var ys = gecen > 10000 ? 'Sayfa açılıyor… (bağlantı yavaş)' : 'Sayfa açılıyor…';
      var s2 = O.serit.querySelector('span'); if (s2.textContent !== ys) s2.textContent = ys;
      O.serit.classList.toggle('acik', gecen > 400);
    } else { O.serit.classList.remove('acik'); BK.d = null; }
  }
  A.beklemeCiz = beklemeCiz;
  function goster(perde) {
    if (!O.kap) return;
    var once = O.gorunur;
    O.kap.hidden = false; O.gorunur = true;
    O.perde.hidden = !perde;
    if (!perde && !O.etiketGosterildi) { O.etiketGosterildi = true; etiketGoster('Öğretmenin sayfası', 3200); setTimeout(olcekle, 3400); }
    if (!once) iz('öğrenci: ayna ' + (perde ? 'perdesi' : 'görünür'));
    fareCiz();
  }
  function gizle() {
    if (!O.kap || !O.gorunur) return;
    O.kap.hidden = true; O.gorunur = false; O.etiketGosterildi = false;
    sesAc();
    iz('öğrenci: ayna gizlendi');
  }
  function temizle(neden) {
    if (O.akis) { try { O.akis.off(); } catch (e) { } O.akis = null; }
    if (O.R) { try { O.R.destroy(); } catch (e) { } O.R = null; iz('öğrenci: oynatıcı kapandı (' + neden + ')'); }
    if (O.ic) O.ic.innerHTML = '';
    ogrTuvalBirak();
    O.d = -1; O.n = 0; O.k = 0; O.bek = {}; O.zincir = null; O.yukle = null; O.w = 0; O.h = 0; O.bosZ = 0;
  }
  /* aynadayken arkadaki kendi çerçevesinin sesi kısılır */
  function belgeler(d0) {
    var l = [d0];
    try {
      var f = d0.querySelectorAll('iframe');
      for (var i = 0; i < f.length; i++) { try { if (f[i].contentDocument) l.push(f[i].contentDocument); } catch (e) { } }
    } catch (e) { }
    return l;
  }
  function sesKis() {
    var d = T.Z.belge; if (!d) return;
    belgeler(d).forEach(function (b) {
      var m; try { m = b.querySelectorAll('audio,video'); } catch (e) { return; }
      for (var i = 0; i < m.length; i++) if (!m[i].muted) { m[i].muted = true; O.susan.push(m[i]); }
    });
  }
  function sesAc() { O.susan.forEach(function (m) { try { m.muted = false; } catch (e) { } }); O.susan = []; }

  function ogrTick() {
    var r = kok();
    if (!r) { if (document.body) { ogrKurArayuz(); beklemeCiz(); } return; }     /* bağlantı kurulmadan da bekleme kartı */
    if (!O.dinle) {
      O.dinle = true;
      r.child('durum').on('value', function (s) { O.D = s.val(); ogrTick(); }, function () { O.dinle = false; });
      try { firebase.database().ref('.info/serverTimeOffset').on('value', function (s) { OFSET = +s.val() || 0; }); } catch (e) { }
    }
    ogrKur();
    beklemeCiz();
    if (O.GV) cerceveOlcekle();                    /* tahta.js'in büyüteci bıraktıysa yine */
    fareCiz();
    var D = O.D, y = T.S.yayin;
    var canli = !!(y && y.cevrimici && !y.baska);
    var tutar = !!(canli && D && D.d === y.d);
    var hedef = tutar && D.acik && D.n > 0;
    var oy = tutar && D.on;
    var sabit = canli && sabitMi(y.u) && !tutar;          /* öğretmen bu sayfanın kaydını henüz yazmadı */
    if (tutar && D.on && !D.acik) O.kapaliGordu = D.d;
    if ((O.R || O.yukle) && (!canli || !D || D.d !== O.d || !D.on)) temizle(!canli ? 'ders yok' : 'sayfa değişti');
    if (hedef) {
      if (!O.R && !O.yukle) ogrYukle(D);
      if (O.yukle && O.yukle.bekle && (D.n !== O.yukle.n0 || simdi() - O.yukle.z > 1200)) ogrTamAl(D.n);
      goster(!O.R || !O.hazir);
      sesKis();
      ogrBoslukDenetle();
    } else if (oy || sabit) {
      if (!O.perdeZ) O.perdeZ = simdi();
      if (simdi() - O.perdeZ < 9000) { goster(true); sesKis(); }
      else {                                                                          /* öğretmenden ses yok: kendi görünümü */
        if (O.yer === y.d && !O.yerel[y.d]) { O.yerel[y.d] = 1; iz('öğrenci: ayna gelmedi → sayfa bu cihazda açılıyor'); try { T.canliYerel(); } catch (e) { } }
        gizle();
      }
    } else {
      gizle();
    }
    if (!(oy || sabit) || hedef) O.perdeZ = 0;
    if (canli && tutar && !D.on) ogrFark(D, y);
  }
  var OFSET = 0;
  function ogrYukle(D) {
    O.d = D.d; O.hazir = false;
    var yas = typeof D.tz === 'number' ? simdi() + OFSET - D.tz : Infinity;
    if ((O.kapaliGordu === D.d && D.n === 1) || yas < 15000) {   /* görüntü taze (az önce yazıldı): beklemeden */
      O.yukle = { bekle: false, n0: D.n, z: simdi() }; ogrTamAl(D.n); return;
    }
    O.yukle = { bekle: true, n0: D.n, z: simdi() };
    /* taze bir tam görüntü iste (az değişiklik oynatılsın); gelmezse eldekiyle */
    try { T.S.kok.child('izle/' + T.id).update({ an: Math.random().toString(36).slice(2, 10) }); } catch (e) { }
    iz('öğrenci: sayfa ' + D.d + ' için taze görüntü istendi');
  }
  function ogrTamAl(n) {
    var r = kok(), d = O.d;
    O.yukle = { bekle: false, n0: n, z: simdi() };
    r.child('tam/' + n).once('value', function (s) {
      var v = s.val();
      if (O.d !== d || O.R) return;
      if (!v) { O.yukle = null; iz('öğrenci: tam görüntü ' + n + ' yok'); return; }
      ac(v).then(function (j) {
        if (O.d !== d || O.R) return;
        var l = JSON.parse(j);
        return betikYukle(SURUM_OYNAT, 'rrwebReplay').then(function (rr) { if (O.d === d && !O.R) ogrKurOynatici(rr, l, v.k || 0, n); });
      }).catch(function (e) { O.yukle = null; iz('öğrenci: tam görüntü açılmadı ' + e); });
    }, function () { O.yukle = null; });
  }
  function ogrKurOynatici(rr, l, k, n) {
    O.ic.innerHTML = '';
    var R;
    try {
      R = new rr.Replayer([], {
        /* UNSAFE_replayCanvas kapalı: kopyanın çerçevesinde betik çalışmaz (öğretmenin sayfasındaki onclick, ontoggle… öğrencide işlemez) */
        root: O.ic, liveMode: true, mouseTail: false, UNSAFE_replayCanvas: false, showWarning: false, showDebug: false,
        triggerFocus: false, pauseAnimation: false,
        /* KAYDIRMA AKICI (02.12.2026): gelen kaydırma konumları sıçramaz, tarayıcı yumuşak kaydırır */
        insertStyleRules: ['html{scrollbar-width:thin}', '*{scroll-behavior:smooth !important}']
      });
    } catch (e) { iz('öğrenci: oynatıcı kurulamadı ' + e); O.yukle = null; return; }
    O.R = R; O.n = n; O.k = k; O.bek = {}; O.ts = 0; O.say = 0; O.zincir = Promise.resolve(); O.yukle = null;
    R.on('resize', function (b) { if (b && b.width && b.height) { O.w = b.width; O.h = b.height; olcekle(); } });
    ogrTuvalBirak();
    var cizim = Promise.resolve();
    R.on('custom-event', function (e) {          /* öğretmenin tuvali (defter): gelen parçalar sırayla */
      var v = e && e.data && e.data.tag === 'kd-tuval' && e.data.payload;
      if (!v || !v.k) return;
      cizim = cizim.then(function () { return O.R === R ? ogrTuval(R, v) : null; }).catch(function () { });
    });
    R.startLive(simdi() - 200);
    l.forEach(ogrEkle);
    O.hazir = true;
    try { if (R.iframe) { R.iframe.setAttribute('tabindex', '-1'); R.iframe.setAttribute('title', 'Öğretmenin sayfası'); } } catch (e) { }
    iz('öğrenci: oynatıcı kuruldu (görüntü ' + n + ', akış ' + k + ')');
    var akis = kok().child('akis');
    O.akis = akis;
    akis.on('child_added', function (s) {
      var a = +s.key;
      if (O.akis !== akis || isNaN(a) || a < O.k) return;
      O.bek[a] = s.val();
      ogrIsle();
    });
    olcekle();
    goster(false);
  }
  /* Kopyanın çerçevesinde betik kapalı olduğundan tarayıcı oradaki tuvali hiç çizmez (yalnız kutusu durur). Parçalar bizim
     belgedeki gizli tuvalde birleştirilir, sonuç kopyadaki tuvalin arka plan resmi olur; yenisi çözülene dek eskisi altta kalır. */
  function ogrTuval(R, v) {
    var c = R.getMirror().getNode(v.i), d = c && c.ownerDocument;
    if (!c || c.nodeName !== 'CANVAS' || !(v.g > 0 && v.y > 0 && v.g <= 4000 && v.y <= 4000)) return null;
    if (v.u && !/^data:image\/(webp|png);base64,/.test(v.u)) return null;
    var t = O.tuval[v.i], k = v.k;
    if (!t || t.d !== d || t.k.width !== v.g || t.k.height !== v.y) {
      if (t) t.url.forEach(function (u) { URL.revokeObjectURL(u); });
      t = O.tuval[v.i] = { d: d, k: document.createElement('canvas'), url: [], s: null };
      t.k.width = v.g; t.k.height = v.y;
      t.s = d.createElement('style'); (d.head || d.documentElement).appendChild(t.s);
      c.setAttribute('data-kd-tuval', v.i);
    }
    return new Promise(function (tamam) {
      if (!v.u) { tamam(null); return; }
      var im = new Image();
      im.onload = function () { tamam(im); }; im.onerror = function () { tamam(null); };
      im.src = v.u;
    }).then(function (im) {
      var x = t.k.getContext('2d');
      x.clearRect(k[0], k[1], k[2], k[3]);
      if (im) x.drawImage(im, k[0], k[1]);
      return new Promise(function (tamam) { t.k.toBlob(tamam, 'image/webp', 0.92); });
    }).then(function (bl) {
      if (!bl || O.tuval[v.i] !== t) return null;
      var u = URL.createObjectURL(bl), on = new Image();
      on.src = u;
      return (on.decode ? on.decode() : Promise.resolve()).catch(function () { }).then(function () {
        if (O.tuval[v.i] !== t) { URL.revokeObjectURL(u); return; }
        t.url.unshift(u); ogrTuvalYaz(v, t, c);
        setTimeout(function () {                 /* eskisi kalkar: silinen yer boşalır */
          if (O.tuval[v.i] !== t || t.url[0] !== u) return;
          t.url.splice(1).forEach(function (e) { URL.revokeObjectURL(e); });
          ogrTuvalYaz(v, t, c);
        }, 180);
      });
    });
  }
  function ogrTuvalYaz(v, t, c) {
    var b = v.b || [], boy = '';
    if (b[0] > 0 && b[1] > 0) {                  /* boyu yalnız öznitelikten gelen tuval: kutusu da verilir */
      t.s.textContent = '';
      if (Math.abs(c.offsetWidth - b[0]) > 2 || Math.abs(c.offsetHeight - b[1]) > 2) boy = 'display:inline-block;box-sizing:border-box;width:' + (+b[0]) + 'px;height:' + (+b[1]) + 'px;';
    }
    var son = t.url.slice(0, 2);
    t.s.textContent = 'canvas[data-kd-tuval="' + (+v.i) + '"]{' + boy + 'background-image:' + son.map(function (u) { return 'url("' + u + '")'; }).join(',') + ' !important;background-size:100% 100% !important;background-repeat:no-repeat !important;background-origin:content-box !important}';
  }
  function ogrTuvalBirak() {
    for (var a in O.tuval) if (has(O.tuval, a)) O.tuval[a].url.forEach(function (u) { URL.revokeObjectURL(u); });
    O.tuval = {};
  }
  function ogrEkle(e) {
    if (!O.R || !e) return;
    var t = Math.max(O.ts + 0.01, simdi() - 150);       /* yerel saatle sıralı: gelir gelmez uygulanır */
    O.ts = t; e.timestamp = t;
    try { O.R.addEvent(e); } catch (x) { iz('öğrenci: olay uygulanamadı ' + x); }
    /* uzun derste oynatıcının olay listesi büyümesin: ilk (tam görüntü) ve son olaylar kalır */
    if (++O.say % 500 === 0) {
      try { var ev = O.R.service.state.context.events; if (ev && ev.length > 2500) ev.splice(2, ev.length - 202); } catch (x) { }
    }
  }
  function ogrIsle() {
    var R = O.R;
    while (O.R === R && has(O.bek, O.k)) {
      var v = O.bek[O.k]; delete O.bek[O.k]; O.k++; O.bosZ = 0;
      O.zincir = O.zincir.then(function (vv) { return function () { return ac(vv); }; }(v)).then(function (j) {
        if (O.R !== R) return;
        JSON.parse(j).forEach(ogrEkle);
      }).catch(function (e) { iz('öğrenci: akış açılmadı ' + e); });
    }
  }
  /* sırası gelen değişiklik 4 sn gelmezse (bağlantı koptu, budandı) baştan */
  function ogrBoslukDenetle() {
    if (!O.R) return;
    var var_ = false;
    for (var a in O.bek) if (has(O.bek, a) && +a > O.k) { var_ = true; break; }
    if (!var_) { O.bosZ = 0; return; }
    if (!O.bosZ) { O.bosZ = simdi(); return; }
    if (simdi() - O.bosZ > 4000) { iz('öğrenci: akışta boşluk → yeniden'); temizle('boşluk'); }
  }
  /* KENDİLİĞİNDEN: kendi sayfamın yazı izi öğretmeninkinden iki yoklamada da farklı → «öğretmenin görünümü» */
  function ogrFark(D, y) {
    var F = O.fark, Z = T.Z, im = D.imza;
    if (F.d !== y.d) { O.fark = F = { d: y.d, h: null, say: 0, z: 0, sonN: Z.sonN, sonNz: simdi(), istendi: F.istendi }; }
    if (F.istendi === y.d) return;
    if (Z.sonN !== F.sonN) { F.sonN = Z.sonN; F.sonNz = simdi(); return; }
    if (!im || im.d !== y.d || !Z.hazir || Z.d !== y.d || !Z.belge || Z.belge.readyState === 'loading') return;
    if ((Z.sonN || 0) < (im.n || 0) || simdi() - F.sonNz < 1500 || simdi() - F.z < 1800) return;
    F.z = simdi();
    var h = imzaAl(Z.belge);
    if (!h) return;
    if (h === im.h) { F.say = 0; F.h = null; return; }
    if (F.h === im.h) F.say++; else { F.h = im.h; F.say = 1; }
    if (F.say >= 2) {
      F.istendi = y.d;
      iz('öğrenci: bu sayfada farklı görünüyor → öğretmenin görünümü istendi');
      try { T.S.kok.child('izle/' + T.id).update({ ay: y.d }); } catch (e) { }
    }
  }

  /* lazer: ayna görünürken nokta öğretmenin sayfasının kopyasında bulunur (sistem/tahta.js isaretNokta) */
  /* yer tutucu: öğretmen kullanırken her zaman aynalı sayfa (sistem/tahta.js canliYer) */
  O.yerel = {}; O.yer = -1;
  window.__kidefCanliYer = function (y) {
    if (!OGR || !y || y.cihaz !== 'bilgisayar' || !sabitMi(y.u) || O.yerel[y.d]) return null;
    O.yer = y.d;
    return KOK_URL + 'sistem/canli-yer.html';
  };
  window.__kidefAynaBelge = function () {
    if (!OGR || !O.gorunur || !O.R || !O.hazir) return null;
    try { return O.R.iframe.contentDocument; } catch (e) { return null; }
  };
  window.__kidefAynaNokta = function (v) {
    if (!OGR || !O.gorunur || !O.R || !O.hazir || !T.isaretBelgede) return undefined;
    var f = O.R.iframe, d = null, w = null;
    try { d = f.contentDocument; w = f.contentWindow; } catch (e) { return null; }
    var p = T.isaretBelgede(d, w, v, O.w, O.h);
    if (!p) return null;
    return { x: O.ox + p.x * O.s, y: O.oy + p.y * O.s };
  };

  A.durum = function () {
    if (OGR) return { rol: 'ogrenci', gorunur: O.gorunur, perde: !!(O.perde && !O.perde.hidden), hazir: !!O.hazir, d: O.d, n: O.n, k: O.k, bek: Object.keys(O.bek).length,
      boyut: [O.w, O.h], olcek: O.s || null, D: O.D, fark: O.fark, susan: O.susan.length, gorunum: O.GV || null, cerceve: { s: CE.s, ox: CE.ox, oy: CE.oy, uyg: CE.uyg },
      fare: O.FV || null, fareAcik: !!(O.fare && O.fare.classList.contains('acik')) };
    return { rol: 'ogretmen', gorunum: [G.w, G.h], fare: { x: F.x, y: F.y, g: F.g }, sayfa: K.sayfa, gerek: K.gerek, sebep: K.sebep, kayit: K.kayit, n: K.n, k: K.k, yaz: K.yaz, bayt: K.bayt, imza: K.imza.h };
  };
  A.O = O; A.K = K;

  setInterval(OGR ? ogrTick : ogtTick, 250);
  setTimeout(function () { kodAl(OGR ? SURUM_OYNAT : SURUM_KAYIT).catch(function () { }); }, 1200);   /* önceden indir */
  iz((OGR ? 'öğrenci' : 'öğretmen') + ' hazır');
})();
