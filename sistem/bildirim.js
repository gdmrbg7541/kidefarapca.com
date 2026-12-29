/* =====================================================================
   TELEFONA BİLDİRİM                                 (sistem/bildirim.js)
   ---------------------------------------------------------------------
   27.12.2026 — Geylani: "öğretmenin belirlediği saatlerde öğrenci
   istekleri, bildirimleri gidebilir veya siteye yeni bir duyuru
   yapıldığında … Siteye yeni bir öğretmen kaydı geldiğinde bana bildirim
   gelsin".
     · Bildirimi Android uygulaması gösterir (ekran kapalıyken de, sesli);
       kime ve ne zaman gideceğine sunucu karar verir (functions/bildirim.js).
     · Bildirime basınca (29.12.2026, Geylani: "bildirime basıldığında ilgili
       yere gitsin") yalnız sayfa değil, bildirimin kendi kaydı açılır: ödev,
       mesaj, istek, sipariş… öne getirilir ve kısa süre çerçevelenir (hedefe).
       Kaydın kimliği etikettedir: '<tür>:<kimlik>' (functions/bildirim.js › YAZ).
     · Bu dosya: uygulamada girişli kişinin telefonunu hesabına yazar,
       çıkışta siler; profile «Bildirimler» bölümünü koyar (tür ve saat);
       bildirime dokununca ilgili sayfayı açar. Gelen ve geçmiş bildirimlerin
       listesi ayrı dosyada: sistem/bildirimmerkezi.js
     · Kayıt kullanicilar/{uid}.bildirim (yeni kural gerekmez); biçimi
       functions/bildirim.js'in başında. TÜR adları functions/bildirimkural.js
       ile aynıdır; biri değişirse öbürü de değişir.
     · Akıllı tahtada uygulama bildirim köprüsü vermez: öğretmenin
       bildirimi sınıfın önünde görünmez.
   İŞLEV: window.KidefBildirim = { cikis(), ac(tür, etiket), ayarAc() }
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefBildirim) return;
  var TUR = {
    admin: [['kayit', 'Yeni öğretmen kaydı', 'Onay bekleyen öğretmen olunca'], ['destek', 'Destek bildirimi', 'Bir öğretmen ya da öğrenci ödeme bildirince'],
      ['siparis', 'Mağaza siparişi', ''], ['iletisim', 'Siteden gelen mesaj', 'Mesajlar ve kitap hatası bildirimleri']],
    teacher: [['istek', 'Öğrenci isteği', 'Bir öğrenci sınıfına katılmak isteyince'], ['ogrmesaj', 'Öğrenci mesajı', ''], ['sonuc', 'Ödev ve sınav teslimi', 'Aynı ödevin teslimleri tek bildirimde toplanır']],
    student: [['gorev', 'Yeni ödev ve sınav', ''], ['songun', 'Yarın son gün', 'Bitirmediğin ödevin son gününden önceki akşam'], ['not', 'Sınav notu', ''],
      ['sinifduyuru', 'Öğretmenin duyurusu', ''], ['onay', 'Öğretmenin onayı', ''], ['meydan', 'Meydan okuma', ''], ['canli', 'Canlı ders çağrısı', 'Saat seçimini beklemez, hemen gelir']],
    ogt: [['yanit', 'Kidef Arapça’dan mesaj', ''], ['duyuru', 'Site duyuruları', '«Sınıfta Yeni»ye yeni bir şey eklenince']],
    ogr: [['yanit', 'Kidef Arapça’dan mesaj', '']]
  };
  var K = null, SON = null, KAYIT = null, mesaj = '', yaziliyor = '';
  try { K = (window.KIDEF_UYGULAMA || {}).bildirim || null; } catch (e) { }

  function kisi() { try { var u = firebase.auth().currentUser; return u && !u.isAnonymous ? u : null; } catch (e) { return null; } }
  function rol() { try { return appState.userRole || 'student'; } catch (e) { return 'student'; } }
  function belge(u) { return firebase.firestore().collection('kullanicilar').doc(u.uid); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function turler() { var r = rol(); return r === 'admin' ? TUR.admin.concat(TUR.teacher, TUR.ogt) : r === 'teacher' ? TUR.teacher.concat(TUR.ogt) : TUR.student.concat(TUR.ogr); }
  /* eksik alanlar sunucudaki varsayılanla aynı görünür (functions/bildirimkural.js › vakitDuzen) */
  function vakit(b) {
    var v = b.vakit || {}, t = /^(hep|aralik|saatler)$/.test(v.tur) ? v.tur : rol() === 'admin' ? 'hep' : 'aralik';
    return { tur: t, bas: v.bas || '08:00', bit: v.bit || '21:00', saatler: v.saatler && v.saatler.length ? v.saatler.slice(0, 4) : ['12:30', '17:00'] };
  }
  function oku(u) {
    if (KAYIT && KAYIT.uid === u.uid) return Promise.resolve(KAYIT.b);
    return belge(u).get().then(function (s) { KAYIT = { uid: u.uid, b: (s.exists && s.data().bildirim) || {} }; return KAYIT.b; });
  }

  /* ------------------------------------------------- telefonun kaydı (yalnız uygulamada) */
  function telefonYaz() {
    var u = kisi(), d = SON;
    if (!K || !u || !d || !d.no) return;
    if (d.izin && !d.jeton) return;                                        /* adres birazdan gelir */
    var imza = u.uid + '|' + d.no + '|' + (d.izin ? d.jeton : '');
    if (yaziliyor === imza) return;
    yaziliyor = imza;
    oku(u).then(function (b) {
      var c = (b.cihaz || {})[d.no], g = {};
      if (d.izin) {
        if (c && c.j === d.jeton && b.acik !== undefined) return;
        c = { j: d.jeton, ad: String(d.ad || 'Android').slice(0, 60), t: Date.now() };
        g['bildirim.cihaz.' + d.no] = c;
        if (b.acik === undefined) g['bildirim.acik'] = b.acik = true;
      } else {
        if (!c) return;
        g['bildirim.cihaz.' + d.no] = firebase.firestore.FieldValue.delete();
      }
      return belge(u).update(g).then(function () {
        b.cihaz = b.cihaz || {};
        if (d.izin) b.cihaz[d.no] = c; else delete b.cihaz[d.no];
        ciz();
      });
    }).catch(function (e) { yaziliyor = ''; console.warn('bildirim kaydı:', e && (e.code || e.message)); });
  }
  /* çıkıştan hemen önce (hesap/auth.js): bu telefon hesaptan silinir; internet yoksa çıkış beklemez */
  function cikis() {
    var u = kisi(), d = SON;
    yaziliyor = '';
    var b = KAYIT && KAYIT.b; KAYIT = null;
    if (!K || !u || !d || !d.no || !b || !(b.cihaz || {})[d.no]) return Promise.resolve();
    var g = {}; g['bildirim.cihaz.' + d.no] = firebase.firestore.FieldValue.delete();
    return Promise.race([belge(u).update(g), new Promise(function (ok) { setTimeout(ok, 1500); })]).catch(function () { });
  }

  /* ------------------------------------------------- bildirime dokunulunca */
  var SIRA = 0;                                                            /* yeni dokunuş öncekinin aramasını durdurur */
  function kacS(x) { return String(x).replace(/["\\]/g, '\\$&'); }
  function bul(sec) { return function () { return document.querySelector(sec); }; }
  /* f doğru dönene dek bekler (en çok sn saniye), sonra is() */
  function bekle(f, sn, is) {
    var no = SIRA, son = Date.now() + sn * 1000;
    (function bak() {
      if (no !== SIRA) return;
      var t = false; try { t = f(); } catch (e) { }
      if (t || Date.now() > son) is(); else setTimeout(bak, 250);
    })();
  }
  function isaretle(e) {
    if (!document.getElementById('kbHedefStil')) {
      var s = document.createElement('style');
      s.id = 'kbHedefStil';
      s.textContent = '@keyframes kbHedef{0%,100%{outline-color:transparent}15%,75%{outline-color:#F39C12}}' +
        '.kb-hedef{outline:4px solid transparent; outline-offset:2px; border-radius:12px; animation:kbHedef 3s ease both;}' +
        '@media (prefers-reduced-motion:reduce){.kb-hedef{animation:none; outline-color:#F39C12;}}';
      document.head.appendChild(s);
    }
    for (var d = e.parentElement; d; d = d.parentElement) if (d.tagName === 'DETAILS' && !d.open) d.open = true;
    if (e.tagName === 'DETAILS') e.open = true;
    e.classList.add('kb-hedef');
    e.scrollIntoView({ block: e.offsetHeight > innerHeight * 0.7 ? 'start' : 'center' });
    setTimeout(function () { e.classList.remove('kb-hedef'); }, 3200);
  }
  /* Kaydı arar, öne getirir. Liste buluttan gelince yeniden çizilebilir: bulunduktan sonra 3 saniye izlenir.
     Kişi bu arada sayfaya dokunursa bırakılır. Kayıt yoksa (silinmiş, işi bitmiş) yalnız bölümü açık kalır. */
  function hedefe(f) {
    var no = SIRA, son = Date.now() + 12000, once = null, bitti = false, olay = ['pointerdown', 'wheel', 'keydown'];
    function birak() { bitti = true; olay.forEach(function (o) { document.removeEventListener(o, birak, true); }); }
    setTimeout(function () { if (!bitti) olay.forEach(function (o) { document.addEventListener(o, birak, true); }); }, 0);
    (function bak() {
      if (bitti) return;
      if (no !== SIRA || Date.now() > son) { birak(); return; }
      var e = null; try { e = f(); } catch (x) { }
      if (e && e !== once && e.getClientRects().length + (e.closest('details:not([open])') ? 1 : 0)) {
        if (!once) son = Date.now() + 3000;
        once = e; isaretle(e);
      }
      setTimeout(bak, 250);
    })();
  }
  function kayitOku(ad, id) {
    return Promise.race([firebase.firestore().collection(ad).doc(id).get().then(function (s) { return (s.exists && s.data()) || null; }),
      new Promise(function (ok) { setTimeout(ok, 4000, null); })]).catch(function () { return null; });
  }
  function profil() { if (appState.currentView !== 'student-profile-section') changeView('student-profile-section'); }
  function yonetici(bolum) {
    changeView('admin-section'); renderAdminPanel();
    var d = document.getElementById(bolum); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); }
  }
  /* birden çok öğretmeni olan öğrencide kaydın öğretmeni öne alınır; bağlar açılışta geç gelebilir */
  function ogretmeniyle(ad, id, is) {
    var no = SIRA;
    bekle(function () { return window.OH && OH.bagliMi && OH.bagliMi(); }, 8, function () {
      if (!id) { is(); return; }
      kayitOku(ad, id).then(function (v) {
        if (no !== SIRA) return;
        if (v && v.ogretmenUid && window.OH && OH.ogretmenSec) OH.ogretmenSec(v.ogretmenUid);
        is();
      });
    });
  }
  function kidefYazisma() {                                                /* openMyMessages öğretmende ve bağlı öğrencide sınıf mesajlarını açar */
    var m = document.getElementById('myMsgModal'), c = document.getElementById('mymsg-mode');
    m.style.display = 'block';
    if (c) c.style.display = rol() === 'student' || (typeof imVar === 'function' && imVar()) ? 'flex' : 'none';
    myMsgMod('yonetici');
  }
  function ogrenciYeri(uid) {
    var b = null, L = (typeof data !== 'undefined' && data && data.levels) || {};
    Object.keys(L).forEach(function (l) {
      var S = L[l].classes || {};
      Object.keys(S).forEach(function (c) { (S[c].students || []).forEach(function (o, i) { if (!b && o && o.hesapUid === uid) b = [l, c, i]; }); });
    });
    return b;
  }
  var YONETICI = {
    kayit: function (id) { yonetici('admin-onay-details'); if (id) hedefe(bul('.aon-satir[data-aon-uid="' + kacS(id) + '"]')); },
    destek: function (id) { if (window.KidefDestek) KidefDestek.onbellekDusur(); yonetici('admin-orders-details'); if (id) hedefe(function () { var d = document.querySelector('#admin-destek-bekleyen [data-id="' + kacS(id) + '"]'); return d && d.closest('.dst-y-sat'); }); },
    siparis: function (id) {
      var no = SIRA;
      (id ? kayitOku('siparisler', id) : Promise.resolve(null)).then(function (v) {
        if (no !== SIRA) return;
        if (v && v.tur === 'magaza' && window.KidefMagaza) {
          var P = KidefMagaza._durum(); P.yAlt = 'siparisler'; P.suzgec = v.durum === 'bekliyor' ? 'bekleyen' : 'hepsi';
          KidefMagaza.ac('yonetim');
          hedefe(bul('.mgz-sip[data-sip="' + kacS(id) + '"]'));
        } else { yonetici('admin-orders-details'); if (id) hedefe(bul('#admin-orders-list [data-siparis="' + kacS(id) + '"]')); }
      });
    },
    iletisim: function (id) {
      var no = SIRA;
      (id ? kayitOku('mesajlar', id) : Promise.resolve(null)).then(function (v) {
        if (no !== SIRA) return;
        if (v && v.tur === 'kitapHata') {
          _kht.suz.durum = 'hepsi'; _kht.suz.kitap = ''; _kht.suz.ara = ''; _kht.zaman = 0;      /* önbellek değil, yeni kayıt da gelsin */
          yonetici('admin-kitaphata-details');
          hedefe(bul('.kht-kart[data-id="' + kacS(id) + '"]'));
        } else {
          yonetici('admin-messages-details');
          if (v) hedefe(bul('#admin-feedback-list [data-yazan="' + kacS(v.uid || 'anon-' + id) + '"]'));
        }
      });
    }
  };
  var OGRETMEN = {
    istek: function (id) { OH.istekPaneliAc(); if (id) hedefe(function () { return document.getElementById('ohKart_' + id); }); },
    ogrmesaj: function (id) {
      openMyMessages();
      var y = null;
      if (id) bekle(function () { return (y = ogrenciYeri(id)); }, 10, function () { if (y) { myMsgMod('sinif'); imGit('thread', y[0], y[1], y[2]); } });
    },
    sonuc: function (id) {
      var varMi = function () { return GV.gorevlerim.some(function (g) { return g._id === id; }); };
      if (id) GV._seciliGorev = id;
      GV.panelAc(); GV.sekme('sonuc');
      if (id) bekle(function () { return GV.gorevlerim.length; }, 10, function () { if (GV.gorevlerim.length) { if (!varMi()) GV._seciliGorev = null; GV.sekme('sonuc'); } });      /* ödev silinmişse en yenisi */
    }
  };
  function odev(id) { ogretmeniyle('gorevler', id, function () { GV.ogrPanelAc(); if (id) hedefe(bul('#gvOgrGovde [data-gorev="' + kacS(id) + '"]')); }); }
  var OGRENCI = {
    gorev: odev, songun: odev,
    not: function (id) { odev(id.replace(/_[^_]*$/, '')); },               /* sinavNot kimliği: <ödev>_<öğrenci> */
    sinifduyuru: function () { ogretmeniyle('', '', function () { if (OH.bagliMi()) ogrMesajAc(); else profil(); }); },
    onay: function () { bekle(function () { return OH.bagliMi(); }, 8, function () { OH.ogretmenPaneliAc(); }); },
    meydan: function (id) {
      ogretmeniyle('meydan', id, function () { profil(); if (window.KidefMeydan) KidefMeydan.yukle(true); hedefe(function () { return (id && document.querySelector('[data-meydan="' + kacS(id) + '"]')) || document.getElementById('prfMeydan'); }); });
    }
  };
  var HERKES = {
    toplu: function () { KidefMerkez.ac(); },
    yanit: kidefYazisma,
    duyuru: function (imza) {
      changeView('home-hub-section');
      if (window.KidefDuyuru) KidefDuyuru.git(imza);
      setTimeout(function () { hedefe(bul('#guncellemeler .gd-kayit')); }, 350);
    },
    canli: function () { }, deneme: function () { }                        /* canlı dersin kartı kendisi çıkar; denemenin bakılacak yeri yok */
  };
  function ac(tur, etiket, kalan) {
    if (!tur || tur === 'indirme') return;                                 /* indirme bildirimi uygulamanın kendi penceresini açar (kopru.js) */
    var u = kisi(), hazir = false;
    try { hazir = !!u && appState.currentUser !== 'Misafir Öğrenci' && !document.querySelector('#acilis:not([hidden])'); } catch (e) { }
    if (!hazir) { if (kalan > 0) setTimeout(function () { ac(tur, etiket, kalan - 1); }, 500); return; }
    SIRA++;
    etiket = String(etiket || '');
    var r = rol(), id = etiket.indexOf(':') > 0 ? etiket.slice(etiket.indexOf(':') + 1) : '';
    var is = HERKES[tur] || (r === 'admin' && YONETICI[tur]) || (r !== 'student' ? OGRETMEN[tur] : OGRENCI[tur]) || profil;
    try {
      if (window.KidefSekme && KidefSekme.etkin() !== 'ana') KidefSekme.sec('ana');      /* önde kitap ya da oyun sekmesi varsa altında kalmasın */
      is(id);
    } catch (e) { console.warn('bildirim açılamadı:', e); }
  }

  function ayarAc() {
    changeView('student-profile-section');
    setTimeout(function () { var k = document.getElementById('tpBildirim'); if (k) { k.open = true; k.scrollIntoView({ block: 'start' }); } }, 350);
  }

  /* ------------------------------------------------- profildeki bölüm */
  function stil() {
    if (document.getElementById('kbStil')) return;
    var s = document.createElement('style');
    s.id = 'kbStil';
    s.textContent = [
      '#tpBildirim .kb{color:#23394A; font-size:1rem; line-height:1.4;}',
      '#tpBildirim .kb p{margin:0 0 12px; color:#4A5B67;}',
      '#tpBildirim .kb-satir{display:flex; align-items:center; gap:12px; min-height:48px; padding:8px 12px; border-radius:12px; cursor:pointer; background:#fff; border:1px solid #E3ECEA; margin-bottom:6px;}',
      '#tpBildirim .kb-satir span{flex:1; min-width:0;} #tpBildirim .kb-satir small{display:block; color:#5B6B77; font-size:.86rem;}',
      '#tpBildirim .kb-satir input{width:22px; height:22px; flex:none; accent-color:#0E7C6B; margin:0;}',
      '#tpBildirim .kb-ana{background:#E6FAF3; border-color:#BFE6DA; font-weight:700;}',
      '#tpBildirim h4{margin:18px 0 8px; color:#0E7C6B; font-size:1.02rem;}',
      '#tpBildirim .kb-saat{display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:4px 12px 12px;}',
      '#tpBildirim .kb-saat input{min-height:44px; padding:6px 10px; border:1px solid #B9CFC9; border-radius:10px; font:inherit; background:#fff; color:#23394A;}',
      '#tpBildirim .kb button{font:inherit; min-height:44px; padding:8px 16px; border-radius:12px; cursor:pointer; border:1px solid #0E7C6B; background:#fff; color:#0E7C6B;}',
      '#tpBildirim .kb button.dolu{background:#0E7C6B; color:#fff;} #tpBildirim .kb button[disabled]{opacity:.55; cursor:default;}',
      '#tpBildirim .kb button.sil{min-width:44px; padding:0; border-color:#E3ECEA; color:#7A3B2E; margin-inline-start:-4px;}',
      '#tpBildirim .kb-uyari{background:#FFF4DF; border:1px solid #F0CF94; border-radius:12px; padding:12px; margin-bottom:12px; color:#5E430F;} #tpBildirim .kb-uyari button{margin-top:8px;}',
      '#tpBildirim .kb-alt{display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:16px;}',
      '#tpBildirim .kb-kapali{opacity:.5; pointer-events:none;}',
      '#tpBildirim .kb input:focus-visible, #tpBildirim .kb button:focus-visible{outline:3px solid #F39C12; outline-offset:2px;}'
    ].join('\n');
    document.head.appendChild(s);
  }
  function govde(b) {
    var V = vakit(b), C = Object.keys(b.cihaz || {}), acik = b.acik === true, kapali = b.kapali || [], ust = '';
    if (K && SON && !SON.izin) ust = '<div class="kb-uyari">Bu telefonda Kidef Arapça bildirimlerine izin verilmemiş.<br><button type="button" class="dolu" data-kb="izin">İzin ver</button></div>';
    else if (!C.length) ust = '<div class="kb-uyari">' + (K ? 'Bu telefon henüz kaydedilmedi. İnternet bağlantını denetleyip uygulamayı yeniden aç.'
      : 'Bildirimler Android telefonundaki Kidef Arapça uygulamasına gelir. Uygulamada bu hesapla giriş yapınca telefonun burada görünür.') + '</div>';
    function radyo(t, ad, not) { return '<label class="kb-satir"><input type="radio" name="kbVakit" value="' + t + '"' + (V.tur === t ? ' checked' : '') + '><span>' + ad + '<small>' + not + '</small></span></label>'; }
    return '<div class="kb">' + ust +
      '<label class="kb-satir kb-ana"><input type="checkbox" data-kb="acik"' + (acik ? ' checked' : '') + '><span>Telefonuma bildirim gelsin' +
        (C.length ? '<small>' + C.map(function (k) { return esc(b.cihaz[k].ad || 'Android telefon'); }).join(', ') + '</small>' : '') + '</span></label>' +
      '<div' + (acik ? '' : ' class="kb-kapali" inert') + '><h4>Hangileri gelsin</h4>' +
      turler().map(function (t) { return '<label class="kb-satir"><input type="checkbox" data-kb-tur="' + t[0] + '"' + (kapali.indexOf(t[0]) < 0 ? ' checked' : '') + '><span>' + t[1] + (t[2] ? '<small>' + t[2] + '</small>' : '') + '</span></label>'; }).join('') +
      '<h4>Ne zaman gelsin</h4>' +
      radyo('hep', 'Her saat', 'Olur olmaz gelir') +
      radyo('aralik', 'Yalnız şu saatler arasında', 'Öbür saatlerde olanlar bekler, başlangıç saatinde topluca gelir') +
      (V.tur === 'aralik' ? '<div class="kb-saat"><input type="time" data-kb-saat="bas" aria-label="Başlangıç" value="' + esc(V.bas) + '"> ile <input type="time" data-kb-saat="bit" aria-label="Bitiş" value="' + esc(V.bit) + '"> arası</div>' : '') +
      radyo('saatler', 'Belirlediğim saatlerde topluca', 'Gün içinde olanlar seçtiğin saatte tek bildirimde gelir') +
      (V.tur === 'saatler' ? '<div class="kb-saat">' + V.saatler.map(function (s, i) {
        return '<input type="time" data-kb-saat="' + i + '" aria-label="' + (i + 1) + '. saat" value="' + esc(s) + '">' + (V.saatler.length > 1 ? '<button type="button" class="sil" data-kb="sil" data-i="' + i + '" aria-label="' + esc(s) + ' saatini sil">×</button>' : '');
      }).join('') + (V.saatler.length < 4 ? '<button type="button" data-kb="ekle">Saat ekle</button>' : '') + '</div>' : '') +
      '</div><div class="kb-alt"><button type="button" class="dolu" data-kb="dene"' + (C.length ? '' : ' disabled') + '>Bildirimi dene</button>' + (window.KidefMerkez ? '<button type="button" data-kb="gecmis">Geçmiş bildirimler</button>' : '') + '<span role="status">' + esc(mesaj) + '</span></div></div>';
  }
  function ciz() {
    var k = document.getElementById('tpBildirim'), u = kisi();
    if (!k || !u) return;
    oku(u).then(function (b) {
      var y = k.querySelector('.kb-yer'), o = document.activeElement, iz = y.contains(o) && ['data-kb', 'data-kb-tur', 'data-kb-saat', 'value'].filter(function (a) { return o.hasAttribute(a); })[0];
      var sec = iz && '[' + iz + '="' + o.getAttribute(iz) + '"]';
      y.innerHTML = govde(b);
      if (sec) { var e = y.querySelector(sec); if (e) e.focus({ preventScroll: true }); }
    }, function () { k.querySelector('.kb-yer').innerHTML = '<div class="kb"><p>Ayarlar okunamadı. Bağlantını denetleyip profili yeniden aç.</p></div>'; });
  }
  function kaydet(alan, deger) {
    var u = kisi(); if (!u || !KAYIT) return;
    var once = KAYIT.b[alan], b = KAYIT.b, g = {};
    b[alan] = deger; g['bildirim.' + alan] = deger; mesaj = '';
    ciz();
    belge(u).update(g).catch(function () { b[alan] = once; mesaj = 'Kaydedilemedi, yeniden dene.'; ciz(); });
  }
  function dene(d) {
    d.disabled = true;
    mesaj = 'Bildirim 10 saniye sonra gelecek. Ekranı kapatıp bekleyebilirsin.'; d.parentNode.querySelector('[role=status]').textContent = mesaj;
    firebase.app().functions('europe-west1').httpsCallable('bildirimDene')({}).then(function (r) { mesaj = r.data && r.data.giden ? 'Gönderildi.' : 'Telefona ulaşılamadı. Uygulamayı açıp yeniden dene.'; },
      function (e) { mesaj = /[çğıöşüÇĞİÖŞÜ]/.test(e && e.message) ? e.message : 'Gönderilemedi, biraz sonra yeniden dene.'; }).then(ciz);
  }
  function kart(bolum) {
    if (!bolum || !bolum.firstElementChild || !kisi() || document.getElementById('tpBildirim')) return;
    stil();
    var k = document.createElement('details');
    k.id = 'tpBildirim'; k.className = 'glass-card profile-accordion';
    k.style.cssText = 'margin-bottom:25px; border-bottom:4px solid #0E7C6B;';
    k.innerHTML = '<summary style="cursor:pointer; display:flex; align-items:center; gap:8px; color:#16A085; font-weight:700; font-size:1.15rem; list-style:none;"><span>Bildirimler</span>' +
      '<span class="acc-chevron" style="margin-left:auto; color:#16A085; transition:transform 0.2s;">▸</span></summary><div class="kb-yer" style="margin-top:16px; text-align:left;"></div>';
    k.addEventListener('toggle', function () { if (k.open) { mesaj = ''; ciz(); } });
    k.addEventListener('change', function (e) {
      var t = e.target, b = KAYIT && KAYIT.b; if (!b) return;
      if (t.getAttribute('data-kb') === 'acik') { kaydet('acik', t.checked); return; }
      var tur = t.getAttribute('data-kb-tur'), V = vakit(b), s = t.getAttribute('data-kb-saat');
      if (tur) { kaydet('kapali', (b.kapali || []).filter(function (x) { return x !== tur; }).concat(t.checked ? [] : [tur])); return; }
      if (t.name === 'kbVakit') V.tur = t.value;
      else if (s) { if (!t.value) { ciz(); return; } if (V.tur === 'aralik') V[s] = t.value; else V.saatler[+s] = t.value; }
      else return;
      if (V.bas === V.bit) { mesaj = 'Başlangıç ve bitiş saati aynı olamaz.'; ciz(); return; }
      kaydet('vakit', V);
    });
    k.addEventListener('click', function (e) {
      var d = e.target.closest('button[data-kb]'), is = d && d.getAttribute('data-kb'), V;
      if (!is) return;
      if (is === 'izin') K.izin();
      else if (is === 'dene') dene(d);
      else if (is === 'gecmis') KidefMerkez.ac();
      else { V = vakit(KAYIT.b); if (is === 'ekle') V.saatler.push('20:00'); else V.saatler.splice(+d.getAttribute('data-i'), 1); kaydet('vakit', V); }
    });
    var yer = bolum.querySelector('.kd-dil-kart');
    bolum.insertBefore(k, yer);
  }

  window.KidefBildirim = { cikis: cikis, ac: function (tur, etiket) { ac(tur, etiket, 0); }, ayarAc: ayarAc };
  function basla() {
    var b = document.getElementById('student-profile-section');
    if (b) { kart(b); new MutationObserver(function () { kart(b); }).observe(b, { childList: true }); }
    firebase.auth().onAuthStateChanged(function (u) {
      if (KAYIT && (!u || KAYIT.uid !== u.uid)) { KAYIT = null; yaziliyor = ''; }
      if (!K || !u || u.isAnonymous) return;
      if (SON) { telefonYaz(); if (!SON.izin) K.izin(true); return; }
      K.dinle(function (d) {
        var ilk = !SON;
        SON = d;
        if (ilk && !d.izin && kisi()) K.izin(true);
        telefonYaz();
        if (d.ac && d.ac !== 'indirme') { K.acildi(); ac(d.ac, d.etiket, 60); }
        if (!ilk) ciz();
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
