/* ===========================================================================
   KİDEF · GİRİŞ PENCERESİ DAVRANIŞI        (hesap/girisdavranis.js)
   ---------------------------------------------------------------------------
   Öğretmen: "bilgi yarışmasındaki giriş ve kayıt ekranı ile indextekini aynı
   yapalım, indextekinin aynısını istiyorum… tek giriş sayfası olsun, farklı
   yerlerde de olsa."

   Pencerenin HTML'i hesap/girispenceresi.js'te (tek kaynak, index'ten
   çıkarıldı). Pencerenin DÜĞMELERİ index'te hesap/auth.js'teki işlevlere
   bağlı — ama auth.js index'in uygulama katmanı (appState, başlık çubuğu,
   paketler…), başka sayfaya olduğu gibi taşınamaz.

   Bu dosya o boşluğu doldurur: pencerenin işlevlerini YALNIZ EKSİKSE kurar.
   index'te auth.js zaten kurduğu için buradaki hiçbir şey devreye girmez;
   bilgi yarışması gibi sayfalarda ise pencere bu dosyayla çalışır.

   Alan doğrulaması ve kullanıcı belgesi yine hesap/kayitalani.js'ten gelir —
   iki ekran da AYNI belgeyi yazar, öğretmen kaydı aynı onay kapısına düşer.

   Sayfa isterse sonucu dinleyebilir:
       window.KidefGirisDavranis.bittiginde = function (bilgi) { … }
   =========================================================================== */
