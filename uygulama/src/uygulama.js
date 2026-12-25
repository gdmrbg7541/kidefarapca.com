'use strict';
/* Uygulamanın iş kuralları: giriş, bilgisayarın rolü (ana / sınıf), indirme hakkı, sınıf paketi.
   Electron'a bağlı değildir; depolama, ağ ve saat dışarıdan verilir (test/ bunu kullanır). */
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { Hesap, HesapHatasi } = require('./hesap');
const { kurumlar } = require('./siniflar');
const lisans = require('./lisans');
const { sifreOzeti, Kilit } = require('./kilit');
const { Indirmeler } = require('./indirmeler');
const A = require('./ayar');

const PAKET = 'kidef-paket.json', ICERIK = 'kidef-icerik.zip';
const dosyaAdi = (s) => String(s).replace(/[^\p{L}\p{N} ._-]+/gu, '-').replace(/[ .]+$/, '').trim().slice(0, 40) || 'Sinif';

class Uygulama {
  /* o: { hesap (yalnız deneme sürümünde), getir, kitaplik, depo: {oku, yaz}, makine, bilgisayarAdi, isletim, saat, kurulumKlasoru, haber } */
  constructor(o) {
    Object.assign(this, { saat: Date.now, haber() { } }, o);
    this.hesap = this.hesap || new Hesap(this.getir);
    this.kayit = this.depo.oku() || {};
    if (!this.kayit.rastgele) { this.kayit.rastgele = crypto.randomUUID(); this.depo.yaz(this.kayit); }
    this.ogretmen = null;
    this.mesaj = '';
    this.indirmeler = new Indirmeler(this.saat, () => this.haber());
    this.kilit = new Kilit({ oku: () => this.kayit, yaz: (d) => this._yaz(d), saat: this.saat });
  }
  get cihaz() { return crypto.createHash('sha256').update(this.kayit.rastgele + '|' + this.makine).digest('hex'); }
  _yaz(d) { Object.assign(this.kayit, d); this.depo.yaz(this.kayit); this.haber(); }
  durum() { return lisans.durum(this.kayit, this.saat()); }
  acikMi() { return this.durum() === 'acik'; }

  /* Süre ilerlesin ve dolduysa giriş silinsin (açılışta ve saatte bir). */
  saatIsle(sunucuSaati) {
    this._yaz({ sonGorulen: lisans.simdi(this.kayit, sunucuSaati || this.saat()) });
    if (this.durum() === 'sureDoldu') this.cikis('Bir ay doldu. Devam etmek için yeniden giriş yap.');
  }
  cikis(mesaj) {
    this.kayit = lisans.cikis(this.kayit);
    this.hesap.unut(); this.ogretmen = null; this.mesaj = mesaj || '';
    this.depo.yaz(this.kayit); this.haber();
  }

  /* --- giriş --- */
  async sifreyleGir(eposta, sifre) { return this._girildi(await this.hesap.sifreyle(eposta.trim(), sifre)); }
  async karekodSor(q) {
    const s = await this.hesap.karekodSor(q.oturumId, q.gizli);
    if (s.durum === 'onayli' && s.jeton) await this._girildi(await this.hesap.jetonla(s.jeton));
    return s.durum;
  }
  async _girildi(o) {
    try {
      if (this.kayit.sahip && this.kayit.sahip !== o.uid) {
        throw new HesapHatasi('Bu uygulama başka bir öğretmenin hesabına kurulmuş. Kuran öğretmenin hesabıyla gir.', 'sahip');
      }
      this.ogretmen = await this.hesap.ogretmen(o.uid);
      const hakBit = await this.hesap.hakBit(o.uid);
      this.mesaj = '';
      const t = this.saat();
      this._yaz({ uid: o.uid, yenileme: o.yenileme, giris: t, sonGorulen: t, hakBit, ad: this.ogretmen.ad });
      await this._rolDenetle();
      await this._sifreAl();
    } catch (e) { if (!this.kayit.uid) this.hesap.unut(); throw e; }
  }

