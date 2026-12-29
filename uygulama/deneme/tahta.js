'use strict';
/* «Burada dene»: ana bilgisayarda sınıf paketi → aynı bilgisayarda ayrı «tahta» → karekod ve kısa kod → onay → kurulum → bağlantıyı kaldırma.
   Hesap, bulut ve GitHub sahtedir (sahte.js). npm i --no-save playwright-core firebase@8.10.1 && node deneme/tahta.js [resim klasörü] */
const { _electron } = require('playwright-core');
const { spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const VERI = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kidef-')), 'ana'), RESIM = process.argv[2] || path.dirname(VERI), ORTAK = path.join(path.dirname(VERI), 'ortak.json');
const SAHTE = path.join(__dirname, 'sahte.js'), ARG = ['--no-sandbox', '--lang=tr', SAHTE], env = { ...process.env, VERI, ORTAK };
fs.mkdirSync(VERI); fs.mkdirSync(RESIM, { recursive: true });
let ana, tahta;
const dur = (ms) => new Promise((r) => setTimeout(r, ms));
async function olana(ad, is, sn = 60) {
  for (let i = 0; i < sn * 4; i++) { const s = await Promise.resolve().then(is).catch(() => null); if (s) return s; await dur(250); }
  if (ana && ana.pano) console.log('uygulama ekranı:', await ana.pano('document.body.innerText').catch((e) => e.message));
  throw new Error('olmadı: ' + ad);
}
const ac = async (...ek) => {
  const a = await _electron.launch({ executablePath: require('electron'), args: [...ARG, ...ek], env });
  if (process.env.GUNLUK) for (const k of ['stdout', 'stderr']) a.process()[k].on('data', (x) => console.log('  >', String(x).trim().slice(0, 600)));
  a.on('close', () => console.log('uygulama kapandı', ek.join(' ')));
  a.sayfa = (on) => olana('pencere ' + on, () => a.windows().find((x) => !x.isClosed() && x.url().startsWith(on)));
  a.metin = (p, t, sn) => olana(t, () => p.evaluate((x) => document.body.innerText.includes(x), t), sn);
  return a;
};
const tus = (p, ad, i = 0) => p.locator('button:visible', { hasText: ad }).nth(i).click();
const cek = (p, ad) => p.screenshot({ path: path.join(RESIM, `tahta-${ad}.png`) }).catch(() => {});
(async () => {
  ana = await ac();
  const a = await ana.sayfa('file:'); await a.locator('.kisi').first().click();
  const s = await ana.sayfa('https:');
  await s.locator('#email').waitFor({ state: 'visible', timeout: 40000 }); await s.fill('#email', 'ali@ornek.com'); await s.fill('#password', 'dogru');
  await s.waitForFunction(() => document.readyState === 'complete' && window.firebase && firebase.apps.length); await dur(1000); await s.click('#auth-action-btn');   // sayfa hazır olmadan basılmasın (ogrenci.js gibi)
  await olana('ana giriş', async () => {
    if (await s.evaluate(() => !!(window.KIDEF_UYGULAMA && window.KIDEF_UYGULAMA.girisli))) return true;
    await dur(4000); const b = s.locator('#auth-action-btn');
    if (await b.isVisible()) { await s.fill('#email', 'ali@ornek.com'); await s.fill('#password', 'dogru'); await b.click({ timeout: 2000 }); }   // sayfa hazır olmadan basılmış olabilir
    return false;
  });
  console.log('ana bilgisayar girişi tamam');
  /* uygulamanın kendi sayfası (pano) ana sürecin görünümündedir; işler oradaki köprüden çağrılır */
  await dur(3000); await s.evaluate(() => window.KIDEF_UYGULAMA.uygulamaAc()); await dur(2000);
  const pano = (kod) => ana.evaluate(async ({ BrowserWindow }, k) => {
    for (const w of BrowserWindow.getAllWindows()) for (const v of [w, ...w.contentView.children]) if (v.webContents && v.webContents.getURL().startsWith('file')) return v.webContents.executeJavaScript(k, true);
    throw new Error('pano yok');
  }, kod);
  ana.pano = pano;
  const bas = (ad) => olana('düğme ' + ad, () => pano(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === ${JSON.stringify(ad)} && x.getClientRects().length); if (b) b.click(); return !!b; })()`));
  if (await pano(`typeof ozet !== 'undefined' && !ozet.rol`)) await pano(`cagir('anaYap').then(() => { tazele(); return true; })`); console.log('ana bilgisayar yapıldı');
  await bas('Sınıf seç'); console.log('sınıf seçimi'); await bas('Burada dene'); console.log('deneme istendi');
  /* paket yazılır, «tahta» kendisi açılır: ikinci kopya kilidi alamaz */
  const paket = () => fs.existsSync(VERI + '-tahta/paket') && fs.readdirSync(VERI + '-tahta/paket').some((k) => fs.existsSync(path.join(VERI + '-tahta/paket', k, 'kidef-paket.json')));
  await olana('deneme paketi', paket, 180); console.log('deneme paketi hazır');
  await olana('tahta kendiliğinden açıldı', () => fs.existsSync(VERI + '-tahta/Preferences') || fs.existsSync(VERI + '-tahta/Local State'));
  await dur(6000);
  spawnSync(require('electron'), [...ARG, '--tahta-bitir'], { env, timeout: 30000 }); await dur(3000); console.log('tahta kapatıldı');

  tahta = await ac('--tahta-dene');
  const t = await tahta.sayfa('file:'); await tahta.metin(t, 'Bu bilgisayara kurulacak sınıf'); await cek(t, '1-ilk'); await tus(t, 'Kur');
  const q = await tahta.sayfa('https:');
  await q.locator('#qrKisaKod').waitFor({ state: 'visible', timeout: 60000 }); await dur(1500); await cek(q, '2-karekod');
  const kod = await q.locator('#qrKisaKod').innerText(); console.log('kısa kod', kod);
  /* ana bilgisayarda koda onay */
  await pano(`(() => { const k = document.querySelector('input[aria-label="Tahtadaki kod"]'); k.value = ${JSON.stringify(kod.toLowerCase())}; k.form.requestSubmit(); })()`);
  await s.locator('#qrOnayTus').waitFor({ state: 'visible', timeout: 40000 }); await cek(s, '3-onay'); await s.click('#qrOnayTus');
  await olana('sınıf açıldı', () => { const p = tahta.windows().find((x) => !x.isClosed() && x.url().startsWith('https:')); return p && p.evaluate(() => JSON.stringify(window.KIDEF_UYGULAMA && window.KIDEF_UYGULAMA.sinif) === '["L1","a"]'); }, 120);
  await dur(15000); await cek(await tahta.sayfa('https:'), '4-sinif'); console.log('sınıf karekodla kuruldu, şifre yazılmadı');
  /* bağlantıyı kaldır → tahta kapanır */
  await s.evaluate(() => window.KIDEF_UYGULAMA.uygulamaAc()); await dur(1500);
  await bas('Sınıf seç'); await bas('Bağlantıyı kaldır'); await bas('Emin misin?');
  await olana('tahta kapandı', () => tahta.windows().every((x) => x.isClosed() || !x.url().startsWith('https:')), 120);
  const son = await tahta.sayfa('file:'); await tahta.metin(son, 'bu bilgisayardan kaldırılmış'); await cek(son, '5-kapandi'); console.log('bağlantı kalkınca tahta kapandı');
  await tahta.close(); await pano('tazele()'); await bas('Sil'); await olana('deneme klasörü silindi', () => !fs.existsSync(VERI + '-tahta')); console.log('deneme tahtası silindi');
  console.log('SONUÇ: tamam'); process.exit(0);
})().catch(async (e) => {
  console.log('SONUÇ: HATA', e.message.slice(0, 500));
  for (const [ad, x] of [['ana', ana], ['tahta', tahta]]) if (x) for (const p of x.windows()) if (!p.isClosed()) { await cek(p, 'hata-' + ad); console.log(ad, p.url(), JSON.stringify(await p.evaluate(() => document.body.innerText.slice(0, 400)).catch(() => ''))); }
  process.exit(1);
});
