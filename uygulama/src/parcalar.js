'use strict';
/* İndirme menüsünün parçaları (Geylani, 25.12.2026: «tüm kategoriler ayrı ayrı indirilebilsin, sınıfım kategorisi de indirilebilsin
   ama orada detay fazla olsun, mesela kitap tek indirilebilir veya belgeler»). Her ağır dosya tek bir parçadadır; parçası ''
   olan dosya çekirdektir (sınıflar, oyunlar, alan becerileri…): uygulamayla birlikte iner, menüde görünmez, silinmez.
   Sınıf düzeyinin parçaları: k5 kitap · m5 ses, video ve karekod içerikleri · e5 etkinlikler · b5 belgeler. */
const { SITE_DEPO, MATERYAL_DEPOLARI } = require('./ayar');
const DUZEYLER = [5, 6, 7, 8, 9, 10];
const TURLER = { k: 'Kitap', m: 'Ses, video ve karekodlar', e: 'Etkinlikler', b: 'Belgeler' };
const GENEL = { kidef: 'Kidef Arapça kitabı', sunum: 'Kidef kitabının sunumları', metin: 'Metinlerle Arapça', dosya: 'Genel belgeler' };
/* yaklaşık boyut (MB): node derleme/boyut.js <depoların klasörü> yazar */
const BOYUT = require('./boyut.json');

const KLASOR = /^(kitapetkinlikleri|kitap|dosyalar)\//;
const AGIR = /\.(mp4|pdf|docx?|pptx?|zip|wav)$/i;
const duzey = (yol) => { const m = yol.match(/(?:^|[/-])(\d+)-sinif/) || yol.match(/(?:^|\/)arapca-(\d+)-/); return m && DUZEYLER.includes(Number(m[1])) ? m[1] : ''; };
function parca(depo, yol) {
  if (depo !== SITE_DEPO) {
    if (/^sunu\//.test(yol)) return 'sunum';
    if (/^kidef-/.test(yol)) return 'kidef';
    const n = duzey(yol);
    return !n ? '' : (/^[^/]+\/(ses|video|sarki|eicerik)\//.test(yol) ? 'm' : 'k') + n;
  }
  if (!KLASOR.test(yol) && !AGIR.test(yol)) return '';
  const et = yol.match(/^kitapetkinlikleri\/(\d+)\/([^/]+)/);
  if (et) return (et[2] === 'belgeler' ? 'b' : /^(karekod|eicerik)$/.test(et[2]) ? 'm' : 'e') + et[1];
  if (yol.startsWith('kitap/')) {
    if (/^kitap\/kidef-/.test(yol)) return 'kidef';
    if (/^kitap\/metinlerle-/.test(yol)) return 'metin';
    const n = duzey(yol);
    return n ? 'k' + n : /\.(html|js|css)$/.test(yol) ? '' : 'dosya';
  }
  if (/^(alfabe|okumayazma)\//.test(yol) || /^[^/]+\.wav$/.test(yol)) return '';
  const n = duzey(yol);
  return n ? 'b' + n : 'dosya';
}
/* menüde görünen türler: neredeyse boş olan (1 MB) ayrı yazılmaz, kitapla birlikte iner */
const turleri = (no) => Object.keys(TURLER).filter((t) => t === 'k' || BOYUT[t + no] > 1);
const HEPSI = [...DUZEYLER.flatMap((n) => Object.keys(TURLER).map((t) => t + n)), ...Object.keys(GENEL)];
const sinifinki = (no) => Object.keys(TURLER).map((t) => t + no);
/* istek: { tam, siniflar: [5], parcalar: ['k6'] } → parça kümesi. Sınıf bilgisayarı genel belgeleri de alır. */
function kume(istek) {
  const { tam, siniflar = [], parcalar = [] } = istek || {};      // inmiş içerik kaydı boş (null) olabilir
  const kucuk = (p) => /^[meb]\d/.test(p) && !turleri(Number(p.slice(1))).includes(p[0]) && parcalar.includes('k' + p.slice(1));
  return new Set(tam ? HEPSI : HEPSI.filter((p) => parcalar.includes(p) || kucuk(p) || (siniflar.length && p === 'dosya') || siniflar.some((no) => sinifinki(no).includes(p))));
}
/* Bu parçaların materyal depoları */
const DEPO = { 5: '8', 6: '7', 7: '7', 8: '8', 9: '9', 10: '10' };
const depolar = (K) => MATERYAL_DEPOLARI.filter((d) => [...K].some((p) => d.endsWith('-' + (/^[km]\d/.test(p) ? DEPO[p.slice(1)] : /^(kidef|sunum)$/.test(p) ? 'kidef' : '?'))));
/* Kendiliğinden güncellenen arayüz dosyaları; öbürleri (ses, video, resim, belge) sorularak yenilenir */
const arayuz = (yol) => /\.(html?|js|css|json|svg|ttf|woff2?)$/i.test(yol);
const ad = (p) => GENEL[p] || `${p.slice(1)}. sınıf ${TURLER[p[0]].toLocaleLowerCase('tr')}`;
const yer = (L) => L.reduce((a, p) => a + (BOYUT[p] || 0), 0) * 1e6;

module.exports = { arayuz, turleri, parca, kume, depolar, sinifinki, ad, yer, HEPSI, TURLER, GENEL, DUZEYLER, BOYUT };