  /* İnternet varken hak ve cihaz kaydını tazele. Ağ yoksa eldeki kayıt geçerlidir. */
  async tazele() {
    if (!this.kayit.uid) return;
    try {
      if (!this.hesap.jeton) this._yaz({ yenileme: (await this.hesap.yenile(this.kayit.yenileme)).yenileme });
      this.ogretmen = await this.hesap.ogretmen(this.kayit.uid);
      this._yaz({ hakBit: await this.hesap.hakBit(this.kayit.uid), ad: this.ogretmen.ad });
      await this._rolDenetle();
      await this._sifreAl();
    } catch (e) {
      if (e.kod === 'gecersiz' || e.kod === 'rol') this.cikis('Oturum kapandı. Yeniden giriş yap.');
      else if (e.kod !== 'ag') throw e;
    }
  }
  async _rolDenetle() {
    const r = this.kayit.rol;
    if (!r) return;
    const c = await this.hesap.cihaz(r.id);
    if (c && c.cihaz === this.cihaz) { this.kilit.uzaktan(c); return; }
    this._yaz({ rol: null });
    this.mesaj = 'Bu bilgisayarın kaydı kaldırılmış. Yeniden kurman gerekiyor.';
  }

  /* --- sınıf şifresi ve kilit --- */
  async _sifreAl() {
    const s = await this.hesap.sifreOku(this.kayit.uid);
    this._yaz({ sifre: s && s.ozet ? { tuz: s.tuz, ozet: s.ozet } : null });
  }
  async sifreKur(sifre) {
    this._anaSart();
    if (!/^\d{4,8}$/.test(sifre)) throw new HesapHatasi('Şifre 4 ile 8 rakam arasında olsun.');
    const tuz = crypto.randomBytes(16).toString('hex'), s = { tuz, ozet: sifreOzeti(sifre, tuz) };
    await this.hesap.sifreYaz(this.kayit.uid, s);
    this._yaz({ sifre: s });
  }
  /* Öğretmen siteden «Kilitle» ya da «Aç» dediyse uygula. */
  async kilitYokla() {
    const r = this.kayit.rol;
    if (!r || r.tur !== 'sinif' || !this.acikMi()) return;
    try {
      if (!this.hesap.jeton) this._yaz({ yenileme: (await this.hesap.yenile(this.kayit.yenileme)).yenileme });
      await this._rolDenetle();
    } catch (e) { if (e.kod !== 'ag') throw e; }
  }
  /* Site penceresi tek girişle açılsın mı? Ana bilgisayarda evet; sınıfta yalnız şifre konmuş ve kilit açıksa. */
  siteGirisli() {
    if (!this.acikMi()) return false;
    return this.kayit.rol.tur === 'ana' || (!!this.kayit.sifre && !this.kilit.kilitli());
  }
  siteYolu() {
    const m = this.kayit.rol && this.kayit.rol.tur === 'sinif' && this.siteGirisli() ? this.kayit.rol.id.split('__') : null;
    return m ? `index.html?sinif=${encodeURIComponent(m[1])}&sube=${encodeURIComponent(m[2])}` : '';
  }

  /* --- ana bilgisayar --- */
  _hakSart() {
    if (!this.kayit.uid) throw new HesapHatasi('Önce giriş yap.');
    if (!(this.kayit.hakBit > lisans.simdi(this.kayit, this.saat()))) throw new HesapHatasi('Uygulama hakkın açık değil.', 'hak');
  }
  async anaYap() {
    this._hakSart();
    if (this.kayit.rol) throw new HesapHatasi('Bu bilgisayar zaten kurulu.');
    const id = this.kayit.uid + '__ana', c = await this.hesap.cihaz(id);
    if (c && c.cihaz !== this.cihaz) {
      throw new HesapHatasi(`Ana bilgisayar hakkın «${c.cihazAd || 'başka bir bilgisayar'}» için kullanılmış. Değiştirmek için yöneticiye yaz.`, 'dolu');
    }
    if (!c) await this.hesap.cihazAc(id, { uid: this.kayit.uid, tur: 'ana', cihaz: this.cihaz, cihazAd: this.bilgisayarAdi, isletim: this.isletim });
    this._yaz({ rol: { tur: 'ana', id }, sahip: this.kayit.uid });
    this.mesaj = '';
  }
  _anaSart() {
    if (!this.acikMi() || this.kayit.rol.tur !== 'ana') throw new HesapHatasi('İndirme yalnız ana bilgisayardan yapılır.');
  }
  kitaplar() {
    const r = this.kayit.rol;
    return r && r.tur === 'sinif' ? [r.no] : Object.keys(A.SINIFLAR).map(Number);
  }
  async kitapIndir(no, ilerle) {
    this._anaSart();
    if (!A.SINIFLAR[no]) throw new Error('Bu sınıfın kitabı yok.');
    await this._kitapEsitle(no, false, ilerle);
  }
  /* → değişen dosya sayısı */
  async _kitapEsitle(no, gizli, ilerle) {
    const depo = A.SINIFLAR[no];
    try {
      return await this.indirmeler.yap(no, gizli, async (bildir, sinyal) => {
        const n = await this.kitaplik.esitle(depo, (p, b) => { bildir(p, b); if (ilerle) ilerle(p); }, sinyal);
        if (n || !gizli) { bildir(1, { asama: 'Yazı tipleri alınıyor' }); await this.kitaplik.yanlariIndir(depo); }
        return n;
      });
    } catch (e) { throw e.name === 'AbortError' ? new HesapHatasi(`Arapça ${no} indirmesi iptal edildi.`, 'iptal') : e; }
  }
  /* Arka plan güncellemesi: yalnız indirilmiş kitaplar. → güncellenen sınıflar */
  async guncelle() {
    const L = [];
    if (!this.acikMi()) return L;
    for (const no of this.kitaplar()) {
      const depo = A.SINIFLAR[no];
      if (!this.kitaplik.hazir(depo)) continue;
      try { if (await this._kitapEsitle(no, true)) L.push(no); } catch (e) { if (e.kod !== 'iptal') throw e; }
    }
    return L;
  }

