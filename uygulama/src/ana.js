'use strict';
const { app, BrowserWindow, Menu, Tray, WebContentsView, dialog, ipcMain, nativeImage, net, protocol, safeStorage, session, shell } = require('electron');
const { execFileSync, spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Uygulama } = require('./uygulama');
const { DenemeHesap } = require('./deneme');
const { sayacli } = require('./sayacli');
const { surumIndir } = require('./surumindir');
const { MacGuncelle, uygulamaYeri } = require('./macguncelle');
const macMenu = require('./macmenu');
const { Kitaplik, sureliGetir } = require('./kitaplik');
const { kitapSun } = require('./kitapsun');
const { SiteOnbellek, yedekle } = require('./siteonbellek');
const { siteAynasi } = require('./siteayna');
const Simge = require('./simge');
const P = require('./parcalar');
const A = require('./ayar');
const MAC = process.platform === 'darwin';

protocol.registerSchemesAsPrivileged([{ scheme: 'kidef', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setName('Kidef Arapça');
/* Mac'te anahtar zinciri kullanılmaz: ücretli Apple imzası olmadığı için sistem her yeni sürümü başka uygulama sayar ve her güncellemede
   öğretmene Mac şifresini sorardı. Kayıt, Pardus'taki gibi yalnız uygulamanın kendi klasöründe durur. */
if (MAC) app.commandLine.appendSwitch('use-mock-keychain');
if (app.isPackaged) app.setPath('userData', path.join(app.getPath('appData'), 'kidef-arapca'));   // güncellemede ve kaldırmada yerinde kalır
/* Tahta denemesi (Geylani, 26.12.2026: «kendi cihazımda başka cihaza kurmuş gibi denemek istiyorum»): aynı program, ayrı veri klasörü
   ve ayrı bilgisayar kimliğiyle ikinci kez açılır; hiç kurulmamış bir sınıf bilgisayarı gibi davranır. Bkz. tahtaDene. */
const TAHTA = process.argv.includes('--tahta-dene'), TAHTA_BITIR = process.argv.includes('--tahta-bitir');
const TAHTA_YERI = app.getPath('userData') + '-tahta';
if (TAHTA || TAHTA_BITIR) app.setPath('userData', TAHTA_YERI);
/* Uygulamanın içine dışarıdan bağlanan ya da şifreli bağlantıyı gevşeten seçeneklerle açılmaz (Geylani, 25.12.2026: «uygulamanın
   açılıp verilerin çalınmaması için gerekli önlemleri alalım»). Kod ve Node seçenekleri package.json › electronFuses ile kapalıdır. */
const YASAK = ['remote-debugging-port', 'remote-debugging-pipe', 'inspect', 'inspect-brk', 'js-flags', 'ignore-certificate-errors',
  'ignore-certificate-errors-spki-list', 'host-rules', 'host-resolver-rules', 'disable-web-security', 'load-extension', 'user-data-dir'];
if (app.isPackaged && YASAK.some((s) => app.commandLine.hasSwitch(s))) app.exit(0);
if (!app.requestSingleInstanceLock() || TAHTA_BITIR) app.exit(0);

/* hesap, kurulum dosyaları ve Mac güncellemesi: yanıt vermeyen istek bir dakika sonra düşer (kitaplik.js) */
const agdan = (url, s) => sureliGetir((a, b) => net.fetch(a, b), url, s);
const simge = () => nativeImage.createFromPath(Simge.resim(Simge.secili()));
/* üst çubuktaki küçük simge: Mac'in ekranı için iki katı da konur */
function tepsiSimgesi() {
  if (!MAC) return simge().resize({ width: 22, height: 22 });
  const s = nativeImage.createEmpty();
  for (const k of [1, 2]) s.addRepresentation({ scaleFactor: k, buffer: simge().resize({ width: 18 * k, height: 18 * k }).toPNG() });
  return s;
}
const GIZLI = process.argv.includes('--gizli');            // bilgisayar açılışında arka planda başlar
let u, pencere, pano = null, sitePencere, tepsi, kapaniyor = false, siteKullanici = null, girisModu = null, karekod = false, tahtaPaketi = '';

function makineKimligi() {
  try {
    if (process.platform === 'win32') {
      return execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { encoding: 'utf8', windowsHide: true }).match(/REG_SZ\s+(\S+)/)[1];
    }
    if (MAC) return execFileSync('/usr/sbin/ioreg', ['-rd1', '-c', 'IOPlatformExpertDevice'], { encoding: 'utf8' }).match(/"IOPlatformUUID" = "([^"]+)"/)[1];
    return fs.readFileSync('/etc/machine-id', 'utf8').trim();
  } catch (e) { return os.hostname(); }
}
/* Giriş bilgisi bu bilgisayarın anahtarıyla şifreli durur. */
function sifreliDepo(yer) {
  if (process.platform === 'linux') safeStorage.setUsePlainTextEncryption(true);
  return {
    oku() { try { return JSON.parse(safeStorage.decryptString(fs.readFileSync(yer))); } catch (e) { return null; } },
    yaz(k) { fs.writeFileSync(yer + '.tmp', safeStorage.encryptString(JSON.stringify(k))); fs.renameSync(yer + '.tmp', yer); }
  };
}
/* uygulamanın kendi sayfası: ayrı pencerede (giriş, kilit, kurulum) ya da sitenin üstündeki panoda (indirmeler) */
const sayfalar = () => [pencere, pano].filter((x) => x && !(x.isDestroyed && x.isDestroyed()) && !x.webContents.isDestroyed()).map((x) => x.webContents);
function gonder(tur, veri) { for (const c of sayfalar()) c.send('haber', { tur, veri }); }
const pencereGizle = () => { if (pencere && !pencere.isDestroyed()) pencere.hide(); };
const ustPencere = () => (pano ? sitePencere : pencere);

/* --- pencereler --- */
function disari(url) { if (/^https?:/.test(url)) shell.openExternal(url); }
const denemeAdi = (w) => { if (TAHTA) { w.setTitle('DENEME TAHTASI'); w.on('page-title-updated', (e, ad) => { e.preventDefault(); w.setTitle('DENEME TAHTASI · ' + ad); }); } };
function anaPencere() {
  if (pencere && !pencere.isDestroyed()) { pencere.show(); pencere.focus(); return; }
  pencere = new BrowserWindow({ width: 1100, height: 760, minWidth: 720, minHeight: 540, icon: simge(), title: 'Kidef Arapça', backgroundColor: '#f6f8fb',
    webPreferences: { devTools: !app.isPackaged, preload: path.join(__dirname, 'onyukleme.js'), sandbox: true, spellcheck: false } });
  denemeAdi(pencere);
  pencere.loadFile(path.join(__dirname, '..', 'arayuz', 'index.html'));
  pencere.webContents.on('will-navigate', (e) => e.preventDefault());
  pencere.webContents.setWindowOpenHandler(({ url }) => { disari(url); return { action: 'deny' }; });
  pencere.on('close', (e) => { if (!kapaniyor && tepsi) { e.preventDefault(); pencere.hide(); setTimeout(gizliceKur, 3000); } });
}
function icerikPenceresi(url, bolme, iceride, onyukleme, ek) {
  const ayar = { devTools: !app.isPackaged, partition: bolme, sandbox: true, spellcheck: false, nodeIntegrationInSubFrames: true,   // ön yüklemeler çerçevelerde de çalışsın
    ...(ek && { additionalArguments: ek }), ...(onyukleme && { preload: path.join(__dirname, onyukleme) }) };
  const w = new BrowserWindow({ width: 1280, height: 800, icon: simge(), show: false, webPreferences: ayar });
  const kur = (c) => {
    if (onyukleme) c.on('input-event', () => u.kilit.hareket());
    c.setWindowOpenHandler(({ url: y }) => {
      if (iceride(y)) return { action: 'allow', overrideBrowserWindowOptions: { icon: simge(), webPreferences: ayar } };
      disari(y); return { action: 'deny' };
    });
    c.on('will-navigate', (e, y) => { if (!iceride(y)) { e.preventDefault(); disari(y); } });
    c.on('did-create-window', (x) => kur(x.webContents));
  };
  denemeAdi(w); kur(w.webContents);
  w.maximize(); w.show(); w.loadURL(url);
  return w;
}
const kitapIci = (y) => /^(kidef:|about:blank|blob:kidef|data:)/.test(y);
const siteIci = (y) => { try { return y === 'about:blank' || /(^|\.)(kidefarapca\.com|firebaseapp\.com)$|^accounts\.google\.com$|^gdmrbg7541\.github\.io$/.test(new URL(y).hostname); } catch (e) { return false; } };

/* --- site: uygulamadaki girişle açılır; sınıfta şifrenin arkasındadır --- */
let acilan = null;
function siteAc() {
  if (sitePencere && !sitePencere.isDestroyed()) { sitePencere.show(); sitePencere.focus(); return Promise.resolve(); }
  if (!acilan) acilan = (async () => {
    await siteKullaniciAl(true);
    if (!u.siteGirisli()) { anaPencere(); return; }          // bu arada oturum kapandı ya da kilitlendi
    sitePenceresi();
    siteYenile();
  })().finally(() => { acilan = null; });
  return acilan;
}
/* Uygulamanın sayfası (indirmeler, sınıf paketleri, şifre) sitenin menüsünden açılır */
ipcMain.on('uygulama-ac', (olay) => { if (siteden(olay)) panoAc(); });
/* Ayrı pencere açılmaz, sekme ayarları gibi sitenin üstünde durur (Geylani, 26.12.2026: «indirilenlere basınca sekme açılmasın,
   zaten orada indirme simgesi var, ayar düğmesi gibi yani»). Görünüm pencereyi kaplar, boş yerine basınca kapanır (arayuz.css › .pano). */
function panoYay() { if (pano && sitePencere) { const { width, height } = sitePencere.getContentBounds(); pano.setBounds({ x: 0, y: 0, width, height }); } }
function panoAc() {
  if (!sitePencere || sitePencere.isDestroyed()) { anaPencere(); return; }
  if (pano) { pano.webContents.focus(); return; }
  pano = new WebContentsView({ webPreferences: { devTools: !app.isPackaged, preload: path.join(__dirname, 'onyukleme.js'), sandbox: true, spellcheck: false, transparent: true } });
  const c = pano.webContents;
  pano.setBackgroundColor('#00000000');
  c.on('will-navigate', (e) => e.preventDefault());
  c.setWindowOpenHandler(({ url }) => { disari(url); return { action: 'deny' }; });
  c.on('input-event', () => u.kilit.hareket());
  c.loadFile(path.join(__dirname, '..', 'arayuz', 'index.html'), { query: { pano: '1' } });
  sitePencere.contentView.addChildView(pano);
  sitePencere.on('resize', panoYay);
  panoYay(); c.focus();
}
function panoKapat() {
  if (!pano) return;
  const p = pano; pano = null;
  if (sitePencere && !sitePencere.isDestroyed()) { sitePencere.removeListener('resize', panoYay); sitePencere.contentView.removeChildView(p); sitePencere.webContents.focus(); }
  if (!p.webContents.isDestroyed()) p.webContents.close();
}
/* Simge sitedeki profil ayarından seçilir (simge.js) */
ipcMain.on('simge', (olay) => { olay.returnValue = Simge.secili(); });
ipcMain.handle('simge-sec', (olay, ad) => {
  if (!siteden(olay)) throw new Error('izin yok');
  Simge.sec(ad);
  if (MAC) app.dock.setIcon(simge()); else for (const w of BrowserWindow.getAllWindows()) w.setIcon(simge());
  if (tepsi) tepsi.setImage(tepsiSimgesi());
});
/* Yeni kurulan bilgisayarda flaş takılıysa kurulum sayfası kendiliğinden gelsin */
async function paketVarsaAc() { if (u.durum() === 'rolYok' && (await Uygulama.paketAra(suruculer())).length) anaPencere(); }
/* hizli: oturum siteye daha önce aktarıldıysa internet beklenmez, Sınıflarım hemen açılır (Geylani, 26.12.2026); hesabı arkaPlan denetler. */
async function siteKullaniciAl(hizli) {
  siteKullanici = null;
  if (!u.siteGirisli()) return;
  if (hizli && u.siteOturumlu()) { siteKullanici = { surer: true, giris: String(u.kayit.giris) }; return; }
  try {
    const oturum = (async () => { if (!u.hesap.jeton) await u.tazele(); return u.hesap.siteOturumu(); })();
    const kullanici = await Promise.race([oturum, new Promise((_, r) => setTimeout(() => r(new Error('süre')), 10e3))]);   // zayıf ağda açılış beklemesin
    siteKullanici = { kullanici, giris: String(u.kayit.giris) };
  } catch (e) { siteKullanici = { surer: true }; }          // internet yok: sitede saklı oturum geçerli
}
/* sınıf bilgisayarında site yalnız o sınıfı açar (sinifsinir.js) */
function sinifEki() {
  const r = u.kayit.rol;
  return r && r.tur === 'sinif' ? ['--kidef-sinif=' + encodeURIComponent(JSON.stringify(r.id.split('__').slice(1)))] : undefined;
}
function sitePenceresi() {
  const w = sitePencere = icerikPenceresi(A.SITE + u.siteYolu(), 'persist:site', siteIci, 'siteonyukleme.js', sinifEki());
  w.on('close', (e) => {
    e.preventDefault();
    Promise.race([siteYedekle(), new Promise((r) => setTimeout(r, 2000))]).finally(() => { w.destroy(); if (kapaniyor) app.quit(); });   // «Çık» denmişse yedekten sonra çıkış sürer
  });
  w.on('closed', () => {
    if (sitePencere !== w) return;
    panoKapat();
    sitePencere = null;
    setTimeout(gizliceKur, 3000);
    if (girisModu) { girisModu = null; anaPencere(); }       // giriş yapmadan kapattı
    if (u.kayit.rol && u.kayit.rol.tur === 'sinif') u.kilit.kilitle();
  });
}
/* Giriş sitenin kendi giriş penceresidir (Geylani: «giriş sayfası sitedekiyle aynı olsun»). kim: ogretmen | ogrenci */
/* qr: sınıf paketi kuruluyor, giriş sayfası doğrudan karekodla açılır */
function girisAc(kim, qr) {
  siteKapat();
  karekod = !!qr; if (!qr) tahtaPaketi = '';
  girisModu = kim === 'ogrenci' ? 'ogrenci' : 'ogretmen';
  sitePenceresi();
  if (pencere && !pencere.isDestroyed()) pencere.hide();
}
const siteden = (olay) => { const c = olay.senderFrame; return !!c && !c.parent && new URL(c.url || A.SITE).origin === new URL(A.SITE).origin; };
ipcMain.on('site-oturum', (olay) => {
  if (!siteden(olay)) { olay.returnValue = null; return; }
  if (girisModu) { olay.returnValue = { girisModu, karekod }; return; }
  const rol = u.kayit.rol, kim = rol && rol.tur === 'sinif' ? { tur: 'sinif', sinif: rol.id.split('__').slice(1) } : { tur: rol ? rol.tur : 'site', ...(!rol && { boyut: P.kitapBoyutlari() }) };
  olay.returnValue = u.siteGirisli() && siteKullanici ? { ...kim, ...siteKullanici } : kim;
});
ipcMain.on('site-oturumlu', (olay, giris) => { if (siteden(olay) && giris === String(u.kayit.giris)) u.siteOturumYaz(giris); });
ipcMain.on('site-oturumsuz', async (olay) => {
  if (!siteden(olay) || !u.siteOturumlu()) return;
  const w = sitePencere;
  u.siteOturumYaz('');
  await siteKullaniciAl();
  if (w && !w.isDestroyed()) w.loadURL(A.SITE + u.siteYolu());
});
let giriliyor = null;                                       // aynı giriş iki kez işlenmesin
ipcMain.on('site-girdi', async (olay, yenileme) => {
  if (!siteden(olay) || !girisModu || typeof yenileme !== 'string' || giriliyor === sitePencere) return;
  giriliyor = sitePencere;
  const w = sitePencere, kim = girisModu, bekle = async (n) => { await new Promise((r) => setTimeout(r, 3000)); return n < 40 && !w.isDestroyed(); };
  try {
    await u.gir(yenileme, bekle);
    if (w.isDestroyed()) { u.cikis(); return; }
    girisModu = null;
    if (tahtaPaketi) { siteKapat(); anaPencere(); gonder('ozet'); }   // kurulum uygulamanın sayfasında kendiliğinden sürer
    else if (u.siteGirisli()) {                                   // site aynı pencerede sürer
      await siteKullaniciAl();
      w.loadURL(A.SITE + u.siteYolu());
      if (kim !== 'ogrenci') await paketVarsaAc();
    } else { siteKapat(); anaPencere(); }
  } catch (e) {
    if (w !== sitePencere) return;                         // bu pencere kapandı, yeni bir giriş açılmış olabilir
    siteKapat(); u.mesaj = 'Giriş tamamlanamadı. ' + e.message; anaPencere(); gonder('ozet');
  } finally { if (giriliyor === w) giriliyor = null; }
});
/* Sitedeki çıkış düğmesi uygulamadan da çıkarır. Sınıf bilgisayarında kitap açık kalır, yalnız site kilitlenir. */
ipcMain.on('site-cikti', (olay) => {
  if (!siteden(olay) || !siteKullanici || !u.siteGirisli()) return;
  siteKapat();
  if (u.kayit.rol && u.kayit.rol.tur === 'sinif') u.kilit.kilitle(); else u.cikis('Çıkış yapıldı.');
  anaPencere();
});
/* Kilitlenince site gizlenir; içindeki yarım iş durur, şifreyle kaldığı yerden sürer. */
function kilitUygula() {
  const r = u.kayit.rol;
  if (r && r.tur === 'sinif' && u.kayit.sifre && u.kilit.kilitli() && sitePencere && !sitePencere.isDestroyed() && sitePencere.isVisible() && siteKullanici) {
    panoKapat();
    for (const w of BrowserWindow.getAllWindows()) if (w !== pencere && w.webContents.session === session.fromPartition('persist:site')) w.hide();
    anaPencere();
  }
}
/* Sınıflar, notlar ve ayarlar: site verisinin bu bilgisayardaki günlük kopyası (giriş anahtarı kopyalanmaz). */
const YEDEK = () => path.join(app.getPath('userData'), 'yedek');
async function siteYedekle() {
  const w = sitePencere;
  if (!w || w.isDestroyed() || !siteIci(w.webContents.getURL())) return;
  try {
    const v = await w.webContents.executeJavaScript(`JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k]) => !k.startsWith('firebase:'))))`);
    if (v && v.includes('schoolData')) await yedekle(YEDEK(), safeStorage.encryptString(v), Date.now());
  } catch (e) { console.warn('Yedek alınamadı:', e.message); }
}

/* --- arayüzün çağırdığı işler --- */
const bosYer = async () => { const { bavail, bsize } = await fs.promises.statfs(app.getPath('userData')); return bavail * bsize; };
const ISLER = {
  ozet: () => ({ ...u.ozet(), surum: app.getVersion(), surumHazir: surumHal && surumHal.durum === 'hazir' ? surumHal.surum : '', tahtaPaketi, tahta: TAHTA, tahtaVar: !TAHTA && fs.existsSync(TAHTA_YERI) }),
  girisAc: (kim) => girisAc(kim),
  cikis: () => { siteKapat(); u.cikis(); },
  anaYap: () => u.anaYap(),
  kitapIndir: (no) => u.kitapIndir(Number(no)),
  kitapAc(no) {
    if (!u.acikMi()) throw new Error('Önce giriş yap.');
    icerikPenceresi(`kidef://kitap/${Number(no)}/index.html`, 'persist:kitap', kitapIci);
  },
  siteTam: async (acik) => (await u.anaOl(), u.siteTamKur(!!acik, await bosYer())),
  parcaKur: async (L, acik) => (await u.anaOl(), u.parcaKur(L, !!acik, await bosYer())),
  async kilitAc(sifre) { u.kilit.dene(String(sifre)); await siteAc(); pencereGizle(); },
  sifreKur: (sifre) => u.sifreKur(String(sifre)),
  siniflar: () => u.siniflar(),
  async sinifPaketi(s) {
    const c = await dialog.showOpenDialog(ustPencere(), { title: 'Flaş belleği seç', properties: ['openDirectory', 'createDirectory'] });
    if (c.canceled) return null;
    return u.sinifPaketi(s, c.filePaths[0], (yazi, p) => gonder('paket', { yazi, p }), await bosYer());
  },
  /* Şifreli duran son yedeği öğretmenin seçtiği yere açık olarak yazar; yalnız ana bilgisayarda */
  async yedekKaydet() {
    if (!u.acikMi() || u.kayit.rol.tur !== 'ana') throw new Error('Yedek yalnız ana bilgisayardan alınır.');
    await siteYedekle();
    const L = fs.existsSync(YEDEK()) ? fs.readdirSync(YEDEK()).filter((a) => a.endsWith('.bin')).sort() : [];
    if (!L.length) throw new Error('Henüz yedek yok. Site bir kez açılınca oluşur.');
    const ad = L[L.length - 1], c = await dialog.showSaveDialog(ustPencere(), { title: 'Sınıfların yedeği', defaultPath: `Kidef sınıf yedeği ${ad.slice(5, 15)}.json` });
    if (c.canceled) return null;
    fs.writeFileSync(c.filePath, safeStorage.decryptString(fs.readFileSync(path.join(YEDEK(), ad))));
    return c.filePath;
  },
  paketAra: () => Uygulama.paketAra(suruculer()),
  async paketSec() {
    const c = await dialog.showOpenDialog(ustPencere(), { title: 'Sınıf paketinin klasörünü seç', properties: ['openDirectory'] });
    return c.canceled ? [] : Uygulama.paketAra([c.filePaths[0]]);
  },
  /* Sınıf kurulumu: karekod → telefonda onay → kurulum. Giriş yapılmışsa doğrudan kurulur. */
  tahtaKur(yer) { tahtaPaketi = String(yer); if (!u.girisli()) girisAc('ogretmen', true); },
  paketDurum: (yer) => u.paketDurum(String(yer)),
  tahtaVazgec() { tahtaPaketi = ''; },
  /* Telefon yoksa tahtadaki kısa kod ana bilgisayara yazılır; onay penceresi sitenin kendisidir (qrgiris.js) */
  async tahtaOnay(kod) {
    const k = String(kod).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!/^[A-Z0-9]{10}$/.test(k)) throw new Error('Kod 10 harf ve rakamdan oluşur. Tahtadaki gibi yaz.');
    if (!u.acikMi() || u.kayit.rol.tur !== 'ana') throw new Error('Onay yalnız ana bilgisayardan verilir.');
    await siteAc();
    if (!sitePencere || !await sitePencere.webContents.executeJavaScript(`typeof qrOnayAc === 'function' ? (qrOnayAc('${k}'), true) : false`)) throw new Error('Site henüz açılmadı. Birkaç saniye sonra yeniden dene.');
    panoKapat(); pencereGizle();
  },
  cihazKaldir: (s) => u.cihazKaldir(s),
  tahtaDene, tahtaSil,
  surumKur() { if (surumHal && surumHal.durum === 'hazir') yenidenAc(); },
  async paketKur(yer, tasi) {
    await u.paketKur(String(yer), (p) => gonder('paket', { yazi: 'Kuruluyor', p }), !!tasi);
    tahtaPaketi = '';
    siteKapat();                                             // site bundan sonra yalnız bu sınıfı açar
    if (u.siteGirisli()) { await siteAc(); pencereGizle(); }
  },
  guncelle: () => arkaPlan(),
  panoKapat: () => panoKapat(),
  klasorAc: (yer) => shell.openPath(String(yer))
};
ipcMain.handle('kidef', async (olay, ad, ...veri) => {
  if (!sayfalar().includes(olay.sender) || !Object.hasOwn(ISLER, ad)) return { hata: 'Geçersiz istek' };
  try { return { sonuc: await ISLER[ad](...veri) }; } catch (e) { return { hata: e.message || String(e) }; }
});
/* --- tahta denemesi --- */
const calistir = (ek) => spawn(process.env.APPIMAGE || process.execPath, [...(app.isPackaged ? [] : process.argv.slice(1).filter((a) => !a.startsWith('--remote-debugging'))), ek], { detached: true, stdio: 'ignore' }).unref();
async function tahtaSil() {
  if (TAHTA || !fs.existsSync(TAHTA_YERI)) return;
  calistir('--tahta-bitir');                               // açıksa kapanır
  for (let i = 0; ; i++) {
    await new Promise((r) => setTimeout(r, 1500));
    try { await fs.promises.rm(TAHTA_YERI, { recursive: true, force: true }); if (!fs.existsSync(TAHTA_YERI)) return; } catch (e) { }
    if (i > 12) throw new Error('Deneme tahtası kapanmadı. Penceresini kapatıp yeniden dene.');
  }
}
/* Flaşa yazılacak paketin aynısı deneme klasörüne yazılır, sonra «tahta» açılır */
async function tahtaDene(s) {
  if (TAHTA || !u.deneme) throw new Error('Deneme tahtası ana bilgisayardan açılır.');
  await tahtaSil();
  await u.sinifPaketi({ ...s, isletimler: [] }, path.join(TAHTA_YERI, 'paket'), (yazi, p) => gonder('paket', { yazi, p }), await bosYer());
  calistir('--tahta-dene');
}
function suruculer() {
  if (TAHTA) return [path.join(TAHTA_YERI, 'paket')];
  if (process.platform === 'win32') return 'DEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((h) => h + ':\\').filter((y) => fs.existsSync(y));
  if (MAC) { try { return fs.readdirSync('/Volumes').map((a) => path.join('/Volumes', a)); } catch (e) { return []; } }
  const L = ['/mnt'];
  for (const k of ['/media', '/run/media']) {
    L.push(k);
    try { for (const a of fs.readdirSync(k)) L.push(path.join(k, a), ...fs.readdirSync(path.join(k, a)).map((b) => path.join(k, a, b))); } catch (e) { }
  }
  return L;
}

