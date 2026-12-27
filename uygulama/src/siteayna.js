'use strict';
/* Sitenin bilgisayardaki kopyası (Geylani, 25.12.2026: «uygulama açıkken internet varsa sitedeki en son sürüm uygulamaya
   arkada yüklensin, her zaman» · «her şeyin yüklü olan seçeneğin olması»). Çekirdek (sayfalar, betikler, yazı tipleri) herkeste
   kendiliğinden iner; ana bilgisayarda istenirse kitaplar, sesler, videolar ve materyaller de iner. Dosyalar kitaplık.js ile
   GitHub'daki asıldan gelir ve özetiyle doğrulanır; site penceresi önce bu kopyaya bakar. */
const crypto = require('crypto');
const fs = require('fs');
const { SITE_DEPO, MATERYAL_DEPOLARI, SAHIP } = require('./ayar');
const { dosyaYaniti, tur } = require('./kitapsun');
const { arayuz, parca, kume, depolar, haricMi } = require('./parcalar');

/* Sitede yayınlanmayan ya da yönlendirilen dosyalar (vercel.json › redirects) hiç alınmaz. */
const YAYINDA = (yol) => !/^(functions|uygulama|\.github)\/|^_stg|^listelerim\.html$|\.(txt|md|rules|xsd)$/i.test(yol);
/* istek: parcalar.js › kume → indirilecek depolar ve her birinden seçilecek dosyalar */
/* yuklu: tamamı inmiş bölümler; bunların ağır dosyalarındaki yenilik hemen inmez, öğretmene sorulur */
function siteSecimi(istek, yuklu = new Set()) {
  const K = kume(istek), H = istek.haric || [], ad = ['cekirdek2', ...K, ...H.map((x) => '-' + x)].join('+');
  return [SITE_DEPO, ...depolar(K)].map((depo) => ({ depo, ad, ertele: (yol) => yuklu.has(parca(depo, yol)) && !arayuz(yol), sec: (yol) => {
    if (depo === SITE_DEPO && !YAYINDA(yol)) return false;
    if (haricMi(yol, H)) return false;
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
/* Her sınıf sayfası aynı betikleri yeniden ister. Damgası (?v=, içerik md5'inin başı) diskteki içerikle tutan dosyayı sayfa
   belleğinde saklar; tutmuyorsa (güncelleme yarıdayken) saklanmaz, yoksa eski içerik yeni damgayla kalırdı. */
function damgaliYanit(yer, damga, istek) {
  if (istek.method !== 'GET' || istek.headers.get('range')) return null;
  let g;
  try { g = fs.readFileSync(yer); } catch (e) { return null; }
  if (crypto.createHash('md5').update(g).digest('hex').slice(0, 8) !== damga) return null;
  return new Response(g, { headers: { 'content-type': tur(yer), 'content-length': String(g.length), 'cache-control': 'max-age=31536000, immutable', 'access-control-allow-origin': '*' } });
}
function siteAynasi(kitaplik, istek) {
  if (!['GET', 'HEAD'].includes(istek.method)) return null;
  const d = yerBul(istek.url), k = d && kitaplik.kayit(d.depo);
  if (!k || !Object.hasOwn(k.dosyalar, d.yol)) return null;
  const yer = kitaplik.dosya(d.depo, d.yol), damga = /[?&]v=([0-9a-f]{8})\b/.exec(istek.url);
  return (damga && damgaliYanit(yer, damga[1], istek)) || dosyaYaniti(yer, istek, { 'access-control-allow-origin': '*' });
}

module.exports = { siteAynasi, siteSecimi };