  /* --- sınıflar --- */
  async siniflar() {
    this._anaSart();
    this.ogretmen = await this.hesap.ogretmen(this.kayit.uid);
    const C = new Map((await this.hesap.cihazlar(this.kayit.uid)).map((c) => [c.id, c]));
    return kurumlar(this.ogretmen.userData).map((k) => ({ ...k, siniflar: k.siniflar.map((s) => {
      const c = C.get(this._sinifId(s));
      return { ...s, hal: !c ? 'bos' : c.cihaz ? 'kurulu' : 'hazir', cihazAd: (c && c.cihazAd) || '' };
    }) }));
  }
  _sinifId(s) { return `${this.kayit.uid}__${s.lId}__${s.cId}`; }

  /* Flaşa sınıf paketi: kitap + paket bilgisi + kurulum dosyaları. isletimler: ['windows','pardus'] */
  async sinifPaketi({ lId, cId, isletimler }, hedefKlasor, ilerle) {
    this._anaSart(); this._hakSart();
    if (this.deneme) throw new HesapHatasi('Sınıf paketi deneme sürümünde kapalı. Site yayınlanınca açılacak.', 'deneme');
    const adim = (yazi, p) => ilerle && ilerle(yazi, p);
    const kurum = (await this.siniflar()).find((k) => k.siniflar.some((s) => s.lId === lId && s.cId === cId));
    const s = kurum && kurum.siniflar.find((x) => x.lId === lId && x.cId === cId);
    if (!s) throw new HesapHatasi('Sınıf bulunamadı. Listeyi yenile.');
    if (!s.no) throw new HesapHatasi('Bu sınıf düzeyi için kitap yok.');
    if (s.hal === 'kurulu') throw new HesapHatasi(`${s.ad} için uygulama «${s.cihazAd}» bilgisayarına kurulmuş. Değiştirmek için yöneticiye yaz.`, 'dolu');

    const depo = A.SINIFLAR[s.no];
    await this.kitapIndir(s.no, (p) => adim('Kitap indiriliyor', p));
    const kurulumlar = [];
    for (const i of isletimler) for (const ad of A.KURULUM[i]) kurulumlar.push(await this._kurulumAl(ad, (p) => adim('Kurulum dosyası indiriliyor', p)));

    const id = this._sinifId(s), yer = path.join(hedefKlasor, dosyaAdi(`Kidef ${s.ad} ${kurum.ad}`));
    await fsp.mkdir(yer, { recursive: true });
    await this.kitaplik.paketYaz(depo, path.join(yer, ICERIK), (p) => adim('Paket yazılıyor', p));
    for (const k of kurulumlar) await fsp.copyFile(k, path.join(yer, path.basename(k)));
    await fsp.writeFile(path.join(yer, PAKET), JSON.stringify({ surum: 1, id, uid: this.kayit.uid, lId, cId, no: s.no, ad: s.ad, kurum: kurum.ad }));
    await fsp.writeFile(path.join(yer, 'OKU.txt'), [
      `${s.ad} (${kurum.ad}) için Kidef Arapça`, '',
      '1. Bu klasörü flaş bellekte bırakıp sınıf bilgisayarına tak.',
      '2. Windows: kidef-arapca-win.exe dosyasını aç.',
      '   Pardus: kidef-arapca-linux.deb dosyasını aç. Yönetici şifresi yoksa kidef-arapca-linux.AppImage kullan.',
      '3. Uygulama açılınca site hesabınla giriş yap; bu paketi kendisi bulur.', ''].join('\r\n'));
    if (s.hal === 'bos') {
      await this.hesap.cihazAc(id, { uid: this.kayit.uid, tur: 'sinif', lId, cId, ad: s.ad, kurum: kurum.ad, no: s.no, cihaz: '' });
    }
    return yer;
  }
  async _kurulumAl(ad, ilerle) {
    await fsp.mkdir(this.kurulumKlasoru, { recursive: true });
    const yer = path.join(this.kurulumKlasoru, ad);
    const y = await this.getir(A.SURUM_ADRESI + ad);
    if (!y.ok) throw new Error(`Kurulum dosyası indirilemedi (${y.status}).`);
    const toplam = Number(y.headers.get('content-length')) || 0;
    if (toplam && fs.existsSync(yer) && fs.statSync(yer).size === toplam && fs.existsSync(yer + '.etiket')
        && fs.readFileSync(yer + '.etiket', 'utf8') === String(y.headers.get('etag'))) { await y.body.cancel(); return yer; }
    let n = 0;
    const f = await fsp.open(yer + '.tmp', 'w');
    try { for await (const p of y.body) { await f.write(p); n += p.length; if (toplam) ilerle(n / toplam); } } finally { await f.close(); }
    if (toplam && n !== toplam) throw new Error('Kurulum dosyası yarım indi. Yeniden dene.');
    await fsp.rename(yer + '.tmp', yer);
    await fsp.writeFile(yer + '.etiket', String(y.headers.get('etag')));
    return yer;
  }

