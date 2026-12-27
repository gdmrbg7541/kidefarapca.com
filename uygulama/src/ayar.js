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
  /* Sitenin kendisi ve kidefarapca.com altından açılan materyal depoları (vercel.json › rewrites). */
  SITE_DEPO: 'kidefarapca.com',
  MATERYAL_DEPOLARI: ['kidefarapca-materyal-7', 'kidefarapca-materyal-8', 'kidefarapca-materyal-9', 'kidefarapca-materyal-10', 'kidefarapca-materyal-kidef'],
  SITE_YOKLAMA: 10 * 60e3,               // sitede, materyallerde ve inmiş kitaplarda yeni sürüm var mı
  TAM_YER: 8e9,                          // «her şey yüklü» için gereken boş yer (içerik yaklaşık 5,5 GB, açılırken bir de zip)
  SURUM_ADRESI: `https://github.com/${SAHIP}/kidefarapca.com/releases/download/uygulama/`,
  KURULUM: {
    windows: ['kidef-arapca-win.exe'],
    pardus: ['kidef-arapca-linux.deb', 'kidef-arapca-linux.AppImage']
  },
  GIRIS_OMRU: 30 * 24 * 3600e3,          // ayda bir giriş zorunlu
  KILIT_BOSTA: 10 * 60e3,                // sınıfta bu kadar dokunulmazsa site kilitlenir
  KILIT_YOKLAMA: 45e3,                   // siteden gelen «kilitle / aç» isteğine bakma aralığı
  SORMA_SINIRI: 50 * 1048576,            // kotalı bağlantıda bundan büyük güncelleme sorulur (Geylani, 27.12.2026)
  ESITLEME_ARASI: 3 * 3600e3,            // hesap ve uygulamanın yeni sürümü
  /* Site penceresinde internetsiz açılabilsin diye saklanan alanlar. */
  SITE_ALANLARI: ['kidefarapca.com', 'gdmrbg7541.github.io', 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com'],
  /* Etkinliklerin dışarıdan aldığı yazı tipi ve kitaplıklar: indirilirken saklanır, internetsizken buradan verilir. */
  YAN_ALANLAR: ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com']
};
