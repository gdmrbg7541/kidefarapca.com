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
const { siteSecimi } = require('./siteayna');
const P = require('./parcalar');
const { sahipOzeti, sifrele, coz } = require('./gizle');
const A = require('./ayar');

const PAKET = 'kidef-paket.json', ICERIK = 'kidef-icerik.zip';
const dosyaAdi = (s) => String(s).replace(/[^\p{L}\p{N} ._-]+/gu, '-').replace(/[ .]+$/, '').trim().slice(0, 40) || 'Sinif';

class Uygulama {
  /* o: { hesap (deneme.js: yönetici ve öğretmen), getir, kitaplik, depo: {oku, yaz}, makine, bilgisayarAdi, isletim, saat, kurulumKlasoru, haber } */
  constructor(o) {
    Object.assign(this, { saat: Date.now, haber() { } }, o);
    this.hesap = this.hesap || new Hesap(this.getir);
    this.kayit = this.depo.oku() || {};
    if (!this.kayit.rastgele) { this.kayit.rastgele = crypto.randomUUID(); this.depo.yaz(this.kayit); }
    /* bölümlere ayrılmadan önceki kayıt: 5 ve 6. sınıfın sayfa resimleri eksikti, yeniden denetlenip tamamlanır */
    if (this.kayit.siteBiten && !this.kayit.siteBiten.parcalar) this.kayit.siteBiten = null;
    /* genel belgeler artık sınıfın parçası sayılmaz; önceden inmişse silinmesin */
    if (!this.kayit.sinifYalniz) {
      for (const k of ['siteIstek', 'siteBiten']) { const x = this.kayit[k]; if (x && (x.siniflar || []).length && !(x.parcalar || []).includes('dosya')) this.kayit[k] = { ...x, parcalar: [...(x.parcalar || []), 'dosya'] }; }
      this.kayit.sinifYalniz = true;
    }
    this.mesaj = '';
    this.indirmeler = new Indirmeler(this.saat, () => this.haber());
    this.kilit = new Kilit({ oku: () => this.kayit, yaz: (d) => this._yaz(d), saat: this.saat });
  }
  /* yönetici: kayıtları deneme yerindedir, «Burada dene» yalnız onda görünür */
  get deneme() { return !!this.kayit.uid && !!this.hesap.yoneticiMi && this.hesap.yoneticiMi(this.kayit.uid); }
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
    this.hesap.unut(); this.mesaj = mesaj || '';
    this.depo.yaz(this.kayit); this.haber();
  }

  /* --- giriş: sitenin kendi giriş penceresinde yapılır, uygulama oturumu oradan alır --- */
  async gir(yenileme, bekle) { return this._girildi(await this.hesap.yenile(yenileme), bekle); }
  /* bekle(n): yeni kayıtta site belgesi yazılana kadar bekletir; false dönerse beklenmez. */
  async _girildi(o, bekle = async () => false) {
    try {
      if (this.kayit.sahip && this.kayit.sahip !== o.uid) {
        throw new HesapHatasi('Bu uygulama başka bir öğretmenin hesabına kurulmuş. Kuran öğretmenin hesabıyla gir.', 'sahip');
      }
      let k = await this.hesap.kisi(o.uid);
      for (let n = 0; !k && await bekle(n); n++) k = await this.hesap.kisi(o.uid);
      this.mesaj = '';
      const t = this.saat(), ogretmen = !!(k && k.ogretmen), hakBit = ogretmen ? await this.hesap.hakBit(o.uid) : 0;
      this._yaz({ uid: o.uid, yenileme: o.yenileme, giris: t, sonGorulen: t, hakBit, ad: k ? k.ad : '', kisi: ogretmen ? 'ogretmen' : 'site', ogrHak: await this._ogrenciHakki(k, o.uid) });
      if (ogretmen) { await this._rolDenetle(true); await this._sifreAl(); }
    } catch (e) { if (!this.kayit.uid) this.hesap.unut(); throw e; }
  }

  /* İnternet varken hak ve cihaz kaydını tazele. Ağ yoksa eldeki kayıt geçerlidir. */
  async tazele() {
    if (!this.kayit.uid) return;
    const { uid, giris } = this.kayit, eski = () => this.kayit.uid !== uid || this.kayit.giris !== giris;   // arada çıkıldı ya da yeniden girildi
    try {
      if (!this.hesap.jeton) {
        const o = await this.hesap.yenile(this.kayit.yenileme);
        if (eski()) { if (!this.kayit.uid) this.hesap.unut(); return; }
        this._yaz({ yenileme: o.yenileme });
      }
      const k = await this.hesap.kisi(uid), ogretmen = !!(k && k.ogretmen), hakBit = ogretmen ? await this.hesap.hakBit(uid) : 0, ogrHak = await this._ogrenciHakki(k, uid);
      if (eski()) return;
      this._yaz({ hakBit, ad: k ? k.ad : '', kisi: ogretmen ? 'ogretmen' : 'site', ogrHak });
      if (ogretmen) { await this._rolDenetle(); if (!eski()) await this._sifreAl(); }
    } catch (e) {
      if (eski()) return;                                    // eski girişin hatası yeni girişi kapatmasın
      if (e.kod === 'gecersiz') this.cikis('Oturum kapandı. Yeniden giriş yap.');
      else if (e.kod !== 'ag') throw e;
    }
  }
  /* Sınıf başka bilgisayara taşındıysa ya da öğretmen bağlantıyı kaldırdıysa buradaki uygulama çıkış yapar, içerik kapanır.
     giriste: öğretmen şu an giriyor, çıkarılmaz; yalnız rol düşer ve kurulum ekranı gelir. */
  async _rolDenetle(giriste) {
    const r = this.kayit.rol;
    if (!r) return;
    const c = await this.hesap.cihaz(r.id);
    if (c && c.cihaz === this.cihaz) { this.kilit.uzaktan(c); return; }
    const mesaj = r.tur === 'sinif' ? `${r.ad} bu bilgisayardan kaldırılmış${c && c.cihaz ? `, şimdi «${c.cihazAd || 'başka bir bilgisayar'}» bilgisayarında açılıyor` : ''}. Yeniden kullanmak için paketi kur ve onayla.`
      : 'Bu bilgisayarın kaydı kaldırılmış. Yeniden kurman gerekiyor.';
    this._yaz({ rol: null });
    if (r.tur === 'sinif' && !giriste) this.cikis(mesaj); else this.mesaj = mesaj;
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
  /* Site penceresi tek girişle açılsın mı? Sınıf şifresi konmuşsa sınıf bilgisayarında kilit açık olmalı. */
  girisli() { return !['girisYok', 'sureDoldu'].includes(this.durum()); }
  siteGirisli() {
    const r = this.kayit.rol;
    return this.girisli() && (!r || r.tur !== 'sinif' || (this.acikMi() && (!this.kayit.sifre || !this.kilit.kilitli())));
  }
  /* Sitedeki oturum bu girişle kuruldu mu: kurulduysa site internet beklemeden açılır (ana.js › siteKullaniciAl). */
  siteOturumlu() { return !!this.kayit.giris && this.kayit.siteGiris === String(this.kayit.giris); }
  siteOturumYaz(giris) { if ((this.kayit.siteGiris || '') !== giris) this._yaz({ siteGiris: giris }); }
  siteYolu() {
    const m = this.kayit.rol && this.kayit.rol.tur === 'sinif' && this.siteGirisli() ? this.kayit.rol.id.split('__') : null;
    return m ? `index.html?sinif=${encodeURIComponent(m[1])}&sube=${encodeURIComponent(m[2])}` : '';
  }

  /* --- öğrencinin kitabı (Geylani, 27.12.2026: «öğrenci uygulamada giriş yapınca her şey insin o sınıfla ilgili, tabi kitabını da
     seçsin, ve değiştirebilsin»). Seçim sitede yapılır (sistem/kitabim.js); burada seçilen kitapla sınıfın bütün bölümleri iner. --- */
  /* KURAL TEK YERDE: öğretmeni bağını onaylamış öğrenci, öğretmeninin sınıfının kitaplarını indirebilir.
     → { siniflar } (boş: öğretmenin sınıfı 5–10 değil, inecek ders kitabı yok) ya da hak yoksa null */
  async _ogrenciHakki(k, uid) {
    if (!k || !k.ogrenci) return null;
    let B;
    try { B = await this.hesap.baglar(uid); } catch (e) { if (e.kod === 'izin') return null; throw e; }
    return B.length ? { siniflar: [...new Set(B.map((b) => b.no).filter(Boolean))].sort((a, b) => a - b) } : null;
  }
  get _secimler() { return this.kayit.ogrenciler || {}; }
  /* öğrencinin bilgisayarı: kurulmuş rolü yok, içerik öğrencinin seçimiyle iniyor */
  _ogrAygit() { return !this.kayit.rol && Object.keys(this._secimler).length > 0; }
  /* Bu bilgisayarda giren öğrencilerin seçtikleri birlikte durur: kardeşlerin kitabı birbirini silmesin */
  _ogrIstek() {
    const K = [...new Set(Object.values(this._secimler).map((x) => x.kitap))];
    return { tam: false, siniflar: [...new Set(K.map(P.kitapNo))].sort((a, b) => a - b), parcalar: [], haric: P.haric(K) };
  }
  _kitapInmis(kitap) {
    const b = this.kayit.siteBiten, no = P.kitapNo(kitap);
    return !!b && P.sinifinki(no).every((p) => P.kume(b).has(p)) && ![kitap, ...P.KITAP[no][kitap]].some((k) => (b.haric || []).includes(k));
  }
  /* kotalı bağlantıda izin verilmemiş büyük indirme kablosuzu bekler */
  _ogrBekler() { return this._ogrAygit() && !!this.kotali && !this._siteTamam() && !Object.values(this._secimler).some((x) => x.mobil); }
  async kitabimSec(kitap, mobil, bosYer) {
    const { uid, ogrHak } = this.kayit, no = P.kitapNo(kitap);
    if (!this.girisli() || !ogrHak || this.kayit.rol) throw new HesapHatasi('Kitabın öğretmenin seni sınıfına alınca açılır.', 'hak');
    if (!ogrHak.siniflar.includes(no)) throw new HesapHatasi('Bu kitap senin sınıfının değil.');
    const eski = this._secimler;
    if (!this._kitapInmis(kitap)) this._yerSart(bosYer, 1.2 * P.BOYUT[kitap] * 1e6 + 5e8);
    this._yaz({ ogrenciler: { ...eski, [uid]: { kitap, mobil: !!mobil } } });
    const istek = this._ogrIstek();
    if (this._ogrBekler() || (this.kotali && !mobil && !this._kitapInmis(kitap))) { await this._siteIste(istek); return; }
    try { await this._siteGetir(() => istek, false); }
    catch (e) { if (e.kod === 'iptal') this._yaz({ ogrenciler: eski }); throw e; }          // durdurunca önceki kitabı kalır
  }
  kitabimDurdur() { const x = this.indirmeler.L.find((y) => y.no === 'site'); if (x && !this._siteTamam()) x.denetim.abort(); }
  /* Siteye giden durum. hal: '' seçilmedi | bekliyor (kablosuz) | iner | durdu | hazir */
  kitabim() {
    const k = this.kayit, s = (k.uid && this._secimler[k.uid]) || null, H = k.ogrHak;
    const o = { ogrenci: k.kisi === 'site' && !k.rol && k.ogrHak !== undefined, acik: !!H && !k.rol, siniflar: (H && H.siniflar) || [], kitap: s ? s.kitap : '', mobil: !!this.kotali, hal: '', oran: 0, inen: 0, toplam: 0 };
    if (!s) return o;
    if (this._kitapInmis(s.kitap)) return { ...o, hal: 'hazir' };
    if (this._ogrBekler()) return { ...o, hal: 'bekliyor' };
    const x = this.indirmeler.L.find((y) => y.no === 'site');
    return x ? { ...o, hal: 'iner', oran: Math.round(x.oran * 100) / 100, inen: Math.round(x.inen / 1e6), toplam: Math.round(x.toplam / 1e6) } : { ...o, hal: 'durdu' };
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
    /* önce öğrenci girmiş bilgisayar: atlanan baskılar da insin, yoksa eksik bölüm inmiş görünürdü */
    const { haric, ...istek } = this.siteIstek;
    if (haric && haric.length) {
      const biten = this.kayit.siteBiten, eksik = (p) => haric.some((x) => p.slice(1) === String(P.kitapNo(x) || parseInt(x, 10)));
      this._yaz({ siteIstek: istek, siteBiten: biten && { tam: false, siniflar: [], parcalar: [...P.kume(biten)].filter((p) => !eksik(p)) } });
    }
    this.mesaj = '';
  }
  /* İlk indirme bu bilgisayarı ana bilgisayar yapar: indirme ekranı önce soru değil, ne ineceğini gösterir (Geylani, 26.12.2026) */
  async anaOl() { if (this.durum() === 'rolYok') await this.anaYap(); }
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
  /* Bütün yenilikler arka planda, sorulmadan iner (Geylani, 27.12.2026: «mümkün olduğunca arka plandan otomatik»; «50 MB'tan
     büyükse mobilde sorsun, wifi'de sormasın»). Ana bilgisayar kotalı bağlantıdaysa (sayacli.js) ağır dosyalar bekler, toplamı sınırı
     geçerse düğmeyle sorulur. Tahtada soracak kimse yok, hepsi iner. */
  _sorar() { return !!this.kotali && (this._ogrAygit() || (!!this.kayit.rol && this.kayit.rol.tur === 'ana')); }
  /* → bekleyen yenilikler: [{ ad, boyut }] */
  yenilikler() {
    if (!this._sorar() || !(this.acikMi() || this._ogrAygit()) || !this.kayit.eksikDenetim) return [];        // eksik bölüm denetlenmeden açılışta uyarı çıkmasın
    const T = new Map(), K = P.kume(this.kayit.siteBiten), ekle = (ad, b) => T.set(ad, (T.get(ad) || 0) + b);
    for (const depo of [A.SITE_DEPO, ...A.MATERYAL_DEPOLARI]) for (const [yol, b] of Object.entries((this.kitaplik.kayit(depo) || {}).bekleyen || {})) { const p = P.parca(depo, yol); if (K.has(p)) ekle(P.ad(p), b); }
    for (const [no, depo] of Object.entries(A.SINIFLAR)) for (const b of Object.values((this.kitaplik.kayit(depo) || {}).bekleyen || {})) ekle(`Arapça ${no} (ayrı kitap kopyası)`, b);
    return [...T].map(([ad, boyut]) => ({ ad, boyut }));
  }
  /* Arka plan yoklaması: site, materyaller ve inmiş kitaplar. → güncellenen sınıflar */
  async yokla(kotali) {
    this.kotali = kotali;
    if (this._ogrBekler()) return [];
    await this.siteEsitle(true);
    const L = await this.guncelle(), b = this.yenilikler().reduce((t, x) => t + x.boyut, 0);
    if (!b || b > A.SORMA_SINIRI) return L;
    this.kotali = false;                                   // küçükse kotalı bağlantıda da sorulmaz
    try { await this.siteEsitle(true); return [...new Set([...L, ...await this.guncelle()])]; } finally { this.kotali = kotali; }
  }
  async yenilikIndir() {
    if (!this._ogrAygit()) this._anaSart();
    this.siteErtele = 0;
    const suren = this.indirmeler.L.find((x) => x.no === 'site');       // arka denetim sürüyorsa bitsin, yoksa basış ona katılıp boşa gider
    if (suren) await suren.soz.catch(() => { });
    await this.siteEsitle(false, true);
    for (const [no, depo] of Object.entries(A.SINIFLAR)) if (Object.keys((this.kitaplik.kayit(depo) || {}).bekleyen || {}).length) await this._kitapEsitle(Number(no), false);
  }
  /* → değişen dosya sayısı */
  async _kitapEsitle(no, gizli, ilerle) {
    const depo = A.SINIFLAR[no];
    try {
      return await this.indirmeler.yap(no, 'Arapça ' + no, gizli && this.kitaplik.hazir(depo) ? 'sessiz' : gizli, async (bildir, sinyal) => {
        const n = await this.kitaplik.esitle(depo, (p, b) => { bildir(p, b); if (ilerle) ilerle(p); }, sinyal, gizli && this._sorar() ? { ertele: (yol) => !P.arayuz(yol) } : undefined);
        if (n || !gizli) { bildir(1, { asama: 'Yazı tipleri alınıyor' }); await this.kitaplik.yanlariIndir(depo); }
        return n;
      });
    } catch (e) { throw e.name === 'AbortError' ? new HesapHatasi(`Arapça ${no} indirmesi iptal edildi.`, 'iptal') : e; }
  }
  /* Arka plan güncellemesi: yalnız indirilmiş kitaplar. → güncellenen sınıflar */
  async guncelle() {
    const L = [];
    if (!this.acikMi() || this.kuruluyor) return L;
    for (const no of this.kitaplar()) {
      const depo = A.SINIFLAR[no];
      if (!this.kitaplik.hazir(depo) && !(this.kayit.rol.tur === 'sinif' && this.kayit.sifre)) continue;       // tahta kurulduktan sonra şifre konduysa kopya iner
      try { if (await this._kitapEsitle(no, true)) L.push(no); } catch (e) { if (e.kod !== 'iptal') throw e; }
    }
    return L;
  }

  /* --- sitenin bilgisayardaki kopyası (siteayna.js). siteIstek: istenen içerik; siteBiten: tamamı inmiş son istek --- */
  get siteIstek() { return { tam: false, siniflar: [], parcalar: [], ...this.kayit.siteIstek }; }
  async siteEsitle(gizli, hepsi) {
    /* İptalden sonraki bekleme yalnız ilk kurulum içindir. Site inmişse iptal, istenen bölümü zaten geri alır; sitenin yenisi inmeyi
       sürdürür (Geylani, 1.1.2027: «macos ta güncellenmemiş»; bir iptal bütün güncellemeleri 6 saat durduruyordu). */
    if (this.kuruluyor || (gizli && this.siteErtele > this.saat() && !this.kitaplik.hazir(A.SITE_DEPO))) return 0;
    let onarildi = false;
    try {
      const n = await this.indirmeler.yap('site', hepsi ? 'İndirdiklerinin yenisi' : this._siteAdi(this.siteIstek), gizli && this._siteTamam() ? 'sessiz' : gizli, async (bildir, sinyal) => {
        /* istek işin içinde okunur ve «bitti» kaydını işin kendisi yazar: süren işe katılan yeni istek inmeden inmiş sayılmasın */
        const istek = this.siteIstek, L = siteSecimi(istek, !hepsi && this._sorar() ? P.kume(this.kayit.siteBiten) : undefined);
        let n = 0;
        for (const [i, x] of L.entries()) {
          const ek = L.length > 1 ? ` (${i + 1}/${L.length})` : '';
          n += await this.kitaplik.esitle(x.depo, (p, b) => bildir(p, { ...b, ek }), sinyal, x.sec && x);
        }
        const eksik = this.kayit.eksikDenetim ? [] : this._hicInmeyen(istek);
        onarildi = eksik.length > 0;
        const biten = onarildi ? { tam: false, siniflar: [], parcalar: [...P.kume(istek)].filter((p) => !eksik.includes(p)), haric: istek.haric } : istek;
        if (!this.kayit.eksikDenetim || JSON.stringify(this.kayit.siteBiten) !== JSON.stringify(biten)) this._yaz({ siteBiten: biten, eksikDenetim: true });
        return n;
      });
      return onarildi ? n + await this.siteEsitle(gizli) : n;
    } catch (e) {
      if (e.name !== 'AbortError') throw e;
      this.siteErtele = this.saat() + 6 * 3600e3;          // iptal edilen indirme hemen yeniden başlamasın
      await this._siteIste({ tam: false, siniflar: [], parcalar: [], haric: undefined, ...this.kayit.siteBiten });
      throw new HesapHatasi('Site indirmesi iptal edildi.', 'iptal');
    }
  }
  /* deneme.55 ve öncesi, indirme sürerken istenen bölümü inmeden «indi» yazıyordu; o bölümler bir kez aranır ve sorulmadan tamamlanır
     (Geylani, 26.12.2026: her şeyi yeni indirmişken «Güncelleme var (2.500 MB)» çıktı) */
  _hicInmeyen(istek) {
    const T = {};
    for (const { depo } of siteSecimi(istek)) {
      const k = this.kitaplik.kayit(depo) || {};
      for (const [yol, b] of Object.entries(k.bekleyen || {})) if (!Object.hasOwn(k.dosyalar, yol)) { const p = P.parca(depo, yol); T[p] = (T[p] || 0) + b; }
    }
    return Object.keys(T).filter((p) => T[p] > 0.1 * P.yer([p]));
  }
  /* istenen her şey daha önce indi mi: inecek olan yalnız yeniliktir, gösterge çıkmaz */
  _siteTamam() { return this.kitaplik.hazir(A.SITE_DEPO) && !!this.kayit.eksikDenetim && P.kume(this.kayit.siteBiten).size === P.kume(this.siteIstek).size && String((this.kayit.siteBiten || {}).haric || '') === String(this.siteIstek.haric || ''); }
  /* göstergede görünen ad: henüz inmemiş parçalar */
  _siteAdi(istek) {
    if (istek.tam) return 'Sitenin tamamı';
    if (this._ogrAygit()) return 'Ders kitabın';
    const var_ = P.kume(this.kayit.siteBiten), L = [...P.kume(istek)].filter((p) => !var_.has(p));
    return !L.length ? 'Site' : L.length > 2 ? `${P.ad(L[0])} ve ${L.length - 1} bölüm daha` : L.map(P.ad).join(', ');
  }
  /* Yeni isteği yaz, artık gerekmeyen materyal depolarını sil. */
  async _siteIste(degisen) {
    this._yaz({ siteIstek: { ...this.siteIstek, ...degisen } });
    const kalan = siteSecimi(this.siteIstek).map((x) => x.depo);
    for (const d of A.MATERYAL_DEPOLARI) if (!kalan.includes(d) && this.kitaplik.hazir(d)) await this.kitaplik.sil(d);
  }
  /* degisen(eski istek) → yeni alanlar. Eklenen bölüm hemen «İndiriliyor» görünür; silinen, süren indirme bitince silinir. */
  async _siteGetir(degisen, silme) {
    const suren = silme && this.indirmeler.L.find((x) => x.no === 'site');
    if (suren) await suren.soz.catch(() => { });
    this.siteErtele = 0;
    await this._siteIste(degisen(this.siteIstek));
    /* birkaç bölüm art arda istenince hepsi bitene kadar sürer */
    do await this.siteEsitle(false); while (JSON.stringify(this.kayit.siteBiten) !== JSON.stringify(this.siteIstek));
  }
  _yerSart(bosYer, gerek) {
    if (bosYer < gerek) throw new HesapHatasi(`Diskte yer yetmiyor. ${Math.round(gerek / 1e9)} GB boş yer gerekir, şu an ${(bosYer / 1e9).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} GB var.`);
  }
  /* «Her şey yüklü olsun» — bosYer: diskteki boş yer (bayt) */
  async siteTamKur(acik, bosYer) {
    this._anaSart();
    if (acik) { this._hakSart(); this._yerSart(bosYer, A.TAM_YER); }
    return this._siteGetir(() => ({ tam: acik }), !acik);
  }

  /* İndirme menüsünden bir ya da birkaç bölüm: indir (acik) ya da sil */
  async parcaKur(L, acik, bosYer) {
    this._anaSart();
    if (!Array.isArray(L) || !L.length || L.some((p) => !P.HEPSI.includes(p))) throw new HesapHatasi('Bölüm bulunamadı.');
    if (acik) { this._hakSart(); this._yerSart(bosYer, 1.3 * P.yer(L) + 5e8); }
    return this._siteGetir((eski) => {
      /* sınıf ya da «her şey» isteği parçalara açılır ki tek bölüm silinebilsin */
      const K = P.kume(eski); for (const p of L) if (acik) K.add(p); else K.delete(p);
      if (!acik) for (const p of [...K]) if (/^[meb]\d/.test(p) && L.includes('k' + p.slice(1)) && !P.turleri(Number(p.slice(1))).includes(p[0])) K.delete(p);
      const siniflar = eski.siniflar.filter((no) => P.sinifinki(no).every((p) => K.has(p)));
      return { tam: eski.tam && acik, siniflar, parcalar: P.HEPSI.filter((p) => K.has(p)) };
    }, !acik);
  }
  parcaOzeti() {
    const biten = P.kume(this.kayit.siteBiten), istenen = P.kume(this.siteIstek);
    const hal = (p, ad) => ({ p, ad, mb: P.BOYUT[p], hal: biten.has(p) && istenen.has(p) ? 'yuklu' : istenen.has(p) ? 'iner' : '' });
    return { siniflar: P.DUZEYLER.map((no) => ({ no, L: P.turleri(no).map((t) => hal(t + no, P.TURLER[t])) })), genel: Object.entries(P.GENEL).map(([p, ad]) => hal(p, ad)) };
  }

  /* --- sınıflar --- */
  async siniflar() {
    this._anaSart();
    const k = await this.hesap.kisi(this.kayit.uid);
    const C = new Map((await this.hesap.cihazlar(this.kayit.uid)).map((c) => [c.id, c]));
    return kurumlar((k && k.userData) || '').map((k) => ({ ...k, siniflar: k.siniflar.map((s) => {
      const c = C.get(this._sinifId(s));
      return { ...s, eksik: s.no ? P.yer(this.sinifEksik(s.no)) / 1e6 + (this._kopyaEksik(s.no) ? 150 : 0) : 0, hal: !c ? 'bos' : c.cihaz ? 'kurulu' : 'hazir', cihazAd: (c && c.cihazAd) || '' };
    }) }));
  }
  _sinifId(s) { return `${this.kayit.uid}__${s.lId}__${s.cId}`; }

  async _sinifBul({ lId, cId }) {
    this._anaSart(); this._hakSart();
    const kurum = (await this.siniflar()).find((k) => k.siniflar.some((s) => s.lId === lId && s.cId === cId));
    const s = kurum && kurum.siniflar.find((x) => x.lId === lId && x.cId === cId);
    if (!s) throw new HesapHatasi('Sınıf bulunamadı. Listeyi yenile.');
    if (!s.no) throw new HesapHatasi('Bu sınıf düzeyi için içerik yok.');
    return { s, kurum };
  }
  /* Tahtanın bağlantısını kaldır: oradaki uygulama internete bağlanınca kapanır (Geylani, 26.12.2026) */
  async cihazKaldir(kim) { const { s } = await this._sinifBul(kim); await this.hesap.cihazBagla(this._sinifId(s), '', '', ''); }
  /* O düzeyin bu bilgisayarda henüz olmayan bölümleri ([] = hepsi inmiş) */
  sinifEksik(no) { const K = P.kume(this.kayit.siteBiten); return P.sinifinki(no).filter((p) => !K.has(p)); }
  /* İnmiş içeriği flaşa yaz: o sınıfa özel uygulama + kurulum dosyaları. Bu bilgisayarda duran yeniden inmez, yalnız eksik bölüm
     önce iner (Geylani, 26.12.2026: «flaş için tekrar mı indirecek, yoksa var olan verileri paketleyecek mi»). isletimler: ['windows','pardus'] */
  async sinifPaketi({ lId, cId, isletimler }, hedefKlasor, ilerle, bosYer) {
    const { s, kurum } = await this._sinifBul({ lId, cId }), eksik = this.sinifEksik(s.no);
    if (eksik.length) await this.parcaKur(eksik, true, bosYer);
    if (this._kopyaEksik(s.no)) await this.kitapIndir(s.no);
    if (this.sinifEksik(s.no).length || !this.kitaplik.hazir(A.SITE_DEPO)) throw new HesapHatasi('İçerik henüz inmedi. İnternet varken yeniden dene.');
    const adim = (yazi, p) => ilerle && ilerle(yazi, p);
    const kurulumlar = [];
    for (const i of isletimler) for (const ad of A.KURULUM[i]) kurulumlar.push(await this._kurulumAl(ad, (p) => adim('Kurulum dosyası indiriliyor', p)));

    const id = this._sinifId(s), yer = path.join(hedefKlasor, dosyaAdi(`Kidef ${s.ad} ${kurum.ad}`));
    await fsp.mkdir(yer, { recursive: true });
    await this.kitaplik.paketYaz(this._bolumler(s.no), path.join(yer, ICERIK), (p) => adim('Paket yazılıyor', p));
    for (const k of kurulumlar) await fsp.copyFile(k, path.join(yer, path.basename(k)));
    await fsp.writeFile(path.join(yer, PAKET), JSON.stringify({ surum: 2, sahip: sahipOzeti(this.kayit.uid), lId, cId, no: s.no, ad: s.ad, kurum: kurum.ad,
      ...(this.deneme && { deneme: { sifre: this.kayit.sifre && sifrele(this.kayit.sifre, this.kayit.uid) } }) }));
    await fsp.writeFile(path.join(yer, 'OKU.txt'), [
      `${s.ad} (${kurum.ad}) için Kidef Arapça`, '',
      '1. Bu klasörü flaş belleğe kopyala, flaşı sınıf bilgisayarına tak.',
      '2. Windows: kidef-arapca-win.exe dosyasını aç.',
      '   Pardus: kidef-arapca-linux.deb dosyasını aç. Yönetici şifresi yoksa kidef-arapca-linux.AppImage kullan.',
      '3. Uygulama bu paketi kendisi bulur. «Kur» de, çıkan karekodu telefonunla okutup onayla.',
      '4. Bundan sonra uygulama yalnız bu sınıfı açar. Flaş geri alınabilir; başka bilgisayarda senin onayın olmadan açılmaz.', ''].join('\r\n'));
    if (s.hal === 'bos') {
      await this.hesap.cihazAc(id, { uid: this.kayit.uid, tur: 'sinif', lId, cId, ad: s.ad, kurum: kurum.ad, no: s.no, cihaz: '' });
    }
    return yer;
  }
  /* yalnız o düzeyin bölümleri ve sitenin çekirdeği. Kitap siteden açılır; ayrı kitap kopyası yalnız sınıf şifresi varken girer,
     çünkü tahta kilitliyken site kapalıdır ve kitap o kopyadan açılır. */
  _bolumler(no) { return [...(this.kayit.sifre ? [{ depo: A.SINIFLAR[no] }] : []), ...siteSecimi({ siniflar: [no] })]; }
  _kopyaEksik(no) { return !!this.kayit.sifre && !this.kitaplik.hazir(A.SINIFLAR[no]); }
  async _kurulumAl(ad, ilerle) {
    await fsp.mkdir(this.kurulumKlasoru, { recursive: true });
    const yer = path.join(this.kurulumKlasoru, ad);
    let y;
    try { y = await this.getir(A.SURUM_ADRESI + ad); }
    catch (e) { if (fs.existsSync(yer) && fs.existsSync(yer + '.etiket')) return yer; throw new HesapHatasi('Kurulum dosyası için internet gerekiyor.'); }   // internetsizken önceden inmiş olan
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
      return p.surum === 2 && A.SINIFLAR[p.no] ? { ...p, yer } : null;
    } catch (e) { return null; }
  }
  /* Kurmadan önce: sınıf başka bir bilgisayarda mı? → { ad, kurum, baska: bilgisayarın adı | '' } */
  async paketDurum(yer) {
    const p = await Uygulama.paketOku(yer);
    if (!p) throw new HesapHatasi('Burada sınıf paketi bulunamadı.');
    const c = p.sahip === sahipOzeti(this.kayit.uid) ? await this.hesap.cihaz(this._sinifId(p)) : null;
    return { ad: p.ad, kurum: p.kurum, baska: c && c.cihaz && c.cihaz !== this.cihaz ? c.cihazAd || 'başka bir bilgisayar' : '' };
  }
  /* tasi: sınıf başka bilgisayardaysa oradan alınır, orası kapanır */
  async paketKur(yer, ilerle, tasi) {
    this._hakSart();
    if (this.kayit.rol) throw new HesapHatasi('Bu bilgisayar zaten kurulu.');
    const p = await Uygulama.paketOku(yer);
    if (!p) throw new HesapHatasi('Burada sınıf paketi bulunamadı.');
    if (p.sahip !== sahipOzeti(this.kayit.uid)) throw new HesapHatasi('Bu paket başka bir öğretmen için hazırlanmış.', 'sahip');
    const id = this._sinifId(p);
    if (this.deneme) await this.hesap.paketTanit(id, this.kayit.uid, p, p.deneme && p.deneme.sifre && coz(p.deneme.sifre, this.kayit.uid));
    const c = await this.hesap.cihaz(id);
    if (!c) throw new HesapHatasi('Bu paketin kaydı kaldırılmış. Ana bilgisayardan yeniden hazırla.');
    if (c.cihaz && c.cihaz !== this.cihaz && !tasi) throw new HesapHatasi(`${p.ad} «${c.cihazAd}» bilgisayarına kurulmuş.`, 'dolu');
    this.kuruluyor = true;                                 // arka plandaki site indirmesi aynı klasöre yazmasın
    try {
      await this.indirmeler.durdur();
      await this.kitaplik.paketKur([A.SINIFLAR[p.no], ...siteSecimi({ siniflar: [p.no] }).map((x) => x.depo)], path.join(yer, ICERIK), ilerle);
    } finally { this.kuruluyor = false; this.siteErtele = 0; }
    if (c.cihaz !== this.cihaz) await this.hesap.cihazBagla(id, this.cihaz, this.bilgisayarAdi, this.isletim);
    if (this.deneme) await this.hesap.paketBagla(p, path.join(yer, PAKET), this.cihaz, this.bilgisayarAdi);
    const site = { tam: false, siniflar: [p.no], parcalar: [] };
    this._yaz({ rol: { tur: 'sinif', id, no: p.no, ad: p.ad, kurum: p.kurum }, sahip: this.kayit.uid, siteIstek: site, siteBiten: site });
    this.mesaj = '';
  }

  /* Arayüze giden özet */
  ozet() {
    const k = this.kayit, d = this.durum();
    return {
      sifreVar: !!k.sifre, kilitli: !!(k.rol && k.rol.tur === 'sinif' && k.sifre && this.kilit.kilitli()),
      durum: d, deneme: !!this.deneme, mesaj: this.mesaj, ad: k.ad || '', rol: k.rol || null, siteTam: this.siteIstek.tam, ...((k.rol ? k.rol.tur === 'ana' : d === 'rolYok') && { parcalar: this.parcaOzeti() }), siteIner: this.indirmeler.ozet().some((i) => i.no === 'site'),
      siteZaman: (this.kitaplik.kayit(A.SITE_DEPO) || {}).zaman || 0, bilgisayar: this.bilgisayarAdi,
      kalanGun: lisans.kalanGun(k, this.saat()),
      kitaplar: this.kitaplar().map((no) => {
        const x = this.kitaplik.kayit(A.SINIFLAR[no]);
        return { no, iner: this.indirmeler.ozet().some((i) => i.no === no), hazir: !!x, zaman: x ? x.zaman : 0 };
      })
    };
  }
}

module.exports = { Uygulama, PAKET, ICERIK };
