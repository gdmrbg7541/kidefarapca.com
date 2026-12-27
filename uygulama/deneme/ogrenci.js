'use strict';
/* Öğrenci: giriş → «Kitabını seç» kendiliğinden açılır → kitap ve sınıfın içeriği iner → değiştirir → Sınıfım'daki şerit.
   Hesap, bulut ve GitHub sahtedir (sahte.js). npm i --no-save playwright-core firebase@8.10.1 && node deneme/ogrenci.js [resim klasörü] */
const { _electron } = require('playwright-core');
const fs = require('fs'), os = require('os'), path = require('path');
const VERI = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kidef-')), 'veri'), RESIM = process.argv[2] || path.dirname(VERI);
fs.mkdirSync(VERI); fs.mkdirSync(RESIM, { recursive: true });
const dur = (ms) => new Promise((r) => setTimeout(r, ms)), DEVLET = '7-sinif-devlet-2026-2027', MEKTEP = '7-sinif-2026-2027';
(async () => {
  const a = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', '--lang=tr', path.join(__dirname, 'sahte.js')], env: { ...process.env, VERI, ORTAK: path.join(path.dirname(VERI), 'ortak.json'), OGRENCI: '1' } });
  if (process.env.GUNLUK) for (const k of ['stdout', 'stderr']) a.process()[k].on('data', (x) => console.log('  >', String(x).trim().slice(0, 400)));
  const sayfa = async (on) => { for (let i = 0; i < 150; i++) { const p = a.windows().find((x) => !x.isClosed() && x.url().startsWith(on)); if (p) return p; await dur(200); } throw new Error('pencere yok: ' + on); };
  const inmis = (k) => fs.existsSync(path.join(VERI, 'kitaplar', 'kidefarapca.com', 'kitap', k, 'index.html'));
  const olana = async (ad, is) => { for (let i = 0; i < 240; i++) { if (await is()) { console.log('tamam:', ad); return; } await dur(250); } throw new Error('olmadı: ' + ad); };
  let s;
  const cek = (ad) => s.screenshot({ path: path.join(RESIM, `ogrenci-${ad}.png`) }).catch(() => {});
  try {
    await (await sayfa('file:')).locator('.kisi').nth(1).click();
    s = await sayfa('https:');
    if (process.env.GUNLUK) s.on('console', (m) => console.log('  sayfa:', m.text().slice(0, 200)));
    s.on('pageerror', (e) => console.log('  sayfa hatası:', e.message.slice(0, 200)));
    await s.locator('#email').waitFor({ state: 'visible', timeout: 40000 }); await s.fill('#email', 'ali@ornek.com'); await s.fill('#password', 'dogru');
    await s.waitForFunction(() => document.readyState === 'complete' && window.firebase && firebase.apps.length); await dur(1000); await s.click('#auth-action-btn');
    await s.locator('.ktb-perde h3', { hasText: 'Kitabını seç' }).waitFor({ timeout: +process.env.SURE || 60000 }); console.log('tamam: girince kitap soruldu');
    if (await s.locator('.ktb-kitap').count() !== 3) throw new Error('7. sınıfın üç kitabı görünmeli');
    await dur(800); await s.click(`[data-ktb-kitap="${DEVLET}"]`); await cek('sec');
    await s.click('[data-ktb="indir"]');
    await olana('seçilen kitap indi', () => inmis(DEVLET) && s.locator('.ktb-perde [data-ktb="ac"]').isVisible());
    if (inmis(MEKTEP)) throw new Error('seçilmeyen baskı da indi');
    await cek('indi'); await s.click('.ktb-x');
    await olana('Sınıfım şeridi', () => s.locator('.ktb-serit', { hasText: 'internetsiz de açılır' }).isVisible());
    await s.locator('.ktb-serit').scrollIntoViewIfNeeded(); await cek('serit');
    await s.click('.ktb-serit .sade'); await s.click(`[data-ktb-kitap="${MEKTEP}"]`); await cek('degistir'); await s.click('[data-ktb="indir"]');
    await olana('değişen kitap indi, eskisi silindi', () => inmis(MEKTEP) && !inmis(DEVLET));
    console.log('SONUÇ: tamam'); await a.evaluate(({ app }) => app.exit(0)).catch(() => {}); process.exit(0);
  } catch (e) {
    if (s) { await cek('hata'); console.log(await s.evaluate(() => document.body.innerText.slice(0, 600)).catch(() => '')); }
    console.log('SONUÇ: HATA', e.message.slice(0, 400)); process.exit(1);
  }
})();