function siteKapat() {
  panoKapat();
  sitePencere = null; siteKullanici = null; girisModu = null;
  for (const w of BrowserWindow.getAllWindows()) if (w !== pencere) w.destroy();
}

/* --- indirme göstergesi: uygulama ve site pencerelerinde (indirmegosterge.js) --- */
let sonIndirme = '[]';
/* Düğme yalnız kotalı bağlantıda çıkar; öbür zaman her şey arkada iner */
const yenilik = () => { const icerik = u.yenilikler(), surum = surumHal && !surumHal.sessiz ? surumHal : null; return surum || icerik.length ? { surum, icerik } : null; };
const gostergeli = (c) => { const url = c && c.url; return !!url && (url.startsWith('file:') || url.startsWith(A.SITE)); };
function indirmeYay() {
  const y = u.indirmeler.ozet(), g = yenilik(), s = JSON.stringify([y, g]);
  if (s === sonIndirme) return;
  sonIndirme = s;
  const C = new Set([...BrowserWindow.getAllWindows().map((w) => w.webContents), ...sayfalar()]);
  for (const c of C) if (gostergeli(c.mainFrame)) c.send('indirme', y, g);
}
ipcMain.on('indirme-iste', (olay) => { if (gostergeli(olay.senderFrame)) olay.sender.send('indirme', u.indirmeler.ozet(), yenilik()); });
ipcMain.on('surum-bas', (olay) => { if (gostergeli(olay.senderFrame)) surumBas(); });
ipcMain.on('yenilik-bas', (olay) => { if (gostergeli(olay.senderFrame)) u.yenilikIndir().catch((e) => { if (e.kod !== 'iptal') console.warn('Yenilikler:', e.message); }).finally(() => { indirmeYay(); gonder('ozet'); }); });
ipcMain.on('indirme-iptal', (olay, no) => { if (gostergeli(olay.senderFrame)) { u.indirmeler.iptal(no); indirmeYay(); } });

