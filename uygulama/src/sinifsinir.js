'use strict';
/* Sınıf bilgisayarında site, öğretmen o sınıfa girmiş gibi açılır ve yalnız o sınıfın şeyleri durur (Geylani, 25.12.2026:
   «sınıf uygulamasında sadece sınıfla ilgili eklenen, var olan şeyler olmalı, öğretmen o sınıfa girmiş gibi açılacak»):
   sınıfın sekmesi, onun defteri, kitabı ve oradan açılan sayfalar. Ana sayfa, okul, öbür sınıflar, sabit sekmeler ve sitenin
   genel menüsü gizlenir; adresle ya da kısayolla geçilirse kendi sınıfına döner. Veriye dokunulmaz. */
const { ipcRenderer, webFrame } = require('electron');
const b = process.argv.find((a) => a.startsWith('--kidef-sinif='));

if (b && location.origin === 'https://kidefarapca.com') {
  const [l, c] = JSON.parse(decodeURIComponent(b.slice(14))), adres = `/index.html?sinif=${encodeURIComponent(l)}&sube=${encodeURIComponent(c)}`;
  webFrame.insertCSS(`
    .ks-sekme.ana, .ks-sekme.sabit.kucuk, .ks-sekme.sabit.aile-ilk:not(.sinif), .ks-arti, .ks-sekme.sinif .ks-kapat,
    #header-nav-tabs > a:not(#tab-uygulama):not(#tab-tahta), #user-info, .kc-ev, .rz-ok { display: none !important; }
    header h1, .kc-marka { pointer-events: none !important; }
    html:has(.ks-sekme.ana.etkin) #home-hub-section { visibility: hidden !important; }`, { cssOrigin: 'user' });
  const ust = window === window.top;
  let bekle = 0;
  /* çubuktaki dişli burada sekme ayarlarını değil uygulamanın sayfasını açar (kilit, sürüm, çıkış) */
  window.addEventListener('click', (o) => {
    const d = o.target.closest && o.target.closest('.ks-dug[data-ks="menu"]');
    if (d) { o.stopImmediatePropagation(); o.preventDefault(); ipcRenderer.send('uygulama-ac'); }
  }, true);
  setInterval(() => {
    const p = new URLSearchParams(location.search);
    if (p.has('okul') || (p.get('sinif') && p.get('sube') && (p.get('sinif') !== l || p.get('sube') !== c))) { location.replace(adres); return; }
    /* en üstteki sayfa ana sayfada ya da okulda kaldıysa sınıfın sekmesine geç */
    const e = ust && document.querySelector('.ks-sekme.etkin');
    if (!e || !e.matches('.ana, .sabit.aile-ilk:not(.sinif)') || Date.now() < bekle) return;
    bekle = Date.now() + 5000;
    webFrame.executeJavaScript(`window.KidefSekme && KidefSekme.sinifAc && KidefSekme.sinifAc(${JSON.stringify(l)}, ${JSON.stringify(c)}); 0`);
  }, 400);
}
