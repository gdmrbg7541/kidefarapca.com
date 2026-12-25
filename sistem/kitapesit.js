/* =====================================================================
   KİDEF · KİTABA YAZILANLARIN EŞİTLENMESİ          (sistem/kitapesit.js)
   ---------------------------------------------------------------------
   26.12.2026 — öğretmen: "veriler internet bağlanınca siteyle eşitlenmeli,
   mesela bi sınıftaki … kitaba yazılanlar gibi". Kitabın kalemi yazıları
   bu tarayıcıda saklar (IndexedDB 'kidef-kitap-kalem'); burası onları
   öğretmenin hesabıyla eşitler. Yalnız ana sayfada çalışır, kitap açık
   olmasa da bekleyeni gönderir.
     · YERİ: sinifDefter/{uid__kitap__<depo adı>} + sayfalar/sNNN. Defterle
       aynı kurallar: yalnız öğretmenin kendisi yazar ve okur (acik: false).
       Depo adı: '<kitap>' ya da sınıftan açıldıysa '<kitap>@seviye|sınıf'.
       Dizindeki z = { sayfa: zaman }; yalnız değişen sayfa gider.
     · İKİ CİHAZDA AYNI SAYFA: son eşitlenen hâl ('kidef-kitap-esit') taban
       alınır; iki tarafta eklenen çizgiler de durur, silinen silinir.
     · BAŞKASININ YAZISI gitmez: kayıttaki u, girişli öğretmen değilse atlanır.
     · Kitap haberi localStorage 'kidefKitapYazi' ile verir (motor kkYazGonder).
   ===================================================================== */