/* --- öğrencinin kitabı: seçim ekranı sitededir (sistem/kitabim.js) --- */
let sonKitabim = '';
function kitabimYay(zorla) {
  const d = u.kitabim(), s = JSON.stringify(d), w = sitePencere;
  if ((s === sonKitabim && !zorla) || !w || w.isDestroyed() || !gostergeli(w.webContents.mainFrame)) return;
  sonKitabim = s; w.webContents.send('kitabim', d);
}
ipcMain.handle('kitabim-sec', async (olay, kitap, mobil) => {
  if (!siteden(olay)) return 'izin yok';
  try { u.kotali = await sayacli(); await u.kitabimSec(String(kitap), !!mobil, await bosYer()); return ''; }
  catch (e) { return e.kod === 'iptal' ? '' : e.message; } finally { kitabimYay(); }
});
ipcMain.on('kitabim-is', async (olay, is) => {
  if (!siteden(olay)) return;
  if (is === 'durdur') u.kitabimDurdur();
  else if (is === 'tazele') await arkaPlan();
  else if (u.kitabim().ogrenci) u.kotali = await sayacli();
  kitabimYay(true);
});

/* --- arka plan --- */
/* Depolardaki değişiklik (Geylani, 26.12.2026: «gitte repolarda bir değişiklik olduğunda otomatik algılayan bir sistem olursa iyi
   olur»): site, materyaller ve inmiş kitaplar açılışta, 10 dakikada bir ve pencereye dönünce yoklanır. Yeni sürüm yoksa depo
   başına tek küçük istek. */
