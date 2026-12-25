'use strict';
/* Sitenin bilgisayardaki kopyası (Geylani, 25.12.2026: «uygulama açıkken internet varsa sitedeki en son sürüm uygulamaya
   arkada yüklensin, her zaman» · «her şeyin yüklü olan seçeneğin olması»). Çekirdek (sayfalar, betikler, yazı tipleri) herkeste
   kendiliğinden iner; ana bilgisayarda istenirse kitaplar, sesler, videolar ve materyaller de iner. Dosyalar kitaplık.js ile
   GitHub'daki asıldan gelir ve özetiyle doğrulanır; site penceresi önce bu kopyaya bakar. */
const { SITE_DEPO, MATERYAL_DEPOLARI, SAHIP } = require('./ayar');
const { dosyaYaniti } = require('./kitapsun');

/* Sitede yayınlanmayan ya da yönlendirilen dosyalar (vercel.json › redirects) hiç alınmaz. */
const YAYINDA = (yol) => !/^(functions|uygulama|\.github)\/|^_stg|^listelerim\.html$|\.(txt|md|rules|xsd)$/i.test(yol);
const KLASOR = /^(kitapetkinlikleri|kitap|dosyalar)\//;
const AGIR = (yol) => KLASOR.test(yol) || /\.(mp4|pdf|docx?|pptx?|zip|wav)$/i.test(yol);
/* O düzeyin sınıf bilgisayarında internetsiz gereken her şey: başka düzeylerin kitap ve etkinlikleri dışında site. */
function sinifin(yol, no) {
  if (!KLASOR.test(yol)) return true;
  const m = yol.match(/^kitapetkinlikleri\/(\d+)\//) || yol.match(/^(?:kitap|dosyalar)\/(\d+)-sinif/);
  return !m || Number(m[1]) === no;
}
/* istek: { tam, siniflar: [5, 9] } → indirilecek depolar ve her birinden seçilecek dosyalar */
function siteSecimi({ tam, siniflar = [] }) {
  const L = [...siniflar].sort((a, b) => a - b);
  return [{ depo: SITE_DEPO, ad: tam ? 'tam' : ['cekirdek', ...L].join('+'), sec: (yol) => YAYINDA(yol) && (tam || !AGIR(yol) || L.some((no) => sinifin(yol, no))) },
    ...MATERYAL_DEPOLARI.filter((d) => tam || L.some((no) => d.endsWith('-' + no))).map((depo) => ({ depo }))];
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
