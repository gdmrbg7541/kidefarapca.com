'use strict';
/* Sitenin bilgisayardaki kopyası (Geylani, 25.12.2026: «uygulama açıkken internet varsa sitedeki en son sürüm uygulamaya
   arkada yüklensin, her zaman» · «her şeyin yüklü olan seçeneğin olması»). Çekirdek (sayfalar, betikler, yazı tipleri) herkeste
   kendiliğinden iner; ana bilgisayarda istenirse kitaplar, sesler, videolar ve materyaller de iner. Dosyalar kitaplık.js ile
   GitHub'daki asıldan gelir ve özetiyle doğrulanır; site penceresi önce bu kopyaya bakar. */
const { SITE_DEPO, MATERYAL_DEPOLARI, SAHIP } = require('./ayar');
const { dosyaYaniti } = require('./kitapsun');
const { arayuz, parca, kume, depolar } = require('./parcalar');

/* Sitede yayınlanmayan ya da yönlendirilen dosyalar (vercel.json › redirects) hiç alınmaz. */
const YAYINDA = (yol) => !/^(functions|uygulama|\.github)\/|^_stg|^listelerim\.html$|\.(txt|md|rules|xsd)$/i.test(yol);
/* istek: parcalar.js › kume → indirilecek depolar ve her birinden seçilecek dosyalar */
/* yuklu: tamamı inmiş bölümler; bunların ağır dosyalarındaki yenilik hemen inmez, öğretmene sorulur */
function siteSecimi(istek, yuklu = new Set()) {
  const K = kume(istek), ad = ['cekirdek2', ...K].join('+');
  return [SITE_DEPO, ...depolar(K)].map((depo) => ({ depo, ad, ertele: (yol) => yuklu.has(parca(depo, yol)) && !arayuz(yol), sec: (yol) => {
    if (depo === SITE_DEPO && !YAYINDA(yol)) return false;
    const p = parca(depo, yol);
    return p ? K.has(p) : depo === SITE_DEPO || !!istek.tam;
  } }));
}

function yerBul(url) {
  const u = new URL(url);
  let yol;
  try { yol = decodeURIComponent(u.pathname).slice(1); } catch (e) { return null; }
  if (!yol || yol.endsWith('/')) yol += 'index.html';
  const m = yol.match(/^([^/]+)\/(.+)$/);
  if (u.hostname === 'kidefarapca.com') return m && MATERYAL_DEPOLARI.includes(m[1]) ? { depo: m[1], yol: m[2] } : { depo: SITE_DEPO, yol };
  if (u.hostname === `${SAHIP}.github.io` && m && (m[1] === SITE_DEPO || MATERYAL_DEPOLARI.includes(m[1]))) return { depo: m[1], yol: m[2] };
  return null;
}
function siteAynasi(kitaplik, istek) {
  if (!['GET', 'HEAD'].includes(istek.method)) return null;
  const d = yerBul(istek.url), k = d && kitaplik.kayit(d.depo);
  if (!k || !Object.hasOwn(k.dosyalar, d.yol)) return null;
  return dosyaYaniti(kitaplik.dosya(d.depo, d.yol), istek, { 'access-control-allow-origin': '*' });
}

module.exports = { siteAynasi, siteSecimi };
