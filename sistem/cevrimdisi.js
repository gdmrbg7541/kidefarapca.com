/* =====================================================================
   KİDEF · UYGULAMADA İNTERNETSİZ KULLANIM          (sistem/cevrimdisi.js)
   ---------------------------------------------------------------------
   25.12.2026 — öğretmen: "veriler internet bağlanınca siteyle eşitlenmeli …
   uygulamada internetle çalışan şeyler için gerekli uyarı ve ayarları
   yapalım". Yalnız uygulamada çalışır (KIDEF_UYGULAMA); tarayıcıda hiçbir
   şey yapmaz.
     · İnternet yokken ya da gönderilmemiş değişiklik varken sekme
       çubuğunda bir gösterge durur; basınca ne çalışır, ne beklenir yazar.
     · İnternet isteyen düğmelere internetsiz basılınca uyarı çıkar,
       yarım kalan işlem başlamaz. Yeni bir özellik internet istiyorsa
       INTERNET listesine eklenir ya da düğmesine data-internet konur.
   Eşitlemenin kendisi: hesap/listelerim.js › llEsitle.
   ===================================================================== */
(function () {
  'use strict';
  var U = null;
  try { U = window.KIDEF_UYGULAMA || window.top.KIDEF_UYGULAMA; } catch (e) { }
  if (!U || window.KidefCevrimdisi) return;

  /* [seçici, adı] */
  var INTERNET = [
    ['[data-internet]', ''],
    ['#tab-online-packages, [onclick*="kidefCanliBaslat"], [onclick*="canliDers" i]', 'Canlı ders'],
    ['#tab-booking', 'Ders talebi'],
    ['#tab-paketler', 'Paketler'],
    ['#tab-tahta, #kcmDugme, #tab-tahta-bagla', 'Tahtaya yansıtma ve kumanda'],
    ['#tab-istekler', 'Öğrenci istekleri'],
    ['#tab-admin-panel', 'Yönetici paneli'],
    ['[onclick*="llNotModSec(\'gorev\')"]', 'Görev gönderme'],
    ['[onclick*="kodlaOgrenciEkle"]', 'Kodla öğrenci ekleme'],
    ['#feedbackFab', 'Mesaj gönderme'],
    ['a[href*="youtube.com"], a[href*="eba.gov.tr"], a[href*="instagram.com"]', 'Bu bağlantı']
  ];
  var ust = false;
  try { ust = window === window.top || window.__kidefUst === true; } catch (e) { }

  function sifir(k) { try { return !!localStorage.getItem(k); } catch (e) { return false; } }
  function durum() { try { return (JSON.parse(localStorage.getItem('kidefEsitDurum') || 'null') || {}).d || ''; } catch (e) { return ''; } }
  function uyar(m) {
    var t = document.getElementById('kcdUyari');
    if (!t) {
      t = document.createElement('div'); t.id = 'kcdUyari'; t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed; left:50%; bottom:32px; transform:translateX(-50%); z-index:2147483000; max-width:min(520px,90vw); padding:14px 20px; border-radius:14px; background:#122040; color:#fff; font-weight:600; font-size:17px; line-height:1.4; box-shadow:0 10px 30px rgba(18,32,64,.35);';
      document.body.appendChild(t);
    }
    t.textContent = m; t.hidden = false;
    clearTimeout(t._z); t._z = setTimeout(function () { t.hidden = true; }, 4500);
  }
  window.addEventListener('click', function (e) {
    if (navigator.onLine || !e.target || !e.target.closest) return;
    for (var i = 0; i < INTERNET.length; i++) {
      var d = e.target.closest(INTERNET[i][0]);
      if (!d) continue;
      e.preventDefault(); e.stopImmediatePropagation();
      uyar((d.getAttribute('data-internet') || INTERNET[i][1] || 'Bu özellik') + ' için internet gerekiyor. Bağlanınca yeniden dene.');
      return;
    }
  }, true);

  /* ------------------------------------------------------- gösterge */
  var dug = null, pano = null;
  function kur() {
    dug = document.createElement('button');
    dug.type = 'button'; dug.id = 'kcdDurum';
    dug.style.cssText = 'flex:none; align-self:center; margin:0 6px; min-height:40px; padding:0 14px; border:0; border-radius:10px; background:#122040; color:#fff; font:inherit; font-weight:700; font-size:16px; cursor:pointer; white-space:nowrap;';
    dug.addEventListener('click', function (e) { e.stopPropagation(); if (pano) kapat(); else ac(); });
  }
  function kapat() { if (pano) { pano.remove(); pano = null; dug.setAttribute('aria-expanded', 'false'); } }
  function ac() {
    var r = dug.getBoundingClientRect();
    pano = document.createElement('div');
    pano.setAttribute('role', 'dialog'); pano.setAttribute('aria-label', 'İnternet ve eşitleme');
    pano.style.cssText = 'position:fixed; z-index:2147483000; box-sizing:border-box; width:min(360px,calc(100vw - 16px)); padding:18px; border-radius:14px; background:#fff; color:#122040; font-size:16px; line-height:1.5; box-shadow:0 10px 30px rgba(18,32,64,.28); top:' + (r.bottom + 8) + 'px; right:' + Math.max(8, Math.min(innerWidth - r.right, innerWidth - 368)) + 'px;';
    var L = !navigator.onLine
      ? ['İnternet yok. İnmiş kitaplar, etkinlikler ve sınıf listelerin çalışır.', 'Listede, notlarda ve kitapta yaptığın değişiklikler bu bilgisayarda saklanır, internet gelince siteyle kendiliğinden eşitlenir.', 'Canlı ders, kumanda, görev gönderme ve mesajlar internet ister.']
      : durum() === 'red' ? ['Son değişiklik siteye kaydedilemedi, bu bilgisayarda duruyor.', 'Hesabının kayıt izni kapalı olabilir. Sitede Panelim sayfasına bak.']
      : ['Son değişiklikler siteye gönderiliyor.', 'Bitene kadar bilgisayarı kapatırsan kaybolmaz, sonraki açılışta sürer.'];
    L.forEach(function (m, i) { var p = document.createElement('p'); p.textContent = m; p.style.margin = i ? '10px 0 0' : '0'; pano.appendChild(p); });
    document.body.appendChild(pano); dug.setAttribute('aria-expanded', 'true');
  }
  function ciz() {
    if (!ust || !document.body) return;
    var yok = !navigator.onLine, bek = sifir('kidefBekleyen');
    if (!yok && !bek) { if (dug && dug.isConnected) { kapat(); dug.remove(); } return; }
    if (!dug) kur();
    var capa = document.querySelector('.ks-dug[data-ks="menu"]');
    dug.style.position = capa ? '' : 'fixed';
    if (!capa) { dug.style.top = '8px'; dug.style.right = '120px'; dug.style.zIndex = '2147482999'; }
    if (capa ? dug.parentNode !== capa.parentNode : !dug.isConnected) { if (capa) capa.parentNode.insertBefore(dug, capa); else document.body.appendChild(dug); }
    dug.textContent = yok ? 'İnternet yok' : durum() === 'red' ? 'Kaydedilemedi' : 'Eşitleniyor';
  }
  var once = navigator.onLine;
  function degisti() {
    if (pano) kapat();
    ciz();
    if (ust && once !== navigator.onLine) uyar(navigator.onLine ? 'İnternet geldi, değişiklikler eşitleniyor.' : 'İnternet kesildi. Çalışmaya devam edebilirsin, değişiklikler saklanır.');
    once = navigator.onLine;
  }
  window.addEventListener('online', degisti);
  window.addEventListener('offline', degisti);
  window.addEventListener('kidef-esitleme', function () { ciz(); });
  window.addEventListener('storage', function (e) { if (/^kidef(Bekleyen|EsitDurum)$/.test(e.key || '')) ciz(); });
  document.addEventListener('click', function (e) { if (pano && !pano.contains(e.target)) kapat(); });
  setInterval(ciz, 3000);
  window.KidefCevrimdisi = { ciz: ciz };
  ciz();
})();
