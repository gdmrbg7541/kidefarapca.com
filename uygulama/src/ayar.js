'use strict';
/* Uygulamanın sabitleri. */
const SAHIP = 'gdmrbg7541';

module.exports = {
  SAHIP,
  SITE: 'https://kidefarapca.com/',
  FIREBASE: {
    anahtar: 'AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w',   // sitedekiyle aynı, herkese açık istemci anahtarı
    proje: 'kidefarapca-98f9c',
    islev: 'https://europe-west1-kidefarapca-98f9c.cloudfunctions.net/'
  },
  /* Her sınıfın kendi kendine yeten (çevrimdışı çalışan) kitabı ayrı depodadır. */
  SINIFLAR: { 5: 'meb5.sinif', 6: 'meb6.sinif', 7: 'meb7.sinif', 8: 'meb8.sinif', 9: 'meb9.sinif', 10: 'meb10.sinif' },
  SURUM_ADRESI: `https://github.com/${SAHIP}/kidefarapca.com/releases/download/uygulama/`,
  KURULUM: {
    windows: ['kidef-arapca-win.exe'],
    pardus: ['kidef-arapca-linux.deb', 'kidef-arapca-linux.AppImage']
  },
  GIRIS_OMRU: 30 * 24 * 3600e3,          // ayda bir giriş zorunlu
  ESITLEME_ARASI: 3 * 3600e3,            // arka planda güncelleme denetimi
  /* Etkinliklerin dışarıdan aldığı yazı tipi ve kitaplıklar: indirilirken saklanır, internetsizken buradan verilir. */
  YAN_ALANLAR: ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com']
};