let sonYoklama = 0;
async function siteYenile() {
  sonYoklama = Date.now();
  if (TAHTA && !u.kayit.rol) return;                       // içerik paketten gelecek
  try {
    const L = await u.yokla(await sayacli());
    if (L.length) gonder('guncellendi', L);
  } catch (e) { if (e.kod !== 'iptal') console.warn('İçerik yoklaması:', e.message); }
}
app.on('browser-window-focus', () => { if (u && Date.now() - sonYoklama > 2 * 60e3) siteYenile(); });
/* sınıfın bağlantısı kaldırıldı ya da süre doldu: açık site kapanır */
function oturumDustu() { if (!u.girisli() && siteKullanici) { siteKapat(); anaPencere(); } }
let suren = null;
function arkaPlan() {
  if (!suren) suren = (async () => {
    try {
      u.saatIsle();
      const rol = u.kayit.rol && u.kayit.rol.id;
      await u.tazele();
      if (siteKullanici && (!u.girisli() || rol !== (u.kayit.rol && u.kayit.rol.id))) { siteKapat(); anaPencere(); }   // hesap kapandı ya da bilgisayarın kaydı kaldırıldı
    } catch (e) { console.warn('Hesap denetimi:', e.message); } finally { suren = null; gonder('ozet'); }
  })();
  return suren;
}
function acilistaBasla() {
  if (!app.isPackaged || TAHTA) return;
  if (process.windowsStore || MAC) return;                          // mağaza paketinde bu kayıt işlemez; Mac'te uygulama kendiliğinden başlamaz
  if (process.platform === 'win32') { app.setLoginItemSettings({ openAtLogin: true, args: ['--gizli'] }); return; }
  const yer = path.join(app.getPath('appData'), 'autostart');
  fs.mkdirSync(yer, { recursive: true });
  fs.writeFileSync(path.join(yer, 'kidef-arapca.desktop'),
    `[Desktop Entry]\nType=Application\nName=Kidef Arapça\nExec="${process.env.APPIMAGE || process.execPath}" --gizli\nX-GNOME-Autostart-enabled=true\n`);
}
/* Uygulamanın yeni sürümü sorulmadan arkada iner, pencere kapanınca kurulur (Geylani, 27.12.2026: «mümkün olduğunca arka plandan otomatik
   kullanıcının haberi olmadan güncelleyemez miyiz»). Açık pencere hiç kapatılmaz. Kotalı bağlantıda 50 MB'tan büyükse inmez, boyutuyla düğme çıkar
   (Geylani, 25.12.2026: «boyutu da yazsın ki mobil veri kullanan görsün»): var → iniyor → hazir. */
