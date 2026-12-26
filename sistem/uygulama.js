/* BİLGİSAYAR UYGULAMASI SAYFASI (uygulama.html, 25.12.2026) — öğretmen: "siteden sınıfın kilidini kontrol edebilmeli".
   uygulamaCihaz/{öğretmen}__{seviye}__{sınıf}.kilit = 'kilitli' | 'acik' (kilitT: ne zaman): sınıftaki uygulama uygular.
   uygulamaAyar/{öğretmen} = {tuz, ozet, t}: sınıf şifresinin özeti (uygulama/src/kilit.js ile aynı hesap).
   Bu iki koleksiyonun kuralları yayınlanana kadar yönetici denemesinin kayıtları global/uygulamaCihaz~… ve global/uygulamaAyar~… belgelerindedir
   (uygulama/src/deneme.js ile aynı yer): asıl yere izin yoksa oraya bakılır. */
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
  firebase.auth().onAuthStateChanged(function (u) {
    if (birak) { birak(); birak = null; }
    uid = u && !u.isAnonymous ? u.uid : '';
    $('benim').hidden = true;
    if (!uid) return;
    deneme = false; dinle();
  });
  function dinle() {
    birak = db.collection(deneme ? 'global' : 'uygulamaCihaz').where('uid', '==', uid).onSnapshot(function (s) {
      var L = s.docs.filter(function (d) { return d.data().tur === 'sinif'; })
        .sort(function (a, b) { return String(a.data().ad).localeCompare(String(b.data().ad), 'tr', { numeric: true }); });
      $('benim').hidden = s.empty;
      $('liste').replaceChildren.apply($('liste'), L.length ? L.map(function (d) { return satir(d.id.replace('uygulamaCihaz~', ''), d.data()); }) : [el('p', { textContent: 'Henüz sınıf paketi hazırlamadın.' })]);
    }, function (e) { if (!deneme && e.code === 'permission-denied') { deneme = true; dinle(); } });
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
