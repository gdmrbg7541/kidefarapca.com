/* =====================================================================
   HESABIMI SİL                                      (sistem/hesapsil.js)
   ---------------------------------------------------------------------
   27.12.2026 — uygulama Google Play'e konacak: Play, içinde hesap açılan
   uygulamada silme isteğinin uygulamanın içinden verilebilmesini ister.
     · Profilin en altına kapalı «Hesabımı sil» bölümü koyar. İstek,
       yöneticinin mesaj kutusuna (mesajlar, kategori «Hesap silme») düşer;
       silmeyi yönetici yapar, burada hiçbir veri silinmez.
     · Girişsiz anlatım: hesapsil.html (Play kaydındaki adres budur).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefHesapSil) return;
  window.KidefHesapSil = true;
  var gonderildi = '';                    /* isteği bu açılışta gönderen uid */

  function kisi() { try { var u = firebase.auth().currentUser; return u && !u.isAnonymous && u.email ? u : null; } catch (e) { return null; } }
  function rol() { try { return appState.userRole || ''; } catch (e) { return ''; } }
  function ad() { try { return appState.currentUserName || ''; } catch (e) { return ''; } }

  function ciz(k) {
    var u = kisi(), yer = k.querySelector('.hs-yer');
    if (!u) return;
    yer.innerHTML = gonderildi === u.uid
      ? '<p role="status">İsteğin bize ulaştı. Hesabın ve bilgilerin en geç 30 gün içinde silinir. Vazgeçersen Mesajlar bölümünden yaz.</p>'
      : '<p>Hesabın, profil bilgilerin' + (rol() === 'teacher' ? ', sınıf listelerin, notların ve defterlerin' : ', ödev ve sınav sonuçların') +
        ' en geç 30 gün içinde silinir ve geri getirilemez. <a href="hesapsil.html">Nelerin silindiğini oku</a></p>' +
        '<button type="button" class="btn btn-danger" style="min-height:44px;">Hesabımı silmek istiyorum</button><p class="hs-hata" role="alert" style="color:#B3261E;"></p>';
  }
  function gonder(k) {
    var u = kisi(), d = k.querySelector('button'), h = k.querySelector('.hs-hata');
    if (!u || !d) return;
    d.disabled = true; h.textContent = '';
    firebase.firestore().collection('mesajlar').add({
      uid: u.uid, email: u.email, ad: ad() || u.email, from: 'user', kategori: 'Hesap silme',
      text: 'Hesabımın ve bilgilerimin silinmesini istiyorum. (' + u.email + ')',
      createdAt: firebase.firestore.FieldValue.serverTimestamp(), readByAdmin: false, readByUser: true
    }).then(function () { gonderildi = u.uid; ciz(k); }, function () { d.disabled = false; h.textContent = 'İstek gönderilemedi. Bağlantını denetleyip yeniden dene.'; });
  }
  function kart(bolum) {
    var k = document.getElementById('prfHesapSil'), uygun = kisi() && rol() && rol() !== 'admin' && bolum.querySelector('details, .glass-card:not(#prfHesapSil)');
    if (!uygun) { if (k) k.remove(); return; }
    if (k) { if (bolum.lastElementChild !== k) bolum.appendChild(k); return; }
    k = document.createElement('details');
    k.id = 'prfHesapSil'; k.className = 'glass-card profile-accordion';
    k.style.cssText = 'margin-bottom:25px;';
    k.innerHTML = '<summary style="cursor:pointer; display:flex; align-items:center; gap:8px; color:#5A7186; font-weight:700; font-size:1.05rem; list-style:none;"><span>Hesabımı sil</span>' +
      '<span class="acc-chevron" style="margin-left:auto; transition:transform 0.2s;">▸</span></summary><div class="hs-yer" style="margin-top:14px; text-align:left; line-height:1.5;"></div>';
    k.addEventListener('toggle', function () { if (k.open) ciz(k); });
    k.addEventListener('click', function (e) {
      if (!e.target.closest('button')) return;
      var soru = 'Hesabının ve bilgilerinin silinmesini istediğine emin misin?';
      if (typeof window.llOnay === 'function') window.llOnay(soru, function () { gonder(k); }, { evet: 'Silinsin' });
      else if (window.confirm(soru)) gonder(k);
    });
    bolum.appendChild(k);
  }
  function basla() {
    var b = document.getElementById('student-profile-section');
    if (!b) return;
    kart(b);
    new MutationObserver(function () { kart(b); }).observe(b, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
