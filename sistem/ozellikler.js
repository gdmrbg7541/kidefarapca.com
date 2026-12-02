/* ===========================================================================
   SİTE ÖZELLİKLERİ — Sosyal penceresindeki kalıcı bölüm          (sistem/ozellikler.js)
   ---------------------------------------------------------------------------
   30.11.2026 — yönetici: "sitede yeni kısmında duyurudan çok site özellikleri ile ilgili eklediğimiz tüm
   animasyonlu svg ve açıklamaları sitenin solunda açılan sosyal hesaplar kısmına ekleyelim, bu ekleyeceğimiz
   defter özelliklerini de site özelliklerine ekleyelim."

   NE YAPAR
     · Sosyal penceresinde (#youtube-kanallari), tanıtım satırlarının (sistem/tanitim.js › #kdTanitim) altına
       üçüncü satır: «Site özellikleri». Basınca ortada büyük kart açılır (tanıtım ve kılavuzla aynı kabuk).
     · Kartta özellikler TEK TEK gösterilir: üstte özelliklerin adları, altında seçili özelliğin animasyonlu
       görseli, giriş cümlesi ve maddeleri. ‹ › düğmeleri, adlar, ← → tuşları; Esc ya da × kapatır.
   «SINIFTA YENİ» YERİNDE DURUR. O liste en fazla 20 kayıt tutar ve eskiler silinir; burası KALICIDIR:
     kayıt oradan düşse de özellik burada kalır. Bu yüzden metinler bu dosyada ayrıca durur.

   KAYIT BİÇİMİ (OZELLIKLER)   k: kısa ad (üstteki düğme) · e: etiket · g: görsel adı · b: başlık · m: giriş · L: maddeler
     Görseller: window.KIDEF_SINIFTA_YENI_GORSEL[g] (sistem/siniftayeni.js; kayıt silinse de görsel orada kalır).
     Defter görselleri (ogtdefter, ogrdefter) BURADA tanımlanır ve aynı sözlüğe eklenir.
   YENİ ÖZELLİK EKLERKEN: animasyonlu görseli olan duyuruyu «Sınıfta Yeni»ye yazdıktan sonra aynı metni
     OZELLIKLER'e de ekle (yazım kuralı aynı: öğretmene ne söylediği, kısa maddeler, teknik ayrıntı yok).

   DEFTER GÖRSELLERİ sitenin SVG kütüphanesindeki (veri/veri_svg.js) simgelerle kurulur — yönetici: "animasyonlu
     SVG gerekince … kütüphanedeki SVG'lerin kullanılması". Simgeler bu dosyaya _kaynak/uretici/ozelliklerKur.py
     ile gömülür (700 KB'lık kütüphane ana sayfaya yüklenmesin); kütüphanede bir simge düzeltilirse betik yeniden
     çalıştırılır. Gömülenler: defter, bulut, telefon, goz, ogrenci, yazmak, kitap, belgeler.
   «Hareketi azalt» açıksa ya da sitenin düşük güç kipinde (html.dusuk-guc) akış çizgileri durur.

   KIDEFARAPCA.COM İLE BİRLEŞTİ (01.12.2026) — yönetici: "sosyal hesaplar popupın içindeki site özelliklerini ve
     kidefarapca.com ile birleştir, sadeleştir" (seçim: özellikler + katalog). Ayrı «Site özellikleri» satırı yok:
     sistem/tanitim.js'in «kidefarapca.com · Site özellikleri · araç kataloğu» satırı bu kartı açar.
     Kart: başlık kidefarapca.com · «BAŞLARKEN» (eski kılavuzun beş adımı: kitaplık, sınıfın içi, Sınıflarım, öğretmen
     kodu, sonuçlar — maketleri tanitim.js'ten, KidefKimlik.maket) · «ÖZELLİKLER» (animasyonlu) · en altta araç kataloğu
     (KidefKimlik.katalogIc). tanitim.js eskiyse (satırı yoksa) eski üçüncü satır kurulur.

   İŞLEV: window.KidefOzellikler = { birlesik: true (01.12.2026), ac(i), kapat(), liste() }
   =========================================================================== */