  /* --- sınıf bilgisayarında kurulum --- */
  static async paketAra(kokler) {
    const L = [];
    for (const k of kokler) {
      const alt = await fsp.readdir(k, { withFileTypes: true }).catch(() => []);
      for (const yer of [k, ...alt.filter((d) => d.isDirectory()).map((d) => path.join(k, d.name))]) {
        const p = await Uygulama.paketOku(yer);
        if (p) L.push(p);
      }
    }
    return L;
  }
  static async paketOku(yer) {
    try {
      const p = JSON.parse(await fsp.readFile(path.join(yer, PAKET), 'utf8'));
      await fsp.access(path.join(yer, ICERIK));
      return p.surum === 1 && A.SINIFLAR[p.no] ? { ...p, yer } : null;
    } catch (e) { return null; }
  }
  async paketKur(yer, ilerle) {
    this._hakSart();
    if (this.kayit.rol) throw new HesapHatasi('Bu bilgisayar zaten kurulu.');
    const p = await Uygulama.paketOku(yer);
    if (!p) throw new HesapHatasi('Burada sınıf paketi bulunamadı.');
    if (p.uid !== this.kayit.uid) throw new HesapHatasi('Bu paket başka bir öğretmen için hazırlanmış.', 'sahip');
    const c = await this.hesap.cihaz(p.id);
    if (!c) throw new HesapHatasi('Bu paketin kaydı kaldırılmış. Ana bilgisayardan yeniden hazırla.');
    if (c.cihaz && c.cihaz !== this.cihaz) throw new HesapHatasi(`Bu paket «${c.cihazAd}» bilgisayarına kurulmuş.`, 'dolu');
    await this.kitaplik.paketKur(A.SINIFLAR[p.no], path.join(yer, ICERIK), ilerle);
    if (!c.cihaz) await this.hesap.cihazBagla(p.id, this.cihaz, this.bilgisayarAdi, this.isletim);
    this._yaz({ rol: { tur: 'sinif', id: p.id, no: p.no, ad: p.ad, kurum: p.kurum }, sahip: this.kayit.uid });
    this.mesaj = '';
  }

  /* Arayüze giden özet */
  ozet() {
    const k = this.kayit, d = this.durum();
    return {
      sifreVar: !!k.sifre, kilitli: !!(k.rol && k.rol.tur === 'sinif' && k.sifre && this.kilit.kilitli()),
      durum: d, mesaj: this.mesaj, ad: k.ad || '', rol: k.rol || null, bilgisayar: this.bilgisayarAdi,
      kalanGun: lisans.kalanGun(k, this.saat()),
      kitaplar: this.kitaplar().map((no) => {
        const x = this.kitaplik.kayit(A.SINIFLAR[no]);
        return { no, iner: this.indirmeler.ozet().some((i) => i.no === no), hazir: !!x, zaman: x ? x.zaman : 0 };
      })
    };
  }
}

module.exports = { Uygulama, PAKET, ICERIK };
