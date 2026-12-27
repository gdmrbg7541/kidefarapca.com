'use strict';
/* Süren indirmeler: sıra, hız, kalan süre, iptal. Kitaplar sırayla iner, site kopyası onları bekletmez; aynı iş iki kez sıraya girmez. */
const PENCERE = 6000;                                      // hız son 6 saniyenin ortalamasıdır

class Indirmeler {
  constructor(saat, haber) { this.saat = saat; this.haber = haber; this.L = []; this.kuyruk = {}; }

  /* is(ilerle, sinyal): ilerle(oran, {inen, toplam, asama}). gizli: bir şey inmeye başlayana kadar gösterilmez (arka plan denetimi);
     'sessiz': inerken de gösterilmez (yenilikler kullanıcıyı meşgul etmez). */
  yap(no, ad, gizli, is) {
    const var_ = this.L.find((x) => x.no === no);
    if (var_) { if (!gizli) { var_.gizli = var_.arka = var_.sessiz = false; this.haber(); } return var_.soz; }
    const x = { no, ad, gizli: !!gizli, arka: !!gizli, sessiz: gizli === 'sessiz', asama: 'Sırada', oran: 0, inen: 0, toplam: 0, olcum: [], denetim: new AbortController() };
    const calis = async () => {
      try {
        x.denetim.signal.throwIfAborted();
        if (!gizli) x.asama = 'Hazırlanıyor';
        return await is((oran, b) => this._ilerle(x, oran, b || {}), x.denetim.signal);
      } finally { this.L.splice(this.L.indexOf(x), 1); this.haber(); }
    };
    const serit = no === 'site' ? 'site' : 'kitap';
    x.soz = (this.kuyruk[serit] || Promise.resolve()).then(calis);
    this.kuyruk[serit] = x.soz.catch(() => { });
    this.L.push(x);
    if (!gizli) this.haber();
    return x.soz;
  }
  _ilerle(x, oran, { inen, toplam, asama, ek = '' }) {
    const yeni = x.gizli && !x.sessiz; if (yeni) x.gizli = false;
    if (ek !== x.ek && x.ek != null) { x.olcum = []; x.toplam = 0; }
    x.ek = ek; x.oran = oran; x.asama = asama || 'İndiriliyor';
    if (toplam) x.toplam = toplam;
    if (inen != null) {
      const t = this.saat();
      x.inen = inen;
      const son = x.olcum[x.olcum.length - 1];
      if (!son || t - son[0] >= 250) x.olcum.push([t, inen]);
      while (x.olcum.length > 2 && t - x.olcum[0][0] > PENCERE) x.olcum.shift();
    }
    if (yeni) this.haber();
  }
  /* arka: kendiliğinden inen güncelleme, iptal edilmez (Geylani, 25.12.2026) */
  iptal(no) { const x = this.L.find((y) => y.no === no); if (x && !x.arka) x.denetim.abort(); }
  /* hepsini durdur ve bitmesini bekle */
  async durdur() { const L = this.L.slice(); for (const x of L) x.denetim.abort(); await Promise.allSettled(L.map((x) => x.soz)); }
  ozet() {
    return this.L.filter((x) => !x.gizli).map((x) => {
      const [a, b] = [x.olcum[0], x.olcum[x.olcum.length - 1]], iniyor = x.asama === 'İndiriliyor';
      const hiz = iniyor && a && b && b[0] > a[0] ? Math.max(0, (b[1] - a[1]) / ((this.saat() - a[0]) / 1000)) : 0;
      return { no: x.no, arka: x.arka, ad: x.ad + (x.ek || ''), asama: x.denetim.signal.aborted ? 'İptal ediliyor' : x.asama, oran: x.oran, inen: x.inen, toplam: x.toplam, hiz,
        kalanSn: hiz > 0 ? Math.max(0, (x.toplam - x.inen) / hiz) : 0 };
    });
  }
}

module.exports = { Indirmeler };
