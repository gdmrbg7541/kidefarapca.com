/* BİLGİSAYAR UYGULAMASI SAYFASI (uygulama.html, 25.12.2026) — öğretmen: "siteden sınıfın kilidini kontrol edebilmeli".
   uygulamaCihaz/{öğretmen}__{seviye}__{sınıf}.kilit = 'kilitli' | 'acik' (kilitT: ne zaman): sınıftaki uygulama uygular.
   uygulamaAyar/{öğretmen} = {tuz, ozet, t}: sınıf şifresinin özeti (uygulama/src/kilit.js ile aynı hesap).
   Yöneticinin kayıtları global/uygulamaCihaz~… ve global/uygulamaAyar~… belgelerindedir (uygulama/src/deneme.js ile aynı yer).
   İNDİRME (26.12.2026) — öğretmen: "uygulamaları indirme seçeneğini ekleyelim siteye, sadece destek verenler indirebilsin": bağlantılar
   yalnız uygulamaHak/{öğretmen}.bit geçmemişse ya da yöneticide çizilir; uygulamanın kendisi de aynı belgeye bakar. */
(function () {
  'use strict';
  if (!window.firebase) return;
  firebase.initializeApp({ apiKey: 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w', authDomain: 'kidefarapca-98f9c.firebaseapp.com', projectId: 'kidefarapca-98f9c' });
  var db = firebase.firestore(), zaman = firebase.firestore.FieldValue.serverTimestamp, uid = '', birak = null, deneme = false;
  function belge(tur, id) { return deneme ? db.collection('global').doc(tur + '~' + id) : db.collection(tur).doc(id); }
  function $(id) { return document.getElementById(id); }
  function el(ad, oz, ic) { var e = document.createElement(ad); Object.keys(oz || {}).forEach(function (k) { e[k] = oz[k]; }); (ic || []).forEach(function (x) { e.append(x); }); return e; }
  function soyle(m) { $('durum').textContent = m; }
  function hata(e) { soyle(e && e.code === 'permission-denied' ? 'Bu işlem için izin yok.' : 'Olmadı, internetini denetleyip yeniden dene.'); }

  function satir(id, v) {
    var ad = (v.ad || 'Sınıf') + (v.kurum ? ' (' + v.kurum + ')' : ''), hal = v.cihaz ? 'Bilgisayar: ' + (v.cihazAd || 'adsız') : 'Paket hazır, henüz kurulmadı';
    function tus(yazi, kilit, sinif) {
      return el('button', { type: 'button', textContent: yazi, className: sinif, onclick: function () {
        belge('uygulamaCihaz', id).update({ kilit: kilit, kilitT: zaman() })
          .then(function () { soyle(ad + (kilit === 'acik' ? ': kilit açılıyor.' : ': kilitleniyor.')); }, hata);
      } });
    }
    /* Bağlantıyı kaldır: sınıftaki uygulama internete bağlanınca kapanır, yeniden kurmak öğretmenin onayını ister */
    function kaldir() {
      var b = el('button', { type: 'button', textContent: 'Bağlantıyı kaldır', className: 'sade', onclick: function () {
        if (!b.emin) { b.emin = true; b.textContent = 'Emin misin?'; setTimeout(function () { b.emin = false; b.textContent = 'Bağlantıyı kaldır'; }, 4000); return; }
        belge('uygulamaCihaz', id).update({ cihaz: '', cihazAd: '', isletim: '', son: zaman() })
          .then(function () { soyle(ad + ': bağlantı kaldırıldı. O bilgisayar internete bağlanınca kapanır.'); }, hata);
      } });
      return b;
    }
    return el('div', { className: 'satir' }, [el('div', {}, [ad, el('small', { textContent: hal })])].concat(v.cihaz ? [tus('Kilitle', 'kilitli', ''), tus('Kilidi aç', 'acik', 'sade'), kaldir()] : []));
  }
  /* Bilgisayar dosyaları GitHub sürümünde, Android'inki sitede; adresler sabittir, her sürümde dosya yenilenir. */
  var SURUM = 'https://github.com/gdmrbg7541/kidefarapca.com/releases/download/uygulama/kidef-arapca-';
  var DOSYALAR = [
    { ad: 'Windows', not: 'Windows 10 ve üstü, Microsoft Store\'dan', yol: 'https://apps.microsoft.com/detail/9MX64F0ZGT2C?hl=tr-TR&gl=TR', tus: 'Store\'da aç', bu: /Windows/ },
    { ad: 'Windows kurulum dosyası', not: 'Store açılmıyorsa (.exe)', yol: SURUM + 'win.exe', bu: /Windows/ },
    { ad: 'Mac', not: 'macOS 13 ve üstü (.dmg)', yol: SURUM + 'mac.dmg', bu: /Macintosh/ },
    { ad: 'Pardus', not: 'Pardus 21 ve üstü (.deb)', yol: SURUM + 'linux.deb', bu: /Linux(?!.*Android)/ },
    { ad: 'Kurulumsuz Pardus', not: 'Yönetici şifresi yoksa (.AppImage)', yol: SURUM + 'linux.AppImage' },
    { ad: 'Android', not: 'Telefon ve tablet (.apk)', yol: 'indir/android/kidef-arapca.apk', bu: /Android/ }
  ];
  var UA = navigator.userAgent;
  /* iPad kendini Mac gibi tanıtır. iPhone ve iPad'de dosya yoktur: «Ana Ekrana Ekle» anlatımı (#ios) en üste gelir. */
  var IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), MAC = !IOS && /Macintosh/.test(UA);
  if (IOS) { $('indir').before($('ios')); $('ios').insertAdjacentHTML('afterend', '<h2>Öbür cihazların</h2>'); }
  $('mac').hidden = IOS || !MAC && /Android/.test(UA);
  function cizIndir(icerik) { $('indir').replaceChildren.apply($('indir'), icerik); }
  function yazili(yazi, h, tus) { return [el('div', { className: 'satir' }, [el('div', {}, [yazi]), el('a', { className: 'dugme', href: h, textContent: tus })])]; }
  function dosyaSatirlari() {
    /* Google Play sürümünde .apk gösterilmez: Play, uygulamanın kendini başka yerden kurdurmasına izin vermez */
    return DOSYALAR.filter(function (d) { return !(d.ad === 'Android' && window.KIDEF_UYGULAMA && KIDEF_UYGULAMA.play); }).sort(function (a, b) { return !!(!IOS && b.bu && b.bu.test(UA)) - !!(!IOS && a.bu && a.bu.test(UA)); }).map(function (d) {
      return el('div', { className: 'satir' }, [el('div', {}, [d.ad, el('small', { textContent: d.not })]), el('a', { className: 'dugme', href: d.yol, textContent: d.tus || 'İndir', ariaLabel: d.tus ? d.ad + ' için Microsoft Store\'da aç' : d.ad + ' için indir', target: d.tus ? '_blank' : '', rel: d.tus ? 'noopener' : '' })]);
    });
  }
  /* ÖĞRENCİ (Geylani, 27.12.2026): öğretmeninin sınıfına katılmış öğrenci indirebilir; kural uygulamadakiyle aynı (uygulama/src/uygulama.js › _ogrenciHakki) */
  function ogrenciBak() {
    var u = uid;
    $('ogrenci').hidden = false; $('ogretmen').hidden = true;
    document.querySelectorAll('[data-ogretmen]').forEach(function (x) { x.hidden = true; });
    return db.collection('ogrenciBaglari').where('uid', '==', u).get().then(function (s) {
      if (u !== uid) return;
      cizIndir(s.docs.some(function (d) { var b = d.data(); return b.durum === 'onayli' && !b.ky; }) ? dosyaSatirlari()
        : yazili('Uygulama, öğretmeninin sınıfına katılınca açılır. Öğretmeninin verdiği kodu sitede yaz, onaylayınca bu sayfaya dön.', 'index.html', 'Siteye git'));
    });
  }
  function hakBak(yonetici) {
    var u = uid;
    return (yonetici ? Promise.resolve(true) : db.collection('uygulamaHak').doc(u).get().then(function (d) {
      var b = d.exists && d.data().bit; return !!b && b.toMillis() > Date.now();
    })).then(function (acik) {
      if (u !== uid) return;
      cizIndir(acik ? dosyaSatirlari() : yazili('İndirme bu dönem destek veren öğretmenlere açık. Desteğin onaylandıysa birkaç saat sonra yeniden bak.', 'index.html#destek', 'Destek ver'));
    });
  }
  firebase.auth().onAuthStateChanged(function (u) {
    if (birak) { birak(); birak = null; }
    uid = u && !u.isAnonymous ? u.uid : '';
    $('benim').hidden = true;
    if (!uid) { cizIndir(yazili('İndirmek için site hesabınla giriş yap, sonra bu sayfaya dön.', 'index.html', 'Siteye git')); return; }
    var ben = uid;
    db.collection('kullanicilar').doc(ben).get().then(function (d) {
      if (ben !== uid) return;
      var rol = (d.exists && d.data().role) || '';
      if (rol !== 'admin' && rol !== 'teacher') return ogrenciBak();
      deneme = rol === 'admin'; dinle(); return hakBak(deneme);
    }).catch(function () { if (ben === uid) cizIndir([el('p', { className: 'not', textContent: 'Hesabın denetlenemedi. İnternetini denetleyip sayfayı yenile.' })]); });
  });
  function dinle() {
    birak = db.collection(deneme ? 'global' : 'uygulamaCihaz').where('uid', '==', uid).onSnapshot(function (s) {
      var L = s.docs.filter(function (d) { return d.data().tur === 'sinif'; })
        .sort(function (a, b) { return String(a.data().ad).localeCompare(String(b.data().ad), 'tr', { numeric: true }); });
      $('benim').hidden = s.empty;
      $('liste').replaceChildren.apply($('liste'), L.length ? L.map(function (d) { return satir(d.id.replace('uygulamaCihaz~', ''), d.data()); }) : [el('p', { textContent: 'Henüz sınıf paketi hazırlamadın.' })]);
    }, function () { });
  }

  function onalti(b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  $('sifre').addEventListener('submit', function (o) {
    o.preventDefault();
    var g = this.querySelector('input'), sifre = g.value, tuz = crypto.getRandomValues(new Uint8Array(16));
    crypto.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: 150000 }, k, 256); })
      .then(function (b) { return belge('uygulamaAyar', uid).set({ tuz: onalti(tuz), ozet: onalti(b), t: zaman() }); })
      .then(function () { g.value = ''; soyle('Sınıf şifren kaydedildi. Sınıftaki uygulamalar internete bağlanınca alır.'); }, hata);
  });
})();