let guncelleyici = null, surumHal = null;
function yenidenAc() { kapaniyor = true; siteKapat(); guncelleyici.quitAndInstall(true, true); }
/* sessiz: kullanıcı basmadı, düğme ve ilerleme görünmez */
function surumBas(sessiz) {
  if (!surumHal || surumHal.durum === 'iniyor') return;
  if (surumHal.durum === 'hazir') { yenidenAc(); return; }
  surumHal = { ...surumHal, durum: 'iniyor', p: 0, sessiz: sessiz === true }; indirmeYay();
  surumIndir(guncelleyici).catch((e) => {
    console.warn('Uygulama güncellemesi:', e.message);
    surumHal = { ...surumHal, durum: 'hata' }; indirmeYay();
    setTimeout(kendiniGuncelle, 10 * 60e3);
  });
}
/* Yeni sürüm indiyse ve kimse kullanmıyorsa kur; uygulama arka planda geri gelir */
const SESSIZ = () => path.join(app.getPath('userData'), 'sessiz-ac');
function gizliceKur() {
  if (!surumHal || surumHal.durum !== 'hazir' || kapaniyor || u.indirmeler.L.length || BrowserWindow.getAllWindows().some((w) => w.isVisible())) return;
  fs.writeFileSync(SESSIZ(), '');
  guncelleyici.arkada = true;                              // Mac: öne geçmeden açılır (macguncelle.js)
  yenidenAc();
}
function kendiniGuncelle() {
  if (!app.isPackaged || process.windowsStore || TAHTA || (process.platform === 'linux' && !process.env.APPIMAGE)) return;   // .deb yönetici şifresi ister; mağaza sürümünü Microsoft Store günceller
  if (MAC && !uygulamaYeri()) return;                        // yazma izni yok: yeni dosya siteden kurulur
  const autoUpdater = guncelleyici || (MAC ? new MacGuncelle({ getir: agdan, adres: A.SURUM_ADRESI, surum: app.getVersion(), uygulama: uygulamaYeri(), klasor: path.join(app.getPath('userData'), 'yeni-surum') })
    : require('electron-updater').autoUpdater);
  if (!guncelleyici) {
    guncelleyici = autoUpdater;
    autoUpdater.autoDownload = false;
    autoUpdater.on('update-available', async (b) => {
      if (surumHal && surumHal.surum === b.version && surumHal.durum === 'hazir') return;
      const iniyor = surumHal && surumHal.durum === 'iniyor' ? surumHal : null, dosya = b.files.find((f) => f.url.endsWith(process.platform === 'win32' ? '.exe' : MAC ? '.zip' : '.AppImage'));
      surumHal = { durum: 'var', surum: b.version, boyut: (dosya && dosya.size) || 0, notlar: String(b.releaseNotes || '').replace(/<[^>]*>/g, '').split('\n').map((x) => x.replace(/^[-*\s]+/, '').trim()).filter(Boolean), sessiz: true };
      if (iniyor) { surumHal = { ...surumHal, durum: 'iniyor', p: 0, sessiz: iniyor.sessiz }; return; }       // indirmeden önceki tazeleme (surumindir.js)
      if (surumHal.boyut <= A.SORMA_SINIRI || !await sayacli()) surumBas(true); else { surumHal.sessiz = false; indirmeYay(); }
    });
    autoUpdater.on('download-progress', (b) => { surumHal = { ...surumHal, durum: 'iniyor', p: Math.floor(b.percent) }; });
    autoUpdater.on('update-downloaded', () => { surumHal = { ...surumHal, durum: 'hazir' }; indirmeYay(); gonder('ozet'); gizliceKur(); });   // pencere kapalıysa hemen, yoksa düğmeyle ya da kapanınca
  }
  if (surumHal && surumHal.durum === 'iniyor') return;
  autoUpdater.checkForUpdates().catch((e) => console.warn('Uygulama güncellemesi:', e.message));
}

