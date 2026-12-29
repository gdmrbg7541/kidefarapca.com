/* =====================================================================
   BİLDİRİM MERKEZİ                           (sistem/bildirimmerkezi.js)
   ---------------------------------------------------------------------
   27.12.2026 — Geylani: "Bildirimler ve geçmiş bildirimlerin açıldığı
   bi yer yok tam olarak sanki, tüm bildirimler için bi şey yapalım".
     · Başlıktaki zil (#tab-istekler) burayı açar: yeni ve geçmiş bütün
       bildirimler tek listede; dokununca bildirimin kendi kaydı açılır (sistem/bildirim.js). Eskiden zil
       yalnız öğrenci isteklerini açıyordu; o panel listenin üstünde durur.
     · Kayıtları sunucu tutar (functions/bildirim.js › bildirimGecmisi).
       Telefona bildirim almayan da burada görür. Site duyuruları sunucuda
       değil, sistem/siniftayeni.js listesindedir; burada araya katılır.
     · Zildeki sayı: görülmemiş bildirimler + bekleyen öğrenci istekleri.
     · Akıllı tahtadaki uygulamada çalışmaz: öğretmenin bildirimi sınıfın
       önünde görünmez. Kendiliğinden hiçbir yerde açılmaz.
     · Yeni bildirim türü eklenince SIMGE'ye de yazılır.
   İŞLEV: window.KidefMerkez = { ac, kapat, rozet, cikis }
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefMerkez) return;
  var zil = document.getElementById('tab-istekler');
  try {
    if ((window.KIDEF_UYGULAMA || {}).tur === 'sinif') return;
    if (window !== window.top && window.__kidefUst !== true) return;       /* sekmelerin içindeki sayfalar değil, yalnız en üstteki */
  } catch (e) { return; }
  if (!zil) return;

  var SAKLA = 'kidefBildirimler', DK = 60000, GUN = 864e5;
  /* tür: [renk, çizim] */
  var C = {
    kisi: '<circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
    kalp: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    canta: '<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
    ileti: '<path d="M4 5h16v11H9l-5 4z"/>',
    tik: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    odev: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5"/>',
    saat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    yildiz: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>',
    boru: '<path d="M4 10v4h3l8 5V5l-8 5zM18.5 9a4 4 0 0 1 0 6"/>',
    kupa: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
    ekran: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M10 8.5l4 2.5-4 2.5zM8 21h8"/>',
    zil: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'
  };
  var SIMGE = {
    kayit: ['#1F6FB2', 'kisi'], istek: ['#1F6FB2', 'kisi'], destek: ['#C2394B', 'kalp'], siparis: ['#8A5A12', 'canta'],
    iletisim: ['#6B45B8', 'ileti'], ogrmesaj: ['#6B45B8', 'ileti'], yanit: ['#6B45B8', 'ileti'], sonuc: ['#0E7C6B', 'tik'], onay: ['#0E7C6B', 'tik'],
    gorev: ['#B34700', 'odev'], songun: ['#C2394B', 'saat'], not: ['#8A5A12', 'yildiz'], sinifduyuru: ['#1F6FB2', 'boru'], duyuru: ['#B34700', 'boru'],
    meydan: ['#8A5A12', 'kupa'], canli: ['#C2394B', 'ekran']
  };
  function ciz(ad, en) { return '<svg viewBox="0 0 24 24" width="' + en + '" height="' + en + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + C[ad] + '</svg>'; }

  var V = null, istek = { sayi: 0, yazi: '' }, sonSor = 0, soruluyor = null, hata = false;
  var kok = null, odak = null, acikG = 0, acikYeni = [];

  function kisi() { try { var u = firebase.auth().currentUser; return u && !u.isAnonymous ? u : null; } catch (e) { return null; } }
  function rol() { try { return appState.userRole || 'student'; } catch (e) { return 'student'; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------- kayıtlar */
  function siteDuyurulari() {
    if (rol() === 'student') return [];                                    /* duyurular öğretmenlere yazılır */
    return (window.KIDEF_SINIFTA_YENI || []).filter(function (x) { return x && x.t && x.b; })
      .map(function (x) { return { u: 'duyuru', b: x.b, m: x.m || '', t: Date.parse(x.t + 'T09:00:00+03:00'), i: x.t + '|' + x.b, e: 'duyuru:' + x.t + '|' + x.b, gunluk: true }; });
  }
  function ustDuyuru() { var L = siteDuyurulari(); return L.length ? L[0].i : ''; }
  /* en son görülen duyurunun üstündekiler yeni; o kayıt listeden silindiyse tarihi daha yeni olanlar */
  function yeniDuyuru() {
    var L = siteDuyurulari(), d = V && V.d, k = -1;
    if (!d) return [];
    L.forEach(function (x, i) { if (x.i === d) k = i; });
    return (k >= 0 ? L.slice(0, k) : L.filter(function (x) { return x.i.slice(0, 10) > d.slice(0, 10); })).map(function (x) { return x.i; });
  }
  function sayi() {
    if (!V) return istek.sayi;
    /* bekleyen istekler ayrıca sayıldığı için bildirimleri ikinci kez sayılmaz */
    return istek.sayi + V.l.filter(function (x) { return x.t > V.g && !(istek.sayi && x.u === 'istek'); }).length + yeniDuyuru().length;
  }
  function yukle(u) {
    V = null;
    try { var s = JSON.parse(localStorage.getItem(SAKLA) || 'null'); if (s && s.uid === u.uid) V = s; else localStorage.removeItem(SAKLA); } catch (e) { }
  }
  function sakla(r, uid) {
    V = { uid: uid, l: r.l || [], g: r.g || 0, d: r.d || '' };
    try { localStorage.setItem(SAKLA, JSON.stringify(V)); } catch (e) { }
  }
  function sor(goruldu) {
    var u = kisi();
    if (!u || navigator.onLine === false) return Promise.resolve();
    if (soruluyor && !goruldu) return soruluyor;
    sonSor = Date.now();
    var is = firebase.app().functions('europe-west1').httpsCallable('bildirimGecmisi')({ goruldu: !!goruldu, duyuru: ustDuyuru() }).then(function (r) {
      hata = false;
      if ((kisi() || {}).uid === u.uid && r.data && Array.isArray(r.data.l)) sakla(r.data, u.uid);
    }, function (e) { hata = true; console.warn('bildirimler okunamadı:', e && e.code); }).then(function () { if (soruluyor === is) soruluyor = null; rozet(); });
    return (soruluyor = is);
  }

  /* ------------------------------------------------- zil */
  /* hesap/ogrencihesap.js › rozetGuncelle çağırır: bekleyen istek sayısı ve öğrencinin öğretmen satırı */
  function rozet(i) {
    if (i) istek = i;
    var u = kisi(), n = u ? sayi() : 0, r = document.getElementById('tab-istek-rozet'), ad = n ? n + ' yeni bildirim' : 'Bildirimler';
    var gor = u ? 'inline-flex' : 'none';
    if (zil.style.display !== gor) zil.style.display = gor;
    zil.title = ad; zil.setAttribute('aria-label', ad);
    zil.classList.toggle('kd-var', n > 0);
    if (r) { r.textContent = n ? (n > 99 ? '99+' : String(n)) : ''; r.style.display = n ? 'block' : 'none'; }
    if (kok && !kok.hidden) govde();
  }

  /* ------------------------------------------------- pencere */
  function stil() {
    var s = document.createElement('style');
    s.textContent = [
      '#kidefMerkez{position:fixed; inset:0; z-index:2147482600; background:rgba(15,23,42,.46); display:flex; justify-content:flex-end; font-family:inherit; color:#23394A; text-align:left;}',
      '#kidefMerkez[hidden]{display:none;}',
      '#kidefMerkez .km{width:min(440px,100vw); height:100%; display:flex; flex-direction:column; background:#F6F8FA; box-shadow:-12px 0 36px rgba(15,23,42,.28); animation:kmGel .24s cubic-bezier(.22,1,.36,1);}',
      '@keyframes kmGel{from{transform:translateX(40px); opacity:0;}}',
      '#kidefMerkez .km-ust{display:flex; align-items:center; gap:4px; padding:10px 8px 10px 18px; padding-top:calc(10px + env(safe-area-inset-top)); color:#fff; background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%);}',
      '#kidefMerkez h2{all:unset; flex:1; font-size:1.25rem; font-weight:700; color:#fff;}',
      '#kidefMerkez .km-ust button{width:48px; height:48px; display:grid; place-items:center; border:0; border-radius:12px; background:transparent; color:#fff; cursor:pointer;}',
      '#kidefMerkez .km-ust button:hover{background:rgba(255,255,255,.18);}',
      '#kidefMerkez .km-ic{flex:1; overflow-y:auto; overscroll-behavior:contain; padding:12px 12px calc(20px + env(safe-area-inset-bottom));}',
      '#kidefMerkez h3{all:unset; display:block; margin:16px 6px 8px; font-size:.95rem; font-weight:700; color:#4A5B67;}',
      '#kidefMerkez .km-s{all:unset; box-sizing:border-box; width:100%; display:flex; gap:12px; align-items:flex-start; padding:12px; margin-bottom:6px; border-radius:14px; background:#fff; border:1px solid #E1E7EC; cursor:pointer; -webkit-tap-highlight-color:transparent;}',
      '#kidefMerkez .km-s:hover{border-color:#E67E22;} #kidefMerkez .km-s:active{background:#FFF6EA;}',
      '#kidefMerkez .km-s.yeni{background:#FFF3E2; border-color:#F2C48A;}',
      '#kidefMerkez .km-i{flex:none; width:40px; height:40px; border-radius:12px; display:grid; place-items:center; color:#fff;}',
      '#kidefMerkez .km-y{flex:1; min-width:0; font-size:1rem; line-height:1.4; overflow-wrap:anywhere;}',
      '#kidefMerkez .km-y b{display:block;} #kidefMerkez .km-y span{color:#4A5B67; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden;}',
      '#kidefMerkez .km-y small{display:block; margin-top:2px; font-size:.86rem; color:#5B6B77;}',
      '#kidefMerkez .km-say{align-self:center; min-width:26px; height:26px; line-height:26px; border-radius:13px; text-align:center; background:#C0392B; color:#fff; font-size:.9rem; font-weight:700;}',
      '#kidefMerkez .km-bos{margin:40px 20px; text-align:center; color:#4A5B67; line-height:1.5;} #kidefMerkez .km-bos svg{color:#B4C0CA; display:block; margin:0 auto 12px;}',
      '#kidefMerkez .km-not{margin:0 0 10px; padding:10px 12px; border-radius:12px; background:#FFF4DF; border:1px solid #F0CF94; color:#5E430F;}',
      '#kidefMerkez button:focus-visible{outline:3px solid #1F6FB2; outline-offset:2px;} #kidefMerkez .km-ust button:focus-visible{outline-color:#fff;}',
      '@media (prefers-reduced-motion:reduce){#kidefMerkez .km{animation:none;}}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function kur() {
    stil();
    kok = document.createElement('div');
    kok.id = 'kidefMerkez'; kok.hidden = true;
    kok.innerHTML = '<section class="km" role="dialog" aria-modal="true" aria-labelledby="kmBaslik"><div class="km-ust"><h2 id="kmBaslik">Bildirimler</h2>' +
      '<button type="button" data-km="ayar" title="Bildirim ayarları" aria-label="Bildirim ayarları"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button>' +
      '<button type="button" data-km="kapat" title="Kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="km-ic"></div></section>';
    kok.addEventListener('click', function (e) {
      if (e.target === kok) return kapat();
      var d = e.target.closest('[data-km]'), is = d && d.getAttribute('data-km');
      if (!is) return;
      kapat();
      if (is === 'istek') { if (window.OH && OH.istekPaneliAc) OH.istekPaneliAc(); }
      else if (is === 'ayar') { if (window.KidefBildirim) KidefBildirim.ayarAc(); }
      else if (is === 'tur' && window.KidefBildirim) KidefBildirim.ac(d.getAttribute('data-tur'), d.getAttribute('data-etiket'));
    });
    kok.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); kapat(); return; }
      if (e.key !== 'Tab') return;
      var L = kok.querySelectorAll('button'), ilk = L[0], son = L[L.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    });
    document.body.appendChild(kok);
  }
  function gunBasi(t) { var d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function zaman(x, simdi) {
    var d = new Date(x.t), fark = simdi - x.t, saat = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    if (x.gunluk) return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    if (fark < DK) return 'Az önce';
    if (fark < 60 * DK) return Math.floor(fark / DK) + ' dakika önce';
    return x.t >= gunBasi(simdi) - GUN ? saat : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ', ' + saat;
  }
  function satir(x, yeni, simdi) {
    var s = SIMGE[x.u] || ['#4A5B67', 'zil'];
    return '<button type="button" class="km-s' + (yeni ? ' yeni' : '') + '" data-km="tur" data-tur="' + esc(x.u) + '" data-etiket="' + esc(x.e) + '"><span class="km-i" style="background:' + s[0] + '">' + ciz(s[1], 22) + '</span>' +
      '<span class="km-y"><b>' + esc(x.b) + '</b>' + (x.m ? '<span>' + esc(x.m) + '</span>' : '') + '<small>' + esc(zaman(x, simdi)) + '</small></span></button>';
  }
  function govde() {
    var ic = kok.querySelector('.km-ic'), simdi = Date.now(), bugun = gunBasi(simdi), h = '', once = '', ust = ic.scrollTop, o = document.activeElement, sira = o && ic.contains(o) ? [].indexOf.call(ic.querySelectorAll('button'), o) : -1;
    var ogr = rol() === 'student', L = ((V && V.l) || []).concat(siteDuyurulari()).sort(function (a, b) { return b.t - a.t; });
    if (navigator.onLine === false) h += '<p class="km-not">İnternet yok. En son alınan bildirimler gösteriliyor.</p>';
    else if (hata) h += '<p class="km-not">Yeni bildirimler alınamadı. Biraz sonra yeniden açıp dene.</p>';
    if (istek.sayi || (ogr && istek.yazi)) h += '<button type="button" class="km-s' + (istek.sayi ? ' yeni' : '') + '" data-km="istek" data-internet="' + (ogr ? 'Öğretmenlerim' : 'Öğrenci istekleri') + '"><span class="km-i" style="background:#1F6FB2">' + ciz('kisi', 22) + '</span><span class="km-y"><b>' +
      (ogr ? 'Öğretmenlerim' : 'Bekleyen öğrenci istekleri') + '</b><span>' + esc(istek.yazi) + '</span></span>' + (istek.sayi ? '<span class="km-say">' + istek.sayi + '</span>' : '') + '</button>';
    var yeniMi = function (x) { return x.i ? acikYeni.indexOf(x.i) >= 0 : x.t > acikG; };
    L.filter(yeniMi).concat(L.filter(function (x) { return !yeniMi(x); })).forEach(function (x) {
      var y = yeniMi(x), g = y ? 'Yeni' : x.t >= bugun ? 'Bugün' : x.t >= bugun - GUN ? 'Dün' : 'Daha önce';
      if (g !== once) { h += '<h3>' + g + '</h3>'; once = g; }
      h += satir(x, y, simdi);
    });
    if (!L.length) h += '<div class="km-bos">' + ciz('zil', 48) + (V || hata || navigator.onLine === false ? (ogr ? 'Henüz bildirimin yok. Yeni ödev, not ve öğretmeninin duyuruları burada görünür.' : 'Henüz bildirimin yok.') : 'Bildirimler yükleniyor.') + '</div>';
    ic.innerHTML = h; ic.scrollTop = ust;
    if (sira >= 0) { var b = ic.querySelectorAll('button')[sira]; if (b) b.focus({ preventScroll: true }); }
  }
  function ac() {
    if (!kisi()) return;
    if (!kok) kur();
    if (window.KidefYanMenu && KidefYanMenu.kapat) KidefYanMenu.kapat();
    odak = document.activeElement; kok.hidden = false;
    /* neyin yeni olduğu bu açılışta sabit kalır; zildeki sayı hemen söner */
    acikG = V ? V.g : Infinity; acikYeni = yeniDuyuru();
    govde(); kok.querySelector('.km-ic').scrollTop = 0;
    kok.querySelector('[data-km="kapat"]').focus({ preventScroll: true });
    if (V && navigator.onLine !== false) { V.g = Math.max(V.g, Date.now()); if (V.d) V.d = ustDuyuru() || V.d; }
    if (V) sor(true);
    else sor().then(function () { if (!V) return; acikG = V.g; acikYeni = yeniDuyuru(); if (!kok.hidden) { govde(); sor(true); } });      /* ilk kez: önce neyin yeni olduğu öğrenilir */
    rozet();
  }
  function kapat() {
    if (!kok || kok.hidden) return;
    kok.hidden = true;
    if (odak && odak.focus) try { odak.focus({ preventScroll: true }); } catch (e) { }
  }
  /* ortak bilgisayarda sonraki kişi görmesin */
  function cikis() { V = null; istek = { sayi: 0, yazi: '' }; kapat(); try { localStorage.removeItem(SAKLA); } catch (e) { } rozet(); }

  window.KidefMerkez = { ac: ac, kapat: kapat, rozet: rozet, cikis: cikis };
  if (window.OH && OH.zilDurumu) istek = OH.zilDurumu;
  function tazele(enAz) { if (document.visibilityState === 'visible' && kisi() && Date.now() - sonSor > enAz) sor(); }
  firebase.auth().onAuthStateChanged(function (u) {
    if (!u || u.isAnonymous) { cikis(); return; }
    if (!V || V.uid !== u.uid) yukle(u);
    rozet();
    setTimeout(function () { tazele(DK); }, 4000);                         /* açılışı yavaşlatmasın */
  });
  setInterval(function () { tazele(5 * DK - 1000); }, 5 * DK);
  document.addEventListener('visibilitychange', function () { tazele(DK); });
  window.addEventListener('online', function () { tazele(0); });
})();
