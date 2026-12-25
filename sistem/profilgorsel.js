/* =====================================================================
   PROFİL GÖRSELİ ve UYGULAMA SİMGESİ              (sistem/profilgorsel.js)
   ---------------------------------------------------------------------
   26.12.2026 — öğretmen: "profil ayarlarından seçebilelim, sitede profil
   görseli olsun, uygulamada uygulama görseli".
     · PROFİL GÖRSELİ: başlıktaki yuvarlakta, profil üst kartında ve
       Sınıflarım kimlik kartında baş harflerin yerine geçer. Hesapla gezer:
       kullanicilar/{uid}.profilGorsel (yeni kural gerekmez); bu cihazdaki
       kopyası 'kidefProfilGorsel' = { u: uid, g: kimlik }.
     · UYGULAMA SİMGESİ: yalnız uygulamada görünür; bu cihazın ayarıdır.
       Uygulamanın köprüsü: KIDEF_UYGULAMA.simge() ve .simgeSec(kimlik).
     · Çizimler sistem/profil-gorsel/<kimlik>.svg (hareketli) ve .webp
       (durağan). Listede ve başlıkta durağanı durur; hareketli olan yalnız
       profildeki ve seçme penceresindeki tek büyük görseldir (kasmasın).
       Üreten betikler: proje dosyaları › simge/ (cikti.py).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefProfilGorsel) return;
  var LISTE = [
    { id: 'kapi', ad: 'Harf Kapısı', not: 'Kemerinde «العربية» yazan kapı bir kitaba açılıyor.' },
    { id: 'usturlap', ad: '28 Harfli Usturlap', not: 'Gök ölçerin çevresinde Arap alfabesinin 28 harfi.' },
    { id: 'dad', ad: 'Dâd Madalyonu', not: 'Arapçanın simge harfi ض, lale desenli bir madalyonda.' },
    { id: 'sehir', ad: 'Kitaptan Çıkan Şehir', not: 'Açılan kitaptan kubbeler, hurmalar ve harfler yükseliyor.' },
    { id: 'fanus', ad: 'Işık Feneri', not: 'Renkli camlı fenerin alevinde ن harfi.' },
    { id: 'deve', ad: 'Harf Kervanı', not: 'Devenin yükü kendi adı: ج م ل.' },
    { id: 'hudhud', ad: 'Mektup Getiren Hüdhüd', not: 'Gagasındaki mektubun mührü ك.' },
    { id: 'hokka', ad: 'Hokka ve Kamış Kalem', not: 'Mürekkepten harfler yükseliyor.' }
  ];
  var KEY = 'kidefProfilGorsel', YOL = 'sistem/profil-gorsel/', SURUM = 'ed4aafd0';

  function gecerli(g) { for (var i = 0; i < LISTE.length; i++) if (LISTE[i].id === g) return LISTE[i]; return null; }
  function kisi() { try { var u = firebase.auth().currentUser; return u && !u.isAnonymous ? u : null; } catch (e) { return null; } }
  function secili() {
    var u = kisi(), k = null;
    try { k = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    return u && k && k.u === u.uid && gecerli(k.g) ? k.g : '';
  }
  function yerelYaz(uid, g) { try { localStorage.setItem(KEY, JSON.stringify({ u: uid, g: g })); } catch (e) { } }
  function duragan() {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('dusuk-guc'); } catch (e) { return false; }
  }
  function adres(g, canli) { return YOL + g + (canli && !duragan() ? '.svg' : '.webp') + '?v=' + SURUM; }
  function resim(g, canli) { return '<img class="kpg-resim" src="' + adres(g, canli) + '" alt="" draggable="false">'; }
  function kopru() { try { var k = window.KIDEF_UYGULAMA || window.top.KIDEF_UYGULAMA; return k && k.simgeSec ? k : null; } catch (e) { return null; } }

  /* --- görselin göründüğü yerler: baş harfler durur, görsel üstüne biner (yüklenmezse harfler görünür) --- */
  function koy(el, g, canli) {
    if (!el) return;
    var r = el.querySelector(':scope > .kpg-resim');
    if (!g) { if (r) r.remove(); return; }
    if (r && r.getAttribute('data-g') === g) return;
    if (r) r.remove();
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.insertAdjacentHTML('afterbegin', resim(g, canli));
    r = el.firstChild;
    r.setAttribute('data-g', g);
    r.onerror = function () { r.style.display = 'none'; };
  }
  function yenile() {
    var g = secili();
    stil();
    koy(document.querySelector('#user-info .uinfo-avatar'), g);
    koy(document.querySelector('#pgHero .pg-bas'), g, true);
    koy(document.querySelector('#llProfilKart .ll-pk-avatar'), g);
  }
  /* oturum belgesi okununca (hesap/auth.js): başka cihazda seçilen görsel gelir */
  function bulut(uid, g) {
    yerelYaz(uid, gecerli(g) ? g : '');
    yenile();
  }
  function sec(g) {
    var u = kisi();
    if (!u) return Promise.reject(new Error('giris'));
    var once = secili();
    yerelYaz(u.uid, g); yenile();
    /* internet yoksa yazma sırada bekler; pencere onu beklemez */
    var p = firebase.firestore().collection('kullanicilar').doc(u.uid).update({ profilGorsel: g });
    return Promise.race([p, new Promise(function (ok) { setTimeout(ok, 4000); })]).catch(function (e) {
      yerelYaz(u.uid, once); yenile(); throw e;
    });
  }

  /* ---------------------------------------------------------------- stil */
  function stil() {
    if (document.getElementById('kpgStil')) return;
    var s = document.createElement('style');
    s.id = 'kpgStil';
    s.textContent = [
      '.kpg-resim{position:absolute; left:0; top:0; width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; pointer-events:none;}',
      '#pgHero .pg-av.kpg-tus{cursor:pointer; -webkit-tap-highlight-color:transparent; outline:none;}',
      '#pgHero .pg-av.kpg-tus:focus-visible{box-shadow:0 0 0 4px #FFE082; border-radius:50%;}',
      '#pgHero .kpg-kalem{position:absolute; right:-3px; bottom:-1px; width:32px; height:32px; border-radius:50%; background:#fff; color:#D84315; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 9px rgba(0,0,0,.28);}',
      '#pgHero .kpg-kalem svg{width:17px; height:17px;}',
      '#pgHero .kpg-tus .pg-nokta{right:auto; left:4px;}',
      '#kpgPerde{position:fixed; left:0; top:0; right:0; bottom:0; z-index:2147483000; background:rgba(8,38,42,.62); display:flex; align-items:center; justify-content:center; padding:14px; box-sizing:border-box;}',
      '#kpgPerde *{box-sizing:border-box;}',
      '#kpgKutu{position:relative; background:#FFFDF7; color:#23394A; border-radius:24px; width:100%; max-width:820px; max-height:100%; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 70px rgba(0,0,0,.4); font-family:inherit;}',
      '#kpgKutu button{font-family:inherit; cursor:pointer; -webkit-tap-highlight-color:transparent;}',
      '#kpgKutu button:focus-visible{outline:3px solid #F39C12; outline-offset:2px;}',
      '.kpg-ust{display:flex; align-items:center; gap:10px; padding:14px 16px 10px; flex:none;}',
      '.kpg-ust h3{margin:0; font-size:1.25rem; flex:1; color:#0E7C6B;}',
      '.kpg-kapat{width:44px; height:44px; border:0; border-radius:50%; background:#F1EBDD; color:#5A4034; display:flex; align-items:center; justify-content:center; padding:0;}',
      '.kpg-kapat svg{width:20px; height:20px;}',
      '.kpg-sek{display:flex; gap:8px; padding:0 16px 10px; flex:none;}',
      '.kpg-sek button{flex:1; min-height:46px; border-radius:14px; border:2px solid #CFE8E1; background:#fff; color:#0E7C6B; font-size:1rem; font-weight:700; padding:6px 10px;}',
      '.kpg-sek button[aria-selected="true"]{background:#16A085; border-color:#16A085; color:#fff;}',
      '.kpg-govde{display:grid; grid-template-columns:270px 1fr; gap:18px; padding:6px 16px 16px; overflow:auto; -webkit-overflow-scrolling:touch;}',
      '.kpg-buyuk{text-align:center;}',
      '.kpg-cerceve{position:relative; width:230px; height:230px; margin:4px auto 12px; border-radius:50%; background:#E6FAF3; color:#0E7C6B; font-size:4.6rem; font-weight:800; display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 6px #fff, 0 12px 30px rgba(14,90,80,.28);}',
      '.kpg-simge .kpg-cerceve, .kpg-simge .kpg-cerceve .kpg-resim, .kpg-simge .kpg-ic, .kpg-simge .kpg-ic .kpg-resim{border-radius:22%;}',
      '.kpg-buyuk b{display:block; font-size:1.12rem;} .kpg-buyuk p{margin:4px 0 12px; font-size:.92rem; line-height:1.4; color:#5B6B77; min-height:2.6em;}',
      '.kpg-sec{width:100%; min-height:50px; border:0; border-radius:14px; background:#D84315; color:#fff; font-size:1.05rem; font-weight:700;}',
      '.kpg-sec[disabled]{background:#DCEFE9; color:#0E7C6B; cursor:default;}',
      '.kpg-izgara{display:grid; grid-template-columns:repeat(3,1fr); gap:10px; align-content:start;}',
      '.kpg-oge{border:3px solid transparent; border-radius:18px; background:#fff; padding:8px 6px 9px; font-size:.86rem; line-height:1.2; color:#23394A; box-shadow:0 2px 8px rgba(30,60,90,.09); display:flex; flex-direction:column; align-items:center; gap:7px;}',
      '.kpg-oge[aria-pressed="true"]{border-color:#F39C12; background:#FFF7E3;}',
      '.kpg-ic{position:relative; width:84px; height:84px; flex:none; border-radius:50%; background:#E6FAF3; color:#0E7C6B; display:flex; align-items:center; justify-content:center; font-size:1.7rem; font-weight:800;}',
      '.kpg-ic i{position:absolute; right:-6px; bottom:-4px; width:26px; height:26px; border-radius:50%; background:#16A085; border:3px solid #fff; color:#fff; display:flex; align-items:center; justify-content:center;} .kpg-ic i svg{width:13px; height:13px;}',
      '.kpg-bilgi{padding:0 16px 14px; margin:0; font-size:.88rem; line-height:1.4; color:#5B6B77; flex:none;}',
      '@media (max-width:640px){#kpgPerde{padding:8px;} .kpg-govde{grid-template-columns:1fr; gap:12px;} .kpg-cerceve{width:150px; height:150px; font-size:3rem; margin-bottom:8px;} .kpg-buyuk p{min-height:0;}' +
        ' .kpg-buyuk{position:sticky; top:-6px; background:#FFFDF7; z-index:2; padding-bottom:8px;} .kpg-ic{width:72px; height:72px;} .kpg-oge{font-size:.78rem;}}',
      '@media (max-width:640px) and (max-height:620px), (max-height:460px){.kpg-buyuk{position:static;} .kpg-cerceve{width:120px; height:120px;}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* -------------------------------------------------------------- pencere */
  var CARPI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  var TIK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.500l5 5L20 6.5"/></svg>';
  var KALEM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4.500L16.5 4a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8.5 19z"/><path d="M14.5 6l3.5 3.5"/></svg>';
  function basHarf() { var e = document.querySelector('#pgHero .pg-bas'); return e ? e.textContent : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kapat() { var p = document.getElementById('kpgPerde'); if (p) { p.remove(); document.removeEventListener('keydown', tus, true); if (kapat.odak) try { kapat.odak.focus(); } catch (e) { } } }
  function tus(e) { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } }
  function ac(sekme) {
    stil(); kapat();
    kapat.odak = document.activeElement;
    var K = kopru(), hal = { sekme: K && sekme === 'simge' ? 'simge' : 'profil' };
    function simdiki() { return hal.sekme === 'simge' ? (gecerli(K.simge()) ? K.simge() : 'kapi') : secili(); }
    var p = document.createElement('div');
    p.id = 'kpgPerde';
    p.innerHTML = '<div id="kpgKutu" role="dialog" aria-modal="true" aria-label="Görsel seç"></div>';
    p.addEventListener('click', function (e) { if (e.target === p) kapat(); });
    document.addEventListener('keydown', tus, true);
    document.body.appendChild(p);
    var kutu = p.firstChild, bakilan = simdiki(), mesaj = '';
    function ciz() {
      var s = hal.sekme === 'simge', su = simdiki(), b = gecerli(bakilan), govde = kutu.querySelector('.kpg-govde'), kay = govde ? govde.scrollTop : 0;
      var L = (s ? [] : [{ id: '', ad: 'Baş harflerim' }]).concat(LISTE);
      kutu.innerHTML = '<div class="kpg-ust"><h3>' + (s ? 'Uygulama simgem' : 'Profil görselim') + '</h3><button type="button" class="kpg-kapat" aria-label="Kapat">' + CARPI + '</button></div>' +
        (K ? '<div class="kpg-sek" role="tablist"><button type="button" role="tab" data-s="profil" aria-selected="' + !s + '">Profil görseli</button><button type="button" role="tab" data-s="simge" aria-selected="' + s + '">Uygulama simgesi</button></div>' : '') +
        '<div class="kpg-govde' + (s ? ' kpg-simge' : '') + '"><div class="kpg-buyuk"><div class="kpg-cerceve">' + (b ? resim(b.id, true) : esc(basHarf())) + '</div>' +
        '<b>' + esc(b ? b.ad : 'Baş harflerim') + '</b><p>' + esc(b ? b.not : 'Görsel yerine adının baş harfleri görünür.') + '</p>' +
        '<button type="button" class="kpg-sec"' + (su === bakilan ? ' disabled>Kullanılıyor' : '>Bunu kullan') + '</button></div>' +
        '<div class="kpg-izgara">' + L.map(function (x) {
          return '<button type="button" class="kpg-oge" data-g="' + x.id + '" aria-pressed="' + (x.id === bakilan) + '"><span class="kpg-ic">' + (x.id ? resim(x.id) : esc(basHarf())) + (x.id === su ? '<i>' + TIK + '</i>' : '') + '</span>' + esc(x.ad) + '</button>';
        }).join('') + '</div></div>' +
        '<p class="kpg-bilgi" aria-live="polite">' + esc(mesaj || (s ? 'Bu cihazdaki uygulamanın simgesi değişir. Ana ekranda simge hareketsiz durur.'
          : K ? 'Görselin bu hesapla açtığın bütün cihazlarda görünür.' : 'Görselin bu hesapla açtığın bütün cihazlarda görünür. Uygulamanın simgesi, uygulamanın içinde buradan seçilir.')) + '</p>';
      kutu.querySelector('.kpg-govde').scrollTop = kay;
    }
    kutu.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      mesaj = '';
      if (t.classList.contains('kpg-kapat')) return kapat();
      if (t.hasAttribute('data-s')) { hal.sekme = t.getAttribute('data-s'); bakilan = simdiki(); return ciz(); }
      if (t.hasAttribute('data-g')) { bakilan = t.getAttribute('data-g'); ciz(); var y = kutu.querySelector('[data-g="' + bakilan + '"]'); if (y) y.focus({ preventScroll: true }); return; }
      if (!t.classList.contains('kpg-sec')) return;
      if (hal.sekme === 'simge') {
        t.disabled = true;
        Promise.resolve(K.simgeSec(bakilan)).then(function (r) { mesaj = r && r.mesaj || 'Simge değişti. Masaüstünde ya da ana ekranda görünmesi birkaç saniye sürebilir.'; ciz(); },
          function () { mesaj = 'Simge değiştirilemedi, yeniden dene.'; ciz(); });
      } else {
        sec(bakilan).catch(function () { mesaj = 'Kaydedilemedi, yeniden dene.'; if (p.parentNode) ciz(); });
        ciz();
      }
    });
    ciz();
    kutu.querySelector('.kpg-kapat').focus();
  }

  /* profil üst kartındaki yuvarlak düğme olur (sistem/profilgorunum.js kartı her çizişinde çağırır) */
  function kart(h) {
    var av = h.querySelector('.pg-av');
    if (!av || !kisi()) return;
    if (!av.classList.contains('kpg-tus')) {
      stil();
      av.classList.add('kpg-tus');
      av.setAttribute('role', 'button'); av.setAttribute('tabindex', '0');
      av.setAttribute('aria-label', 'Profil görselini değiştir'); av.title = 'Profil görselini değiştir';
      av.insertAdjacentHTML('beforeend', '<span class="kpg-kalem" aria-hidden="true">' + KALEM + '</span>');
      av.addEventListener('click', function () { ac(); });
      av.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); } });
    }
    yenile();
  }

  window.KidefProfilGorsel = { LISTE: LISTE, secili: secili, yenile: yenile, bulut: bulut, sec: sec, ac: ac, kart: kart };
  if (window._kpgBulut) bulut(window._kpgBulut[0], window._kpgBulut[1]); else yenile();
})();