(function () {
  'use strict';
  if (window.KidefGirisDavranis) return;

  var D = { rol: 'student', girisKipi: true, bittiginde: null };

  function el(id) { return document.getElementById(id); }
  function g(id, v) { var e = el(id); if (e) e.style.display = v; }
  function yaz(id, m) { var e = el(id); if (e) e.innerText = m; }
  function hata(m) { var e = el('hata-mesaji'); if (e) { e.innerText = m || ''; e.style.display = m ? 'block' : 'none'; } }
  /* Firebase hatası → Türkçe (hesap/kayitalani.js). 26.10.2026: ham INVALID_LOGIN_CREDENTIALS çıkıyordu. */
  function hataMetni(e, kip) {
    if (window.KidefKayit && KidefKayit.hataMetni) return KidefKayit.hataMetni(e, kip);
    return (kip === 'kayit' ? 'Kayıt başarısız: ' : 'Giriş başarısız: ') + ((e && e.message) || e);
  }

  /* ----------------------------------------------------- pencere açma/kapama */
  function ac() {
    if (window.KidefGirisPenceresi) window.KidefGirisPenceresi.ac();
    else { var p = el('login-modal'); if (p) p.style.display = 'flex'; }
    hata('');
    arayuzTazele();
  }
  function kapat() {
    if (window.KidefGirisPenceresi) window.KidefGirisPenceresi.kapat();
    else { var p = el('login-modal'); if (p) p.style.display = 'none'; }
  }

  /* --------------------------------------------------------------- arayüz
     auth.js'teki updateAuthUI ile AYNI davranış; tek farkı appState'e
     bakmaması (o index'e özel). */
  function arayuzTazele() {
    hata('');
    var mc = document.querySelector('#login-modal .modal-content');
    if (D.girisKipi) {
      yaz('auth-title', 'Sisteme Giriş Yap');
      yaz('auth-action-btn', 'Giriş Yap');
      yaz('auth-switch-text', 'Hesabınız yok mu?');
      yaz('auth-switch-link', 'Kayıt Ol');
      g('re-password-group', 'none'); g('phone-group', 'none');
      g('student-extra-group', 'none');
      g('sifre-unut-satir', 'block');             /* «Şifremi unuttum» yalnız girişte (26.10.2026) */
      g('teacher-cv-group', 'none'); g('teacher-file-group', 'none');
    } else {
      yaz('auth-title', 'Sisteme Kayıt Ol');
      yaz('auth-action-btn', 'Kayıt Ol');
      yaz('auth-switch-text', 'Zaten hesabınız var mı?');
      yaz('auth-switch-link', 'Giriş Yap');
      /* 'flex' YAPILMAZ: form-group flex satırına dönünce "Şifreyi Onayla"
         etiketi kutunun yanına geçiyor (index'teki nottan). */
      g('re-password-group', 'block'); g('phone-group', 'block');
      g('student-extra-group', 'flex');
      g('sifre-unut-satir', 'none');
      g('teacher-cv-group', 'none'); g('teacher-file-group', 'none');
      g('ogr-kod-grup', D.rol === 'teacher' ? 'none' : 'block');

      /* Öğretmen kaydında meslek sabit "Eğitmen" — index'teki gibi. */
      var mes = el('student-profession');
      if (mes) {
        if (D.rol === 'teacher') {
          mes.value = 'Eğitmen'; mes.readOnly = true;
          mes.style.background = '#F0F4F8'; mes.style.color = '#16A085';
          mes.style.fontWeight = 'bold';
        } else {
          if (mes.value === 'Eğitmen') mes.value = '';
          mes.readOnly = false;
          mes.placeholder = 'Örn: Öğrenci, Mühendis, Doktor…';   /* ÖĞRETMEN KAYIT SORUSU (09.11.2026): örnek «Öğretmen» değil */
          mes.style.background = ''; mes.style.color = ''; mes.style.fontWeight = '';
        }
      }
    }
    if (mc) { mc.style.maxWidth = '450px'; mc.style.width = '90%'; }
  }

  function rolSec(rol) {
    D.rol = rol;
    var t = document.querySelectorAll('#login-modal .role-btn');
    for (var i = 0; i < t.length; i++) t[i].classList.remove('active-role');
    var b = el('btn-' + rol);
    if (b) b.classList.add('active-role');
    g('auth-switch-container', rol === 'admin' ? 'none' : 'block');
    arayuzTazele();
  }

  function kipDegistir() { D.girisKipi = !D.girisKipi; arayuzTazele(); }

  function gozCevir(alanId) {
    var i = el(alanId);
    if (!i) return;
    i.type = (i.type === 'password') ? 'text' : 'password';
    var gorunur = i.type === 'text';
    var tus = i.parentNode && i.parentNode.querySelector('.gz-tus');
    if (tus) {
      tus.setAttribute('aria-pressed', gorunur ? 'true' : 'false');
      tus.setAttribute('title', gorunur ? 'Şifreyi gizle' : 'Şifreyi göster');
      tus.setAttribute('aria-label', gorunur ? 'Şifreyi gizle' : 'Şifreyi göster');
    }
  }

  /* ------------------------------------------------------------- gönderim */
  function mesgul(d) {
    var b = el('auth-action-btn');
    if (!b) return;
    b.disabled = !!d;
    b.style.opacity = d ? '.6' : '';
    b.style.pointerEvents = d ? 'none' : '';
  }

  function gonder() {
    /* ÇİFT KAYIT ENGELİ (11.12.2026): işlem sürerken (tuş kilitli) Enter / ikinci basış bir şey yapmaz */
    var _mt = el('auth-action-btn'); if (_mt && _mt.disabled) return;
    if (typeof firebase === 'undefined' || !firebase.auth) {
      hata('Bağlantı kurulamadı. Sayfayı yenileyip tekrar dene.'); return;
    }
    var email = (el('email') ? el('email').value : '').trim();
    var pass = el('password') ? el('password').value : '';

    /* ---- GİRİŞ ---- */
    if (D.girisKipi) {
      if (!email || !pass) { hata('Lütfen tüm alanları doldurun.'); return; }
      mesgul(true);
      firebase.auth().signInWithEmailAndPassword(email, pass)
        .then(function (c) {
          mesgul(false); kapat();
          if (typeof D.bittiginde === 'function') D.bittiginde({ kip: 'giris', user: c.user });
        })
        .catch(function (e) { mesgul(false); hata(hataMetni(e, 'giris')); });
      return;
    }

    /* ---- KAYIT ---- alanlar ve belge biçimi hesap/kayitalani.js'ten ---- */
    if (!window.KidefKayit) { hata('Kayıt bileşeni yüklenemedi.'); return; }
    var s = window.KidefKayit.dogrula({
      email: email, pass: pass,
      pass2: el('re-password') ? el('re-password').value : '',
      ad: el('student-name') ? el('student-name').value : '',
      meslek: el('student-profession') ? el('student-profession').value : '',
      tel: el('phone') ? el('phone').value : '',
      cinsiyet: el('student-gender') ? el('student-gender').value : ''
    }, { rol: (D.rol === 'teacher') ? 'teacher' : 'student' });       /* AD + SOYAD ZORUNLU (06.11.2026): rol */
    if (!s.tamam) { hata(s.hata); return; }
    /* ÖĞRETMEN KAYIT SORUSU (09.11.2026) — bir öğretmen: "Üye olup öğretmen olmama rağmen profilimde öğrenci
       olarak görünüyorum". Bu pencerede rol sekmesi Öğrenci seçili açılır; meslek öğretmenlik gibiyse kayıttan
       önce sorulur (hesap/kayitalani.js → KidefKayit.rolSor). */
    if (D.rol !== 'teacher' && KidefKayit.ogretmenMeslegi && KidefKayit.rolSor && KidefKayit.ogretmenMeslegi(s.veri.meslek) &&
        D.ogrenciOnay !== KidefKayit.meslekAnahtar(s.veri.meslek)) {
      var he = el('hata-mesaji'), mk = s.veri.meslek;
      if (he) he.style.display = 'block';
      if (KidefKayit.rolSor(he, mk, function () { rolSec('teacher'); },
          function () { D.ogrenciOnay = KidefKayit.meslekAnahtar(mk); gonder(); })) return;
    }

    /* İKİNCİ KAYIT UYARISI (04.12.2026): bu tarayıcıda başka e-postalı öğretmen hesabı varsa önce sorulur
       (hesap/kayitalani.js): «Bu hesapla giriş yap» giriş kipine geçer, e-posta yazılı gelir. */
    if (D.rol === 'teacher' && KidefKayit.ikinciKayitBak && KidefKayit.ikinciKayitSor) {
      var ik = KidefKayit.ikinciKayitBak(s.veri.email), he2 = el('hata-mesaji');
      if (ik && he2) {
        he2.style.display = 'block';
        if (KidefKayit.ikinciKayitSor(he2, ik, s.veri.email, function (b) {
          if (!D.girisKipi) kipDegistir();
          if (el('email')) el('email').value = (b && b.e) || '';
          if (el('password')) { el('password').value = ''; try { el('password').focus(); } catch (x) { } }
        }, gonder)) return;
      }
    }
    var rol = (D.rol === 'teacher') ? 'teacher' : 'student';
    mesgul(true);
    firebase.auth().createUserWithEmailAndPassword(s.veri.email, s.veri.pass)
      .then(function (cred) {
        return firebase.firestore().collection('kullanicilar')
          .doc(cred.user.uid).set(window.KidefKayit.belge(s.veri, rol))
          .then(function () {
            /* İKİNCİ KAYIT UYARISI (04.12.2026): öğretmen hesabı bu tarayıcının belleğine */
            if (rol === 'teacher' && KidefKayit.ogtHatirla) KidefKayit.ogtHatirla(cred.user, { role: 'teacher', ogretmenOnay: 'bekliyor', email: s.veri.email });
            return cred;
          });
      })
      .then(function (cred) {
        mesgul(false); kapat();
        try { alert(window.KidefKayit.bitisMesaji(rol)); } catch (e) {}
        if (typeof D.bittiginde === 'function') D.bittiginde({ kip: 'kayit', rol: rol, user: cred.user });
      })
      .catch(function (e) {
        /* VAR OLAN HESAP (26.10.2026): e-posta kullanımda → aynı şifreyle girilir, belge yoksa
           kayıt belgesi yazılır (hesap/kayitalani.js → KidefKayit.varOlanHesap). Yönetici
           panelden silmiş olabilir; kişi yine onay kuyruğuna düşer. */
        if (KidefKayit.hesapZatenVarMi && KidefKayit.hesapZatenVarMi(e)) {
          KidefKayit.varOlanHesap(s.veri, rol).then(function (r) {
            mesgul(false); kapat();
            if (KidefKayit.ogtHatirla && r.user && r.belge) KidefKayit.ogtHatirla(r.user, r.belge);   /* İKİNCİ KAYIT UYARISI (04.12.2026) */
            try { alert(r.durum === 'yazildi' ? window.KidefKayit.bitisMesaji(rol) : (KidefKayit.zatenKayitliMetni ? KidefKayit.zatenKayitliMetni(r.belge) : 'Bu e-posta ile zaten kayıtlısın; giriş yapıldı.')); } catch (x) {}
            if (typeof D.bittiginde === 'function') D.bittiginde({ kip: r.durum === 'yazildi' ? 'kayit' : 'giris', rol: rol, user: r.user });
          }).catch(function (e2) { mesgul(false); hata(hataMetni(e2, 'kayit')); });
          return;
        }
        mesgul(false); hata(hataMetni(e, 'kayit'));
      });
  }

  /* --------------------------------------------- yalnız EKSİKSE devreye gir
     index'te auth.js bunların hepsini zaten tanımlıyor; orada bu dosya
     hiçbir şeyi değiştirmez. */
  function yedek(ad, islev) {
    if (typeof window[ad] !== 'function') window[ad] = islev;
  }
  yedek('setRole', rolSec);
  yedek('moduDegistir', kipDegistir);
  yedek('togglePassword', gozCevir);
  yedek('closeLoginModal', kapat);
  yedek('showLoginModal', ac);
  yedek('authIslemi', gonder);
  yedek('prefillEmail', function () {
    try {
      var k = localStorage.getItem('savedEmail');
      if (k && el('email') && !el('email').value) el('email').value = k;
    } catch (e) {}
  });
  /* Karekod satırı yalnız qrgiris.js varsa anlamlı; yoksa gizlensin. */
  function qrDenetle() {
    if (typeof window.qrGirisTusu !== 'function') {
      g('qr-giris-satir', 'none'); g('qr-modal-alan', 'none');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', qrDenetle);
  else qrDenetle();

  window.KidefGirisDavranis = {
    ac: ac, kapat: kapat, rolSec: rolSec, kipDegistir: kipDegistir,
    arayuzTazele: arayuzTazele, durum: D
  };
})();
