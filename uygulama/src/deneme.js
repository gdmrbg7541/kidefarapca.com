'use strict';
/* Yöneticinin hesabı ve deneme kayıtları. Uygulama bu dönem destek veren öğretmenlere açıktır (Geylani, 26.12.2026): onların hakkı
   uygulamaHak, cihaz ve şifre kayıtları uygulamaCihaz ile uygulamaAyar koleksiyonundadır (hesap.js, firestore.rules).
   Yöneticinin hakkı süresizdir; denemedeki kayıtları yerinde kalsın diye ana bilgisayarının kaydı bu bilgisayarda, sınıfların cihaz ve
   şifre kayıtları yalnız yöneticinin yazabildiği global koleksiyonunda durur. Oraya izin yoksa onlar da bilgisayarda durur ve paketin
   hangi bilgisayara kurulduğu paketin içine yazılır. Kurallar yayınlanmadan öğretmenin hakkı okunamaz: uygulama ona yalnız siteyi açar. */
const fsp = require('fs').promises;
const { Hesap, HesapHatasi } = require('./hesap');
const HAK_GUN = 120;
const anaMi = (id) => id.endsWith('__ana');

class DenemeHesap extends Hesap {
  /* depo: { oku, yaz } */
  constructor(getir, depo) {
    super(getir); this.depo = depo; this.kayitlar = depo.oku() || { cihaz: {}, sifre: {} }; this.kapali = false;
    this.asilKol = this.kol; this.denemeKol = { cihaz: ['global', 'uygulamaCihaz~'], ayar: ['global', 'uygulamaAyar~'] };
  }
  /* Bu hesap yönetici mi? Bilgisayarda durur: açılışta kişi kaydı okunmadan cihaz denetlenirse sınıf yanlış yerde aranmasın. */
  async _yonetici() {
    const uid = this.jeton && this.jeton.uid;
    if (uid && (this.kayitlar.kim || {}).uid !== uid) await this.kisi(uid);
    const y = !!uid && (this.kayitlar.kim || {}).uid === uid && this.kayitlar.kim.yonetici;
    this.kol = y ? this.denemeKol : this.asilKol;
    return y;
  }
  _sakla() { this.depo.yaz(this.kayitlar); }
  async _bulut(is, yerel) {
    if (!this.kapali) try { return await is(); } catch (e) { if (e.kod !== 'izin') throw e; this.kapali = true; }
    return yerel();
  }
  yoneticiMi(uid) { const k = this.kayitlar.kim; return !!k && k.uid === uid && k.yonetici; }
  async kisi(uid) {
    const k = await super.kisi(uid), yonetici = !!(k && k.yonetici), e = this.kayitlar.kim || {};
    if (k && (e.uid !== uid || e.yonetici !== yonetici)) { this.kayitlar.kim = { uid, yonetici }; this._sakla(); }
    return k;
  }
  /* kurallar yayınlanmadıysa öğretmenin girişi hataya düşmesin */
  async _kurali(is, yoksa) { try { return await is; } catch (e) { if (e.kod === 'izin') return yoksa; throw e; } }
  async hakBit(uid) {
    if (await this._yonetici()) return Date.now() + HAK_GUN * 864e5;
    return this._kurali(super.hakBit(uid), 0);
  }
  /* önceki sürümlerin bilgisayarda duran kaydı buluta bir kez taşınır */
  async _tasi(tur, id, varMi, yaz) {
    const y = this.kayitlar[tur][id];
    if (varMi || !y) return varMi;
    await yaz(y); delete this.kayitlar[tur][id]; this._sakla();
    return y;
  }
  async cihaz(id) {
    if (!await this._yonetici()) return super.cihaz(id);
    const yerel = async () => this.kayitlar.cihaz[id] || null;
    return anaMi(id) ? yerel() : this._bulut(async () => this._tasi('cihaz', id, await super.cihaz(id), (y) => super._yaz(id, y, true)), yerel);
  }
  async cihazlar(uid) {
    if (!await this._yonetici()) return super.cihazlar(uid);
    const yerel = async (yalnizAna) => Object.entries(this.kayitlar.cihaz).filter(([id, c]) => c.uid === uid && (!yalnizAna || anaMi(id))).map(([id, c]) => ({ id, ...c }));
    return this._bulut(async () => {
      for (const c of await yerel()) if (!anaMi(c.id)) await this.cihaz(c.id);
      return [...await yerel(true), ...await super.cihazlar(uid)];
    }, yerel);
  }
  async _yaz(id, alanlar, yeni, maske) {
    if (!await this._yonetici()) return super._yaz(id, alanlar, yeni, maske);
    const yerel = async () => { this.kayitlar.cihaz[id] = { ...this.kayitlar.cihaz[id], ...alanlar }; this._sakla(); };
    return anaMi(id) ? yerel() : this._bulut(() => super._yaz(id, alanlar, yeni, maske), yerel);
  }
  async sifreOku(uid) {
    if (!await this._yonetici()) return this._kurali(super.sifreOku(uid), null);
    return this._bulut(async () => this._tasi('sifre', uid, await super.sifreOku(uid), (y) => super.sifreYaz(uid, y)), async () => this.kayitlar.sifre[uid] || null);
  }
  async sifreYaz(uid, o) {
    if (!await this._yonetici()) return super.sifreYaz(uid, o);
    return this._bulut(() => super.sifreYaz(uid, o), async () => { this.kayitlar.sifre[uid] = o; this._sakla(); });
  }

  /* sınıf bilgisayarında, bulut kaydına izin yoksa: paket başka bilgisayara kurulmuşsa kurulmaz */
  async paketTanit(id, uid, p, sifre) {
    if (!await this._yonetici()) return;
    await this.cihaz(id);
    if (!this.kapali) return;
    if (!p.deneme) throw new HesapHatasi('Bu paket deneme sürümüyle hazırlanmamış.');
    this.kayitlar.cihaz[id] = { uid, tur: 'sinif', cihaz: p.deneme.cihaz || '', cihazAd: p.deneme.cihazAd || '' };
    if (sifre) this.kayitlar.sifre[uid] = sifre;
    this._sakla();
  }
  async paketBagla(p, dosya, cihaz, cihazAd) {
    if (!this.kapali || !await this._yonetici()) return;
    const { yer, ...paket } = p;
    await fsp.writeFile(dosya, JSON.stringify({ ...paket, deneme: { ...paket.deneme, cihaz, cihazAd } }));
  }
}

module.exports = { DenemeHesap };
