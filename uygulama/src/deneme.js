'use strict';
/* Deneme dönemi (Geylani, 25.12.2026: «şimdilik sitede sadece yönetici indirebilsin böylelikle denemelerimizi de yaparız»).
   package.json'da kidefDeneme varken çalışır. İndirme hakkı yalnız yöneticidedir; öbür hesaplar uygulamada yalnız siteyi açar.
   Firebase kuralları (firestore.rules › uygulama*) yayınlanmadan da çalışsın diye ana bilgisayarın kaydı bu bilgisayarda durur;
   sınıfların cihaz ve şifre kayıtları yalnız yöneticinin yazabildiği global koleksiyonundadır, böylece tek cihaz ve iptal gerçekten
   denenir. Oraya izin yoksa onlar da bilgisayarda durur ve paketin hangi bilgisayara kurulduğu paketin içine yazılır.
   Öğretmenlere açarken: kurallar yayınlanır, package.json'daki kidefDeneme silinir. */
const fsp = require('fs').promises;
const { Hesap, HesapHatasi } = require('./hesap');
const HAK_GUN = 120;
const anaMi = (id) => id.endsWith('__ana');

class DenemeHesap extends Hesap {
  /* depo: { oku, yaz } */
  constructor(getir, depo) {
    super(getir); this.depo = depo; this.kayitlar = depo.oku() || { cihaz: {}, sifre: {} }; this.kapali = false;
    this.kol = { cihaz: ['global', 'uygulamaCihaz~'], ayar: ['global', 'uygulamaAyar~'] };
  }
  _sakla() { this.depo.yaz(this.kayitlar); }
  async _bulut(is, yerel) {
    if (!this.kapali) try { return await is(); } catch (e) { if (e.kod !== 'izin') throw e; this.kapali = true; }
    return yerel();
  }
  async kisi(uid) { const k = await super.kisi(uid); this.yonetici = !!(k && k.yonetici); return k && { ...k, ogretmen: k.yonetici }; }
  async hakBit() { return this.yonetici ? Date.now() + HAK_GUN * 864e5 : 0; }
  /* önceki sürümlerin bilgisayarda duran kaydı buluta bir kez taşınır */
  async _tasi(tur, id, varMi, yaz) {
    const y = this.kayitlar[tur][id];
    if (varMi || !y) return varMi;
    await yaz(y); delete this.kayitlar[tur][id]; this._sakla();
    return y;
  }
  cihaz(id) {
    const yerel = async () => this.kayitlar.cihaz[id] || null;
    return anaMi(id) ? yerel() : this._bulut(async () => this._tasi('cihaz', id, await super.cihaz(id), (y) => super._yaz(id, y, true)), yerel);
  }
  async cihazlar(uid) {
    const yerel = async (yalnizAna) => Object.entries(this.kayitlar.cihaz).filter(([id, c]) => c.uid === uid && (!yalnizAna || anaMi(id))).map(([id, c]) => ({ id, ...c }));
    return this._bulut(async () => {
      for (const c of await yerel()) if (!anaMi(c.id)) await this.cihaz(c.id);
      return [...await yerel(true), ...await super.cihazlar(uid)];
    }, yerel);
  }
  async _yaz(id, alanlar, yeni, maske) {
    const yerel = async () => { this.kayitlar.cihaz[id] = { ...this.kayitlar.cihaz[id], ...alanlar }; this._sakla(); };
    return anaMi(id) ? yerel() : this._bulut(() => super._yaz(id, alanlar, yeni, maske), yerel);
  }
  sifreOku(uid) { return this._bulut(async () => this._tasi('sifre', uid, await super.sifreOku(uid), (y) => super.sifreYaz(uid, y)), async () => this.kayitlar.sifre[uid] || null); }
  sifreYaz(uid, o) { return this._bulut(() => super.sifreYaz(uid, o), async () => { this.kayitlar.sifre[uid] = o; this._sakla(); }); }

  /* sınıf bilgisayarında, bulut kaydına izin yoksa: paket başka bilgisayara kurulmuşsa kurulmaz */
  async paketTanit(id, uid, p, sifre) {
    await this.cihaz(id);
    if (!this.kapali) return;
    if (!p.deneme) throw new HesapHatasi('Bu paket deneme sürümüyle hazırlanmamış.');
    this.kayitlar.cihaz[id] = { uid, tur: 'sinif', cihaz: p.deneme.cihaz || '', cihazAd: p.deneme.cihazAd || '' };
    if (sifre) this.kayitlar.sifre[uid] = sifre;
    this._sakla();
  }
  async paketBagla(p, dosya, cihaz, cihazAd) {
    if (!this.kapali) return;
    const { yer, ...paket } = p;
    await fsp.writeFile(dosya, JSON.stringify({ ...paket, deneme: { ...paket.deneme, cihaz, cihazAd } }));
  }
}

module.exports = { DenemeHesap };
