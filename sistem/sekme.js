/* =====================================================================
   KİDEF · SİTE İÇİ SEKMELER                          (sistem/sekme.js)
   ---------------------------------------------------------------------
                                                            23.12.2026
   Öğretmen: "sekme özelliğini tarayıcı sekmesi dışında kendimiz
   ayarlayamaz mıyız" · "hem sadece kumanda değil normalde de sekme
   yaparsak siteyi tam ekrana çeviririz çok güzel olur, her zaman tam
   ekrandan çıkma özelliği ekleriz" · "öğretmenin hazır sekme gurubu ...
   istediği zaman o sekmelere tek basışta açar her şey hazır olmuş olur".

   ÜÇ PARÇA
   1) window.KidefSekmeCekirdek — ortak: sekme çubuğu, menü (hazır sekme
      grupları), tam ekran, geri adımı. İki yer kullanır:
        · ana sayfa (aşağıdaki 2. parça)
        · tahta.html kabuğu: kumanda ve Sınıf Ekranı (sistem/tahta.js › SEKMELER)
   2) window.KidefSekme — yalnız en üstteki ana sayfada (index.html). Yeni
      sekmede açılacak SİTE sayfaları tarayıcı sekmesi yerine ana sayfanın
      üstünde birer çerçevede açılır; ana sayfa altta olduğu gibi durur.
      Belge hiç değişmediği için tam ekran sayfadan sayfaya bozulmaz.
        · Ctrl/⌘/Shift/orta tuş, PDF, başka siteler, küçük pencere (width=)
          eskisi gibi tarayıcıda açılır.
        · Aynı anda en çok CANLI_EN sayfa bellekte; fazlası UYUR (adresi
          durur, dokununca yeniden açılır). En çok EN_COK sekme. Açılmış
          sekmeler arkada yüklenir, geçince beklenmez (arkadaYukle).
        · Sayfanın «Geri»si ve window.close()'u sekmeyi kapatır; telefonun
          geri tuşu ana sayfaya döner.
   3) Sekmenin içindeki sayfa: sistem/kapi.js <head>'de kendini tanıtır
      (KidefSekme.baglan) ve window.__kidefSekme = true olur. Sayfa kapısı
      (site kilidi, öğrenci kilidi…) sekmede de TAM çalışır.

   HAZIR SEKME GRUPLARI ve SABİT SEKMELER: kullanicilar/<uid>.sekmeGrup
   (JSON metni {g: gruplar, s: sabitler, k: ana sayfa sırası}; Firestore REST ile, kural
   değişmedi: herkes kendi belgesini yazar). Bu cihazdaki kopya:
   localStorage kidefSekmeGrup = {uid, g, s, k}. Öğrencide görünmez.

   ANA SAYFA DÜZENİ — öğretmen: "anasayfayı özelleştirme özelliği de
   ekleyelim, öğretmen kategorileri istediği gibi sıralayabilsin". Menüdeki
   listeden sıralanır; öğrenci ve ziyaretçide hep sitenin kendi sırası.

   TAM EKRAN — öğretmen: "index içinde sekme yapıldığında site tam ekrana
   geçsin, en sol yukarda tam ekrandan çıkma kırmızı dolgulu hazır kalsın".
   29.12.2026, öğretmen: "site bi sekmeye basınca tam ekrana geçme özelliğini iptal edelim": sekme açmak ya da
   seçmek artık tam ekrana GEÇİRMEZ, ayarı da kalktı. Tam ekran yalnız kendi düğmesiyle açılır.

   YENİLE — öğretmen: "tam ekran svg sinin yanında siteyi yenileme tuşu olsun, hem ben yayınladıkça tam ekrandan
   çıkmadan yenilemek istiyorum". Tarayıcı, en üstteki belge yenilenince tam ekrandan çıkar. Bu yüzden tam ekranda
   belge yerinde kalır, yalnız KABUK olur: eski sayfa durdurulup boşaltılır, sitenin yeni hali üstüne tam boy bir
   çerçevede açılır (KidefSekme.yenile). O sayfa kendini kabuğa tanıtır, window.__kidefUst = true ile en üstteki sayfa
   gibi çalışır. Tam ekran değilken düğme olağan yenilemedir.

   SABİT SEKMELER — öğretmen: "giriş yapan öğretmen için sekmelerde sabit
   svg'ler olsun, basınca sekme yatay olarak büyüsün yazısı da çıksın,
   kapatılınca yazısı kaybolsun ama svg kaybolmasın; hangi sekme sabit
   olsun isteniyorsa kidef tarayıcı ayarlarından yapılabilsin". Kapalı
   sabit sekme yalnız simgedir ve bellekte yer tutmaz. Ana sayfanın başındaki
   simge ızgarası kalktı (23.12.2026: "header'ın altına gerek yok"); simgeler
   yalnız çubukta ve sabit sekme ayarında.

   TARAYICI ÖZELLİKLERİ (Geylani, 29.12.2026: "ekleyelim hepsini ama mümkün olduğunca teknolojiyle arası olmayan öğretmenlerin kolaylıkla
   anlayacağı şekilde"): açılışta ne açılsın, son kapatılanlar, tahta kilidi, görünüm, sekme davranışı, arka plan sesi, kısayollar, varsayılana
   dön. Seçimler sekmeGrup JSON'unun «t» alanında (tercihTemiz) hesapta durur; yazı boyu, renk ve sekme boyu telefon (t) ve büyük ekran (b)
   için ayrıdır. İnternet yokken yapılan değişiklik cihazda bekler (tb), ilk bağlantıda hesaba yazılır. Yalnız ana sayfada (index.html) uygulanır.
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefSekmeCekirdek) return;

  var EN_COK = 16, GRUP_SAYFA = 9, GRUP_EN = 20, SABIT_EN = 12, ACILIS_EN = 8, YAZILI_EN = 4;      /* ACILIS_EN: bir sınıfla açılan sekmeler (sınıf listesi dahil); iki sınıf birden açık kalabilsin diye EN_COK 16 (26.12.2026; önce 10) */
  /* CANLI_EN: bellekte duran sayfa sınırı (4 GB'ta bir sınıfın kazanım defteri, listesi, kitabı ve defteri + hazır bekleyen sınıf sığar).
     HAZIR_EN: henüz açılmamış sabit sekmeler ancak bu kadar sayfa varken önceden yüklenir. */
  var BELLEK = +navigator.deviceMemory || 0, GUCLU = BELLEK >= 8 && navigator.hardwareConcurrency >= 8;
  var CANLI_EN = BELLEK && BELLEK <= 2 ? 3 : BELLEK < 8 ? 5 : GUCLU ? 9 : 7, HAZIR_EN = BELLEK && BELLEK <= 4 ? 3 : GUCLU ? 6 : 4;
  var PROJE = 'kidefarapca-98f9c';
  var KOK = location.href.replace(/[?#].*$/, '').replace(/[^\/]*$/, '');                /* index.html ve tahta.html sitenin kökünde */

  function $(id) { return document.getElementById(id); }
  function kd(k, tr) { try { var m = window.KidefDil && window.KidefDil.metin ? window.KidefDil.metin(k, tr) : tr; return m == null ? tr : m; } catch (e) { return tr; } }
  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function yerelAl(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function yerelYaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function yeniId() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  /* sitenin bir adresi: yol + sorgu + çıpa; değilse '' */
  function siteAdresi(u) {
    try {
      var a = new URL(u, location.href);
      if (a.origin !== location.origin || !/^https?:$/.test(a.protocol)) return '';
      if (/(^|\/)tahta\.html$/i.test(a.pathname)) return '';
      if (/(^|\/)yenisekme\.html$/.test(a.pathname) && /[?&]g=siniflar(&|$)/.test(a.search)) return a.pathname.replace(/yenisekme\.html$/, 'index.html?okul=1');      /* Sınıflarım'ın ilk adresi: hesaplarda kayıtlı kalmış olabilir */
      return a.pathname + a.search + a.hash;
    } catch (e) { return ''; }
  }
  function anasayfaMi(u) {                       /* sade ana sayfa (sorgusuz) */
    try { var a = new URL(u, location.href); return /(^|\/)(index\.html)?$/i.test(a.pathname) && !/\/kitap|\/flipbooks/.test(a.pathname) && !a.search && anaKlasor(a.pathname); } catch (e) { return false; }
  }
  function anaKlasor(p) { return p.replace(/[^\/]*$/, '') === location.pathname.replace(/[^\/]*$/, ''); }
  function adKisalt(ad) {
    ad = String(ad || '').replace(/^📺\s*/, '').replace(/\s*[—–|·-]\s*kidef\s?arap[cç]a(\.com)?\s*$/i, '').replace(/^kidef\s?arap[cç]a(\.com)?\s*[—–|·-]\s*/i, '').trim();
    return ad.slice(0, 60);
  }

  /* ------------------------------------------------------------ simgeler */
  function svg(ic) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; }
  var SIM = {
    ev: svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>'),
    x: svg('<path d="M7 7l10 10M17 7 7 17"/>'),
    grup: svg('<rect x="3" y="8" width="13" height="12" rx="2"/><path d="M7 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3"/>'),
    arti: svg('<path d="M12 5v14M5 12h14"/>'),
    tam: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    cik: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    sil: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    ayar: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
    yenile: svg('<path d="M4.73 8.91A7.9 7.9 0 0 1 19.16 8.66M19.27 15.09A7.9 7.9 0 0 1 4.84 15.34"/><path fill="currentColor" stroke-width="1.2" d="M16.44 9.93L21.88 7.39L20.16 13.16zM7.56 14.07L2.12 16.61L3.84 10.84z"/>'),
    disli: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>'),
    kareler: svg('<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><path d="M16.75 13.5V20M13.5 16.75H20"/>'),
    geri: svg('<path d="M20 12H5.4M11.4 5.6 5 12l6.4 6.4"/>'),
    asagi: svg('<path d="m6 9 6 6 6-6"/>'),
    kapi: svg('<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><path d="M14.5 12v1"/>'),
    igne: svg('<path d="M9 3h6l-1 7 3.5 3.5h-11L10 10zM12 13.5V21"/>'),
    dizi: svg('<path d="M10 6h10M10 12h10M10 18h10"/><path d="M5 9V4L3.5 5.5M5 15v5l1.5-1.5M5 20l-1.5-1.5"/>'),
    yazi: svg('<path d="M2.5 19 8 5l5.5 14M4.5 14.5h7"/><path d="m14.5 19 3.25-8.5L21 19M15.7 16h4.1"/>'),
    yukari: svg('<path d="m6 15 6-6 6 6"/>'),
    tut: svg('<path d="M5 9h14M5 15h14"/>'),
    donus: svg('<path d="M9 7H4V2"/><path d="M4.5 7A9 9 0 1 1 3 13"/><path d="M12 8v5l3 2"/>'),
    kilit: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>'),
    gunes: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>'),
    ay: svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),
    net: svg('<circle cx="12" cy="12" r="8.5"/><path fill="currentColor" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/>'),
    sekmeler: svg('<path d="M3 19V9a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7zM13 7h4l1.5 3"/>'),
    tus: svg('<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/>'),
    dis: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>')
  };

  /* YENİLEME SİMGESİNİN DÖNÜŞÜ (24.12.2026) — öğretmen: "saat yönünde dönen pürüzsüz bi animasyonu olsun". Simge 180° bakışımlı, tam
     merkezinde döner. basla: durdurulana dek sabit hızla; bitir: bulunduğu açıdan yavaşlayarak durur; tur: bir tam tur. Hiçbirinde sıçrama yok. */
  var DON = {
    SURE: 1000,
    aci: function (s) { var m = /matrix\(([^,]+),([^,]+)/.exec(getComputedStyle(s).transform); return m ? (Math.atan2(+m[2], +m[1]) * 180 / Math.PI + 360) % 360 : 0; },
    oynat: function (s, a, b, o) { if (s.__don) s.__don.cancel(); return (s.__don = s.animate([{ transform: 'rotate(' + a + 'deg)' }, { transform: 'rotate(' + b + 'deg)' }], o)); },
    /* faz: dönüşün başladığı an (Date.now); yenilenen sayfada simge kaldığı açıdan sürer */
    basla: function (s, faz) {
      if (!s || !s.animate) return 0;
      var a = faz ? (Date.now() - faz) % DON.SURE * 360 / DON.SURE : DON.aci(s);
      DON.oynat(s, a, a + 360, { duration: DON.SURE, iterations: Infinity });
      return Date.now() - a * DON.SURE / 360;
    },
    bitir: function (s) {
      if (!s || !s.animate || !s.__don) return;
      var a = DON.aci(s), k = 360 - a; if (k < 120) k += 360;
      DON.oynat(s, a, a + k, { duration: 2 * k * DON.SURE / 360, easing: 'cubic-bezier(.33,.67,.67,1)' });      /* ilk hızı dönüş hızıyla aynı */
    },
    tur: function (s) {
      if (!s || !s.animate || (s.__don && s.__don.playState === 'running')) return;
      DON.oynat(s, 0, 360, { duration: 900, easing: 'cubic-bezier(.45,.05,.25,1)' });
    }
  };
  window.KidefDon = DON;

  /* SABİTLENEBİLEN YERLER: [adres, ad, dil anahtarı, simge, ızgaradaki rengi]. Açık bir sayfa da sabitlenebilir; simgesi adresinden bulunur. */
  var YER = [
    ['index.html?okul=1', 'Sınıflarım', 'nav.siniflarim', '<path stroke="#7A3B12" d="M12 5.5V1.8"/><path fill="#E53935" stroke="none" d="M12 1.2h5v3h-5z"/><path fill="#fff6e3" stroke="#7A3B12" stroke-width="1.2" d="M4 11h16v10.4H4z"/><path fill="#C8372B" stroke="#8E2219" stroke-width="1" d="M12 5 1.6 11.4h20.8z"/><path fill="#4A90C8" stroke="none" d="M6 13.6h3v3H6zM15 13.6h3v3h-3z"/><path fill="#7A4A2B" stroke="none" d="M10 21.4v-4.6a2 2 0 0 1 4 0v4.6z"/>', '#FDE9C4'],            /* okul binası: kurumlar, sınıf kapıları (sistem/sinifbag.js) */
    ['kaliplartablosu.html', 'Vezinler Tablosu', 'ks.y_vezin', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 14.7h18M9 4v16M15 4v16"/>', '#1F6FB8'],
    ['muhadese.html', 'Muhadese', 'ks.y_muhadese', '<path d="M4 4.5h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9L5.5 16.5v-3H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5Z"/><path d="M19.5 9.5A1.5 1.5 0 0 1 21 11v5.5a1.5 1.5 0 0 1-1.5 1.5h-1v2.7L15.3 18H11"/><path d="M6.5 8h6M6.5 10.5h3.5"/>', '#E8590C'],
    ['defter.html?sinif=genel&seviye=Genel%20defter', 'Defter', 'ks.y_defter', '<path d="M7 3h11a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 18 21H7ZM7 3v18M4 7h3M4 12h3M4 17h3M11 8h5M11 12h5"/>', '#D9480F'],
    ['sozluk.html', 'Sözlük', 'ks.y_sozluk', '<path d="M5 4.5A2 2 0 0 1 7 3h12v15H7a2 2 0 0 0-2 2ZM5 20a1.5 1.5 0 0 0 1.5 1.5H19V18"/><circle cx="11.5" cy="9.5" r="2.7"/><path d="m13.5 11.5 2 2"/>', '#2E86DE'],
    ['yenisekme.html?g=oyunlar', 'Oyunlar', 'ks.y_oyunlar', '<path d="M7.5 7h9a5 5 0 0 1 5 5.3c-.2 3-1.2 5.2-3 5.2-1.7 0-2-2-3.5-2H9c-1.5 0-1.8 2-3.5 2-1.8 0-2.8-2.2-3-5.2A5 5 0 0 1 7.5 7Z"/><path d="M8 10v3.5M6.2 11.7h3.6M15.5 11h.01M17.5 13h.01"/>', '#5A50E0'],
    ['yenisekme.html?g=kitaplar', 'Ders Kitapları', 'yt.kitaplar', '<path d="M12 6.5C9.5 4.8 6.5 4.5 3 5v13.5c3.5-.5 6.5-.2 9 1.5 2.5-1.7 5.5-2 9-1.5V5c-3.5-.5-6.5-.2-9 1.5ZM12 6.5V20"/>', '#C77700'],
    ['sunum html/sunumlar.html', 'Ders Sunumları', 'yt.sunumlar', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M10 7.5v5l4-2.5z"/>', '#0B7285'],
    ['yenisekme.html?g=temel-beceriler', 'Alan Becerileri', 'ks.y_beceri', '<path d="M4 18 9 6l5 12M5.7 14h6.6"/><path d="M17 11.5c0-1.5 3.5-1.5 3.5.5V18m0-3.5c-4 0-4.5 3.5-2 3.5 1 0 2-.7 2-1.7"/>', '#7C3AED'],
    ['yenisekme.html?g=sinifici-materyaller', 'Sınıfiçi Materyaller', 'ks.y_materyal', '<path d="m14 4 6 6L9 21H3v-6L14 4ZM11.5 6.5l6 6"/>', '#C2255C'],
    ['sarf.html', 'Kelime Fabrikası', 'ks.y_sarf', '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>', '#334155'],
    ['sinav.html', 'Soru Hazırla', 'ks.y_soru', '<path d="M6 3h9l4 4v14H6ZM15 3v4h4"/><path d="M10.3 11.5a1.9 1.9 0 1 1 2.7 1.7c-.6.3-.9.7-.9 1.3M12.1 17.3v.01"/>', '#2B8A3E'],
    ['pano.html', 'Pano', 'ks.y_pano', '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 8h4v4H7ZM14 8h3M14 11h3M8 21l2-3M16 21l-2-3"/>', '#B0235A']
  ];
  /* ders kitapları: ana sayfadaki DERS_BASKILARI ile aynı liste (yeni baskı eklenince buraya da bir satır) */
  var KITAP = [
    ['5-sinif-2026-2027', '5. sınıf', '2026-2027'], ['5-sinif-2025-2026', '5. sınıf', '2025-2026'], ['5-sinif-2024-2025', '5. sınıf', '2024-2025'],
    ['6-sinif-2026-2027', '6. sınıf', '2026-2027'],
    ['7-sinif-devlet-2026-2027', '7. sınıf', 'Devlet 2026-27'], ['7-sinif-2026-2027', '7. sınıf', 'Mektep 2025-26'], ['7-sinif-mektep-2024-2025', '7. sınıf', 'Mektep 2024-25'],
    ['8-sinif-2026-2027', '8. sınıf', '2026-2027'], ['9-sinif-2026-2027', '9. sınıf', '2026-2027'],
    ['10-sinif-2026-2027', '10. sınıf', 'Maarif 2026-27'], ['10-sinif-secmeli', '10. sınıf', 'Seçmeli'],
    ['kidef-arapca-2-baski', '', '2. Baskı', 'Kidef Arapça'], ['metinlerle-arapca', '', '', 'Metinlerle Arapça']      /* sınıfsız: yalnız «Sınıf açılınca» ayarında */
  ];
  var SABIT_ILK = 3;                                  /* hiç seçim yapmamış öğretmende: Sınıflarım, Vezinler Tablosu, Muhadese (Geylani, 23.12.2026) */
  var SIM_SINIF = '<path fill="#8A5232" stroke="#5C3418" stroke-width="1.4" d="M6 21.3V4a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4v17.3z"/><path fill="#FFF6E3" stroke="none" d="M8.6 5.2h6.8v5H8.6z"/><path stroke="#5C3418" stroke-width="1.6" d="M4 21.3h16"/><circle cx="15.2" cy="14" r="1.2" fill="#FFC107" stroke="none"/>';      /* tek bir sınıfın sekmesi: okulun kapısı */
  var SIM_KAZANIM = '<path fill="#16A085" stroke="#0E7C66" stroke-width="1.3" d="M5 3h12.5A1.5 1.5 0 0 1 19 4.5v15a1.5 1.5 0 0 1-1.5 1.5H5z"/><path fill="#fff" stroke="none" d="M8 5.4h8.6v13.2H8z"/><path stroke="#0E7C66" stroke-width="1.5" d="M9.6 9.2l1 1 1.7-2M9.6 14.6l1 1 1.7-2M14 9.4h1.4M14 14.8h1.4"/>';      /* sınıfın kazanım defteri */
  /* SEVİYENİN MATERYALLERİ (27.12.2026): index.html?materyal=6&kurum=… (sistem/sinifbag.js › MATERYAL). Sınıf seçilmediği için hiçbir
     sınıfa bağlı değildir ama okulun yanında, sınıflarla birlikte durur. Rengi okuldaki rakamının rengi. */
  function materyalNo(u) { var m = /\/index\.html\?(?:.*&)?materyal=(\d+)/.exec(u || ''); return m ? +m[1] : 0; }
  function simMateryal(n) {
    var r = { 5: '#16A085', 6: '#D9820B', 7: '#2563EB', 8: '#7C3AED', 9: '#E03E3F', 10: '#0E7F6D' }[n] || '#2C3E50';
    return '<path fill="' + r + '" stroke="none" d="M1.5 5.5a2 2 0 0 1 2-2h5.2l2.2 2.4h9.6a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2z"/><text x="12" y="18" text-anchor="middle" font-size="' + (n > 9 ? 11 : 12.5) + '" font-weight="800" fill="#fff" stroke="none" font-family="system-ui,sans-serif">' + n + '</text>';
  }
  var SIM_SAYFA = '<path d="M6 3h8l5 5v13H6ZM14 3v5h5"/>';
  /* ALFABE UYGULAMALARI (Geylani, 27.12.2026: "Alfabe html deki sol menüdeki her uygulama indexte sekme olarak açılsın, hepsine özel svg
     ayarla sekmelerde aynı svg ler olmasın"): alfabe.html?uyg=<ad>; adsızı Alfabe (eski adı Harf Tanıtımı). [ad, dil anahtarı, simge]. «dene-<ad>» o
     bölümün Kendini Dene'sidir: aynı çizimin küçüğü ve yeşil onay. Menü tıklamaları: okumayazma/alfabe_sekme.js. */
  var ALF = {
    'harf-tanitimi': ['Alfabe', 'alf.alfabe', '<g stroke="none"><rect x="2" y="2" width="9.4" height="9.4" rx="2.2" fill="#2ECC71"/><rect x="12.6" y="2" width="9.4" height="9.4" rx="2.2" fill="#3498DB"/><rect x="2" y="12.6" width="9.4" height="9.4" rx="2.2" fill="#F1B70F"/><rect x="12.6" y="12.6" width="9.4" height="9.4" rx="2.2" fill="#E74C3C"/></g><path stroke="#fff" stroke-width="1.8" d="M17.3 4.2v5M4 5.6c0 3.4 5.4 3.4 5.4 0M6.7 9.8h.01M5.6 14.6c3.6 1.6 3.8 5.2-1.2 5.2M18.9 14.4v3.8c0 2.6-3.8 2.6-3.8 0"/>'],
    'istenen-harfi-yaz': ['İstenen Harfi Yaz', 'alf.istenen_harf', '<path stroke="#7C3AED" stroke-width="2.8" d="M2.4 11.5c-.9 9 15.6 9.4 15.4 1.5"/><circle cx="9.8" cy="21.6" r="1.7" fill="#7C3AED" stroke="none"/><path fill="#F39C12" stroke="#A85B00" stroke-width="1" d="m18.6 1.6 3.8 3.4-7.6 8.4-4.6 1.4.8-4.8z"/><path fill="#5C3418" stroke="none" d="m10.2 14.8.5-2.6 2.1 1.9z"/>'],
    'harf-birlestirme': ['Harf Birleştirme', 'alf.harf_birlestir', '<path stroke="#0E9F6E" stroke-width="3.4" d="M13.4 8.6 9.8 5a4.2 4.2 0 0 0-6 6l3.6 3.6a4.2 4.2 0 0 0 5.4.5"/><path stroke="#2563EB" stroke-width="3.4" d="m10.6 15.4 3.6 3.6a4.2 4.2 0 0 0 6-6l-3.6-3.6a4.2 4.2 0 0 0-5.4-.5"/>'],
    'okuma': ['Okuma', 'alf.okuma', '<path fill="#C2255C" stroke="none" d="M1.4 5.6h21.2v15H13.4L12 21.8l-1.4-1.2H1.4z"/><path fill="#fff" stroke="none" d="M11.3 5.4C8.8 3.2 6 2.8 3.2 3.2v14.6c3-.4 5.8 0 8.1 2zM12.7 5.4c2.5-2.2 5.3-2.6 8.1-2.2v14.6c-3-.4-5.8 0-8.1 2z"/><path stroke="#C2255C" stroke-width="1.5" d="M5.2 7.6c1.5 0 2.8.3 4 1M5.2 11.6c1.5 0 2.8.3 4 1M18.8 7.6c-1.5 0-2.8.3-4 1M18.8 11.6c-1.5 0-2.8.3-4 1"/>'],
    'dinle-yaz': ['Dinle ve Yaz', 'alf.dinle_yaz', '<path stroke="#1F4E79" stroke-width="2.6" d="M3.6 15v-2.6a8.4 8.4 0 0 1 16.8 0V15"/><rect x="1.6" y="12.8" width="6" height="9" rx="2.6" fill="#2E9BE6" stroke="none"/><rect x="16.4" y="12.8" width="6" height="9" rx="2.6" fill="#2E9BE6" stroke="none"/><path stroke="#F39C12" stroke-width="2" d="M10.4 14.6v5M13.6 13v8.2"/>'],
    'kartlar': ['Kartlar', 'alf.kartlar', '<rect x="3" y="4.4" width="11.6" height="16" rx="2.2" fill="#0EA5A5" stroke="none" transform="rotate(-14 8.8 12.4)"/><rect x="9.6" y="4" width="11.6" height="16.4" rx="2.2" fill="#fff" stroke="#0B6E6E" stroke-width="1.5" transform="rotate(8 15.4 12.2)"/><path stroke="#E8590C" stroke-width="2.3" d="m16.2 8.2-1 7.6"/>'],
    'hafiza': ['Hafıza', 'alf.hafiza', '<path fill="#F58FB0" stroke="#A8325C" stroke-width="1.4" d="M11.3 4.6A3.4 3.4 0 0 0 5 5.4a3.6 3.6 0 0 0-2.6 5.2 3.9 3.9 0 0 0 .8 6.2 3.8 3.8 0 0 0 5 3.8 2.6 2.6 0 0 0 3.1-1.6zM12.7 4.6a3.4 3.4 0 0 1 6.3.8 3.6 3.6 0 0 1 2.6 5.2 3.9 3.9 0 0 1-.8 6.2 3.8 3.8 0 0 1-5 3.8 2.6 2.6 0 0 1-3.1-1.6z"/><path stroke="#A8325C" stroke-width="1.4" d="M5.6 10.4c1.6-.6 3 .2 3.2 1.6M18.4 10.4c-1.6-.6-3 .2-3.2 1.6M6.6 16.2c.5-1 1.4-1.4 2.4-1.2M17.4 16.2c-.5-1-1.4-1.4-2.4-1.2"/>'],
    'sinav': ['Sınav', 'alf.sinav', '<rect x="3.6" y="3.4" width="16.8" height="19" rx="2.6" fill="#334155" stroke="none"/><rect x="5.8" y="6.4" width="12.4" height="13.8" rx="1" fill="#fff" stroke="none"/><rect x="8" y="1.4" width="8" height="4.4" rx="1.6" fill="#94A3B8" stroke="none"/><path stroke="#16A34A" stroke-width="1.7" d="m7.4 10.4 1.1 1.1 1.9-2.2"/><path stroke="#DC2626" stroke-width="1.7" d="m7.6 14.8 2.4 2.4M10 14.8l-2.4 2.4"/><path stroke="#94A3B8" stroke-width="1.7" d="M12.8 10.6h3.4M12.8 16h3.4"/>'],
    'yarisma': ['Yarışma', 'alf.yarisma', '<path stroke="#B7791F" stroke-width="1.9" d="M6.6 4.6H2.8c0 4 1.6 6 4.8 6.2M17.4 4.6h3.8c0 4-1.6 6-4.8 6.2"/><path fill="#FFC928" stroke="#B7791F" stroke-width="1.2" d="M6.2 2.2h11.6v5.6c0 4-2.4 6.6-5.8 6.6S6.2 11.8 6.2 7.8z"/><path fill="#B7791F" stroke="none" d="M10.8 14h2.4v3.4h-2.4z"/><path fill="#7A3B12" stroke="none" d="M7 17.2h10l1.2 4.8H5.8z"/>']
  };
  function alfBul(u) {
    var m = /\/alfabe\.html(?:\?([^#]*))?(?:#|$)/.exec(u || ''), a = m && (/(?:^|&)uyg=([a-z-]+)/.exec(m[1] || '') || [0, 'harf-tanitimi'])[1], d = /^dene-/.test(a || ''), k = a && a.replace(/^dene-/, '');
    if (!m) return null;
    if (!ALF.hasOwnProperty(k)) { k = 'harf-tanitimi'; d = false; }
    var x = ALF[k], ad = kd(x[1], x[0]);
    return d ? { ad: kd('alf.dene', 'Dene') + ' · ' + ad, ic: '<g transform="scale(.8)">' + x[2] + '</g><circle cx="17.2" cy="17.2" r="6.4" fill="#16A34A" stroke="#fff" stroke-width="1.2"/><path stroke="#fff" stroke-width="2.2" d="m14.3 17.4 2 2 3.8-4.2"/>' } : { ad: ad, ic: x[2] };
  }
  /* VEZİNLER ÖBEĞİ (Geylani, 29.12.2026: "kaliplartablusu.htm yi ve verilerini kullanan diğer html dosyalar arasında sekme geçişlerini
     kolaylaştırayım. Tek html imiş gibi hareket edilebilsin"): Vezinler Tablosu ile aynı kök ve kelime verisini kullanan sayfalar.
       · Yan yana, tek parça dururlar (obekDiz). Öndeki sekmede öbür sayfaların listesini açan ok aynı gün Geylani'nin isteğiyle kalktı.
       · Açık olan sayfa ikinci kez açılmaz, kaldığı yerden öne gelir (vezBul). Kök, açık tabloya sayfa yenilenmeden geçer (vezKok).
     Sıra listedeki sıradır: [sayfa, ad, dil anahtarı, simge]; simgesizinki YER'den gelir. */
  var VEZ = [
    ['kaliplartablosu', 'Vezinler Tablosu', 'kart.vezinler'],
    ['kelimeler', 'Kelime Dağarcığı', 'kl.baslik', '<path fill="#E7F5F8" stroke="#0B7285" stroke-width="1.6" d="M12 5.6C9.2 3.6 5.8 3.2 2 4v14.6c3.8-.8 7.2-.4 10 1.6 2.8-2 6.2-2.4 10-1.6V4c-3.8-.8-7.2-.4-10 1.6z"/><path stroke="#0B7285" stroke-width="1.6" d="M12 5.6v14.6"/><path stroke="#E8590C" stroke-width="1.9" d="M5 8.6h3.8M5 12.2h3.8M15.2 8.6H19M15.2 12.2H19"/>'],
    ['muhadese', 'Muhadese', 'ks.y_muhadese'],
    ['kitap/metinlerle-arapca/index', 'Metinlerle Arapça', '', '<rect x="3" y="2.4" width="18" height="19.2" rx="2.4" fill="#4338CA" stroke="none"/><rect x="6" y="5.4" width="12" height="13.2" rx="1.2" fill="#fff" stroke="none"/><path stroke="#E03E3F" stroke-width="1.9" d="M8.4 9h7.2"/><path stroke="#4338CA" stroke-width="1.9" d="M8.4 12.2h7.2M10.8 15.4h4.8"/>'],
    ['sozluk', 'Sözlük', 'ks.y_sozluk'],
    ['sarf', 'Kelime Fabrikası', 'kart.fabrika'],
    ['kelimecarki', 'Kelime Çarkı', 'kc.baslik', '<circle cx="12" cy="12" r="10" fill="#fff" stroke="#2E7BD6" stroke-width="1.6"/><path fill="#5FA8FF" stroke="none" d="M12 12V2.8a9.2 9.2 0 0 1 8 4.6zM12 12l8 4.6a9.2 9.2 0 0 1-8 4.6zM12 12l-8 4.6a9.2 9.2 0 0 1 0-9.2z"/><circle cx="12" cy="12" r="2.6" fill="#D6336C" stroke="#fff" stroke-width="1.2"/>'],
    ['harekeavcisi', 'Hareke Avcısı', 'kart.hareke', '<circle cx="12" cy="12" r="9.6" fill="#EE5253" stroke="none"/><circle cx="12" cy="12" r="6.6" fill="#fff" stroke="none"/><path stroke="#C62828" stroke-width="2.4" d="m8.6 11.2 6.8-2.6M8.6 15.4l6.8-2.6"/>'],
    ['ikikidijital', 'İkiki', '', '<rect x="1.6" y="6" width="12" height="14.6" rx="2.4" fill="#8B7CFF" stroke="none" transform="rotate(-8 7.6 13.3)"/><rect x="10.4" y="3.6" width="12" height="14.6" rx="2.4" fill="#fff" stroke="#5A50E0" stroke-width="1.6" transform="rotate(8 16.4 10.9)"/><path stroke="#5A50E0" stroke-width="2" d="M14.6 8.2c1.2-1.6 3.8-1 3.8.8 0 2-3.4 2.6-4 4.8h4"/>'],
    ['kokutani', 'Kökü Tanı', 'kart.koku_tani', '<circle cx="10" cy="10" r="7.4" fill="#D3F5EE" stroke="#0E9E86" stroke-width="2.2"/><path stroke="#0E9E86" stroke-width="3.2" d="m15.8 15.8 5.4 5.4"/><g fill="#0B6E5E" stroke="none"><circle cx="6.8" cy="10" r="1.3"/><circle cx="10" cy="10" r="1.3"/><circle cx="13.2" cy="10" r="1.3"/></g>'],
    ['koktengovdeye', 'Kökten Gövdeye', 'kart.kokten', '<path stroke="#8A5232" stroke-width="2.4" d="M12 12.6v6M12 17.6l-4.6 4M12 17.6l4.6 4M12 17.6v4.4"/><circle cx="12" cy="7.4" r="5.8" fill="#F39C12" stroke="#A85B00" stroke-width="1.3"/><path stroke="#fff" stroke-width="1.8" d="m9.4 7.6 1.9 1.9 3.4-3.8"/>'],
    ['zamanlayaris', 'Zamanla Yarış', 'kart.zamanla', '<path stroke="#B0135A" stroke-width="2.2" d="M9.4 1.8h5.2M12 2v3M19 6l1.6-1.6"/><circle cx="12" cy="13.4" r="8.6" fill="#fff" stroke="#FF2D75" stroke-width="2.2"/><path stroke="#B0135A" stroke-width="2.2" d="M12 8.6v4.8l3.2 2.2"/>']
  ];
  var VEZ_KOK = location.pathname.replace(/[^\/]*$/, '');
  function vezNo(u) {
    var y = String(u || '').replace(/^https?:\/\/[^\/]+/, '').split(/[?#]/)[0].replace('kaliplartablosumobil.html', 'kaliplartablosu.html'), n = -1;
    if (y.indexOf(VEZ_KOK) === 0) VEZ.forEach(function (v, i) { if (VEZ_KOK + v[0] + '.html' === y) n = i; });
    return n;
  }
  function vezAd(n) { return kd(VEZ[n][2], VEZ[n][1]); }
  /* SAYFALARIN KENDİ SİMGELERİ (Geylani, 1.1.2027: "tamlama ve cümleler ile isim x4 oyununu açtım, sekmelerde özel bi svg yok",
     "index sekmesinde svg si olmayan varsa ekleyelim, tüm html leri tanı"): YER, VEZ ve ALF'te olmayan sayfalar. Buraya yazılmayan sayfada düz
     kâğıt (SIM_SAYFA) görünür; yeni sayfa eklenince bir satır. Ad: kökteki sayfanın adı ya da «klasör/». «=ad»: o sayfayla aynı çizim.
     Çizimlerin hareketlisi SVG kütüphanesinde (veri/veri_svg.js › «Sekme simgeleri»); çizim değişirse ikisi de değişsin. */
  var SAYFA = {
    'tamlamavecumleler': '<rect x="1.6" y="3" width="19" height="18" rx="2.4" fill="#fff" stroke="#16A085" stroke-width="1.6"/><path stroke="#0E8074" stroke-width="2.4" d="M5 7h5"/><path stroke="#E03E3F" stroke-width="2.4" d="M5 10.7h4"/><path stroke="#2563EB" stroke-width="2.4" d="M5 14.3h4.4"/><path stroke="#9C0F9C" stroke-width="2.4" d="M5 17.8h7"/><path stroke="#D97706" stroke-width="2.8" d="m19.2 16.6 3 3.6"/><circle cx="16" cy="12.2" r="4.9" fill="#FFF7E0" stroke="#F39C12" stroke-width="2"/><path stroke="#12A05F" stroke-width="2" d="m14 13.2 4-2"/>',
    'isimx4': '<g stroke="#fff" stroke-width=".8"><path fill="#2563EB" d="M12 12V1.2A10.8 10.8 0 0 1 22.8 12z"/><path fill="#F39C12" d="M12 12h10.8A10.8 10.8 0 0 1 12 22.8z"/><path fill="#27AE60" d="M12 12v10.8A10.8 10.8 0 0 1 1.2 12z"/><path fill="#EE5253" d="M12 12H1.2A10.8 10.8 0 0 1 12 1.2z"/></g><circle cx="12" cy="12" r="6.4" fill="#fff" stroke="none"/><path stroke="#0f2a43" stroke-width="2.1" d="M12.6 8.2 9 13.4h6.2M13.4 11v5"/>',
    'merakcarki': '<path fill="#7C4DBE" stroke="#4B2382" stroke-width="1.2" d="M12 1.6a7.6 7.6 0 0 0-4.4 13.8c.8.6 1.2 1.3 1.2 2.2h6.4c0-.9.4-1.6 1.2-2.2A7.6 7.6 0 0 0 12 1.6z"/><path stroke="#fff" stroke-width="2" d="M9.8 7.4a2.3 2.3 0 1 1 3.5 2c-.9.5-1.3 1-1.3 1.9M12 14.2v.01"/><path stroke="#F39C12" stroke-width="2.2" d="M9.2 20h5.6M10.6 22.6h2.8"/>',
    'hangiharf': '<rect x="2" y="2" width="20" height="20" rx="4.6" fill="#16A085" stroke="none"/><path stroke="#fff" stroke-width="2.4" d="M7 7.4c3-1.6 6.4-.2 9.6-.4-5.4 1-8.6 3.2-8.6 6.6 0 3.4 4.4 4.8 8.8 3.2"/><circle cx="13" cy="13" r="1.5" fill="#FFD54F" stroke="none"/>',
    'klavyeoyunu': '<rect x="1.4" y="8.4" width="21.2" height="12.8" rx="2.6" fill="#5A50E0" stroke="none"/><path stroke="#fff" stroke-width="2.2" d="M5.4 12.2h.01M9.8 12.2h.01M14.2 12.2h.01M18.6 12.2h.01M8 17h8"/><path fill="#FFC928" stroke="#B7791F" stroke-width=".9" d="m12 .8 1.5 2.5 2.9.6-2 2.1.3 2.9L12 7.7 9.3 8.9l.3-2.9-2-2.1 2.9-.6z"/>',
    'hafizakartlari': '<rect x="1.6" y="3.6" width="10" height="15" rx="2" fill="#5A50E0" stroke="none" transform="rotate(-8 6.6 11)"/><rect x="12.4" y="5.2" width="10" height="15" rx="2" fill="#FF9800" stroke="none" transform="rotate(8 17.4 12.7)"/><path fill="#fff" stroke="none" d="m6.6 7.2 1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4zM17.4 8.8l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z"/>',
    'testkapismasi': '<path stroke="#64748B" stroke-width="2.6" d="M3.4 2.8 16.4 16M20.6 2.8 7.6 16"/><path stroke="#F39C12" stroke-width="2.6" d="m12.8 19 6.4-6.2M11.2 19l-6.4-6.2"/><path stroke="#7A3B12" stroke-width="3" d="m17.2 17 3.6 3.8M6.8 17l-3.6 3.8"/><circle cx="12" cy="6.2" r="2.4" fill="#E03E3F" stroke="none"/>',
    'bilgiyarismasikacom': '<path fill="#0B7285" stroke="none" d="M1.6 13.4h6.2V22H1.6zM8.6 9.6h6.8V22H8.6zM16.2 15.4h6.2V22h-6.2z"/><path fill="#FFC928" stroke="#B7791F" stroke-width=".9" d="m12 .8 1.4 2.6 2.9.5-2 2.1.4 2.9L12 7.6 9.3 8.9 9.7 6l-2-2.1 2.9-.5z"/><path stroke="#fff" stroke-width="1.7" d="m11 13.4 1.2-.9v5"/>',
    'bilgiyarismasivezinler': '=bilgiyarismasikacom',
    'arapcaklavye': '<rect x="1.4" y="6.4" width="21.2" height="14.4" rx="2.6" fill="#fff" stroke="#16A085" stroke-width="1.8"/><path stroke="#16A085" stroke-width="2.3" d="M5.6 10.6h.01M9.8 10.6h.01M14 10.6h.01M5.6 14h.01M9.8 14h.01M8 17.4h8"/><rect x="15.6" y="8.8" width="4.8" height="6.6" rx="1.4" fill="#F39C12" stroke="none"/><path stroke="#16A085" stroke-width="1.7" d="M12 6V4.4c0-1.6 3-.6 3-2.4"/>',
    'fiiller': '<path fill="#fff" stroke="#16A085" stroke-width="1.7" d="M12 12.6c-3-1.6-6.4-1.6-10-.6v9.6c3.6-1 7-1 10 .6 3-1.6 6.4-1.6 10-.6V12c-3.6-1-7-1-10 .6zM12 12.6v9.4"/><circle cx="13.8" cy="2.6" r="1.9" fill="#E03E3F" stroke="none"/><path stroke="#E03E3F" stroke-width="2" d="m12.8 5.4-1.2 3.4 2.8 1.8M11.6 8.8l-3 1.6M9.4 6l3.2-.8 3.4 2"/>',
    'kssi': '<path fill="#DDF5EA" stroke="#16A085" stroke-width="1.6" d="m1.8 6.4 6.8-2.2 6.8 2.2 6.8-2.2v15.2l-6.8 2.2-6.8-2.2-6.8 2.2z"/><path stroke="#E8590C" stroke-width="2" stroke-dasharray="2.6 3" d="M4.8 17.6c3.4-4 6.2.6 8.6-1.4 1.6-1.2 2-2.6 2.8-4.2"/><path fill="#E03E3F" stroke="none" d="M17 1.4a4 4 0 0 1 4 4c0 3-4 6.6-4 6.6s-4-3.6-4-6.6a4 4 0 0 1 4-4z"/><circle cx="17" cy="5.4" r="1.5" fill="#fff" stroke="none"/>',
    'ydtarapca': '<path fill="#2C3E50" stroke="none" d="M12 3.4 23.4 9 12 14.6.6 9z"/><path fill="#45607A" stroke="none" d="M5.4 12.6 12 15.8l6.6-3.2v5c-3.6 3-9.6 3-13.2 0z"/><path stroke="#F39C12" stroke-width="1.9" d="M21.2 10v6.4"/><circle cx="21.2" cy="18.2" r="1.9" fill="#F39C12" stroke="none"/>',
    'kisasureler': '<path fill="#F39C12" stroke="#B9770E" stroke-width="1" d="M14.4 2.2a10 10 0 1 0 7.4 14.6A8.6 8.6 0 1 1 14.4 2.2z"/><path fill="#16A085" stroke="none" d="m17.4 5.6 1.3 2.9 3.1.4-2.3 2.1.6 3.1-2.7-1.5-2.7 1.5.6-3.1L13 8.9l3.1-.4z"/>',
    'namaz': '<path fill="#16A085" stroke="#0B6E5E" stroke-width="1.2" d="M5 21.4V12c0-4.8 7-5.6 7-9 0 3.4 7 4.2 7 9v9.4z"/><path fill="#FFF6E3" stroke="none" d="M9 21.4v-5.2a3 3 0 0 1 6 0v5.2z"/><path fill="#F39C12" stroke="none" d="M1.2 21.4V9l1.3-2.6L3.8 9v12.4zM20.2 21.4V9l1.3-2.6L22.8 9v12.4z"/><path stroke="#0B6E5E" stroke-width="1.6" d="M1 21.8h22"/>',
    'tecvid': '<path stroke="#8A5232" stroke-width="2.6" d="m6.8 15.4 10.4 6.8M17.2 15.4 6.8 22.2"/><path fill="#fff" stroke="#16A085" stroke-width="1.7" d="M12 8.6C9 6.6 5.6 6.2 1.8 7v9c3.8-.8 7.2-.4 10.2 1.6 3-2 6.4-2.4 10.2-1.6V7C18.4 6.2 15 6.6 12 8.6zM12 8.6v9"/><path stroke="#F39C12" stroke-width="2" d="M8.4 3.8c2.2-1.8 5-1.8 7.2 0"/>',
    'renkler': '<path fill="#FFF1D6" stroke="#A8692B" stroke-width="1.4" d="M12 2.4C6.2 2.4 1.6 6.6 1.6 12s4.6 9.6 10.2 9.6c1.8 0 2.4-1.2 1.8-2.6-.8-1.8.2-3.2 2.2-3.2h2.8c2.2 0 3.8-1.6 3.8-4.2 0-5.2-4.6-9.2-10.4-9.2z"/><g stroke="none"><circle cx="6.2" cy="12.4" r="1.9" fill="#E03E3F"/><circle cx="8.2" cy="7.4" r="1.9" fill="#F1B70F"/><circle cx="13.4" cy="6" r="1.9" fill="#27AE60"/><circle cx="18" cy="9.4" r="1.9" fill="#2563EB"/></g>',
    'meslekler': '<rect x="1.8" y="7.4" width="20.4" height="13.8" rx="2.4" fill="#A8692B" stroke="#6B3E14" stroke-width="1.3"/><path stroke="#6B3E14" stroke-width="2" d="M8.4 7V4.8a1.6 1.6 0 0 1 1.6-1.6h4a1.6 1.6 0 0 1 1.6 1.6V7"/><path stroke="#F3D9B8" stroke-width="1.6" d="M2.6 13h18.8"/><rect x="10" y="11.2" width="4" height="4" rx="1" fill="#FFC928" stroke="none"/>',
    'aylikyarisma': '<rect x="2" y="4" width="20" height="18" rx="2.6" fill="#fff" stroke="#C92A2A" stroke-width="1.6"/><path fill="#C92A2A" stroke="none" d="M2 6.6A2.6 2.6 0 0 1 4.6 4h14.8A2.6 2.6 0 0 1 22 6.6v2.8H2z"/><path stroke="#7A1616" stroke-width="2" d="M7 2v4M17 2v4"/><path fill="#FFC928" stroke="#B7791F" stroke-width=".9" d="m12 10.4 1.5 2.9 3.2.5-2.3 2.2.5 3.2-2.9-1.5-2.9 1.5.5-3.2-2.3-2.2 3.2-.5z"/>',
    'okuma': '<path fill="#C2255C" stroke="none" d="M1.4 5.6h21.2v15H13.4L12 21.8l-1.4-1.2H1.4z"/><path fill="#fff" stroke="none" d="M11.3 5.4C8.8 3.2 6 2.8 3.2 3.2v14.6c3-.4 5.8 0 8.1 2zM12.7 5.4c2.5-2.2 5.3-2.6 8.1-2.2v14.6c-3-.4-5.8 0-8.1 2z"/><path stroke="#C2255C" stroke-width="1.5" d="M5.2 7.6c1.5 0 2.8.3 4 1M5.2 11.6c1.5 0 2.8.3 4 1M18.8 7.6c-1.5 0-2.8.3-4 1M18.8 11.6c-1.5 0-2.8.3-4 1"/>',
    'okumahiz': '<path fill="#fff" stroke="#C2255C" stroke-width="2" d="M3.8 19.4a10 10 0 1 1 16.4 0z"/><path stroke="#16A34A" stroke-width="2" d="M6 13h1.4"/><path stroke="#F39C12" stroke-width="2" d="M12 6.8v1.4"/><path stroke="#E03E3F" stroke-width="2" d="M18 13h-1.4"/><path stroke="#0f2a43" stroke-width="2.3" d="m12 15.4 3.6-5"/><circle cx="12" cy="15.6" r="1.9" fill="#0f2a43" stroke="none"/>',
    'dinleveyaz': '<path stroke="#1F4E79" stroke-width="2.6" d="M3.6 15v-2.6a8.4 8.4 0 0 1 16.8 0V15"/><rect x="1.6" y="12.8" width="6" height="9" rx="2.6" fill="#2E9BE6" stroke="none"/><rect x="16.4" y="12.8" width="6" height="9" rx="2.6" fill="#2E9BE6" stroke="none"/><path stroke="#F39C12" stroke-width="2" d="M10.4 14.6v5M13.6 13v8.2"/>',
    'sozluksimulasyonu': '<path fill="#2E86DE" stroke="#1B5E9E" stroke-width="1.2" d="M5.4 2.4H19a1.4 1.4 0 0 1 1.4 1.4v16.4a1.4 1.4 0 0 1-1.4 1.4H5.4a2 2 0 0 1-2-2V4.4a2 2 0 0 1 2-2z"/><path fill="#fff" stroke="none" d="m9.4 7 8 5-8 5z"/>',
    'yenisozlukdedektifi': '<path fill="#DCEBFA" stroke="#1B5E9E" stroke-width="1.5" d="M4.6 2.4h12.8v18.8H4.6a1.8 1.8 0 0 1-1.8-1.8V4.2a1.8 1.8 0 0 1 1.8-1.8z"/><path stroke="#1B5E9E" stroke-width="1.7" d="M6.4 6.4h7M6.4 10h3"/><path stroke="#7A3B12" stroke-width="3" d="m18.4 18.4 3.6 3.6"/><circle cx="14.8" cy="14.6" r="4.7" fill="#fff" stroke="#E8590C" stroke-width="2.2"/>',
    'sozlukdedektifimezid': '=yenisozlukdedektifi',
    'cikti': '<rect x="3" y="2.4" width="18" height="19.6" rx="2.4" fill="#fff" stroke="#2B8A3E" stroke-width="1.7"/><path stroke="#2B8A3E" stroke-width="2.1" d="m6.2 7.4 1.3 1.3 2.3-2.7M6.2 12.6l1.3 1.3 2.3-2.7"/><path stroke="#94A3B8" stroke-width="2" d="M12.8 7.6h4.8M12.8 12.8h4.8"/><path stroke="#F39C12" stroke-width="2.2" d="M6.6 18.2h10.8"/>',
    'olcek': '<path stroke="#7A3B12" stroke-width="2.2" d="M12 3v17.6M7 21.2h10M3.8 6.4h16.4"/><path fill="#F39C12" stroke="#A85B00" stroke-width="1.1" d="M.8 14 4.4 6.6 8 14a3.6 3.6 0 0 1-7.2 0zM16 14l3.6-7.4L23.2 14a3.6 3.6 0 0 1-7.2 0z"/><circle cx="12" cy="3.4" r="1.9" fill="#E03E3F" stroke="none"/>',
    'sinavcoz': '<path fill="#fff" stroke="#2B8A3E" stroke-width="1.7" d="M4 2.4h13.4v19.2H4z"/><g stroke="none"><circle cx="7.4" cy="7" r="1.5" fill="#2B8A3E"/><circle cx="7.4" cy="12" r="1.5" fill="#CBD5E1"/><circle cx="7.4" cy="17" r="1.5" fill="#2B8A3E"/></g><path stroke="#94A3B8" stroke-width="1.7" d="M11 7h3.4M11 12h2"/><path fill="#F39C12" stroke="#A85B00" stroke-width="1" d="m19.8 7.6 2.8 2.6-7.4 8.2-3.8 1.4.8-4z"/>',
    'simultane': '<path fill="#E8590C" stroke="none" d="M3.4 2.4h10.2A2 2 0 0 1 15.6 4.4v5.8a2 2 0 0 1-2 2H7.4l-3.6 3v-3h-.4a2 2 0 0 1-2-2V4.4a2 2 0 0 1 2-2z"/><path fill="#2563EB" stroke="#fff" stroke-width="1" d="M10.6 9.2h10a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-.4v3.2L16.6 19h-6a2 2 0 0 1-2-2v-5.8a2 2 0 0 1 2-2z"/><path stroke="#fff" stroke-width="1.8" d="M12.2 14.2h.01M15.6 14.2h.01M19 14.2h.01"/>',
    'kitapcik': '<path fill="#fff" stroke="#0B7285" stroke-width="1.6" d="M7.6 2.2h13v16h-13z"/><path fill="#CFEFF5" stroke="#0B7285" stroke-width="1.6" d="M3.4 5.8h13v16h-13z"/><path stroke="#0B7285" stroke-width="1.9" d="M6.4 10h7M6.4 13.8h7M6.4 17.6h4"/>',
    'kaliplartablosudijital': '<rect x="2" y="3" width="20" height="14.6" rx="2" fill="#1F6FB8" stroke="none"/><path stroke="#fff" stroke-width="1.5" d="M2.8 8h18.4M2.8 12.6h18.4M8.8 3.8v13M15.2 3.8v13"/><path stroke="#0f3d68" stroke-width="2.2" d="M12 18v3.4M7.6 21.6h8.8"/>',
    'koktengorsele': '<rect x="1.8" y="3" width="20.4" height="15" rx="2.2" fill="#CFE7FB" stroke="#1F6FB8" stroke-width="1.5"/><circle cx="7" cy="7.8" r="2" fill="#F39C12" stroke="none"/><path fill="#27AE60" stroke="none" d="m3 16.8 5.4-5.2 3.2 3 4.2-5 5.2 6v1.6z"/><path stroke="#8A5232" stroke-width="2" d="M12 18v4.2M12 19.8l-3.4 2.4M12 19.8l3.4 2.4"/>',
    'mezidfiiller': '<rect x="1.8" y="12" width="9" height="9.6" rx="2" fill="#7C3AED" stroke="none"/><rect x="13.2" y="12" width="9" height="9.6" rx="2" fill="#7C3AED" stroke="none"/><rect x="7.5" y="1.8" width="9" height="9" rx="2" fill="#F39C12" stroke="none"/><path stroke="#fff" stroke-width="2.1" d="M12 4v4.6M9.7 6.3h4.6"/>',
    'konuanlatimimezid': '<rect x="1.6" y="2.8" width="20.8" height="14" rx="1.8" fill="#1E5B45" stroke="#8A5232" stroke-width="1.7"/><path stroke="#fff" stroke-width="1.9" d="M5.6 7.2h6M5.6 11.4h9"/><path stroke="#FFC928" stroke-width="2.1" d="M17.4 6v4.4M15.2 8.2h4.4"/><path stroke="#8A5232" stroke-width="2" d="m7.6 17.6-1.8 4.4M16.4 17.6l1.8 4.4"/>',
    'telaffuzmezid': '<rect x="8" y="1.6" width="8" height="12.8" rx="4" fill="#7C3AED" stroke="none"/><path stroke="#4B2382" stroke-width="2.2" d="M4.6 10.8a7.4 7.4 0 0 0 14.8 0M12 18.4v3.4M8.4 22h7.2"/><path stroke="#fff" stroke-width="1.5" d="M10.6 5.6h2.8M10.6 8.4h2.8"/>',
    'kurandanorneklermezid': '<rect x="3" y="2" width="18" height="20" rx="2.2" fill="#0E7C66" stroke="#084C3F" stroke-width="1.2"/><rect x="5.6" y="4.6" width="12.8" height="14.8" rx="1" fill="none" stroke="#FFC928" stroke-width="1.4"/><path fill="#FFC928" stroke="none" d="m12 7.2 1.5 3.3 3.3 1.5-3.3 1.5L12 16.8l-1.5-3.3L7.2 12l3.3-1.5z"/>',
    'testmezid': '<path fill="#fff" stroke="#7C3AED" stroke-width="1.7" d="M4 2.4h16v19.2H4z"/><path stroke="#16A34A" stroke-width="2.2" d="m7 8 1.5 1.5 2.7-3.1"/><path stroke="#E03E3F" stroke-width="2.2" d="m7.2 14 3.4 3.4M10.6 14l-3.4 3.4"/><path stroke="#7C3AED" stroke-width="2" d="M14 8h3M14 15.8h3"/>',
    'cikmissorular': '<path fill="#FFE8CC" stroke="#C05A00" stroke-width="1.5" d="M6.6 2h14v16h-14z"/><path fill="#fff" stroke="#C05A00" stroke-width="1.5" d="M3.4 5.6h14v16h-14z"/><path stroke="#C05A00" stroke-width="2.2" d="M8 11.4a2.4 2.4 0 1 1 3.6 2.1c-.9.5-1.2 1-1.2 1.9M10.4 18.2v.01"/>',
    'baglamdedektifi': '<path fill="#FFF6E3" stroke="#8A5232" stroke-width="1.5" d="M2 3h16v12.6H2z"/><path stroke="#B08A68" stroke-width="1.7" d="M5 6.8h10M5 10.2h4"/><path stroke="#0f2a43" stroke-width="3" d="m18.6 18.4 3.4 3.6"/><circle cx="14.8" cy="14.4" r="4.8" fill="#D7F0FF" stroke="#0f2a43" stroke-width="2"/><path stroke="#E03E3F" stroke-width="1.9" d="M12.8 14.4h4"/>',
    'hizlioku': '<path fill="#FFC928" stroke="#B7791F" stroke-width="1.2" d="M14.2 1.6 5.4 13h5.2l-1.4 9.4L18.6 10h-5.4z"/><path stroke="#0B7285" stroke-width="2" d="M1.6 6.4h4.6M1.6 11h2.6M19.4 15.4h3M17 19.6h5.4"/>',
    'kelimeavi': '<rect x="2" y="2" width="20" height="20" rx="2.4" fill="#fff" stroke="#2563EB" stroke-width="1.6"/><path stroke="#CBD5E1" stroke-width="2.2" d="M6.4 6.6h.01M12 6.6h.01M17.6 6.6h.01M6.4 17.4h.01M12 17.4h.01M17.6 17.4h.01"/><rect x="4" y="9.4" width="16" height="5.2" rx="2.6" fill="#FFE08A" stroke="#E8590C" stroke-width="1.5"/><path stroke="#0f2a43" stroke-width="2.2" d="M7.4 12h.01M12 12h.01M16.6 12h.01"/>',
    'kokenkardesligi': '<path stroke="#8A5232" stroke-width="2.4" d="M12 22v-7M12 16 6.4 11M12 16l5.6-5"/><circle cx="6.2" cy="7.6" r="5" fill="#E03E3F" stroke="none"/><circle cx="17.8" cy="7.6" r="5" fill="#16A085" stroke="none"/><path stroke="#fff" stroke-width="1.9" d="M4.4 7.6h3.6M16 7.6h3.6"/>',
    'harficerler': '<path fill="#0B7285" stroke="none" d="M13.4 3.6 22.4 12l-9 8.4v-5H2V8.6h11.4z"/><path stroke="#fff" stroke-width="2" d="M5.4 12h9.4"/>',
    'uygulama': '<rect x="5" y="1.4" width="14" height="21.2" rx="2.8" fill="#0f2a43" stroke="none"/><rect x="6.8" y="4" width="10.4" height="14.8" rx=".8" fill="#DFF5EF" stroke="none"/><path stroke="#16A085" stroke-width="2.2" d="M12 6.4v7M9 10.8l3 3 3-3M9 16.6h6"/>',
    'iletisim': '<rect x="1.6" y="4.4" width="20.8" height="15.2" rx="2.4" fill="#2E86DE" stroke="none"/><path stroke="#fff" stroke-width="1.9" d="m4 7.4 8 6.2 8-6.2"/>',
    'hakkimizda': '<circle cx="12" cy="12" r="10.4" fill="#16A085" stroke="none"/><path stroke="#fff" stroke-width="2.6" d="M12 11v6.2M12 6.8v.01"/>',
    'gizlilik': '<path fill="#45607A" stroke="#23405E" stroke-width="1.2" d="M12 1.6 20.6 5v6.6c0 5-3.6 8.6-8.6 10.8-5-2.2-8.6-5.8-8.6-10.8V5z"/><path stroke="#fff" stroke-width="2.3" d="m8 12 2.9 2.9L16.2 9"/>',
    'hafizakarti': '=hafizakartlari',
    'kelime': '<rect x="1.8" y="4" width="20.4" height="16" rx="2.4" fill="#fff" stroke="#0B7285" stroke-width="1.6"/><path fill="#0B7285" stroke="none" d="M4.2 4h7v16h-7a2.4 2.4 0 0 1-2.4-2.4V6.4A2.4 2.4 0 0 1 4.2 4z"/><path stroke="#fff" stroke-width="1.8" d="M4.8 8.4h3.4M4.8 12h3.4M4.8 15.6h3.4"/><path stroke="#E8590C" stroke-width="1.8" d="M14 8.4h5M14 12h5M14 15.6h5"/>',
    'dinlevesec': '<path fill="#2E9BE6" stroke="#1F4E79" stroke-width="1.2" d="M1.8 8.6h4L11.4 4v16l-5.6-4.6h-4z"/><path stroke="#1F4E79" stroke-width="1.9" d="M14 9.4a4 4 0 0 1 0 5.2"/><circle cx="18.4" cy="17" r="5" fill="#16A34A" stroke="#fff" stroke-width="1"/><path stroke="#fff" stroke-width="2" d="m16.2 17.2 1.5 1.5 2.8-3.2"/>',
    'turist': '<circle cx="12" cy="12" r="10.4" fill="#CFE7FB" stroke="#1F6FB8" stroke-width="1.7"/><path fill="#E03E3F" stroke="none" d="m16.8 7.2-2.4 7.2L9.6 9.6z"/><path fill="#fff" stroke="#1F6FB8" stroke-width=".8" d="m7.2 16.8 2.4-7.2 4.8 4.8z"/>',
    'hazine': '<path fill="#A8692B" stroke="#5C3418" stroke-width="1.3" d="M2 11V8.4a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5V11zM2 12.6h20V21H2z"/><path fill="#FFC928" stroke="#B7791F" stroke-width="1" d="M9.6 9.6h4.8v6.8H9.6z"/><path stroke="#5C3418" stroke-width="1.8" d="M12 12.4v1.6"/>',
    'metintahlili': '<path fill="#fff" stroke="#4338CA" stroke-width="1.6" d="M3 2.4h18v19.2H3z"/><path stroke="#4338CA" stroke-width="1.8" d="M6.4 6.6h11.2M6.4 17.8h7"/><rect x="5.4" y="9.6" width="6" height="4.8" rx="1.2" fill="#FFE08A" stroke="none"/><rect x="12.6" y="9.6" width="6" height="4.8" rx="1.2" fill="#A7E3C8" stroke="none"/><path stroke="#0f2a43" stroke-width="1.7" d="M7 12h2.8M14.2 12H17"/>',
    'dilbilgisikonuanlatimi': '<path fill="#8E44AD" stroke="#5B2A72" stroke-width="1.2" d="M5.4 2.2H19a1.6 1.6 0 0 1 1.6 1.6v16.4a1.6 1.6 0 0 1-1.6 1.6H5.4a2 2 0 0 1-2-2V4.2a2 2 0 0 1 2-2z"/><path stroke="#fff" stroke-width="2.1" d="M8 7.4h8.4M8 12h8.4M8 16.6h4.6"/>',
    'Dilbilgisi Konuları': '=dilbilgisikonuanlatimi',
    'Harfi cer': '=harficerler',
    'sozluksimulasyon': '=sozluksimulasyonu',
    'sozlukdedektifi': '=yenisozlukdedektifi',
    'yeni kelimeler': '=kelime',
    'siks': '=kssi',
    'listelerim': '<rect x="1.8" y="3.4" width="20.4" height="17.2" rx="2.4" fill="#fff" stroke="#E8590C" stroke-width="1.6"/><g fill="#E8590C" stroke="none"><circle cx="6.6" cy="8.4" r="1.9"/><circle cx="6.6" cy="15.6" r="1.9"/></g><path stroke="#64748B" stroke-width="2.1" d="M11 8.4h7.4M11 15.6h7.4"/>',
    'araclar': '=listelerim',
    'tahta': '<rect x="1.6" y="3" width="20.8" height="14" rx="2" fill="#0f2a43" stroke="none"/><rect x="3.4" y="4.8" width="17.2" height="10.4" rx=".6" fill="#CFEFE6" stroke="none"/><path stroke="#16A085" stroke-width="2" d="M6.4 11.8c2-4.4 3.6 2.4 5.6-.8s3.2-2 5.4-1.4"/><path stroke="#0f2a43" stroke-width="2.2" d="M12 17.4v3.8M7.6 21.4h8.8"/>',
    'indeks': '<path fill="#16A085" stroke="none" d="M12 1.2 15 8.6l7.8.6-6 5 1.9 7.6L12 17.6l-6.7 4.2 1.9-7.6-6-5L9 8.6z"/><path fill="#fff" stroke="none" d="m10.2 8.8 5 3.2-5 3.2z"/>',
    'indexyeni': '=indeks',
    'alfabesinav': '=testmezid',
    'sorukagidi': '=sinavcoz',
    'ciktisoru': '=sinavcoz',
    'hesapsil': '<circle cx="9.4" cy="7" r="4.8" fill="#64748B" stroke="none"/><path fill="#64748B" stroke="none" d="M1.2 21.4c0-5 3.4-8 8.2-8s8.2 3 8.2 8z"/><circle cx="18" cy="17" r="5.2" fill="#DC2626" stroke="#fff" stroke-width="1"/><path stroke="#fff" stroke-width="2" d="m16.2 15.2 3.6 3.6M19.8 15.2l-3.6 3.6"/>',
    'kitapetkinlikleri/': '<path fill="#F39C12" stroke="#A85B00" stroke-width="1.3" d="M2.4 8.4h5.2c-1.6-5.6 6.4-5.6 4.8 0h5.2v5c5.8-1.6 5.8 6.4 0 4.8v3.4H2.4z"/>',
    'Gizem Sandığı/': '=hazine',
    'flipbooks/pratiksayfalar/': '<path fill="#fff" stroke="#C2255C" stroke-width="1.6" d="M4 2.2h11.4L20 6.8v15H4z"/><path fill="#F8C9DA" stroke="#C2255C" stroke-width="1.4" d="M15.2 2.4V7H20"/><path stroke="#C2255C" stroke-width="2" d="M7.4 8h4"/><path stroke="#94A3B8" stroke-width="2" stroke-dasharray=".1 3.4" d="M7.6 12.4h9.4M7.6 17h9.4"/>',
    'katalog/': '<rect x="2" y="2.4" width="9" height="9" rx="1.8" fill="#0B7285" stroke="none"/><rect x="13" y="2.4" width="9" height="9" rx="1.8" fill="#E8590C" stroke="none"/><path stroke="#0f2a43" stroke-width="2.2" d="M3 15.6h18M3 20.4h12"/>'
  };
  function sayfaSim(u) {
    var y = String(u || '').replace(/^https?:\/\/[^\/]+/, '').split(/[?#]/)[0], k = '';
    if (y.indexOf(VEZ_KOK)) return '';
    try { y = decodeURIComponent(y.slice(VEZ_KOK.length)); } catch (e) { return ''; }
    if (y.indexOf('/') > 0) Object.keys(SAYFA).forEach(function (a) { if (/\/$/.test(a) && y.indexOf(a) === 0) k = a; });
    else k = y.replace(/( kopyası)?\.html$/, '').replace(/^(simultane|kelime)_\d.*/, '$1');      /* simultane_10_1_1.html → simultane */
    if (!SAYFA.hasOwnProperty(k)) return '';
    return SAYFA[k].charAt(0) === '=' ? SAYFA[SAYFA[k].slice(1)] : SAYFA[k];
  }
  /* aynı sayfa mı: sürüm, dönüş ve kök sayfayı ayırmaz; ödev, sınıf listesi, oda, arama gibi öbür sorgular ayırır */
  function vezOz(u) {
    return (String(u).split('#')[0].split('?')[1] || '').split('&').filter(function (x) { return x && !/^(v|donus|kok|kalip)=/.test(x); }).sort().join('&');
  }
  function vezBul(l, u) {
    var n = vezNo(u), o = n < 0 ? '' : vezOz(u);
    if (n < 0) return null;
    var A = l.filter(function (t, i) { return i && vezNo(t.u) === n && vezOz(t.u) === o; });
    return A.filter(function (t) { return !t.p || t.acik; })[0] || A[0] || null;
  }
  function vezKokAl(u) { var m = /[?&]kok=([^&#]+)/.exec(u); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  /* açık tabloya kök: sayfa yenilenmez (sarf/muhadesekopru.js); sayfa daha hazır değilse false */
  function vezKok(w, kok) { try { if (typeof w.KidefSarfKok !== 'function') return false; w.KidefSarfKok(kok); return true; } catch (e) { return false; } }
  function yerBul(u) {
    var a = siteAdresi(u).replace(/(\?okul=1)&kurum=[^&#]*$/, '$1').replace('/kaliplartablosumobil.html', '/kaliplartablosu.html'), d = null;      /* telefonda tablo kendi sayfasına geçer */
    YER.forEach(function (y) { if (!d && siteAdresi(kok(y[0])) === a) d = y; });
    return d;
  }
  function kok(u) { return new URL(u, KOK).href; }
  function yerSim(u, no) {
    var y = yerBul(u);
    if (y) return svg(y === YER[0] && no > 1 ? y[3].replace(/#C8372B|#8E2219/g, kurumRenk(no)) : y[3]);
    var p = String(u || '').split(/[?#]/)[0].replace('kaliplartablosumobil.html', 'kaliplartablosu.html'), b = null;
    if (vezNo(u) >= 0 && VEZ[vezNo(u)][3]) return svg(VEZ[vezNo(u)][3]);
    if ((b = sayfaSim(u))) return svg(b);
    if (/\/kitap\/|flipbook/.test(p)) return svg(yerBul('yenisekme.html?g=kitaplar')[3]);
    if (/sunum/.test(p)) return svg(yerBul('sunum html/sunumlar.html')[3]);
    if ((b = alfBul(u))) return svg(b.ic);
    if (kazanimMi({ u: u })) return svg(SIM_KAZANIM);
    if (materyalNo(u)) return svg(simMateryal(materyalNo(u)));
    if (/\/index\.html\?(?:.*&)?sinif=[^&]*&sube=/.test(u)) return svg(SIM_SINIF);
    YER.forEach(function (y2) { if (!b && y2[0].indexOf('yenisekme') && siteAdresi(kok(y2[0])).split('?')[0] === p) b = y2; });
    return b ? svg(b[3]) : /yenisekme/.test(p) ? SIM.arti : svg(SIM_SAYFA);
  }
  /* telefonda sekme yazısız olduğu için sınıfın adı simgenin, kapının levhasının içinde yazar: 8-A ile 8-B karışmasın */
  function kisaAd(ad) {
    if (ad.length <= 6) return ad;
    var m = /^\D{0,3}(\d{1,2})(?!\d).*?[\s\-\/.]([A-Za-zÇĞİÖŞÜçğıöşü])$/.exec(ad);
    return m ? m[1] + '-' + m[2] : ad.slice(0, 6).trim();
  }
  function snfSim(ad, obur) {                         /* obur: açık öbür sınıfların adları; kısası aynı çıkarsa sonu da yazılır */
    var k = kisaAd(ad);
    if (obur.some(function (x) { return x !== ad && kisaAd(x) === k; })) k = ad.length > 8 ? ad.slice(0, 3) + '…' + ad.slice(-3) : ad;
    var w = Math.max(28, Math.round(k.length * 7.4 + 13));
    return '<svg class="ks-snf" viewBox="0 0 ' + w + ' 26" style="width:' + w + 'px" aria-hidden="true"><path fill="#8A5232" stroke="#5C3418" stroke-width="1.4" d="M3 24V3.5A1.5 1.5 0 0 1 4.5 2h' + (w - 9) + 'A1.5 1.5 0 0 1 ' + (w - 3) + ' 3.5V24z"/><path stroke="#5C3418" stroke-width="1.6" d="M1 24h' + (w - 2) + '"/>' +
      '<path fill="#FFF6E3" stroke="none" d="M5 4.4h' + (w - 10) + 'v13.6H5z"/><circle cx="' + (w - 7) + '" cy="21" r="1.2" fill="#FFC107" stroke="none"/>' +
      '<text x="' + w / 2 + '" y="15.6" text-anchor="middle" direction="ltr" font-size="12.5" font-weight="700" fill="#0f2a43" stroke="none">' + kac(k) + '</text></svg>';
  }
  function yerAd(y) { return kd(y[2], y[1]); }
  /* HER KURUMA BİR SINIFLARIM (Geylani, 24.12.2026: "eğer iki kurum varsa iki Sınıflarım sekmesi açılabilsin, açılan sınıf diğer bi
     kuruma aitse sınıf ve defterler ilgili kurumun yanında olsun"). İlk kurum index.html?okul=1, öbürleri …&kurum=<id>. Sekme kurumun
     adını taşır, çatısı kurumun rengindedir. t.krn: sekmenin kurum sırası (1, 2…; tek kurumda 0); tahta onu yayından alır.
     kurumlar() → { l: [{ id, ad }] (tek kurumda boş), s: { seviye: sıra } } ya da null (veri bu cihazda yok). */
  var KURUM_RENK = ['#C8372B', '#1F6FB8', '#2B8A3E', '#7C3AED', '#B45309', '#0B7285'], KURUM = { ham: null, v: null };
  function kurumRenk(no) { return KURUM_RENK[(Math.max(1, no) - 1) % KURUM_RENK.length]; }
  function okulVeri() {                               /* Sınıflarım verisi: sayfadaki ya da bu hesabın bu cihazdaki kopyası; yoksa null */
    var v = null;
    try { if (typeof data !== 'undefined' && data && data.levels && ogretmenMi()) v = data; } catch (e) { }
    if (!v) {
      var sh = yerelAl('kidefSiniflarimSahip'), u = kullanici(), h = null;
      try { h = localStorage.getItem('schoolData'); } catch (e) { }
      if (!h || !sh || !sh.u || (u && sh.u !== u.uid)) return null;
      if (h !== KURUM.ham) { KURUM.ham = h; try { KURUM.v = JSON.parse(h); } catch (e) { KURUM.v = null; } }
      v = KURUM.v;
    }
    return v && v.levels ? v : null;
  }
  function kurumlar() {
    if (BILINDI && !kullanici()) return { l: [], s: {} };               /* çıkış yapıldı: cihazda kalan okulun adı görünmez */
    var v = okulVeri();
    if (!v) return null;
    var k = v.kurumlar || {}, l = Object.keys(k).map(function (id) { return { id: id, ad: String((k[id] && k[id].name) || '').trim() || kd('nav.siniflarim', 'Sınıflarım') }; }), s = {}, genel = false;
    Object.keys(v.levels).forEach(function (x) { var id = v.levels[x] && v.levels[x].kurumId; s[x] = id && k[id] ? id : 'GENEL'; if (s[x] === 'GENEL') genel = true; });
    if (genel) l.push({ id: 'GENEL', ad: kd('ks.genel', 'Genel') });
    if (l.length < 2) return { l: [], s: {} };
    Object.keys(s).forEach(function (x) { for (var i = 0; i < l.length; i++) if (l[i].id === s[x]) { s[x] = i + 1; return; } });
    return { l: l, s: s };
  }
  function kurumId(u) { var m = /\?(?:okul=1|materyal=\d+)&kurum=([^&#]*)$/.exec(u || ''); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } }
  function kurumYolu(k, i) { return siteAdresi(kok(YER[0][0] + (i ? '&kurum=' + encodeURIComponent(k.id) : ''))); }
  function kurumBul(K, u) { var id = kurumId(u), n = id ? 0 : 1; if (id) K.l.forEach(function (k, i) { if (k.id === id) n = i + 1; }); return K.l.length ? n : 0; }
  /* sekmelerin kurumu (yalnız listeyi yöneten cihazda) */
  function kurumYaz(l) {
    var K = kurumlar();
    if (K) l.forEach(function (t, i) {
      var a = i ? aile(t) : '';
      if (a === 'okul') { t.krn = kurumBul(K, t.p || t.u); if (K.l[t.krn - 1]) t.ad = K.l[t.krn - 1].ad; else if (!t.krn) t.ad = yerAd(YER[0]); }
      else if (materyalNo(t.u)) t.krn = kurumBul(K, t.u);
      else if (a === 'sinif') { var s = sinifAl(t).split('|')[0]; t.krn = K.l.length ? K.s[s] || t.krn || 0 : 0; }
    });
    return l;
  }
  /* SINIFLA BİRLİKTE OKULU (Geylani, 24.12.2026: "anasayfada bi sınıfa tıklanırsa sekmelerde hem kurum svg si hem sınıf sekmesi
     açılsın"): t sınıf sekmesiyse kurumunun okul sekmesi de açılır; sabit değilse eklenir. ekle(adres, ad) → sekme */
  function okulAc(l, t, ekle) {
    if (aile(t) !== 'sinif') return;
    kurumYaz(l);
    var o = l.filter(function (x, i) { return i && aile(x) === 'okul' && (x.krn || 0) === (t.krn || 0); })[0], K = kurumlar(), i = Math.max(0, (t.krn || 0) - 1);
    if (!o) { var u = kurumYolu(K && K.l[i] || {}, i); o = ekle(u, sabitAd({ u: u })); }
    o.acik = 1;
  }
  /* okul sayfasında yalnız o kurumun binası (çatısı sekmesinin renginde); no 0: hepsi */
  function kurumSuz(kap, id, no) {
    if (!id) return '';
    var b = kap + ' .okul-bina', g = kap + ' .okul-gorsel', x = '"' + String(id).replace(/["\\\n<]/g, '\\$&') + '"';
    return g + '[data-kurum]:not([data-kurum=' + x + ']){display:none!important}' + kap + ' .okul-yer[data-kurum]:not([data-kurum=' + x + ']){display:none!important}' + (no > 1 ? b + '[data-kurum=' + x + '] .okul-cati path:first-child{fill:' + kurumRenk(no) + '}' + b + '[data-kurum=' + x + '] .okul-sacak{background:' + kurumRenk(no) + '!important;filter:brightness(.8)}' : '');
  }
  /* OKUL AİLESİ (Geylani, 23.12.2026: "sınıflarımdan açılan bi sınıf sınıflarım sekmesinin sağında olsun … okul sekmesi ile
     açılan her sınıf bir bütünlük içinde olmalı ayrılmamalı"): sınıf sekmeleri hep okul sekmesinin hemen sağında durur ve onunla
     tek parça çizilir (.aile). Sınıf sekmesinde başka sayfa açılsa da yeri değişmez (t.snf). Kumanda ile tahta da bunu kullanır. */
  function aile(t) {
    if (yerBul(t.p || t.u) === YER[0]) return 'okul';
    if (/\/index\.html\?(?=.*\bsinif=)(?=.*\bsube=)/.test(t.u)) { t.snf = 1; if (t.ad) t.snfAd = t.ad; }
    if (materyalNo(t.u)) return 'sinif';
    return t.snf ? 'sinif' : '';
  }
  /* DEFTER SINIFININ DEVAMI (Geylani, 24.12.2026: "defter de o guruba dahil olsun … sınıf okul sekmesinin devamı, defter de ilgili
     sınıfın devamı içinde olsun"): bir sınıfın defterini gösteren sekme o sınıfın hemen sağındadır, onunla tek parça çizilir. Genel
     deftere dönünce, sınıf ya da defter kapanınca sabit simgesinin yerine döner. Dönen: defterin sınıf sekmesi ya da null. */
  function defterinSinifi(t, l) {
    var kb = kitapBag(t), ds = !kb && /\/defter\.html\?/.test(t.u), p, k = kb || (ds ? '' : ekOku(t)[0]), ad = '';
    if (!(k || ds) || (t.p && !t.acik)) return null;
    if (ds) {
      try { p = new URL(t.u, KOK).searchParams; } catch (e) { return null; }
      k = p.get('okl') ? p.get('okl') + '|' + p.get('okc') : ''; ad = p.get('sube') || '';
      if (!k && (!ad || p.get('sinif') === 'genel' || p.get('izle'))) return null;
    }
    var s = l.filter(function (x, i) { return i && x !== t && aile(x) === 'sinif' && (k ? sinifAl(x) === k : x.snfAd === ad); });
    if (s.some(function (x) { return !kazanimMi(x); })) s = s.filter(function (x) { return !kazanimMi(x); });
    return s.filter(function (x) { return t.dsnf && sinifAl(x) === t.dsnf; })[0] || s[0] || null;
  }
  /* KAZANIM DEFTERİ (Geylani, 26.12.2026: "sınıf açılınca … en başta kazanım defteri, öğretmen önce onu yazar, sonra sınıf listesi, okul
     kitabı ve defter"): sınıfın haftalık öğrenme çıktıları (hesap/sinifdefteri.js) kendi sekmesinde, sınıfının hemen solunda durur.
     Sınıf sayfasının aynısıdır, adresindeki bolum=kazanim ile yalnız o bölümü gösterir (sistem/sinifbag.js). */
  function kazanimMi(t) { return /\/index\.html\?(?=.*\bsinif=)(?=.*\bsube=).*\bbolum=kazanim\b/.test(t.u || ''); }
  function kazanimYolu(k) { var i = k.indexOf('|'); return siteAdresi(kok('index.html?sinif=' + encodeURIComponent(k.slice(0, i)) + '&sube=' + encodeURIComponent(k.slice(i + 1)) + '&bolum=kazanim')); }
  /* SINIFIN KİTABI (Geylani, 25.12.2026: "bi sınıftaki materyallerden flipbook açılırsa o kitabın isminde sınıf ismi de olsun … bi sınıfın
     kitabı da defter gibi o sekmenin grubunda çıksın"): sınıf sekmesinden açılan kitabın adresine sınıf eklenir (okl, okc). Kitap sayfa
     çevrilince adresini değiştirdiği için sınıf sekmede de tutulur: t.bag = «seviye|sınıf». Her sınıfın kitabı ayrı sekmedir. */
  var KITAP_YOL = /\/kitap\/[^\/?#]+\/(index\.html)?([?#]|$)/;
  function kitapBag(t) {
    if (!KITAP_YOL.test(t.u || '')) return '';
    if (/[?&]okl=/.test(t.u)) try { var p = new URL(t.u, KOK).searchParams; if (p.get('okl') && p.get('okc')) t.bag = p.get('okl') + '|' + p.get('okc'); } catch (e) { }
    return t.bag || '';
  }
  function kitapYolu(u, k) {                          /* k sınıfının kitabı */
    try { var a = new URL(u, KOK), i = k.indexOf('|'); a.searchParams.set('okl', k.slice(0, i)); a.searchParams.set('okc', k.slice(i + 1)); return siteAdresi(a.href); } catch (e) { return u; }
  }
  /* t sekmesinden açılan u: sınıf (ya da sınıfın kitabı) sekmesinden kitap açılıyorsa sınıflı adresi */
  function sinifliKitap(t, u) {
    if (!t || !KITAP_YOL.test(u) || /[?&]okl=/.test(u)) return u;
    var k = aile(t) === 'sinif' ? sinifAl(t) : kitapBag(t);
    return k ? kitapYolu(u, k) : u;
  }
  function ayniKitap(x, u) {
    var k = kitapBag({ u: u });
    return !!k && kitapBag(x) === k && x.u.split(/[?#]/)[0] === u.split(/[?#]/)[0];
  }
  function sinifAdi(k) {
    var v = okulVeri(), i = k.indexOf('|');
    try { return String(v.levels[k.slice(0, i)].classes[k.slice(i + 1)].name || '').trim(); } catch (e) { return ''; }
  }
  /* sekmenin adı: «8-A · Arapça 8», «Defter · 8-A»; baslik boşsa sayfa daha açılmamıştır */
  function sayfaAd(t, baslik) {
    var k = kitapBag(t), n = k && sinifAdi(k), ad = sabitAd({ u: t.u }) || adKisalt(baslik);
    if (!ad && materyalNo(t.u)) return materyalNo(t.u) + '. Sınıf Materyalleri';
    if (kazanimMi(t)) { n = sinifAdi(sinifAl(t)); return kd('ks.kazanim', 'Kazanım') + (n ? ' · ' + n : ''); }
    if (k) {
      ad = ad.split(' — ')[0];
      if (!ad) KITAP.forEach(function (x) { if (t.u.indexOf('/kitap/' + x[0] + '/') >= 0) ad = x[3] || 'Arapça ' + parseInt(x[1], 10); });
      return (n ? n + ' · ' : '') + (ad || kd('ks.kitap', 'Kitap'));
    }
    if (!ad && /\/defter\.html\?okl=/.test(t.u)) { var p = new URL(t.u, KOK).searchParams; n = sinifAdi(p.get('okl') + '|' + p.get('okc')); return yerAd(YER[3]) + (n ? ' · ' + n : ''); }
    if (!ad && /\/index\.html\?(?=.*\bsinif=)(?=.*\bsube=)/.test(t.u)) return sinifAdi(sinifAl({ u: t.u }));      /* başlığı gelmeden arkaya geçen sınıf adsız kalmasın */
    return ad;
  }
  /* SINIFLA AÇILAN SAYFA (Geylani, 26.12.2026: "daha fazla şey de eklenebilsin, mesela oyunlar"): t.ek = «seviye|sınıf|adres». Sayfa o
     sınıfın sekme grubunda durur; başka sınıfla da açılırsa ona geçer. Dönen: [«seviye|sınıf», adres] ya da ['', ''] */
  function ekOku(t) { var m = t.ek && !aile(t) && /^([^|]+\|[^|]+)\|(.+)$/.exec(t.ek); return m ? [m[1], m[2]] : ['', '']; }
  /* t.el = «sıra|seviye|sınıf»: öğretmen sınıfın sayfalarını sürükleyip sıraladı; o sınıf açık kaldıkça ayardaki sıranın önüne geçer.
     Sonradan açılan sayfa olağan komşusunun ardına girer */
  function elNo(t, k) { var i = (t.el || '').indexOf('|'); return i > 0 && t.el.slice(i + 1) === k ? +t.el.slice(0, i) : 0; }
  function elDiz(G, k) {
    var y = G.filter(function (t) { return elNo(t, k); }).sort(function (a, b) { return elNo(a, k) - elNo(b, k); });
    if (y.length) G.forEach(function (t, i) { if (!elNo(t, k)) y.splice(i ? y.indexOf(G[i - 1]) + 1 : 0, 0, t); });
    return y.length ? y : G;
  }
  /* sınıfın sekmeleri ayardaki sırayla dizilir; ayarda olmayan (sonradan açılan) olağan yerinde kalır */
  function grupDiz(l) {
    var A = null;
    l.slice(1).forEach(function (c) {
      if (aile(c) !== 'sinif' || kazanimMi(c)) return;
      var k = sinifAl(c), a = (A = A || GRUP.yerel().a)[k], L = a ? a.l.map(ogeId) : [], orta = L.indexOf('s');
      function sira(t) {
        if (t === c) return orta;
        var kz = kazanimMi(t), kt = !kz && kitapBag(t), n = L.indexOf(kz ? 'k' : kt ? kitapKok(t.u) : ekOku(t)[1] || 'd');
        return n >= 0 ? n : kz ? orta - .5 : kt ? L.reduce(function (e, o, i) { return KITAP_OGE.test(o) ? Math.max(e, i) : e; }, orta) + .5 : 99;
      }
      var G = l.filter(function (t, i) { return i && (t === c || (kazanimMi(t) ? sinifAl(t) === k : defterinSinifi(t, l) === c)); }), yer = l.indexOf(G[0]);
      if (!a && !G.some(function (t) { return elNo(t, k); })) return;
      l = l.filter(function (t) { return G.indexOf(t) < 0; });
      if (a) G = G.map(function (t, i) { return [sira(t), i, t]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
      l.splice.apply(l, [yer, 0].concat(elDiz(G, k)));
    });
    return l;
  }
  /* sınıfın devamı: önce kitapları (açılış sırasıyla), sonra defteri (Geylani, 26.12.2026) */
  function defterDiz(l) {
    var say = [], D = l.slice(1);
    D.filter(kitapBag).concat(D.filter(function (t) { return !kitapBag(t); })).forEach(function (t) {
      var s = defterinSinifi(t, l);
      if (!s && !t.tasindi) return;
      l = l.filter(function (x) { return x !== t; });
      t.tasindi = s ? 1 : 0;
      if (s) { l.splice(l.indexOf(s) + 1 + say.filter(function (x) { return x === s; }).length, 0, t); say.push(s); return; }
      var S = GRUP.sabitler().map(function (x) { return x.u; }), n = S.indexOf(t.p), j = l.length;
      if (t.p && n >= 0) for (j = 1; j < l.length && l[j].p && S.indexOf(l[j].p) < n || (l[j] && (aile(l[j]) === 'sinif' || kitapBag(l[j]))); j++);
      l.splice(j, 0, t);
    });
    return l;
  }
  function aileDiz(l) { return obekDiz(grupDiz(defterDiz(sinifDiz(kurumYaz(l))))); }
  /* ALFABE ÖBEĞİ (Geylani, 27.12.2026: "alfabe HTML'den 2-3 sekme açıldığı zaman aynı okul ve o sınıfa ait kitapların sınıf listelerinin
     öbeklendiği şekilde öbeklensin"): alfabe uygulamaları yan yana, tek parça durur. Bir sınıfla açılmış alfabeden açılanlar (ekDevral)
     o sınıfın öbeğindedir. Kapalı sabit simge yerinden oynamaz. */
  function obek(t, l) { return (t.p && !t.acik) || defterinSinifi(t, l) || kitapBag(t) ? '' : alfBul(t.u) ? 'alf' : vezNo(t.u) >= 0 ? 'vez' : ''; }
  function obekDiz(l) {
    ['alf', 'vez'].forEach(function (ob) {
      var A = l.filter(function (t, i) { return i && obek(t, l) === ob; }), b = A.filter(function (t) { return t.p; })[0] || A[0], o = A.filter(function (t) { return t !== b && !t.p; });
      if (!o.length) return;
      l = l.filter(function (t) { return o.indexOf(t) < 0; });
      l.splice.apply(l, [l.indexOf(b) + 1, 0].concat(o));
    });
    return l;
  }
  /* SEKMEYİ SÜRÜKLEYEREK SIRALAMA (Geylani, 29.12.2026: "index sekmeleri sürükleyerek yerlerini değiştirebilelim"). Öbekler bozulmaz:
     öbeğin ilk sekmesi (Sınıflarım, Alfabe…) bütün öbeği taşır, sınıf sekmesi kendi sayfalarıyla sınıflar arasında, sınıfın sayfaları
     da kendi aralarında yer değiştirir. Sabit sekmeler solda kalır, kendi aralarında sıralanır (hesapta); ana sayfa yerinden oynamaz.
     Dönen: { p: birlikte yürüyen parçalar [[id…]…], no: tutulan parça, sabit: 1 → hesaba yazılır, snf: sınıfın içi } ya da null */
  function tasiPlan(l, id, sabitOlur) {
    var t = l.filter(function (x, i) { return i && x.id === id; })[0], ilk = {}, OB = [], bl = {};
    if (!t) return null;
    function sahip(x) { return aile(x) === 'sinif' ? x : aile(x) ? null : defterinSinifi(x, l); }
    function okulu(s) { return l.some(function (x, i) { return i && aile(x) === 'okul' && (x.krn || 0) === (s.krn || 0); }); }
    function anaSinif(s) {                            /* kazanım defteri sınıfının parçasıdır */
      return kazanimMi(s) && l.filter(function (x, i) { return i && aile(x) === 'sinif' && !kazanimMi(x) && sinifAl(x) === sinifAl(s); })[0] || s;
    }
    ['alf', 'vez'].forEach(function (ob) { var A = l.filter(function (x, i) { return i && obek(x, l) === ob; }); ilk[ob] = A.filter(function (x) { return x.sabit; })[0] || A[0]; });
    function ad(x) {
      var s = sahip(x), ob = obek(x, l);
      return s ? okulu(s) ? 'okul' : 's' + (s.krn || 0) : aile(x) === 'okul' ? 'okul' : ob && (x === ilk[ob] || !x.sabit) ? ob : 'id' + x.id;
    }
    function cikar(L, f) { var P = [], g = {}; L.forEach(function (x) { var k = f(x); if (!g[k]) P.push(g[k] = []); g[k].push(x); }); return P; }
    function plan(P, ek) {
      var no = -1;
      P.forEach(function (q, i) { if (q.indexOf(t) >= 0) no = i; });
      if (no < 0 || P.length < 2) return null;
      ek = ek || {}; ek.no = no; ek.p = P.map(function (q) { return q.map(function (x) { return x.id; }); });
      return ek;
    }
    l.slice(1).forEach(function (x) { var k = ad(x); if (!bl[k]) OB.push(bl[k] = []); bl[k].push(x); });
    var bu = bl[ad(t)], s = sahip(t), r = null;
    if (s) {
      var c = anaSinif(s), S = bu.filter(function (x) { return aile(x) !== 'okul' && (sahip(x).krn || 0) === (s.krn || 0); });
      if (t !== c) {
        r = S.filter(function (x) { return anaSinif(sahip(x)) === c; });
        return sinifAl(c) ? plan(r.map(function (x) { return [x]; }), { snf: sinifAl(c) }) : null;
      }
      r = plan(cikar(S, function (x) { return anaSinif(sahip(x)).id; }));
    } else if (t !== bu[0] && aile(t) !== 'okul') r = plan(bu.slice(1).map(function (x) { return [x]; }));
    if (r) return r;
    var sb = !!bu[0].sabit;                           /* tek başına duran parça öbeğiyle yürür */
    return sb && !sabitOlur ? null : plan(OB.filter(function (q) { return !!q[0].sabit === sb; }), sb ? { sabit: 1 } : null);
  }
  /* parçaların yeni sırası (Y: plan.p'nin sıra numaraları) listeye işlenir; öbür sekmeler yerinde kalır */
  function tasiUygula(l, plan, Y) {
    var ids = [].concat.apply([], Y.map(function (i) { return plan.p[i]; })), yer = [], T;
    T = ids.map(function (id) { return l.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
    l.forEach(function (t, i) { if (T.indexOf(t) >= 0) yer.push(i); });
    l = l.slice();
    T.forEach(function (t, i) { l[yer[i]] = t; if (plan.snf) t.el = (i + 1) + '|' + plan.snf; });
    return l;
  }
  function ekDevral(k, t) { var e = k && !t.p && ((alfBul(k.u) && alfBul(t.u)) || (vezNo(k.u) >= 0 && vezNo(t.u) >= 0)) && ekOku(k)[0]; if (e) t.ek = e + '|' + t.u; }
  function sinifDiz(l) {
    var gor = {};
    l.slice(1).forEach(function (t) { if (aile(t) === 'sinif') gor[t.krn || 0] = 1; });
    Object.keys(gor).forEach(function (g) {            /* her kurumun sınıfları kendi okul sekmesinin sağında */
      var okul = null, s = l.filter(function (t, i) {
        var a = i && (t.krn || 0) === +g ? aile(t) : '';
        if (a === 'okul' && !okul) okul = t;
        return a === 'sinif';
      }), yer = l.indexOf(s[0]);
      l = l.filter(function (t) { return s.indexOf(t) < 0; });
      s.filter(kazanimMi).forEach(function (z) {        /* kazanım defteri sınıfının hemen solunda */
        var c = s.filter(function (x) { return !kazanimMi(x) && sinifAl(x) === sinifAl(z); })[0];
        if (c) { s.splice(s.indexOf(z), 1); s.splice(s.indexOf(c), 0, z); }
      });
      l.splice.apply(l, [okul ? l.indexOf(okul) + 1 : yer, 0].concat(s));
    });
    return l;
  }
  /* AÇIK SINIFIN DEFTERİ (24.12.2026) — Geylani: "sekmelerden bi sınıf açıldıktan sonra hazır sekmelerden deftere basılırsa açılan
     sınıfın defteri açılsın". Sınıf sekmesinin sınıfı (t.snfK = «seviye|sınıf») sekmede başka sayfa açılsa da akılda kalır. Defter
     simgesi en son bakılan açık sınıfın defterini getirir; sınıf sekmesi yoksa genel defter. O sınıf için bir kez değiştirilir
     (t.dsnf): öğretmen defterin kendi listesinden başka deftere geçtiyse, aynı sınıftan dönünce seçimi bozulmaz. */
  function sinifAl(t) {
    var u = t.u;
    try { var w = !t.g && t.f && t.f.contentWindow; if (w && w.location.host) u = w.location.pathname + w.location.search; } catch (e) { }
    if (/\/index\.html\?/.test(u)) try { var p = new URL(u, KOK).searchParams, l = p.get('sinif'), c = p.get('sube'); if (l && c) t.snfK = l + '|' + c; } catch (e) { }
    return t.snfK || '';
  }
  /* l: sekmeler, son(t): en son ne zaman bakıldı → «seviye|sınıf» ya da '' */
  function sonSinif(l, son) {
    var b = null;
    l.forEach(function (t, i) { if (i && aile(t) === 'sinif' && sinifAl(t) && (!b || son(t) >= son(b))) b = t; });
    return b ? b.snfK : '';
  }
  /* sınıf sekmesi yeni açıldı: ayarda onunla açılacaklar, sırasıyla → { k, l: [{ t: 's' liste | 'k' kazanım | 'd' defter | 'b' kitap |
     'p' sayfa, u: adres, ad, ek }] } ya da null. İlk sıradaki önde açılır. */
  function acilis(t) {
    var k = aile(t) === 'sinif' && !kazanimMi(t) && ogretmenMi() ? sinifAl(t) : '', a = k && GRUP.yerel().a[k];
    return a ? { k: k, l: a.l.map(function (o) {
      return o === 's' ? { t: 's', u: siteAdresi(t.u) } : o === 'k' ? { t: 'k', u: kazanimYolu(k) } : o === 'd' ? { t: 'd', u: defterYolu(k) } :
        o.u ? { t: 'p', u: siteAdresi(kok(o.u.replace(/^\//, ''))), ad: o.ad, ek: k + '|' + o.u } : { t: 'b', u: kitapYolu(o, k) };
    }) } : null;
  }
  function defterMi(u) { return !!u && siteAdresi(u) === siteAdresi(kok(YER[3][0])); }
  function defterYolu(k) { var i = k.indexOf('|'); return siteAdresi(kok('defter.html?okl=' + encodeURIComponent(k.slice(0, i)) + '&okc=' + encodeURIComponent(k.slice(i + 1)))); }
  /* açık defter sayfası yenilenmeden o sınıfa geçer; olmazsa false */
  function defterGecir(w, k) { try { var i = k.indexOf('|'); return !!w.KidefYaziSayfasi.sinifaGec(k.slice(0, i), k.slice(i + 1)); } catch (e) { return false; } }
  function sabitAd(x) {
    var y = yerBul(x.u), K = y === YER[0] ? kurumlar() : null, k = K && K.l[kurumBul(K, siteAdresi(x.u)) - 1];
    return k ? k.ad : y ? yerAd(y) : (alfBul(x.u) || (vezNo(x.u) >= 0 && { ad: vezAd(vezNo(x.u)) }) || x).ad || '';
  }

  var GENIS = '(min-width:1001px) and (min-height:560px)';      /* bilgisayar ve tahta: sekmeler ve yazıları büyük (Geylani, 24.12.2026) */
  /* telefon (yatık tutulunca da): sekmelerde yazı yok, yalnız simge; sağdaki düğmeler sekmelerin ardından onlarla birlikte kayar (Geylani, 26.12.2026) */
  var DAR = '(max-width:640px),(max-width:1000px) and (max-height:479px)';
  var STIL = [
    '.ks-cubuk{position:fixed;left:0;right:0;top:0;height:var(--ks-y,42px);z-index:2410;display:flex;align-items:stretch;gap:4px;box-sizing:border-box;',
    ' padding:4px 6px 0;padding-left:calc(6px + env(safe-area-inset-left,0px));padding-right:calc(6px + env(safe-area-inset-right,0px));background:linear-gradient(90deg,#FFC107 0%,#F39C12 50%,#EF5350 100%);color:#0f2a43;',
    ' font:600 calc(14px*var(--ks-yz-sekme,1))/1.2 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-user-select:none;user-select:none}',
    '.ks-cubuk[hidden]{display:none}',
    '.ks-cubuk svg,.ks-menu svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.ks-liste{display:flex;gap:4px;flex:0 1 auto;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain}',
    '.ks-liste::-webkit-scrollbar{display:none}',
    '.ks-sekme{display:flex;align-items:center;flex:none;min-width:104px;max-width:calc(225px*var(--ks-yz-sekme,1));border-radius:10px 10px 0 0;background:rgba(255,255,255,.42);color:#0f2a43}',
    '.ks-sekme.ana{flex:none;min-width:0}.ks-sekme{-webkit-touch-callout:none}',
    '.siralaniyor,.siralaniyor button{cursor:grabbing!important}.siralaniyor .ks-sekme:not(.tasinir){transition:transform .16s ease}.siralaniyor .ks-sekme.tasinir{position:relative;z-index:1;background:#fff;box-shadow:0 0 0 2px #16A085,0 6px 16px rgba(15,42,67,.4)}',
    '@media (prefers-reduced-motion:reduce){.siralaniyor .ks-sekme:not(.tasinir){transition:none}}',
    '.ks-sekme.etkin{background:#fff;color:#0f2a43}',
    /* ana sayfa hep en solda: sekmeler yana kayarken yerinde durur */
    '.ks-sekme.ana{position:sticky;inset-inline-start:0;z-index:1;background:#ffe08a}',
    '.ks-sekme.ana.etkin{background:#fff}',
    '.ks-sekme.uyku .ks-ad{opacity:.8}',
    /* sabit sekme: kapalıyken yalnız simge; açılınca yana büyür, yazısı ve kapatma düğmesi çıkar */
    '.ks-sekme.sabit{flex:none;min-width:0;max-width:none}',
    '.ks-sekme .ks-sec svg{opacity:.9;width:21px;height:21px}',
    '.ks-sekme.etkin .ks-sec svg{color:#16A085;opacity:1}',
    '.ks-sekme.ana.etkin .ks-sec svg{color:#0f2a43}',
    '.ks-sekme.sabit .ks-ad{max-width:calc(150px*var(--ks-yz-sekme,1));padding-inline-start:7px;transition:max-width .26s ease,padding .26s ease,opacity .2s ease}',
    '.ks-sekme.sabit .ks-kapat{transition:width .26s ease,opacity .2s ease;overflow:hidden}',
    '.ks-sekme.sabit .ks-sec{gap:0;padding:0!important;padding-inline:12px 14px!important;transition:padding .26s ease}',
    '.ks-sekme.sabit.kucuk .ks-ad{max-width:0;padding-inline-start:0;opacity:0}',
    '.ks-sekme.sabit.kucuk .ks-kapat{width:0;padding:0;opacity:0;visibility:hidden}',
    '.ks-sekme.sabit.kucuk .ks-sec{padding:0 13px!important}',
    '.ks-sekme.sabit.adli .ks-kapat{display:none}',
    /* okul ailesi: okul ile sınıfları tek parça; üstlerinde boydan boya okulun kırmızı çatısı, aralarında ince çizgi */
    '.ks-sekme.sinif{min-width:0;animation:ksKapi .26s ease}',
    '@keyframes ksKapi{from{max-width:0;opacity:0}}',
    '.ks-sekme.aile{position:relative;border-radius:0;background:#FFEBCB;box-shadow:inset 0 4px 0 var(--ks-cati,#C8372B)}',
    '.ks-sekme.aile.etkin{background:#fff}',
    '.ks-sekme.aile:not(.aile-ilk){margin-inline-start:-4px}',
    '.ks-sekme.aile-ilk{border-start-start-radius:10px}',
    '.ks-sekme.aile-son{border-start-end-radius:10px}',
    '.ks-sekme.aile .ks-sec,.ks-sekme.aile .ks-kapat{padding-top:4px!important}',
    '.ks-sekme.aile:not(.aile-ilk)::before{content:"";position:absolute;inset-inline-start:0;top:12px;bottom:7px;width:1.5px;background:#D9A566}',
    '.ks-sekme.aile.alf{--ks-cati:#0E9F6E;background:#DDF5EC}.ks-sekme.aile.alf.etkin{background:#fff}.ks-sekme.aile.alf:not(.aile-ilk)::before{background:#7CC7AC}',
    '.ks-sekme.aile.vez{--ks-cati:#1F6FB8;background:#DDEBFA}.ks-sekme.aile.vez.etkin{background:#fff}.ks-sekme.aile.vez:not(.aile-ilk)::before{background:#8FB8E0}',
    '.ks-don{flex:none;height:calc(100% - 12px);align-self:center;display:flex;align-items:center;gap:3px;margin-inline-start:6px!important;padding:0 8px!important;border-radius:9px;background:#1F6FB8!important;color:#fff!important}.ks-don svg{width:19px;height:19px}.ks-don svg:last-child{padding:2px;border-radius:6px;background:#fff;color:#0f2a43}.ks-don:hover{background:#17568F!important}.ks-sekme:has(.ks-don){max-width:none}.ks-sekme:has(.ks-don) .ks-sec{padding-inline-start:8px!important}',
    '.ks-sekme.aile.etkin::before,.ks-sekme.aile.etkin+.aile::before{display:none}',
    '@media (prefers-reduced-motion:reduce){.ks-sekme.sinif{animation:none}.ks-sekme *{transition:none!important}}',
    '.ks-sira{display:flex;align-items:center;gap:6px;margin:0 0 6px;padding:0 4px 0 0;min-height:46px;border-radius:12px;background:#f1f5f9;user-select:none;-webkit-user-select:none}',
    '.ks-sira>span:nth-child(2){flex:1;min-width:0;line-height:1.25;overflow-wrap:anywhere}',
    '.ks-sira .ks-gk{width:38px;height:44px;background:none}',
    '.ks-sira .ks-gk:disabled{opacity:.3;cursor:default}',
    /* «SINIF AÇILINCA» (Geylani, 26.12.2026: "yazılar daha küçük ve detaylar çok olsun, overlay daha büyük olabilir … her sınıf için 2x2 kutu
       değil tek sütun olarak çok satırlı"): bölüm açıkken pencere genişler; her sınıf bir kart, içinde sekmeler alt alta açılış sırasıyla. */
    '.ks-menu.genis{width:min(900px,calc(100vw - 16px))}.ks-menu.genis .ks-bg p{font-size:calc(12.5px*var(--ks-yz-ayar,1))}',
    '.ks-acl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));align-items:start;gap:10px}',
    '.ks-ac{min-width:0;border-radius:13px;background:#fff;font-size:calc(13px*var(--ks-yz-ayar,1));line-height:1.25;box-shadow:0 1px 3px rgba(15,42,67,.14)}',
    '.ks-ac small{display:block;font-size:calc(11px*var(--ks-yz-ayar,1));font-weight:500;color:#53606E}',
    '.ks-ac>summary{display:flex;align-items:center;gap:8px;min-height:46px;box-sizing:border-box;padding:4px 12px;cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}.ks-ac>summary::-webkit-details-marker{display:none}.ks-ac>summary:focus-visible{outline:3px solid #FFC107;outline-offset:-3px;border-radius:13px}',
    '.ks-ac>summary>b{flex:1;min-width:0;font-size:calc(15px*var(--ks-yz-ayar,1));overflow-wrap:anywhere}.ks-ac>summary>em{flex:none;font-style:normal;font-size:calc(11.5px*var(--ks-yz-ayar,1));color:var(--r)}.ks-ac>summary>svg{width:16px;height:16px;transition:transform .2s}.ks-ac[open]>summary>svg{transform:rotate(180deg)}',
    '.ks-acd{padding:0 8px 8px}',
    '.ks-b .ks-ac .ks-sira{gap:7px;min-height:44px;margin:0 0 4px;padding:0;border-radius:10px;background:var(--t)}.ks-ac .ks-sira>span.ks-acn{flex:1;min-width:0;overflow-wrap:anywhere;padding:4px 0}.ks-ac .ks-sira>i{flex:none;display:flex}',
    '.ks-ac .ks-sira>i svg,.ks-asec .ks-yer>svg{flex:none;width:22px;height:22px}',
    '.ks-b .ks-ac .ks-sira.tasinir{background:#fff;box-shadow:0 0 0 2px var(--r),0 8px 20px rgba(15,42,67,.3);position:relative;z-index:2}',
    '.ks-ac .ks-tut{padding:0;border:0;border-radius:10px;background:none;color:var(--r)}.ks-ac .ks-tut svg{width:20px;height:20px}.ks-ac .ks-sira .ks-gk{width:40px;height:44px;color:#64748b}.ks-ac .ks-sira .ks-gk svg{width:14px;height:14px}',
    '.ks-ond{flex:none;padding:3px 7px;border-radius:99px;background:var(--r);color:#fff;font-size:calc(10.5px*var(--ks-yz-ayar,1));line-height:1.2}.ks-ac .ks-ond:last-child{margin-inline-end:10px}',
    '.ks-acf{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0 0}.ks-acf button{display:flex;align-items:center;gap:5px;min-height:44px;padding:4px 11px;border:0;border-radius:99px;background:none;box-shadow:inset 0 0 0 1.5px #c3cedb;color:#33475b;font-size:calc(12px*var(--ks-yz-ayar,1));line-height:1.2;text-align:start}.ks-acf button svg{flex:none;width:14px;height:14px}',
    '.ks-acf button.ana,.ks-acf button[aria-pressed=true]{background:var(--r);box-shadow:none;color:#fff}.ks-acf button.emin{background:#C62828;box-shadow:none;color:#fff}.ks-acf>p{flex:1 1 100%;margin:0!important}',
    '.ks-ac.tum{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;padding:8px 12px;background:none;box-shadow:inset 0 0 0 1.5px var(--r)}.ks-ac.tum .ks-acf{margin:0}',
    /* sayfa seçici */
    '.ks-b[data-b=acilis]{overflow:clip}.ks-asu{position:sticky;top:var(--ks-ustb,56px);z-index:1;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:-12px -12px 8px;padding:10px 12px;background:var(--t);box-shadow:0 1px 0 rgba(15,42,67,.14)}.ks-asu>b{flex:1;min-width:8em;overflow-wrap:anywhere}.ks-asu small{display:block;font-size:calc(11.5px*var(--ks-yz-ayar,1));font-weight:500;color:#46535F}',
    '.ks-asu>button{min-height:44px;padding:0 18px;border:0;border-radius:12px;background:var(--r);color:#fff}.ks-asu input{flex:1 1 100%;min-width:0;height:42px;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;padding:0 12px;font:inherit;font-size:max(16px,calc(14px*var(--ks-yz-ayar,1)));color:#0f2a43;background:#fff}',
    '.ks-asec h4{margin:14px 2px 6px;font-size:calc(13px*var(--ks-yz-ayar,1));color:var(--r)}.ks-asec .ks-yerler{grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr))}.ks-asec .ks-yer{font-size:calc(12.5px*var(--ks-yz-ayar,1))!important}.ks-asec .ks-yer small{display:block;font-size:calc(11px*var(--ks-yz-ayar,1));font-weight:500}.ks-asec .ks-yer:disabled{opacity:.45;cursor:default}.ks-asec [hidden]{display:none!important}',
    '.ks-tut{flex:none;width:40px;height:44px;display:flex;align-items:center;justify-content:center;color:#64748b;cursor:grab;touch-action:none}',
    '.ks-sira.tasinir{background:#d5efe8;box-shadow:0 6px 18px rgba(15,42,67,.25)}',
    '.ks-yerler{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0}',
    '.ks-yer{display:flex;align-items:center;gap:8px;min-height:44px;min-width:0;padding:4px 10px;border:0;border-radius:12px;background:#f1f5f9;color:#475569;text-align:start;font-size:calc(14px*var(--ks-yz-ayar,1))!important;line-height:1.2!important}',
    '.ks-yer span{min-width:0;overflow-wrap:anywhere}',
    '.ks-yer[aria-pressed=true]{background:#16A085;color:#fff}',
    '.ks-cubuk button{font:inherit;color:inherit;background:none;border:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    '.ks-sec{display:flex;align-items:center;gap:6px;flex:1;min-width:0;height:100%;padding:0!important;padding-inline:12px 14px!important;text-align:start}',
    '.ks-sekme.ana .ks-sec{padding:0 13px!important}',
    '.ks-ad{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
    '.ks-kapat{flex:none;width:38px;height:100%;display:flex;align-items:center;justify-content:center;opacity:.7}',
    '.ks-kapat svg{width:15px;height:15px}',
    '.ks-kapat:hover{opacity:1}',
    '.ks-arti{flex:none;width:38px;margin:0 auto 4px 0!important;padding:0!important;display:flex;align-items:center;justify-content:center;border-radius:10px}',
    '[dir=rtl] .ks-arti{margin:0 0 4px auto!important}',
    '.ks-arti:hover{background:rgba(255,255,255,.35)!important}',
    '.ks-arti[hidden]{visibility:hidden;display:block;width:0}',
    '.ks-snf{display:none}',
    '.ks-dugler{display:flex;gap:inherit;flex:none}',
    /* :not(#a):not(#b) yalnız ağırlık katar: yan menünün #kdCekmece kurallarını yener */
    'html:not(.kd-destekci):not(#a):not(#b) :is(.ks-dug[data-ks="menu"],#tab-sekmeler,#kidef-indirme,#kidef-indirme-pano,#kidefIndirme){display:none!important}',
    'html:not(.kd-destekci):not(.kd-kitabim):not(#a):not(#b) #tab-uygulama{display:none!important}',        /* öğrencide «Kitabım»ı açar (sistem/kitabim.js) */
    '.ks-dug{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;min-width:40px;padding:0 10px!important;margin-bottom:4px!important;border-radius:9px;background:rgba(255,255,255,.42)!important;white-space:nowrap}',
    '.ks-dug:hover{background:rgba(255,255,255,.65)!important}',
    '.ks-dug.yen svg{width:20px;height:20px;will-change:transform}.ks-dug.yen:disabled{color:inherit;opacity:1}',
    '.ks-dug.yen.yenisi{position:relative}.ks-dug.yen.yenisi::after{content:"";position:absolute;top:4px;right:4px;width:10px;height:10px;border-radius:50%;background:#C62828;border:2px solid #fff;box-sizing:content-box}',
    '.ks-dug.yen.olmadi{background:#FFE3E0!important;color:#C62828!important}',
    '.ks-dug.cik{background:#C62828!important;color:#fff!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.85)}',
    '.ks-cubuk button:focus-visible{outline:3px solid #0f2a43;outline-offset:-3px}',
    '.ks-menu button:focus-visible,.ks-menu input:focus-visible{outline:3px solid #FFC107;outline-offset:-3px}',
    '@media ' + GENIS + '{.ks-cubuk{font-size:calc(18px*var(--ks-yz-sekme,1));gap:6px;padding-top:5px}.ks-liste{gap:5px}.ks-sekme.aile:not(.aile-ilk){margin-inline-start:-5px}.ks-cubuk svg{width:22px;height:22px}',
    ' .ks-sekme{min-width:136px;max-width:calc(300px*var(--ks-yz-sekme,1))}.ks-sekme .ks-sec svg{width:27px;height:27px}.ks-sekme.sabit .ks-ad{max-width:calc(210px*var(--ks-yz-sekme,1))}',
    ' .ks-sec{gap:8px;padding-inline:14px 20px!important}.ks-sekme.sabit .ks-sec{padding-inline:14px 20px!important}.ks-sekme.ana .ks-sec,.ks-sekme.sabit.kucuk .ks-sec{padding:0 17px!important}',
    ' .ks-kapat{width:44px}.ks-kapat svg{width:17px;height:17px}.ks-arti{width:46px;margin-bottom:5px!important}.ks-arti svg{width:25px;height:25px}',
    ' .ks-dug{gap:8px;min-width:46px;padding:0 13px!important;margin-bottom:5px!important;font-size:16px!important}.ks-dug.yen svg{width:23px;height:23px}}',
    /* çarpı arkadaki açık sekmelerde de durur (Geylani, 26.12.2026) */
    /* DAR: kayan artık bütün çubuk; ana sayfa solda, kırmızı çıkış sağda yerinde durur, düğmeler ince çizgiyle sekmelerden ayrılır */
    /* YAZISIZ SEKME (Geylani, 27.12.2026: "masa üstünde eğer 4 sekmeden fazla … açılırsa … yazılar kapansın, sadece SVG olarak açık
       kalsın"): öndeki sekmenin yazısı ve çarpısı durur, öbürleri simgeye iner; sınıfın adı telefondaki gibi simgenin levhasındadır */
    '@media (min-width:1001px),(min-width:641px) and (min-height:480px){.ks-cubuk .ks-sekme.yazisiz{min-width:0}.ks-cubuk .ks-sekme.yazisiz .ks-ad,.ks-cubuk .ks-sekme.yazisiz .ks-kapat{display:none}',
    ' .ks-cubuk .ks-sekme.yazisiz .ks-sec{padding-inline:15px!important}.ks-cubuk .ks-sekme.yazisiz:not(.aile){background:rgba(255,255,255,.66)}',
    ' .ks-sekme.yazisiz.adlisim .ks-sec svg:not(.ks-snf){display:none}.ks-cubuk .ks-sekme.yazisiz .ks-sec .ks-snf{display:block;height:28px;opacity:1}}',
    '@media ' + DAR + '{.ks-cubuk{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;scroll-padding-inline:56px;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}.ks-cubuk::-webkit-scrollbar{display:none}',
    ' .ks-liste{display:contents}.ks-sekme{min-width:0;max-width:none}.ks-sekme.ana{inset-inline-start:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));z-index:2}',
    ' .ks-sekme .ks-ad{display:none}.ks-sekme:not(.kucuk) .ks-kapat{width:36px}.ks-sekme:not(.ana) .ks-sec{justify-content:center;padding:0 13px!important}.ks-sekme:not(.ana):not(.kucuk):not(.adli) .ks-sec{padding-inline:12px 2px!important}',
    ' .ks-sekme.adlisim .ks-sec svg:not(.ks-snf){display:none}.ks-sekme .ks-sec .ks-snf{display:block;height:26px;opacity:1}',
    ' .ks-dugler{position:relative;padding-inline:9px 6px}.ks-dugler::before{content:"";position:absolute;inset-inline-start:1px;top:6px;bottom:10px;width:2px;border-radius:1px;background:rgba(15,42,67,.45)}',
    ' .ks-dug.cik{border-radius:10px 10px 0 0;margin-bottom:0!important;position:sticky;inset-inline-end:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));z-index:2}}',
    '.ks-cerceve{position:fixed;left:0;top:var(--ks-y,42px);width:100%;height:calc(100% - var(--ks-y,42px));border:0;background:#fff;z-index:2400;display:block}',
    /* sayfa gelene kadar boş beyaz değil, dönen halka: basışın işlediği hemen belli olsun */
    '.ks-cerceve.yukleniyor{background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 48 48%27%3E%3Ccircle cx=%2724%27 cy=%2724%27 r=%2719%27 fill=%27none%27 stroke=%27%23dbe7e4%27 stroke-width=%275%27/%3E%3Cpath d=%27M24 5a19 19 0 0 1 19 19%27 fill=%27none%27 stroke=%27%2316A085%27 stroke-width=%275%27 stroke-linecap=%27round%27%3E%3CanimateTransform attributeName=%27transform%27 type=%27rotate%27 from=%270 24 24%27 to=%27360 24 24%27 dur=%27.9s%27 repeatCount=%27indefinite%27/%3E%3C/path%3E%3C/svg%3E") center/52px no-repeat}',
    '.ks-cerceve.gizli{visibility:hidden;z-index:-1;pointer-events:none}',
    /* ana sayfaya gömülü sekme: site pencerelerinin (z 1000+) altında, başlığın üstünde */
    '.ks-gom{z-index:990;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#eef4f3}',
    '.ks-gom.okul{background:#FFF8F2;box-sizing:border-box;padding:12px 14px 24px}',
    '.ks-gom.okul #siniflarim{display:block;margin:0;padding:0;background:none;border:0;box-shadow:none}',
    '.ks-gom.okul #siniflarim .sn-okul{display:block!important;animation:none}',
    '.ks-gom.okul #siniflarim h2.sn-bas{position:relative;top:0;margin-top:0}',
    '.ks-gom.okul #siniflarim .sn-bas{pointer-events:none}.ks-gom.okul #siniflarim .sn-bas button:not(.sn-bas-tus){pointer-events:auto}',
    '.ks-gom.okul #siniflarim .sn-bas-ok{display:none}',
    '.ks-gom.okul .okul-bina,.ks-gom.okul .okul-kat,.ks-gom.okul .sn-bas,.ks-gom.okul .sn-bas *{animation-duration:.01s!important;animation-delay:0s!important}',
    /* yatay ekran: okul ekrana sığar (okulSigdir) */
    '.ks-gom.okul.sig{padding:8px 14px}',
    '.ks-gom.okul.sig #siniflarim h2.sn-bas{margin-bottom:8px;padding-top:4px;padding-bottom:4px;min-height:0}',
    '.ks-gom.okul.sig #siniflarim .sn-fig{width:40px;height:40px}',
    '.ks-gom.okul #siniflarim>.kdih-ipucu{display:none!important}',
    '.ks-gom.okul.sig #siniflarim .okul-icerik{padding:8px 18px}',
    '.ks-gom.okul.sig #siniflarim .okul-panel{overflow:visible}',
    'html.ks-gomulu .floating-tool-button,html.ks-gomulu .feedback-fab,html.ks-gomulu #ysPil,html.ks-gomulu .yigin{display:none!important}',
    /* ana sayfa: çubuk görünürken başlık onun altından başlar; sekme öndeyken ana sayfa durur */
    'html.ks-serit body{padding-top:var(--ks-y,42px)!important}',
    'html.ks-serit body>header{top:var(--ks-y,42px)!important}',
    'html.ks-onde{overflow:hidden!important}',
    '@media print{.ks-cubuk{display:none!important}html.ks-serit body{padding-top:0!important}}',
    'html.ks-onde body>header *,html.ks-onde #home-hub-section *{animation-play-state:paused!important}',
    /* menü */
    '.ks-perde{position:fixed;inset:0;z-index:2420;background:rgba(15,42,67,.35)}',
    '.ks-menu{position:fixed;z-index:2421;right:8px;top:calc(var(--ks-m,0px) + 8px);width:min(380px,calc(100vw - 16px));max-height:calc(100vh - var(--ks-m,0px) - 16px);max-height:calc(100dvh - var(--ks-m,0px) - 16px);',
    ' overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:16px;border-radius:16px;background:#fff;color:#0f2a43;box-shadow:0 18px 50px rgba(0,0,0,.35);',
    ' font:600 calc(15px*var(--ks-yz-ayar,1))/1.4 Arakom,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:start}',
    /* üstte sabit başlık ve çarpı (Geylani, 25.12.2026) */
    '.ks-ust{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;margin:0 -16px 12px;padding:6px 8px 6px 16px;background:#fff;border-bottom:1px solid #e2e8f0;font-size:calc(18px*var(--ks-yz-ayar,1))}',
    '[dir=rtl] .ks-ust{padding:6px 16px 6px 8px}',
    '.ks-ust button{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:12px;background:#f1f5f9;color:#0f2a43}',
    '.ks-ust button:hover{background:#e2e8f0}',
    '.ks-menu{padding-top:0;scroll-padding-top:68px}.ks-ayna input,.ks-ayna button:not([data-km=kapat]),.ks-ayna summary{pointer-events:none}',
    '.ks-menu h3{margin:0 0 8px;font-size:calc(17px*var(--ks-yz-ayar,1));line-height:1.3;color:#0f2a43}',
    '.ks-menu p{margin:0 0 10px;color:#53606E;font-size:calc(14px*var(--ks-yz-ayar,1));font-weight:500}',
    '.ks-menu button{font:inherit;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}',
    '.ks-grup{display:flex;align-items:center;gap:6px;margin:0 0 8px}',
    '.ks-gac{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 12px;border:0;border-radius:12px;background:#E8F6F2;color:#0E6B58;text-align:start}',
    '.ks-gac:hover{background:#d5efe8}',
    '.ks-gac b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ks-gac small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#53606E;font-size:calc(12.5px*var(--ks-yz-ayar,1));font-weight:500}',
    '.ks-gac>span{min-width:0}',
    '.ks-gk{flex:none;width:42px;height:46px;display:flex;align-items:center;justify-content:center;border:0;border-radius:12px;background:#f1f5f9;color:#475569}',
    '.ks-gk.emin{width:auto;padding:0 12px;background:#E53935;color:#fff}',
    '.ks-kaydet{display:flex;gap:6px;margin:4px 0 0}',
    '.ks-kaydet input{flex:1;min-width:0;height:44px;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;padding:0 12px;font:inherit;font-size:max(16px,calc(16px*var(--ks-yz-ayar,1)));color:#0f2a43;background:#fff}',
    '.ks-kaydet button{flex:none;height:44px;padding:0 16px;border:0;border-radius:12px;background:#16A085;color:#fff}',
    '.ks-gk[aria-expanded=true]{background:#16A085;color:#fff}',
    '.ks-grup+.ks-yerler{margin:0 0 14px}',
    '.ks-yeni summary{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer;list-style:none}',
    '.ks-yeni summary::-webkit-details-marker{display:none}',
    '.ks-yeni summary span{flex:1}',
    '.ks-yeni summary svg:last-child{transition:transform .2s}',
    '.ks-yeni[open] summary svg:last-child{transform:rotate(180deg)}',
    /* RENKLİ BÖLÜMLER (Geylani, 26.12.2026: "her satır biraz renkli olsun bi menüye ait alt sekmeler anlaşılsın"): --r bölümün rengi, --t açık tonu.
       Kapalı satır açık tonda; açılınca başlığı dolu renk olur, altındaki her şey aynı tonda bir kutunun içinde durur. */
    '.ks-b{margin:0 0 8px;border-radius:14px;background:var(--t);overflow:hidden;box-shadow:inset 0 0 0 1.5px var(--r)}',
    '.ks-b:not([open]){box-shadow:inset 5px 0 0 var(--r)}[dir=rtl] .ks-b:not([open]){box-shadow:inset -5px 0 0 var(--r)}',
    '.ks-b>summary{display:flex;align-items:center;gap:11px;min-height:50px;box-sizing:border-box;padding:6px 14px 6px 16px;font-size:calc(16.5px*var(--ks-yz-ayar,1));line-height:1.25;color:var(--r);cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}',
    '.ks-b>summary::-webkit-details-marker{display:none}',
    '.ks-b>summary>span{flex:1;min-width:0;overflow-wrap:anywhere}',
    '.ks-b>summary>svg{width:22px;height:22px}.ks-b>summary>svg:last-child{width:18px;height:18px;transition:transform .2s}',
    '.ks-b[open]>summary{background:var(--r);color:#fff}',
    '.ks-b[open]>summary>svg:last-child{transform:rotate(180deg)}',
    '.ks-b>summary:focus-visible{outline:3px solid #FFC107;outline-offset:-3px}',
    '.ks-bg{padding:12px}.ks-bg p{color:#46535F}',
    '.ks-b .ks-yer,.ks-b .ks-sira,.ks-b .ks-gac,.ks-b .ks-gk{background:#fff}',
    '.ks-b .ks-gac{color:var(--r)}.ks-b .ks-gac:hover{background:#fff;box-shadow:inset 0 0 0 1.5px var(--r)}',
    '.ks-b .ks-yer[aria-pressed=true],.ks-b .ks-gk[aria-expanded=true],.ks-b .ks-kaydet button{background:var(--r);color:#fff}',
    '.ks-b .ks-sira .ks-gk{background:none}.ks-b .ks-sira.tasinir{background:#fff;box-shadow:0 6px 18px rgba(15,42,67,.3)}',
    '.ks-b .ks-gk.emin{background:#E53935;color:#fff}',
    '.ks-b .ks-satir input{accent-color:var(--r)}',
    /* yazı boyutları */
    '.ks-yz{display:flex;align-items:center;gap:6px;margin:0 0 6px;padding:3px 4px;padding-inline-start:12px;border-radius:12px;background:#fff}',
    '.ks-yz>span{flex:1;min-width:0;line-height:1.2;overflow-wrap:anywhere}.ks-yz small{display:block;font-size:calc(12px*var(--ks-yz-ayar,1));font-weight:500;color:#53606E}',
    '.ks-yz>b{flex:none;min-width:3.1em;text-align:center;font-variant-numeric:tabular-nums}',
    '.ks-yz button{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:10px;background:var(--t);color:var(--r)}',
    '.ks-yz button:disabled{opacity:.35;cursor:default}',
    /* en üstteki kart: genel − / + satırı, altında ince «Ayrıntılı» satırı */
    '.ks-yzk{margin:0 0 12px;border-radius:14px;background:var(--t);box-shadow:inset 0 0 0 1.5px var(--r)}',
    '.ks-yz.hep{margin:0;padding:6px;padding-inline-start:14px;background:none;color:var(--r);font-size:calc(16.5px*var(--ks-yz-ayar,1))}.ks-yz.hep>svg{flex:none;width:22px;height:22px;margin-inline-end:5px}.ks-yz.hep button{background:var(--r);color:#fff}',
    '.ks-yzk .ks-b,.ks-yzk .ks-b:not([open]){margin:0;background:none;box-shadow:none}.ks-yzk .ks-b>summary{min-height:44px;font-size:calc(14px*var(--ks-yz-ayar,1));border-top:1px solid rgba(176,34,95,.22)}.ks-yzk .ks-b[open]>summary{background:none;color:var(--r)}',
    '.ks-satir{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:0;border:0;background:none;color:#0f2a43;text-align:start}',
    '.ks-satir input{width:20px;height:20px;margin:0;accent-color:#16A085;flex:none}',
    '.ks-hata{color:#b42318!important}',
    '.ks-hata:empty{display:none}',
    /* tarayıcı özellikleri (29.12.2026) */
    '.ks-menu h4.ks-obek{margin:14px 4px 7px;font-size:calc(13px*var(--ks-yz-ayar,1));line-height:1.2;color:#53606E;font-weight:600}',
    '.ks-b>summary small{display:block;margin-top:1px;font-size:calc(12.5px*var(--ks-yz-ayar,1));font-weight:500;line-height:1.25;color:#46535F}.ks-b>summary small:empty{display:none}.ks-b[open]>summary small{color:#fff}',
    '.ks-secim{display:grid;gap:6px;margin:0 0 12px}.ks-secim:last-child{margin-bottom:0}.ks-secim.uc{grid-template-columns:repeat(3,1fr)}.ks-secim.uc .ks-yer{flex-direction:column;justify-content:center;gap:4px;padding:9px 4px;text-align:center}',
    '.ks-secim .ks-yer{min-height:50px;font-size:calc(15px*var(--ks-yz-ayar,1))!important}.ks-secim .ks-yer>svg{width:24px;height:24px;flex:none}.ks-secim .ks-yer small{display:block;margin-top:1px;font-size:calc(12.5px*var(--ks-yz-ayar,1));font-weight:500;opacity:.9}',
    '.ks-secim .ks-yer .ks-tik{margin-inline-start:auto;width:20px;height:20px;visibility:hidden}.ks-secim .ks-yer[aria-pressed=true] .ks-tik{visibility:visible}.ks-secim.uc .ks-tik{display:none}',
    '.ks-bg h5{margin:0 2px 6px;font-size:calc(14.5px*var(--ks-yz-ayar,1));line-height:1.3;color:#0f2a43}',
    '.ks-buyuk{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:52px;padding:8px 14px;border:0;border-radius:12px;background:var(--r);color:#fff;font-size:calc(16px*var(--ks-yz-ayar,1))!important}.ks-buyuk.ince{min-height:44px;margin-top:7px!important;background:#fff;color:var(--r)}',
    '.ks-menu .ks-sifirla{width:100%;min-height:48px;margin:14px 0 0;border:0;border-radius:12px;background:#f1f5f9;color:#33475b;display:flex;align-items:center;justify-content:center;gap:9px}.ks-menu .ks-sifirla.emin{background:#C62828;color:#fff}',
    '.ks-kisa{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;align-items:center;margin:0 0 12px;color:#0f2a43;font-size:calc(14.5px*var(--ks-yz-ayar,1))}.ks-kisa kbd{padding:4px 9px;border-radius:7px;background:#fff;box-shadow:0 0 0 1px #c3cedb,0 2px 0 1px #c3cedb;font:inherit;white-space:nowrap;text-align:center}',
    '.ks-cubuk.kilitli .ks-kapat{display:none!important}.ks-cubuk.kilitli .ks-arti{visibility:hidden;width:0}.ks-cubuk.kilitli .ks-dug[data-ks=menu]{background:#0f2a43!important;color:#fff!important}',
    '.ks-tost{position:fixed;z-index:2415;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;align-items:center;gap:12px;box-sizing:border-box;max-width:calc(100vw - 20px);padding:7px 7px 7px 18px;border-radius:14px;background:#0f2a43;color:#fff;box-shadow:0 8px 26px rgba(0,0,0,.35);font:600 calc(15.5px*var(--ks-yz-ayar,1))/1.3 Arakom,system-ui,sans-serif}',
    '.ks-tost span{min-width:0;overflow-wrap:anywhere}.ks-tost button{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#FFC107;color:#0f2a43;font:inherit;cursor:pointer}',
    '.ks-kl{position:fixed;inset:0;z-index:2430;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(15,42,67,.6);font:600 17px/1.35 Arakom,system-ui,sans-serif;color:#0f2a43}',
    '.ks-klk{box-sizing:border-box;width:min(340px,100%);max-height:100%;overflow-y:auto;padding:18px;border-radius:20px;background:#fff;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4)}.ks-klk>svg{width:34px;height:34px;fill:none;stroke:#0E6B58;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.ks-klk b{display:block;font-size:20px}.ks-klk p{margin:4px 0 0;font-size:14.5px;font-weight:500;color:#46535F}.ks-klk p.h{min-height:20px;color:#B42318;font-weight:600}',
    '.ks-klk i{display:inline-block;width:16px;height:16px;margin:12px 7px 4px;border-radius:50%;box-shadow:inset 0 0 0 2px #0E6B58}.ks-klk i.d{background:#0E6B58}',
    '.ks-klt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.ks-klk button{font:inherit;color:inherit;border:0;border-radius:14px;background:#eaf3f0;min-height:54px;cursor:pointer;touch-action:manipulation}.ks-klt button{font-size:23px}.ks-klk button:active{background:#cfe7df}.ks-klk button svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle}',
    '.ks-klk .ks-klu{min-height:44px;width:100%;background:none;color:#1B5CB8;font-size:15px}.ks-klk button:focus-visible{outline:3px solid #FFC107;outline-offset:-3px}',
    '@media (max-height:520px){.ks-klk{padding:10px 16px}.ks-klk>svg{display:none}.ks-klk button{min-height:42px}.ks-klt{gap:5px;margin:4px 0}.ks-klk i{margin:6px 7px 0}}',
    /* sekme çubuğunun boyu: yükseklik olcu()'da */
    'html.ks-boy .ks-cubuk{zoom:var(--ks-boy);height:calc(var(--ks-y,42px)/var(--ks-boy))}',
    /* çok belirgin: beyaz beyaz kalır, öbür her renk koyulaşır (yazı siyaha yaklaşır). Sayfaların yerleşimine dokunmayan ince bir örtü */
    '#ksNet{position:fixed;inset:0;z-index:2147482000;pointer-events:none;-webkit-backdrop-filter:invert(1) brightness(1.45) invert(1);backdrop-filter:invert(1) brightness(1.45) invert(1)}@media print{#ksNet{display:none}}',
    'html.ks-koyu .ks-cerceve.yukleniyor{background-color:#181a1b}',
    /* yazı boyutu ayarının ana sayfadaki yerleri */
    '#home-hub-section{zoom:var(--ks-yz-ana,1)}',
    '.ks-gom.okul #siniflarim .sn-bas{zoom:var(--ks-yz-okul,1)}',
    'html #llOkulPopup .okul-kapi-yuva.tabelali>.okul-kapi-tabela{font-size:calc(21px*var(--ks-yz-okul,1))}',
    'html #llOkulPopup .okul-tabela{font-size:calc(1.22rem*var(--ks-yz-okul,1))}'
  ].join('\n');
  function stilKur() {
    if ($('ksStil')) return;
    var s = document.createElement('style'); s.id = 'ksStil'; s.textContent = STIL;
    (document.head || document.documentElement).appendChild(s);
    olcu();
    window.addEventListener('resize', olcu);
  }
  var YUK = 42, BOY = 1;                               /* BOY: «Sekmelerin boyu» ayarı */
  function olcu() {
    YUK = Math.round((window.innerHeight < 480 ? 36 : window.matchMedia(GENIS).matches ? 56 : 42) * BOY);
    document.documentElement.style.setProperty('--ks-y', YUK + 'px');
  }

  /* ------------------------------------------------------------ tam ekran */
  var TAM = {
    olur: function () { var e = document.documentElement; return !!(e.requestFullscreen || e.webkitRequestFullscreen); },
    acik: function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); },
    ac: function () {
      if (TAM.acik()) return Promise.resolve();
      try {
        var e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen;
        if (!f) return Promise.reject(new Error('yok'));
        var p = f.call(e);
        return p && p.catch ? p : Promise.resolve();
      } catch (x) { return Promise.reject(x); }
    },
    kapat: function () {
      if (!TAM.acik()) return Promise.resolve();
      try { var f = document.exitFullscreen || document.webkitExitFullscreen, p = f.call(document); return p && p.catch ? p : Promise.resolve(); }
      catch (x) { return Promise.reject(x); }
    },
    degistir: function () { (TAM.acik() ? TAM.kapat() : TAM.ac()).catch(function () { }); }
  };

  /* ------------------------------------------------------------ geri adımı
     Bütün çerçeveler tarayıcının TEK geçmişini paylaşır: bir sekmede
     history.back() başka bir sekmeyi geri götürebilir. Adım yalnız geçmişin
     ucu bu sekmeninse tarayıcıya bırakılır; değilse önceki adres YERİNE
     konarak açılır. geri(): 'tamam' | 'yok' (sekmenin ilk sayfası). */
  function gecmisYap() {
    var uc = [], sira = {}, ek = {};
    function no(w) { try { var c = w.navigation && w.navigation.currentEntry; return c && c.index >= 0 ? c.index : null; } catch (e) { return null; } }
    return {
      yaz: function (id) { uc.push(id); if (uc.length > 200) uc.shift(); },
      bak: function (id, w) {
        var n = no(w), o = sira[id];
        if (n == null) return;
        if (o != null && n > o) { for (var i = o; i < n; i++) uc.push(id); ek[id] = 0; }
        else if (o != null && n < o) { while (o-- > n && uc[uc.length - 1] === id) uc.pop(); }
        sira[id] = n;
      },
      sil: function (id) { delete sira[id]; delete ek[id]; uc = uc.filter(function (x) { return x !== id; }); },
      geri: function (id, w, asil) {
        var n = no(w);
        if (n == null) return null;                               /* tarayıcı bildirmiyor: çağıran karar verir */
        this.bak(id, w);
        var hedef = n - 1 - (ek[id] || 0);
        if (hedef < 0) return 'yok';
        if (!ek[id] && (!uc.length || uc[uc.length - 1] === id)) { asil(); return 'tamam'; }
        try { ek[id] = (ek[id] || 0) + 1; w.location.replace(w.navigation.entries()[hedef].url); } catch (e) { return 'yok'; }
        return 'tamam';
      }
    };
  }

  /* ------------------------------------------------------ hazır gruplar */
  function kullanici() { try { var u = window.firebase && firebase.auth && firebase.auth().currentUser; return u && !u.isAnonymous ? u : null; } catch (e) { return null; } }
  /* Hesabın rolü; daha gelmediyse ''. Sayfa açılırken appState'te hesabınki değil 'guest' ya da misafir kabuğunun 'student'ı durur: rol
     sayılmaz, bu cihazdaki son bilgiye bakılır. (25.12.2026: «guest» öğretmen değil sanılınca yenilemede açık sabit sekmeler kapanıyordu.) */
  function rolu(u) {
    var r = '', o = null;
    try { if (typeof appState !== 'undefined' && appState && appState.currentUser !== 'Misafir Öğrenci') r = appState.userRole || ''; } catch (e) { }
    if (r && r !== 'guest') return r;
    try { o = window.KidefRol && KidefRol.onbellekOku ? KidefRol.onbellekOku(u.uid) : null; } catch (e) { }
    if (o && o.rol && o.rol !== 'guest') return o.rol;
    o = yerelAl('kidefDestekDurum');
    return o && o.uid === u.uid && o.rol && o.rol !== 'guest' ? o.rol : '';
  }
  function ogrenciMi() {
    var u = kullanici();
    if (u) return rolu(u) === 'student';
    try { return typeof appState !== 'undefined' && !!appState && appState.userRole === 'student'; } catch (e) { return false; }
  }
  function ogretmenMi() {
    var u = kullanici(), r = u ? rolu(u) : '';
    if (!u) return false;
    return r ? r === 'teacher' || r === 'admin' : null;                    /* null: rol henüz gelmedi */
  }
  /* SINIFLARIM HERKESTE SABİT (Geylani, 26.12.2026: "Sınıflarım sekmesi herkeste sabit olsun ve anasayfada sınıflarım kategorisini
     kaldıralım … Sınıflarım sekmesine basıldığı gibi hızlıca açılsın"). Öğretmende okulu, girişsizde giriş daveti. Öğrencide ve
     Türkçe dışındaki dillerde yoktur (sistem/siniflarim.js, sistem/dil.js kuralı). Hesap daha belli olmadan (BILINDI) bu cihazda en
     son açık olan öğretmene (ONCEKI, sistem/siniflarim.js yazar) sekmeleri cihazdaki kopyadan hemen dizilir. */
  var BILINDI = false, ONCEKI = '';
  try { ONCEKI = localStorage.getItem('kidefOturumAcik') || ''; } catch (e) { }
  function onUid() { return BILINDI ? '' : ONCEKI; }
  /* YALNIZ DESTEKÇİYE (Geylani, 26.12.2026: "giriş yapılmadıkça indirme ve sekme ayarları vs görünmemeli, bunlar sadece destekçi olanlara
     açık olacak"): ayar dişlisi, menüdeki «Uygulamalar» ve uygulamaların indirme düğmeleri html.kd-destekci yokken görünmez (stilKur).
     Destekçi: yönetici, bu dönem ödeyen (kısmi de) ya da referansla ödemiş sayılan öğretmen; kural sistem/hak.js payli() ile aynıdır.
     Sınıf bilgisayarında hep açık: dişli orada uygulamanın kilit ve çıkış sayfasını açar. Kayıtlı ayarlara dokunulmaz. */
  function destekci() {
    var u = kullanici(), uid = u ? u.uid : onUid(), d;
    if ((window.KIDEF_UYGULAMA || {}).tur === 'sinif') return true;
    if (!uid) return false;
    if (u && rolu(u) === 'admin') return true;
    d = yerelAl('kidefDestekDurum');
    if (!d || d.uid !== uid) return false;
    return d.rol === 'admin' || (d.rol === 'teacher' && !!d.sinirsiz && /^(odeme|kismi|referans|yonetici)$/.test(d.sebep) && (!d.bit || d.bit > Date.now()));
  }
  function destekUygula() { document.documentElement.classList.toggle('kd-destekci', destekci()); }
  destekUygula();
  document.addEventListener('kidef:destek', destekUygula);                        /* sistem/hak.js: hesap ya da destek durumu değişti */
  window.addEventListener('storage', function (e) { if (e.key === 'kidefDestekDurum') destekUygula(); });
  function okulGor() {
    if (document.documentElement.getAttribute('data-kd-tr') === '0') return false;
    var u = kullanici(), d;
    if (u) return !/^(student|parent)$/.test(rolu(u));
    try { if (firebase.auth().currentUser) return false; } catch (e) { }            /* kodla giren (anonim) öğrenci */
    d = BILINDI || onUid() ? null : yerelAl('kidefDestekDurum');
    return !(d && d.rol === 'student');
  }
  function grupTemiz(l) {
    return (Array.isArray(l) ? l : []).map(function (g) {
      var s = (g && Array.isArray(g.s) ? g.s : []).map(function (x) {
        var u = x && siteAdresi(x.u);
        return u ? { u: u, ad: String(x.ad || '').slice(0, 60) } : null;
      }).filter(Boolean).slice(0, GRUP_SAYFA);
      return s.length ? { id: String(g.id || yeniId()).slice(0, 20), ad: String(g.ad || '').slice(0, 40) || 'Grup', s: s } : null;
    }).filter(Boolean).slice(0, GRUP_EN);
  }
  function sabitTemiz(l) {                            /* null = hiç seçilmedi → ilk SABIT_ILK yer */
    if (!Array.isArray(l)) return null;
    var gor = {};
    return l.map(function (x) {
      var u = x && siteAdresi(kok(String(x.u || '').replace(/^\//, '')));
      if (!u || gor[u]) return null;
      gor[u] = 1;
      return { u: u, ad: String(x.ad || '').slice(0, 60) };
    }).filter(Boolean).slice(0, SABIT_EN);
  }
  /* SINIF AÇILINCA: { «seviye|sınıf»: { l: [öge…] } }. Öge: 's' sınıf listesi (hep vardır), 'k' kazanım defteri, 'd' defter,
     'kitap/…/index.html' ya da { u, ad } sitenin başka bir sayfası. Sıra = sekmelerin sırası, ilki önde açılır. b, d, k: listeyi
     bilmeyen eski sürüm için aynı seçimin eski yazılışı; l yoksa ondan okunur. */
  var KITAP_OGE = /^kitap\/[\w-]+\/index\.html$/;
  function ogeId(o) { return o.u || o; }
  function kitapKok(u) { var m = /(?:^|\/)(kitap\/[\w-]+)\/(?:index\.html)?(?:[?#]|$)/.exec(u || ''); return m ? m[1] + '/index.html' : ''; }
  function ogeTemiz(o) {
    if (o === 's' || o === 'k' || o === 'd') return o;
    var u = String(o && (o.u || o) || ''), b = kitapKok(u);
    if (b) return b;
    u = u && siteAdresi(kok(u.replace(/^\//, '')));
    if (!u || u.length > 300 || !o.u || /\/(index\.html)?([?#]|$)|\/yenisekme\.html$/.test(u)) return null;
    return defterMi(u) ? 'd' : { u: u, ad: String(o.ad || '').slice(0, 60) };
  }
  function acilisListe(x) {
    var gor = {}, l = (Array.isArray(x.l) ? x.l : [x.k && 'k', 's', x.b, x.d && 'd']).map(ogeTemiz).filter(function (o) { return o && !gor[ogeId(o)] && (gor[ogeId(o)] = 1); });
    if (!gor.s) l.unshift('s');
    while (l.length > ACILIS_EN) l.splice(l[l.length - 1] === 's' ? l.length - 2 : l.length - 1, 1);
    return l;
  }
  function acilisTemiz(v) {
    var y = {};
    if (v && typeof v === 'object') Object.keys(v).slice(0, 80).forEach(function (k) {
      if (!/^[^|]{1,60}\|[^|]{1,60}$/.test(k)) return;
      var l = acilisListe(v[k] || {});
      if (l.length > 1) y[k] = { b: l.filter(function (o) { return KITAP_OGE.test(o); })[0] || '', d: l.indexOf('d') < 0 ? 0 : 1, k: l.indexOf('k') < 0 ? 0 : 1, l: l };
    });
    return y;
  }
  function veriTemiz(v) {
    var k = v && Array.isArray(v.k) ? v.k.filter(function (x) { return typeof x === 'string' && /^[\w-]{1,40}$/.test(x); }).slice(0, 30) : [];
    return { g: grupTemiz(v && v.g), s: sabitTemiz(v && v.s), k: k, a: acilisTemiz(v && v.a), t: tercihTemiz(v && v.t) };
  }
  /* ac: açılışta 'ana' | 'son' (kaldığı yer) | 'g' (acg kimlikli hazır grup) · yer: yeni sekme 'son' | 'yan' · en: en çok sekme ·
     ses: 1 arkadaki sekme susar · kis: 1 kısayollar açık · kl: tahta kilidinin şifresi {t: tuz, h: özet} ·
     e: ekran türüne göre {t: telefon, b: büyük ekran} → {gor: 'acik'|'koyu'|'net', cub: 'kucuk'|'orta'|'buyuk', yz: yazı boyutları ya da null} */
  function tercihTemiz(v) {
    v = v && typeof v === 'object' ? v : {};
    function biri(x, l) { return l.indexOf(x) < 0 ? l[0] : x; }
    function ekran(x) {
      x = x && typeof x === 'object' ? x : {};
      var yz = null;
      if (x.yz && typeof x.yz === 'object') { yz = {}; YAZI.YER.forEach(function (y) { var n = YAZI.boy(x.yz[y[0]]); if (n !== 100) yz[y[0]] = n; }); }
      return { gor: biri(x.gor, ['acik', 'koyu', 'net']), cub: biri(x.cub, ['orta', 'kucuk', 'buyuk']), yz: yz };
    }
    var e = v.e || {}, kl = v.kl;
    return { ac: biri(v.ac, ['ana', 'son', 'g']), acg: String(v.acg || '').slice(0, 20), yer: biri(v.yer, ['son', 'yan']), en: biri(+v.en, [EN_COK, 10, 24]), ses: v.ses === 0 ? 0 : 1, kis: v.kis === 0 ? 0 : 1,
      kl: kl && /^\w{8,40}$/.test(kl.t) && /^[0-9a-f]{64}$/.test(kl.h) ? { t: kl.t, h: kl.h } : null, e: { t: ekran(e.t), b: ekran(e.b) } };
  }
  var GRUP = {
    /* bu cihazdaki kopya: başka hesabınki gösterilmez */
    yerel: function () { var k = yerelAl('kidefSekmeGrup'), u = kullanici(); return veriTemiz(k && (k.uid || '') === (u ? u.uid : onUid()) ? k : null); },
    /* tb: hesaba daha yazılmamış tercih değişikliğinin damgası; yazılana dek (biten) cihazdaki tercih geçerlidir */
    sakla: function (v, biten) {
      var u = kullanici(), uid = u ? u.uid : onUid(), e = yerelAl('kidefSekmeGrup'), tb = e && (e.uid || '') === uid && e.tb !== biten ? e.tb || 0 : 0;
      if (tb) v.t = tercihTemiz(e.t);
      yerelYaz('kidefSekmeGrup', { uid: uid, g: v.g, s: v.s, k: v.k, a: v.a, t: v.t, tb: tb }); GRUP.haber.forEach(function (f) { try { f(v); } catch (e) { } }); return v; },
    haber: [],
    bekleyen: function () { var u = kullanici(), e = yerelAl('kidefSekmeGrup'); return u && e && e.uid === u.uid && e.tb || 0; },
    /* tercih değiştir(t) → t: hemen bu cihazda geçerli olur, hesaba arkadan yazılır. Dönen söz: hesaba yazıldı mı */
    tercih: function (f) {
      var v = GRUP.yerel(), u = kullanici();
      v.t = tercihTemiz(f(v.t) || v.t);
      yerelYaz('kidefSekmeGrup', { uid: u ? u.uid : onUid(), g: v.g, s: v.s, k: v.k, a: v.a, t: v.t, tb: 0 });
      GRUP.sakla(v);
      var k = yerelAl('kidefSekmeGrup'); k.tb = Date.now() + Math.random(); yerelYaz('kidefSekmeGrup', k);
      return GRUP.gonder(900);
    },
    gonder: function (ms) {
      clearTimeout(GRUP.gz);
      return new Promise(function (ol, olma) {
        GRUP.gz = setTimeout(function () { if (kullanici()) GRUP.degistir(function (v) { return v; }).then(ol, olma); else olma(new Error('hesap yok')); }, ms);
      });
    },
    /* sabit sekmeler: yalnız giriş yapmış öğretmende */
    sabitHam: function () {
      var s = GRUP.yerel().s, o = siteAdresi(kok(YER[0][0]));
      if (s && !s.some(function (x) { return x.u === o; })) s.unshift({ u: o, ad: '' });      /* Sınıflarım kaldırılamaz */
      s = s || YER.slice(0, SABIT_ILK).map(function (y) { return { u: siteAdresi(kok(y[0])), ad: '' }; });
      var sb = GRUP.sb, SB = sb ? s.filter(function (x) { return sb.indexOf(x.u) >= 0; }).sort(function (a, b) { return sb.indexOf(a.u) - sb.indexOf(b.u); }) : [];
      return sb ? s.map(function (x) { return sb.indexOf(x.u) >= 0 ? SB.shift() : x; }) : s;
    },
    /* sabitler sürüklendi: yeni sıra (adresler) hemen görünür, hesaba yazılınca kalıcı olur; yazılamazsa eskisine döner */
    sabitSira: function (o) {
      function bit() { if (GRUP.sb === o) GRUP.sb = null; }
      GRUP.sb = o;
      return GRUP.degistir(function (v) { v.s = GRUP.sabitHam(); return v; }).then(bit, function (e) {
        bit(); var v = GRUP.yerel(); GRUP.haber.forEach(function (f) { try { f(v); } catch (x) { } }); throw e;
      });
    },
    sabitOlur: function () { return !!kullanici() && !!ogretmenMi(); },
    /* Sınıflarım sabitse her kuruma bir tane */
    sabitler: function () {
      var K = kurumlar(), o = siteAdresi(kok(YER[0][0])), l = [];
      GRUP.sabitHam().forEach(function (x) {
        l.push(x);
        if (x.u === o && K) K.l.forEach(function (k, i) { if (i) l.push({ u: kurumYolu(k, i), ad: '' }); });
      });
      return l;
    },
    adres: function (u) {
      return 'https://firestore.googleapis.com/v1/projects/' + PROJE + '/databases/(default)/documents/kullanicilar/' + encodeURIComponent(u.uid);
    },
    istek: function (u, ek, sec) {
      return u.getIdToken().then(function (t) {
        sec = sec || {}; sec.headers = { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
        return fetch(GRUP.adres(u) + ek, sec);
      }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
    },
    al: function () {
      var u = kullanici();
      if (!u) return Promise.resolve(GRUP.yerel());
      return GRUP.istek(u, '?mask.fieldPaths=sekmeGrup', { cache: 'no-store' }).then(function (j) {
        var v = j && j.fields && j.fields.sekmeGrup && j.fields.sekmeGrup.stringValue, o = null;
        try { o = JSON.parse(v || 'null'); } catch (e) { }
        if (kullanici() !== u) throw new Error('hesap değişti');
        return GRUP.sakla(veriTemiz(o));
      });
    },
    /* değiştir(v) → yeni {g, s, k}. Önce hesaptaki son hâl okunur: başka cihazda eklenen grup ezilmez. İşler sıraya girer. */
    degistir: function (f) {
      var u = kullanici();
      if (!u) return Promise.resolve(GRUP.sakla(veriTemiz(f(GRUP.yerel()))));
      var is = function () {
        return GRUP.al().then(function (v) {
          var y = veriTemiz(f(v)), tb = GRUP.bekleyen();
          return GRUP.istek(u, '?updateMask.fieldPaths=sekmeGrup&mask.fieldPaths=sekmeGrup&currentDocument.exists=true',
            { method: 'PATCH', body: JSON.stringify({ fields: { sekmeGrup: { stringValue: JSON.stringify(y) } } }) })
            .then(function () { return GRUP.sakla(y, tb); });
        });
      };
      return (GRUP.sira = (GRUP.sira || Promise.resolve()).then(is, is));
    }
  };

  /* YAZI BOYUTLARI (Geylani, 26.12.2026: "sekme ayarlarına, tüm yazı boyutlarını ayarlayabileceğimiz bi kısım ekleyelim"): her yerin
     yüzdesi ayrı, bu cihazda durur (telefonla tahtanın boyu aynı olmaz). html'deki --ks-yz-<yer> değişkenleriyle uygulanır; sınıf ve
     öbür sayfaların çerçevesi tarayıcı yakınlaştırması gibi ölçeklenir (yaziCerceve). Kitap ve defterin kendi yakınlaştırması var, onlara dokunulmaz. */
  var YAZI = {
    YER: [['ana', 'Ana sayfa', 'Kartlar ve başlıklar'], ['sekme', 'Sekme çubuğu', 'Üstteki sekme adları'], ['yeni', 'Yeni sekme (+)', 'Simgelerin altındaki adlar'],
      ['okul', 'Sınıflarım', 'Okul adı ve kapı tabelaları'], ['sinif', 'Sınıf sayfası', 'Öğrenci listesi ve sınıf menüleri'],
      ['sayfa', 'Öbür sayfalar', 'Sözlük, muhadese, oyunlar…'], ['ayar', 'Ayar pencereleri', 'Bu pencere ve okul ayarları']],
    AZ: 70, COK: 160, ADIM: 10, haber: [],
    v: function () {
      var h = yerelAl('kidefYazi') || {}, y = {};
      YAZI.YER.forEach(function (x) { y[x[0]] = YAZI.boy(h[x[0]]); });
      return y;
    },
    boy: function (n) { n = Math.round(+n / YAZI.ADIM) * YAZI.ADIM; return n ? Math.max(YAZI.AZ, Math.min(YAZI.COK, n)) : 100; },
    uygula: function () {
      var v = YAZI.v(), k = document.documentElement.style;
      YAZI.YER.forEach(function (x) { if (v[x[0]] === 100) k.removeProperty('--ks-yz-' + x[0]); else k.setProperty('--ks-yz-' + x[0], v[x[0]] / 100); });
      YAZI.haber.forEach(function (f) { try { f(v); } catch (e) { } });
    },
    yaz: function (v) { yerelYaz('kidefYazi', v); YAZI.uygula(); }
  };
  YAZI.uygula();
  window.addEventListener('storage', function (e) { if (e.key === 'kidefYazi') YAZI.uygula(); });

  var MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
  function ekranTuru() { return window.matchMedia(DAR).matches ? 't' : 'b'; }
  function ncOnce(z) {
    var d = Math.max(0, Math.round((Date.now() - z) / 60000));
    return d < 1 ? kd('ks.simdi', 'Az önce') : d < 60 ? kd('ks.dk', '{n} dakika önce').replace('{n}', d) : d < 1440 ? kd('ks.sa', '{n} saat önce').replace('{n}', Math.round(d / 60)) : kd('ks.gun', '{n} gün önce').replace('{n}', Math.round(d / 1440));
  }

  /* sistem/yenisekme.js: «+» sayfası ve ana sayfadaki kartların listesi; ilk gerektiğinde gelir */
  var YENI_JS = null, YENI_YOL = 'sistem/yenisekme.js?v=0a03f38f';
  function yeniYukle() {
    if (!YENI_JS) YENI_JS = new Promise(function (ol, yok) {
      var s = document.createElement('script');
      s.src = YENI_YOL; s.onload = ol; s.onerror = function () { YENI_JS = null; yok(); };
      document.head.appendChild(s);
    });
    return YENI_JS;
  }
  /* ana sayfanın kategorileri: [{ id, ad, kart: [{ u, ad, ic }] }]. Kumandada ana sayfa bu belgede değildir, dosyasından okunur */
  function kartlar() {
    return yeniYukle().then(function () {
      return $('oyunlar') ? document : fetch('index.html').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, 'text/html'); });
    }).then(function (d) { return window.KidefYeniSekme.kartlar(d); });
  }

  /* ------------------------------------------------------------- çubuk
     B (bağlantı): { liste() → [{id, ad, u, uyku}], etkin() → id, sec(id), kapat(id), yeni() «+», grupAc(sayfalar), gor(liste) → çubuk görünsün mü, ayarlar() → html | '', ayar(ad, deger), serit(açık) } — ilk sekme ana sekmedir, kapanmaz. */
  function cubukKur(B) {
    stilKur();
    var el = document.createElement('div'), imza = '', menu = null, perde = null;
    el.className = 'ks-cubuk'; el.hidden = true;
    el.innerHTML = '<div class="ks-liste" role="tablist"></div><button type="button" class="ks-arti" data-ks="yeni">' + SIM.arti + '</button>' +
      '<div class="ks-dugler"><button type="button" class="ks-dug" data-ks="menu"></button><button type="button" class="ks-dug yen" data-ks="yenile">' + SIM.yenile + '</button><button type="button" class="ks-dug" data-ks="tam"></button></div><button type="button" class="ks-dug cik" data-ks="tam"></button>';      /* çıkış hep en sağda (Geylani, 23.12.2026) */
    document.body.appendChild(el);
    var L = el.firstChild, dArti = el.children[1], dG = el.children[2], dMenu = dG.children[0], dYen = dG.children[1], dTam = dG.children[2], dCik = el.children[3];
    function kilitli() { return !!(B.tercih && B.tercih.kilitli && B.tercih.kilitli()); }
    function kayan() { return getComputedStyle(L).display === 'contents' ? el : L; }      /* telefonda bütün çubuk kayar */
    var SR = null, SR_BIT = 0;                        /* süren sürükleme; bittiği an */
    function ciz() {
      if (SR && SR.on) { SR.ciz = 1; return; }        /* sürüklerken çubuk yeniden dizilmez */
      var l = B.liste(), e = B.etkin(), tam = TAM.acik();
      var ac = B.gor ? B.gor(l) : l.length > 1 || tam;
      var s = JSON.stringify([l.map(function (t) { return [t.id, t.ad, t.u, !!t.uyku, !!t.sabit, !!t.acik, t.snfAd, t.krn || 0, t.bag || '', t.ek || '', !!t.adli, t.don || '']; }), e, tam, ac, ogrenciMi(), kilitli(), !!(B.eski && B.eski())]);
      if (s === imza) return;
      imza = s;
      if (el.hidden === ac) { el.hidden = !ac; if (B.serit) B.serit(ac); }
      var eski = {}, sirada = L.firstChild, SAH = [], A = l.map(function (t, i) {      /* SAH: sekmenin sınıfı (kendisi ya da bağlı olduğu) */
        var a = i ? aile(t) : '';
        SAH[i] = a === 'sinif' ? t : a || !i ? null : defterinSinifi(t, l);
        if (!a && SAH[i]) a = 'defter';
        return a || (i ? obek(t, l) : '');
      });
      var cok = l.filter(function (t, i) { return i && (!t.sabit || t.acik); }).length > YAZILI_EN;
      /* yan yana iki sekme aynı kurumun ailesinden mi */
      var no = l.map(function (t, i) { return A[i] ? A[i] === 'alf' || A[i] === 'vez' ? A[i] : (A[i] === 'defter' ? SAH[i].krn : t.krn) || 0 : -1; });
      var SN = l.map(function (t, i) { return A[i] === 'sinif' && !kazanimMi(t) && !materyalNo(t.u) ? sinifAdi(sinifAl(t)) || t.snfAd || t.ad || '' : ''; });
      function bitisik(i, j) { return !!A[i] && !!A[j] && no[i] === no[j]; }
      [].forEach.call(L.children, function (d) { eski[d.getAttribute('data-id')] = d; });
      l.forEach(function (t, i) {                     /* düğümler korunur: sabit sekmenin büyüyüp küçülmesi canlanır */
        var d = eski[t.id], kucuk = t.sabit && !t.acik && !t.adli, et = t.id === e;
        var ad = i ? (t.ad || kd('ks.aciliyor', 'Açılıyor…')) : kd('nav.anasayfa', 'Ana sayfa');
        delete eski[t.id];
        if (!d) {
          d = document.createElement('div'); d.setAttribute('data-id', t.id);
          d.innerHTML = '<button type="button" class="ks-sec" role="tab" data-ks="sec"></button>' + (i ? '<button type="button" class="ks-kapat" data-ks="kapat">' + SIM.x + '</button>' : '');
          [].forEach.call(d.children, function (b) { b.setAttribute('data-id', t.id); });
        }
        d.className = 'ks-sekme' + (i ? '' : ' ana') + (et ? ' etkin' : '') + (t.uyku ? ' uyku' : '') + (t.sabit ? ' sabit' : '') + (kucuk ? ' kucuk' : '') + (t.adli ? ' adli' : '') +
          (A[i] === 'sinif' ? ' sinif' : A[i] === 'alf' || A[i] === 'vez' ? ' ' + A[i] : '') + (cok && i && !et && !kucuk ? ' yazisiz' : '') + (SN[i] ? ' adlisim' : '') + (bitisik(i, i - 1) || bitisik(i, i + 1) ? ' aile' + (bitisik(i, i - 1) ? '' : ' aile-ilk') + (bitisik(i, i + 1) ? '' : ' aile-son') : '');
        if (no[i] > 1) d.style.setProperty('--ks-cati', kurumRenk(no[i])); else d.style.removeProperty('--ks-cati');
        var b = d.querySelector('.ks-sec'), sim = i ? yerSim(t.u, t.krn) + (SN[i] ? snfSim(SN[i], SN.filter(Boolean)) : '') : '', ic = i ? sim + '<span class="ks-ad" dir="auto">' + kac(ad) + '</span>' : SIM.ev;
        if (b.__ic !== ic) {
          if (b.__ic && i && b.__sim === sim) b.lastChild.textContent = ad; else b.innerHTML = ic;
          b.__ic = ic; b.__sim = sim;
        }
        b.title = ad; b.setAttribute('aria-label', ad); b.setAttribute('aria-selected', et);
        if (i) { d.lastChild.setAttribute('aria-label', kd('ks.kapat', 'Sekmeyi kapat') + ': ' + ad); d.lastChild.tabIndex = kucuk ? -1 : 0; }
        /* kökle gelinen sayfaya dönüş: Muhadese'de ya da Metinlerle Arapça'da bir kelimeden tabloya geçildiyse ok ve o sayfanın simgesi */
        var gl = d.querySelector('.ks-don'), glT = i && et && t.don ? l.filter(function (x) { return x.id === t.don && (!x.sabit || x.acik); })[0] : null;
        if (gl && !glT) gl.remove();
        else if (glT) {
          if (!gl) { gl = document.createElement('button'); gl.type = 'button'; gl.className = 'ks-don'; gl.setAttribute('data-ks', 'don'); d.insertBefore(gl, d.firstChild); }
          if (gl.getAttribute('data-id') !== glT.id) { gl.setAttribute('data-id', glT.id); gl.innerHTML = SIM.geri + yerSim(glT.u, glT.krn); }
          gl.title = kd('ks.don', 'Geri dön') + ': ' + glT.ad; gl.setAttribute('aria-label', gl.title);
        }
        if (sirada === d) sirada = d.nextSibling; else L.insertBefore(d, sirada);
      });
      Object.keys(eski).forEach(function (k) { eski[k].remove(); });
      var ya = kd('ks.yeni', 'Yeni sekme'); dArti.title = ya; dArti.setAttribute('aria-label', ya); dArti.hidden = !B.yeni || ogrenciMi();
      var ym = kd('ks.ayarlar', 'Ayarlar'), yt = kd('th.tam_ekran', 'Tam ekran'), yc = kd('th.tam_cik', 'Tam ekrandan çık');
      var kl = kilitli();
      if (kl) ym = kd('ks.kilit_ac', 'Kilidi aç');
      el.classList.toggle('kilitli', kl);
      if (dMenu.__kl !== kl) { dMenu.__kl = kl; dMenu.innerHTML = kl ? SIM.kilit : SIM.ayar; }
      if (!dTam.firstChild) { dTam.innerHTML = SIM.tam; dCik.innerHTML = SIM.cik; }      /* yalnız simge, yazısız (Geylani, 25.12.2026); adları title ve aria-label'da */
      dMenu.title = ym; dMenu.setAttribute('aria-label', ym);
      var yn = !!(B.eski && B.eski()), yy = yn ? kd('ks.yeni_surum', 'Bu sayfanın yenisi var, yenile') : kd('ks.yenile', 'Siteyi yenile'); dYen.classList.toggle('yenisi', yn); dYen.title = yy; dYen.setAttribute('aria-label', yy); dYen.style.display = B.yenile ? '' : 'none';
      dTam.title = yt; dTam.setAttribute('aria-label', yt);
      dCik.title = yc; dCik.setAttribute('aria-label', yc);
      dCik.style.display = tam ? '' : 'none'; dTam.style.display = tam || !TAM.olur() ? 'none' : '';
      var et2 = L.querySelector('.etkin');
      if (et2 && e !== L.__et) {
        L.__et = e;
        if (et2.classList.contains('ana')) kayan().scrollLeft = 0; else et2.scrollIntoView({ block: 'nearest', inline: 'center' });
        setTimeout(function () { if (L.__et === e && et2.isConnected && !et2.classList.contains('ana')) et2.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 300);      /* büyüme bitince */
      }
    }
    /* yenileme: basınca döner, yeni sayfa açılırken kaldığı yerden sürer, sayfa yüklenince yavaşlayıp durur */
    var sYen = dYen.firstChild;
    function yenileBas() {
      if (dYen.disabled) return;
      dYen.disabled = true;
      try { sessionStorage.setItem('kidefDon', String(DON.basla(sYen))); } catch (e) { }
      function birak() { dYen.disabled = false; DON.bitir(sYen); try { sessionStorage.removeItem('kidefDon'); } catch (e) { } }
      B.yenile().then(function () { setTimeout(birak, 15000); }, function () {      /* sayfa hâlâ buradaysa (yenilemeden vazgeçildi) düğme geri gelir */
        birak(); dYen.classList.add('olmadi'); setTimeout(function () { dYen.classList.remove('olmadi'); }, 3000);
      });
    }
    dYen.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse' && !dYen.disabled && !matchMedia('(prefers-reduced-motion:reduce)').matches) DON.tur(sYen);
    });
    if (B.yenile) try {
      var faz = +sessionStorage.getItem('kidefDon'); sessionStorage.removeItem('kidefDon');
      if (faz && Date.now() - faz < 30000) {
        DON.basla(sYen, faz);
        var dur = function () { setTimeout(function () { if (!dYen.disabled) DON.bitir(sYen); }, 400); };
        if (document.readyState === 'complete') dur(); else window.addEventListener('load', dur);
      }
    } catch (e) { }
    /* sekmeyi tutup yana sürüklemek: farede hemen, dokunmatikte basılı tutunca (kısa kaydırma çubuğu kaydırır). Tutulan parça parmağı
       izler, öbürleri açılıp yer verir; bırakınca B.tasi yeni sırayı işler. Ölçüler ekranda, transform çubuğun kendi yakınlığında (zoom) */
    function srBasla() {
      var plan = B.liste(), dn = {}, z = +getComputedStyle(el).zoom || 1, r = el.getBoundingClientRect().width / document.documentElement.clientWidth, K = kayan();
      plan = tasiPlan(plan, SR.id, !B.sabitOlur || B.sabitOlur());
      if (!plan) { srBit(); return; }
      SR.on = 1; SR.plan = plan; SR.k = Math.abs(r - 1) < .03 ? 1 : r; SR.z = z * SR.k; SR.K = K; SR.sl = K.scrollLeft; SR.yon = getComputedStyle(K).direction === 'rtl' ? -1 : 1;
      [].forEach.call(L.children, function (d) { dn[d.getAttribute('data-id')] = d; });
      SR.P = plan.p.map(function (q) {
        var N = q.map(function (i) { return dn[i]; }).filter(Boolean), a = Infinity, b = -Infinity;
        N.forEach(function (d) { var q = d.getBoundingClientRect(); a = Math.min(a, SR.yon > 0 ? q.left : -q.right); b = Math.max(b, SR.yon > 0 ? q.right : -q.left); });
        return { n: N, a: a, b: b };
      });
      var bu = SR.P[plan.no], yan = SR.P[plan.no + 1], son = SR.P[SR.P.length - 1];
      SR.en = yan ? yan.a - bu.a : bu.a - SR.P[plan.no - 1].a - (SR.P[plan.no - 1].b - SR.P[plan.no - 1].a) + (bu.b - bu.a);      /* boşluğuyla birlikte eni */
      SR.az = SR.P[0].a - bu.a; SR.cok = son.b - bu.b; SR.yeni = plan.no;
      el.classList.add('siralaniyor'); bu.n.forEach(function (d) { d.classList.add('tasinir'); });
      try { el.setPointerCapture(SR.pid); } catch (e) { }
      if (SR.dok) try { navigator.vibrate(15); } catch (e) { }
      SR.raf = requestAnimationFrame(srKay);
      srGit();
    }
    function srGit() {
      var bu = SR.P[SR.plan.no], no = SR.plan.no, f = Math.max(SR.az, Math.min(SR.cok, SR.yon * ((SR.x - SR.x0) * SR.k + (SR.K.scrollLeft - SR.sl) * SR.z))), y = no;
      SR.P.forEach(function (q, i) {
        var orta = (q.a + q.b) / 2, gec = i > no ? bu.b + f > orta : i < no ? bu.a + f < orta : 0;
        if (gec) y += i > no ? 1 : -1;
        if (i !== no) q.n.forEach(function (d) { d.style.transform = gec ? 'translateX(' + (i > no ? -1 : 1) * SR.yon * SR.en / SR.z + 'px)' : ''; });
      });
      bu.n.forEach(function (d) { d.style.transform = 'translateX(' + SR.yon * f / SR.z + 'px)'; });
      SR.yeni = y;
    }
    function srKay() {                                  /* kenara gelince çubuk kendiliğinden kayar */
      if (!SR || !SR.on) return;
      var q = SR.K.getBoundingClientRect(), x = SR.x * SR.k, h = x < q.left + 64 ? -1 : x > q.right - 48 ? 1 : 0, o = SR.K.scrollLeft;
      if (h && Math.abs(SR.x - SR.x0) > 6) { SR.K.scrollLeft += h * 7; if (SR.K.scrollLeft !== o) srGit(); }
      SR.raf = requestAnimationFrame(srKay);
    }
    function srOynat(e) {
      if (!SR || e.pointerId !== SR.pid) return;
      SR.x = e.clientX;
      var m = Math.abs(e.clientX - SR.x0), n = Math.abs(e.clientY - SR.y0);
      if (SR.on) { if (m > 6) SR.oynadi = 1; srGit(); }
      else if (SR.dok) { if (m + n > 10) srBit(); }     /* basılı tutmadan kaydırdı */
      else if (m > 6) { SR.oynadi = 1; srBasla(); }
    }
    function srBirak(e) { if (SR && e.pointerId === SR.pid) srBit(e.type === 'pointerup'); }
    function srBit(tamam) {
      var s = SR;
      if (!s) return;
      SR = null; clearTimeout(s.bek); cancelAnimationFrame(s.raf);
      ['pointermove', 'pointerup', 'pointercancel'].forEach(function (t, i) { document.removeEventListener(t, i ? srBirak : srOynat); });
      if (!s.on) return;
      if (s.oynadi) SR_BIT = Date.now();
      el.classList.remove('siralaniyor');
      s.P.forEach(function (q) { q.n.forEach(function (d) { d.style.transform = ''; d.classList.remove('tasinir'); }); });
      if (tamam && s.yeni !== s.plan.no && !kilitli()) {
        var Y = s.plan.p.map(function (q, i) { return i; }); Y.splice(s.yeni, 0, Y.splice(s.plan.no, 1)[0]);
        B.tasi(s.plan, Y);
      }
      imza = ''; ciz();
    }
    el.addEventListener('pointerdown', function (e) {
      var d = e.target.closest && e.target.closest('.ks-sekme');
      if (SR && SR.on) return;                          /* ikinci parmak */
      srBit();
      if (!B.tasi || !d || e.button || d.classList.contains('ana') || e.target.closest('.ks-kapat,.ks-don') || kilitli()) return;
      SR = { id: d.getAttribute('data-id'), pid: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, dok: e.pointerType !== 'mouse' };
      document.addEventListener('pointermove', srOynat); document.addEventListener('pointerup', srBirak); document.addEventListener('pointercancel', srBirak);
      if (SR.dok) SR.bek = setTimeout(srBasla, 350);
    });
    el.addEventListener('touchmove', function (e) { if (SR && SR.on && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('contextmenu', function (e) { if (SR && SR.dok) e.preventDefault(); });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('click', function (e) {
      if (Date.now() - SR_BIT < 250) return;            /* sürükleyip bırakmak tıklama değildir */
      var b = e.target.closest ? e.target.closest('[data-ks]') : null;
      if (!b) return;
      var is = b.getAttribute('data-ks'), id = b.getAttribute('data-id');
      if (is === 'sec' || is === 'don') B.sec(id);
      else if (is === 'kapat') B.kapat(id);
      else if (is === 'yeni') B.yeni();
      else if (is === 'tam') TAM.degistir();
      else if (is === 'yenile') yenileBas();
      else if (is === 'menu') { if (menu) menuKapat(); else menuAc(); }
    });
    /* çok sekmede çubuk yana kayar: parmakla, dokunmatik yüzeyle, fare tekerleğiyle */
    el.addEventListener('wheel', function (e) {
      var K = kayan();
      if (!K.contains(e.target) || K.scrollWidth <= K.clientWidth || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault(); K.scrollLeft += (e.deltaMode ? e.deltaY * 24 : e.deltaY) * (getComputedStyle(K).direction === 'rtl' ? -1 : 1);
    }, { passive: false });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (t) { document.addEventListener(t, ciz); });
    document.addEventListener('kidef:dil', function () { imza = ''; ciz(); });

    /* --- menü: hazır gruplar + ayarlar */
    function acikSayfalar() {
      return B.liste().slice(1).filter(function (t) { return !(t.sabit && !t.acik) && !/(^|\/)yenisekme\.html(?!\?g=)/.test(t.u); }).map(function (t) { return { u: siteAdresi(t.u), ad: t.ad || '' }; }).filter(function (x) { return x.u; });
    }
    /* GRUPTA UYGULAMA SEÇİMİ (Geylani, 25.12.2026: "hazır sekme gruplarında uygulamalar seçilebilsin"): sayfayı açmadan, bilinen
       yerlerden (YER) işaretlenir. Yalnız grubun sayfalarını değiştirir; sabit sekmelere dokunmaz. s: seçili sayfalar, ek: listede ayrıca görünecekler */
    var gAcik = '';                                   /* seçimi açık duran grup */
    function secimHtml(s, ek) {
      var l = YER.map(function (y) { return { u: siteAdresi(kok(y[0])), ad: yerAd(y) }; });
      (ek || []).concat(s).forEach(function (x) { if (!l.some(function (y) { return y.u === x.u; })) l.push(x); });
      return l.map(function (x) {
        return '<button type="button" class="ks-yer" data-km="uyg" data-u="' + kac(x.u) + '" data-ad="' + kac(x.ad) + '" aria-pressed="' + s.some(function (y) { return y.u === x.u; }) + '">' + yerSim(x.u) + '<span dir="auto">' + kac(x.ad || x.u.replace(/^.*\/|\.html.*$/g, '')) + '</span></button>';
      }).join('');
    }
    function secimDegis(s, x, sec) { s = s.filter(function (y) { return y.u !== x.u; }); return sec ? s.concat([x]) : s; }
    function grupHtml(l) {
      if (!l.length) return '<p>' + kac(kd('ks.grup_yok', 'Henüz grup yok. Derste kullanacağın sayfaları aç ya da aşağıdan uygulama seç, sonra bir adla kaydet.')) + '</p>';
      return l.map(function (g) {
        var ne = g.s.map(function (x) { return x.ad || x.u.replace(/^.*\/|\.html.*$/g, ''); }).join(' · ');
        return '<div class="ks-grup" data-g="' + kac(g.id) + '"><button type="button" class="ks-gac" data-km="ac">' + SIM.grup + '<span><b dir="auto">' + kac(g.ad) + '</b><small dir="auto">' + kac(ne) + '</small></span></button>' +
          '<button type="button" class="ks-gk" data-km="uygac" aria-expanded="' + (g.id === gAcik) + '" title="' + kac(kd('ks.uyg', 'Uygulama seç')) + '" aria-label="' + kac(kd('ks.uyg', 'Uygulama seç') + ': ' + g.ad) + '">' + SIM.kareler + '</button>' +
          '<button type="button" class="ks-gk" data-km="guncelle" title="' + kac(kd('ks.guncelle', 'Açık sekmelerle değiştir')) + '" aria-label="' + kac(kd('ks.guncelle', 'Açık sekmelerle değiştir') + ': ' + g.ad) + '">' + SIM.yenile + '</button>' +
          '<button type="button" class="ks-gk" data-km="sil" title="' + kac(kd('g.sil', 'Sil')) + '" aria-label="' + kac(kd('g.sil', 'Sil') + ': ' + g.ad) + '">' + SIM.sil + '</button></div>' +
          (g.id === gAcik ? '<div class="ks-yerler" data-g="' + kac(g.id) + '">' + secimHtml(g.s) + '</div>' : '');
      }).join('');
    }
    /* SINIF AÇILINCA (Geylani, 25.12.2026: "bir sınıf açılınca o sınıfın istenen kitabı ve defterinin de otomotik açılmasını sağlayabilecek
       bi kayıt ayarı olsun"): her sınıf için kitap seçimi ve defter düğmesi. Önce sınıfın kendi seviyesinin kitapları. */
    function siniflar() {
      var v = okulVeri(), K = kurumlar(), l = [];
      if (!v) return l;
      Object.keys(v.levels).forEach(function (s) {
        var L = v.levels[s] || {}, C = L.classes || {}, kr = K && K.l[(K.s[s] || 0) - 1];
        Object.keys(C).forEach(function (c) {
          var ad = String((C[c] && C[c].name) || '').trim(), no = 0;
          try { no = window.llSinifSeviyeNo ? window.llSinifSeviyeNo(L, C[c]) : 0; } catch (e) { }
          no = no || +((/\d+/.exec(L.name || '') || /\d+/.exec(ad) || [0])[0]);
          l.push({ k: s + '|' + c, no: no, kr: kr ? kr.ad : '', ad: /\d/.test(ad) || !L.name ? ad : L.name + ' ' + ad, say: ((C[c] || {}).students || []).length, d: (C[c] || {}).defter || {} });
        });
      });
      return l.sort(function (a, b) { return a.kr.localeCompare(b.kr, 'tr') || a.no - b.no || a.ad.localeCompare(b.ad, 'tr', { numeric: true }); });
    }
    /* SIRA VE SAYFA SEÇİMİ (Geylani, 26.12.2026: "tek sütun olarak çok satırlı … sıralama da değiştirilebilir … kategoriler ve sekme
       menüsündekilerden istediğini istediği sıraya ekleyebilsin, basılı tutup sırayı değiştirebilsin"): her satır bir sekme. */
    var KART = [];                                    /* ana sayfanın kategorileri (kartlar()) */
    function kitapAdi(u) { var k = KITAP.filter(function (x) { return u === 'kitap/' + x[0] + '/index.html'; })[0]; return k ? [k[3] || k[1], k[2]].filter(Boolean).join(' · ') : kd('ks.kitap', 'Kitap'); }
    /* ögenin satırda ve seçicide görünen hâli; x: sınıf (siniflar), H: bu haftanın numarası */
    function ogeBilgi(o, x, H) {
      if (o === 's') return { ad: kd('ks.ac_liste', 'Sınıf listesi'), alt: kd('ks.ac_ogr', '{n} öğrenci').replace('{n}', x.say) + ' · ' + kd('ks.ac_hep', 'hep açılır'), sim: svg(SIM_SINIF) };
      if (o === 'k') return { ad: kd('ks.kazanim_d', 'Kazanım defteri'), sim: svg(SIM_KAZANIM), alt: (H && x.d ? x.d[H] && x.d[H].c ? kd('ks.ac_yazildi', '{n}. hafta yazıldı') : kd('ks.ac_yazilmadi', '{n}. hafta yazılmadı') : kd('ks.ac_cikti', 'haftalık öğrenme çıktıları')).replace('{n}', H) };
      if (o === 'd') return { ad: yerAd(YER[3]), alt: kd('ks.ac_defter', 'sınıfın yazı defteri'), sim: svg(YER[3][3]) };
      if (!o.u) return { ad: kitapAdi(o), alt: kd('ks.ac_dk', 'ders kitabı'), sim: yerSim('/kitap/') };
      var y = yerBul(o.u), z = null;
      if (y) return { ad: yerAd(y), alt: kd('ks.ac_sm', 'sekme menüsü'), sim: svg(y[3]) };
      KART.forEach(function (b) { b.kart.forEach(function (c) { if (!z && siteAdresi(kok(c.u)) === o.u) z = { ad: c.ad, alt: b.ad, sim: c.ic }; }); if (!z && siteAdresi(kok('yenisekme.html?g=' + b.id)) === o.u) z = { ad: b.ad, alt: kd('ks.ac_kat', 'bütün kategori'), sim: SIM.kareler }; });
      return z || { ad: o.ad || o.u.replace(/^.*\/|\.html.*$/g, ''), alt: '', sim: yerSim(o.u) };
    }
    function acListe(a, k) { return a[k] ? a[k].l : ['s']; }
    function acVar(l, o) { return l.some(function (y) { return ogeId(y) === ogeId(o); }); }
    /* yeni öge: kazanım en başa (öğretmen önce onu yazar), kitap sondaki defterin önüne, öbürleri sona; sonra istenen yere sürüklenir */
    function acEkle(l, o) {
      if (acVar(l, o) || l.length >= ACILIS_EN) return l;
      l = l.slice();
      l.splice(o === 'k' ? 0 : KITAP_OGE.test(o) && l[l.length - 1] === 'd' ? l.length - 1 : l.length, 0, o);
      return l;
    }
    function haftaNo() { try { return window.KidefSinifDefteri.buHafta() || 0; } catch (e) { return 0; } }      /* hesap/sinifdefteri.js; tatilde ve kumandada 0 */
    function cip(km, o, ad, ek) { return '<button type="button" data-km="' + km + '" data-o="' + kac(o) + '"' + (ek || '') + '>' + kac(ad) + '</button>'; }
    /* acik(sınıf, sıra) → kartı açık mı */
    function acilisHtml(a, acik) {
      var S = siniflar(), H = haftaNo();
      return '<div class="ks-acl">' + (S.length > 1 ? tumHtml(a, S) : '') + S.map(function (x, no) {
        var L = acListe(a, x.k), kb = kendiKitabi(x), son = L.length - 1;
        return '<details class="ks-ac" data-c="' + kac(x.k) + '"' + (acik(x, no, S.length) ? ' open' : '') + '><summary><b dir="auto">' + kac(x.ad) + (x.kr ? '<small>' + kac(x.kr) + '</small>' : '') + '</b><em>' + kac(kd('ks.ac_sek', '{n} sekme').replace('{n}', L.length)) + '</em>' + SIM.asagi + '</summary><div class="ks-acd"><div class="ks-acs">' +
          L.map(function (o, i) {
            var b = ogeBilgi(o, x, H);
            return '<div class="ks-sira" data-o="' + kac(ogeId(o)) + '"><button type="button" class="ks-tut" aria-label="' + kac(b.ad + ', ' + (i + 1) + '/' + (son + 1) + ': ' + kd('ks.ac_tut', 'sırasını değiştirmek için sürükle ya da yukarı aşağı ok tuşlarına bas')) + '">' + SIM.tut + '</button><i aria-hidden="true">' + b.sim + '</i>' +
              '<span class="ks-acn" dir="auto">' + kac(b.ad) + (b.alt ? '<small>' + kac(b.alt) + '</small>' : '') + '</span>' + (i ? '' : '<span class="ks-ond">' + kac(kd('ks.ac_onde', 'önde açılır')) + '</span>') +
              (o === 's' ? '' : '<button type="button" class="ks-gk" data-km="accik" title="' + kac(kd('ks.ac_cikar', 'Çıkar')) + '" aria-label="' + kac(x.ad + ', ' + b.ad + ': ' + kd('ks.ac_cikar', 'Çıkar')) + '">' + SIM.x + '</button>') + '</div>';
          }).join('') + '</div><div class="ks-acf">' +
          (L.length < ACILIS_EN ? '<button type="button" class="ana" data-km="acsec">' + SIM.arti + kac(kd('ks.ac_ekle', 'Sayfa ekle')) + '</button>' +
            (acVar(L, 'k') ? '' : cip('acekle', 'k', '+ ' + kd('ks.kazanim', 'Kazanım'))) + (!kb || L.some(function (o) { return KITAP_OGE.test(o); }) ? '' : cip('acekle', kb, '+ ' + kd('ks.kitap', 'Kitap'))) + (acVar(L, 'd') ? '' : cip('acekle', 'd', '+ ' + yerAd(YER[3])))
            : '<p>' + kac(kd('ks.ac_dolu', 'Bir sınıfla en çok {n} sekme açılır. Yenisi için birini çıkar.').replace('{n}', ACILIS_EN)) + '</p>') +
          (S.length > 1 && L.length > 1 ? cip('ackopya', '', kd('ks.ac_kopya', 'Bütün sınıflara uygula')) : '') + '</div></div></details>';
      }).join('') + '</div>';
    }
    function tumHtml(a, S) {
      function hep(f) { return S.every(function (x) { var o = f(x); return !o || acVar(acListe(a, x.k), o); }); }
      return '<div class="ks-ac tum"><b>' + kac(kd('ks.ac_tum', 'Bütün sınıflar')) + '<small>' + kac(kd('ks.ac_say', '{n} sınıf').replace('{n}', S.length) + ' · ' + kd('ks.ac_tek', 'tek dokunuşla hepsi')) + '</small></b><div class="ks-acf">' +
        [['k', kd('ks.kazanim_d', 'Kazanım defteri')], ['kendi', kd('ks.ac_kendi', 'Her sınıfa kendi kitabı')], ['d', yerAd(YER[3])]].map(function (m) { return cip('actum', m[0], m[1], ' aria-pressed="' + hep(function (x) { return m[0] === 'kendi' ? kendiKitabi(x) : m[0]; }) + '"'); }).join('') + '</div></div>';
    }
    /* sayfa seçici: x sınıfı için dokunulan eklenir, yeniden dokunulan çıkar */
    function secHtml(a, x) {
      var L = acListe(a, x.k), H = haftaNo(), gor = {}, G = [
        [kd('ks.ac_g1', 'Sınıfın kendi sayfaları'), ['k'].concat(KITAP.filter(function (k) { return parseInt(k[1], 10) === x.no; }).map(kitapU), ['d'])],
        [kd('ks.ac_g2', 'Sekme menüsü'), YER.filter(function (y) { return y !== YER[0] && y !== YER[3]; }).map(function (y) { return { u: siteAdresi(kok(y[0])), ad: '' }; })]
      ].concat(KART.map(function (b) {
        return [b.ad, [{ u: siteAdresi(kok('yenisekme.html?g=' + b.id)), ad: b.ad }].concat(b.kart.map(function (c) { return { u: c.u, ad: c.ad }; }))];
      }), [[kd('ks.ac_g3', 'Öbür kitaplar'), KITAP.map(kitapU)]]);
      function kitapU(k) { return 'kitap/' + k[0] + '/index.html'; }
      return '<div class="ks-asec" data-c="' + kac(x.k) + '"><div class="ks-asu"><b dir="auto">' + kac(kd('ks.ac_ne', '{ad} ile ne açılsın?').replace('{ad}', x.ad)) + '<small aria-live="polite"></small></b><button type="button" data-km="acgeri">' + kac(kd('ks.ac_tamam', 'Tamam')) + '</button>' +
        '<input type="search" autocomplete="off" placeholder="' + kac(kd('ks.ac_ara', 'Ara: oyun, kitap, sayfa')) + '" aria-label="' + kac(kd('ks.ac_ara', 'Ara: oyun, kitap, sayfa')) + '"></div>' +
        G.map(function (g) {
          var h = g[1].map(ogeTemiz).filter(function (o) { return o && !gor[ogeId(o)] && (gor[ogeId(o)] = 1); }).map(function (o) {
            var b = ogeBilgi(o, x, H);
            return '<button type="button" class="ks-yer" data-km="acsay" data-o="' + kac(ogeId(o)) + '" data-ad="' + kac(o.ad || '') + '">' + b.sim + '<span dir="auto">' + kac(b.ad) + (o.u ? b.alt === g[0] || yerBul(o.u) ? '' : '<small>' + kac(b.alt) + '</small>' : '<small>' + kac(b.alt) + '</small>') + '</span></button>';
          }).join('');
          return h ? '<section><h4 dir="auto">' + kac(g[0]) + '</h4><div class="ks-yerler">' + h + '</div></section>' : '';
        }).join('') + '</div>';
    }
    /* sınıfın kendi kitabı: listede o düzeyin ilk kitabı */
    function kendiKitabi(x) { var k = KITAP.filter(function (k) { return parseInt(k[1], 10) === x.no; })[0]; return k ? 'kitap/' + k[0] + '/index.html' : ''; }
    function menuAc() {
      if (menu || !destekci()) return;
      if (kilitli()) { B.tercih.kilitSor(); return; }
      var ogr = ogrenciMi(), liste = GRUP.yerel().g, ogt = !ogr && ogretmenMi();
      document.documentElement.style.setProperty('--ks-m', (el.hidden ? 0 : YUK) + 'px');
      perde = document.createElement('div'); perde.className = 'ks-perde'; perde.addEventListener('click', menuKapat);
      menu = document.createElement('div'); menu.className = 'ks-menu'; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', kd('ks.ayarlar', 'Ayarlar'));
      var acik = acikSayfalar(), YENI = acik.slice(), bekler = 0; gAcik = '';      /* YENI: kaydedilecek yeni grubun sayfaları; açık sekmeler baştan seçili */
      /* bölüm: aynı renkte başlık ve altındakiler; aynı anda biri açık durur */
      var TER = B.tercih && !ogr ? B.tercih : null, EKR = ekranTuru(), HEP = TER && !TER.az;      /* az: kumanda ve tahta kabuğu, yalnız orada işleyen ayarlar (yeni sekme, sınır, ses) */
      function obekAd(ad, ic) { return TER && ic ? '<h4 class="ks-obek" dir="auto">' + kac(ad) + '</h4>' + ic : ic; }
      function bolum(ad, r, t, sim, baslik, govde, acik) {
        return '<details class="ks-b" data-b="' + ad + '" style="--r:' + r + ';--t:' + t + '"' + (acik ? ' open' : '') + '><summary>' + sim + '<span dir="auto">' + kac(baslik) + (TER ? '<small data-alt="' + ad + '"></small>' : '') + '</span>' + SIM.asagi + '</summary><div class="ks-bg">' + govde + '</div></details>';
      }
      var yaziYer = YAZI.YER.filter(function (x) { return B.yazi ? B.yazi(x[0]) : /^(sekme|yeni|ayar)$/.test(x[0]); });
      /* yazı boyutu hep en üstte − / + olarak durur, yer yer ayarlananlar altındaki satırda açılır (Geylani, 29.12.2026) */
      function yaziSatir(x) {
        var ad = kd('ks.yz_' + x[0], x[1]), h = x[0] === 'hep';
        return '<div class="ks-yz' + (h ? ' hep' : '') + '" data-yz="' + x[0] + '">' + (h ? SIM.yazi : '') + '<span dir="auto">' + kac(ad) + (x[2] ? '<small>' + kac(kd('ks.yz_' + x[0] + '_ac', x[2])) + '</small>' : '') + '</span>' +
          '<button type="button" data-km="yazi" data-y="-1" aria-label="' + kac(ad + ': ' + kd('ks.kucult', 'küçült')) + '">' + svg('<path d="M5 12h14"/>') + '</button><b aria-live="polite"></b>' +
          '<button type="button" data-km="yazi" data-y="1" aria-label="' + kac(ad + ': ' + kd('ks.buyut', 'büyüt')) + '">' + SIM.arti + '</button></div>';
      }
      function yaziHtml() {
        return '<div class="ks-yzk" style="--r:#B0225F;--t:#FCE6EF">' + yaziSatir(['hep', 'Yazı boyutu', '']) +
          bolum('yazi', '#B0225F', '#FCE6EF', '', kd('ks.yazi_ayr', 'Ayrıntılı: her yeri ayrı ayarla'), '<p>' + kac(kd('ks.yazi_ac', 'Değişiklik hemen görünür. Telefonun ve büyük ekranın boyu ayrı tutulur. Kitap ve defter kendi içinde yakınlaşır.')) + '</p>' +
            yaziYer.map(yaziSatir).join('') + '<button type="button" class="ks-satir" data-km="yaziasil">' + SIM.yenile + kac(kd('ks.yazi_asil', 'Hepsini sitenin kendi boyuna döndür')) + '</button>') + '</div>';
      }
      /* --- tarayıcı özellikleri: her satırın altında şu anki seçim yazar, seçenekler tam cümledir */
      function secenek(a, v, sim, ad, ac) {
        return '<button type="button" class="ks-yer" data-km="ter" data-a="' + a + '" data-v="' + kac(v) + '" aria-pressed="false">' + sim + '<span dir="auto">' + kac(ad) + (ac ? '<small>' + kac(ac) + '</small>' : '') + '</span>' + svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>').replace('<svg', '<svg class="ks-tik"') + '</button>';
      }
      function kapananBolum() { return bolum('kapanan', '#9A3B12', '#FDE9DF', SIM.donus, kd('ks.kapanan', 'Son kapattığım sayfalar'), '<div data-kapanan></div>'); }
      function kilitBolum() {
        return bolum('kilit', '#23405E', '#E3EAF2', SIM.kilit, kd('ks.kilit', 'Tahta kilidi'), '<p>' + kac(kd('ks.kilit_acik', 'Tahtayı öğrenciye bırakırken kilitle. Kilitliyken sekmeler kapanmaz, ayarlar değişmez; sayfalar arasında geçilir. Açmak için 4 rakamlı şifreni girersin.')) + '</p>' +
          '<button type="button" class="ks-buyuk" data-km="kilitle">' + SIM.kilit + '<span>' + kac(kd('ks.kilitle', 'Şimdi kilitle')) + '</span></button>' +
          (TER.sifreVar() ? '<button type="button" class="ks-buyuk ince" data-km="sifre">' + kac(kd('ks.sifre', 'Şifreyi değiştir')) + '</button>' : ''));
      }
      function davranisBolum() {
        return bolum('davranis', '#7A5A00', '#FBF2D3', SIM.sekmeler, kd('ks.davranis', 'Yeni sekme, sınır ve ses'),
          '<h5>' + kac(kd('ks.dv_yer', 'Yeni sekme nerede açılsın?')) + '</h5><div class="ks-secim">' + secenek('yer', 'son', '', kd('ks.dv_son', 'En sonda')) + secenek('yer', 'yan', '', kd('ks.dv_yan', 'Baktığım sekmenin yanında')) + '</div>' +
          '<h5>' + kac(kd('ks.dv_en', 'En çok kaç sekme açık kalsın?')) + '</h5><p>' + kac(kd('ks.dv_en_ac', 'Sınır dolunca en uzun süredir bakmadığın sekme kapanır.')) + '</p><div class="ks-secim uc">' + [10, 16, 24].map(function (n) { return secenek('en', n, '', String(n)); }).join('') + '</div>' +
          '<h5>' + kac(kd('ks.dv_ses', 'Başka sekmeye geçince ses ve video')) + '</h5><div class="ks-secim">' + secenek('ses', 1, '', kd('ks.dv_sus', 'Sussun')) + secenek('ses', 0, '', kd('ks.dv_cal', 'Çalmaya devam etsin')) + '</div>');
      }
      function kisayolBolum() {
        if (!window.matchMedia('(any-pointer:fine)').matches) return '';                    /* klavyesiz telefon ve tablet */
        var alt = MAC ? 'Option' : 'Alt', l = [['1 … 9', kd('ks.ks_no', 'O sıradaki sekmeye geç (1: ana sayfa)')], ['→  ←', kd('ks.ks_ok', 'Sonraki ya da önceki sekme')], ['K', kd('ks.ks_k', 'Sekmeyi kapat')], ['G', kd('ks.ks_g', 'Kapattığını geri aç')], ['Y', kd('ks.ks_y', 'Yeni sekme')]];
        return bolum('kisayol', '#4B4FA8', '#E9EAFA', SIM.tus, kd('ks.kisayol', 'Klavye kısayolları'), '<p>' + kac(kd('ks.ks_ac', '{t} tuşunu basılı tutup yanındaki tuşa bas.').replace('{t}', alt)) + '</p><div class="ks-kisa">' +
          l.map(function (x) { return '<kbd dir="ltr">' + alt + ' + ' + x[0] + '</kbd><span dir="auto">' + kac(x[1]) + '</span>'; }).join('') + '</div><div class="ks-secim">' + secenek('kis', 1, '', kd('ks.ks_1', 'Kısayollar açık')) + secenek('kis', 0, '', kd('ks.ks_0', 'Kısayollar kapalı')) + '</div>');
      }
      function gorunumBolum() {
        return bolum('gorunum', '#8A2C86', '#F8E6F7', SIM.net, kd('ks.gorunum', 'Renk ve sekme boyu'),
          '<h5>' + kac(kd('ks.gr_renk', 'Sitenin rengi')) + '</h5><div class="ks-secim">' + secenek('gor', 'acik', SIM.gunes, kd('ks.gr_acik', 'Aydınlık'), kd('ks.gr_acik_ac', 'Sitenin kendi rengi')) + secenek('gor', 'koyu', SIM.ay, kd('ks.gr_koyu', 'Karanlık'), kd('ks.gr_koyu_ac', 'Gözü yormaz; kitap, defter ve vezin tablosu beyaz kalır')) + secenek('gor', 'net', SIM.net, kd('ks.gr_net', 'Çok belirgin'), kd('ks.gr_net_ac', 'Soluk tahtada yazılar koyulaşır')) + '</div>' +
          '<h5>' + kac(kd('ks.gr_boy', 'Sekmelerin boyu')) + '</h5><div class="ks-secim uc">' + secenek('cub', 'kucuk', '', kd('ks.gr_kucuk', 'Küçük')) + secenek('cub', 'orta', '', kd('ks.gr_orta', 'Orta')) + secenek('cub', 'buyuk', '', kd('ks.gr_buyuk', 'Büyük')) + '</div>');
      }
      function tercihCiz() {
        if (!TER || !menu) return;
        var t = GRUP.yerel().t, e = t.e[EKR], K = HEP ? TER.kapananlar() : [], g = liste.filter(function (x) { return x.id === t.acg; })[0], ac = t.ac === 'g' && !g ? 'ana' : t.ac;
        var sc = menu.querySelector('[data-sc=site]'), od = sc && sc.contains(document.activeElement) && document.activeElement.getAttribute('data-v');
        if (sc) sc.innerHTML = secenek('ac', 'ana', SIM.ev, kd('ks.st_ana', 'Ana sayfa')) + secenek('ac', 'son', SIM.donus, kd('ks.st_son', 'Kaldığım yer'), kd('ks.st_son_ac', 'En son açık bıraktığım sekmeler')) +
          liste.map(function (x) { return secenek('ac', 'g:' + x.id, SIM.grup, x.ad, x.s.map(function (y) { return sabitAd(y) || y.ad; }).join(', ')); }).join('') + (liste.length ? '' : '<p style="margin:4px 2px 0">' + kac(kd('ks.st_grup', 'Hazır sekme grubu kurarsan burada onu da seçebilirsin.')) + '</p>');
        var v = { ac: ac === 'g' ? 'g:' + g.id : ac, yer: t.yer, en: t.en, ses: t.ses, kis: t.kis, gor: e.gor, cub: e.cub };
        [].forEach.call(menu.querySelectorAll('[data-km=ter]'), function (b) { b.setAttribute('aria-pressed', String(v[b.getAttribute('data-a')]) === b.getAttribute('data-v')); if (od && b.getAttribute('data-v') === od) b.focus({ preventScroll: true }); });
        if (HEP) menu.querySelector('[data-kapanan]').innerHTML = K.length ? K.map(function (x, i) {
          return '<div class="ks-grup"><button type="button" class="ks-gac" data-km="geriac" data-i="' + i + '">' + yerSim(x.u) + '<span><b dir="auto">' + kac(x.ad) + '</b><small>' + kac(ncOnce(x.z)) + '</small></span></button></div>';
        }).join('') : '<p style="margin:0">' + kac(kd('ks.kp_yok', 'Henüz kapattığın sayfa yok.')) + '</p>';
        function sectigi(a) { var b = [].filter.call(menu.querySelectorAll('[data-km=ter][data-a=' + a + '][aria-pressed=true]'), Boolean)[0], s = b && b.querySelector('span'); return s ? s.firstChild.textContent : ''; }
        var A = { grup: liste.length ? kd('ks.al_grup', '{n} grup var').replace('{n}', liste.length) : kd('ks.al_grupyok', 'Birkaç sayfayı tek dokunuşla aç'), kapanan: K.length ? K[0].ad : kd('ks.al_kpyok', 'Yanlışlıkla kapatırsan buradan geri aç'), kilit: kd('ks.al_kilit', 'Öğrenci sekme kapatamasın'),
          site: sectigi('ac'), acilis: kd('ks.al_sinif', 'Sınıfa basınca açılacak sayfalar'), davranis: kd('ks.al_en', 'En çok {n} sekme').replace('{n}', t.en) + ' · ' + (t.ses ? kd('ks.al_sus', 'arkadaki ses susar') : kd('ks.al_cal', 'arkadaki ses çalar')), sabit: kd('ks.al_sabit', 'Üstte hep duran simgeler'),
          kisayol: sectigi('kis'), gorunum: sectigi('gor') + ' · ' + sectigi('cub'), duzen: kd('ks.al_duzen', 'Kategorilerin sırası'), ekran: '' };
        [].forEach.call(menu.querySelectorAll('[data-alt]'), function (s) { s.textContent = A[s.getAttribute('data-alt')] || ''; });
      }
      function tercihYaz(f) {
        if (hata) hata.textContent = '';
        var bu = menu;
        GRUP.tercih(f).catch(function () { if (menu === bu && hata) hata.textContent = kd('ks.beklet', 'Bu cihazda kaydedildi. İnternet gelince hesabına da yazılacak.'); });
        tercihCiz();
      }
      menu.innerHTML = '<div class="ks-ust"><b dir="auto">' + kac(kd('ks.ayarlar', 'Ayarlar')) + '</b><button type="button" data-km="kapat" title="' + kac(kd('g.kapat', 'Kapat')) + '" aria-label="' + kac(kd('g.kapat', 'Kapat')) + '">' + SIM.x + '</button></div>' +
        yaziHtml() + '<p class="ks-hata" role="alert"></p>' +
        obekAd(kd('ks.ob_sik', 'Sık kullanılanlar'), (ogr ? '' : bolum('grup', '#0B6E5A', '#E1F4EE', SIM.grup, kd('ks.baslik', 'Hazır sekme grupları'), '<div data-kb="liste">' + grupHtml(liste) + '</div>' +
          '<form class="ks-kaydet"><input type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="' + kac(kd('ks.ornek', 'Grup adı, ör. 8-A Salı')) + '" aria-label="' + kac(kd('ks.grup_ad', 'Grup adı')) + '">' +
            '<button type="submit">' + kac(kd('ks.kaydet', 'Kaydet')) + '</button></form>' +
          '<details class="ks-yeni"><summary>' + SIM.kareler + '<span></span>' + SIM.asagi + '</summary><div class="ks-yerler"></div></details>' +
          (kullanici() ? '' : '<p style="margin:10px 0 0">' + kac(kd('ks.girissiz', 'Giriş yapmadın: gruplar yalnız bu cihazda durur.')) + '</p>'), liste.length > 0)) +
          (HEP ? kapananBolum() + kilitBolum() : '')) +
        obekAd(kd('ks.ob_acilis', 'Açılış'), (HEP ? bolum('site', '#0F7285', '#DFF3F6', SIM.ev, kd('ks.site', 'Site açılınca'), '<p>' + kac(kd('ks.site_ac', 'Siteyi açtığında karşına ne gelsin?')) + '</p><div class="ks-secim" data-sc="site"></div>') : '') +
        (ogt && siniflar().length ? bolum('acilis', '#1B5CB8', '#E4EEFB', SIM.kapi, kd('ks.acilis', 'Sınıf açılınca'), '<p>' + kac(kd('ks.acilis_ac', 'Bir sınıfa bastığında listesindeki sayfalar buradaki sırayla sekme olur, ilk sıradaki önde açılır. Sırayı değiştirmek için satırı basılı tutup sürükle.')) + '</p><div class="ks-acilis"></div>') : '')) +
        obekAd(kd('ks.ob_sekme', 'Sekmeler'), (TER ? davranisBolum() : '') +
        (ogt ? bolum('sabit', '#6A3CC0', '#EEE8FB', SIM.igne, kd('ks.sabit', 'Sabit sekmeler'), '<p>' + kac(kd('ks.sabit_ac', 'Seçtiklerin çubukta simge olarak durur, site açılınca arkada hazır beklerler.')) + ' ' + kac(kd('ks.tasi_ac', 'Yerini değiştirmek için çubuktaki sekmeyi tutup yana sürükle; dokunmatikte önce biraz basılı tut.')) + '</p><div class="ks-yerler ks-sabitler"></div>') : '') + (HEP ? kisayolBolum() : '')) +
        obekAd(kd('ks.ob_gorunus', 'Görünüş'), (HEP ? gorunumBolum() : '') + (ogt ?
          (B.duzen ? bolum('duzen', '#A84D08', '#FDEEDC', SIM.dizi, kd('ks.duzen', 'Ana sayfa düzeni'), '<p>' + kac(kd('ks.duzen_ac', 'Kategorileri tutup sürükle ya da oklarla taşı.')) + '</p><div class="ks-sirala"></div>' +
            '<button type="button" class="ks-satir" data-km="asil">' + SIM.yenile + kac(kd('ks.asil', 'Sitenin kendi sırasına dön')) + '</button>') : '') : '') +
        (function (g) { return g ? bolum('ekran', '#3C5068', '#E7EDF3', SIM.tam, kd('ks.ekran', 'Ekran'), g) : ''; })((TAM.olur() ? '<button type="button" class="ks-satir" data-km="tam">' + (TAM.acik() ? SIM.cik : SIM.tam) + kac(TAM.acik() ? kd('th.tam_cik', 'Tam ekrandan çık') : kd('th.tam_ekran', 'Tam ekran')) + '</button>' : '') +
          (B.ayarlar ? B.ayarlar() : ''))) +
        (HEP ? '<button type="button" class="ks-sifirla" data-km="sifirla">' + SIM.yenile + '<span>' + kac(kd('ks.sifirla', 'Ayarları ilk hâline döndür')) + '</span></button>' : '');
      document.body.appendChild(perde); document.body.appendChild(menu);
      document.addEventListener('keydown', esc, true);
      var hata = menu.querySelector('.ks-hata'), kb = menu.querySelector('[data-kb]');
      menu.addEventListener('toggle', function (e) {
        var b = e.target;
        if (menu && b.getAttribute('data-b') === 'acilis') menu.classList.toggle('genis', b.open);
        if (!menu || !b.open || !b.classList.contains('ks-b')) return;
        [].forEach.call(menu.querySelectorAll('.ks-b[open]'), function (x) { if (x !== b) x.open = false; });
        b = b.closest('.ks-yzk') || b;                                             /* genel − / + satırı ayrıntı açılınca da görünsün */
        b.scrollIntoView({ block: 'nearest' });
        if (b.getBoundingClientRect().height > menu.clientHeight - 70) b.scrollIntoView({ block: 'start' });
      }, true);
      function yaziCiz() {
        var v = YAZI.v(), l = yaziYer.map(function (x) { return v[x[0]]; }), az = Math.min.apply(null, l), cok = Math.max.apply(null, l);
        [].forEach.call(menu.querySelectorAll('.ks-yz'), function (d) {
          var y = d.getAttribute('data-yz'), h = y === 'hep', b = d.querySelectorAll('button');
          d.querySelector('b').textContent = h && az !== cok ? '…' : '%' + (h ? az : v[y]);
          b[0].disabled = (h ? cok : v[y]) <= YAZI.AZ; b[1].disabled = (h ? az : v[y]) >= YAZI.COK;
        });
      }
      yaziCiz(); tercihCiz();
      /* sabit sekmeler: bilinen yerler + sabitlenmiş ya da öndeki öbür sayfa */
      function yerler() {
        var k = menu && menu.querySelector('.ks-sabitler');
        if (!k) return;
        var S = GRUP.sabitHam(), l = YER.map(function (y) { return { u: siteAdresi(kok(y[0])), ad: yerAd(y) }; });
        var on = B.liste().filter(function (t) { return t.id === B.etkin(); })[0];
        S.concat(on && on !== B.liste()[0] && !anasayfaMi(on.u) && on.id !== B.liste()[0].id ? [{ u: siteAdresi(on.u), ad: on.ad }] : []).forEach(function (x) {
          if (x.u && !/yenisekme\.html$/.test(x.u) && yerBul(x.u) !== YER[0] && !l.some(function (y) { return y.u === x.u; })) l.push({ u: x.u, ad: x.ad || x.u.replace(/^.*\/|\.html.*$/g, '') });
        });
        k.innerHTML = l.map(function (x) {
          var a = S.some(function (y) { return y.u === x.u; });
          return '<button type="button" class="ks-yer"' + (yerBul(x.u) === YER[0] ? ' disabled title="' + kac(kd('ks.hep', 'Hep sabit durur')) + '"' : '') + ' data-km="sabit" data-u="' + kac(x.u) + '" data-ad="' + kac(x.ad) + '" aria-pressed="' + a + '">' + yerSim(x.u) + '<span dir="auto">' + kac(x.ad) + '</span></button>';
        }).join('');
      }
      yerler();
      var yk = menu.querySelector('.ks-yeni');
      function yeniCiz() {
        if (!yk) return;
        yk.querySelector('summary span').textContent = kd('ks.uyg', 'Uygulama seç') + (YENI.length ? ' (' + YENI.length + ')' : '');
        var k = yk.querySelector('.ks-yerler'), o = document.activeElement, u = k.contains(o) ? o.getAttribute('data-u') : '';
        k.innerHTML = secimHtml(YENI, acik);
        odakla(k, u);
      }
      function odakla(k, u) { if (u && k) [].forEach.call(k.querySelectorAll('[data-u]'), function (b) { if (b.getAttribute('data-u') === u) b.focus({ preventScroll: true }); }); }
      function dolu() { if (hata) { hata.textContent = kd('ks.dolu', 'Bir grupta en çok ' + (GRUP_SAYFA) + ' sayfa olabilir.'); hata.scrollIntoView({ block: 'nearest' }); } }
      yeniCiz();
      /* AL: kaydı süren hâl (hemen görünür), ACK: açılıp kapatılan kartlar, SEC: sayfa seçilen sınıf */
      var ak = menu.querySelector('.ks-acilis'), acBek = 0, AL = null, ACK = {}, SEC = null, genis = window.innerWidth > 700;
      function acVeri() { return AL || GRUP.yerel().a; }
      function acSinif(k) { return siniflar().filter(function (x) { return x.k === k; })[0]; }
      function acilisCiz() {
        if (!ak || acTasi()) return;
        if (SEC) { secCiz(); return; }
        var h = acilisHtml(acVeri(), function (x) { return !!ACK[x.k]; }), o = ak.contains(document.activeElement) && document.activeElement;
        if (h === ak.__h) return;
        var iz = o && [o.closest('[data-c]'), o.closest('[data-o]'), o.getAttribute('data-km')];
        if (iz) iz = [iz[0] && iz[0].getAttribute('data-c'), iz[1] && iz[1].getAttribute('data-o'), iz[2]];
        ak.innerHTML = ak.__h = h;
        if (!iz) return;                                                           /* odak yerinde kalsın; düğme kalktıysa kartın başına geçer */
        var kp = iz[0] ? bulC(iz[0]) : ak.querySelector('.tum'), d = kp && [].filter.call(kp.querySelectorAll(iz[2] ? '[data-km="' + iz[2] + '"]' : '.ks-tut'), function (b) { var s = b.closest('[data-o]'); return (s ? s.getAttribute('data-o') : null) === iz[1]; })[0];
        d = d || (kp && kp.querySelector('summary'));
        if (d) d.focus({ preventScroll: true });
      }
      function bulC(k) { return [].filter.call(ak.querySelectorAll('.ks-ac[data-c]'), function (d) { return d.getAttribute('data-c') === k; })[0]; }
      function acTasi() { return ak.querySelector('.tasinir'); }
      /* f(liste, sınıf) → yeni liste; hemen görünür, hesaba arkadan yazılır */
      function acDegis(S, f) {
        function uygula(a) { S.forEach(function (x) { a[x.k] = { l: f(acListe(a, x.k), x) }; }); return a; }
        AL = acilisTemiz(uygula(acilisTemiz(acVeri())));
        if (hata) hata.textContent = '';
        acBek++; acilisCiz();
        GRUP.degistir(function (v) { uygula(v.a); return v; }).then(function () { bitti(); }, function () { bitti(1); });
        function bitti(h) {
          acBek--;
          if (h || !acBek) AL = null;
          if (!ak.isConnected) return;
          acilisCiz();
          if (h) { olmadi(); hata.scrollIntoView({ block: 'nearest' }); }
        }
      }
      function secAc(x) {
        SEC = x; ak.__h = ''; menu.style.setProperty('--ks-ustb', menu.querySelector('.ks-ust').offsetHeight - (parseFloat(getComputedStyle(menu).paddingTop) || 0) + 'px'); ak.innerHTML = secHtml(acVeri(), x); secCiz();
        ak.closest('.ks-b').scrollIntoView({ block: 'start' });
        if (genis) ak.querySelector('input').focus({ preventScroll: true });
      }
      function secKapat() {
        var k = SEC.k; SEC = null; ACK = {}; ACK[k] = true; acilisCiz();
        var d = bulC(k); if (!d) return;
        d.scrollIntoView({ block: 'center' });
        (d.querySelector('[data-km=acsec]') || d.querySelector('summary')).focus({ preventScroll: true });
      }
      function secCiz() {
        var L = acListe(acVeri(), SEC.k), dolu = L.length >= ACILIS_EN;
        [].forEach.call(ak.querySelectorAll('[data-km=acsay]'), function (b) { var v = acVar(L, b.getAttribute('data-o')); b.setAttribute('aria-pressed', v); b.disabled = dolu && !v; });
        ak.querySelector('.ks-asu small').textContent = (dolu ? kd('ks.ac_dolu', 'Bir sınıfla en çok {n} sekme açılır. Yenisi için birini çıkar.').replace('{n}', ACILIS_EN) : kd('ks.ac_secili', '{a} / {n} sekme seçili').replace('{a}', L.length).replace('{n}', ACILIS_EN));
      }
      if (ak) {
        acilisCiz();
        kartlar().then(function (l) {
          KART = l;
          if (!ak.isConnected) return;
          if (!SEC) { acilisCiz(); return; }
          var y = ak.querySelector('input').value; ak.innerHTML = secHtml(acVeri(), SEC); secCiz(); ak.querySelector('input').value = y; secSuz();
        }, function () { });                                                      /* gelmezse kategorilerin kartları eksik kalır, gerisi çalışır */
        /* sınıflar kapalı gelir, biri açılınca öbürü kapanır (Geylani, 29.12.2026) */
        ak.addEventListener('toggle', function (e) {
          var b = e.target, k = b.getAttribute('data-c');
          if (!k || !b.isConnected || !!ACK[k] === b.open) return;
          if (!b.open) { delete ACK[k]; return; }
          ACK = {}; ACK[k] = true;
          [].forEach.call(ak.querySelectorAll('.ks-ac[open]'), function (x) { if (x !== b) x.open = false; });
          b.scrollIntoView({ block: 'nearest' });
        }, true);
        ak.addEventListener('input', secSuz);
        ak.addEventListener('contextmenu', function (e) { if (e.target.closest('.ks-sira')) e.preventDefault(); });
        ak.addEventListener('keydown', function (e) {
          var s = e.target.classList.contains('ks-tut') && e.target.closest('.ks-sira'), y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
          if (!s || !y) return;
          e.preventDefault();
          var k = s.closest('.ks-ac').getAttribute('data-c'), o = s.getAttribute('data-o');
          acDegis([acSinif(k)], function (l) {
            var i = l.map(ogeId).indexOf(o), j = i + y;
            if (i < 0 || j < 0 || j >= l.length) return l;
            l = l.slice(); l.splice(j, 0, l.splice(i, 1)[0]); return l;
          });
        });
        surukle(ak, function (s) {
          var sira = [].map.call(s.parentNode.children, function (d) { return d.getAttribute('data-o'); });
          acDegis([acSinif(s.closest('.ks-ac').getAttribute('data-c'))], function (l) {
            return l.map(function (o, i) { var n = sira.indexOf(ogeId(o)); return [n < 0 ? 99 : n, i, o]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (z) { return z[2]; });
          });
        });
      }
      function secSuz() {
        if (!SEC) return;
        var y = ak.querySelector('input').value.trim().toLocaleLowerCase('tr-TR');
        [].forEach.call(ak.querySelectorAll('section'), function (g) {
          var n = 0, bas = g.firstChild.textContent.toLocaleLowerCase('tr-TR').indexOf(y) >= 0;
          [].forEach.call(g.querySelectorAll('.ks-yer'), function (b) { b.hidden = !bas && b.querySelector('span').textContent.toLocaleLowerCase('tr-TR').indexOf(y) < 0; if (!b.hidden) n++; });
          g.hidden = !n;
        });
      }
      /* satırlar sürüklenir: tutma simgesinden (fareyle satırın her yerinden) hemen, dokunmatikte satırı basılı tutunca. bitti(satır): yeri değişti */
      function surukle(kap, bitti) {
        var s = null, L, ilk, bek = 0, x0, y0;
        kap.addEventListener('touchmove', function (e) { if (s) e.preventDefault(); }, { passive: false });
        kap.addEventListener('pointerdown', function (e) {
          var r = e.target.closest('.ks-sira'), tut = e.target.closest('.ks-tut');
          if (!r || s || e.button || (e.target.closest('button') && !tut)) return;
          birak(); x0 = e.clientX; y0 = e.clientY;
          document.addEventListener('pointermove', git); document.addEventListener('pointerup', birak); document.addEventListener('pointercancel', birak);
          if (tut || e.pointerType === 'mouse') { if (e.pointerType === 'mouse') e.preventDefault(); basla(r); }
          else bek = setTimeout(function () { basla(r); try { navigator.vibrate(15); } catch (x) { } }, 350);
        });
        function basla(r) { s = r; L = r.parentNode; ilk = [].indexOf.call(L.children, r); r.classList.add('tasinir'); }
        function git(o) {
          if (!s) { if (Math.abs(o.clientX - x0) + Math.abs(o.clientY - y0) > 10) birak(); return; }      /* basılı tutmadan kaydırdı */
          var y = [].filter.call(L.children, function (d) { if (d === s) return false; var q = d.getBoundingClientRect(); return o.clientY < q.top + q.height / 2; })[0] || null;
          if (y !== s.nextSibling) L.insertBefore(s, y);
        }
        function birak() {
          var r = s;
          clearTimeout(bek); s = null;
          document.removeEventListener('pointermove', git); document.removeEventListener('pointerup', birak); document.removeEventListener('pointercancel', birak);
          if (!r) return;
          r.classList.remove('tasinir');
          if ([].indexOf.call(L.children, r) !== ilk) bitti(r);
        }
      }
      /* ana sayfa düzeni: sürükle ya da ok */
      var sk = menu.querySelector('.ks-sirala');
      function sirala() {
        if (!sk) return;
        sk.innerHTML = B.duzen().map(function (x, i, T) {
          return '<div class="ks-sira" data-b="' + kac(x.id) + '"><span class="ks-tut" aria-hidden="true">' + SIM.tut + '</span><span dir="auto">' + kac(x.ad) + '</span>' +
            '<button type="button" class="ks-gk" data-km="yukari"' + (i ? '' : ' disabled') + ' aria-label="' + kac(x.ad + ': ' + kd('ks.yukari', 'yukarı taşı')) + '">' + SIM.yukari + '</button>' +
            '<button type="button" class="ks-gk" data-km="asagi"' + (i < T.length - 1 ? '' : ' disabled') + ' aria-label="' + kac(x.ad + ': ' + kd('ks.asagi', 'aşağı taşı')) + '">' + SIM.asagi + '</button></div>';
        }).join('');
      }
      function siraKaydet() {
        var y = [].map.call(sk.children, function (d) { return d.getAttribute('data-b'); });
        if (hata) hata.textContent = '';
        return GRUP.degistir(function (v) { v.k = y.concat(v.k.filter(function (x) { return y.indexOf(x) < 0; })); return v; }).then(sirala, function () { olmadi(); sirala(); if (hata) hata.scrollIntoView({ block: 'nearest' }); });
      }
      sirala();
      if (sk) surukle(sk, siraKaydet);
      function yaziSakla() { if (TER) tercihYaz(function (t) { t.e[EKR].yz = YAZI.v(); }); }
      var bu = menu;
      function grupCiz() {
        var o = document.activeElement, d = kb.contains(o) ? o : null, u = d && d.getAttribute('data-u'), km = d && d.getAttribute('data-km'), gi = d && d.closest('[data-g]').getAttribute('data-g');
        kb.innerHTML = grupHtml(liste);
        if (u) odakla(kb, u); else if (km) [].forEach.call(kb.querySelectorAll('.ks-grup'), function (x) { var b = x.getAttribute('data-g') === gi && x.querySelector('[data-km="' + km + '"]'); if (b) b.focus({ preventScroll: true }); });
      }
      function yaz(v) { if (bekler) return; liste = v.g; if (bu !== menu) return; if (kb) grupCiz(); tercihCiz(); yerler(); acilisCiz(); if (sk && !sk.querySelector('.tasinir')) sirala(); }
      function olmadi() { if (menu && hata) hata.textContent = kd('ks.hata', 'Hesabına ulaşılamadı, değişiklik kaydedilmedi. İnternetini kontrol edip yeniden dene.'); }
      function degis(f) { if (hata) hata.textContent = ''; return GRUP.degistir(function (v) { v.g = f(v.g); return v; }).then(yaz, olmadi); }
      if (!ogr && kullanici()) GRUP.al().then(yaz, function () { });
      menu.addEventListener('change', function (e) { var a = e.target.getAttribute('data-ka'); if (a && B.ayar) B.ayar(a, e.target.checked); });
      menu.addEventListener('submit', function (e) {
        e.preventDefault();
        var g = menu.querySelector('.ks-kaydet input'), ad = g.value.trim(), s = YENI.slice();
        if (!ad) { g.focus(); return; }
        if (!s.length) { yk.open = true; if (hata) hata.textContent = kd('ks.bos', 'Önce gruba en az bir uygulama seç.'); return; }
        var dug = menu.querySelector('.ks-kaydet button'); dug.disabled = true;
        degis(function (l) {
          var ayni = l.filter(function (x) { return x.ad.toLocaleLowerCase('tr-TR') === ad.toLocaleLowerCase('tr-TR'); })[0];
          if (ayni) { ayni.s = s; return l; }
          if (l.length >= GRUP_EN) l = l.slice(1);
          return l.concat([{ id: yeniId(), ad: ad, s: s }]);
        }).then(function () { dug.disabled = false; if (hata && !hata.textContent) { g.value = ''; yk.open = false; YENI = acik.slice(); yeniCiz(); } });
      });
      menu.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-km]') : null;
        if (!b) return;
        var is = b.getAttribute('data-km'), sat = b.closest('.ks-grup'), id = sat && sat.getAttribute('data-g');
        var g = liste.filter(function (x) { return x.id === id; })[0];
        if (is === 'kapat') menuKapat();
        else if (is === 'tam') { menuKapat(); TAM.degistir(); }
        else if (is === 'yukari' || is === 'asagi') {
          var st = b.closest('.ks-sira'), no = st.getAttribute('data-b');
          if (is === 'yukari' && st.previousSibling) sk.insertBefore(st, st.previousSibling); else if (is === 'asagi' && st.nextSibling) sk.insertBefore(st.nextSibling, st);
          b.focus();
          siraKaydet().then(function () { var d = menu && sk.querySelector('[data-b="' + no + '"] [data-km="' + is + '"]:not([disabled])'); if (d) d.focus(); });
        }
        else if (is === 'yazi') {
          var yv = YAZI.v(), yy = b.parentNode.getAttribute('data-yz'), ya = +b.getAttribute('data-y') * YAZI.ADIM;
          yaziYer.forEach(function (x) { if (yy === 'hep' || yy === x[0]) yv[x[0]] = Math.max(YAZI.AZ, Math.min(YAZI.COK, yv[x[0]] + ya)); });
          YAZI.yaz(yv); yaziCiz(); yaziSakla();
        }
        else if (is === 'yaziasil') { var yb = YAZI.v(); yaziYer.forEach(function (x) { yb[x[0]] = 100; }); YAZI.yaz(yb); yaziCiz(); yaziSakla(); }
        else if (is === 'ter') {
          var ta = b.getAttribute('data-a'), tv = b.getAttribute('data-v');
          tercihYaz(function (t) {
            if (ta === 'gor' || ta === 'cub') t.e[EKR][ta] = tv;
            else if (ta === 'ac') { t.ac = tv.slice(0, 2) === 'g:' ? 'g' : tv; t.acg = tv.slice(0, 2) === 'g:' ? tv.slice(2) : ''; }
            else t[ta] = ta === 'yer' ? tv : +tv;
          });
        }
        else if (is === 'geriac') { var kp = TER.kapananlar()[+b.getAttribute('data-i')]; menuKapat(); TER.geriAc(kp); }
        else if (is === 'kilitle') { menuKapat(); TER.kilitle(); }
        else if (is === 'sifre') { menuKapat(); TER.sifreKur(); }
        else if (is === 'sifirla') {                                               /* iki kez basılır; öğretmenin kurduğu gruplar, sınıf listeleri ve kilit şifresi durur */
          if (!b.classList.contains('emin')) { b.classList.add('emin'); b.lastChild.textContent = kd('ks.sifirla_emin', 'Emin misin? Grupların ve sınıf ayarların silinmez.'); return; }
          b.classList.remove('emin'); b.lastChild.textContent = kd('ks.sifirlandi', 'Ayarlar ilk hâline döndü');
          YAZI.yaz({}); yaziCiz();
          tercihYaz(function (t) { return { kl: t.kl, e: { t: { yz: {} }, b: { yz: {} } } }; });
          GRUP.degistir(function (v) { v.s = null; v.k = []; return v; }).then(yaz, olmadi);
        }
        else if (is === 'asil') { if (hata) hata.textContent = ''; GRUP.degistir(function (v) { v.k = []; return v; }).then(sirala, olmadi); }
        else if (is === 'sabit') {
          var bu = b.getAttribute('data-u'), sec = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', sec);                                    /* hemen görünsün; kayıt arkadan */
          if (hata) hata.textContent = '';
          GRUP.degistir(function (v) {
            v.s = (v.s || GRUP.sabitHam()).filter(function (x) { return x.u !== bu; });
            if (sec) v.s.push({ u: bu, ad: yerBul(bu) ? '' : b.getAttribute('data-ad') });
            return v;
          }).then(yerler, function () { olmadi(); yerler(); if (hata) hata.scrollIntoView({ block: 'nearest' }); });
        }
        else if (/^ac(?!$)/.test(is)) {
          var kk = b.closest('[data-c]'), ks = kk && acSinif(kk.getAttribute('data-c')), oo = b.closest('[data-o]'), T = siniflar();
          oo = oo && oo.getAttribute('data-o');
          if (is === 'acsec' && ks) secAc(ks);
          else if (is === 'acgeri') secKapat();
          else if (is === 'acekle' && ks) acDegis([ks], function (l) { return acEkle(l, oo); });
          else if (is === 'accik' && ks) acDegis([ks], function (l) { return l.filter(function (o) { return ogeId(o) !== oo; }); });
          else if (is === 'acsay' && ks) {
            var koyar = b.getAttribute('aria-pressed') !== 'true', yo = /^\//.test(oo) ? { u: oo, ad: b.getAttribute('data-ad') } : oo;
            acDegis([ks], function (l) { return koyar ? acEkle(l, yo) : l.filter(function (o) { return ogeId(o) !== oo; }); });
          }
          else if (is === 'actum') {
            var hepsi = b.getAttribute('aria-pressed') !== 'true';
            acDegis(T, function (l, x) { var o = oo === 'kendi' ? kendiKitabi(x) : oo; return !o ? l : hepsi ? acEkle(l, o) : l.filter(function (y) { return ogeId(y) !== o; }); });
          }
          else if (is === 'ackopya' && ks) {                                       /* öbür sınıfların listesi silineceği için iki kez basılır */
            if (!b.classList.contains('emin')) { b.classList.add('emin'); b.textContent = kd('ks.ac_emin', 'Öbür sınıfların listesi değişecek, emin misin?'); return; }
            var kl = acListe(acVeri(), ks.k), kn = kendiKitabi(ks);
            acDegis(T, function (l, x) { return x.k === ks.k ? l : kl.map(function (o) { return o === kn ? kendiKitabi(x) : o; }).filter(Boolean); });
          }
        }
        else if (is === 'uygac' && g) { gAcik = gAcik === id ? '' : id; grupCiz(); }
        else if (is === 'uyg') {
          var x = { u: b.getAttribute('data-u'), ad: b.getAttribute('data-ad') }, koy = b.getAttribute('aria-pressed') !== 'true', kutu = b.closest('[data-g]'), gid = kutu && kutu.getAttribute('data-g');
          var hg = gid && liste.filter(function (y) { return y.id === gid; })[0], simdi = hg ? hg.s : YENI;
          if (hata) hata.textContent = '';
          if (koy && simdi.length >= GRUP_SAYFA) { dolu(); return; }
          if (!gid) { YENI = secimDegis(YENI, x, koy); yeniCiz(); return; }
          if (!hg) return;
          if (!koy && simdi.length < 2) { if (hata) hata.textContent = kd('ks.son', 'Grupta en az bir sayfa kalmalı. Grubu kaldırmak için çöp kutusuna bas.'); return; }
          hg.s = secimDegis(hg.s, x, koy); grupCiz();                             /* hemen görünsün; kayıt arkadan, art arda basışlarda en son hâl çizilir */
          bekler++;
          GRUP.degistir(function (v) { v.g.forEach(function (y) { if (y.id === gid) y.s = secimDegis(y.s, x, koy); }); return v; })
            .then(function (v) { bekler--; yaz(v); }, function () { bekler--; yaz(GRUP.yerel()); olmadi(); });
        }
        else if (is === 'ac' && g) { menuKapat(); B.grupAc(g.s); }
        else if (is === 'guncelle' && g) { var s = acikSayfalar(); if (s.length) degis(function (l) { l.forEach(function (x) { if (x.id === id) x.s = s; }); return l; }); }
        else if (is === 'sil' && g) {
          if (!b.classList.contains('emin')) { b.classList.add('emin'); b.textContent = kd('ks.emin', 'Silinsin mi?'); return; }
          degis(function (l) { return l.filter(function (x) { return x.id !== id; }); });
        } else if (B.ayar) { menuKapat(); B.ayar(is, true); }
      });
    }
    function esc(e) { if (e.key === 'Escape') { e.stopPropagation(); menuKapat(); } }
    function menuKapat() {
      document.removeEventListener('keydown', esc, true);
      if (menu) menu.remove(); if (perde) perde.remove();
      menu = perde = null;
    }
    document.addEventListener('kidef:destek', function () { if (menu && !destekci()) menuKapat(); });      /* çıkış yapıldı */
    /* AYARLAR İKİ CİHAZDA (29.12.2026, Geylani: "menü özelliklerine kumanda cihazından açınca tahtada görünmüyor"): açık pencerenin
       görüntüsü öbür cihaza gider (sistem/tahta.js › AYNA). Kapalı bölümlerin içi yollanmaz; orada yalnız × ve pencerenin dışı çalışır. */
    var AY = null;
    function goruntu() {
      if (!menu) return null;
      var k = menu.cloneNode(true), gi = menu.querySelectorAll('input'), H = menu.scrollHeight - menu.clientHeight;
      [].forEach.call(k.querySelectorAll('input'), function (x, i) { x.setAttribute('value', gi[i].value); });
      [].forEach.call(k.querySelectorAll('.ks-b:not([open])>.ks-bg'), function (x) { x.remove(); });
      return { h: k.innerHTML, g: menu.classList.contains('genis') ? 1 : 0, y: H > 0 ? Math.round(menu.scrollTop / H * 1000) / 1000 : 0 };
    }
    function ayna(v, kapat) {
      if (!v) { if (AY) { AY.p.remove(); AY.m.remove(); AY = null; } return; }
      menuKapat();
      if (!AY) {
        AY = { p: document.createElement('div'), m: document.createElement('div'), h: '' };
        AY.p.className = 'ks-perde'; AY.p.addEventListener('click', kapat);
        AY.m.setAttribute('role', 'dialog'); AY.m.setAttribute('aria-label', kd('ks.ayarlar', 'Ayarlar'));
        AY.m.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (e.target.closest('[data-km=kapat]')) kapat(); }, true);
        document.body.appendChild(AY.p); document.body.appendChild(AY.m);
      }
      document.documentElement.style.setProperty('--ks-m', (el.hidden ? 0 : YUK) + 'px');
      AY.m.className = 'ks-menu ks-ayna' + (v.g ? ' genis' : '');
      if (AY.h !== v.h) {
        var d = new DOMParser().parseFromString(String(v.h || ''), 'text/html');
        [].forEach.call(d.querySelectorAll('script,iframe,object,embed,link,meta,base,form[action]'), function (x) { x.remove(); });
        [].forEach.call(d.querySelectorAll('*'), function (x) {
          [].slice.call(x.attributes).forEach(function (a) { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); });
          if (/^(INPUT|BUTTON)$/.test(x.tagName) && x.getAttribute('data-km') !== 'kapat') x.setAttribute('tabindex', '-1');
        });
        AY.h = v.h; AY.m.innerHTML = '';
        while (d.body.firstChild) AY.m.appendChild(document.adoptNode(d.body.firstChild));
      }
      AY.m.scrollTop = (+v.y || 0) * (AY.m.scrollHeight - AY.m.clientHeight);
    }
    return { el: el, ciz: ciz, menu: menuAc, menuKapat: menuKapat, menuEl: function () { return menu; }, goruntu: goruntu, ayna: ayna };
  }

  /* ANA SAYFA TUŞLARI SEKMEDE GİZLİ (Geylani, 26.12.2026: "artık flipbook ve diğer html lerde anasayfaya giden sol köşedeki tuşlara
     gerek kalmadı index sekmeleri sayesinde, bu ikonları kodda gizle"): sekmedeki sayfanın ana sayfaya dönen köşe tuşu görünmez, yerini
     çubuktaki ana sayfa sekmesi ve sekmenin çarpısı tutar. Tuşlar sayfaların kodunda durur; sekme çubuğu olmayan yerde (doğrudan açılan
     adres, canlı ders) görünür. Oyunun içinden menüye dönen tuşa dokunulmaz: ikikidijital'inki yalnız menüdeyken gizlenir. */
  var EV_STIL = ['#ksDon', '[data-kidef-home]', '[onclick^="return kidefGeriDon("]', '[onclick^="return kidefAnasayfa("]', '[onclick^="return kidefGeri("]',
    '[onclick="kidefGeriIndex()"]', '[onclick="kdGeri()"]', '[onclick="COFF.disariCik()"]', '[onclick="BIY.geriDon()"]', '[onclick*="biyGeriDon("]', '[onclick^="return ycGeri("]',
    '.ys-ana', '.dz-ev', '.kc-ev', '.oh-ev', '#renkler-home-btn', '#listelerim-home-ico', '#ayEv', 'a.home-link[href^="https://kidefarapca.com"]',
    'a[href="index.html"][data-i18n-title^="nav.anasayfa"]', '#start-back-button', '#home-button.top-left-button', '#back-from-start-btn',
    'body:not(:has(#screen-arena.active)) #home-btn[onclick*="ikikiGeri"]',                /* bu ikisi oyunun içinde menüye döndürür */
    'body:has(#rules-screen:not(.hidden)) > #back-btn',
    '[onclick*="navAnaSayfa"]'                                                             /* alfabe: kumandayı yandaki ok da açar */
  ].map(function (x) { return x + '{display:none!important}'; }).join('');               /* ayrı kurallar: «:has» bilmeyen eski tarayıcıda öbürleri çalışsın */
  function evGizle(d) {
    if (!d || d.getElementById('ksEvGizle')) return;
    if (!d.documentElement) { d.addEventListener('DOMContentLoaded', function () { evGizle(d); }); return; }      /* sayfa daha yeni geliyor */
    var s = d.createElement('style');
    var y = d.location.pathname, ek = /\/kelimecarki\.html$/.test(y) ? '#kc-back' : /\/kitap\//.test(y) ? '' : 'a.geri[href="index.html"]';      /* aynı tuş sarf.html'de oyun menüsüne, kitabın araçlarında kitaba döner: orada kalır */
    s.id = 'ksEvGizle'; s.textContent = EV_STIL + (ek ? ek + '{display:none!important}' : '');
    (d.head || d.documentElement).appendChild(s);
  }

  window.KidefSekmeCekirdek = {
    EN_COK: EN_COK, CANLI_EN: CANLI_EN, cubuk: cubukKur, tam: TAM, gecmis: gecmisYap, siteAdresi: siteAdresi, anasayfaMi: anasayfaMi,
    adKisalt: adKisalt, yeniId: yeniId, YENI: 'yenisekme.html', ogrenciMi: ogrenciMi, ogretmenMi: ogretmenMi, okulGor: okulGor, sabitAd: sabitAd, okulAc: okulAc, gruplar: GRUP, stil: stilKur, YER: YER, aileDiz: aileDiz, tasiUygula: tasiUygula,
    kurumlar: kurumlar, kurumYolu: kurumYolu, kurumSuz: kurumSuz, yerSim: yerSim, alfabe: alfBul, vezBul: vezBul, vezKokAl: vezKokAl, ekDevral: ekDevral, kurumRenk: kurumRenk,
    KITAP: KITAP, kitapBag: kitapBag, sinifliKitap: sinifliKitap, ayniKitap: ayniKitap, sayfaAd: sayfaAd, acilis: acilis, kazanimMi: kazanimMi,
    sonSinif: sonSinif, defterMi: defterMi, defterYolu: defterYolu, defterGecir: defterGecir, evGizle: evGizle, yazi: YAZI
  };

  /* =================================================================
     2) ANA SAYFADA SEKMELER
     ================================================================= */
  if (!/(^|\/)(index\.html)?$/i.test(location.pathname)) return;             /* tahta.html kabuğu yalnız çekirdeği kullanır */
  var KABUKTA = null, KABUK = null;
  /* ana sayfanın kendisi bir sekmede (sınıf sekmesi: index.html?sinif=…): üstteki yönetir */
  try {
    if (window.parent !== window && window.parent.KidefSekme && window.parent.KidefSekme.kabuk && window.parent.KidefSekme.kabuk() === window) {
      KABUKTA = window.parent; KABUKTA.KidefSekme.baglan(window);                /* tam ekranda yenilendi: en üstteki sayfa gibi çalışır */
    } else if (window.parent !== window) {
      if (window.parent.KidefSekme && window.parent.KidefSekme.sekmeMi(window)) {
        window.parent.KidefSekme.baglan(window);
        window.KidefSekmeMenu = function () { window.parent.KidefSekme.menu(); };
      } else {                                                                   /* tahta kabuğu, gömülü giriş: burada menü yok */
        window.KidefSekmeMenu = function () { };
        document.addEventListener('DOMContentLoaded', function () { var d = $('tab-sekmeler'); if (d) d.style.display = 'none'; });
      }
      return;
    }
  } catch (e) { return; }

  /* SEKME SATIRI HER ZAMAN VAR (Geylani, 24.12.2026: "asla sekme satırı görünmemezlik yapmamalı, her dosya index içinde sekme olarak
     açılmalı"). «Sayfalar site içi sekmede açılsın» ayarı kalktı (eskiden kapatan da sekmeli kullanır); satır girişten önce de durur;
     doğrudan açılan sınıf ya da okul adresi (yer imi, eski tarayıcı sekmesi) ana sayfanın içinde sekme olur: DERIN. */
  var DERIN = '';
  if (/[?&]okul=1(&|$)/.test(location.search) || (/[?&]sinif=[^&]/.test(location.search) && /[?&]sube=[^&]/.test(location.search)) || /[?&]materyal=\d/.test(location.search)) {
    DERIN = siteAdresi(location.href);
    try { history.replaceState(history.state, '', location.pathname); } catch (e) { DERIN = ''; }
  }
  var ANA = { id: 'ana', ad: '', u: location.pathname };
  var SK = [ANA], ETKIN = 'ana', G = gecmisYap(), CB = null, ITILDI = false, asilAc = window.open;
  function bul(id) { return SK.filter(function (t) { return t.id === id; })[0] || null; }
  function pencereninSekmesi(w) {
    try { if (YEDEK && YEDEK.f.contentWindow === w) return YEDEK; } catch (e) { }
    for (var i = 1; i < SK.length; i++) { try { if (SK[i].f && SK[i].f.contentWindow === w) return SK[i]; } catch (e) { } }
    return null;
  }
  function sekmelikMi(u, ozellik) {
    if (!u) return '';
    if (ozellik && /(^|[,\s])(width|height|popup)/i.test(ozellik)) return '';
    var a = siteAdresi(u);
    if (!a) return '';
    var y = a.replace(/[?#].*$/, '');
    return /(\/|\.html?)$/i.test(y) || !/\.[a-z0-9]{2,5}$/i.test(y) ? a : '';
  }
  function kaydet() {
    if (window.__kidefKabuk) return;                  /* sekmeler yeni sayfaya geçti: boşalan eski sayfa kaydı ezmesin */
    try {
      var k = JSON.stringify({ uid: uidSimdi(), o: ACILDI ? 1 : 0, a: ETKIN, l: SK.slice(1).map(function (t) { return { id: t.id, u: t.u, ad: t.ad, isim: t.isim || '', p: t.p || '', acik: t.acik ? 1 : 0, snf: t.snf ? 1 : 0, snfK: t.snfK || '', snfAd: t.snfAd || '', dsnf: t.dsnf || '', bag: t.bag || '', ek: t.ek || '', el: t.el || '', krn: t.krn || 0, son: t.son || 0 }; }) });
      sessionStorage.setItem('kidefSekmeler', k);
      if (ACILDI && uidSimdi() && !ogrenciMi()) localStorage.setItem('kidefSonSekmeler', k);      /* «Site açılınca: kaldığım yer» */
    } catch (e) { }
  }
  /* kumandadan önceki sekmeler (k) + kumandada açık olanlar; önde kumandada bakılan */
  function donusEkle(k, don) {
    k = k && k.l ? k : { l: [] };
    k.a = 'ana';
    don.l.forEach(function (x) {
      var t = k.l.filter(function (y) { return x.p ? y.p === x.p : y.u === x.u || (x.isim && y.isim === x.isim); })[0];
      if (!t) k.l.push(t = { id: yeniId() });
      Object.keys(x).forEach(function (o) { t[o] = x[o]; });
      t.acik = 1; t.son = Date.now();
      if (don.a && x.u === don.a) k.a = String(t.id);
    });
    return k;
  }
  function ciz() { SK = aileDiz(SK); if (CB) CB.ciz(); kaydet(); }
  function sustur(w, kat) {                           /* arkaya geçen sekmede ses ve video durur (ayar: «Başka sekmeye geçince ses ve video») */
    if (!tercih().ses) return;
    try {
      if (w.__ksCalan) w.__ksCalan.forEach(function (m) { try { m.pause(); } catch (e) { } });
      [].forEach.call(w.document.querySelectorAll('video,audio'), function (m) { try { m.pause(); } catch (e) { } });
      if (kat < 3) for (var i = 0; i < w.frames.length; i++) sustur(w.frames[i], kat + 1);
    } catch (e) { }
  }
  /* sayfanın betikle çaldığı sesler (new Audio) belgede durmaz: çalarken not edilir. Arkadaki sayfa kendiliğinden ses başlatamaz. */
  function sesBagla(w, t) {
    try {
      var P = w.HTMLMediaElement.prototype, cal = P.play, C = w.__ksCalan = new Set();
      P.play = function () {
        var m = this;
        if (t.f && t.f.contentWindow === w && t.f.classList.contains('gizli') && !m.muted && tercih().ses) return w.Promise.reject(new w.DOMException('Sekme arkada', 'NotAllowedError'));
        if (!C.has(m)) { C.add(m); ['pause', 'ended'].forEach(function (o) { m.addEventListener(o, function b() { C.delete(m); m.removeEventListener(o, b); }); }); }
        return cal.apply(m, arguments);
      };
    } catch (e) { }
  }

  /* ------------------------------------------------ TARAYICI ÖZELLİKLERİ */
  function tercih() { return GRUP.yerel().t; }
  function uidSimdi() { var u = kullanici(); return u ? u.uid : onUid(); }
  /* SON KAPATILANLAR: bu cihazda, hesaba özel; en yenisi başta. Kapatınca altta kısa süre «Geri aç» da çıkar. */
  var KAPANAN_EN = 12, TOST = null, TOST_Z = 0;
  function kapananlar() {
    var k = yerelAl('kidefKapanan');
    return k && k.uid === uidSimdi() && Array.isArray(k.l) ? k.l.filter(function (x) { return x && siteAdresi(x.u); }) : [];
  }
  function kapandi(t) {                                /* t kapanmak üzere → kaydı ya da null («+» ve okul kaydedilmez) */
    if (!uidSimdi() || ogrenciMi() || gomuTur(t.u) || !t.ad) return null;
    var x = { u: t.bag ? kitapYolu(t.u, t.bag) : t.u, ad: t.ad, ek: t.ek || '', z: Date.now() };
    yerelYaz('kidefKapanan', { uid: uidSimdi(), l: [x].concat(kapananlar().filter(function (y) { return y.u !== x.u; })).slice(0, KAPANAN_EN) });
    return x;
  }
  function geriAc(x) {
    x = x || kapananlar()[0];
    tostKapat();
    if (!x) return;
    yerelYaz('kidefKapanan', { uid: uidSimdi(), l: kapananlar().filter(function (y) { return y.u !== x.u; }) });
    var t = ac(x.u, { ad: x.ad, yalniz: true });
    if (x.ek && !t.p && !t.ek) { t.ek = x.ek; ciz(); }
  }
  function tostKapat() { clearTimeout(TOST_Z); if (TOST) TOST.remove(); TOST = null; }
  function tost(x) {
    tostKapat();
    if (!destekci()) return;
    TOST = document.createElement('div'); TOST.className = 'ks-tost'; TOST.setAttribute('role', 'status');
    TOST.innerHTML = '<span dir="auto">' + kac(x.yazi || kd('ks.kapandi', '{ad} kapandı').replace('{ad}', x.ad)) + '</span>' + (x.yazi ? '' : '<button type="button">' + kac(kd('ks.geriac', 'Geri aç')) + '</button>');
    if (!x.yazi) TOST.lastChild.addEventListener('click', function () { geriAc(x); });
    document.body.appendChild(TOST);
    TOST_Z = setTimeout(tostKapat, 6000);
  }
  /* öğretmenin (ya da sayfanın) kapatması: kilitliyken kapanmaz, sayfadan çıkan ana sayfaya döner */
  function kapatIste(id) {
    var t = bul(id), x;
    if (!t || t === ANA) return;
    if (kilitli()) { if (ETKIN === id) sec('ana'); return; }
    x = kapandi(t); kapat(id);
    if (x) tost(x);
  }
  /* TAHTA KİLİDİ: 4 rakamlı şifrenin özeti hesapta, «kilitli» bilgisi bu cihazda durur; yenilense de sürer, hesaptan çıkınca kalkar.
     Sınıfta öğrencinin sekme ve ayarlarla oynamasını önler; gizli bilgi korumaz. */
  function kilitli() {
    var k = null;
    try { k = localStorage.getItem('kidefTahtaKilit'); } catch (e) { }
    return !!k && k === uidSimdi() && !!tercih().kl;
  }
  function kilitKoy(d) { try { if (d) localStorage.setItem('kidefTahtaKilit', uidSimdi()); else localStorage.removeItem('kidefTahtaKilit'); } catch (e) { } tostKapat(); ciz(); }
  function ozet(tuz, kod) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(tuz + ':' + kod)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  var KL = null, KL_YANLIS = 0, KL_BEKLE = 0;
  /* rakam tuşları. sor(kod, yaz) kod girilince çağrılır; yaz(baslik, not, hata) yeni adımı yazar */
  function rakamPenceresi(baslik, not, sor, unuttum) {
    if (KL) KL.kapat();
    var once = document.activeElement, d = document.createElement('div'), kod = '';
    d.className = 'ks-kl'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="ks-klk">' + SIM.kilit + '<b dir="auto"></b><p dir="auto"></p><div aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="h" role="alert"></p><div class="ks-klt">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join('') +
      '<button type="button" data-n="x" aria-label="' + kac(kd('g.kapat', 'Kapat')) + '">' + SIM.x + '</button><button type="button" data-n="0">0</button><button type="button" data-n="s" aria-label="' + kac(kd('ks.sil', 'Sil')) + '">' + svg('<path d="M9 5h11v14H9l-6-7zM12 9.5l5 5M17 9.5l-5 5"/>') + '</button></div>' +
      (unuttum ? '<button type="button" class="ks-klu" data-n="u">' + kac(kd('ks.unuttum', 'Şifremi unuttum')) + '</button>' : '') + '</div>';
    function yaz(b, n, h) { kod = ''; d.setAttribute('aria-label', b); d.querySelector('b').textContent = b; d.querySelector('p').textContent = n; d.querySelector('.h').textContent = h || ''; nokta(); }
    function nokta() { [].forEach.call(d.querySelectorAll('i'), function (x, i) { x.className = i < kod.length ? 'd' : ''; }); }
    function bas(n) {
      if (n === 'x') { kapat(); return; }
      if (n === 'u') { unuttum(); return; }
      if (n === 's') { kod = kod.slice(0, -1); nokta(); return; }
      if (kod.length > 3) return;
      d.querySelector('.h').textContent = ''; kod += n; nokta();
      if (kod.length === 4) { var k = kod; setTimeout(function () { if (KL && KL.d === d) sor(k, yaz); }, 160); }
    }
    function tus(e) {
      if ($('llSifreModal') && $('llSifreModal').style.display !== 'none') return;             /* hesap şifresi yazılıyor */
      if (/^[0-9]$/.test(e.key)) bas(e.key); else if (e.key === 'Backspace') bas('s'); else if (e.key === 'Escape') kapat(); else return;
      e.preventDefault(); e.stopPropagation();
    }
    function kapat() { document.removeEventListener('keydown', tus, true); d.remove(); KL = null; try { once.focus({ preventScroll: true }); } catch (e) { } }
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) bas(b.getAttribute('data-n')); });
    document.addEventListener('keydown', tus, true);
    document.body.appendChild(d); KL = { d: d, kapat: kapat };
    yaz(baslik, not); d.querySelector('[data-n="1"]').focus({ preventScroll: true });
  }
  function sifreKur(sonra) {
    var ilk = '';
    rakamPenceresi(kd('ks.kl_yeni', 'Şifreni belirle'), kd('ks.kl_yeni_ac', 'Aklında kalacak 4 rakam gir.'), function (kod, yaz) {
      if (!ilk) { ilk = kod; yaz(kd('ks.kl_tekrar', 'Bir daha gir'), kd('ks.kl_tekrar_ac', 'Aynı 4 rakamı yeniden gir.')); return; }
      if (kod !== ilk) { ilk = ''; yaz(kd('ks.kl_yeni', 'Şifreni belirle'), kd('ks.kl_yeni_ac', 'Aklında kalacak 4 rakam gir.'), kd('ks.kl_tutmadi', 'İki şifre aynı olmadı, baştan gir.')); return; }
      var tuz = yeniId() + yeniId();
      ozet(tuz, kod).then(function (h) {
        GRUP.tercih(function (t) { t.kl = { t: tuz, h: h }; }).catch(function () { });
        KL.kapat();
        if (sonra) sonra();
      });
    });
  }
  function kilitle() { if (tercih().kl) kilitKoy(true); else sifreKur(function () { kilitKoy(true); }); }
  function kilitSor(sonra) {
    var bas = kd('ks.kl_ac', 'Kilidi aç'), not = kd('ks.kl_ac_ac', '4 rakamlı şifreni gir.');
    function acildi() { KL_YANLIS = 0; if (KL) KL.kapat(); kilitKoy(false); if (sonra) sonra(); }
    rakamPenceresi(bas, not, function (kod, yaz) {
      var kl = tercih().kl, kalan = Math.ceil((KL_BEKLE - Date.now()) / 1000);
      if (kalan > 0) { yaz(bas, not, kd('ks.kl_bekle', '{n} saniye sonra yeniden dene.').replace('{n}', kalan)); return; }
      if (!kl) { acildi(); return; }
      ozet(kl.t, kod).then(function (h) {
        if (h === kl.h) { acildi(); return; }
        if (++KL_YANLIS % 5 === 0) KL_BEKLE = Date.now() + 30000;
        yaz(bas, not, kd('ks.kl_yanlis', 'Şifre yanlış, yeniden dene.'));
      });
    }, function () {                                    /* şifresini unutan, hesabının şifresiyle açar; kilit şifresi silinir */
      var u = kullanici(), sifreli = u && (u.providerData || []).some(function (p) { return p && p.providerId === 'password'; });
      if (sifreli && typeof window.islemSifresiSor === 'function') window.islemSifresiSor(function () { GRUP.tercih(function (t) { t.kl = null; }).catch(function () { }); acildi(); });
      else KL.d.querySelector('.h').textContent = kd('ks.kl_cikis', 'Hesabından çıkıp yeniden girince kilit kalkar.');
    });
  }
  /* GÖRÜNÜM. Karanlık: sistem/koyu.js (Dark Reader, MIT) her sayfanın renklerini çevirir; resimlere dokunmaz. Kitap, defter ve vezin tablosu
     (renkleri hücre hücre yazılı) beyaz kalır, yazdırırken ve PDF alırken renkler geçici olarak eskiye döner. */
  /* rengi satır içinde yazılı olanlar: sözlük klavyesinin açık renkli tuşlarında harf koyu kalır */
  var KOYU_CSS = '.szk-tus[style*="--szk-bg"]{color:#181a1b!important;filter:brightness(.85)}';
  var KOYU_YOL = 'sistem/koyu.js?v=b95eaef8', GOR = 'acik';
  function kagitMi(u) { return /\/kitap\/|\/flipbooks\//.test(u || '') || defterMi(u) || /\/(defter|kaliplartablosu\w*)\.html/.test(u || ''); }
  function koyuAc(w) {
    var D = w.DarkReader;
    if (GOR !== 'koyu' || !D || w.__ksKoyu) return;
    w.__ksKoyu = 1;
    D.setFetchMethod(w.fetch.bind(w));
    D.enable({ brightness: 105, contrast: 95 }, { invert: [], css: KOYU_CSS, ignoreInlineStyle: ['svg *'], ignoreImageAnalysis: [], disableStyleSheetsProxy: false });
  }
  function koyuKapat(w) { try { if (w.__ksKoyu) { w.__ksKoyu = 0; w.DarkReader.disable(); } } catch (e) { } }
  function koyuBagla(w, u) {
    try {
      if (GOR !== 'koyu' || kagitMi(u)) { koyuKapat(w); return; }
      if (w.DarkReader) { koyuAc(w); return; }
      if (w.__ksKoyuIs) return;
      w.__ksKoyuIs = 1;
      var d = w.document, s = d.createElement('script'), h = w.html2canvas;
      s.src = kok(KOYU_YOL); s.onload = function () { try { koyuAc(w); } catch (e) { } }; s.onerror = function () { w.__ksKoyuIs = 0; s.remove(); };
      (d.head || d.documentElement).appendChild(s);
      w.addEventListener('beforeprint', function () { koyuKapat(w); });
      w.addEventListener('afterprint', function () { koyuAc(w); });
      var sar = function (f) {
        if (typeof f !== 'function') return f;
        var y = function () { koyuKapat(w); var g = function () { setTimeout(function () { koyuAc(w); }, 400); }, r = f.apply(this, arguments); r.then(g, g); return r; };
        Object.keys(f).forEach(function (k) { y[k] = f[k]; });
        return y;
      };
      h = sar(h);
      Object.defineProperty(w, 'html2canvas', { configurable: true, get: function () { return h; }, set: function (f) { h = sar(f); } });
    } catch (e) { }
  }
  function netCiz() {
    var n = $('ksNet'), t = bul(ETKIN), ol = GOR === 'net' && !(t && t !== ANA && kagitMi(t.u));
    if (ol && !n) { n = document.createElement('div'); n.id = 'ksNet'; document.body.appendChild(n); } else if (!ol && n) n.remove();
  }
  /* seçimler sayfaya: cihazdaki kopya her değiştiğinde ve hesap belli olunca */
  function tercihUygula() {
    var k = document.documentElement, e = ogrenciMi() ? tercihTemiz(null).e.b : tercih().e[ekranTuru()], boy = { kucuk: .85, orta: 1, buyuk: 1.25 }[e.cub];
    if (boy !== BOY) {
      BOY = boy; k.classList.toggle('ks-boy', boy !== 1); k.style.setProperty('--ks-boy', boy); olcu();
      window.dispatchEvent(new Event('resize'));
    }
    if (e.gor !== GOR) {
      GOR = e.gor; k.classList.toggle('ks-koyu', GOR === 'koyu');
      koyuBagla(window, '');
      SK.concat(YEDEK || []).forEach(function (t) { if (t.f && !t.g) try { koyuBagla(t.f.contentWindow, t.u); } catch (x) { } });
    }
    netCiz();
    if (e.yz && uidSimdi()) {
      var v = YAZI.v();
      if (YAZI.YER.some(function (x) { return v[x[0]] !== (e.yz[x[0]] || 100); })) YAZI.yaz(e.yz);
    }
  }
  GRUP.haber.push(tercihUygula);
  /* SİTE AÇILINCA: ana sayfa, kaldığı yer ya da hazır grup. Bir kez, öğretmen daha bir şey açmadıysa. Bu cihazda hesabın kopyası yoksa
     (ilk giriş) ayar hesaptan gelene dek beklenir. ACILDI olmadan «kaldığım yer» kaydı ezilmez. */
  var ACILDI = false, SON = yerelAl('kidefSonSekmeler');
  function acilisYap() {
    if (ACILDI) return;
    var uid = uidSimdi(), k = yerelAl('kidefSekmeGrup'), v, g;
    if (!uid || (BILINDI && !ogretmenMi())) return;
    if (!k || k.uid !== uid) return;
    ACILDI = true;
    if (DERIN || (window.KIDEF_UYGULAMA || {}).tur === 'sinif' || ETKIN !== 'ana' || SK.some(function (t) { return t !== ANA && (!t.p || t.acik); })) return;
    v = GRUP.yerel();
    if (v.t.ac === 'son' && SON && SON.uid === uid) { geriGetir({ a: SON.a, l: (SON.l || []).filter(function (x) { return x && (x.p || !/yenisekme\.html/.test(x.u)); }) }); sabitDiz(); }
    else if (v.t.ac === 'g' && (g = v.g.filter(function (x) { return x.id === v.t.acg; })[0])) grupAc(g.s);
  }
  /* kayıttaki sekmeler yerine konur: öndeki hemen, öbürleri arkada yüklenir */
  function geriGetir(k) {
    SK = [ANA];
    k.l.slice(0, 24 + SABIT_EN + 10).forEach(function (x) { var u = siteAdresi(x.u); if (u) SK.push({ id: String(x.id), u: u, ad: String(x.ad || ''), isim: x.isim || '', p: x.p ? siteAdresi(x.p) || '' : '', acik: x.acik, snf: x.snf, snfK: x.snfK || '', snfAd: x.snfAd || '', krn: +x.krn || 0, dsnf: x.dsnf || '', bag: x.bag || '', ek: x.ek || '', el: String(x.el || ''), acan: x.snf ? '' : 'ana', f: null, son: +x.son || 0 }); });
    if (k.a !== 'ana' && bul(k.a)) sec(k.a);
    arkadaYukle(SK.filter(function (t) { return t !== ANA && t.id !== ETKIN && !acilmamis(t); }).sort(function (a, b) { return b.son - a.son; }));
  }
  /* KISAYOLLAR: Alt (Mac'te Option) ile. Tarayıcının kendi Ctrl kısayollarına dokunulamaz. Mac'te yazı yazarken çalışmaz: Option orada harf yazar. */
  function kisayol(e) {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || KL || !destekci() || !tercih().kis || (e.getModifierState && e.getModifierState('AltGraph'))) return;
    var o = e.target, h = /^Key([A-Z])$/.exec(e.code || ''), n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || ''), l, i;
    if (MAC && o && (o.isContentEditable || /^(input|textarea|select)$/i.test(o.localName || ''))) return;
    h = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : h ? h[1] : '';
    if (n) { if (SK[n[1] - 1]) cubukSec(SK[n[1] - 1].id); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      l = SK.filter(function (t) { return t === ANA || !t.p || t.acik || t.id === ETKIN; }); i = l.indexOf(bul(ETKIN)) + (e.key === 'ArrowRight' ? 1 : -1);
      cubukSec(l[(i + l.length) % l.length].id);
    }
    else if (h === 'K') kapatIste(ETKIN);
    else if (h === 'G') { if (!kilitli()) geriAc(); }
    else if (h === 'Y') { if (!kilitli()) yeniSekme(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  }
  window.addEventListener('keydown', kisayol, true);
  function yeniSekme() { ac(siteAdresi(window.KidefSekmeCekirdek.YENI), { ad: kd('ks.yeni', 'Yeni sekme') }); }

  /* GÖMÜLÜ SEKMELER (23.12.2026) — öğretmen: "mümkün olduğunca index e birleştirelim diğer html leri", "index e gömersek
     daha kolay açılır". Küçük ve sık kullanılanlar ayrı sayfa yüklemez, ana sayfanın parçasıdır:
       okul   Sınıflarım (index.html?okul=1): ana sayfada gizli duran #siniflarim bölümünün KENDİSİ sekmeye taşınır, çıkınca yerine döner.
              Bina, kapı giydirmeleri ve düğmeler böylece hep aynıdır.
       yeni   «+» ve tek kategori listeleri (yenisekme.html?g=…): sistem/yenisekme.js gölge kökte çizer.
     Kitap, oyun, defter, sözlük ayrı dosya kalır; sabit olanların dosyaları önceden indirilir (onYukle). */
  var GOM_YER = null, YENI_CSS = 'sistem/yenisekme.css?v=4d15e88e';
  function gomuTur(u) {
    if (/\/index\.html\?okul=1(&kurum=[^&#]*)?$/.test(u)) return okulGor() || !ogrenciMi() ? 'okul' : '';
    return /\/yenisekme\.html(\?g=[a-z-]+)?$/.test(u) ? 'yeni' : '';
  }
  function gomuAc(t, tur) {
    var f = document.createElement('div');
    f.className = 'ks-cerceve ks-gom gizli ' + tur; f.tabIndex = -1; f.style.outline = 'none';
    t.f = f; t.g = tur; t.gu = t.u;
    document.body.appendChild(f);
    if (tur !== 'yeni') return;
    yeniYukle().then(function () {
      if (t.f !== f) return;
      var k = f.attachShadow({ mode: 'open' });
      k.innerHTML = '<link rel="stylesheet" href="' + YENI_CSS + '"><main class="yt" hidden dir="' + kac(document.documentElement.dir || 'ltr') + '"><h1 id="ytBaslik"></h1><div id="ytListe"></div></main>';
      k.firstChild.onload = k.firstChild.onerror = function () { k.querySelector('.yt').hidden = false; };
      t.yt = window.KidefYeniSekme.kur(k, (/\?.*$/.exec(t.gu) || [''])[0], true);
      k.addEventListener('click', function (e) { gomuTik(e, t); });
    }, function () {                                   /* betik gelmedi: sayfanın kendisi */
      if (t.f !== f) return;
      f.remove(); t.f = null; t.g = t.gu = ''; cerceve(t); if (ETKIN === t.id) sec(t.id);
    });
  }
  /* gömülü listeden seçilen sayfa AYNI sekmede açılır; geri dönünce liste yerindedir */
  function gomuTik(e, t) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var u = siteAdresi(a.href);
    if (!u) return;
    e.preventDefault();
    if (anasayfaMi(u)) { kapat(t.id); sec('ana'); return; }
    if (a.target === '_blank' || gomuTur(u) === 'okul') { ac(u); return; }
    if (defterMi(u)) {                                 /* «+» ızgarasındaki Defter: açık sınıfın defteri, tek defter sekmesinde */
      var ds = SK.filter(function (x) { return x !== ANA && (defterMi(x.p) || x.isim === 'kidefDefter'); })[0], k = acikSinif();
      kapat(t.id);
      if (ds && defterMi(ds.p)) { cubukSec(ds.id); return; }
      ac(k ? defterYolu(k) : u, { isim: 'kidefDefter' });
      return;
    }
    if (gomuTur(u)) {                                  /* kategori: aynı ızgarada açılır */
      t.u = t.gu = u; t.ad = sabitAd({ u: u }) || adKisalt(a.textContent);
      if (/yenisekme\.html$/.test(u)) t.ad = kd('ks.yeni', 'Yeni sekme');
      t.yt.git((/\?.*$/.exec(u) || [''])[0]); t.f.scrollTop = 0; ciz();
      return;
    }
    if (SK.some(function (x) { return x !== t && x !== ANA && (x.p === u || x.u === u); })) { kapat(t.id); ac(u); return; }        /* zaten sekmesi var */
    var f = t.f;
    t.f = null; t.g = ''; t.u = u; t.ad = adKisalt((a.querySelector('span') || a).firstChild.textContent) || t.ad;
    f.remove();
    sec(t.id);
  }
  /* sekmenin kurumu: bölüm sekmedeyken öbür binalar görünmez */
  function kurumGoster(t) {
    var K = t && kurumlar(), n = K ? kurumBul(K, t.u) : 0, st = $('ksKurumStil'), c = kurumSuz('.ks-gom.okul', n ? K.l[n - 1].id : '', n);
    if (!st) { if (!c) return; st = document.createElement('style'); st.id = 'ksKurumStil'; document.head.appendChild(st); }
    if (st.textContent !== c) { st.textContent = c; okulOlc(); }
  }
  /* kurum eklendi, silindi, adı değişti ya da liste hesaptan yeni geldi */
  var KURUM_IMZA = null;
  function kurumBak() {
    var K = ogretmenMi() ? kurumlar() : null;
    if (!K) return;
    var i = JSON.stringify([K.l, K.s]), eski = KURUM_IMZA, t = bul(ETKIN);
    if (i === eski) return;
    KURUM_IMZA = i;
    sabitDiz();
    if (!t || t.g !== 'okul') return;
    kurumGoster(t);
    var y = eski && JSON.parse(eski)[0], yeni = y && y.length && K.l.length > y.length ? K.l.filter(function (k) { return !y.some(function (x) { return x.id === k.id; }); })[0] : null;
    if (eski && y && !y.length && K.l.length) yeni = K.l[K.l.length - 1].id === 'GENEL' ? null : K.l[K.l.length - 1];
    if (yeni) ac(kurumYolu(yeni, K.l.indexOf(yeni)));                 /* sekmedeyken eklenen kurum kendi sekmesinde görünür */
  }
  setInterval(kurumBak, 1500);
  function okulTasi(t) {                              /* t: Sınıflarım sekmesi öne geldi · null: bölüm ana sayfaya döner */
    var b = $('siniflarim');
    if (t) kurumGoster(t);
    if (t && !b) {
      setTimeout(function () { if (ETKIN === t.id && t.g === 'okul') okulTasi(t); }, 200);
      return;
    }
    if (!b || (t ? t.f.contains(b) : !GOM_YER)) return;
    DIZILIYOR = true;
    if (t) { GOM_YER = document.createComment('siniflarim'); b.parentNode.replaceChild(GOM_YER, b); t.f.appendChild(b); }
    else { GOM_YER.parentNode.replaceChild(b, GOM_YER); GOM_YER = null; }
    if (!OKUL_IZ) OKUL_IZ = new MutationObserver(okulOlc);
    OKUL_IZ.disconnect();
    if (t) OKUL_IZ.observe(b, { childList: true, subtree: true });
    okulSigdir();
    setTimeout(function () { DIZILIYOR = false; duzenUygula(); }, 0);
  }
  /* OKUL EKRANA SIĞAR (Geylani, 25.12.2026: "masaüstü yatayda okul sekmesi açıldığında okul sığsın sabit olsun dikey scroll olmasın"):
     bina kutusuna sistem/okulgorsel.js'te sığdırılır; burada yatay ekranda çevresi daraltılır ve ölçü tazelenir. */
  var OKUL_YATAY = window.matchMedia('(orientation:landscape)'), OKUL_KF = 0, OKUL_IZ = null;
  function okulSigdir() {
    var b = $('siniflarim'), g = b && b.closest('.ks-gom.okul');
    if (g) g.classList.toggle('sig', OKUL_YATAY.matches);
    if (window.KidefOkulGorsel) KidefOkulGorsel.olc();
  }
  function okulOlc() { cancelAnimationFrame(OKUL_KF); OKUL_KF = requestAnimationFrame(okulSigdir); }
  window.addEventListener('resize', okulOlc);
  function cerceveAc(t) { var g = gomuTur(t.u); if (g) gomuAc(t, g); else cerceve(t); }
  /* yazı boyutu ayarı: çerçeve küçük kurulup büyütülür (ya da tersi); içindeki sayfa için tarayıcı yakınlaştırmasıyla aynıdır */
  function yaziCerceve(t) {
    var f = t.f, v, k;
    if (!f || t.g) return;
    v = window.KidefSekmeCekirdek.yazi.v();
    k = (/\/kitap\/|\/yenisekme\.html/.test(t.u) || defterMi(t.u) ? 100 : /\/index\.html\?(?=.*\b(sinif|materyal)=)/.test(t.u) || t === YEDEK ? v.sinif : v.sayfa) / 100;
    if (f._yz === k) return;
    f._yz = k;
    f.style.transformOrigin = k === 1 ? '' : '0 0';
    f.style.transform = k === 1 ? '' : 'scale(' + k + ')';
    f.style.width = k === 1 ? '' : 100 / k + '%';
    f.style.height = k === 1 ? '' : 'calc((100% - var(--ks-y,42px))/' + k + ')';
  }
  window.KidefSekmeCekirdek.yazi.haber.push(function () { SK.forEach(yaziCerceve); if (YEDEK) yaziCerceve(YEDEK); okulOlc(); });
  function cerceve(t) {
    var f = document.createElement('iframe');
    f.className = 'ks-cerceve gizli yukleniyor';
    f.title = t.ad || 'Sekme';
    f.setAttribute('allow', 'fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; display-capture; screen-wake-lock');
    f.setAttribute('allowfullscreen', '');
    f.addEventListener('load', function () { f.classList.remove('yukleniyor'); if (t.f !== f) return; try { baglan(f.contentWindow); } catch (e) { } });
    f.src = t.u;
    t.f = f; yaziCerceve(t);
    document.body.appendChild(f);
  }
  function acikSinif() { return sonSinif(SK, function (t) { return t.son || 0; }); }
  /* çubuktaki sabit Defter'e basıldı: açık sınıfın defteri */
  function cubukSec(id) {
    if (bul(id)) bul(id).don = '';                    /* çubuktan gelindi: dönüş düğmesi yalnız kelimeden gelince */
    var t = bul(id), k = t && id !== ETKIN && defterMi(t.p) ? acikSinif() : '';
    if (k && t.dsnf !== k) defterSinifa(t, k);
    sec(id);
  }
  function defterSinifa(t, k) {
    t.dsnf = k;
    if (t.f && defterGecir(t.f.contentWindow, k)) return;
    t.u = defterYolu(k);
    if (t.f) try { t.f.contentWindow.location.replace(t.u); } catch (e) { }
  }
  /* yeni açılan sınıfla istenen sayfalar (ayar: «Sınıf açılınca»), ayardaki sırayla. İlk sıradaki öne gelir, öbürleri arkada hazır bekler
     (sınıfın belli bir bölümü istendiyse, t.onde, sınıf listesi önde kalır). one: öne henüz hiçbir sekme alınmadı */
  function acilisAc(t, one) {
    if (ogretmenMi() === null) { t.acBek = 1; return; }                          /* hesap ya da rol henüz gelmedi: sabitDiz yeniden çağırır */
    t.acBek = 0;
    var a = acilis(t), y = [], ilk;
    if (!a) return;
    ilk = a.l[0]; t.son = Date.now();
    one = (one || ETKIN === t.id) && !t.onde;
    if (one && ilk.t !== 's') sec(ogeAc(ilk).id);                                  /* önce öndeki yüklenir */
    a.l.forEach(function (o) { y.push(o.t === 's' ? t : ogeAc(o)); });
    ciz(); arkadaYukle(y.filter(function (x) { return x.id !== ETKIN; }));
    function ogeAc(o) {
      var d = o.t === 'd' ? SK.filter(function (x) { return x !== ANA && (defterMi(x.p) || x.isim === 'kidefDefter'); })[0] : null;
      if (d) { if (d.id !== ETKIN) { defterSinifa(d, a.k); if (!d.acik || !d.f) d.ad = sayfaAd({ u: defterYolu(a.k) }, ''); d.acik = 1; } }
      else d = ac(o.u, { isim: o.t === 'd' ? 'kidefDefter' : '', arkada: true, ad: o.ad });
      if (o.t === 'd') d.dsnf = a.k;
      if (o.ek) d.ek = o.ek;
      if (!d.p) d.acan = t.id;                                                     /* kapatınca sınıf listesi gelir */
      d.son = Date.now();                                                          /* yer açmak için ilk kapanan bu olmasın */
      return d;
    }
  }
  function uyut(t) { if (t.g === 'okul') okulTasi(null); t.g = ''; t.yt = null; if (t.f) { var f = t.f; t.f = null; G.sil(t.id); f.remove(); } }
  /* bellekte en çok CANLI_EN sayfa. t'ye yer açılır: önce hiç açılmamış sabit sekme, sonra hazır sınıf sayfası, sonra en uzun süredir
     bakılmayan uyur. arkada: t arkada yüklenecek, ondan yeni bakılmış sekme uyutulmaz → yer var mı */
  function yerAc(t, arkada) {
    var c = SK.filter(function (x) { return x.f && !x.g && x !== t && x.id !== ETKIN; }).sort(function (a, b) { return (acilmamis(b) - acilmamis(a)) || (a.son || 0) - (b.son || 0); });
    while (canli() + (t.f ? 0 : 1) > CANLI_EN) {
      if (YEDEK && !(c[0] && acilmamis(c[0]))) { yedekSil(); continue; }
      if (!c[0] || (arkada && !acilmamis(c[0]) && (c[0].son || 0) >= (t.son || 0))) return false;
      uyut(c.shift());
    }
    return true;
  }
  function acilmamis(t) { return t.p && !t.acik ? 1 : 0; }
  function sec(id) {
    var t = bul(id), once = bul(ETKIN);
    if (!t) return;
    if (once && once !== t && once.g === 'okul') okulTasi(null);
    if (once && once !== t && once.f && aile(once) === 'sinif') try { once.f.contentDocument.activeElement.blur(); } catch (e) { }      /* yarım kalan yazı kaydedilsin */
    if (once && once !== t && once.f) { once.f.classList.add('gizli'); try { sustur(once.f.contentWindow, 0); } catch (e) { } }
    ETKIN = id; t.son = Date.now(); t.acik = 1;
    document.documentElement.classList.toggle('ks-onde', t !== ANA);
    if (t !== ANA) {
      if (!t.f) cerceveAc(t);
      if (!t.g) yerAc(t);
      t.f.classList.remove('gizli');
      if (t.g === 'okul') okulTasi(t); else if (t.yt) t.yt.tazele();
      try { t.f.focus({ preventScroll: true }); } catch (e) { }
      /* telefonun / tarayıcının geri tuşu: siteden çıkmasın, ana sayfaya dönsün */
      if (!ITILDI) { ITILDI = true; try { history.pushState({ kidefSekme: 1 }, ''); G.yaz('ust'); } catch (e) { } }
    } else { try { window.focus(); } catch (e) { } }
    document.documentElement.classList.toggle('ks-gomulu', !!t.g);
    netCiz(); ciz(); if (t.eski) tazeBak(); else tazeYokla(0);
  }
  function kapat(id) {
    var t = bul(id);
    if (!t || t === ANA) return;
    var i = SK.indexOf(t);
    if (ETKIN === id) { var d = bul(t.acan) || SK[i - 1] || ANA; sec(d.id); }
    uyut(t);
    if (t.p) { t.acik = 0; t.u = t.p; t.dsnf = t.ek = t.el = ''; t.ad = sabitAd({ u: t.p, ad: t.pad }); hazirla(); }                /* sabit sekme: simgesi kalır, sayfası arkada yeniden hazırlanır */
    else SK.splice(SK.indexOf(t), 1);
    ciz();
  }
  /* SABİT SEKMELER (Sınıflarım, Defter…): öğretmen girince ana sayfanın yanında simge olarak hazır durur. Girişsizde yalnız Sınıflarım. */
  function sabitDiz() {
    var o = ogretmenMi(), okul = siteAdresi(kok(YER[0][0])), l = o || onUid() ? GRUP.sabitler() : [{ u: okul, ad: '' }];
    if (o === null) return;
    if (!okulGor()) l = l.filter(function (x) { return yerBul(x.u) !== YER[0]; });
    if (BILINDI) SK.slice(1).forEach(function (t) {
      if (!t.p || l.some(function (x) { return x.u === t.p; })) return;
      var K = kurumId(t.p) && kurumlar();
      if (o && t.acik && !(K && !kurumBul(K, t.p))) { t.p = ''; return; }                                    /* sabitliği kalktı, sayfa açık: olağan sekme olur */
      if (ETKIN === t.id) sec('ana');
      uyut(t); SK.splice(SK.indexOf(t), 1);
    });
    var ilk = l.map(function (x) {
      var t = SK.filter(function (y) { return y.p === x.u; })[0] || SK.filter(function (y) { return y !== ANA && !y.p && y.u === x.u; })[0];
      if (!t) t = { id: yeniId(), u: x.u, ad: '', isim: '', acan: 'ana', f: null, son: 0, acik: 0 };
      else if (!t.p) t.acik = 1;
      t.p = x.u; t.pad = x.ad;
      if (/(^|\/)defter\.html/.test(x.u)) t.isim = 'kidefDefter';                 /* sitenin Defter düğmeleri de bu sekmeyi kullanır */
      if (!t.acik) t.ad = sabitAd(x);
      return t;
    });
    SK = [ANA].concat(ilk, SK.slice(1).filter(function (t) { return ilk.indexOf(t) < 0; }));      /* hesap belli değilken geri gelen öbür sabitler de durur */
    ciz();
    if (o === false) yedekSil();                                                   /* çıkış yapıldı: hazır sınıf sayfası kalmasın */
    if (o) { hazirla(); SK.filter(function (t) { return t.acBek; }).forEach(acilisAc); }
  }
  GRUP.haber.push(sabitDiz);
  GRUP.haber.push(duzenUygula);
  /* ANA SAYFA DÜZENİ: bölümler hesaptaki sıraya dizilir. Yan yana duran iki bölüm tek parçadır. */
  var BOLUM_AD = {
    'guncellemeler': 'Duyurular ve Galeri', 'siniflarim': 'Sınıflarım', 'imam-hatip': 'İmam Hatip', 'premium-kurslar': 'Premium Eğitim Paketleri', 'temel-beceriler': 'Alan Becerileri & Dilbilgisi',
    'oyunlar': 'Oyunlar', 'ikili': 'Etkileşimli Kitaplar, Sınıfiçi Materyaller', 'magaza': 'Mağaza', 'degerler-egitimi': 'Değerler Eğitimi', 'youtube-kanallari': 'Sosyal Hesaplar'
  };
  var ASIL = [], DIZILIYOR = false;
  function bolumler() {
    var h = $('home-hub-section');
    return h ? [].filter.call(h.children, function (e) { return (e.localName === 'section' && e.classList.contains('content-section') && e.id) || e.classList.contains('ikili-bolum'); }) : [];
  }
  function bolumNo(e) { return e.classList.contains('ikili-bolum') ? 'ikili' : e.id; }
  function duzenSira() {                              /* istenen sıra; kayıtta olmayan (sonradan eklenen) bölüm sitedeki komşusunun ardına girer */
    var k = ogretmenMi() ? GRUP.yerel().k.filter(function (x) { return ASIL.indexOf(x) >= 0; }) : [];
    if (!k.length) return ASIL.slice();
    ASIL.forEach(function (x, i) { if (k.indexOf(x) < 0) k.splice(i ? k.indexOf(ASIL[i - 1]) + 1 : 0, 0, x); });
    return k;
  }
  function duzenUygula() {
    var B = bolumler();
    B.forEach(function (e, i) {                       /* sitenin kendi sırası (Sınıflarım bölümü sonradan eklenir) */
      var n = bolumNo(e);
      if (ASIL.indexOf(n) < 0) ASIL.splice(i ? ASIL.indexOf(bolumNo(B[i - 1])) + 1 : 0, 0, n);
    });
    var s = duzenSira(), y = B.slice().sort(function (a, b) { return s.indexOf(bolumNo(a)) - s.indexOf(bolumNo(b)); });
    if (!y.some(function (e, i) { return e !== B[i]; })) return;
    DIZILIYOR = true;
    var iz = B.map(function (e) { var c = document.createComment(''); e.parentNode.replaceChild(c, e); return c; });
    iz.forEach(function (c, i) { c.parentNode.replaceChild(y[i], c); });
    setTimeout(function () { DIZILIYOR = false; }, 0);
  }
  function duzenListe() {
    var g = {};
    bolumler().forEach(function (e) { g[bolumNo(e)] = getComputedStyle(e).display !== 'none'; });
    return duzenSira().filter(function (x) { return g[x]; }).map(function (x) { return { id: x, ad: kd('ks.b_' + x, BOLUM_AD[x] || x) }; });
  }
  function girisIzle(kalan) {                         /* Firebase ana sayfada bizden sonra kurulur */
    var a = null;
    try { a = window.firebase && firebase.apps && firebase.apps.length ? firebase.auth() : null; } catch (e) { }
    if (!a) { if (kalan > 0) setTimeout(function () { girisIzle(kalan - 1); }, 500); return; }
    var no = 0, onceki;
    a.onAuthStateChanged(function (u) {
      var uid = u ? u.uid : '', bu, n = 0;
      if (uid === onceki) return;
      bu = ++no; onceki = uid; BILINDI = true;
      (function yokla() {                             /* rol hesaptan sonra gelir */
        if (bu !== no) return;
        sabitDiz(); duzenUygula(); destekUygula(); tercihUygula();
        if (!u) try { localStorage.removeItem('kidefTahtaKilit'); } catch (e) { }
        acilisYap();
        var o = ogretmenMi();
        if (o) { setTimeout(function () { yeniYukle().catch(function () { }); onYukle(); }, 5000); hazirla(3000); GRUP.al().then(function () { acilisYap(); if (GRUP.bekleyen()) GRUP.gonder(0).catch(function () { }); }).catch(function () { }); return; }                      /* başka cihazda değişen sabitler ve gruplar */
        if (u && n++ < 40) setTimeout(yokla, n < 10 ? 500 : 2000);
      })();
    });
  }
  /* HAZIR BEKLEYENLER (Geylani, 24.12.2026: "ayarlardan hazır sekmeleri seçince index açıldığında o sekmeler arkaplanda açılsın,
     hazırda dursun"): sabit sekmelerin sayfaları tek tek arkada yüklenir, çubukta simge kalır. Öndeki sayfaya her zaman yer
     bırakılır (HAZIR_EN - 1); sığmayanın ve zayıf cihazın dosyaları yalnız indirilir (onYukle). */
  var HAZ = 0, OGE = null, YEDEK = null;
  function zayif() { var b = navigator.connection || {}; return b.saveData || /2g/.test(b.effectiveType || '') || document.documentElement.classList.contains('dusuk-guc'); }
  function canli() { return SK.filter(function (x) { return x.f && !x.g; }).length + (YEDEK ? 1 : 0); }
  function hazirla(ms) {
    clearTimeout(HAZ);
    HAZ = setTimeout(function () {
      if (ARKA_IS) return;                                                         /* önce açılmış sekmeler; onlar bitince yeniden çağrılır */
      if (yedekKur()) return;
      if (!ogretmenMi() || zayif() || canli() >= HAZIR_EN - 1) return;
      var t = SK.filter(function (x) { return x.p && !x.f && !gomuTur(x.u) && x.id !== ETKIN; })[0];
      if (!t) return;
      cerceveAc(t); ciz();
      var bitti = 0, sonra = function () { if (!bitti) { bitti = 1; hazirla(900); } };
      t.f.addEventListener('load', sonra); setTimeout(sonra, 15000);
    }, ms || 2500);
  }
  /* HAZIR SINIF (Geylani, 26.12.2026: "bi sınıfa basınca hızlıca açılmalı neden geç açılıyor"): her sınıf sekmesi index.html'yi bütün
     betikleriyle yeniden yüklüyordu; dosyalar cihazda olsa da bu saniyeler sürer. Artık arkada bir sınıf sayfası yüklenmiş bekler (YEDEK);
     sınıfa basınca o sekme olur, içinde sınıf seçilir (sistem/sinifbag.js › gec), ardından yenisi hazırlanır. Yer yoksa daha hiç
     açılmamış bir sabit sekmenin hazır sayfası yerini bırakır; öğretmenin açtığı sayfa kapatılmaz. → hazırlık sürüyor mu */
  function yedekSil() { if (YEDEK) { var f = YEDEK.f; YEDEK = null; f.remove(); } }
  function yedekKur() {
    if (!ogretmenMi()) { if (ogretmenMi() === false) yedekSil(); return false; }
    if (YEDEK || (window.KIDEF_UYGULAMA || {}).tur === 'sinif') return false;                 /* sınıf uygulaması tek sınıfı açar */
    var b = navigator.connection || {};                                            /* yavaş işlemcide de hazırlanır: en çok orada beklenir */
    if (navigator.deviceMemory <= 2 || (!window.KIDEF_UYGULAMA && (b.saveData || /2g/.test(b.effectiveType || '')))) return false;
    var v = okulVeri(), k = yerelAl('ll_son_sinif') || {}, l = k.l, c = k.c;
    if (!v) return false;
    if (!(v.levels[l] && v.levels[l].classes && v.levels[l].classes[c])) {
      l = Object.keys(v.levels).filter(function (x) { return Object.keys(v.levels[x].classes || {}).length; })[0];
      if (!l) return false;
      c = Object.keys(v.levels[l].classes)[0];
    }
    if ($('acilis')) { hazirla(300); return true; }                                /* açılış canlandırması takılmasın */
    if (canli() + 1 > CANLI_EN) {
      var bos = SK.filter(function (x) { return x.p && !x.acik && x.f && !x.g && x.id !== ETKIN; })[0];
      if (!bos) return false;
      uyut(bos);
    }
    var t = { id: yeniId(), u: sinifYolu(l, c), ad: '', isim: '', acan: 'ana', f: null, son: 0 }, bitti = 0;
    cerceve(t); YEDEK = t;
    t.f.setAttribute('aria-hidden', 'true'); t.f.tabIndex = -1;
    var sonra = function () { if (!bitti) { bitti = 1; hazirla(900); } };
    t.f.addEventListener('load', sonra); setTimeout(sonra, 15000);
    return true;
  }
  /* u bir sınıfsa ve hazır sayfa işe yarıyorsa: o sayfa, sınıfı seçilmiş olarak → sekme; değilse null */
  function yedekAl(u) {
    var m = /\/index\.html\?sinif=([^&#]+)&sube=([^&#]+?)(&bolum=kazanim)?$/.exec(u), n = materyalNo(u), t = YEDEK, w, oldu = false;
    if (!(m || n) || !t) return null;
    try { w = t.f.contentWindow; oldu = n ? w.KidefSinifBag.gecMateryal(n, new URL(u, KOK).searchParams.get('kurum') || '') : w.KidefSinifBag.gec(decodeURIComponent(m[1]), decodeURIComponent(m[2]), m[3] ? 'kazanim' : ''); } catch (e) { }
    if (!oldu) { yedekSil(); return null; }                                       /* daha betikleri gelmedi: olağan yoldan açılır */
    YEDEK = null;
    t.f.removeAttribute('aria-hidden'); t.f.removeAttribute('tabindex');
    t.u = u; t.ad = '';
    return t;
  }
  /* arkada yüklenen sayfa kendi kutusunu odaklarsa yazılan yer kaybolmasın */
  document.addEventListener('focusin', function (e) { if (e.target.localName !== 'iframe') OGE = e.target; });
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (!a || a.localName !== 'iframe' || !a.classList.contains('ks-cerceve') || !a.classList.contains('gizli')) return;
      a.blur(); window.focus();
      if (OGE && OGE.isConnected) try { OGE.focus({ preventScroll: true }); } catch (e) { }
    }, 0);
  });
  /* yeni sekme (ya da aynı adres / aynı ad açıksa o sekme) */
  function ac(u, s) {
    s = s || {};
    var isim = s.isim && !/^_/.test(s.isim) ? s.isim : '';
    var t = SK.filter(function (x) { return x !== ANA && (x.u === u || x.p === u || (isim && x.isim === isim) || ayniKitap(x, u)); })[0], kk = '', yeni;
    var vz = vezBul(SK, u);
    if (vz) { t = vz; kk = vezKokAl(u); if (t.f && !t.g && (!kk || vezKok(t.f.contentWindow, kk))) u = t.u; }      /* açık sayfa kaldığı yerden */
    yeni = !t;
    if (t && ayniKitap(t, u)) u = t.u;
    if (t && vz && !t.p && !s.arkada && t.id !== ETKIN && vezNo((bul(ETKIN) || {}).u) >= 0) t.acan = ETKIN;      /* kapanınca gelinen sayfaya */
    if (t && kk && ETKIN !== 'ana' && ETKIN !== t.id) t.don = ETKIN;
    if (t) {
      if (t.p && !t.acik) { if (kk && t.f && t.u !== u) try { t.f.contentWindow.location.assign(u); } catch (e) { } t.u = u; t.acik = 1; }
      else if (t.u !== u && (t.p !== u || (isim && t.isim === isim))) { t.u = u; t.ad = ''; if (t.g) uyut(t); else if (t.f) try { t.f.contentWindow.location.assign(u); } catch (e) { } }
    } else {
      if (SK.filter(function (x) { return !x.p || x.acik; }).length >= tercih().en) {
        var e = SK.slice(1).filter(function (x) { return x.id !== ETKIN && !x.p; }).sort(function (a, b) { return (a.son || 0) - (b.son || 0); })[0];
        if (e) { kapandi(e); uyut(e); SK.splice(SK.indexOf(e), 1); }
      }
      var once = !s.arkada && !s.onde && !s.yalniz && (acilis({ u: u }) || { l: [{}] }).l[0].t;      /* öne gelecek sayfa ('s': sınıf listesi). Kazanım defteriyse hazır sayfa onun */
      if (once === 's') once = '';
      t = (once !== 'k' && yedekAl(u)) || { id: yeniId(), u: u, f: null, son: 0 };
      if (s.onde) t.onde = 1;
      t.ad = adKisalt(s.ad) || sayfaAd({ u: u }, ''); t.isim = isim; t.acan = ETKIN; if (vezKokAl(u) && vezNo(u) === 0 && ETKIN !== 'ana') t.don = ETKIN;
      if (t.f) { adAl(t, t.f.contentWindow); hazirla(); }                          /* hazır sayfanın adı bu sınıfsa ad değişmez, haber de gelmez: buradan okunur */
      ekDevral(bul(ETKIN), t);
      var yan = tercih().yer === 'yan' && !s.arkada ? SK.indexOf(bul(ETKIN)) : 0;      /* ayar: baktığım sekmenin yanında; sabitlerin arasına girmez */
      if (yan > 0) { while (SK[yan + 1] && SK[yan + 1].p) yan++; SK.splice(yan + 1, 0, t); } else SK.push(t);
    }
    okulAc(SK, t, function (a, ad) { var o = { id: yeniId(), u: a, ad: ad, isim: '', acan: 'ana', f: null, son: 0 }; SK.push(o); return o; });
    if (!s.arkada && !once) sec(t.id);                                             /* yoksa öndekini acilisAc getirir */
    if (yeni && !s.yalniz && aile(t) === 'sinif') acilisAc(t, !!once);
    return t;
  }
  function grupAc(l) {
    var T = l.map(function (x) { var t = ac(x.u, { ad: x.ad, arkada: true }); t.son = Date.now(); return t; }), ilk = T[0];
    if (!ilk) return;
    T.forEach(function (t) { t.son = Date.now(); });
    sec(ilk.id);
    arkadaYukle(T);
  }
  /* AÇILMIŞ SEKME HAZIR BEKLER (Geylani, 26.12.2026: "açılmış olan bi sekmeye girince biraz zaman alıyor, direkt açılsın … açılmış olan
     sekmeler zaten uygulamalarda hazır olmalı"): sınıfla ya da grupla açılan ve yenilemede geri gelen sekmeler sırayla arkada yüklenir,
     biri bitince öbürü başlar. Eskiden 4 GB bellekli cihazda hiç yüklenmiyor, sayfa ilk basışta açılıyordu. Yalnız 2 GB ve altında yapılmaz. */
  var ARKA = [], ARKA_IS = false;
  function arkadaYukle(T) {
    if (navigator.deviceMemory <= 2) return;
    T.forEach(function (t) { if (ARKA.indexOf(t) < 0) ARKA.push(t); });
    if (!ARKA_IS) { ARKA_IS = true; arkaSira(300, 40); }
  }
  function arkaSira(ms, bekle) {                      /* bekle: öndeki sayfa yüklenirken en çok kaç kez beklenir */
    setTimeout(function () {
      var o = bul(ETKIN), t = null, bitti = 0;
      if (bekle > 0 && o && o.f && !o.g && o.f.classList.contains('yukleniyor')) { arkaSira(250, bekle - 1); return; }
      while (ARKA.length && !t) { t = ARKA.shift(); if (t.f || SK.indexOf(t) < 0 || !yerAc(t, true)) t = null; }
      if (!t) { ARKA_IS = false; hazirla(); return; }
      cerceveAc(t); ciz();
      var sonra = function () { if (!bitti) { bitti = 1; arkaSira(200, 40); } };
      t.f.addEventListener('load', sonra); setTimeout(sonra, t.g ? 0 : 8000);
    }, ms);
  }
  /* sekmedeki sayfa açıldı: <head>'de sistem/kapi.js çağırır; kapısız sayfada çerçevenin load olayı */
  /* sayfanın kendi «tam ekran» düğmesi: bütün site tam ekran olur, çubuk (ve çıkış) görünür kalır */
  function tamBagla(w, d) {
    try {
      var E = w.Element.prototype, istek = E.requestFullscreen;
      if (!istek) return;
      E.requestFullscreen = function () { return this === d.documentElement || this === d.body ? TAM.ac() : istek.apply(this, arguments); };
      var asilOge = Object.getOwnPropertyDescriptor(w.Document.prototype, 'fullscreenElement'), asilCik = d.exitFullscreen;
      Object.defineProperty(d, 'fullscreenElement', { configurable: true, get: function () { return asilOge.get.call(d) || (TAM.acik() && !cerceveTam() ? d.documentElement : null); } });
      d.exitFullscreen = function () { return asilOge.get.call(d) ? asilCik.call(d) : TAM.kapat(); };
    } catch (e) { }
  }
  function kabukPencere() { try { return KABUK && KABUK.contentWindow; } catch (e) { return null; } }
  /* Yarım kalan iş var mı? Sayfaların «kaydedilmedi» uyarısı (beforeunload) sorulur; varsa tarayıcının kendi yenilemesi sorsun. */
  function kaydedilmemis(w) {
    try {
      var e = new w.Event('beforeunload', { cancelable: true });
      w.dispatchEvent(e);
      if (e.defaultPrevented) return true;
      for (var i = 0; i < w.frames.length; i++) if (kaydedilmemis(w.frames[i])) return true;
    } catch (x) { }
    return false;
  }
  /* AÇIK SEKME ESKİ KALMAZ (Geylani, 1.1.2027: «masaüstünde irab kısmı için göremiyorum uygulamalar için güncellemiyor musun»): sayfanın
     yenisi iner ama önceden açılmış sekme eski hâliyle dururdu. Açık sayfalar ara ara sorulur. Değişen sekmeye hiç dokunulmadıysa ya da
     yarım saattir dokunulmuyorsa kendiliğinden yenilenir; kullanılıyorsa bozulmaz, yenile düğmesinde nokta çıkar. Ana sayfa, sınıf, kitap ve
     defter kendiliğinden yenilenmez. */
  var TZ_SON = 0, TZ_IS = false, TZ_BOSTA = 30 * 60e3, TZ_ARA = 5 * 60e3;
  function tazeBagla(w, t) {
    t.tz = ''; t.eski = 0; t.dok = 0;
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (o) { w.addEventListener(o, function () { t.dok = Date.now(); }, { capture: true, passive: true }); });
  }
  function tazeDamga(d, u) {                          /* sayfanın çağırdığı betik ve biçimlerin sürümü: { yol: damga } */
    var m = {};
    [].forEach.call(d.querySelectorAll('script[src],link[href]'), function (e) {
      try { var y = new URL(e.getAttribute('src') || e.getAttribute('href'), u), v = y.searchParams.get('v'); if (v) m[y.pathname] = v; } catch (x) { }
    });
    return m;
  }
  function tazeSor(t) {                               /* → söz: bu sayfanın yenisi çıktı mı (t.eski) */
    var w, u;
    try { w = t === ANA ? window : t.f.contentWindow; if (w.document.readyState === 'loading') return Promise.resolve(); u = w.location.origin + w.location.pathname; } catch (e) { return Promise.resolve(); }
    return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok && /html/.test(r.headers.get('content-type') || '') ? r.text() : ''; }).then(function (h) {
      if (!h || (t !== ANA && (!t.f || t.f.contentWindow !== w || w.location.origin + w.location.pathname !== u))) return;
      var iz = h.length, i;
      for (i = 0; i < h.length; i++) iz = (iz * 31 + h.charCodeAt(i)) | 0;
      iz = u + iz;
      if (t.tzY !== iz) {                              /* bu sürüm için bir kez yenilendi: yeniden denenmez */
        var a = tazeDamga(w.document, u), b = tazeDamga(new DOMParser().parseFromString(h, 'text/html'), u);
        if ((t.tz && t.tz !== iz) || Object.keys(b).some(function (k) { return a[k] && a[k] !== b[k]; })) t.eski = iz;
      }
      t.tz = iz;
    }).catch(function () { });
  }
  function tazeBos(t) {                               /* yenilenirse bir şey kaybolmaz mı */
    try {
      var w = t.f.contentWindow, d = w.document, o = d.activeElement;
      if (o && o.localName === 'iframe') t.dok = t.id === ETKIN ? Date.now() : t.dok || t.son;      /* içindeki oyuna basılmış: dokunuş buraya gelmez */
      if (t.dok && Date.now() - t.dok < TZ_BOSTA) return false;
      if ((w.__ksCalan && w.__ksCalan.size) || [].some.call(d.querySelectorAll('video,audio'), function (m) { return !m.paused; })) return false;
      return !(t.id === ETKIN && cerceveTam()) && !kaydedilmemis(w);
    } catch (e) { return false; }
  }
  function tazeBak() {
    if (TZ_IS || document.hidden || window.__kidefKabuk || KABUK) return;
    TZ_IS = true; TZ_SON = Date.now();
    SK.reduce(function (s, t) {
      if (t !== ANA && (!t.f || t.g)) return s;
      return s.then(function () { return t.eski ? 0 : tazeSor(t); }).then(function () {
        if (!t.eski || t === ANA || !t.f || /\/(index\.html)?([?#]|$)/.test(t.u) || defterMi(t.u) || !tazeBos(t)) return;
        t.tzY = t.eski; t.eski = 0;
        t.f.contentWindow.location.reload();
      });
    }, Promise.resolve()).catch(function () { }).then(function () { TZ_IS = false; ciz(); });
  }
  function tazeYokla(ms) { setTimeout(function () { if (Date.now() - TZ_SON > 60e3) tazeBak(); }, ms); }      /* uygulama yeniyi pencereye dönünce indirir: biraz beklenir */
  function tazeKur() {
    [20e3, 90e3].forEach(function (ms) { setTimeout(tazeBak, ms); });
    setInterval(tazeBak, TZ_ARA);
    window.addEventListener('focus', function () { tazeYokla(8000); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tazeYokla(8000); });
  }
  function yenile() {
    if (KABUKTA) { kaydet(); return KABUKTA.KidefSekme.yenile(); }                /* kabuk bir tane olur: çerçevesini değiştirir */
    if (!TAM.acik()) { location.reload(); return Promise.resolve(); }
    var hedef = location.pathname + '?yenile=' + Date.now().toString(36);
    return fetch(hedef, { cache: 'reload' }).then(function (r) {                    /* site ulaşılmıyorsa eldeki sayfa bozulmasın */
      if (!r.ok) throw new Error('http ' + r.status);
      if (!TAM.acik() || kaydedilmemis(KABUK ? KABUK.contentWindow : window)) { location.reload(); return; }
      try { sessionStorage.setItem('kidefYenile', '1'); } catch (e) { }
      if (!KABUK) kabukOl(); else KABUK.remove();
      KABUK = document.createElement('iframe');
      KABUK.title = 'kidefarapca.com';
      KABUK.setAttribute('allow', 'fullscreen; clipboard-read; clipboard-write; autoplay; microphone; camera; display-capture; screen-wake-lock');
      KABUK.setAttribute('allowfullscreen', '');
      KABUK.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;margin:0;background:#fff;z-index:2147483000';
      KABUK.src = hedef;
      document.body.appendChild(KABUK);
      KABUK.focus();
    });
  }
  /* Eski sayfa durur: kayıtlarını yazar (pagehide), canlı bağlantıları kapanır, zamanlayıcıları ve içeriği kalkar. */
  function kabukOl() {
    kaydet();
    try { window.dispatchEvent(new Event('pagehide')); } catch (e) { }
    window.__kidefKabuk = true;                                                    /* index.html başındaki süzgeç: eski dinleyiciler artık çalışmaz */
    try { firebase.database().goOffline(); } catch (e) { }
    try { firebase.firestore().terminate().catch(function () { }); } catch (e) { }
    var i, n = setTimeout(function () { }, 0), k = requestAnimationFrame(function () { });
    for (i = 1; i <= n; i++) clearTimeout(i);
    for (i = 1; i <= k; i++) cancelAnimationFrame(i);
    SK = [ANA]; ETKIN = 'ana'; CB = null;
    document.documentElement.className = '';
    document.documentElement.style.cssText = 'overflow:hidden!important';
    document.body.style.cssText = 'margin:0!important;padding:0!important';
    document.body.innerHTML = '';
  }
  function baglan(w) {
    if (KABUK && w === kabukPencere()) {
      try {
        if (w.location.href === 'about:blank') return false;
        if (!w.document.__kidefSekme) { w.document.__kidefSekme = 1; w.__kidefSekme = w.__kidefUst = true; tamBagla(w, w.document); }
        return true;
      } catch (e) { return false; }
    }
    var t = pencereninSekmesi(w), d;
    if (!t) return false;
    try { d = w.document; if (w.location.href === 'about:blank') return false; } catch (e) { return false; }   /* site dışına çıktı */
    if (d.__kidefSekme) { adAl(t, w); return true; }
    d.__kidefSekme = 1;
    w.__kidefSekme = true;
    if (t === YEDEK) w.__kidefYedek = true;
    var u = w.location.pathname + w.location.search + w.location.hash;
    if (anasayfaMi(u)) { setTimeout(function () { if (t.f && t.f.contentWindow === w) { kapat(t.id); sec('ana'); } }, 0); return true; }   /* «Ana sayfa» = ana sekme */
    t.u = u; G.bak(t.id, w); yaziCerceve(t);
    evGizle(d); sesBagla(w, t); tazeBagla(w, t); koyuBagla(w, u); if (t.id === ETKIN) netCiz();
    w.addEventListener('keydown', kisayol, true);
    /* geri.js ve kitaplar «yeni sekmede mi açıldım» diye opener'a bakar */
    try { w.opener = (bul(t.acan) && bul(t.acan).f) ? bul(t.acan).f.contentWindow : window; } catch (e) { }
    try { w.close = function () { setTimeout(function () { kapatIste(t.id); }, 0); }; } catch (e) { }
    try {
      var asil = w.open;
      w.open = function (url, isim, oz) {
        var a = url ? sekmelikMi(new w.URL(url, d.baseURI).href, oz) : '';
        if (!a) return asil.apply(w, arguments);
        var y = ac(sinifliKitap(t, a), { isim: isim }); return pencere(y);
      };
    } catch (e) { }
    try {
      var h = w.history, geri = h.back, git = h.go;
      var adim = function (asilG) {
        var r = G.geri(t.id, w, asilG);
        if (r === null) asilG(); else if (r === 'yok') geriListe(t);
      };
      h.back = function () { adim(function () { geri.call(h); }); };
      h.go = function (n) { n = +n || 0; if (n === -1) h.back(); else git.call(h, n); };
    } catch (e) { }
    w.addEventListener('click', function (e) { bagTik(e, w, t); });
    w.addEventListener('hashchange', function () { t.u = w.location.pathname + w.location.search + w.location.hash; G.bak(t.id, w); kaydet(); });
    tamBagla(w, d);
    var geldi = function () { if (t.f) t.f.classList.remove('yukleniyor'); adAl(t, w); };
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', geldi); else geldi();
    w.addEventListener('load', function () {
      adAl(t, w);
      try { new w.MutationObserver(function () { adAl(t, w); }).observe(d.head, { childList: true, subtree: true, characterData: true }); } catch (e) { }       /* başlık sonradan değişirse */
    });
    kaydet();
    return true;
  }
  /* window.open'ın döndürdüğü: gömülü sekmenin penceresi yoktur, açıldığı bilinsin */
  function pencere(t) { return t.g ? { closed: false, focus: function () { }, close: function () { kapatIste(t.id); } } : t.f && t.f.contentWindow; }
  function geriListe(t) {                             /* sekmenin ilk sayfasından geri: listeden açıldıysa liste, değilse sekme kapanır */
    if (!t.gu || !t.f || t.g) { kapatIste(t.id); return; }
    uyut(t); t.u = t.gu; t.ad = sabitAd({ u: t.u }) || kd('ks.yeni', 'Yeni sekme');
    if (ETKIN === t.id) sec(t.id); else ciz();
  }
  function cerceveTam() { try { return document.fullscreenElement && document.fullscreenElement.localName === 'iframe'; } catch (e) { return false; } }
  function adAl(t, w) {
    try {
      if (!t.f || t.f.contentWindow !== w) return;
      G.bak(t.id, w);
      if (/\/defter\.html$/.test(w.location.pathname) || (materyalNo(t.u) && /[?&]sube=/.test(w.location.search))) t.u = w.location.pathname + w.location.search;      /* defter kendi içinde başka sınıfa geçti */
      var ad = sayfaAd(t, w.document.title) || t.ad || t.u.replace(/^.*\/|\.html.*$/g, '');
      if (ad !== t.ad) { t.ad = ad; t.f.title = ad; }
      ciz();
    } catch (e) { }
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (tur) {
    document.addEventListener(tur, function () {
      SK.concat(KABUK ? [{ f: KABUK }] : []).forEach(function (t) { try { if (t.f && !cerceveTam()) t.f.contentDocument.dispatchEvent(new t.f.contentWindow.Event('fullscreenchange', { bubbles: true })); } catch (e) { } });
    });
  });
  /* yeni sekme açan bağlantı (sayfanın kendi dinleyicilerinden SONRA: kartların iki aşamalı dokunuşu, kilitler bozulmaz) */
  function bagTik(e, w, t) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.hasAttribute('download')) return;
    var h = (a.getAttribute('target') || '').toLowerCase();
    if (!h || h === '_self') {                         /* ana sayfadaki düz bağlantı da siteyi bırakıp gitmez */
      var ic = !t && baskaSayfa(a.href);
      if (ic) { e.preventDefault(); ac(ic); }
      return;
    }
    if (h === '_top' || h === '_parent') {
      if (t && siteAdresi(a.href)) { e.preventDefault(); w.location.assign(a.href); }        /* ana sayfanın kendisi değişmesin */
      return;
    }
    var u = sekmelikMi(a.href);
    if (!u) return;
    e.preventDefault();
    ac(sinifliKitap(t, u), { isim: a.getAttribute('target') });
  }
  /* ana sayfanın yerine geçecek adres: sitenin index dışındaki bir sayfası ya da bir sınıf / okul; değilse '' */
  function baskaSayfa(u) {
    var a = siteAdresi(u), y = a.replace(/[?#].*$/, '');
    if (!/(\.html?|\/)$/i.test(y) || /\/indeks\.html$/i.test(y)) return '';
    if (/\/(index\.html)?$/i.test(y) && anaKlasor(y)) return /[?&](sinif=[^&]+&sube=[^&]|materyal=\d|okul=1)/.test(a) ? a : '';
    return a;
  }
  window.addEventListener('click', function (e) { bagTik(e, window, null); });
  /* betikle gidiş (location.href = …) de sekmede açılır; tarayıcı desteklemiyorsa eskisi gibi */
  if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigate', function (e) {
    if (window.__kidefKabuk || !e.cancelable || e.navigationType === 'reload' || e.navigationType === 'traverse' || e.hashChange || e.formData || e.downloadRequest !== null || e.destination.sameDocument) return;
    var u = baskaSayfa(e.destination.url);
    if (u) { e.preventDefault(); ac(u); }
  });
  window.open = function (url, isim, oz) {
    var a = url ? sekmelikMi(url, oz) : '';
    if (!a) return asilAc.apply(window, arguments);
    var t = ac(a, { isim: isim });
    return pencere(t);
  };
  window.addEventListener('popstate', function () {
    if (ITILDI && !(history.state && history.state.kidefSekme)) { ITILDI = false; if (ETKIN !== 'ana') sec('ana'); }
  });

  /* SINIF HER ZAMAN KENDİ SEKMESİNDE: fn(w) sınıf ekrana gelince o sekmenin penceresiyle çağrılır (ör. Etkinlikler'e geç) */
  function sinifYolu(l, c) { return siteAdresi('index.html?sinif=' + encodeURIComponent(l) + '&sube=' + encodeURIComponent(c)); }
  function sinifAc(l, c, fn) {
    var t = ac(sinifYolu(l, c), { onde: !!fn }), n = 0;
    if (fn) (function bak() {
      var w = t.f && t.f.contentWindow, a = null;
      try { a = w.document.querySelector('#content .tab-panel.active') && w.llAktifSinif && w.llAktifSinif(); } catch (e) { }
      if (a && a.lId === l && a.cId === c) { try { fn(w); } catch (e) { } return; }
      if (n++ < 80) setTimeout(bak, 250);
    })();
    return t;
  }
  /* son bakılan sınıf; yoksa okul */
  function sonSinifAc(fn) {
    var k = yerelAl('ll_son_sinif'), d = null;
    try { d = data.levels[k.l].classes[k.c]; } catch (e) { }
    if (d) sinifAc(k.l, k.c, fn); else ac(kurumYolu({}, 0));
  }

  /* gömülü sekmedeki bir düğme ana sayfanın görünümünü değiştirdi (ör. Listelerim): ana sekme öne gelir */
  function gorunumBagla() {
    var asil = window.changeView;
    if (typeof asil !== 'function' || asil.__ks) return;
    window.changeView = function (v) {
      if (v === 'listelerim-section' && ogretmenMi()) { sonSinifAc(); return; }              /* sınıf listesi ana sayfanın yerine geçmez */
      var t = bul(ETKIN);
      if (t && t.g && v && v !== 'home-hub-section') sec('ana');
      return asil.apply(this, arguments);
    };
    window.changeView.__ks = 1;
  }
  /* ÖN YÜKLEME: sabit sekmelerin sayfası ve betikleri boş anda tarayıcı belleğine iner; ilk basışta beklenmez */
  var ONCEDEN = {};
  function onYukle() {
    var b = navigator.connection || {};
    if (b.saveData || /2g/.test(b.effectiveType || '') || !ogretmenMi()) return;
    var l = GRUP.sabitler().map(function (x) { return x.u; }).filter(function (u) { return !gomuTur(u) && !/\/(kitap|flipbooks)\//.test(u) && !ONCEDEN[u]; });
    (function sirada() {
      var u = l.shift();
      if (!u) return;
      ONCEDEN[u] = 1;
      fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
        var d = new DOMParser().parseFromString(h, 'text/html');
        [].forEach.call(d.querySelectorAll('script[src],link[rel=stylesheet][href]'), function (e) {
          var js = e.localName === 'script', y = new URL(e.getAttribute(js ? 'src' : 'href'), kok(u)).href;
          if (y.indexOf(location.origin) || ONCEDEN[y]) return;
          ONCEDEN[y] = 1;
          var p = document.createElement('link'); p.rel = 'prefetch'; p.as = js ? 'script' : 'style'; p.href = y;
          document.head.appendChild(p);
        });
      }).catch(function () { }).then(function () { setTimeout(sirada, 1500); });
    })();
  }

  window.KidefSekme = {
    kabuk: kabukPencere, yenile: yenile,
    sekmeMi: function (w) { return !!pencereninSekmesi(w); },
    baglan: baglan, ac: function (u) { var a = siteAdresi(u); return a ? ac(a) : null; }, sec: sec, kapat: kapatIste, kilitli: kilitli, kilitSor: kilitSor, sinifAc: sinifAc, sonSinifAc: sonSinifAc,
    menu: function () { if (CB) CB.menu(); },
    kitapSinifi: function (w) { var t = pencereninSekmesi(w); return t ? kitapBag(t) : ''; },      /* kitabın kalemi: hangi sınıfın kitabı */
    etkinAdres: function () { return ETKIN === 'ana' ? '' : bul(ETKIN).u; },
    liste: function () { return SK.map(function (t) { return { id: t.id, ad: t.ad, u: t.u, uyku: t !== ANA && !t.f, sabit: !!t.p, acik: !!t.acik, adli: !!t.p && !t.acik && BILINDI && !kullanici(), p: t.p || '', snf: t.snf, snfK: t.snfK, snfAd: t.snfAd, dsnf: t.dsnf, bag: t.bag, ek: t.ek, krn: t.krn, don: t.don }; }); },
    etkin: function () { return ETKIN; }
  };
  window.KidefSekmeMenu = window.KidefSekme.menu;

  function kur() {
    CB = cubukKur({
      eski: function () { return !!(ANA.eski || (bul(ETKIN) || {}).eski); }, liste: window.KidefSekme.liste, etkin: window.KidefSekme.etkin, sec: cubukSec, kapat: kapatIste, grupAc: grupAc, duzen: duzenListe, yenile: yenile,
      yeni: yeniSekme, sabitOlur: GRUP.sabitOlur,
      tasi: function (plan, Y) {
        SK = tasiUygula(SK, plan, Y); ciz();
        if (plan.sabit) GRUP.sabitSira(SK.filter(function (t) { return t.p; }).map(function (t) { return t.p; })).catch(function () { tost({ yazi: kd('ks.tasi_yok', 'Sekmelerin yeni sırası kaydedilemedi. İnternetini denetleyip yeniden dene.') }); });
      },
      tercih: { kapananlar: kapananlar, geriAc: geriAc, kilitli: kilitli, kilitSor: function () { kilitSor(); }, kilitle: kilitle, sifreKur: function () { sifreKur(); }, sifreVar: function () { return !!tercih().kl; } },
      gor: function () { return true; },
      yazi: function (y) { return y === 'okul' ? okulGor() : y === 'sinif' ? !!ogretmenMi() : true; },
      serit: function (acik) { document.documentElement.classList.toggle('ks-serit', acik); },
      ayarlar: function () {
        return (ETKIN !== 'ana' ? '<button type="button" class="ks-satir" data-km="disari">' + SIM.dis + kac(kd('ks.disari', 'Bu sayfayı tarayıcı sekmesinde aç')) + '</button>' : '');
      },
      ayar: function (ad, d) {
        if (ad === 'disari') { var u = window.KidefSekme.etkinAdres(); if (u) asilAc.call(window, u, '_blank'); return; }
      }
    });
    /* sayfa yenilendi: sekmeler yerinde (öndeki hemen, öbürleri arkada yüklenir) */
    try {
      var nt = (performance.getEntriesByType('navigation')[0] || {}).type, k = JSON.parse(sessionStorage.getItem('kidefSekmeler') || 'null');
      if (KABUKTA && sessionStorage.getItem('kidefYenile')) nt = 'reload';
      sessionStorage.removeItem('kidefYenile');
      if (KABUKTA) history.replaceState(history.state, '', location.pathname + location.hash);
      var don = JSON.parse(sessionStorage.getItem('kidefKumandaDon') || 'null');      /* kumandadan dönüldü (sistem/tahta.js › skDonus): oradaki sekmeler burada sürer */
      sessionStorage.removeItem('kidefKumandaDon');
      if (don && don.l) { k = donusEkle(k, don); nt = 'reload'; }
      if ((nt === 'reload' || nt === 'back_forward') && k && k.l && k.l.length) {
        ITILDI = !!(history.state && history.state.kidefSekme); ACILDI = !!k.o;      /* açılış ayarı daha işlemediyse (girişten sonra yenilenen sayfa) şimdi işler */
        geriGetir(k);
      }
    } catch (e) { }
    gorunumBagla(); window.addEventListener('load', gorunumBagla);
    sabitDiz(); tercihUygula(); acilisYap();
    document.addEventListener('kidef:dil', sabitDiz);
    duzenUygula();
    try { new MutationObserver(function () { if (!DIZILIYOR) duzenUygula(); }).observe($('home-hub-section'), { childList: true }); } catch (e) { }
    girisIzle(60); tazeKur();
    if (DERIN) ac(DERIN);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
