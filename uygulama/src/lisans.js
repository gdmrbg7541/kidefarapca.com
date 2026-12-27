'use strict';
/* Ayda bir giriş ve cihaz hakkı kuralları. Saf işlevler: saat dışarıdan verilir, dosya ya da ağ yok. */
const { GIRIS_OMRU } = require('./ayar');

/* Tahtaların saati geri kalabilir ya da geri alınabilir: görülen en ileri an esas alınır. */
function simdi(kayit, saat) { return Math.max(saat, (kayit && kayit.sonGorulen) || 0); }

/* girisYok | sureDoldu | site (öğrenci ya da onay bekleyen öğretmen: yalnız site) | hakYok | rolYok | acik */
function durum(kayit, saat) {
  if (!kayit || !kayit.uid || !kayit.giris) return 'girisYok';
  const t = simdi(kayit, saat);
  if (t - kayit.giris >= GIRIS_OMRU) return 'sureDoldu';
  if (kayit.kisi === 'site') return 'site';
  if (!kayit.hakBit || kayit.hakBit <= t) return 'hakYok';
  if (!kayit.rol) return 'rolYok';
  return 'acik';
}

function kalanGun(kayit, saat) {
  if (!kayit || !kayit.giris) return 0;
  return Math.max(0, Math.ceil((GIRIS_OMRU - (simdi(kayit, saat) - kayit.giris)) / 864e5));
}

/* Çıkışta kitaplar ve bilgisayarın rolü durur; yalnız giriş bilgisi silinir. */
function cikis(kayit) {
  const { rol, sonGorulen, rastgele, sahip, sifre, kilit, siteIstek, siteBiten, ogrenciler } = kayit || {};
  return { rol, sonGorulen, rastgele, sahip, sifre, kilit, siteIstek, siteBiten, ...(ogrenciler && { ogrenciler }) };
}

module.exports = { simdi, durum, kalanGun, cikis };
