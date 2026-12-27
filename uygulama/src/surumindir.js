'use strict';
/* Uygulamanın yeni sürümünü indirir. Sürüm dosyaları aynı adreste değişir: denetimden sonra yeni sürüm yayınlanmışsa eldeki özet eskidir ve
   inen dosya sonunda reddedilir (Geylani, 27.12.2026: «120 MB'lık güncelleme indiriyorum ama inmedi diyor bittikten sonra»).
   Bu yüzden her indirmeden önce bilgi tazelenir; indirme sürerken yayın olduysa yeniden denenir. g: electron-updater */
async function surumIndir(g, bekle = (ms) => new Promise((r) => setTimeout(r, ms))) {
  for (let n = 1; ; n++) {
    try { await g.checkForUpdates(); return await g.downloadUpdate(); }
    catch (e) { if (n === 3) throw e; await bekle(n * 20e3); }
  }
}
module.exports = { surumIndir };