(function () {
  'use strict';
  if (window.KidefOzellikler) return;

  var BOLUM_ID = 'youtube-kanallari';

  /* ---- SİTENİN SVG KÜTÜPHANESİNDEN (veri/veri_svg.js) ALINAN SİMGELER — _kaynak/uretici/ozelliklerKur.py gömer ---- */
  var SVG = {"belgeler": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><style>@keyframes ks-belgeler-k1{0%,100%{transform:translateY(0px) rotate(0deg);}50%{transform:translateY(-2px) rotate(-8deg);}}</style><rect x=\"6.4\" y=\"4.6\" width=\"12.2\" height=\"15.4\" rx=\"2.2\" fill=\"#EEE7FB\" stroke=\"#7C3AED\" stroke-width=\"1.4\"/><rect x=\"3.4\" y=\"6.4\" width=\"12.2\" height=\"15.4\" rx=\"2.2\" fill=\"#fff\" stroke=\"#2563EB\" stroke-width=\"1.4\"/><rect x=\"6\" y=\"11\" width=\"7\" height=\"1.5\" rx=\".75\" fill=\"#F39C12\"/><rect x=\"6\" y=\"14.2\" width=\"7\" height=\"1.5\" rx=\".75\" fill=\"#16A085\"/><rect x=\"6\" y=\"17.4\" width=\"4.6\" height=\"1.5\" rx=\".75\" fill=\"#EE5253\"/><g style=\"animation-name:ks-belgeler-k1;animation-duration:3s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-origin:1.9px 4.3px;transform-box:fill-box;\"><path d=\"M15.6 4.2 v-.5 a1.9 1.9 0 0 1 3.8 0 v5.4 a1.3 1.3 0 0 1 -2.6 0 V4.6\" fill=\"none\" stroke=\"#7C3AED\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g></svg>", "bulut": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><circle cx=\"60\" cy=\"60\" r=\"54\" fill=\"#38BDF8\" opacity=\".22\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-6 0;8 0;-6 0\" dur=\"6s\" repeatCount=\"indefinite\"/><path transform=\"translate(54 54) scale(1.25)\" d=\"M-22 8 q-10 0-10-9 q0-9 10-9 q2-11 14-11 q9 0 13 7 q3-2 7-2 q10 0 11 10 q9 1 9 8 q0 7-9 7 Z\" fill=\"#BAE6FD\"/><path transform=\"translate(52 50) scale(1.25)\" d=\"M-22 8 q-10 0-10-9 q0-9 10-9 q2-11 14-11 q9 0 13 7 q3-2 7-2 q10 0 11 10 q9 1 9 8 q0 7-9 7 Z\" fill=\"#fff\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"8 0;-6 0;8 0\" dur=\"7s\" repeatCount=\"indefinite\"/><path transform=\"translate(72 81) scale(1)\" d=\"M-22 8 q-10 0-10-9 q0-9 10-9 q2-11 14-11 q9 0 13 7 q3-2 7-2 q10 0 11 10 q9 1 9 8 q0 7-9 7 Z\" fill=\"#BAE6FD\"/><path transform=\"translate(70 78) scale(1)\" d=\"M-22 8 q-10 0-10-9 q0-9 10-9 q2-11 14-11 q9 0 13 7 q3-2 7-2 q10 0 11 10 q9 1 9 8 q0 7-9 7 Z\" fill=\"#F0F9FF\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 0;10 0;0 0\" dur=\"8s\" repeatCount=\"indefinite\"/><path transform=\"translate(30 86) scale(0.6)\" d=\"M-22 8 q-10 0-10-9 q0-9 10-9 q2-11 14-11 q9 0 13 7 q3-2 7-2 q10 0 11 10 q9 1 9 8 q0 7-9 7 Z\" fill=\"#F0F9FF\"/></g></svg>", "defter": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" style=\"overflow:visible;\"><rect x=\"7\" y=\"7\" width=\"50\" height=\"50\" rx=\"6\" fill=\"#fff\" stroke=\"#16A085\" stroke-width=\"2.6\"/><path d=\"M50 8.5v47\" stroke=\"#F2A0A0\" stroke-width=\"1.6\"/><path d=\"M11 17h35M11 43h35\" stroke=\"#D2D8E0\" stroke-width=\"1.3\"/><path d=\"M11 26.5h35\" stroke=\"#B4BDC9\" stroke-width=\"1.3\" stroke-dasharray=\"2.4 2\"/><path d=\"M11 35h35\" stroke=\"#8D99A8\" stroke-width=\"2.2\"/><path d=\"M11 50.5h20\" stroke=\"#D2D8E0\" stroke-width=\"1.3\"/><path d=\"M43 25c0 6.6-4.8 10-14.5 10S14 31.8 14 26.6\" fill=\"none\" stroke=\"#B7C0CB\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-dasharray=\"2.4 3\"/><circle cx=\"28.6\" cy=\"40.6\" r=\"2\" fill=\"#B7C0CB\"/><path d=\"M43 25c0 6.6-4.8 10-14.5 10S14 31.8 14 26.6\" fill=\"none\" stroke=\"#1E5BD8\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-dasharray=\"40\" stroke-dashoffset=\"40\"><animate attributeName=\"stroke-dashoffset\" values=\"40;0;0;40\" keyTimes=\"0;.55;.85;1\" dur=\"3.6s\" repeatCount=\"indefinite\"/></path><g><path d=\"M0 0l1.3-4.8 8-8 3.5 3.5-8 8z\" fill=\"#F39C12\" stroke=\"#B9650A\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><animateMotion dur=\"3.6s\" repeatCount=\"indefinite\" keyPoints=\"0;1;1;0\" keyTimes=\"0;.55;.85;1\" calcMode=\"linear\" path=\"M43 25c0 6.6-4.8 10-14.5 10S14 31.8 14 26.6\"/></g></svg>", "goz": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><circle cx=\"60\" cy=\"60\" r=\"54\" fill=\"#2563EB\" opacity=\".10\"/><g transform=\"translate(60 60)\"><g><animateTransform attributeName=\"transform\" type=\"scale\" values=\"1 1;1 1;1 .06;1 1;1 1\" dur=\"4s\" keyTimes=\"0;.9;.94;.98;1\" repeatCount=\"indefinite\"/><g transform=\"translate(-60 -60)\"><path d=\"M16 60 Q60 20 104 60 Q60 100 16 60 Z\" fill=\"#fff\" stroke=\"#1E3A8A\" stroke-width=\"3.4\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-12 0;-12 0;12 0;12 0;-12 0\" dur=\"5s\" keyTimes=\"0;.2;.4;.7;1\" repeatCount=\"indefinite\"/><circle cx=\"60\" cy=\"60\" r=\"17\" fill=\"#2563EB\"/><circle cx=\"60\" cy=\"60\" r=\"8\" fill=\"#0F172A\"/><circle cx=\"64\" cy=\"55\" r=\"3.6\" fill=\"#fff\"/></g></g></g></g><path d=\"M36 33 l-4-8 M50 27 l-2-9 M70 27 l2-9 M84 33 l4-8\" stroke=\"#1E3A8A\" stroke-width=\"3.4\" stroke-linecap=\"round\"/></svg>", "kitap": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" style=\"font-family:Arakom, Marhey, Harmattan, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji';font-size:37.6px;overflow:visible;\"><style>@keyframes ks-kitap-k1{0%{transform:translateY(9px);opacity:0;}30%{opacity:1;}75%{opacity:1;}100%{transform:translateY(-7px);opacity:0;}}</style><g style=\"animation-name:ks-kitap-k1;animation-duration:2.6s;animation-timing-function:ease-in-out;animation-delay:1.3s;animation-iteration-count:infinite;transform-box:fill-box;\"><rect x=\"9\" y=\"8\" width=\"13\" height=\"13\" rx=\"3\" fill=\"#7C3AED\"/><text x=\"15.5\" y=\"18.5\" font-size=\"10\" fill=\"#fff\" text-anchor=\"middle\">ت</text></g><g style=\"animation-name:ks-kitap-k1;animation-duration:2.6s;animation-timing-function:ease-in-out;animation-delay:0.65s;animation-iteration-count:infinite;transform-box:fill-box;\"><rect x=\"25.5\" y=\"5\" width=\"13\" height=\"13\" rx=\"3\" fill=\"#F39C12\"/><text x=\"32\" y=\"15.5\" font-size=\"10\" fill=\"#fff\" text-anchor=\"middle\">ب</text></g><g style=\"animation-name:ks-kitap-k1;animation-duration:2.6s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-box:fill-box;\"><rect x=\"42\" y=\"8\" width=\"13\" height=\"13\" rx=\"3\" fill=\"#EE5253\"/><text x=\"48.5\" y=\"18.5\" font-size=\"10\" fill=\"#fff\" text-anchor=\"middle\">ا</text></g><path d=\"M8 52 V26 q12 -6 24 0 q12 -6 24 0 v26 q-12 -5 -24 0 q-12 -5 -24 0 Z\" fill=\"#fff\" stroke=\"#16A085\" stroke-width=\"3\"/><line x1=\"32\" y1=\"25\" x2=\"32\" y2=\"52\" stroke=\"#16A085\" stroke-width=\"2.4\"/></svg>", "ogrenci": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><style>@keyframes ks-ogrenci-k1{0%,100%{transform:scale(1);opacity:0.14;}50%{transform:scale(1.12);opacity:0.28;}}@keyframes ks-ogrenci-k2{0%,100%{transform:translateY(0px);}50%{transform:translateY(-3px);}}@keyframes ks-ogrenci-k3{0%,100%{opacity:0.25;}50%{opacity:1;}}</style><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"url(#ks-ogrenci-i1)\" opacity=\".14\" style=\"animation-name:ks-ogrenci-k1;animation-duration:3.2s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-origin:32px 32px;\"/><g><circle cx=\"32\" cy=\"24\" r=\"8\" fill=\"url(#ks-ogrenci-i1)\"/><path d=\"M17 50c0-8 6.7-13 15-13s15 5 15 13z\" fill=\"url(#ks-ogrenci-i1)\" opacity=\".75\"/></g><g style=\"animation-name:ks-ogrenci-k2;animation-duration:1.6s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;transform-origin:46px 29px;\"><rect x=\"44\" y=\"14\" width=\"5\" height=\"15\" rx=\"2.5\" fill=\"url(#ks-ogrenci-i2)\"/></g><circle cx=\"46.5\" cy=\"9\" r=\"3.2\" fill=\"url(#ks-ogrenci-i2)\" style=\"animation-name:ks-ogrenci-k3;animation-duration:1.6s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;\"/><defs><linearGradient id=\"ks-ogrenci-i1\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#34d399\"/><stop offset=\"100%\" stop-color=\"#10b981\"/></linearGradient><linearGradient id=\"ks-ogrenci-i2\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fbbf24\"/><stop offset=\"100%\" stop-color=\"#f59e0b\"/></linearGradient></defs></svg>", "telefon": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 190\" style=\"font-family:Arakom, Marhey, Harmattan, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji';overflow:visible;\"><style>@keyframes ks-telefon-k1{0%,100%{transform:translateY(0px) rotate(-6deg);}50%{transform:translateY(-9px) rotate(-4deg);}}@keyframes ks-telefon-k2{0%,55%{opacity:0;transform:translateY(0px);}62%{opacity:1;}100%{opacity:0;transform:translateY(-26px);}}</style><g style=\"animation-name:ks-telefon-k1;animation-duration:3.2s;animation-timing-function:ease-in-out;animation-iteration-count:infinite;\"><rect x=\"18\" y=\"10\" width=\"84\" height=\"160\" rx=\"16\" fill=\"#1d2b3a\" stroke=\"#3d5166\" stroke-width=\"3\"/><rect x=\"26\" y=\"26\" width=\"68\" height=\"118\" rx=\"8\" fill=\"#0f1b26\"/><rect x=\"46\" y=\"16\" width=\"28\" height=\"5\" rx=\"2.5\" fill=\"#3d5166\"/><rect x=\"32\" y=\"36\" width=\"56\" height=\"12\" rx=\"6\" fill=\"#16A085\"/><rect x=\"32\" y=\"56\" width=\"56\" height=\"9\" rx=\"4.5\" fill=\"#24405a\"/><rect x=\"32\" y=\"70\" width=\"56\" height=\"9\" rx=\"4.5\" fill=\"#24405a\"/><rect x=\"32\" y=\"84\" width=\"56\" height=\"9\" rx=\"4.5\" fill=\"#F39C12\" opacity=\".85\"/><rect x=\"32\" y=\"112\" width=\"56\" height=\"20\" rx=\"10\" fill=\"#F39C12\"/><circle cx=\"60\" cy=\"160\" r=\"6\" fill=\"#3d5166\"/></g><g style=\"animation-name:ks-telefon-k2;animation-duration:3.2s;animation-timing-function:ease-out;animation-iteration-count:infinite;\"><rect x=\"70\" y=\"0\" width=\"46\" height=\"22\" rx=\"11\" fill=\"#16A085\"/><text x=\"93\" y=\"15\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"800\" fill=\"#fff\">+50</text></g></svg>", "yazmak": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 120 120\"><circle cx=\"60\" cy=\"60\" r=\"54\" fill=\"#16A34A\" opacity=\".10\"/><rect x=\"22\" y=\"22\" width=\"66\" height=\"84\" rx=\"5\" fill=\"#fff\" stroke=\"#BBF7D0\" stroke-width=\"2.4\"/><path d=\"M30 40 h50 M30 54 h50 M30 68 h50 M30 82 h50\" stroke=\"#DCFCE7\" stroke-width=\"2\"/><path d=\"M32 38 q4-6 8 0 t8 0 t8 0 t8 0 t8 0 M32 52 q4-6 8 0 t8 0 t8 0 t8 0\" fill=\"none\" stroke=\"#2563EB\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-dasharray=\"90\" stroke-dashoffset=\"90\"><animate attributeName=\"stroke-dashoffset\" values=\"90;0;0;90\" dur=\"4s\" keyTimes=\"0;.7;.9;1\" repeatCount=\"indefinite\"/></path><g><animateMotion dur=\"4s\" repeatCount=\"indefinite\" keyPoints=\"0;1;1;0\" keyTimes=\"0;.7;.9;1\" calcMode=\"linear\" path=\"M0 0 h40\"/><g transform=\"translate(38 30) rotate(30)\"><rect x=\"-4\" y=\"-34\" width=\"8\" height=\"30\" rx=\"2\" fill=\"#F59E0B\"/><path d=\"M-4 -4 h8 l-4 9 Z\" fill=\"#FDE68A\"/><path d=\"M-1.4 2 l1.4 3 1.4-3 Z\" fill=\"#1F2937\"/><rect x=\"-4\" y=\"-38\" width=\"8\" height=\"5\" rx=\"2\" fill=\"#F472B6\"/></g></g></svg>"};
  var _sayac = 0;
  function svg(id) {                                  /* kütüphanedeki gibi: iç kimlikler her kullanımda benzersiz */
    var s = SVG[id];
    if (!s) return '';
    var n = ++_sayac;
    return s.split('ks-' + id + '-i').join('ks-' + id + '-oz' + n + 'i').replace(/^<svg\b/, '<svg class="ksvg" aria-hidden="true" focusable="false"');
  }

  /* ---- ÖZELLİKLER (kalıcı liste) ---- */
  var OZELLIKLER = [
    /* BAŞLARKEN (01.12.2026): eski «Site nasıl çalışıyor?» kılavuzunun beş adımı (sistem/tanitim.js); gh: maketin adı */
    {"k": "Sınıf kitaplığı", "e": "Başlarken", "grup": "bas", "gh": "katalog", "b": "Hazır malzeme sınıfının kitaplığında", "m": "Sınıflarım'da okuluna girip üstteki sınıf rakamına dokunursun; o sınıfın ders kitabı, belgeleri ve etkinlikleri açılır.", "L": ["Kapıyı açınca aynı kitaplık sınıfın «Materyaller» sekmesinde.", "Kitaplık, o seviyede bir sınıf ekleyince açılır."]},
    {"k": "Sınıfın içi", "e": "Başlarken", "grup": "bas", "gh": "sinifIci", "b": "Bir sınıfın içinde ne var", "m": "Üstte belgeler, altında etkinlik kartları; her kart o sınıfın verisiyle açılır.", "L": ["Belgeler: yıllık plan, günlük plan, BEP, zümre, performans — Word ve PDF ikisi de iner.", "Etkinlik kartları: alfabe, kelime listeleri, sunular, sözlük ve oyunlar."]},
    {"k": "Sınıflarım", "e": "Başlarken", "grup": "bas", "gh": "siniflarim", "b": "Kendi sınıfların ayrı yerde", "m": "Öğretmen girişinden sonra Sınıflarım açılır; kendi okulunu kurarsın: kurum → seviye → şube.", "L": ["Bir şubeye basınca kendi sekmesinde açılır.", "Orada sınıf listesi, sınıf defteri, materyaller ve sınıf araçları olur.", "Bunlar yalnız sana ait."]},
    {"k": "Öğretmen kodu", "e": "Başlarken", "grup": "bas", "gh": "eslestirme", "b": "Öğrenciler sana nasıl bağlanır", "m": "Sana özel, hiç değişmeyen bir öğretmen kodun var.", "L": ["Öğrenci kayıt olurken bu kodu girince sana bağlanma isteği düşer.", "«İstekleri Gör» ile onaylarsın; öğrenci sınıf listene girer.", "Kodu rahatça dağıt — onaylamadığın kimse listende görünmez."]},
    {"k": "Sonuçlar", "e": "Başlarken", "grup": "bas", "gh": "sonuc", "b": "Sonuçları tek yerde görürsün", "m": "Sınav, ödev, performans ve davranış aynı tabloda; genel ortalama kendiliğinden hesaplanır.", "L": ["Gönderdiğin görevleri kimin yaptığını buradan görürsün.", "Oyun ve etkinliklerde kimin nerede olduğu da burada.", "Öğrenci de kendi karnesini görür."]},
    {"k": "Canlı ders", "e": "Canlı ders", "g": "canliders", "b": "Öğrencini siteden canlı derse çağır", "m": "Açtığın kitap ve sayfa, öğrencinin telefonunda ya da bilgisayarında aynı anda açılır; sen anlatırsın, o hem görür hem dinler.", "L": ["Canlı ders, Kidef'e destek veren öğretmenlere açık; öğrencinin katılması için destek gerekmez.", "Üst çubuktaki canlı ders düğmesine ya da Listelerim'deki «Canlı ders»e dokun; hesabıyla sana bağlı öğrencini çağır.", "Öğrenci ana sayfasında «Derse katıl» kartını görür; istersen katılım bağlantısını ona sen de gönderirsin.", "Sayfayı sen açarsın, kaydırırsın, lazerle gösterirsin; öğrencin hepsini kendi ekranında keskin görür.", "Konuşarak anlatırsın; kamerayı istersen açarsın, istemezsen ses yeter.", "Dersi bitirince öğrenci kendiliğinden ana sayfasına döner."]},
    {"k": "Öğretmen defteri", "e": "Defter", "g": "ogtdefter", "b": "Derste yazdığın defter öğrencinin önünde", "m": "Bir şubenin defterine yazdıkların, o şubedeki öğrencilerinin ekranında «Öğretmen Defteri» olarak açılır; yalnız okurlar.", "L": ["Bir şey yapman gerekmez: şubenin defterine yazınca kendiliğinden gider.", "Öğrenci, Sınıfım'daki «Öğretmen Defteri» kitabına dokunur; sayfalar arasında gezer.", "Öğrenci deftere yazamaz, silemez, sayfa ekleyemez.", "Sen yazdıkça öğrencinin ekranındaki sayfa yenilenir.", "Bir defteri öğrencilere kapatmak için defter menüsünde «Öğrenciler: Görmesin»e dokun.", "Genel defterin yalnız sende kalır; «Öğrenci görünümü» ile öğrencinin gördüğünü açıp bakarsın."]},
    {"k": "Öğrenci defteri", "e": "Öğrenci defteri", "g": "ogrdefter", "b": "Öğrencinin kendi Arapça defteri", "m": "Giriş yapan her öğrencinin Sınıfım'da kendi defteri var: kalemle yazar, kaldığı yerden sürdürür.", "L": ["Öğrenci, Sınıfım'daki «Defterim» kitabına dokunur.", "Beş renk kalem, hat kalemi ve silgiyle yazar.", "Çizgili ya da güzel yazı satırlı sayfa seçer.", "«Silik yazı» ile kendi sınıfının kelimelerinin üstünden geçer.", "Defter hep kaldığı yerden açılır; sayfalarını PDF olarak indirebilir.", "Yazdıkları kendi cihazında saklanır."]},
    {"k": "Kitapçık", "e": "Kitapçık", "g": "kitapcik", "b": "Kitaptan, defterden, sınavdan tek kitapçık", "m": "Ders kitabından seçtiğin sayfaları, defterindeki sayfaları, sitede hazırladığın sınavı ve kendi belgeni bir kitapçıkta toplarsın; öğrencilerinin kitaplığına düşer.", "L": ["Sınıf belgelerinde Sınıf Defteri'nin yanındaki «Kitapçık» kartına dokun.", "Ders kitabından: üniteyi aç, sayfalara dokun ya da numaralarını yaz (14, 17, 23-25).", "Defterinden istediğin sayfaları, hazırladığın sınavı, PDF ya da resim olarak kendi belgeni ekle.", "Sayfaları sırala; «Öğrencilere aç» ile şubeni seç.", "Öğrenci, Sınıfım'daki kitaplığında kitapçığı görür; yalnız okur, sayfalar arasında gezer.", "«Yazdır» ile çıktısını alırsın; çıktıyı yalnız sen alabilirsin."]},
    {"k": "Görev ve ödev", "e": "Görev ve ödev", "g": "gorev", "b": "Ödevi dijital gönder, sonucu canlı izle", "m": "Öğrencin siteye kendi e-postasıyla kaydolup senin kodunla sınıfına bağlanınca ödevi kâğıtsız verirsin; kim yaptı, kaç aldı, hepsi önüne gelir.", "L": ["Sınıfında «Görev Gönder»e dokun, oyunu ya da etkinliği seç.", "Ödevi bütün sınıfa, bütün seviyeye ya da tek öğrenciye gönderirsin.", "Son tarihi sen koyarsın; istersen ödevi performans notu yaparsın.", "Öğrenci ödevi «Görevlerim»de görür, telefondan da yapar.", "Kim yaptı, kaç aldı, ne kadar sürdü: sonuçlar sana canlı gelir.", "Performans ödevinin sonuçları «Notlara işle» ile not listene geçer."]},
    {"k": "Öğrenci gelişimi", "e": "Öğrenci gelişimi", "g": "etkinlik", "b": "Öğrencinin puanını ve süresini gör", "m": "Hesabıyla sınıfına bağlı öğrencin sitede ne çalışırsa, ödev vermesen de senin ekranına düşer.", "L": ["Sınıfında «Etkinlikler»e dokun: hesabıyla bağlı bütün öğrencilerin bir arada.", "Her oyun ve etkinlikte öğrencinin en yüksek puanı (rekoru) görünür.", "Gelişim çizgisi, son çalıştığı gün ve 30 günlük ilerleme de orada.", "Hangi etkinlikte ne kadar süre çalıştığını görürsün.", "Henüz açmadığı etkinlikler de listede; kimin neyi atladığı belli.", "Öğrenci çalıştıkça tablo kendiliğinden güncellenir."]},
    {"k": "Sınav", "e": "Sınav", "g": "sinav", "b": "Sınavını hazırla, öğrencin telefondan çözsün", "m": "Kendi sınavını sitede hazırlayıp sınıfına görev olarak gönderirsin; not 100 üzerinden kendiliğinden hesaplanır.", "L": ["Sınıfında «Görev Gönder»e dokun, «Sınav»ı seç.", "Çoktan seçmeli, doğru-yanlış ve açık uçlu soru yazarsın; Arapça klavye hazır.", "Puanları sen girersin; boş bıraktıklarını site 100'e tamamlar.", "Öğrenci sınavı «Görevlerim»den açar, telefonda çözer.", "Çoktan seçmeli ve doğru-yanlışlar kendiliğinden okunur; açık uçluları sen puanlarsın.", "Kim kaç aldı, sonuç ekranında bir arada görürsün."]},
    {"k": "Sınıf başkanı", "e": "Sınıf yönetimi", "g": "baskan", "b": "Sınıf başkanın işini kolaylaştırsın", "m": "Hesabıyla sınıfına bağlı öğrencilerden başkan ve yardımcı seçer, onlara istediğin görevleri verirsin.", "L": ["Sınıf listesinde öğrencinin yanındaki taca dokun: başkan ya da yardımcı yap.", "Başkana ve yardımcıya ayrı ayrı yetki verirsin; bir görevi ikisine de verebilirsin.", "Oturma planını sürükleyip bırakarak hazırlarlar.", "Hatırlatma, son gün uyarısı ve ödev durumu takibini üstlenirler.", "Kura çeker, takım kurar, yarışmada puan tablosunu tutarlar.", "Kâğıt sınav teslim listesi ve hesabı olmayanların takibi de onlara bırakılabilir."]},
    {"k": "Başkanın profili", "e": "Sınıf yönetimi", "g": "baskanprofil", "b": "Başkan ve yardımcı profilinde ne görür", "m": "Seçtiğin başkan ve yardımcı, görevlerini kendi profillerindeki «Sınıfım» kartından yönetir.", "L": ["Başkan ya da yardımcı yapabileceğin öğrenci, e-postayla kayıtlı ve sana bağlı olandır.", "Sınıfta bir başkan, bir yardımcı bulunur; yeni birini seçersen eskisinin unvanı kalkar.", "İlk seçimde başkana hatırlatma, son gün, ödev durumu ve kura; yardımcıya hatırlatma ve kura açılır, sonra değiştirebilirsin.", "Kartın başlığında «başkan» ya da «yardımcı» yazar; yalnız yetki verdiğin araçlar açılır.", "Ödev durumunu görür ama puanları göremez; «Hatırlatma dürtüsü» yetkisi verirsen bitirmeyen arkadaşını dürter.", "Oturma planı yetkisiyle planı A4 çıktı alıp sınıfa asabilir; başkan altın, yardımcı gümüş taçla görünür."]},
    {"k": "Meydan okuma", "e": "Oyun", "g": "meydan", "b": "Öğrencilerin oyunda birbirine meydan okusun", "m": "Senin sınıflarına bağlı öğrenciler, sitedeki oyunlarda arkadaşlarına meydan okuyabilir.", "L": ["Öğrenci oyunu ve arkadaşını seçer, meydan okur.", "Arkadaşı kabul edince ikisi de aynı oyunu oynar.", "İlk denemedeki puanlar karşılaştırılır; kazanan belli olur.", "Meydan okumayı dilediğin zaman açar ya da kapatırsın."]},
    {"k": "Akıllı tahta", "e": "Akıllı tahta", "g": "tahta", "b": "Tahtanın kumandası cebinde", "m": "Telefonundan ya da bilgisayarından açtığın sayfa, kablosuz olarak akıllı tahtada aynı anda görünür.", "L": ["Telefonla «Karekodu tara»: tahtadaki giriş karekodunu okut, telefonun kumanda olur.", "Bilgisayardan yansıtacaksan tahtayı bir kez «Sınıf Ekranı» olarak işaretle.", "Açtığın sayfa, kaydırdığın yer, yazdığın kelime tahtada aynı anda görünür; şifre alanları gitmez.", "«Lazer» ile kelimeyi gösterir, «Büyüteç» ile büyütür, «Perde» ile tahtayı karartırsın.", "Ders sürerken telefonunun ekranı kararmaz; kilitlense de kaldığın yerden sürer.", "Dizinden, ayağından rahatsızsan ders boyunca masanda oturarak anlatırsın."]}
  ];

  /* ---- DEFTER GÖRSELLERİ: kütüphane simgeleriyle akış + «Sınıfta Yeni» görselleriyle ortak çipler (.ty-…) ---- */
  function cip(sim, yazi) {
    return '<span class="ty-cip"><svg viewBox="0 0 24 24" aria-hidden="true">' + sim + '</svg>' + yazi + '</span>';
  }
  function kare(id, yazi, ek) {
    return '<span class="oz-kare' + (ek ? ' ' + ek : '') + '"><span class="oz-sim">' + svg(id) + '</span><small>' + yazi + '</small></span>';
  }
  function gorselleriKur() {
    var G = window.KIDEF_SINIFTA_YENI_GORSEL = window.KIDEF_SINIFTA_YENI_GORSEL || {};
    var AKIS = '<i class="oz-akis" aria-hidden="true"></i>';
    if (!G.ogtdefter) {
      G.ogtdefter =
        '<div class="ty-kutu"><div class="oz-sahne" role="img" aria-label="Öğretmenin deftere yazdığı sayfa kendiliğinden öğrencinin ekranına gider; öğrenci yalnız okur">' +
          kare('defter', 'Sen yazarsın') + AKIS + kare('bulut', 'Kendiliğinden gider') + AKIS +
          '<span class="oz-kare oz-tel"><span class="oz-sim">' + svg('telefon') + '<b class="oz-rozet">' + svg('goz') + '</b></span><small>Öğrencin okur</small></span>' +
        '</div><div class="ty-cipler">' +
          '<div class="ty-vurgu"><span class="ty-sabit">Şube defterin</span><span class="ty-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="ty-okc" d="M3 12h15"/><path d="M14 7l5 5-5 5"/></svg></span>' +
            '<span class="ty-d oz-d">öğrencinin ekranında</span></div>' +
          cip('<path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9"/>', 'Yalnız okur') +
          cip('<path d="M19.6 12.4a7.6 7.6 0 1 1-2.3-5.6"/><path d="M19.8 3.8v3.6h-3.6"/>', 'Yazdıkça yenilenir') +
          cip('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>', 'Sayfa sayfa gezer') +
          cip('<path d="M4 4l16 16"/><path d="M9.8 6a9.4 9.4 0 0 1 2.2-.4c6 0 9.4 6.4 9.4 6.4a16.6 16.6 0 0 1-2.6 3.4"/><path d="M6.3 7.3A15.4 15.4 0 0 0 2.6 12S6 18.4 12 18.4a9.3 9.3 0 0 0 3.7-.8"/>', 'İstersen kapatırsın') +
        '</div></div>';
    }
    if (!G.ogrdefter) {
      G.ogrdefter =
        '<div class="ty-kutu"><div class="oz-sahne" role="img" aria-label="Öğrenci kendi defterine kalemle yazar; defteri kaldığı yerden açılır">' +
          kare('ogrenci', 'Öğrencin') + AKIS + kare('yazmak', 'Kalemle yazar') + AKIS + kare('defter', 'Kendi defteri') +
        '</div><div class="ty-cipler">' +
          '<div class="ty-vurgu"><span class="ty-sabit">Sınıfım</span><span class="ty-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="ty-okc" d="M3 12h15"/><path d="M14 7l5 5-5 5"/></svg></span>' +
            '<span class="ty-d oz-d">«Defterim»</span></div>' +
          cip('<path d="M15.2 4.8l4 4L8.4 19.6 3.6 20.4l.8-4.8z"/><path d="M13.6 6.4l4 4"/>', 'Beş kalem · hat kalemi') +
          cip('<path d="M4 8h16M4 12h16M4 16h10"/>', 'Çizgili · güzel yazı') +
          cip('<path d="M5 17c3-9 5-9 7 0M6.4 13.4h4.2"/><path d="M15 9v8M15 13c1.6-2 4-1.4 4 1.2S16.6 18 15 16"/>', 'Silik yazı') +
          cip('<path d="M19.6 12.4a7.6 7.6 0 1 1-2.3-5.6"/><path d="M19.8 3.8v3.6h-3.6"/><path d="M10.2 9.2l4.6 2.8-4.6 2.8z"/>', 'Kaldığı yerden') +
        '</div></div>';
    }
    /* KİTAPÇIK (30.11.2026) — sistem/kitapcik.js: kitap sayfaları + defter + sınav + kendi belgen → öğrencinin kitaplığında */
    if (!G.kitapcik) {
      G.kitapcik =
        '<div class="ty-kutu"><div class="oz-sahne" role="img" aria-label="Öğretmen kitaptan, defterden, sınavdan ve kendi belgesinden seçtiklerini bir kitapçıkta toplar; kitapçık öğrencinin kitaplığına düşer">' +
          kare('kitap', 'Sayfaları seçersin') + AKIS + kare('belgeler', 'Kitapçık olur') + AKIS + kare('ogrenci', 'Öğrencin okur') +
        '</div><div class="ty-cipler">' +
          '<div class="ty-vurgu"><span class="ty-sabit">Kitapçığın</span><span class="ty-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="ty-okc" d="M3 12h15"/><path d="M14 7l5 5-5 5"/></svg></span>' +
            '<span class="ty-d oz-d">öğrencinin kitaplığında</span></div>' +
          cip('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 21H20v-3M8 7.5h8M8 11h6"/>', 'Ders kitabı sayfası') +
          cip('<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M12.5 8.5h4.5M12.5 12h4.5"/>', 'Defter sayfası') +
          cip('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 12.5l1.4 1.4 2.8-3M10 17.5h6"/>', 'Sınav') +
          cip('<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9"/><path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>', 'Kendi belgen') +
          cip('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>', 'Çıktı alırsın') +
        '</div></div>';
    }
  }

  /* ---- biçim ---- */
  function stilKur() {
    if (document.getElementById('kidef-ozellik-stil')) return;
    var s = document.createElement('style');
    s.id = 'kidef-ozellik-stil';
    s.textContent = [
      /* Sosyal penceresindeki satır (ölçüler #kdTanitim .kdt-tus'tan) */
      '#kdTanitim .kdt-bas-ozl{ background:linear-gradient(145deg,#F39C12,#E0572B); }',
      '#kdTanitim .kdt-bas-ozl svg{ width:22px; height:22px; }',
      '#kdTanitim .kdt-ozl-tus:hover{ background:#FFF8EC; border-color:#F6D49A; }',
      /* kart */
      '#kdtSahne.ozl .ozl-sek{ display:flex; flex-wrap:wrap; gap:8px; margin:22px 0 0; }',
      '#kdtSahne.ozl .ozl-sek button{ border:1px solid #DCE5EE; background:rgba(255,255,255,.82); color:#3B434E; border-radius:999px; padding:9px 15px;',
      '  font:inherit; font-size:.95rem; font-weight:800; cursor:pointer; min-height:42px; touch-action:manipulation; -webkit-tap-highlight-color:transparent;',
      '  transition:background .15s, border-color .15s, color .15s; }',
      '#kdtSahne.ozl .ozl-sek button:hover{ border-color:#16A085; color:#0E7C66; }',
      '#kdtSahne.ozl .ozl-sek button[aria-selected="true"]{ background:#16A085; border-color:#16A085; color:#fff; }',
      '#kdtSahne.ozl .ozl-gez{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin:20px 0 0; padding:0 0 14px; border-bottom:1px dashed #D5DEE8; }',
      '#kdtSahne.ozl .ozl-ust{ display:flex; align-items:center; gap:10px; min-width:0; flex-wrap:wrap; }',
      '#kdtSahne.ozl .ozl-etiket{ display:inline-flex; align-items:center; padding:5px 13px; border-radius:999px; background:#FFF1D6; color:#8A4B00; border:1px solid #F6C878;',
      '  font-size:.86rem; font-weight:800; white-space:nowrap; }',
      '#kdtSahne.ozl .ozl-sayi{ font-size:.9rem; font-weight:800; color:#8A94A3; font-variant-numeric:tabular-nums; white-space:nowrap; }',
      '#kdtSahne.ozl .ozl-oklar{ display:flex; gap:8px; flex:none; }',
      '#kdtSahne.ozl .ozl-ok{ width:52px; height:52px; border-radius:50%; border:0; background:#16A085; color:#fff; cursor:pointer; display:inline-flex; align-items:center;',
      '  justify-content:center; box-shadow:0 6px 16px rgba(14,124,102,.28); touch-action:manipulation; -webkit-tap-highlight-color:transparent; }',
      '#kdtSahne.ozl .ozl-ok:hover{ background:#0E8C74; } #kdtSahne.ozl .ozl-ok:focus-visible{ outline:3px solid #FFC107; outline-offset:2px; }',
      '#kdtSahne.ozl .ozl-ok svg{ width:26px; height:26px; fill:none; stroke:currentColor; stroke-width:2.8; stroke-linecap:round; stroke-linejoin:round; }',
      '#kdtSahne.ozl .ozl-kayit h3{ margin:16px 0 0; font-family:"Marhey",system-ui,sans-serif; font-size:clamp(1.35rem,2.9vw,2.1rem); line-height:1.2; color:#12463B; font-weight:700; }',
      '#kdtSahne.ozl .ozl-gorsel{ margin:16px 0 4px; }',
      '#kdtSahne.ozl .ozl-gorsel:empty{ display:none; }',
      '#kdtSahne.ozl .ozl-giris{ margin:14px 0 0; font-size:clamp(1.05rem,1.9vw,1.3rem); line-height:1.5; color:#2F3742; font-weight:600; }',
      '#kdtSahne.ozl .ozl-madde{ margin:12px 0 0; padding:0; list-style:none; display:grid; gap:9px; }',
      '#kdtSahne.ozl .ozl-madde li{ position:relative; padding-inline-start:26px; font-size:clamp(1rem,1.7vw,1.18rem); line-height:1.45; color:#3B434E; }',
      '#kdtSahne.ozl .ozl-madde li::before{ content:""; position:absolute; inset-inline-start:4px; top:.55em; width:10px; height:10px; border-radius:50%; background:#16A085;',
      '  box-shadow:0 0 0 3px #DDF3EE; }',
      '#kdtSahne.ozl .ozl-kayit.gir{ animation:ozlGir .22s ease-out; }',
      /* KIDEFARAPCA.COM İLE BİRLEŞTİ (01.12.2026): grup başlıkları, kılavuz maketleri, alttaki araç kataloğu */
      '#kdtSahne.ozl .ozl-grup{ flex:0 0 100%; margin:6px 0 -2px; font-size:.78rem; font-weight:800; letter-spacing:1.6px; text-transform:uppercase; color:#9AA3AE; }',
      '#kdtSahne.ozl .ozl-grup:first-child{ margin-top:0; }',
      '#kdtSahne.ozl .ozl-maket{ margin-left:0; max-width:620px; }',
      '#kdtSahne.ozl .ozl-katalog{ margin:30px 0 0; padding-top:24px; border-top:1px solid rgba(18,70,59,.10); }',
      '@keyframes ozlGir{ from{ opacity:0; transform:translateY(8px); } to{ opacity:1; transform:none; } }',
      /* defter görselleri: kütüphane simgeleriyle akış */
      '.oz-sahne{ flex:1 1 300px; max-width:360px; box-sizing:border-box; display:flex; align-items:flex-start; justify-content:space-between; gap:2px; padding:16px 12px 14px;',
      '  border-radius:14px; background:#F4F8FB; box-shadow:0 2px 10px rgba(15,42,67,.08); }',
      '.oz-kare{ flex:none; width:88px; display:flex; flex-direction:column; align-items:center; gap:7px; text-align:center; }',
      '.oz-sim{ position:relative; width:74px; height:74px; display:flex; align-items:center; justify-content:center; }',
      '.oz-sim > svg{ width:100%; height:100%; display:block; }',
      '.oz-tel .oz-sim > svg{ width:auto; height:100%; }',
      '.oz-rozet{ position:absolute; top:-7px; inset-inline-end:2px; width:34px; height:34px; border-radius:50%; background:#fff; box-shadow:0 2px 8px rgba(15,42,67,.2), 0 0 0 2px #DCE6FA;',
      '  display:flex; align-items:center; justify-content:center; }',
      '.oz-rozet svg{ width:30px; height:30px; display:block; }',
      '.oz-kare small{ font-size:13.5px; font-weight:800; color:#0F2A43; line-height:1.2; }',
      '.oz-akis{ flex:1 1 12px; min-width:10px; height:4px; margin-top:35px; border-radius:2px; background:repeating-linear-gradient(90deg,#16A085 0 6px,transparent 6px 12px);',
      '  background-size:12px 4px; animation:ozAkis .8s linear infinite; }',
      '@keyframes ozAkis{ to{ background-position:12px 0; } }',
      '.ty-d.oz-d{ grid-area:auto; }',
      'html.dusuk-guc .oz-akis{ animation:none !important; }',
      '@media (prefers-reduced-motion:reduce){ .oz-akis{ animation:none !important; } #kdtSahne.ozl .ozl-kayit.gir{ animation:none !important; } }',
      '@media (max-width:620px){ #kdtSahne.ozl .ozl-sek{ flex-wrap:nowrap; overflow-x:auto; padding-bottom:6px; -webkit-overflow-scrolling:touch; }',
      '  #kdtSahne.ozl .ozl-sek button{ flex:none; } #kdtSahne.ozl .ozl-ok{ width:46px; height:46px; } .oz-kare{ width:78px; } .oz-sim{ width:62px; height:62px; }',
      '  #kdtSahne.ozl .ozl-grup{ flex:none; align-self:center; margin:0 2px 0 8px; } #kdtSahne.ozl .ozl-grup:first-child{ margin-inline-start:0; } }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---- Sosyal penceresindeki satır ---- */
  function satirKur() {
    var k = document.getElementById('kdTanitim');                     /* tanıtım satırları (sistem/tanitim.js) */
    if (!k || k.querySelector('.kdt-ozl-tus, .kdt-birlesik')) return !!k;
    stilKur();
    /* BİRLEŞTİ (01.12.2026): «kidefarapca.com · Site özellikleri · araç kataloğu» satırı bu kartı açar
       (KidefKimlik.siteAc → ac); ayrı satır kurulmaz. tanitim.js eskiyse (maketleri yoksa) eski üçüncü satır kurulur. */
    var site = k.querySelector('.kdt-site-tus');
    if (site && window.KidefKimlik && window.KidefKimlik.maket) { site.classList.add('kdt-birlesik'); return true; }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'kdt-tus kdt-ozl-tus';
    b.title = 'Site özellikleri — animasyonlu anlatımlar';
    b.innerHTML =
      '<span class="kdt-bas kdt-bas-ozl" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 3.2l1.9 4.6 4.9.4-3.7 3.2 1.1 4.8L12 13.7l-4.2 2.5 1.1-4.8-3.7-3.2 4.9-.4z"/><path d="M5 19.5h14"/></svg></span>' +
      '<span class="kdt-ad"><b>Site özellikleri</b><span>Animasyonlu anlatımlar · ' + OZELLIKLER.length + ' özellik</span></span>' +
      '<svg class="kdt-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5.5l7 6.5-7 6.5"/></svg>';
    b.addEventListener('click', function () { ac(0); });
    k.appendChild(b);
    return true;
  }

  /* ---- kart ---- */
  var _i = 0;
  function kac(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sahne() { var s = document.getElementById('kdtSahne'); return (s && s.classList.contains('ozl')) ? s : null; }
  function ciz(i, odak) {
    var s = sahne(), n = OZELLIKLER.length;
    if (!s) return;
    _i = ((i % n) + n) % n;
    var f = OZELLIKLER[_i], G = window.KIDEF_SINIFTA_YENI_GORSEL || {};
    s.querySelector('.ozl-etiket').textContent = f.e || '';
    s.querySelector('.ozl-sayi').textContent = (_i + 1) + ' / ' + n;
    s.querySelector('.ozl-kayit h3').textContent = f.b || '';
    s.querySelector('.ozl-gorsel').innerHTML = f.gh ? maket(f.gh) : ((f.g && G[f.g]) ? G[f.g] : '');
    var p = s.querySelector('.ozl-giris');
    p.textContent = f.m || ''; p.hidden = !f.m;
    var ul = s.querySelector('.ozl-madde');
    ul.innerHTML = (f.L || []).map(function (c) { return '<li>' + kac(c) + '</li>'; }).join('');
    ul.hidden = !(f.L && f.L.length);
    [].forEach.call(s.querySelectorAll('.ozl-sek button'), function (b, j) {
      b.setAttribute('aria-selected', j === _i ? 'true' : 'false');
      b.tabIndex = j === _i ? 0 : -1;
      if (j === _i) { try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { } if (odak) { try { b.focus({ preventScroll: true }); } catch (e) { } } }
    });
    var k = s.querySelector('.ozl-kayit');
    k.classList.remove('gir'); void k.offsetWidth; k.classList.add('gir');
  }
  /* BİRLEŞTİ (01.12.2026): kılavuz maketi ve araç kataloğu sistem/tanitim.js'ten (biçimleri de orada) */
  function maket(ad) {
    try {
      var M = window.KidefKimlik && window.KidefKimlik.maket;
      return (M && typeof M[ad] === 'function') ? '<div class="kdt-maket ozl-maket" aria-hidden="true">' + M[ad]() + '</div>' : '';
    } catch (e) { return ''; }
  }
  function katalogBlok() {
    try {
      var K = window.KidefKimlik;
      if (!K || typeof K.katalogIc !== 'function') return '';
      if (typeof K.stilKur === 'function') K.stilKur();
      return '<div class="ozl-katalog">' + K.katalogIc() + '</div>';
    } catch (e) { return ''; }
  }
  function tus(e) {
    if (!sahne()) { document.removeEventListener('keydown', tus); return; }
    if (e.key === 'Escape') { kapat(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') { ciz(_i + 1, true); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { ciz(_i - 1, true); e.preventDefault(); }
  }
  function ac(i) {
    if (document.getElementById('kdtSahne')) return;                  /* tanıtım ya da kılavuz açık */
    stilKur();
    gorselleriKur();
    var s = document.createElement('div');
    s.id = 'kdtSahne';                                                /* tanıtımın kabuğu (biçimi sistem/tanitim.js'te) */
    s.className = 'ozl';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', 'kidefarapca.com — site özellikleri ve araç kataloğu');
    s.innerHTML =
      '<div class="kdt-kutu">' +
        '<button type="button" class="kdt-kapat" aria-label="Kapat" data-ozl="kapat">&times;</button>' +
        '<h2 class="kdt-isim">kidefarapca.com</h2>' +
        '<p class="kdt-unvan">Site özellikleri ve araç kataloğu</p>' +
        '<div class="kdt-cizgi" aria-hidden="true"></div>' +
        '<div class="ozl-sek" role="tablist" aria-label="Özellikler">' + OZELLIKLER.map(function (f, j) {
          var grup = (j === 0 || (f.grup || '') !== (OZELLIKLER[j - 1].grup || ''))
            ? '<span class="ozl-grup" aria-hidden="true">' + (f.grup === 'bas' ? 'Başlarken' : 'Özellikler') + '</span>' : '';
          return grup + '<button type="button" role="tab" data-ozl-i="' + j + '" aria-selected="false">' + kac(f.k || f.e) + '</button>';
        }).join('') + '</div>' +
        '<div class="ozl-gez"><div class="ozl-ust"><span class="ozl-etiket"></span><span class="ozl-sayi"></span></div>' +
          '<div class="ozl-oklar">' +
            '<button type="button" class="ozl-ok" data-ozl="geri" aria-label="Önceki özellik" title="Önceki özellik (←)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
            '<button type="button" class="ozl-ok" data-ozl="ileri" aria-label="Sonraki özellik" title="Sonraki özellik (→)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
          '</div></div>' +
        '<article class="ozl-kayit" aria-live="polite"><h3></h3><div class="ozl-gorsel"></div><p class="ozl-giris"></p><ul class="ozl-madde"></ul></article>' +
        katalogBlok() +                                                   /* 01.12.2026: araç kataloğu en altta */
      '</div>';
    s.addEventListener('click', function (e) {
      if (e.target === s) { kapat(); return; }
      var b = (e.target && e.target.closest) ? e.target.closest('[data-ozl],[data-ozl-i]') : null;
      if (!b) return;
      if (b.hasAttribute('data-ozl-i')) { ciz(+b.getAttribute('data-ozl-i')); return; }
      var is = b.getAttribute('data-ozl');
      if (is === 'kapat') kapat();
      else if (is === 'ileri') ciz(_i + 1);
      else if (is === 'geri') ciz(_i - 1);
    });
    document.body.appendChild(s);
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', tus);
    ciz(+i || 0);
  }
  function kapat() {
    var s = sahne();
    if (!s) return;
    if (s.parentNode) s.parentNode.removeChild(s);
    document.body.style.overflow = '';
    document.removeEventListener('keydown', tus);
  }

  /* satır, tanıtım satırları kurulunca eklenir (o da sayfa hazır olunca kurulur) */
  function basla() {
    if (satirKur()) return;
    var tur = 0, z = setInterval(function () { if (satirKur() || ++tur > 60) clearInterval(z); }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();

  window.KidefOzellikler = { birlesik: true, ac: ac, kapat: kapat, liste: function () { return OZELLIKLER.map(function (f) { return { k: f.k, e: f.e, g: f.g, b: f.b }; }); } };
})();
