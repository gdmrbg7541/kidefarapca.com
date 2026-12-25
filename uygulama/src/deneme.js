'use strict';
/* Deneme sürümü: site ve Firebase kuralları yayınlanmadan önce tek bilgisayarda denemek için.
   Yalnız package.json'da kidefDeneme varsa kullanılır; bu alanı derleme koyar (.github/workflows/uygulama.yml), kaynakta yoktur.
   Öğretmen girişi gerçektir. Hak, cihaz ve şifre kayıtları Firestore yerine bu bilgisayarda durur. */
const { Hesap, HesapHatasi } = require('./hesap');
const DENEME_BIT = Date.parse('2027-02-01T00:00:00+03:00');

class DenemeHesap extends Hesap {
  /* depo: { oku, yaz } */
  constructor(getir, depo) { super(getir); this.depo = depo; this.kayitlar = depo.oku() || { cihaz: {}, sifre: {} }; }
  async hakBit() { return DENEME_BIT; }
  async cihaz(id) { return this.kayitlar.cihaz[id] || null; }
  async cihazlar(uid) { return Object.entries(this.kayitlar.cihaz).filter(([, c]) => c.uid === uid).map(([id, c]) => ({ id, ...c })); }
  async _yaz(id, alanlar) {
    if (alanlar.tur === 'sinif') throw new HesapHatasi('Sınıf paketi deneme sürümünde kapalı. Site yayınlanınca açılacak.', 'deneme');
    this.kayitlar.cihaz[id] = { ...this.kayitlar.cihaz[id], ...alanlar };
    this.depo.yaz(this.kayitlar);
  }
  async sifreOku(uid) { return this.kayitlar.sifre[uid] || null; }
  async sifreYaz(uid, o) { this.kayitlar.sifre[uid] = o; this.depo.yaz(this.kayitlar); }
}

module.exports = { DenemeHesap, DENEME_BIT };
