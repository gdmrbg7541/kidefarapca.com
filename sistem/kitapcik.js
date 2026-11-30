/* =====================================================================
   KIDEF · KİTAPÇIK                                          (sistem/kitapcik.js)
   ---------------------------------------------------------------------
   30.11.2026 — yönetici: "öğretmenin sayfasında şöyle bi özellik ekleyelim, örneğin sınav yaklaştı öğretmen
   kitap ve defter, hatta kendi hazırladığı bi sınav vs bi kitap gibi hazırlayıp öğrencinin kitaplar ve
   belgeler kısmına ekleyebilsin, hatta çıktı da alabilsin, örneğin 5. sınıfın 1. ünitesinden 14, 17, 23, 25
   sayfalarını defterinden de istediği sayfaları, ve dijital olarak hazırladığı sınavı veya belgeleri bi
   kitapçık haline getirebilsin".
   Seçimler: dört kaynak (ders kitabı sayfası · defter sayfası · sitede hazırlanan sınav · kendi dosyası) ·
   öğrenci yalnız okur · çıktıyı yalnız öğretmen alır.

   SAYFA  kitapcik.html                öğretmen: kitapçıklarım + hazırlama        (KidefKitapcik.ac)
          kitapcik.html?k=<kimlik>     öğretmen: o kitapçık açık gelir
          kitapcik.html?izle=<kimlik>  salt okunur görünüm — öğrenci; öğretmende «Öğrenci görünümü»  (KidefKitapcik.izle)
   Açan yerler (index.html): sınıf belgelerindeki «Kitapçık» kartı (öğretmen) · öğrencinin Sınıfım'ındaki
   kitaplıkta kitapçık kartları (sistem/sinifim.js rafı okur).

   VERİ (Firestore)
     kitapcik/{ogretmenUid__xxxxxxxx}            dizin = { ogretmenUid, ad, siniflar: ['lId__cId', …], sinifAd: {…},
                                                           ogeler: [öge…], n, olusturma, guncelleme, surum: 1 }
     kitapcik/{…}/sayfalar/{sid}                 ağır içerik (öge başına bir belge; yüklenen sayfada + {sid}_k küçüğü)
     sinifKitapcik/{ogretmenUid__lId__cId}       şubenin rafı = { ogretmenUid, lId, cId, liste: [{id, ad, n, t}], guncelleme }
   ÖGE
     { t: 'k', k: <kitap klasörü>, y: <yaprak> }     ders kitabı sayfası — resim sitede durur, kopyalanmaz (KITAP tablosu)
     { t: 'd', s: <sid> }                            defter sayfası — sayfalar/{sid} = { t, kod: 'Y4|…' } (o anki hâli)
     { t: 's', s: <sid>, a: <ad>, q: <soru sayısı> } sınav — sayfalar/{sid} = { t, sinav: { ad, seviyeAd, sureDk, sorular } }
                                                     (cevap anahtarı görevde de yok; öğretmen ve okul adı alınmaz)
     { t: 'r', s: <sid>, w, h }                      yüklenen PDF / resim sayfası — sayfalar/{sid} = { t, veri: 'data:image/…' }
   Kimin okuyacağına veritabanı kuralı karar verir: öğretmenin kendisi ve kitapçığın açıldığı şubelerin ONAYLI
   öğrencisi. Dosya deposu (Firebase Storage) kullanılmaz: yüklenen sayfa tarayıcıda küçültülüp belgeye yazılır.

   SALT OKUNUR GÖRÜNÜM: kalem, kayıt, indirme yok; yalnız gezilir (▲ ▼, kaydırma, klavye, «Tüm sayfalar»).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefKitapcik) return;

  /* DERS KİTAPLARI — kitap/<klasör>/veri.js'ten üretilir (_kaynak/uretici/kitapcikKitaplar.py; --denetle farkı gösterir).
     k klasör · n sınıf · ad / alt · top yaprak sayısı · fark (basılı sayfa = yaprak − fark) · kok (sayfa resimleri
     başka depodaysa) · uz (resim uzantısı) · u: [[ünite adı, ilk basılı sayfa, son basılı sayfa], …] */
  var KITAP = [{"k":"5-sinif-2026-2027","n":5,"ad":"Arapça 5","alt":"Ortaokul ve İmam Hatip Ortaokulu · 2026-2027","top":236,"fark":1,"son":234,"kok":"","uz":"webp","u":[["1. Merhaba",10,73],["2. Sınıfım",74,139],["3. Ailem",140,177],["4. Güzel Evim",178,223],["Sözlük (القاموس)",224,231],["Kaynakça, cevap anahtarı ve haritalar",232,234]]},{"k":"5-sinif-2025-2026","n":5,"ad":"Arapça 5","alt":"Ortaokul ve İmam Hatip Ortaokulu · 2025-2026 baskısı","top":237,"fark":1,"son":235,"kok":"","uz":"webp","u":[["1. Merhaba",10,73],["2. Sınıfım",74,139],["3. Ailem",140,177],["4. Güzel Evim",178,223],["Sözlük, cevap anahtarı ve kaynakça",224,235]]},{"k":"5-sinif-2024-2025","n":5,"ad":"Arapça 5","alt":"Ortaokul Arapça 5 · Ders ve Öğrenci Çalışma Kitabı · 2024-2025","top":328,"fark":0,"son":328,"kok":"","uz":"webp","u":[["1. Sesler ve Harfler",9,81],["2. Okuyorum, Yazıyorum",82,126],["3. Selamlaşma ve Tanışma",127,191],["4. Ailem ve Evim",192,243],["5. Değerler",244,283],["6. Okulum ve Arkadaşlarım",284,319],["Sözlük (المعجم)",320,327],["Kaynakça",328,328]]},{"k":"6-sinif-2026-2027","n":6,"ad":"Arapça 6","alt":"Ortaokul ve İmam Hatip Ortaokulu · 2026-2027","top":210,"fark":2,"son":206,"kok":"","uz":"webp","u":[["1. Akrabalarım",10,55],["2. Haydi Okula",56,101],["3. Vücudum",102,145],["4. Bu Hafta Hava Nasıl?",146,193],["Sözlük (القاموس)",194,203],["Kaynakça ve haritalar",204,206]]},{"k":"7-sinif-devlet-2026-2027","n":7,"ad":"Arapça 7","alt":"Devlet Kitapları · 2026-2027","top":193,"fark":1,"son":191,"kok":"https://kidefarapca.com/kidefarapca-materyal-7/7-sinif-devlet-2026-2027/","uz":"webp","u":[["1. Meslekler",9,39],["2. Alışveriş",40,64],["3. Hava Durumu",65,94],["4. Vatanım",95,126],["5. İbadetler",127,154],["6. İletişim",155,175],["Sözlük (القاموس)",176,188],["Kaynakça ve haritalar",189,191]]},{"k":"7-sinif-2026-2027","n":7,"ad":"Arapça 7","alt":"Mektep Yayınları · 2025-2026","top":270,"fark":0,"son":270,"kok":"https://kidefarapca.com/kidefarapca-materyal-7/7-sinif-2026-2027/","uz":"webp","u":[["1. Meslekler",9,44],["2. Alışveriş",45,91],["3. Hava Durumu",92,134],["4. Vatanım",135,169],["5. İbadetler",170,206],["6. İletişim",207,236],["Sözlük (القاموس)",237,267],["Kaynakça ve haritalar",268,270]]},{"k":"7-sinif-mektep-2024-2025","n":7,"ad":"Arapça 7","alt":"Mektep Yayınları · 2024-2025","top":274,"fark":2,"son":270,"kok":"https://kidefarapca.com/kidefarapca-materyal-7/7-sinif-mektep-2024-2025/","uz":"webp","u":[["1. Meslekler",9,44],["2. Alışveriş",45,91],["3. Hava Durumu",92,134],["4. Vatanım",135,169],["5. İbadetler",170,206],["6. İletişim",207,236],["Sözlük (القاموس)",237,267],["Kaynakça ve haritalar",268,270]]},{"k":"8-sinif-2026-2027","n":8,"ad":"Arapça 8","alt":"İmam Hatip Ortaokulu · 2026-2027","top":192,"fark":1,"son":190,"kok":"https://kidefarapca.com/kidefarapca-materyal-8/8-sinif-2026-2027/","uz":"webp","u":[["1. Etkinlikler",9,34],["2. Kültür ve Sanat",35,60],["3. Değerlerim",61,86],["4. Doğa",87,114],["5. Spor",115,142],["6. Okula Veda",143,169],["Sözlük (القاموس)",170,187],["Kaynakça, cevap anahtarı ve haritalar",188,190]]},{"k":"9-sinif-2026-2027","n":9,"ad":"Arapça 9","alt":"Anadolu İmam Hatip Lisesi · 2026-2027","top":219,"fark":1,"son":217,"kok":"","uz":"webp","u":[["1. Haydi Tanışalım",10,77],["2. Okuldayım",78,119],["3. Evdeyim",120,165],["4. Bir Günüm",166,203],["Sözlük (القاموس)",204,214],["Cevap anahtarı ve kaynakça",215,217]]},{"k":"10-sinif-2026-2027","n":10,"ad":"Arapça 10","alt":"Anadolu İmam Hatip Lisesi · 2026-2027","top":217,"fark":1,"son":215,"kok":"https://kidefarapca.com/kidefarapca-materyal-10/10-sinif-2026-2027/","uz":"webp","u":[["1. Değerlerim",10,53],["2. Kendimi Keşfediyorum",54,103],["3. Seyahat Etmeyi Seviyorum",104,149],["4. Tatile Hazırlanıyorum",150,197],["Sözlük (القاموس)",198,212],["Kaynakça, cevap anahtarı ve haritalar",213,215]]}];   /*KITAP_TABLOSU*/

  var SINIR = { kitapcik: 40, oge: 80, resim: 40, veri: 900000, ad: 60, dosyaSayfa: 40 };
  var S = null;

  /* ------------------------------------------------------------ yardımcılar */
  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sayi(x, v) { x = parseInt(x, 10); return isFinite(x) ? x : (v || 0); }
  function uc3(n) { return ('00' + n).slice(-3); }
  function rasgele(n) { var a = 'abcdefghijkmnpqrstuvwxyz23456789', s = ''; for (var i = 0; i < n; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function temizKimlik(x) { return String(x == null ? '' : x).replace(/[^0-9A-Za-z_-]/g, '').slice(0, 160); }
  function sidIyi(x) { return typeof x === 'string' && /^[a-z0-9]{4,14}$/.test(x); }
  function kitapBul(k) { for (var i = 0; i < KITAP.length; i++) if (KITAP[i].k === k) return KITAP[i]; return null; }
  function kitapResim(k, y, kucuk) {
    var e = kitapBul(k);
    if (!e || !(y >= 1 && y <= e.top)) return '';
    return (e.kok || ('kitap/' + e.k + '/')) + 'sayfa/' + (kucuk ? 'k/' : '') + uc3(y) + '.' + (e.uz || 'webp');
  }
  function basili(e, y) { var b = y - (e.fark || 0); return (b >= 1 && b <= (e.son || e.top)) ? b : 0; }
  function zaman(ms) {
    var d = new Date(ms);
    if (!ms || isNaN(d.getTime())) return '';
    try { return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); } catch (e) { return d.getDate() + '.' + (d.getMonth() + 1); }
  }
  function ogeIyi(o) {
    if (!o || typeof o !== 'object') return false;
    if (o.t === 'k') { var e = kitapBul(String(o.k || '')); return !!e && sayi(o.y) >= 1 && sayi(o.y) <= e.top; }
    return (o.t === 'd' || o.t === 's' || o.t === 'r') && sidIyi(o.s);
  }
  function ogeAdi(o) {
    if (o.t === 'k') { var e = kitapBul(o.k), b = e ? basili(e, o.y) : 0; return (e ? e.ad : 'Ders kitabı') + (b ? ' · s. ' + b : ' · ' + o.y + '. yaprak'); }
    if (o.t === 'd') return 'Defter sayfası';
    if (o.t === 's') return 'Sınav' + (o.a ? ' · ' + String(o.a).slice(0, 40) : '');
    return 'Belge sayfası';
  }
  function ogeOran(o) {                                       /* yükseklik / en (çizilmeden önceki kutu) */
    if (o.t === 'r' && o.w > 0 && o.h > 0) return Math.max(0.3, Math.min(3, o.h / o.w));
    if (o.t === 'd' && o.w > 0 && o.h > 0) return Math.max(0.3, Math.min(3, o.h / o.w));
    return 1.4142;
  }

  var CIZ = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  var IK = {
    ev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path d="M11.3 2.9a1.1 1.1 0 0 1 1.4 0l9.1 7.6c.8.7.3 2-.7 2H20v7.9A1.6 1.6 0 0 1 18.4 22H5.6A1.6 1.6 0 0 1 4 20.4v-7.9H2.9c-1 0-1.5-1.3-.7-2Z" fill="#E74C3C"/>' +
        '<rect x="9.6" y="14.2" width="4.8" height="7.8" rx="1.1" fill="#fff"/></svg>',
    arti: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    carpi: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    sol: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
    sag: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    yukari: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
    asagi: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    cop: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    yazici: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    goz: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9"/></svg>',
    izgara: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/>' +
        '<rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
    ogrenci: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M16.5 5.4a3 3 0 0 1 0 5.4M18.4 15.4c1.5.8 2.4 2.3 2.7 4.6"/></svg>',
    kalem: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    onay: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2.6" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    kitap: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3M8 7.5h8M8 11h6"/></svg>',
    defter: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7.5h4M3 12h4M3 16.5h4M12.5 8.5h4.5M12.5 12h4.5"/></svg>',
    sinav: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 12.5l1.4 1.4 2.8-3M10 17.5h6"/></svg>',
    dosya: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9"/><path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/></svg>',
    kitapcik: '<svg viewBox="0 0 24 24" ' + CIZ + ' stroke-width="2" aria-hidden="true"><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M4 7h2M4 12h2M4 17h2M10 8h6M10 12h6M10 16h3.5"/></svg>'
  };

  /* ------------------------------------------------------------ biçim */
  function stilKur() {
    if (document.getElementById('kcStil')) return;
    var s = document.createElement('style');
    s.id = 'kcStil';
    s.textContent =
      '.kc,.kc-izle{position:fixed;inset:0;display:flex;flex-direction:column;background:#F4F6F8;color:#22313F;-webkit-tap-highlight-color:transparent;}' +
      '.kc[hidden],.kc-izle[hidden]{display:none;}' +
      '.kc svg,.kc-izle svg,.kc-pencere svg{width:22px;height:22px;flex:none;}' +
      '.kc-ust{display:flex;align-items:center;gap:8px;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top));background:#fff;box-shadow:0 1px 0 #E3E8EE;flex-wrap:wrap;}' +
      '.kc-ev{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;background:#FDF1EF;text-decoration:none;flex:none;}' +
      '.kc-ev svg{width:26px;height:26px;}' +
      '.kc-baslik{margin:0;font-size:1.15rem;font-weight:500;color:#4C1D95;flex:1;min-width:120px;}' +
      '.kc-t{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#EEF2F6;color:#22313F;font:inherit;font-size:.95rem;cursor:pointer;text-decoration:none;}' +
      '.kc-t.ana{background:#6D28D9;color:#fff;}' +
      '.kc-t.tehlike{background:#FDECEC;color:#B42318;}' +
      '.kc-t:disabled{opacity:.45;cursor:default;}' +
      '.kc-t.yalniz{padding:0;width:44px;justify-content:center;}' +
      '.kc-ad{flex:1;min-width:150px;min-height:44px;box-sizing:border-box;border:1.5px solid #D5DCE4;border-radius:12px;padding:0 12px;font:inherit;font-size:1.05rem;color:#22313F;background:#fff;}' +
      '.kc-ad:focus{outline:none;border-color:#6D28D9;}' +
      '.kc-durum{font-size:.82rem;color:#6B7B8C;min-width:86px;text-align:center;}' +
      '.kc-durum.hata{color:#B42318;}' +
      '.kc-govde{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px;padding-bottom:calc(20px + env(safe-area-inset-bottom));}' +
      '.kc-bilgi{max-width:1200px;box-sizing:border-box;margin:0 auto 14px;padding:12px 14px;border-radius:14px;background:#F1EAFE;color:#4C1D95;font-size:.95rem;line-height:1.5;}' +
      '.kc-bos{max-width:560px;margin:8vh auto 0;text-align:center;color:#5B6B7C;line-height:1.6;}' +
      '.kc-bos svg{width:54px;height:54px;color:#6D28D9;}' +
      /* kitapçıklarım */
      '.kc-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;max-width:1100px;margin:0 auto;}' +
      '.kc-kart{background:#fff;border-radius:16px;padding:14px;box-shadow:0 2px 10px rgba(15,42,67,.07);display:flex;flex-direction:column;gap:8px;}' +
      '.kc-kart h3{margin:0;font-size:1.06rem;font-weight:500;color:#22313F;word-break:break-word;}' +
      '.kc-kart p{margin:0;font-size:.86rem;color:#5B6B7C;line-height:1.45;}' +
      '.kc-kart .acik{color:#0E7C66;}' +
      '.kc-kart .satir{display:flex;gap:8px;margin-top:4px;}' +
      '.kc-kart .satir .kc-t{flex:1;justify-content:center;}' +
      '.kc-kart .satir .kc-t.yalniz{flex:none;}' +
      /* hazırlama: ögeler */
      '.kc-ogeler{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:12px;max-width:1200px;margin:0 auto;}' +
      '.kc-oge{background:#fff;border-radius:14px;padding:8px;box-shadow:0 2px 10px rgba(15,42,67,.07);display:flex;flex-direction:column;gap:6px;position:relative;}' +
      '.kc-kucuk{position:relative;width:100%;border-radius:8px;overflow:hidden;background:#fff;border:1px solid #E3E8EE;display:flex;align-items:center;justify-content:center;color:#6D28D9;}' +
      '.kc-kucuk img,.kc-kucuk canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;}' +
      '.kc-kucuk svg{width:42px;height:42px;}' +
      '.kc-kucuk .yazi{position:absolute;left:6px;right:6px;bottom:6px;font-size:.74rem;color:#4C1D95;text-align:center;line-height:1.3;}' +
      '.kc-no{position:absolute;top:4px;left:4px;min-width:24px;height:24px;border-radius:12px;background:#6D28D9;color:#fff;font-size:.8rem;display:flex;align-items:center;justify-content:center;padding:0 6px;box-sizing:border-box;}' +
      '.kc-etiket{font-size:.78rem;color:#5B6B7C;line-height:1.3;min-height:2.6em;word-break:break-word;}' +
      '.kc-tus{display:flex;gap:6px;}' +
      '.kc-tus button{flex:1;height:40px;border:0;border-radius:10px;background:#EEF2F6;color:#22313F;cursor:pointer;display:flex;align-items:center;justify-content:center;}' +
      '.kc-tus button:disabled{opacity:.35;cursor:default;}' +
      '.kc-tus button.cikar{background:#FDECEC;color:#B42318;}' +
      '.kc-ekle{border:2px dashed #C4B5FD;background:#FAF7FF;color:#6D28D9;border-radius:14px;min-height:210px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;cursor:pointer;font:inherit;font-size:1rem;}' +
      '.kc-ekle svg{width:34px;height:34px;}' +
      /* pencere */
      '.kc-perde{position:fixed;inset:0;background:rgba(15,23,42,.5);z-index:50;display:flex;align-items:center;justify-content:center;padding:12px;}' +
      '.kc-pencere{background:#fff;border-radius:18px;width:100%;max-width:880px;max-height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 70px rgba(15,23,42,.3);color:#22313F;}' +
      '.kc-pencere.dar{max-width:520px;}' +
      '.kc-p-ust{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #E3E8EE;}' +
      '.kc-p-ust h2{margin:0;flex:1;font-size:1.08rem;font-weight:500;color:#4C1D95;}' +
      '.kc-p-govde{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px;}' +
      '.kc-p-alt{display:flex;gap:10px;align-items:center;justify-content:flex-end;padding:12px 14px;border-top:1px solid #E3E8EE;flex-wrap:wrap;}' +
      '.kc-p-alt .not{flex:1;min-width:140px;font-size:.84rem;color:#5B6B7C;}' +
      '.kc-kaynak{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;}' +
      '.kc-kaynak button{border:1.5px solid #E3E8EE;background:#fff;border-radius:14px;padding:16px 12px;font:inherit;color:#22313F;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;}' +
      '.kc-kaynak button svg{width:34px;height:34px;color:#6D28D9;}' +
      '.kc-kaynak button small{color:#6B7B8C;font-size:.8rem;line-height:1.35;}' +
      '.kc-satir{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;}' +
      '.kc-satir select,.kc-satir input[type=text]{min-height:44px;box-sizing:border-box;border:1.5px solid #D5DCE4;border-radius:12px;padding:0 10px;font:inherit;font-size:.98rem;color:#22313F;background:#fff;flex:1;min-width:150px;}' +
      '.kc-cipler{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px;-webkit-overflow-scrolling:touch;}' +
      '.kc-cip{flex:none;min-height:40px;padding:0 12px;border:1.5px solid #D5DCE4;border-radius:20px;background:#fff;font:inherit;font-size:.86rem;color:#22313F;cursor:pointer;white-space:nowrap;}' +
      '.kc-cip.sec{background:#6D28D9;border-color:#6D28D9;color:#fff;}' +
      '.kc-secim{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;}' +
      '.kc-sec{position:relative;border:2px solid #E3E8EE;border-radius:10px;background:#fff;padding:0;cursor:pointer;overflow:hidden;display:block;}' +
      '.kc-sec .ic{position:relative;width:100%;display:block;}' +
      '.kc-sec img,.kc-sec canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;}' +
      '.kc-sec .sn{position:absolute;left:4px;bottom:4px;background:rgba(34,49,63,.82);color:#fff;border-radius:8px;font-size:.76rem;padding:2px 7px;}' +
      '.kc-sec.sec{border-color:#6D28D9;box-shadow:0 0 0 2px #C4B5FD;}' +
      '.kc-sec .tik{position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:13px;background:#6D28D9;color:#fff;display:none;align-items:center;justify-content:center;}' +
      '.kc-sec .tik svg{width:16px;height:16px;}' +
      '.kc-sec.sec .tik{display:flex;}' +
      '.kc-sira{display:flex;flex-direction:column;gap:8px;}' +
      '.kc-sira button{display:flex;align-items:center;gap:12px;text-align:start;border:1.5px solid #E3E8EE;background:#fff;border-radius:12px;padding:12px;font:inherit;color:#22313F;cursor:pointer;min-height:56px;}' +
      '.kc-sira button svg{color:#6D28D9;}' +
      '.kc-sira button span{flex:1;line-height:1.35;}' +
      '.kc-sira button small{display:block;color:#6B7B8C;font-size:.8rem;}' +
      '.kc-anahtar{display:flex;align-items:center;gap:12px;padding:12px;border:1.5px solid #E3E8EE;border-radius:12px;cursor:pointer;min-height:56px;box-sizing:border-box;}' +
      '.kc-anahtar input{width:24px;height:24px;accent-color:#6D28D9;flex:none;}' +
      '.kc-anahtar span{flex:1;line-height:1.35;}' +
      '.kc-anahtar small{display:block;color:#6B7B8C;font-size:.8rem;}' +
      '.kc-ileri{height:8px;border-radius:4px;background:#E3E8EE;overflow:hidden;margin:10px 0;}' +
      '.kc-ileri i{display:block;height:100%;background:#6D28D9;width:0;transition:width .2s;}' +
      '.kc-uyari{color:#B42318;font-size:.88rem;line-height:1.45;}' +
      /* salt okunur görünüm */
      '.kc-iz-ad{flex:1;min-width:0;font-size:1.05rem;color:#4C1D95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
      '.kc-iz-ad small{display:block;font-size:.76rem;color:#6B7B8C;}' +
      '.kc-iz-sayi{font-size:.92rem;color:#5B6B7C;min-width:56px;text-align:center;}' +
      '.kc-sahne{position:relative;flex:1;overflow:auto;-webkit-overflow-scrolling:touch;outline:none;padding:10px 0 110px;}' +
      '.kc-izle.salt .kc-sahne{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;}' +
      '.kc-s{position:relative;margin:0 auto 14px;background:#fff;box-shadow:0 2px 14px rgba(15,42,67,.1);border-radius:4px;overflow:hidden;}' +
      '.kc-s img,.kc-s canvas{display:block;width:100%;height:100%;object-fit:contain;}' +
      '.kc-izle.salt .kc-s img{pointer-events:none;}' +
      '.kc-s .kc-no{top:8px;left:8px;opacity:.9;}' +
      '.kc-s .bekle{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#8A98A8;font-size:.9rem;}' +
      '.kc-ok{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;z-index:5;}' +
      '.kc-ok button{width:60px;height:60px;border-radius:30px;border:0;background:#6D28D9;color:#fff;box-shadow:0 6px 18px rgba(76,29,149,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;}' +
      '.kc-ok button svg{width:30px;height:30px;}' +
      '.kc-ok button:disabled{opacity:.35;box-shadow:none;cursor:default;}' +
      '.kc-tum{position:fixed;inset:0;background:#F4F6F8;z-index:20;display:flex;flex-direction:column;}' +
      '.kc-tum[hidden]{display:none;}' +
      '.kc-tum .izgara{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px;align-content:start;}' +
      '.kc-tum .kc-sec{cursor:pointer;}' +
      '.kc-tum .kc-sec .ic{display:flex;align-items:center;justify-content:center;color:#6D28D9;}' +
      '.kc-tum .kc-sec .ic svg{width:36px;height:36px;}' +
      '.kc-tum .kc-sec .ad{display:block;padding:5px 6px 7px;font-size:.74rem;color:#5B6B7C;line-height:1.3;text-align:center;}' +
      /* sınav kâğıdı */
      '.kc-sinav{padding:26px 28px 30px;color:#1F2933;line-height:1.55;font-size:1rem;}' +
      '.kc-sinav h2{margin:0 0 4px;font-size:1.3rem;font-weight:500;color:#1F2933;text-align:center;}' +
      '.kc-sinav .alt{text-align:center;color:#52606D;font-size:.9rem;margin:0 0 6px;}' +
      '.kc-sinav .kimlik{display:flex;gap:18px;flex-wrap:wrap;border-bottom:1.5px solid #CBD2D9;padding:10px 0 12px;margin-bottom:14px;font-size:.92rem;color:#3E4C59;}' +
      '.kc-sinav .kimlik span{flex:1;min-width:150px;border-bottom:1px dotted #9AA5B1;padding-bottom:2px;}' +
      '.kc-sinav ol{margin:0;padding:0;list-style:none;counter-reset:kcq;}' +
      '.kc-sinav li.q{counter-increment:kcq;padding:10px 0 12px;border-bottom:1px solid #EEF1F4;break-inside:avoid;page-break-inside:avoid;}' +
      '.kc-sinav li.q:before{content:counter(kcq) ".";float:left;margin-right:8px;color:#6D28D9;}' +
      '.kc-sinav .puan{float:right;color:#7B8794;font-size:.82rem;margin-left:10px;}' +
      '.kc-sinav .tr{overflow:hidden;}' +
      '.kc-sinav .ar{direction:rtl;text-align:right;font-size:1.5rem;line-height:1.9;margin-top:4px;clear:both;}' +
      '.kc-sinav .sik{list-style:none;margin:8px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px 18px;clear:both;}' +
      '.kc-sinav .sik li{display:flex;gap:8px;align-items:baseline;}' +
      '.kc-sinav .sik li i{font-style:normal;color:#6D28D9;flex:none;}' +
      '.kc-sinav .sik li span{flex:0 1 auto;font-size:1.08rem;}' +
      '.kc-sinav .arp{font-size:1.42rem;line-height:1.8;}' +
      '.kc-sinav .dy{margin-top:8px;display:flex;gap:26px;clear:both;color:#3E4C59;}' +
      '.kc-sinav .dy i{font-style:normal;display:inline-block;width:18px;height:18px;border:1.5px solid #7B8794;border-radius:4px;vertical-align:-3px;margin-right:6px;}' +
      '.kc-sinav .cizgi{clear:both;margin-top:10px;}' +
      '.kc-sinav .cizgi i{display:block;border-bottom:1px solid #CBD2D9;height:30px;}' +
      /* çıktı */
      '#kcBaski{display:none;}' +
      '@media print{' +
        '@page{size:A4 portrait;margin:0;}' +
        'html,body{height:auto!important;background:#fff!important;overflow:visible!important;}' +
        'body>*:not(#kcBaski){display:none!important;}' +
        'body.kc-yazdir #kcBaski{display:block!important;}' +
        '#kcBaski .b{width:210mm;height:296.5mm;display:flex;align-items:center;justify-content:center;overflow:hidden;page-break-after:always;break-after:page;page-break-inside:avoid;}' +
        '#kcBaski .b img{max-width:100%;max-height:100%;display:block;}' +
        '#kcBaski .bs{page-break-after:always;break-after:page;padding:14mm 15mm;box-sizing:border-box;}' +
        '#kcBaski .bs .kc-sinav{padding:0;}' +
        '#kcBaski .b:last-child,#kcBaski .bs:last-child{page-break-after:auto;break-after:auto;}' +
        'body:not(.kc-yazdir):after{content:"Kitapçığın çıktısını yalnız öğretmen alabilir.";display:block;padding:30mm 20mm;font-size:14pt;color:#22313F;}' +
      '}' +
      '@media (max-width:560px){.kc-ogeler{grid-template-columns:repeat(2,1fr);}.kc-t span.uzun{display:none;}.kc-sinav{padding:18px 14px 22px;}.kc-ok button{width:54px;height:54px;}}';
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------ veri */
  function kol() { return S.db.collection('kitapcik'); }
  function sayfaRef(kid, sid) { return kol().doc(kid).collection('sayfalar').doc(sid); }
  function rafRef(uid, sinif) { return S.db.collection('sinifKitapcik').doc(uid + '__' + sinif); }
  function izinMi(e) { return !!(e && e.code === 'permission-denied'); }

  /* ağır içerik: bir kez okunur, bellekte durur ({kid/sid: Promise<veri>}) */
  var YUK = {};
  function yukOku(kid, sid) {
    var a = kid + '/' + sid;
    if (YUK[a]) return YUK[a];
    YUK[a] = sayfaRef(kid, sid).get().then(function (s) {
      if (!s || !s.exists) { var h = new Error('yok'); h.code = 'not-found'; throw h; }
      return s.data() || {};
    });
    YUK[a].catch(function () { delete YUK[a]; });
    return YUK[a];
  }
  function yukKoy(kid, sid, v) { YUK[kid + '/' + sid] = Promise.resolve(v); }
  function resimIyi(v) { return typeof v === 'string' && v.length < 1040000 && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/]{16}/.test(v.slice(0, 80)); }

  /* defter sayfası: tek sayfalık kod → çözülmüş defter (L) */
  function defterCoz(kod) {
    var Y = window.KidefYaziSayfasi, L = null;
    if (!Y || !Y.coz || typeof kod !== 'string') return null;
    try { L = Y.coz(kod); } catch (e) { L = null; }
    return (L && L.length) ? L : null;
  }
  function defterCiz(canvas, L, en, sabit) {
    var w = Math.max(40, Math.round(en)), h = Math.round(w * L.ph / L.pw);
    var dpr = sabit ? 1 : Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3400000 / (w * h))));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    try { var c = canvas.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height); } catch (e) { }
    try { window.KidefYaziSayfasi.sayfaCiz(canvas, L, 0); return true; } catch (e2) { return false; }
  }
  function fontBekle() {
    try { var f = window.KidefYaziSayfasi && window.KidefYaziSayfasi.fontHazir ? window.KidefYaziSayfasi.fontHazir() : null; return (f && f.then) ? f.then(function () { }, function () { }) : Promise.resolve(); }
    catch (e) { return Promise.resolve(); }
  }

  /* sınav kâğıdı (cevapsız). Öğretmenin ve okulun adı yazılmaz. */
  var HARF = ['A', 'B', 'C', 'D', 'E'], ARAPCA = /[\u0600-\u06FF]/;
  function sinavHtml(sv) {
    sv = (sv && typeof sv === 'object') ? sv : {};
    var Q = Array.isArray(sv.sorular) ? sv.sorular.slice(0, 80) : [];
    var alt = [String(sv.sinifAd || sv.seviyeAd || '').slice(0, 40), sayi(sv.sureDk) > 0 ? sayi(sv.sureDk) + ' dakika' : '', Q.length + ' soru'].filter(Boolean).join(' · ');
    var h = '<article class="kc-sinav"><h2>' + kac(String(sv.ad || 'Sınav').slice(0, 90)) + '</h2><p class="alt">' + kac(alt) + '</p>' +
      '<div class="kimlik"><span>Adı Soyadı:</span><span>Sınıfı / No:</span></div><ol>';
    Q.forEach(function (q) {
      q = (q && typeof q === 'object') ? q : {};
      var p = sayi(q.puan);
      h += '<li class="q">' + (p > 0 ? '<span class="puan">' + p + ' puan</span>' : '') +
        '<div class="tr' + (ARAPCA.test(String(q.soru || '')) ? ' arp' : '') + '" dir="auto">' + kac(String(q.soru || '').slice(0, 1500)) + '</div>' +
        (q.ar ? '<div class="ar" lang="ar">' + kac(String(q.ar).slice(0, 1500)) + '</div>' : '');
      if (q.t === 'test') {
        h += '<ul class="sik">' + (Array.isArray(q.sik) ? q.sik : []).slice(0, 5).map(function (s, i) {
          s = String(s == null ? '' : s).slice(0, 400);
          return '<li><i>' + HARF[i] + ')</i><span dir="auto"' + (ARAPCA.test(s) ? ' class="arp" lang="ar"' : '') + '>' + kac(s) + '</span></li>'; }).join('') + '</ul>';
      } else if (q.t === 'dy') {
        h += '<div class="dy"><span><i></i>Doğru</span><span><i></i>Yanlış</span></div>';
      } else {
        h += '<div class="cizgi"><i></i><i></i><i></i></div>';
      }
      h += '</li>';
    });
    return h + '</ol></article>';
  }

  /* pencere (alttan / ortadan açılan kutu) */
  function pencere(baslik, dar) {
    var p = document.createElement('div');
    p.className = 'kc-perde';
    p.innerHTML = '<div class="kc-pencere' + (dar ? ' dar' : '') + '" role="dialog" aria-modal="true" aria-label="' + kac(baslik) + '">' +
      '<div class="kc-p-ust"><h2>' + kac(baslik) + '</h2><button type="button" class="kc-t yalniz" data-is="kapat" aria-label="Kapat">' + IK.carpi + '</button></div>' +
      '<div class="kc-p-govde"></div><div class="kc-p-alt" hidden></div></div>';
    var o = { el: p, govde: p.querySelector('.kc-p-govde'), alt: p.querySelector('.kc-p-alt'), baslik: p.querySelector('h2'), kapaninca: null, kilit: false };
    o.kapat = function () { if (o.kilit) return; if (p.parentNode) p.parentNode.removeChild(p); if (o.kapaninca) { var f = o.kapaninca; o.kapaninca = null; f(); } };
    p.addEventListener('click', function (e) {
      if (e.target === p) { o.kapat(); return; }
      var b = e.target.closest ? e.target.closest('[data-is="kapat"]') : null;
      if (b) o.kapat();
    });
    document.body.appendChild(p);
    return o;
  }
  function altKoy(P, html) { P.alt.hidden = false; P.alt.innerHTML = html; }
  function sor(baslik, metin, evetYazi, tehlike) {
    return new Promise(function (coz) {
      var P = pencere(baslik, true), karar = false;
      P.govde.innerHTML = '<p style="margin:0;line-height:1.55">' + kac(metin) + '</p>';
      altKoy(P, '<button type="button" class="kc-t" data-is="kapat">Vazgeç</button><button type="button" class="kc-t ' + (tehlike ? 'tehlike' : 'ana') + '" data-is="evet">' + kac(evetYazi) + '</button>');
      P.kapaninca = function () { coz(karar); };
      P.alt.querySelector('[data-is="evet"]').addEventListener('click', function () { karar = true; P.kapat(); });
    });
  }

  /* ============================================================ ÖĞRETMEN: KİTAPÇIKLARIM + HAZIRLAMA */
  function ac(o) {
    if (S || !o || !o.db || !o.uid) return false;
    stilKur();
    S = { kip: 'ogt', db: o.db, uid: String(o.uid), rol: String(o.rol || 'teacher'), goster: o.goster || function () { }, gizle: o.gizle || function () { },
          n: sayi(o.n), liste: null, K: null, siniflar: null, el: null, goz: null };
    var d = document.createElement('div');
    d.className = 'kc'; d.id = 'kcOrt'; d.hidden = true;
    d.innerHTML = '<header class="kc-ust"></header><main class="kc-govde"></main>';
    document.body.appendChild(d);
    S.el = { ort: d, ust: d.firstChild, govde: d.lastChild };
    d.addEventListener('click', ogtTikla);
    d.addEventListener('input', function (e) {
      if (S.K && e.target.classList.contains('kc-ad')) { S.K.v.ad = String(e.target.value || '').slice(0, SINIR.ad); degisti(); }
    });
    window.addEventListener('beforeunload', function (e) {
      if (S && S.K && S.K.kirli) { kaydet(); e.preventDefault(); e.returnValue = ''; }
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && S && S.K && S.K.kirli) kaydet(); });
    var kid = temizKimlik(o.kid);
    listeyiGetir().then(function () {
      S.gizle(); d.hidden = false;
      if (kid && kid.split('__')[0] === S.uid && kitapcikAc(kid)) return;
      listeCiz();
    }, function (e) {
      S.goster(izinMi(e) ? 'Kitapçık henüz açılmadı' : 'Bağlantı kurulamadı',
               izinMi(e) ? 'Kitapçıkların veritabanı kuralı henüz yayınlanmamış. Yayınlanınca burada kitapçık hazırlayabilirsin.' : 'İnternet bağlantını denetleyip sayfayı yenile.');
    });
    return true;
  }
  function listeyiGetir() {
    return kol().where('ogretmenUid', '==', S.uid).get().then(function (q) {
      var L = [];
      q.forEach(function (d) { if (String(d.id).split('__')[0] === S.uid) L.push({ id: d.id, v: d.data() || {} }); });
      L.sort(function (a, b) { return (b.v.guncelleme || 0) - (a.v.guncelleme || 0); });
      S.liste = L;
    });
  }
  function acikSubeler(v) {
    var A = (v.sinifAd && typeof v.sinifAd === 'object') ? v.sinifAd : {};
    return (Array.isArray(v.siniflar) ? v.siniflar : []).map(function (s) { return String(A[s] || 'şube').slice(0, 30); });
  }
  function acikYazi(v) {
    var A = acikSubeler(v);
    return A.length ? A.join(', ') + ' öğrencilerine açık' : '';
  }
  function listeCiz() {
    S.K = null;
    if (S.goz) { S.goz.disconnect(); S.goz = null; }
    document.title = 'Kitapçıklarım — Kidef Arapça';
    S.el.ust.innerHTML = '<a class="kc-ev" href="index.html" aria-label="Ana sayfa" title="Ana sayfa">' + IK.ev + '</a><h1 class="kc-baslik">Kitapçıklarım</h1>' +
      '<button type="button" class="kc-t ana" data-is="yeni">' + IK.arti + '<span>Yeni kitapçık</span></button>';
    var L = S.liste || [];
    if (!L.length) {
      S.el.govde.innerHTML = '<div class="kc-bos">' + IK.kitapcik + '<p>Ders kitabından seçtiğin sayfaları, defterindeki sayfaları, sitede hazırladığın sınavı ve kendi belgeni ' +
        'tek bir kitapçıkta topla. Şubene açtığında öğrencilerinin kitaplığına düşer; istersen çıktısını alırsın.</p>' +
        '<button type="button" class="kc-t ana" data-is="yeni">' + IK.arti + '<span>İlk kitapçığını hazırla</span></button></div>';
      return;
    }
    S.el.govde.innerHTML = '<div class="kc-liste">' + L.map(function (x) {
      var v = x.v, a = acikYazi(v);
      return '<div class="kc-kart" data-id="' + kac(x.id) + '"><h3>' + kac(v.ad || 'Adsız kitapçık') + '</h3>' +
        '<p>' + sayi(v.n) + ' sayfa' + (v.guncelleme ? ' · ' + kac(zaman(v.guncelleme)) : '') + '</p>' +
        (a ? '<p class="acik">' + kac(a) + '</p>' : '<p>Yalnız sen görüyorsun</p>') +
        '<div class="satir"><button type="button" class="kc-t ana" data-is="ac" data-id="' + kac(x.id) + '">' + IK.kalem + '<span>Aç</span></button>' +
        '<button type="button" class="kc-t yalniz tehlike" data-is="sil" data-id="' + kac(x.id) + '" aria-label="Kitapçığı sil" title="Sil">' + IK.cop + '</button></div></div>';
    }).join('') + '</div>';
  }
  function yeniK(id, v, yeni) {
    v = (v && typeof v === 'object') ? v : {};
    var t = Date.now();
    var w = { ogretmenUid: S.uid, ad: String(v.ad || '').slice(0, SINIR.ad),
              siniflar: (Array.isArray(v.siniflar) ? v.siniflar : []).filter(function (s) { return typeof s === 'string' && /^[^_\/]+__[^_\/]+$/.test(s); }).slice(0, 30),
              sinifAd: (v.sinifAd && typeof v.sinifAd === 'object') ? v.sinifAd : {},
              ogeler: (Array.isArray(v.ogeler) ? v.ogeler : []).filter(ogeIyi).slice(0, SINIR.oge),
              n: 0, olusturma: +v.olusturma || t, guncelleme: +v.guncelleme || t, surum: 1 };
    w.n = w.ogeler.length;
    return { id: id, yeni: !!yeni, v: w, kirli: false, z: null, sira: Promise.resolve(true), silinecek: [],
             raf: yeni ? { siniflar: [], ad: '', n: 0 } : { siniflar: w.siniflar.slice(), ad: w.ad, n: sayi(v.n) } };
  }
  function kitapcikAc(kid) {
    var x = (S.liste || []).filter(function (y) { return y.id === kid; })[0];
    if (!x) return false;
    S.K = yeniK(kid, x.v, false);
    duzenleCiz();
    return true;
  }
  function yeniKitapcik() {
    if ((S.liste || []).length >= SINIR.kitapcik) { sor('Yer kalmadı', 'En çok ' + SINIR.kitapcik + ' kitapçık durabilir. Yenisi için eskilerden birini sil.', 'Tamam'); return; }
    S.K = yeniK(S.uid + '__' + rasgele(8), null, true);
    duzenleCiz();
    var a = S.el.ust.querySelector('.kc-ad');
    if (a) { try { a.focus(); } catch (e) { } }
  }

  /* ------------------------------------------------------------ hazırlama ekranı */
  function duzenleCiz() {
    var K = S.K;
    document.title = (K.v.ad || 'Kitapçık') + ' — Kidef Arapça';
    S.el.ust.innerHTML = '<a class="kc-ev" href="index.html" aria-label="Ana sayfa" title="Ana sayfa">' + IK.ev + '</a>' +
      '<button type="button" class="kc-t yalniz" data-is="liste" aria-label="Kitapçıklarım" title="Kitapçıklarım">' + IK.sol + '</button>' +
      '<input type="text" class="kc-ad" maxlength="' + SINIR.ad + '" placeholder="Kitapçığın adı — örnek: 1. dönem 2. yazılıya hazırlık" aria-label="Kitapçığın adı" value="' + kac(K.v.ad) + '">' +
      '<span class="kc-durum" aria-live="polite"></span>' +
      '<button type="button" class="kc-t ana" data-is="paylas">' + IK.ogrenci + '<span class="uzun">Öğrencilere aç</span></button>' +
      '<button type="button" class="kc-t" data-is="onizle" title="Öğrenci görünümü">' + IK.goz + '<span class="uzun">Öğrenci görünümü</span></button>' +
      '<button type="button" class="kc-t" data-is="yazdir" title="Yazdır">' + IK.yazici + '<span class="uzun">Yazdır</span></button>';
    ogelerCiz();
  }
  function ogelerCiz() {
    var K = S.K, O = K.v.ogeler, a = acikYazi(K.v);
    var h = '<p class="kc-bilgi">' + (a ? kac(a) + '. Yaptığın değişiklik öğrencide de görünür.'
      : 'Bu kitapçığı şimdilik yalnız sen görüyorsun. Hazır olunca «Öğrencilere aç» ile şubeni seç.') + '</p><div class="kc-ogeler">';
    O.forEach(function (o, i) {
      h += '<div class="kc-oge" data-i="' + i + '"><div class="kc-kucuk"><i style="display:block;padding-top:' + (ogeOran(o) * 100).toFixed(1) + '%"></i>' +
        (o.t === 's' ? IK.sinav + '<span class="yazi">' + kac(String(o.a || 'Sınav').slice(0, 40)) + (o.q ? ' · ' + sayi(o.q) + ' soru' : '') + '</span>' : '') +
        '<span class="kc-no">' + (i + 1) + '</span></div>' +
        '<div class="kc-etiket">' + kac(ogeAdi(o)) + '</div>' +
        '<div class="kc-tus"><button type="button" data-is="geri" data-i="' + i + '" aria-label="Bir öne al" title="Öne al"' + (i ? '' : ' disabled') + '>' + IK.sol + '</button>' +
        '<button type="button" data-is="ileri" data-i="' + i + '" aria-label="Bir sonraya al" title="Sonraya al"' + (i < O.length - 1 ? '' : ' disabled') + '>' + IK.sag + '</button>' +
        '<button type="button" class="cikar" data-is="cikar" data-i="' + i + '" aria-label="Kitapçıktan çıkar" title="Çıkar">' + IK.carpi + '</button></div></div>';
    });
    h += '<button type="button" class="kc-ekle" data-is="ekle">' + IK.arti + '<span>Sayfa ekle</span></button></div>';
    var kay = S.el.govde.scrollTop;
    S.el.govde.innerHTML = h;
    S.el.govde.scrollTop = kay;
    kucukleriKur(S.el.govde, K.id, O);
  }
  /* küçük görünümler: ekrana gelince doldurulur */
  function kucukleriKur(kok, kid, O) {
    if (S.goz) { S.goz.disconnect(); S.goz = null; }
    var D = [].slice.call(kok.querySelectorAll('.kc-oge'));
    var doldur = function (el) {
      if (el.__dolu) return; el.__dolu = 1;
      var o = O[+el.getAttribute('data-i')], kutu = el.querySelector('.kc-kucuk');
      if (o && kutu) kucukKoy(kutu, kid, o);
    };
    if (!('IntersectionObserver' in window)) { D.forEach(doldur); return; }
    S.goz = new IntersectionObserver(function (G) { G.forEach(function (g) { if (g.isIntersecting) { doldur(g.target); S.goz.unobserve(g.target); } }); }, { root: null, rootMargin: '300px 0px' });
    D.forEach(function (el) { S.goz.observe(el); });
  }
  function kucukKoy(kutu, kid, o) {
    var im;
    if (o.t === 'k') { im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = kitapResim(o.k, o.y, true); kutu.insertBefore(im, kutu.firstChild.nextSibling); return; }
    if (o.t === 's') return;
    if (o.t === 'r') {
      yukOku(kid, o.s + 'k').then(function (y) { if (!resimIyi(y.veri)) return; im = new Image(); im.alt = ''; im.src = y.veri; kutu.insertBefore(im, kutu.firstChild.nextSibling); }, function () { });
      return;
    }
    yukOku(kid, o.s).then(function (y) {
      var L = defterCoz(y.kod); if (!L) return;
      var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
      fontBekle().then(function () { defterCiz(c, L, Math.max(150, kutu.clientWidth)); kutu.insertBefore(c, kutu.firstChild.nextSibling); });
    }, function () { });
  }

  function durumYaz(t, hata) {
    var d = S && S.el && S.el.ust ? S.el.ust.querySelector('.kc-durum') : null;
    if (d) { d.textContent = t; d.classList.toggle('hata', !!hata); }
  }
  function degisti(hemen) {
    var K = S.K; if (!K) return;
    K.kirli = true;
    clearTimeout(K.z);
    K.z = setTimeout(kaydet, hemen ? 40 : 1200);
    durumYaz('Kaydediliyor…');
  }
  function kaydet() {
    var K = S && S.K;
    if (!K) return Promise.resolve(true);
    clearTimeout(K.z); K.z = null;
    K.sira = K.sira.then(function () { return kaydetSimdi(K); });
    return K.sira;
  }
  function kaydetSimdi(K) {
    if (!K.kirli) return true;
    var v = K.v;
    v.ad = String(v.ad || '').slice(0, SINIR.ad);
    if (K.yeni && !v.ogeler.length && !v.ad.trim()) { K.kirli = false; if (S && S.K === K) durumYaz(''); return true; }   /* boş, adsız taslak yazılmaz */
    K.kirli = false;
    v.n = v.ogeler.length; v.guncelleme = Date.now();
    var kopya = JSON.parse(JSON.stringify(v));
    return kol().doc(K.id).set(kopya).then(function () {
      K.yeni = false;
      var L = S.liste || (S.liste = []), i, vardi = false;
      for (i = 0; i < L.length; i++) if (L[i].id === K.id) { L[i].v = kopya; vardi = true; }
      if (!vardi) L.unshift({ id: K.id, v: kopya });
      K.silinecek.splice(0).forEach(function (sid) { delete YUK[K.id + '/' + sid]; sayfaRef(K.id, sid).delete().catch(function () { }); });
      return rafEsitle(K, kopya);
    }).then(function () {
      if (S && S.K === K && !K.kirli) durumYaz('Kaydedildi');
      return true;
    }, function (e) {
      K.kirli = true;
      if (S && S.K === K) { durumYaz(izinMi(e) ? 'Kaydedilemedi: izin yok' : 'Kaydedilemedi — yeniden denenecek', true); clearTimeout(K.z); if (!izinMi(e)) K.z = setTimeout(kaydet, 8000); }
      return false;
    });
  }
  /* şubelerin rafı: kitapçığın adı, sayfa sayısı ya da açıldığı şubeler değişince */
  function rafEsitle(K, v) {
    var eski = K.raf, yeni = { siniflar: (v.siniflar || []).slice(), ad: v.ad || '', n: v.n || 0 };
    var degisen = eski.ad !== yeni.ad || eski.n !== yeni.n, hepsi = {};
    eski.siniflar.concat(yeni.siniflar).forEach(function (s) { hepsi[s] = 1; });
    var isler = Object.keys(hepsi).filter(function (s) {
      var e = eski.siniflar.indexOf(s) >= 0, y = yeni.siniflar.indexOf(s) >= 0;
      return e !== y || (y && degisen);
    }).map(function (s) { return rafYaz(s, K.id, yeni.siniflar.indexOf(s) >= 0 ? { id: K.id, ad: yeni.ad || 'Kitapçık', n: yeni.n, t: v.guncelleme } : null); });
    return Promise.all(isler).then(function () { K.raf = yeni; });
  }
  function rafYaz(sinif, kid, kayit) {
    var p = sinif.split('__'), ref = rafRef(S.uid, sinif);
    return ref.get().then(function (s) {
      var d = (s && s.exists) ? (s.data() || {}) : {};
      var L = (Array.isArray(d.liste) ? d.liste : []).filter(function (x) { return x && x.id !== kid; });
      if (kayit) L.push(kayit);
      return ref.set({ ogretmenUid: S.uid, lId: p[0], cId: p[1], liste: L.slice(-SINIR.kitapcik), guncelleme: Date.now() });
    });
  }
  function kitapcikSil(id) {
    var x = (S.liste || []).filter(function (y) { return y.id === id; })[0];
    if (!x) return;
    sor('Kitapçık silinsin mi?', '«' + (x.v.ad || 'Adsız kitapçık') + '» silinir; öğrencilerinin kitaplığından da kalkar. Geri alınamaz.', 'Sil', true).then(function (evet) {
      if (!evet) return;
      var O = (Array.isArray(x.v.ogeler) ? x.v.ogeler : []).filter(ogeIyi);
      var raflar = (Array.isArray(x.v.siniflar) ? x.v.siniflar : []).map(function (s) { return rafYaz(s, id, null).catch(function () { }); });
      Promise.all(raflar).then(function () { return kol().doc(id).delete(); }).then(function () {
        O.forEach(function (o) {
          if (o.t === 'k') return;
          sayfaRef(id, o.s).delete().catch(function () { });
          if (o.t === 'r') sayfaRef(id, o.s + 'k').delete().catch(function () { });
        });
        S.liste = (S.liste || []).filter(function (y) { return y.id !== id; });
        listeCiz();
      }, function (e) { sor('Silinemedi', izinMi(e) ? 'Bu kitapçığı silme iznin yok.' : 'Bağlantı kurulamadı; biraz sonra yeniden dene.', 'Tamam'); });
    });
  }

  function ogtTikla(e) {
    var b = e.target.closest ? e.target.closest('[data-is]') : null;
    if (!b || !S || b.disabled) return;
    var is = b.getAttribute('data-is'), K = S.K, i = sayi(b.getAttribute('data-i'), -1), O = K ? K.v.ogeler : null;
    if (is === 'yeni') { yeniKitapcik(); return; }
    if (is === 'ac') { kitapcikAc(b.getAttribute('data-id')); return; }
    if (is === 'sil') { kitapcikSil(b.getAttribute('data-id')); return; }
    if (!K) return;
    if (is === 'liste') { kaydet().then(function () { listeCiz(); }); return; }
    if (is === 'ekle') { ekleAc(); return; }
    if (is === 'paylas') { paylasAc(); return; }
    if (is === 'onizle') {
      if (!O.length) { sor('Kitapçık boş', 'Önce «Sayfa ekle» ile kitapçığa sayfa koy.', 'Tamam'); return; }
      K.kirli = K.kirli || K.yeni; kaydet().then(function (tamam) { if (tamam) location.href = 'kitapcik.html?izle=' + encodeURIComponent(K.id); });
      return;
    }
    if (is === 'yazdir') {
      if (!O.length) { sor('Kitapçık boş', 'Önce «Sayfa ekle» ile kitapçığa sayfa koy.', 'Tamam'); return; }
      kaydet().then(function () { yazdir(K.id, K.v); });
      return;
    }
    if (i < 0 || i >= O.length) return;
    if (is === 'geri' && i > 0) { O.splice(i - 1, 0, O.splice(i, 1)[0]); }
    else if (is === 'ileri' && i < O.length - 1) { O.splice(i + 1, 0, O.splice(i, 1)[0]); }
    else if (is === 'cikar') {
      var o = O.splice(i, 1)[0];
      if (o.t !== 'k') { K.silinecek.push(o.s); if (o.t === 'r') K.silinecek.push(o.s + 'k'); }
    } else return;
    ogelerCiz(); degisti();
  }
  function yer() { return S.K ? Math.max(0, SINIR.oge - S.K.v.ogeler.length) : 0; }
  function ogeEkle(L) {
    var K = S.K;
    if (!K || !L.length) return;
    [].push.apply(K.v.ogeler, L.slice(0, yer()));
    ogelerCiz(); degisti(true);
    try { var son = S.el.govde.querySelector('.kc-ekle'); if (son && son.scrollIntoView) son.scrollIntoView({ block: 'nearest' }); } catch (e) { }
  }

  /* ------------------------------------------------------------ öğretmenin şubeleri */
  function sinifDizisi(v) {
    var L = [], lv = v && v.levels;
    if (!lv || typeof lv !== 'object') return L;
    var sira = (Array.isArray(v.levelOrder) && v.levelOrder.length) ? v.levelOrder.slice() : Object.keys(lv);
    Object.keys(lv).forEach(function (id) { if (sira.indexOf(id) < 0) sira.push(id); });
    sira.forEach(function (lId, i) {
      var lvl = lv[lId];
      if (sira.indexOf(lId) !== i || !lvl || typeof lvl !== 'object' || /_/.test(lId) || /\//.test(lId)) return;
      var cls = (lvl.classes && typeof lvl.classes === 'object') ? lvl.classes : {};
      Object.keys(cls).forEach(function (cId) {
        var c = cls[cId];
        if (!c || typeof c !== 'object' || /_/.test(cId) || /\//.test(cId)) return;
        L.push({ lId: lId, cId: cId, anahtar: lId + '__' + cId, ad: String(c.name || 'Şube').slice(0, 30), seviye: String(lvl.name || '').slice(0, 40), lvl: lvl, cls: c });
      });
    });
    return L;
  }
  function siniflariOku() {
    if (S.siniflar) return Promise.resolve(S.siniflar);
    var v = null;
    try {
      var sh = JSON.parse(localStorage.getItem('kidefSiniflarimSahip') || 'null');
      if (sh && sh.u === S.uid) v = JSON.parse(localStorage.getItem('schoolData') || 'null');
    } catch (e) { v = null; }
    var bitir = function (w) { S.siniflar = sinifDizisi(w); return S.siniflar; };
    if (v && v.levels && typeof v.levels === 'object' && Object.keys(v.levels).length) return Promise.resolve(bitir(v));
    return S.db.collection('kullanicilar').doc(S.uid).get().then(function (s) {
      var d = (s && s.exists) ? (s.data() || {}) : {}, w = null;
      try { w = d.userData ? JSON.parse(d.userData) : null; } catch (e) { w = null; }
      return bitir(w);
    }, function () { return bitir(null); });
  }

  /* ------------------------------------------------------------ öğrencilere aç */
  function paylasAc() {
    var K = S.K, P = pencere('Öğrencilere aç', true);
    P.govde.innerHTML = '<p style="margin:0">Şubeler getiriliyor…</p>';
    siniflariOku().then(function (L) {
      if (!P.el.parentNode) return;
      if (!L.length) {
        P.govde.innerHTML = '<p style="margin:0;line-height:1.55">Henüz şuben yok. Ana sayfada Sınıflarım\'dan şube ekle; öğrencilerin katılma isteğini onaylayınca kitapçığı kitaplıklarında görürler.</p>';
        altKoy(P, '<button type="button" class="kc-t ana" data-is="kapat">Tamam</button>');
        return;
      }
      P.govde.innerHTML = '<p style="margin:0 0 12px;line-height:1.5;color:#5B6B7C;font-size:.92rem">Seçtiğin şubenin onaylı öğrencileri kitapçığı kitaplığında görür. Yalnız okurlar; yazamaz, çıktı alamazlar.</p>' +
        '<div class="kc-sira">' + L.map(function (s) {
          return '<label class="kc-anahtar"><input type="checkbox" value="' + kac(s.anahtar) + '"' + (K.v.siniflar.indexOf(s.anahtar) >= 0 ? ' checked' : '') + '>' +
            '<span>' + kac(s.ad) + (s.seviye ? '<small>' + kac(s.seviye) + '</small>' : '') + '</span></label>';
        }).join('') + '</div>' + (K.v.ogeler.length ? '' : '<p class="kc-uyari" style="margin:12px 0 0">Kitapçık şu an boş; sayfa eklemeden açarsan öğrenci boş görür.</p>');
      altKoy(P, '<button type="button" class="kc-t" data-is="kapat">Vazgeç</button><button type="button" class="kc-t ana" data-k="tamam">Kaydet</button>');
      P.alt.querySelector('[data-k="tamam"]').addEventListener('click', function () {
        var sec = [], adlar = {};
        [].forEach.call(P.govde.querySelectorAll('input[type=checkbox]'), function (c) {
          if (!c.checked) return;
          var s = L.filter(function (x) { return x.anahtar === c.value; })[0];
          if (s) { sec.push(s.anahtar); adlar[s.anahtar] = s.ad; }
        });
        K.v.siniflar = sec; K.v.sinifAd = adlar;
        if (!String(K.v.ad || '').trim()) { K.v.ad = 'Kitapçık'; var a = S.el.ust.querySelector('.kc-ad'); if (a) a.value = K.v.ad; }
        P.kapat(); ogelerCiz(); degisti(true);
      });
    });
  }

  /* ------------------------------------------------------------ sayfa ekle: kaynak seçimi */
  function ekleAc() {
    if (!yer()) { sor('Kitapçık doldu', 'Bir kitapçıkta en çok ' + SINIR.oge + ' sayfa olur. Yenisi için bir sayfayı çıkar.', 'Tamam'); return; }
    var P = pencere('Sayfa ekle', false);
    kaynaklar(P);
  }
  function kaynaklar(P) {
    P.baslik.textContent = 'Sayfa ekle';
    P.alt.hidden = true; P.alt.innerHTML = '';
    P.govde.innerHTML = '<div class="kc-kaynak">' +
      '<button type="button" data-k="kitap">' + IK.kitap + '<span>Ders kitabından</span><small>Üniteyi aç, sayfalara dokun ya da numaralarını yaz</small></button>' +
      '<button type="button" data-k="defter">' + IK.defter + '<span>Defterimden</span><small>Şube defterinden istediğin sayfalar</small></button>' +
      '<button type="button" data-k="sinav">' + IK.sinav + '<span>Hazırladığım sınav</span><small>Sitede hazırlayıp gönderdiğin sınavın soruları</small></button>' +
      '<button type="button" data-k="dosya">' + IK.dosya + '<span>Kendi dosyam</span><small>PDF ya da resim (çalışma kâğıdı, sınav, özet…)</small></button></div>';
    P.govde.onclick = function (e) {
      var b = e.target.closest ? e.target.closest('[data-k]') : null;
      if (!b) return;
      var k = b.getAttribute('data-k');
      P.govde.onclick = null;
      if (k === 'kitap') kaynakKitap(P); else if (k === 'defter') kaynakDefter(P); else if (k === 'sinav') kaynakSinav(P); else kaynakDosya(P);
    };
  }
  function geriTusu() { return '<button type="button" class="kc-t" data-k="geri">' + IK.sol + '<span>Kaynaklar</span></button>'; }
  function secimAlt(P, n, ekle) {
    altKoy(P, '<span class="not">' + (n ? n + ' sayfa seçildi' : 'Eklemek istediğin sayfalara dokun') + '</span>' + geriTusu() +
      '<button type="button" class="kc-t ana" data-k="ekle"' + (n ? '' : ' disabled') + '>' + IK.arti + '<span>Ekle' + (n ? ' (' + n + ')' : '') + '</span></button>');
    P.alt.querySelector('[data-k="geri"]').onclick = function () { kaynaklar(P); };
    P.alt.querySelector('[data-k="ekle"]').onclick = ekle;
  }

  /* ---- 1) ders kitabından */
  function kaynakKitap(P) {
    var kayitli = ''; try { kayitli = localStorage.getItem('kidefKitapcikKitap') || ''; } catch (e) { }
    /* sınıf kartından gelindiyse (?n=) o sınıfın kitabı: son kullanılan baskısı o sınıfınsa o, değilse ilk sıradaki */
    var son = kitapBul(kayitli), sinifin = KITAP.filter(function (x) { return x.n === S.n; });
    var kit = (S.n && sinifin.length) ? ((son && son.n === S.n) ? son : sinifin[0]) : (son || KITAP[0]);
    var unite = 0, sec = [];
    if (!kit) { P.govde.innerHTML = '<p>Kitap listesi boş.</p>'; return; }
    P.baslik.textContent = 'Ders kitabından';
    var gruplar = {};
    KITAP.forEach(function (x) { (gruplar[x.n] = gruplar[x.n] || []).push(x); });
    P.govde.innerHTML = '<div class="kc-satir"><select data-k="kitap" aria-label="Kitap">' + Object.keys(gruplar).sort(function (a, b) { return a - b; }).map(function (n) {
        return '<optgroup label="' + n + '. sınıf">' + gruplar[n].map(function (x) { return '<option value="' + kac(x.k) + '"' + (x === kit ? ' selected' : '') + '>' + kac(x.ad + ' — ' + x.alt) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '</select></div>' +
      '<div class="kc-cipler"></div>' +
      '<div class="kc-satir"><input type="text" inputmode="numeric" data-k="no" aria-label="Sayfa numaraları" placeholder="Sayfa numaraları — örnek: 14, 17, 23-25">' +
      '<button type="button" class="kc-t" data-k="noSec">Seç</button></div><p class="kc-uyari" data-k="uyari" hidden></p><div class="kc-secim"></div>';
    var cipler = P.govde.querySelector('.kc-cipler'), izgara = P.govde.querySelector('.kc-secim'), uyari = P.govde.querySelector('[data-k="uyari"]');
    function altYaz() {
      secimAlt(P, sec.length, function () {
        var L = sec.slice(0, yer()).map(function (y) { return { t: 'k', k: kit.k, y: y }; });
        try { localStorage.setItem('kidefKitapcikKitap', kit.k); } catch (e) { }
        P.kapat(); ogeEkle(L);
      });
    }
    function cipCiz() {
      cipler.innerHTML = kit.u.map(function (u, i) {
        return '<button type="button" class="kc-cip' + (i === unite ? ' sec' : '') + '" data-u="' + i + '"><bdi>' + kac(u[0]) + '</bdi> · <span dir="ltr">' + u[1] + '–' + u[2] + '</span></button>'; }).join('');
    }
    function izgaraCiz() {
      var u = kit.u[unite] || ['', 1, Math.min(kit.top, 20)], h = '';
      for (var b = u[1]; b <= u[2]; b++) {
        var y = b + (kit.fark || 0);
        if (y < 1 || y > kit.top) continue;
        h += '<button type="button" class="kc-sec' + (sec.indexOf(y) >= 0 ? ' sec' : '') + '" data-y="' + y + '" aria-label="Sayfa ' + b + '">' +
          '<span class="ic"><i style="display:block;padding-top:141.4%"></i><img loading="lazy" decoding="async" alt="" src="' + kac(kitapResim(kit.k, y, true)) + '"></span>' +
          '<span class="sn">s. ' + b + '</span><span class="tik">' + IK.onay + '</span></button>';
      }
      izgara.innerHTML = h;
    }
    function numaraSec() {
      var inp = P.govde.querySelector('[data-k="no"]'), yok = [], eklenen = 0;
      String(inp.value || '').split(/[\s,;]+/).forEach(function (p) {
        var m = /^(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?$/.exec(p);
        if (!m) { if (p) yok.push(p); return; }
        var a = +m[1], z = m[2] ? +m[2] : a;
        if (z < a || z - a >= SINIR.oge) { yok.push(p); return; }
        for (var b = a; b <= z; b++) {
          var y = b + (kit.fark || 0);
          if (y < 1 || y > kit.top || !basili(kit, y)) { yok.push(String(b)); continue; }
          if (sec.indexOf(y) < 0) { sec.push(y); eklenen++; }
        }
      });
      uyari.hidden = !yok.length;
      uyari.textContent = yok.length ? 'Kitapta bulunamadı: ' + yok.slice(0, 8).join(', ') : '';
      if (eklenen) {
        inp.value = '';
        var ilk = sec[sec.length - eklenen] - (kit.fark || 0);
        kit.u.forEach(function (u, i) { if (ilk >= u[1] && ilk <= u[2]) unite = i; });
        cipCiz(); izgaraCiz();
      }
      altYaz();
    }
    P.govde.onclick = function (e) {
      var c = e.target.closest ? e.target.closest('[data-u],[data-y],[data-k="noSec"]') : null;
      if (!c) return;
      if (c.hasAttribute('data-u')) { unite = +c.getAttribute('data-u'); cipCiz(); izgaraCiz(); return; }
      if (c.hasAttribute('data-y')) {
        var y = +c.getAttribute('data-y'), j = sec.indexOf(y);
        if (j >= 0) sec.splice(j, 1); else sec.push(y);
        c.classList.toggle('sec', j < 0); altYaz(); return;
      }
      numaraSec();
    };
    P.govde.onchange = function (e) {
      if (e.target.getAttribute('data-k') !== 'kitap') return;
      kit = kitapBul(e.target.value) || kit; unite = 0; sec = [];
      cipCiz(); izgaraCiz(); altYaz();
    };
    P.govde.onkeydown = function (e) { if (e.key === 'Enter' && e.target.getAttribute('data-k') === 'no') { e.preventDefault(); numaraSec(); } };
    cipCiz(); izgaraCiz(); altYaz();
  }

  /* ---- 2) defterimden: şube defterleri (buluttaki ya da bu cihazdaki, hangisi yeniyse) + Genel defter */
  function kodBol(kod) {
    if (typeof kod !== 'string' || kod.indexOf('Y4|') !== 0) return null;
    var b = 2;
    for (var i = 0; i < 4; i++) { b = kod.indexOf('|', b + 1); if (b < 0) return null; }
    return { bas: kod.slice(0, b + 1), sayfalar: kod.slice(b + 1).split('\n') };
  }
  function defterKaynaklari() {
    var Y = window.KidefYaziSayfasi;
    var yerel = function (sinif, sube) {
      if (!Y || !Y.gecmisListe) return Promise.resolve(null);
      return Y.gecmisListe(String(sinif)).then(function (L) {
        var k = (L || []).filter(function (x) { return (x.sube || '') === (sube || ''); })[0];
        var p = k ? kodBol(k.kod) : null;
        return p ? { t: +k.guncelleme || 0, n: p.sayfalar.length, getir: function () { return Promise.resolve(p); } } : null;
      }, function () { return null; });
    };
    return siniflariOku().then(function (Sn) {
      var isler = Sn.map(function (s) {
        var kim = (Y && Y.kimlik) ? Y.kimlik(s.lId, s.lvl, s.cls) : null;
        var id = S.uid + '__' + s.lId + '__' + s.cId, ref = S.db.collection('sinifDefter').doc(id);
        var bulut = ref.get().then(function (d) {
          var v = (d && d.exists) ? (d.data() || {}) : null;
          if (!v || !v.bas || !(+v.sayfa > 0)) return null;
          return { t: +v.guncelleme || 0, n: Math.min(300, +v.sayfa), getir: function () {
            return ref.collection('sayfalar').get().then(function (q) {
              var G = [];
              q.forEach(function (x) { var w = x.data() || {}; if (w.i != null && +w.i < 300) G[+w.i] = String(w.kod == null ? '' : w.kod); });
              for (var i = 0; i < G.length; i++) if (G[i] == null) G[i] = '';
              return { bas: String(v.bas), sayfalar: G };
            });
          } };
        }, function () { return null; });
        return Promise.all([bulut, kim ? yerel(kim.sinif, kim.sube) : Promise.resolve(null)]).then(function (r) {
          var b = r[0], y = r[1], sec = (b && y) ? (b.t >= y.t ? b : y) : (b || y);
          return sec ? { ad: s.ad, alt: s.seviye, yer: sec === b ? 'buluttaki defter' : 'bu cihazdaki defter', t: sec.t, n: sec.n, getir: sec.getir } : null;
        });
      });
      isler.push(yerel('genel', '').then(function (g) { return g ? { ad: 'Genel defter', alt: '', yer: 'bu cihazdaki defter', t: g.t, n: g.n, getir: g.getir } : null; }));
      return Promise.all(isler).then(function (L) { return L.filter(Boolean); });
    });
  }
  function kaynakDefter(P) {
    P.baslik.textContent = 'Defterimden';
    P.govde.innerHTML = '<p style="margin:0">Defterler getiriliyor…</p>';
    altKoy(P, '<span class="not"></span>' + geriTusu());
    P.alt.querySelector('[data-k="geri"]').onclick = function () { kaynaklar(P); };
    defterKaynaklari().then(function (L) {
      if (!P.el.parentNode) return;
      if (!L.length) {
        P.govde.innerHTML = '<p style="margin:0;line-height:1.55">Yazılmış defter bulunamadı. Bir şubenin defterine yazdığında sayfaları burada seçebilirsin.</p>';
        return;
      }
      P.govde.innerHTML = '<div class="kc-sira">' + L.map(function (d, i) {
        return '<button type="button" data-d="' + i + '">' + IK.defter + '<span>' + kac(d.ad) + '<small>' + d.n + ' sayfa · ' + kac(d.yer) + (d.t ? ' · ' + kac(zaman(d.t)) : '') + '</small></span>' + IK.sag + '</button>';
      }).join('') + '</div>';
      P.govde.onclick = function (e) {
        var b = e.target.closest ? e.target.closest('[data-d]') : null;
        if (!b) return;
        P.govde.onclick = null;
        defterSayfalari(P, L[+b.getAttribute('data-d')]);
      };
    });
  }
  function defterSayfalari(P, d) {
    P.baslik.textContent = d.ad;
    P.govde.innerHTML = '<p style="margin:0">Sayfalar getiriliyor…</p>';
    Promise.all([d.getir(), fontBekle()]).then(function (r) {
      if (!P.el.parentNode) return;
      var p = r[0], sec = [], COZ = {};
      var coz = function (i) { if (!(i in COZ)) COZ[i] = defterCoz(p.bas + (p.sayfalar[i] || '')); return COZ[i]; };
      var ilk = coz(0), oran = ilk ? (ilk.ph / ilk.pw * 100).toFixed(1) : '141.4';
      P.govde.innerHTML = '<div class="kc-secim">' + p.sayfalar.map(function (x, i) {
        return '<button type="button" class="kc-sec" data-p="' + i + '" aria-label="' + (i + 1) + '. sayfa"><span class="ic"><i style="display:block;padding-top:' + oran + '%"></i></span>' +
          '<span class="sn">' + (i + 1) + '</span><span class="tik">' + IK.onay + '</span></button>'; }).join('') + '</div>';
      var D = [].slice.call(P.govde.querySelectorAll('.kc-sec'));
      var ciz = function (el) {
        if (el.__dolu) return; el.__dolu = 1;
        var L = coz(+el.getAttribute('data-p')); if (!L) return;
        var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
        defterCiz(c, L, Math.max(120, el.clientWidth));
        el.querySelector('.ic').appendChild(c);
      };
      if ('IntersectionObserver' in window) {
        var g = new IntersectionObserver(function (G) { G.forEach(function (x) { if (x.isIntersecting) { ciz(x.target); g.unobserve(x.target); } }); }, { root: P.govde, rootMargin: '200px 0px' });
        D.forEach(function (el) { g.observe(el); });
      } else D.forEach(ciz);
      var altYaz = function () {
        secimAlt(P, sec.length, function () {
          var K = S.K, btn = P.alt.querySelector('[data-k="ekle"]'), secilen = sec.slice(0, yer()), L = [];
          btn.disabled = true; P.kilit = true;
          var sira = Promise.resolve();
          secilen.forEach(function (i) {
            sira = sira.then(function () {
              var Lc = coz(i), sid = 's' + rasgele(7), kod = p.bas + (p.sayfalar[i] || '');
              if (!Lc) return;
              var y = { t: 'd', kod: kod, o: Date.now() };
              return sayfaRef(K.id, sid).set(y).then(function () { yukKoy(K.id, sid, y); L.push({ t: 'd', s: sid, w: Math.round(Lc.pw), h: Math.round(Lc.ph) }); });
            });
          });
          sira.then(function () { P.kilit = false; P.kapat(); ogeEkle(L); }, function (e) {
            P.kilit = false; btn.disabled = false;
            if (L.length) ogeEkle(L);
            P.alt.querySelector('.not').textContent = izinMi(e) ? 'Eklenemedi: izin yok.' : 'Eklenemedi — bağlantını denetleyip yeniden dene.';
          });
        });
      };
      P.govde.onclick = function (e) {
        var b = e.target.closest ? e.target.closest('[data-p]') : null;
        if (!b) return;
        var i = +b.getAttribute('data-p'), j = sec.indexOf(i);
        if (j >= 0) sec.splice(j, 1); else sec.push(i);
        b.classList.toggle('sec', j < 0); altYaz();
      };
      altYaz();
    }, function () { if (P.el.parentNode) P.govde.innerHTML = '<p class="kc-uyari" style="margin:0">Defter sayfaları getirilemedi. Bağlantını denetleyip yeniden dene.</p>'; });
  }

  /* ---- 3) hazırladığım sınav (gorevler › tur 'sinav'; cevap anahtarı orada da yok) */
  function kaynakSinav(P) {
    P.baslik.textContent = 'Hazırladığım sınav';
    P.govde.innerHTML = '<p style="margin:0">Sınavlar getiriliyor…</p>';
    altKoy(P, '<span class="not"></span>' + geriTusu());
    P.alt.querySelector('[data-k="geri"]').onclick = function () { kaynaklar(P); };
    S.db.collection('gorevler').where('ogretmenUid', '==', S.uid).get().then(function (q) {
      if (!P.el.parentNode) return;
      var L = [];
      q.forEach(function (d) { var v = d.data() || {}; if (v.tur === 'sinav' && v.sinav && Array.isArray(v.sinav.sorular) && v.sinav.sorular.length) L.push(v); });
      L.sort(function (a, b) { return (b.olusturma || 0) - (a.olusturma || 0); });
      if (!L.length) {
        P.govde.innerHTML = '<p style="margin:0;line-height:1.55">Sitede hazırlanmış sınavın yok. Sınıflarım\'da «Görev gönder › Sınav» ile hazırladığın sınavlar burada listelenir. ' +
          'Kâğıt üstünde hazırladığın sınav için «Kendi dosyam»ı kullan.</p>';
        return;
      }
      P.govde.innerHTML = '<div class="kc-sira">' + L.slice(0, 60).map(function (v, i) {
        var sv = v.sinav;
        return '<button type="button" data-s="' + i + '">' + IK.sinav + '<span>' + kac(String(sv.ad || v.baslik || 'Sınav').slice(0, 80)) +
          '<small>' + sv.sorular.length + ' soru' + (v.hedefAd ? ' · ' + kac(String(v.hedefAd).slice(0, 40)) : '') + (v.olusturma ? ' · ' + kac(zaman(v.olusturma)) : '') + '</small></span>' + IK.arti + '</button>';
      }).join('') + '</div>';
      P.govde.onclick = function (e) {
        var b = e.target.closest ? e.target.closest('[data-s]') : null;
        if (!b || P.kilit) return;
        var K = S.K, sv = L[+b.getAttribute('data-s')].sinav, sid = 's' + rasgele(7);
        var y = { t: 's', o: Date.now(), sinav: {
          ad: String(sv.ad || 'Sınav').slice(0, 90), seviyeAd: String(sv.seviyeAd || '').slice(0, 40), sinifAd: String(sv.sinifAd || '').slice(0, 40), sureDk: sayi(sv.sureDk),
          sorular: sv.sorular.slice(0, 80).map(function (q) {
            return { t: String(q.t || 'acik'), soru: String(q.soru || '').slice(0, 1500), ar: String(q.ar || '').slice(0, 1500),
                     sik: (Array.isArray(q.sik) ? q.sik : []).slice(0, 5).map(function (x) { return String(x == null ? '' : x).slice(0, 400); }), puan: sayi(q.puan) }; }) } };
        P.kilit = true;
        sayfaRef(K.id, sid).set(y).then(function () {
          yukKoy(K.id, sid, y); P.kilit = false; P.kapat();
          ogeEkle([{ t: 's', s: sid, a: y.sinav.ad.slice(0, 60), q: y.sinav.sorular.length }]);
        }, function (e2) { P.kilit = false; P.alt.querySelector('.not').textContent = izinMi(e2) ? 'Eklenemedi: izin yok.' : 'Eklenemedi — bağlantını denetleyip yeniden dene.'; });
      };
    }, function () { if (P.el.parentNode) P.govde.innerHTML = '<p class="kc-uyari" style="margin:0">Sınavlar getirilemedi. Bağlantını denetleyip yeniden dene.</p>'; });
  }

  /* ---- 4) kendi dosyam: PDF sayfaları ve resimler tarayıcıda küçültülüp sayfa belgesine yazılır */
  var PDFJS_YEREL = 'kitap/kidef-arapca-2-baski/02_cekirdek/js/pdfjs/', PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var _pdfjs = null;
  function betikYukle(src) {
    return new Promise(function (c, r) { var s = document.createElement('script'); s.src = src; s.onload = function () { c(); }; s.onerror = function () { r(new Error('betik')); }; document.head.appendChild(s); });
  }
  function pdfjsHazirla() {
    if (window.pdfjsLib && window.pdfjsLib.getDocument) return Promise.resolve(window.pdfjsLib);
    if (_pdfjs) return _pdfjs;
    _pdfjs = betikYukle(PDFJS_YEREL + 'pdf.min.js').then(function () { return PDFJS_YEREL; }, function () {
      return betikYukle(PDFJS_CDN + 'pdf.min.js').then(function () { return PDFJS_CDN; });
    }).then(function (kok) {
      if (!window.pdfjsLib || !window.pdfjsLib.getDocument) throw new Error('pdfjs');
      try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = kok + 'pdf.worker.min.js'; } catch (e) { }
      return window.pdfjsLib;
    });
    _pdfjs.catch(function () { _pdfjs = null; });
    return _pdfjs;
  }
  /* tuval → veri adresi (WebP; tarayıcı üretemiyorsa JPEG). Belge sınırına sığana dek kalite, sonra boyut düşer. */
  function tuvalKodla(tuval, sinir) {
    sinir = sinir || SINIR.veri;
    var c = tuval, q = 0.82, tur = 'image/webp', v = '';
    for (var deneme = 0; deneme < 12; deneme++) {
      try { v = c.toDataURL(tur, q); } catch (e) { v = ''; }
      if (tur === 'image/webp' && v.indexOf('data:image/webp') !== 0) { tur = 'image/jpeg'; continue; }
      if (v && v.length <= sinir) return { veri: v, w: c.width, h: c.height };
      if (q > 0.5) { q -= 0.12; continue; }
      var k = document.createElement('canvas');
      k.width = Math.max(64, Math.round(c.width * 0.8)); k.height = Math.max(64, Math.round(c.height * 0.8));
      var x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.drawImage(c, 0, 0, k.width, k.height);
      c = k; q = 0.7;
    }
    return null;
  }
  function kucukYap(tuval) {
    var k = document.createElement('canvas'), w = 220;
    k.width = w; k.height = Math.max(40, Math.round(w * tuval.height / tuval.width));
    var x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, k.width, k.height); x.drawImage(tuval, 0, 0, k.width, k.height);
    try { return k.toDataURL('image/jpeg', 0.62); } catch (e) { return ''; }
  }
  function resimTuvali(dosya) {
    return new Promise(function (c, r) {
      var u = URL.createObjectURL(dosya), im = new Image();
      im.onload = function () {
        var o = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), t = document.createElement('canvas');
        t.width = Math.max(1, Math.round(im.naturalWidth * o)); t.height = Math.max(1, Math.round(im.naturalHeight * o));
        var x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(im, 0, 0, t.width, t.height);
        URL.revokeObjectURL(u); c([function () { return Promise.resolve(t); }]);
      };
      im.onerror = function () { URL.revokeObjectURL(u); r(new Error('resim')); };
      im.src = u;
    });
  }
  function pdfTuvalleri(dosya) {
    return pdfjsHazirla().then(function (lib) {
      return new Promise(function (c, r) { var f = new FileReader(); f.onload = function () { c(f.result); }; f.onerror = function () { r(new Error('oku')); }; f.readAsArrayBuffer(dosya); })
        .then(function (buf) { return lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; })
        .then(function (pdf) {
          var L = [];
          for (var i = 1; i <= Math.min(pdf.numPages, SINIR.dosyaSayfa); i++) (function (no) {
            L.push(function () {
              return pdf.getPage(no).then(function (s) {
                var g0 = s.getViewport({ scale: 1 }), g = s.getViewport({ scale: Math.min(3, 1654 / Math.max(1, g0.width)) }), t = document.createElement('canvas');
                t.width = Math.round(g.width); t.height = Math.round(g.height);
                var x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height);
                return s.render({ canvasContext: x, viewport: g }).promise.then(function () { return t; });
              });
            });
          })(i);
          L.toplam = pdf.numPages;
          return L;
        });
    });
  }
  function kaynakDosya(P) {
    var K = S.K, dur = false;
    P.baslik.textContent = 'Kendi dosyam';
    P.govde.innerHTML = '<p style="margin:0 0 12px;line-height:1.55">PDF ya da resim seç (birden çok seçebilirsin). Her sayfa kitapçığa ayrı sayfa olarak eklenir; ' +
      'bir PDF\'ten en çok ' + SINIR.dosyaSayfa + ' sayfa alınır.</p>' +
      '<div class="kc-satir"><label class="kc-t ana" style="cursor:pointer">' + IK.dosya + '<span>Dosya seç</span>' +
      '<input type="file" accept="application/pdf,image/png,image/jpeg,image/webp" multiple style="position:absolute;width:1px;height:1px;opacity:0" data-k="dosya"></label></div>' +
      '<div class="kc-ileri" hidden><i></i></div><p data-k="ileti" style="margin:0;line-height:1.5;color:#5B6B7C"></p>';
    altKoy(P, '<span class="not"></span>' + geriTusu());
    P.alt.querySelector('[data-k="geri"]').onclick = function () { dur = true; P.kilit = false; kaynaklar(P); };
    P.kapaninca = function () { dur = true; };
    var ileti = P.govde.querySelector('[data-k="ileti"]'), cubuk = P.govde.querySelector('.kc-ileri');
    P.govde.querySelector('[data-k="dosya"]').addEventListener('change', function (e) {
      var D = [].slice.call(e.target.files || []);
      e.target.value = '';
      if (!D.length || P.kilit) return;
      var eklenen = [], atlanan = [], resimVar = K.v.ogeler.filter(function (o) { return o.t === 'r'; }).length;
      P.kilit = true; cubuk.hidden = false; cubuk.firstChild.style.width = '0';
      var bitir = function () {
        P.kilit = false;
        if (eklenen.length) ogeEkle(eklenen);
        if (!P.el.parentNode || dur) return;
        cubuk.hidden = true;
        ileti.textContent = (eklenen.length ? eklenen.length + ' sayfa eklendi. ' : '') + (atlanan.length ? 'Eklenemeyen: ' + atlanan.slice(0, 4).join(' · ') : '');
        if (eklenen.length && !atlanan.length) P.kapat();
      };
      var dosyaSira = Promise.resolve();
      D.forEach(function (dosya, di) {
        dosyaSira = dosyaSira.then(function () {
          if (dur) return;
          var pdf = /pdf$/i.test(dosya.type) || /\.pdf$/i.test(dosya.name), ad = String(dosya.name || 'dosya').slice(0, 40);
          if (!pdf && !/^image\/(png|jpeg|webp)$/i.test(dosya.type)) { atlanan.push(ad + ' (tür desteklenmiyor)'); return; }
          if (dosya.size > 60 * 1024 * 1024) { atlanan.push(ad + ' (çok büyük)'); return; }
          ileti.textContent = ad + ' açılıyor…';
          return (pdf ? pdfTuvalleri(dosya) : resimTuvali(dosya)).then(function (L) {
            if (pdf && L.toplam > L.length) atlanan.push(ad + ': ilk ' + L.length + ' sayfa alındı');
            var s = Promise.resolve();
            L.forEach(function (uret, i) {
              s = s.then(function () {
                if (dur) return;
                if (eklenen.length >= yer() || resimVar + eklenen.length >= SINIR.resim) { if (atlanan.indexOf('yer kalmadı') < 0) atlanan.push('yer kalmadı'); return; }
                ileti.textContent = ad + ' · ' + (i + 1) + ' / ' + L.length + ' hazırlanıyor…';
                cubuk.firstChild.style.width = Math.round(100 * (di + (i + 1) / L.length) / D.length) + '%';
                return uret().then(function (t) {
                  var r = tuvalKodla(t), kk = kucukYap(t), sid = 's' + rasgele(7);
                  if (!r) { atlanan.push(ad + ' s. ' + (i + 1) + ' (küçültülemedi)'); return; }
                  var y = { t: 'r', veri: r.veri, w: r.w, h: r.h, o: Date.now() };
                  return sayfaRef(K.id, sid).set(y).then(function () {
                    yukKoy(K.id, sid, y);
                    var yk = { t: 'rk', veri: kk, o: y.o };
                    yukKoy(K.id, sid + 'k', yk);
                    return kk ? sayfaRef(K.id, sid + 'k').set(yk).catch(function () { }) : null;
                  }).then(function () { eklenen.push({ t: 'r', s: sid, w: r.w, h: r.h }); });
                });
              });
            });
            return s;
          }).catch(function (e2) { atlanan.push(ad + (izinMi(e2) ? ' (izin yok)' : ' (açılamadı)')); });
        });
      });
      dosyaSira.then(bitir, bitir);
    });
  }

  /* ============================================================ SALT OKUNUR GÖRÜNÜM */
  var UST_PAY = 10;
  function izle(o) {
    if (S || !o || !o.db || !o.uid) return false;
    stilKur();
    S = { kip: 'izle', db: o.db, uid: String(o.uid), rol: String(o.rol || 'student'), goster: o.goster || function () { }, gizle: o.gizle || function () { },
          kid: temizKimlik(o.kid), v: null, sahip: false, el: null, aktif: 0, goz: null, bz: null, kz: 0, en: 0, baski: false };
    if (!S.kid) { S.goster('Kitapçık bulunamadı', 'Bağlantı eksik. Sınıfım\'daki kitaplığından yeniden aç.'); return true; }
    kol().doc(S.kid).get().then(function (s) {
      if (!s || !s.exists) { S.goster('Kitapçık bulunamadı', 'Öğretmenin bu kitapçığı kaldırmış olabilir.'); return; }
      var v = s.data() || {};
      v.ogeler = (Array.isArray(v.ogeler) ? v.ogeler : []).filter(ogeIyi).slice(0, SINIR.oge);
      S.v = v; S.sahip = String(v.ogretmenUid || '') === S.uid;
      if (!v.ogeler.length) { S.goster('Kitapçık henüz boş', S.sahip ? 'Hazırlama ekranında «Sayfa ekle» ile sayfa koy.' : 'Öğretmenin sayfa ekleyince burada görünür.'); return; }
      fontBekle().then(function () { if (S && S.v === v) izleKur(); });
    }, function (e) {
      S.goster(izinMi(e) ? 'Kitapçık açılamadı' : 'Bağlantı kurulamadı',
               izinMi(e) ? 'Bu kitapçığı görme iznin yok ya da öğretmenin kitapçığı kaldırdı.' : 'İnternet bağlantını denetleyip sayfayı yenile.');
    });
    return true;
  }
  function izleKur() {
    var v = S.v, d = document.createElement('div');
    d.className = 'kc-izle' + (S.sahip ? '' : ' salt'); d.id = 'kcIzle';
    d.innerHTML = '<header class="kc-ust"><a class="kc-ev" href="index.html" aria-label="Ana sayfa" title="Ana sayfa">' + IK.ev + '</a>' +
      '<div class="kc-iz-ad">' + kac(v.ad || 'Kitapçık') + '<small>' + (S.sahip ? 'Öğrenci görünümü' : 'Kitapçık · yalnız okunur') + '</small></div>' +
      '<span class="kc-iz-sayi" aria-live="polite"></span>' +
      (S.sahip ? '<a class="kc-t" href="kitapcik.html?k=' + encodeURIComponent(S.kid) + '" title="Düzenle">' + IK.kalem + '<span class="uzun">Düzenle</span></a>' +
                 '<button type="button" class="kc-t" data-is="yazdir" title="Yazdır">' + IK.yazici + '<span class="uzun">Yazdır</span></button>' : '') +
      '<button type="button" class="kc-t yalniz" data-is="tum" aria-label="Tüm sayfalar" title="Tüm sayfalar">' + IK.izgara + '</button></header>' +
      '<main class="kc-sahne" tabindex="0" aria-label="Kitapçık sayfaları"><div class="kc-s-liste"></div></main>' +
      '<nav class="kc-ok" aria-label="Sayfalar arasında gez"><button type="button" data-is="yukari" aria-label="Yukarı">' + IK.yukari + '</button>' +
      '<button type="button" data-is="asagi" aria-label="Aşağı">' + IK.asagi + '</button></nav>' +
      '<div class="kc-tum" hidden><header class="kc-ust"><h1 class="kc-baslik">Tüm sayfalar</h1>' +
      '<button type="button" class="kc-t yalniz" data-is="tumKapat" aria-label="Kapat">' + IK.carpi + '</button></header><div class="izgara"></div></div>';
    document.body.appendChild(d);
    S.el = { ort: d, sahne: d.querySelector('.kc-sahne'), liste: d.querySelector('.kc-s-liste'), sayi: d.querySelector('.kc-iz-sayi'),
             tum: d.querySelector('.kc-tum'), izgara: d.querySelector('.kc-tum .izgara'), yukari: d.querySelector('[data-is="yukari"]'), asagi: d.querySelector('[data-is="asagi"]') };
    document.title = (v.ad || 'Kitapçık') + ' — Kidef Arapça';
    d.addEventListener('click', izleTikla);
    S.el.sahne.addEventListener('scroll', function () { if (!S.kz) S.kz = requestAnimationFrame(function () { S.kz = 0; konumYaz(); }); }, { passive: true });
    if (!S.sahip) d.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', izleTus);
    window.addEventListener('resize', function () { clearTimeout(S.bz); S.bz = setTimeout(function () { if (S && S.el && olcu() !== S.en) { var a = S.aktif; listeKur(); git(a, false); } }, 180); });
    listeKur();
    S.gizle();
    git(0, false);
    try { S.el.sahne.focus({ preventScroll: true }); } catch (e) { }
  }
  function olcu() {
    var kenar = S.el.sahne.clientWidth < 620 ? 8 : 14;
    return Math.round(Math.max(220, Math.min(S.el.sahne.clientWidth - 2 * kenar, 1000)));
  }
  function listeKur() {
    var O = S.v.ogeler, w = olcu(), h = '';
    S.en = w;
    O.forEach(function (o, i) {
      h += '<section class="kc-s" data-i="' + i + '" aria-label="' + (i + 1) + '. sayfa" style="width:' + w + 'px;' +
        (o.t === 's' ? 'min-height:' + Math.round(w * 0.5) + 'px' : 'height:' + Math.round(w * ogeOran(o)) + 'px') + '">' +
        '<span class="bekle">' + (i + 1) + '</span><span class="kc-no">' + (i + 1) + '</span></section>';
    });
    S.el.liste.innerHTML = h;
    if (S.goz) { S.goz.disconnect(); S.goz = null; }
    var K = [].slice.call(S.el.liste.children);
    if (!('IntersectionObserver' in window)) { K.forEach(function (el) { doldur(el); }); return; }
    S.goz = new IntersectionObserver(function (G) {
      G.forEach(function (g) { if (g.isIntersecting) { doldur(g.target); S.goz.unobserve(g.target); } });
    }, { root: S.el.sahne, rootMargin: '900px 0px' });
    K.forEach(function (el) { S.goz.observe(el); });
  }
  function bekleSil(el) { var b = el.querySelector('.bekle'); if (b) b.parentNode.removeChild(b); }
  function bekleYaz(el, yazi) { var b = el.querySelector('.bekle'); if (b) b.textContent = yazi; }
  function doldur(el) {
    if (el.__dolu) return; el.__dolu = 1;
    var i = +el.getAttribute('data-i'), o = S.v.ogeler[i], w = S.en, im;
    if (!o) return;
    if (o.t === 'k') {
      im = new Image(); im.alt = ''; im.draggable = false; im.decoding = 'async';
      im.onload = function () { if (im.naturalWidth) el.style.height = Math.round(w * im.naturalHeight / im.naturalWidth) + 'px'; bekleSil(el); };
      im.onerror = function () { bekleYaz(el, 'Sayfa yüklenemedi'); };
      im.src = kitapResim(o.k, o.y, false);
      el.insertBefore(im, el.firstChild);
      return;
    }
    yukOku(S.kid, o.s).then(function (y) {
      if (!S || !el.parentNode) return;
      if (o.t === 's') {
        el.style.minHeight = ''; el.style.height = '';
        var kap = document.createElement('div'); kap.innerHTML = sinavHtml(y.sinav);
        bekleSil(el); el.insertBefore(kap.firstChild, el.firstChild);
        return;
      }
      if (o.t === 'r') {
        if (!resimIyi(y.veri)) { bekleYaz(el, 'Sayfa açılamadı'); return; }
        im = new Image(); im.alt = ''; im.draggable = false;
        im.onload = function () { if (im.naturalWidth) el.style.height = Math.round(w * im.naturalHeight / im.naturalWidth) + 'px'; bekleSil(el); };
        im.src = y.veri;
        el.insertBefore(im, el.firstChild);
        return;
      }
      var L = defterCoz(y.kod);
      if (!L) { bekleYaz(el, 'Sayfa açılamadı'); return; }
      var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
      el.style.height = Math.round(w * L.ph / L.pw) + 'px';
      defterCiz(c, L, w);
      bekleSil(el); el.insertBefore(c, el.firstChild);
    }, function (e) { if (S && el.parentNode) { el.__dolu = 0; bekleYaz(el, izinMi(e) ? 'Bu sayfayı görme iznin yok' : 'Sayfa getirilemedi'); } });
  }
  /* ---- gezme */
  function bolumler() { return S.el.liste.children; }
  function simdiki() {
    var K = bolumler(), t = S.el.sahne.scrollTop + UST_PAY + 2, i;
    for (i = 0; i < K.length; i++) if (K[i].offsetTop + K[i].offsetHeight > t) return i;
    return Math.max(0, K.length - 1);
  }
  function konumYaz() {
    var K = bolumler(), i = simdiki(), sah = S.el.sahne;
    S.aktif = i;
    S.el.sayi.textContent = (i + 1) + ' / ' + K.length;
    S.el.yukari.disabled = sah.scrollTop <= 2;
    S.el.asagi.disabled = sah.scrollTop + sah.clientHeight >= sah.scrollHeight - 2;
  }
  function kaydir(y, yumusak) {
    var sah = S.el.sahne;
    y = Math.max(0, Math.min(y, sah.scrollHeight - sah.clientHeight));
    try { sah.scrollTo({ top: y, behavior: yumusak ? 'smooth' : 'auto' }); } catch (e) { sah.scrollTop = y; }
    if (!yumusak) konumYaz();
  }
  function git(i, yumusak) {
    var K = bolumler();
    if (!K.length) return;
    i = Math.max(0, Math.min(i, K.length - 1));
    kaydir(K[i].offsetTop - UST_PAY, yumusak);
  }
  /* ▲ ▼ : önce sayfanın görünmeyen kalanı, sonra komşu sayfa */
  function ilerle(yon) {
    var K = bolumler(), sah = S.el.sahne, H = sah.clientHeight, i = simdiki(), el = K[i];
    if (!el) return;
    var ust = el.offsetTop - UST_PAY, alt = el.offsetTop + el.offsetHeight, adim = Math.round(H * 0.82);
    if (yon > 0) {
      var kalan = alt - (sah.scrollTop + H);
      if (kalan > 24) kaydir(sah.scrollTop + Math.min(adim, kalan + 12), true);
      else if (i < K.length - 1) git(i + 1, true);
      else kaydir(sah.scrollHeight, true);
    } else {
      var gecen = sah.scrollTop - ust;
      if (gecen > 24) kaydir(sah.scrollTop - Math.min(adim, gecen), true);
      else if (i > 0) { var o = K[i - 1]; kaydir(Math.max(o.offsetTop - UST_PAY, o.offsetTop + o.offsetHeight - H + 12), true); }
    }
  }
  function izleTus(e) {
    if (!S || S.kip !== 'izle' || !S.el || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector('.kc-perde')) return;
    if (!S.el.tum.hidden) { if (e.key === 'Escape') { tumKapat(); e.preventDefault(); } return; }
    var k = e.key;
    if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'ArrowRight') { ilerle(1); e.preventDefault(); }
    else if (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft') { ilerle(-1); e.preventDefault(); }
    else if (k === 'Home') { git(0, true); e.preventDefault(); }
    else if (k === 'End') { git(bolumler().length - 1, true); e.preventDefault(); }
  }
  function izleTikla(e) {
    var b = e.target.closest ? e.target.closest('[data-is],[data-git]') : null;
    if (!b || !S || b.disabled) return;
    if (b.hasAttribute('data-git')) { tumKapat(); git(+b.getAttribute('data-git'), false); return; }
    var is = b.getAttribute('data-is');
    if (is === 'asagi') ilerle(1);
    else if (is === 'yukari') ilerle(-1);
    else if (is === 'tum') tumAc();
    else if (is === 'tumKapat') tumKapat();
    else if (is === 'yazdir' && S.sahip) yazdir(S.kid, S.v);
  }
  /* ---- tüm sayfalar */
  function tumAc() {
    var O = S.v.ogeler;
    S.el.izgara.innerHTML = O.map(function (o, i) {
      return '<button type="button" class="kc-sec' + (i === S.aktif ? ' sec' : '') + '" data-git="' + i + '" aria-label="' + (i + 1) + '. sayfa">' +
        '<span class="ic"><i style="display:block;padding-top:' + (o.t === 's' ? '141.4' : (ogeOran(o) * 100).toFixed(1)) + '%"></i>' +
        (o.t === 'k' ? '<img loading="lazy" decoding="async" alt="" draggable="false" src="' + kac(kitapResim(o.k, o.y, true)) + '">' : (o.t === 's' ? '<span style="position:absolute">' + IK.sinav + '</span>' : '')) +
        '</span><span class="sn">' + (i + 1) + '</span><span class="ad">' + kac(ogeAdi(o)) + '</span></button>';
    }).join('');
    S.el.tum.hidden = false;
    [].forEach.call(S.el.izgara.children, function (el, i) {
      var o = O[i], ic = el.querySelector('.ic');
      if (o.t === 'r') yukOku(S.kid, o.s + 'k').then(function (y) { if (!resimIyi(y.veri) || !el.parentNode) return; var im = new Image(); im.alt = ''; im.draggable = false; im.src = y.veri; ic.appendChild(im); }, function () { });
      else if (o.t === 'd') yukOku(S.kid, o.s).then(function (y) {
        var L = defterCoz(y.kod); if (!L || !el.parentNode) return;
        var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); defterCiz(c, L, 160); ic.appendChild(c);
      }, function () { });
    });
    var sec = S.el.izgara.querySelector('.sec');
    if (sec && sec.scrollIntoView) { try { sec.scrollIntoView({ block: 'center' }); } catch (e) { } }
  }
  function tumKapat() { S.el.tum.hidden = true; S.el.izgara.innerHTML = ''; }

  /* ============================================================ ÇIKTI (yalnız öğretmen) */
  function yazdir(kid, v) {
    if (!S || S.baski) return;
    var O = (Array.isArray(v.ogeler) ? v.ogeler : []).filter(ogeIyi);
    if (!O.length) return;
    S.baski = true;
    var P = pencere('Çıktı hazırlanıyor', true), vazgec = false;
    P.govde.innerHTML = '<p data-k="ileti" style="margin:0;line-height:1.5">Sayfalar hazırlanıyor…</p><div class="kc-ileri"><i></i></div>';
    P.kapaninca = function () { vazgec = true; S.baski = false; };
    var ileti = P.govde.querySelector('[data-k="ileti"]'), cubuk = P.govde.querySelector('.kc-ileri i');
    var eski = document.getElementById('kcBaski'); if (eski) eski.parentNode.removeChild(eski);
    var kap = document.createElement('div'); kap.id = 'kcBaski';
    var resimBekle = function (im) {
      return new Promise(function (c) {
        if (im.complete && im.naturalWidth) { c(); return; }
        var z = setTimeout(c, 20000);
        im.onload = im.onerror = function () { clearTimeout(z); c(); };
      });
    };
    var bir = function (o) {
      var b = document.createElement('div'), im;
      if (o.t === 'k') { b.className = 'b'; im = new Image(); im.alt = ''; im.src = kitapResim(o.k, o.y, false); b.appendChild(im); kap.appendChild(b); return resimBekle(im); }
      return yukOku(kid, o.s).then(function (y) {
        if (o.t === 's') { b.className = 'bs'; b.innerHTML = sinavHtml(y.sinav); kap.appendChild(b); return; }
        b.className = 'b'; im = new Image(); im.alt = '';
        if (o.t === 'r') { if (!resimIyi(y.veri)) return; im.src = y.veri; }
        else { var L = defterCoz(y.kod); if (!L) return; var c = document.createElement('canvas'); defterCiz(c, L, 1500, true); im.src = c.toDataURL('image/png'); }
        b.appendChild(im); kap.appendChild(b);
        return resimBekle(im);
      }, function () { });
    };
    var i = 0;
    var sonraki = function () {
      if (vazgec || i >= O.length) return Promise.resolve();
      var o = O[i++];
      ileti.textContent = i + ' / ' + O.length + ' sayfa hazırlanıyor…';
      cubuk.style.width = Math.round(100 * i / O.length) + '%';
      return bir(o).then(sonraki);
    };
    fontBekle().then(sonraki).then(function () {
      if (vazgec) return;
      P.kapaninca = null; P.kapat();
      document.body.appendChild(kap);
      document.body.classList.add('kc-yazdir');
      var bitti = function () {
        window.removeEventListener('afterprint', bitti);
        document.body.classList.remove('kc-yazdir');
        if (kap.parentNode) kap.parentNode.removeChild(kap);
        if (S) S.baski = false;
      };
      window.addEventListener('afterprint', bitti);
      setTimeout(function () { try { window.print(); } catch (e) { bitti(); } if (S) S.baski = false; }, 120);
    });
  }

  window.KidefKitapcik = {
    ac: ac, izle: izle, KITAP: KITAP, SINIR: SINIR,
    /* deneme ve öteki modüller için */
    _durum: function () {
      if (!S) return null;
      if (S.kip === 'izle') return { kip: 'izle', kid: S.kid, sahip: S.sahip, n: S.v ? S.v.ogeler.length : 0, aktif: S.aktif, acik: !!S.el };
      return { kip: 'ogt', liste: (S.liste || []).map(function (x) { return x.id; }), acik: S.K ? S.K.id : '', kirli: S.K ? !!S.K.kirli : false,
               ogeler: S.K ? S.K.v.ogeler.map(function (o) { return o.t + (o.t === 'k' ? ':' + o.k + ':' + o.y : ':' + o.s); }) : [], siniflar: S.K ? S.K.v.siniflar.slice() : [] };
    },
    _kaydet: function () { return kaydet(); },
    _sinavHtml: sinavHtml, _kodla: tuvalKodla, _resim: kitapResim, _git: function (i) { if (S && S.kip === 'izle' && S.el) git(i, false); }
  };
})();
