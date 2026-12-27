/* BİLDİRİM KURALLARI (27.12.2026) — kime, ne zaman: saf işlevler, veritabanına dokunmaz. Denemesi: test/bildirim.test.js
   Tür ve saat adları sistem/bildirim.js (sitedeki ayar kartı) ile aynıdır; biri değişirse öbürü de değişir. */
'use strict';

/* tür → kimin ayarında görünür. «hemen»: saat ayarını beklemez. */
const TURLER = {
  kayit: {}, destek: {}, siparis: {}, iletisim: {},                       // yönetici
  istek: {}, ogrmesaj: {}, sonuc: {},                                     // öğretmen
  onay: {}, gorev: {}, songun: {}, not: {}, sinifduyuru: {}, meydan: {},  // öğrenci
  canli: { hemen: true },
  yanit: {}, duyuru: {},                                                  // herkes
  deneme: { hemen: true }
};

const DK = 60000, GUN = 24 * 60 * DK, TR = 3 * 60 * DK;                   // Türkiye yıl boyu UTC+3
const dakika = (s) => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : null; };
const gunBasi = (t) => Math.floor((t + TR) / GUN) * GUN - TR;

/** Kişinin vakit ayarı; eksik ya da bozuksa öğretmen ve öğrencide 08:00–21:00, yöneticide her saat. */
function vakitDuzen(v, rol) {
  v = v || {};
  if (v.tur === 'hep') return { tur: 'hep' };
  if (v.tur === 'saatler') {
    const L = [...new Set((Array.isArray(v.saatler) ? v.saatler : []).map(dakika).filter((d) => d !== null))].sort((a, b) => a - b).slice(0, 4);
    if (L.length) return { tur: 'saatler', L };
  }
  if (v.tur === 'aralik') {
    const bas = dakika(v.bas), bit = dakika(v.bit);
    if (bas !== null && bit !== null && bas !== bit) return { tur: 'aralik', bas, bit };
  }
  return rol === 'admin' ? { tur: 'hep' } : { tur: 'aralik', bas: 480, bit: 1260 };
}

/** Bildirim ne zaman gitsin? Dönen an «simdi» ise hemen. */
function neZaman(tur, vakit, simdi) {
  if ((TURLER[tur] || {}).hemen || vakit.tur === 'hep') return simdi;
  const bas = gunBasi(simdi), d = (simdi - bas) / DK;
  if (vakit.tur === 'saatler') {
    const s = vakit.L.find((x) => x > d);
    return s === undefined ? bas + GUN + vakit.L[0] * DK : bas + s * DK;
  }
  const icinde = vakit.bas < vakit.bit ? d >= vakit.bas && d < vakit.bit : d >= vakit.bas || d < vakit.bit;      // gece yarısını aşan aralık da olur
  if (icinde) return simdi;
  return bas + vakit.bas * DK + (d < vakit.bas ? 0 : GUN);
}

/** Bekletilen bildirimler tek iletide: bir taneyse kendisi, çoksa özeti. */
function topla(L) {
  if (L.length === 1) return L[0];
  const satir = L.slice(-6).map((x) => x.baslik + (x.metin ? ': ' + x.metin : ''));
  if (L.length > 6) satir.push('ve ' + (L.length - 6) + ' bildirim daha');
  const ayni = L.every((x) => x.tur === L[0].tur);
  return { tur: ayni ? L[0].tur : 'toplu', baslik: L.length + ' yeni bildirim', metin: satir.join('\n'), etiket: 'toplu' };
}

const kisa = (s, n) => { s = String(s === undefined || s === null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

/** sistem/siniftayeni.js metninden en üstteki duyuru; okunamazsa null (yanlış bildirim gitmesin). */
function ilkDuyuru(js) {
  const i = js.indexOf('window.KIDEF_SINIFTA_YENI = [');
  if (i < 0) return null;
  const k = js.slice(i, i + 6000).replace(/\/\*[\s\S]*?\*\//g, ''), bas = k.search(/\{\s*t:/);
  if (bas < 0) return null;
  const p = k.slice(bas), son = p.slice(1).search(/\{\s*t:\s*'/), kayit = son < 0 ? p : p.slice(0, son + 1);
  const al = (ad) => { const m = new RegExp('(?:^|[{,\\s])' + ad + ":\\s*'((?:[^'\\\\]|\\\\.)*)'").exec(kayit); return m ? m[1].replace(/\\(.)/g, '$1') : ''; };
  const t = al('t'), b = al('b');
  return /^\d{4}-\d\d-\d\d$/.test(t) && b ? { t, b, m: al('m') } : null;
}

/** Geçmiş: yeniden eskiye, 90 gün, en çok 100. Aynı ödevin teslimleri tek satır (en yenisi). */
function gecmisDuzen(L, simdi) {
  const gorulen = new Set();
  return L.filter((x) => x.t > simdi - 90 * GUN).sort((a, b) => b.t - a.t).filter((x) => {
    if (x.u !== 'sonuc') return true;
    if (gorulen.has(x.e)) return false;
    gorulen.add(x.e);
    return true;
  }).slice(0, 100);
}

module.exports = { TURLER, vakitDuzen, neZaman, topla, kisa, ilkDuyuru, gecmisDuzen, gunBasi, GUN, DK };
