'use strict';
/* Site penceresinin ön yüklemesi: sitenin betiklerinden önce çalışır. Uygulamadaki girişi siteye aktarır; giriş yapılmamışsa
   sitenin kendi giriş penceresini açar ve oradaki girişi uygulamaya verir. */
const { contextBridge, ipcRenderer } = require('electron');

if (location.origin === 'https://kidefarapca.com' && window === window.top) {        // çerçevelerde çalışmaz
  const o = ipcRenderer.sendSync('site-oturum');
  const EK = 'firebase:authUser:';
  if (o) sessionStorage.setItem('kidefVitrin', '1');                // tanıtım sayfası atlanır, ana sayfa açılır
  const sil = () => {
    Object.keys(localStorage).filter((k) => k.startsWith(EK)).forEach((k) => localStorage.removeItem(k));
    indexedDB.deleteDatabase('firebaseLocalStorageDb');
    localStorage.removeItem('kidefUygulamaOturum');
  };
  try {
    if (o && o.surer) {                                             // saklı oturum sürer; yoksa uygulamadan istenir
      if (o.giris && localStorage.getItem('kidefUygulamaOturum') !== o.giris) ipcRenderer.send('site-oturumsuz');
    }
    else if (o && o.kullanici) {
      if (localStorage.getItem('kidefUygulamaOturum') !== o.giris) {
        sil();
        localStorage.setItem(`${EK}${o.kullanici.apiKey}:[DEFAULT]`, JSON.stringify(o.kullanici));
        localStorage.setItem('kidefUygulamaOturum', o.giris);
      }
      ipcRenderer.send('site-oturumlu', o.giris);
    } else if (localStorage.getItem('kidefUygulamaOturum')) sil();  // uygulamadan çıkıldı ya da sınıf kilitli
  } catch (e) { console.warn('Uygulama oturumu aktarılamadı:', e.message); }

  const girisli = !!(o && (o.kullanici || o.surer));
  if (o && !o.girisModu) contextBridge.exposeInMainWorld('KIDEF_UYGULAMA', { tur: o.tur, sinif: o.sinif, girisli, uygulamaAc: () => ipcRenderer.send('uygulama-ac'),
    simge: () => ipcRenderer.sendSync('simge'), simgeSec: (ad) => ipcRenderer.invoke('simge-sec', ad),
    /* öğrencinin kitabı (sistem/kitabim.js): dinle(f) durumu verir; sec'in sözü hata yazısı ya da '' */
    ...(girisli && o.tur === 'site' && { kitabim: { boyut: o.boyut,
      dinle: (f) => { ipcRenderer.on('kitabim', (_, d) => f(d)); ipcRenderer.send('kitabim-is', 'durum'); },
      sec: (kitap, mobil) => ipcRenderer.invoke('kitabim-sec', kitap, !!mobil),
      durdur: () => ipcRenderer.send('kitabim-is', 'durdur'), tazele: () => ipcRenderer.send('kitabim-is', 'tazele') } }) });
  if (o && (o.girisModu || girisli)) contextBridge.executeInMainWorld({
    func: (girisModu, girdi, cikti, karekod) => {
      if (karekod) window.KIDEF_TAHTA_KURULUM = true;                 // karekodun altında kısa kod da yazılır (hesap/qrgiris.js)
      let vardi = false;
      const bekle = setInterval(() => {
        if (!window.firebase || !firebase.apps || !firebase.apps.length || !firebase.auth) return;
        clearInterval(bekle);
        firebase.auth().onAuthStateChanged((k) => {
          if (k && !k.isAnonymous) { vardi = true; if (girisModu) girdi(k.refreshToken); }
          else if (!k && vardi && !girisModu) cikti();
        });
      }, 200);
      /* giriş kutusu açılış canlandırmasının (7 sn) arkasında beklemesin */
      if (girisModu) { const ac = setInterval(() => { const A = window.KidefAcilis; if (A) { clearInterval(ac); if (A.tut('', '')) A.birak(); } }, 40); }
      if (girisModu) window.addEventListener('load', () => setTimeout(() => {
        if (window.firebase && firebase.auth().currentUser) return;
        if (typeof window.showLoginModal === 'function') window.showLoginModal();
        if (karekod) setTimeout(() => { if (typeof window.qrGirisAc === 'function') window.qrGirisAc(); }, 250);      // sınıf kurulumu: karekod hemen gelsin
      }, 300));
    },
    args: [o.girisModu || '', (y) => ipcRenderer.send('site-girdi', y), () => ipcRenderer.send('site-cikti'), !!o.karekod]
  });
}