(function () {
  'use strict';
  var ust = false;
  try { ust = window === window.top || window.__kidefUst === true; } catch (e) { }
  if (!ust || window.KidefKitapEsit || !window.indexedDB) return;

  var BEK = 'kidefKitapBek', ESKI = 'kidefKitapEski', EN_UZUN = 900000, ARA = 20000;
  var suruyor = null, zaman = 0, son = 0, dur = '';

  function oku(k) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function kim() {
    try { if (typeof appState === 'undefined' || !/^(teacher|admin)$/.test(appState.userRole || '')) return ''; var u = firebase.auth().currentUser; return u && !u.isAnonymous ? u.uid : ''; } catch (e) { return ''; }
  }

  /* ------------------------------------------------------- tarayıcı deposu */
  function ac(ad, depo, dizin) {
    return new Promise(function (ok, red) {
      var r = indexedDB.open(ad, 1);
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(depo)) { var s = r.result.createObjectStore(depo, { keyPath: 'id' }); s.createIndex(dizin, dizin); } };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = r.onblocked = function () { red(r.error || new Error('depo')); };
    });
  }
  var vt = {};
  function yazilar() { return vt.y || (vt.y = ac('kidef-kitap-kalem', 'sayfalar', 'kitap')); }
  function tabanlar() { return vt.t || (vt.t = ac('kidef-kitap-esit', 'taban', 'kitap')); }
  function hepsi(db, depo, k) {
    return new Promise(function (ok, red) {
      var q = db.transaction(depo, 'readonly').objectStore(depo).index('kitap').getAll(IDBKeyRange.only(k)), o = {};
      q.onsuccess = function () { q.result.forEach(function (r) { o[r.s] = r; }); ok(o); };
      q.onerror = function () { red(q.error); };
    });
  }
  function adlar(db) {
    return new Promise(function (ok) {
      var L = [], q = db.transaction('sayfalar', 'readonly').objectStore('sayfalar').index('kitap').openKeyCursor(null, 'nextunique');
      q.onsuccess = function () { var c = q.result; if (c) { L.push(c.key); c.continue(); } else ok(L); };
      q.onerror = function () { ok(L); };
    });
  }
  /* kitap açıksa onun belleğine, değilse depoya; bu arada yazıldıysa false */
  function yerineKoy(k, s, t, rec, uid) {
    var acik = [];
    (function gez(w) { for (var i = 0; i < w.frames.length; i++) try { var f = w.frames[i]; if (f.__kkEsit && f.__kkEsit.ad === k) acik.push(f.__kkEsit); gez(f); } catch (e) { } })(window);
    if (acik.length) return Promise.resolve(acik.map(function (a) { return a.ver(s, t, rec); }).every(Boolean));
    return yazilar().then(function (db) {
      return new Promise(function (ok, red) {
        var tx = db.transaction('sayfalar', 'readwrite'), st = tx.objectStore('sayfalar'), id = k + '|' + s, oldu = false, q = st.get(id);
        q.onsuccess = function () { if ((q.result ? +q.result.t || 0 : 0) !== t) return; oldu = true; st.put({ id: id, kitap: k, s: +s, t: rec.t, c: rec.c, u: uid }); };
        tx.oncomplete = function () { ok(oldu); };
        tx.onerror = function () { red(tx.error); };
      });
    });
  }

  /* ------------------------------------------------------- birleştirme */
  function cizgiler(c) {                                    /* 'w…' kendinden önceki çizginin kalınlığıdır */
    var L = [];
    String(c || '').split(' ').forEach(function (x) { if (!x) return; if (x.charAt(0) === 'w' && L.length) L[L.length - 1] += ' ' + x; else L.push(x); });
    return L;
  }
  function birlestir(taban, yerel, bulut) {
    var T = new Set(cizgiler(taban)), Y = cizgiler(yerel), B = cizgiler(bulut), Ys = new Set(Y), Bs = new Set(B);
    return B.filter(function (x) { return Ys.has(x) || !T.has(x); }).concat(Y.filter(function (x) { return !Bs.has(x) && !T.has(x); })).join(' ');
  }
  function sayfaAd(s) { return 's' + ('00' + s).slice(-3); }

  /* ------------------------------------------------------- bir kitap */
  function kitapEsitle(k, uid) {
    var db = firebase.firestore(), kid = 'kitap', ref = db.collection('sinifDefter').doc(uid + '__' + kid + '__' + k), kol = ref.collection('sayfalar');
    var eskiSahip = localStorage.getItem(ESKI) === uid, eksik = false;
    return Promise.all([yazilar().then(function (d) { return hepsi(d, 'sayfalar', k); }), tabanlar().then(function (d) { return hepsi(d, 'taban', uid + '|' + k); }), ref.get({ source: 'server' })]).then(function (R) {
      var Y = R[0], T = R[1], z = (R[2].exists && R[2].data().z) || {}, is = {}, L = [], s;
      for (s in Y) is[s] = 1;
      for (s in z) is[s] = 1;
      for (s in is) {
        var y = Y[s], t = T[s];
        if (y && y.u !== uid && !(!y.u && eskiSahip)) continue;                          /* başka hesabın yazısı */
        if (!y && !z[s]) continue;
        if (y && (y.c || '').length > EN_UZUN) continue;
        var yd = !!y && (!t || t.yt !== y.t), bd = !!z[s] && (!t || t.bt !== z[s]);
        if (yd && !z[s] && !y.c) continue;                                               /* boş sayfa: gönderecek bir şey yok */
        if (yd || bd) L.push({ s: s, y: y ? { t: +y.t || 0, c: y.c || '' } : { t: 0, c: '' }, tc: t ? t.c : '', yd: yd, bd: bd });
      }
      var zincir = Promise.resolve();
      for (var i = 0; i < L.length; i += 10) (function (P) { zincir = zincir.then(function () { return parti(P); }); })(L.slice(i, i + 10));
      return zincir.then(function () { return !eksik; });
    });

    function parti(P) {
      return db.runTransaction(function (tx) {
        return Promise.all([tx.get(ref)].concat(P.map(function (x) { return tx.get(kol.doc(sayfaAd(x.s))); }))).then(function (D) {
          var z = {}, yazildi = false;
          P.forEach(function (x, i) {
            var d = D[i + 1], b = d.exists ? { t: +d.data().t || 0, c: String(d.data().kod || '') } : null;
            var c = !b ? x.y.c : !x.yd ? b.c : birlestir(x.tc, x.y.c, b.c);
            if (c.length > EN_UZUN) c = x.yd ? x.y.c : b.c;
            var ayni = !!b && b.c === c;
            x.r = { t: ayni ? b.t : Math.max(x.y.t, b ? b.t + 1 : 0), c: c };
            if (ayni) return;
            tx.set(kol.doc(sayfaAd(x.s)), { i: +x.s, kod: c, t: x.r.t }); z[x.s] = x.r.t; yazildi = true;
          });
          if (yazildi) tx.set(ref, { ogretmenUid: uid, lId: kid, cId: k, acik: false, z: z, guncelleme: Date.now() }, { merge: true });
        });
      }).then(function () {
        return Promise.all(P.map(function (x) {
          var yer = x.r.c === x.y.c ? Promise.resolve(true) : yerineKoy(k, x.s, x.y.t, { t: Math.max(x.r.t, x.y.t + 1), c: x.r.c }, uid);
          return yer.then(function (oldu) {
            if (!oldu) { eksik = true; return; }                                          /* o sırada yazıldı: sonraki turda birleşir */
            return tabanlar().then(function (d) {
              return new Promise(function (ok, red) {
                var tx = d.transaction('taban', 'readwrite');
                tx.objectStore('taban').put({ id: uid + '|' + k + '|' + x.s, kitap: uid + '|' + k, s: +x.s, yt: x.r.c === x.y.c ? x.y.t : Math.max(x.r.t, x.y.t + 1), bt: x.r.t, c: x.r.c });
                tx.oncomplete = ok; tx.onerror = function () { red(tx.error); };
              });
            });
          });
        }));
      });
    }
  }

  /* ------------------------------------------------------- sıra */
  function iste(k) { if (!k || /\//.test(k)) return; var B = oku(BEK); B[k] = Date.now(); yaz(BEK, B); }
  function kos() {
    var uid = kim();
    if (!uid || dur === uid || !navigator.onLine) return Promise.resolve();
    if (suruyor) return suruyor;
    son = Date.now();
    var is = function () {
      var ilk = Promise.resolve();
      if (!localStorage.getItem(ESKI)) ilk = yazilar().then(adlar).then(function (L) { localStorage.setItem(ESKI, uid); L.forEach(iste); });   /* eskiden yazılanlar */
      return ilk.then(function () {
        var B = oku(BEK), z = Promise.resolve();
        Object.keys(B).forEach(function (k) {
          z = z.then(function () { return kitapEsitle(k, uid); }).then(function (tamam) {
            var N = oku(BEK);
            if (tamam && N[k] === B[k]) { delete N[k]; yaz(BEK, N); }
          });
        });
        return z;
      });
    };
    suruyor = (navigator.locks ? navigator.locks.request('kidefKitapEsit', is) : is()).catch(function (e) {
      if (e && e.code === 'permission-denied') dur = uid;                                 /* dönem kilidi ya da onaysız öğretmen: bu açılışta deneme */
      console.warn('Kitap yazıları bekliyor:', e && (e.code || e.message));
    }).then(function () { suruyor = null; });
    return suruyor;
  }
  function zamanla(ms) { if (zaman) return; zaman = setTimeout(function () { zaman = 0; kos(); }, ms); }
  function acikKitaplar() {
    (function gez(w) { for (var i = 0; i < w.frames.length; i++) try { var f = w.frames[i]; if (f.__kkEsit) iste(f.__kkEsit.ad); gez(f); } catch (e) { } })(window);
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== 'kidefKitapYazi' || !e.newValue) return;
    var v = {}; try { v = JSON.parse(e.newValue) || {}; } catch (x) { }
    iste(v.k); zamanla(v.ac ? 1200 : Math.max(5000, ARA - (Date.now() - son)));
  });
  window.addEventListener('online', function () { acikKitaplar(); zamanla(2000); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) kos(); else { acikKitaplar(); zamanla(1000); } });
  setInterval(function () { if (!document.hidden) { acikKitaplar(); kos(); } }, 5 * 60e3);
  setInterval(function () { if (!localStorage.getItem(ESKI) || Object.keys(oku(BEK)).length) kos(); }, 60e3);
  setTimeout(kos, 12000);
  window.KidefKitapEsit = { kos: kos, birlestir: birlestir, iste: iste };
})();
