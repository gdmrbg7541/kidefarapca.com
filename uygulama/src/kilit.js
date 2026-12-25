'use strict';
/* Sınıf bilgisayarındaki site kilidi. Not, + / − ve sınıf silme öğretmenin şifresinin arkasındadır; kitap kilitlenmez.
   Kilit durumu diskte durur: uygulama kapanıp açılınca kilitli gelir. */
const crypto = require('crypto');
const { KILIT_BOSTA } = require('./ayar');
const TUR = 150000, HAK = 5, BEKLE = 5 * 60e3;

/* Site de aynı özeti üretir (uygulama.html): PBKDF2-SHA256, 150000 tur, 32 bayt. */
function sifreOzeti(sifre, tuz) { return crypto.pbkdf2Sync(String(sifre), Buffer.from(tuz, 'hex'), TUR, 32, 'sha256').toString('hex'); }

class Kilit {
  /* o: { oku: () => kayıt, yaz: (alanlar), saat } */
  constructor(o) { Object.assign(this, o); this.acik = false; this.hareketZ = 0; }
  get _k() { return this.oku().kilit || {}; }
  kilitli() { return !this.acik; }
  hareket() { this.hareketZ = this.saat(); }
  bostaMi() { return this.acik && this.saat() - this.hareketZ >= KILIT_BOSTA; }
  kilitle() { if (this.acik) { this.acik = false; this.yaz({}); } }

  dene(sifre) {
    const s = this.oku().sifre, k = this._k, t = this.saat();
    if (!s) throw new Error('Önce ana bilgisayardan ya da siteden sınıf şifresi koy.');
    if (k.bekle && t < k.bekle && k.bekle - t <= BEKLE) throw new Error(`Çok fazla yanlış deneme. ${Math.ceil((k.bekle - t) / 60e3)} dakika sonra dene ya da telefondan siteye girip kilidi aç.`);
    if (!crypto.timingSafeEqual(Buffer.from(sifreOzeti(sifre, s.tuz)), Buffer.from(s.ozet))) {
      const yanlis = (k.yanlis || 0) + 1;
      this.yaz({ kilit: { ...k, yanlis: yanlis >= HAK ? 0 : yanlis, bekle: yanlis >= HAK ? t + BEKLE : 0 } });
      throw new Error('Şifre yanlış.');
    }
    this._ac();
  }
  _ac() { this.acik = true; this.hareket(); this.yaz({ kilit: { ...this._k, yanlis: 0, bekle: 0 } }); }

  /* Cihaz kaydındaki istek: { kilit: 'kilitli' | 'acik', kilitT }. Her istek bir kez uygulanır. «Aç» yalnız az önce de
     bakılmışken (uygulama açık ve çevrimiçiyken) geldiyse uygulanır; eski istek açılışta kilidi açmaz. Tahtanın saati
     yanlış olabildiği için sunucu saatiyle karşılaştırılmaz. */
  uzaktan(c) {
    const t = Number(c.kilitT) || 0, once = this.yoklamaZ;
    this.yoklamaZ = this.saat();
    if (!t || t === this._k.uzakT) return;
    this.yaz({ kilit: { ...this._k, uzakT: t } });
    if (c.kilit === 'kilitli') this.kilitle();
    else if (c.kilit === 'acik' && once && this.yoklamaZ - once < BEKLE) this._ac();
  }
}

module.exports = { Kilit, sifreOzeti };
