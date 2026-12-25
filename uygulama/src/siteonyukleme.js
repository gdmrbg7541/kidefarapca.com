'use strict';
/* Site penceresinin ön yüklemesi: sitenin betiklerinden önce çalışır. Uygulamadaki girişi siteye aktarır,
   siteye uygulamada olduğunu bildirir. */
const { contextBridge, ipcRenderer } = require('electron');

if (location.origin === 'https://kidefarapca.com' && window === window.top) {        // çerçevelerde çalışmaz
  const o = ipcRenderer.sendSync('site-oturum');
  const EK = 'firebase:authUser:';
  if (o) sessionStorage.setItem('kidefVitrin', '1');                // tanıtım sayfası atlanır, ana sayfa açılır
  try {
    const eski = Object.keys(localStorage).filter((k) => k.startsWith(EK));
    if (o && o.surer) { /* internet yok: saklı oturum sürer */ }
    else if (o && o.kullanici) {
      if (localStorage.getItem('kidefUygulamaOturum') !== o.giris) {
        eski.forEach((k) => localStorage.removeItem(k));
        indexedDB.deleteDatabase('firebaseLocalStorageDb');
        localStorage.setItem(`${EK}${o.kullanici.apiKey}:[DEFAULT]`, JSON.stringify(o.kullanici));
        localStorage.setItem('kidefUygulamaOturum', o.giris);
      }
    } else if (localStorage.getItem('kidefUygulamaOturum')) {        // uygulamadan çıkıldı ya da sınıf kilitli
      eski.forEach((k) => localStorage.removeItem(k));
      indexedDB.deleteDatabase('firebaseLocalStorageDb');
      localStorage.removeItem('kidefUygulamaOturum');
    }
  } catch (e) { console.warn('Uygulama oturumu aktarılamadı:', e.message); }
  if (o) contextBridge.exposeInMainWorld('KIDEF_UYGULAMA', { tur: o.tur, girisli: !!(o.kullanici || o.surer) });
}