/* Uygulama siteyle açılır (Geylani, 25.12.2026: «uygulama açıldığında siteyi açmış gibi olacak»). Giriş yoksa ya da sınıf
   kilitliyse önce uygulamanın sayfası gelir. */
function ac() {
  if (girisModu && sitePencere) sitePencere.show(); else if (u.siteGirisli()) siteAc().then(paketVarsaAc); else anaPencere();
}
app.on('second-instance', (o, argv) => { if (argv.includes('--tahta-bitir')) { app.exit(0); return; } ac(); });
app.on('window-all-closed', () => { if (!tepsi) app.quit(); });
app.on('before-quit', () => { kapaniyor = true; });
/* Mac: İndirilenler'den ya da disk kalıbından açılan uygulama kendini güncelleyemez; Uygulamalar klasörüne taşınması önerilir */
function macTasi() {
  if (!MAC || !app.isPackaged || TAHTA || app.isInApplicationsFolder()) return false;
  const c = dialog.showMessageBoxSync({ message: 'Kidef Arapça, Uygulamalar klasörüne taşınsın mı?', detail: 'Orada durursa yeni sürümler kendiliğinden kurulur.', buttons: ['Taşı', 'Şimdi değil'], defaultId: 0, cancelId: 1 });
  try { return c === 0 && app.moveToApplicationsFolder(); } catch (e) { console.warn('Taşınamadı:', e.message); return false; }
}
app.whenReady().then(() => {
  if (macTasi()) return;
  const veri = app.getPath('userData');
  u = new Uygulama({
    hesap: new DenemeHesap(agdan, sifreliDepo(path.join(veri, 'deneme.bin'))),
    getir: agdan, kitaplik: new Kitaplik(path.join(veri, 'kitaplar'), (url, s) => net.fetch(url, s)),
    depo: sifreliDepo(path.join(veri, 'kayit.bin')), makine: makineKimligi() + (TAHTA ? '|tahta' : ''), bilgisayarAdi: TAHTA ? 'Deneme tahtası' : os.hostname(),
    isletim: process.platform === 'win32' ? 'windows' : MAC ? 'mac' : 'pardus', kurulumKlasoru: path.join(veri, 'kurulum'), haber: () => { gonder('ozet'); if (u) { kilitUygula(); indirmeYay(); } }
  });
  const kitap = session.fromPartition('persist:kitap');
  kitap.protocol.handle('kidef', (istek) => kitapSun(u, istek));
  /* Etkinliklerin dış yazı tipi ve kitaplıkları: önce saklanan kopya, yoksa internet. */
  kitap.protocol.handle('https', async (istek) => {
    const gec = () => net.fetch(istek, { bypassCustomProtocolHandlers: true });
    if (istek.method !== 'GET' || !A.YAN_ALANLAR.includes(new URL(istek.url).hostname)) return gec();
    const v = u.kitaplik.yanOku(istek.url) || await u.kitaplik.yanIndir(istek.url).catch(() => null);
    return v ? new Response(v.govde, { headers: { 'content-type': v.tur, 'access-control-allow-origin': '*' } }) : Response.error();
  });
  const site = session.fromPartition('persist:site');
  const onYukle = (oturum, ...dosyalar) => dosyalar.forEach((d) => oturum.registerPreloadScript({ type: 'frame', filePath: path.join(__dirname, d) }));
  onYukle(session.defaultSession, 'indirmegosterge.js');
  onYukle(site, 'sinifsinir.js', 'tamekransiz.js', 'indirmegosterge.js');
  onYukle(kitap, 'tamekransiz.js');
  const onbellek = new SiteOnbellek(path.join(veri, 'site'), (istek) => site.fetch(istek, { bypassCustomProtocolHandlers: true }));
  site.protocol.handle('https', (istek) => siteAynasi(u.kitaplik, istek) || onbellek.ver(istek));
  Menu.setApplicationMenu(MAC ? Menu.buildFromTemplate(macMenu(ac)) : null);
  if (MAC) { app.on('activate', ac); if (Simge.secili() !== Simge.VARSAYILAN) app.dock.setIcon(simge()); }
  try {
    tepsi = new Tray(tepsiSimgesi());
    tepsi.setToolTip(TAHTA ? 'Deneme tahtası' : 'Kidef Arapça');
    tepsi.setContextMenu(Menu.buildFromTemplate([{ label: 'Kidef Arapça’yı aç', click: ac }, { label: 'Kapat', click: () => app.quit() }]));
    if (!MAC) tepsi.on('click', ac);                         // Mac'te basınca menüsü açılır
  } catch (e) { tepsi = null; }
  const sessiz = GIZLI || fs.existsSync(SESSIZ());
  fs.rmSync(SESSIZ(), { force: true });
  if (!sessiz || !tepsi) ac();
  acilistaBasla();
  if (!TAHTA) setTimeout(() => Simge.kisayollar(), 8000);              // güncelleme kısayolu yenilemiş olabilir
  arkaPlan(); siteYenile(); kendiniGuncelle();
  setInterval(siteYenile, A.SITE_YOKLAMA);
  setInterval(() => { u.saatIsle(); siteYedekle(); oturumDustu(); }, 15 * 60e3);
  setInterval(gizliceKur, 60e3);                            // pencere kapandığında içerik iniyorduysa bitince kurulur
  setInterval(() => { indirmeYay(); kitabimYay(); }, 700);
  setInterval(() => { if (u.kilit.bostaMi()) u.kilit.kilitle(); }, 15e3);
  setInterval(() => { if (BrowserWindow.getAllWindows().some((w) => w.isVisible())) u.kilitYokla().then(oturumDustu).catch((e) => console.warn('Kilit:', e.message)); }, A.KILIT_YOKLAMA);
  setInterval(() => { arkaPlan(); kendiniGuncelle(); }, A.ESITLEME_ARASI + crypto.randomInt(600e3));   // tahtalar aynı anda sormasın
});
