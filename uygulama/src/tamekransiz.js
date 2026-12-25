'use strict';
/* Uygulamada sayfa tam ekranı yok (Geylani, 25.12.2026: «uygulamada tam ekran tuşu olmasın, zaten pencerelerin kendi tam ekranı var»).
   Bütün çerçevelerde çalışır: sayfayı tam ekran yapan düğmeler gizlenir, isteğin kendisi boşa çıkar (oyunlar açılışta ister, hata almasın).
   Video, sayaç gibi tek bir parçayı büyüten tam ekran çalışmaya devam eder. */
const { contextBridge, webFrame } = require('electron');

contextBridge.executeInMainWorld({ func: () => {
  for (const T of [HTMLHtmlElement, HTMLBodyElement]) for (const ad of ['requestFullscreen', 'webkitRequestFullscreen', 'webkitRequestFullScreen']) {
    Object.defineProperty(T.prototype, ad, { configurable: true, writable: true, value: () => Promise.resolve() });
  }
} });
webFrame.insertCSS(`.ks-dug[data-ks="tam"], .ks-satir[data-km="tam"], .ks-satir:has(> input[data-ka="tam"]),
  #fullscreen-btn, #fullscreen-btn-home, #fullscreen-btn-game, #tTamEkran, #tTam, button#dTam, button#tamEkran, button#tamekran, button#tam, #slaytTamEkran,
  [onclick^="toggleFullScreen"], [onclick^="toggleFullscreen"] { display: none !important; }`, { cssOrigin: 'user' });
