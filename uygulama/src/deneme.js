'use strict';
/* Deneme dönemi (Geylani, 25.12.2026: «şimdilik sitede sadece yönetici indirebilsin böylelikle denemelerimizi de yaparız»).
   package.json'da kidefDeneme varken çalışır. İndirme hakkı yalnız yöneticidedir; öbür hesaplar uygulamada yalnız siteyi açar.
   Firebase kuralları (firestore.rules › uygulama*) yayınlanmadan da çalışsın diye hak, cihaz ve şifre kayıtları bu bilgisayarda
   durur; sınıf paketinin hangi bilgisayara kurulduğu sunucu yerine paketin içine yazılır.
   Öğretmenlere açarken: kurallar yayınlanır, package.json'daki kidefDeneme silinir. */
const fsp = require('fs').promises;
const { Hesap, HesapHatasi } = require('./hesap');
const HAK_GUN = 120;

class DenemeHesap extends Hesap {
  /* depo: { oku, yaz } */
  constructor(getir, depo) { super(getir); this.depo = depo; this.kayitlar = depo.oku() || { cihaz: {}, sifre: {} }; }
  _sakla() { this.depo.yaz(this.kayitlar); }
  async kisi(uid) { const k = await super.kisi(uid); this.yonetici = !!(k && k.yonetici); return k && { ...k, ogretmen: k.yonetici }; }
  async hakBit() { return this.yonetici ? Date.now() + HAK_GUN * 864e5 : 0; }
  async cihaz(id) { return this.kayitlar.cihaz[id] || null; }
  async cihazlar(uid) { return Object.entries(this.kayitlar.cihaz).filter(([, c]) => c.uid === uid).map(([id, c]) => ({ id, ...c })); }
  async _yaz(id, alanlar) { this.kayitlar.cihaz[id] = { ...this.kayitlar.cihaz[id], ...alanlar }; this._sakla(); }
  async sifreOku(uid) { return this.kayitlar.sifre[uid] || null; }
  async sifreYaz(uid, o) { this.kayitlar.sifre[uid] = o; this._sakla(); }

  /* sınıf bilgisayarında: paket başka bilgisayara kurulmuşsa kurulmaz */
  paketTanit(p) {
    if (!p.deneme) throw new HesapHatasi('Bu paket deneme sürümüyle hazırlanmamış.');
    this.kayitlar.cihaz[p.id] = { uid: p.uid, tur: 'sinif', cihaz: p.deneme.cihaz || '', cihazAd: p.deneme.cihazAd || '' };
    if (p.deneme.sifre) this.kayitlar.sifre[p.uid] = p.deneme.sifre;
    this._sakla();
  }
  async paketBagla(p, dosya, cihaz, cihazAd) {
    const { yer, ...paket } = p;
    await fsp.writeFile(dosya, JSON.stringify({ ...paket, deneme: { ...paket.deneme, cihaz, cihazAd } }));
  }
}

module.exports = { DenemeHesap };
