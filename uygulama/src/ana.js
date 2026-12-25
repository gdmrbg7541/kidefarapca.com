'use strict';
const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, nativeImage, net, protocol, safeStorage, session, shell } = require('electron');
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Uygulama } = require('./uygulama');
const { Kitaplik } = require('./kitaplik');
const { kitapSun } = require('./kitapsun');
const { SiteOnbellek, yedekle } = require('./siteonbellek');
const { siteAynasi } = require('./siteayna');
const A = require('./ayar');
const DENEME = !!require('../package.json').kidefDeneme;     // bkz. deneme.js

protocol.registerSchemesAsPrivileged([{ scheme: 'kidef', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.setName('Kidef Arapça');
if (app.isPackaged) app.setPath('userData', path.join(app.getPath('appData'), 'kidef-arapca'));   // güncellemede ve kaldırmada yerinde kalır
if (!app.requestSingleInstanceLock()) app.exit(0);

const SIMGE = path.join(__dirname, '..', 'arayuz', 'simge.png');
const GIZLI = process.argv.includes('--gizli');            // bilgisayar açılışında arka planda başlar
let u, pencere, sitePencere, tepsi, kapaniyor = false, siteKullanici = null, girisModu = null;

function makineKimligi() {
  try {
    if (process.platform === 'win32') {
      return execFileSync('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { encoding: 'utf8', windowsHide: true }).match(/REG_SZ\s+(\S+)/)[1];
    }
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
function gonder(tur, veri) { if (pencere && !pencere.isDestroyed()) pencere.webContents.send('haber', { tur, veri }); }

/* --- pencereler --- */
function disari(url) { if (/^https?:/.test(url)) shell.openExternal(url); }
function anaPencere() {
  if (pencere && !pencere.isDestroyed()) { pencere.show(); pencere.focus(); return; }
  pencere = new BrowserWindow({ width: 1100, height: 760, minWidth: 720, minHeight: 540, icon: SIMGE, title: 'Kidef Arapça', backgroundColor: '#f6f8fb',
    webPreferences: { preload: path.join(__dirname, 'onyukleme.js'), sandbox: true, spellcheck: false } });
  pencere.loadFile(path.join(__dirname, '..', 'arayuz', 'index.html'));
  pencere.webContents.on('will-navigate', (e) => e.preventDefault());
  pencere.webContents.setWindowOpenHandler(({ url }) => { disari(url); return { action: 'deny' }; });
  pencere.on('close', (e) => { if (!kapaniyor && tepsi) { e.preventDefault(); pencere.hide(); } });
}
function icerikPenceresi(url, bolme, iceride, onyukleme, ek) {
  const ayar = { partition: bolme, sandbox: true, spellcheck: false, nodeIntegrationInSubFrames: true,   // ön yüklemeler çerçevelerde de çalışsın
    ...(ek && { additionalArguments: ek }), ...(onyukleme && { preload: path.join(__dirname, onyukleme) }) };
  const w = new BrowserWindow({ width: 1280, height: 800, icon: SIMGE, show: false, webPreferences: ayar });
  const kur = (c) => {
    if (onyukleme) c.on('input-event', () => u.kilit.hareket());
    c.setWindowOpenHandler(({ url: y }) => {
      if (iceride(y)) return { action: 'allow', overrideBrowserWindowOptions: { icon: SIMGE, webPreferences: ayar } };
      disari(y); return { action: 'deny' };
    });
    c.on('will-navigate', (e, y) => { if (!iceride(y)) { e.preventDefault(); disari(y); } });
    c.on('did-create-window', (x) => kur(x.webContents));
  };
  kur(w.webContents);
  w.maximize(); w.show(); w.loadURL(url);
  return w;
}
const kitapIci = (y) => /^(kidef:|about:blank|blob:kidef|data:)/.test(y);
const siteIci = (y) => { try { return y === 'about:blank' || /(^|\.)(kidefarapca\.com|firebaseapp\.com)$|^accounts\.google\.com$|^gdmrbg7541\.github\.io$/.test(new URL(y).hostname); } catch (e) { return false; } };

/* --- site: uygulamadaki girişle açılır; sınıfta şifrenin arkasındadır --- */
async function siteAc() {
  if (sitePencere && !sitePencere.isDestroyed()) { sitePencere.show(); sitePencere.focus(); return; }
  await siteKullaniciAl();
  sitePenceresi();
  siteYenile();
}
async function siteKullaniciAl() {
  siteKullanici = null;
  if (!u.siteGirisli()) return;
  try {
    if (!u.hesap.jeton) await u.tazele();
    siteKullanici = { kullanici: await u.hesap.siteOturumu(), giris: String(u.kayit.giris) };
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
    Promise.race([siteYedekle(), new Promise((r) => setTimeout(r, 2000))]).finally(() => w.destroy());
  });
  w.on('closed', () => {
    if (sitePencere !== w) return;
    sitePencere = null;
    if (girisModu) { girisModu = null; anaPencere(); }       // giriş yapmadan kapattı
    if (u.kayit.rol && u.kayit.rol.tur === 'sinif') u.kilit.kilitle();
  });
}
/* Giriş sitenin kendi giriş penceresidir (Geylani: «giriş sayfası sitedekiyle aynı olsun»). kim: ogretmen | ogrenci */
function girisAc(kim) {
  siteKapat();
  girisModu = kim === 'ogrenci' ? 'ogrenci' : 'ogretmen';
  sitePenceresi();
  if (pencere && !pencere.isDestroyed()) pencere.hide();
}
const siteden = (olay) => { const c = olay.senderFrame; return !!c && !c.parent && new URL(c.url || A.SITE).origin === new URL(A.SITE).origin; };
ipcMain.on('site-oturum', (olay) => {
  if (!siteden(olay)) { olay.returnValue = null; return; }
  if (girisModu) { olay.returnValue = { girisModu }; return; }
  const tur = u.kayit.rol ? u.kayit.rol.tur : 'site';
  olay.returnValue = u.siteGirisli() && siteKullanici ? { tur, ...siteKullanici } : { tur };
});
ipcMain.on('site-girdi', async (olay, yenileme) => {
  if (!siteden(olay) || !girisModu || typeof yenileme !== 'string') return;
  const w = sitePencere, kim = girisModu, bekle = async (n) => { await new Promise((r) => setTimeout(r, 3000)); return n < 40 && !w.isDestroyed(); };
  try {
    await u.gir(yenileme, bekle);
    if (w.isDestroyed()) { u.cikis(); return; }
    girisModu = null;
    if (u.durum() === 'site' || kim === 'ogrenci') {         // öğrenci: site aynı pencerede sürer
      await siteKullaniciAl();
      w.loadURL(A.SITE);
    } else { siteKapat(); anaPencere(); }
  } catch (e) {
    girisModu = null; siteKapat(); u.mesaj = e.message; anaPencere(); gonder('ozet');
  }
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
    for (const w of BrowserWindow.getAllWindows()) if (w !== pencere && w.webContents.session === session.fromPartition('persist:site')) w.hide();
    anaPencere();
  }
}
/* Sınıflar, notlar ve ayarlar: site verisinin bu bilgisayardaki günlük kopyası (giriş anahtarı kopyalanmaz). */
async function siteYedekle() {
  const w = sitePencere;
  if (!w || w.isDestroyed() || !siteIci(w.webContents.getURL())) return;
  try {
    const v = await w.webContents.executeJavaScript(`JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k]) => !k.startsWith('firebase:'))))`);
    if (v && v.includes('schoolData')) await yedekle(path.join(app.getPath('userData'), 'yedek'), v, Date.now());
  } catch (e) { console.warn('Yedek alınamadı:', e.message); }
}

/* --- arayüzün çağırdığı işler --- */
const bosYer = async () => { const { bavail, bsize } = await fs.promises.statfs(app.getPath('userData')); return bavail * bsize; };
const ISLER = {
  ozet: () => ({ ...u.ozet(), surum: app.getVersion(), yeniSurum }),
  girisAc,
  cikis: () => { siteKapat(); u.cikis(); },
  anaYap: () => u.anaYap(),
  kitapIndir: (no) => u.kitapIndir(Number(no)),
  kitapAc(no) {
    if (!u.acikMi()) throw new Error('Önce giriş yap.');
    icerikPenceresi(`kidef://kitap/${Number(no)}/index.html`, 'persist:kitap', kitapIci);
  },
  siteAc,
  siteTam: async (acik) => u.siteTamKur(!!acik, await bosYer()),
  sinifIndir: async (s) => u.sinifIndir(s, await bosYer()),
  async kilitAc(sifre) { u.kilit.dene(String(sifre)); await siteAc(); },
  sifreKur: (sifre) => u.sifreKur(String(sifre)),
  siniflar: () => u.siniflar(),
  async sinifPaketi(s) {
    const c = await dialog.showOpenDialog(pencere, { title: 'Flaş belleği seç', properties: ['openDirectory', 'createDirectory'] });
    if (c.canceled) return null;
    return u.sinifPaketi(s, c.filePaths[0], (yazi, p) => gonder('paket', { yazi, p }));
  },
  paketAra: () => Uygulama.paketAra(suruculer()),
  async paketSec() {
    const c = await dialog.showOpenDialog(pencere, { title: 'Sınıf paketinin klasörünü seç', properties: ['openDirectory'] });
    return c.canceled ? [] : Uygulama.paketAra([c.filePaths[0]]);
  },
  paketKur: (yer) => u.paketKur(String(yer), (p) => gonder('paket', { yazi: 'Kitap kuruluyor', p })),
  guncelle: () => arkaPlan(),
  yeniden() { kapaniyor = true; siteKapat(); guncelleyici.quitAndInstall(true, true); },
  klasorAc: (yer) => shell.openPath(String(yer))
};
ipcMain.handle('kidef', async (olay, ad, ...veri) => {
  if (!pencere || olay.sender !== pencere.webContents || !Object.hasOwn(ISLER, ad)) return { hata: 'Geçersiz istek' };
  try { return { sonuc: await ISLER[ad](...veri) }; } catch (e) { return { hata: e.message || String(e) }; }
});
function suruculer() {
  if (process.platform === 'win32') return 'DEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((h) => h + ':\\').filter((y) => fs.existsSync(y));
  const L = ['/mnt'];
  for (const k of ['/media', '/run/media']) {
    L.push(k);
    try { for (const a of fs.readdirSync(k)) L.push(path.join(k, a), ...fs.readdirSync(path.join(k, a)).map((b) => path.join(k, a, b))); } catch (e) { }
  }
  return L;
}

function siteKapat() {
  sitePencere = null; siteKullanici = null; girisModu = null;
  for (const w of BrowserWindow.getAllWindows()) if (w !== pencere) w.destroy();
}

/* --- indirme göstergesi: uygulama ve site pencerelerinde (indirmegosterge.js) --- */
let sonIndirme = '[]';
const gostergeli = (c) => { const url = c && c.url; return !!url && (url.startsWith('file:') || url.startsWith(A.SITE)); };
function indirmeYay() {
  const y = u.indirmeler.ozet(), s = JSON.stringify(y);
  if (s === sonIndirme) return;
  sonIndirme = s;
  for (const w of BrowserWindow.getAllWindows()) if (gostergeli(w.webContents.mainFrame)) w.webContents.send('indirme', y);
}
ipcMain.on('indirme-iste', (olay) => { if (gostergeli(olay.senderFrame)) olay.sender.send('indirme', u.indirmeler.ozet()); });
ipcMain.on('indirme-iptal', (olay, no) => { if (gostergeli(olay.senderFrame)) { u.indirmeler.iptal(no); indirmeYay(); } });

/* --- arka plan --- */
/* Site kopyası: açılışta, site açılınca ve 10 dakikada bir. Yeni sürüm yoksa tek küçük istek. */
function siteYenile() { u.siteEsitle(true).catch((e) => { if (e.kod !== 'iptal') console.warn('Site kopyası:', e.message); }); }
let suren = null;
function arkaPlan() {
  if (!suren) suren = (async () => {
    try {
      u.saatIsle();
      await u.tazele();
      const L = await u.guncelle();
      if (L.length) gonder('guncellendi', L);
    } catch (e) { console.warn('Arka plan güncellemesi:', e.message); } finally { suren = null; gonder('ozet'); }
  })();
  return suren;
}
function acilistaBasla() {
  if (!app.isPackaged) return;
  if (process.platform === 'win32') { app.setLoginItemSettings({ openAtLogin: true, args: ['--gizli'] }); return; }
  const yer = path.join(app.getPath('appData'), 'autostart');
  fs.mkdirSync(yer, { recursive: true });
  fs.writeFileSync(path.join(yer, 'kidef-arapca.desktop'),
    `[Desktop Entry]\nType=Application\nName=Kidef Arapça\nExec="${process.env.APPIMAGE || process.execPath}" --gizli\nX-GNOME-Autostart-enabled=true\n`);
}
let guncelleyici = null, yeniSurum = '';
function kendiniGuncelle() {
  if (!app.isPackaged || (process.platform === 'linux' && !process.env.APPIMAGE)) return;   // .deb yönetici şifresi ister
  const { autoUpdater } = require('electron-updater');
  if (!guncelleyici) {
    guncelleyici = autoUpdater;
    autoUpdater.on('update-downloaded', (b) => {              // kapanınca kurulur; pencere açık değilse hemen
      yeniSurum = b.version; gonder('ozet');
      if (!BrowserWindow.getAllWindows().some((w) => w.isVisible()) && !u.indirmeler.L.length) ISLER.yeniden();
    });
  }
  autoUpdater.checkForUpdates().catch((e) => console.warn('Uygulama güncellemesi:', e.message));
}

/* Öğrencide uygulama doğrudan sitedir; öğretmende önce uygulamanın sayfası gelir. */
function ac() {
  const r = u.kayit.rol, sinif = r && r.tur === 'sinif' && u.siteGirisli();
  if (u.durum() === 'site' || sinif) siteAc(); else if (girisModu && sitePencere) sitePencere.show(); else anaPencere();
}
app.on('second-instance', ac);
app.on('window-all-closed', () => { if (!tepsi) app.quit(); });
app.on('before-quit', () => { kapaniyor = true; });
app.whenReady().then(() => {
  const veri = app.getPath('userData');
  u = new Uygulama({
    ...(DENEME && { deneme: true, hesap: new (require('./deneme').DenemeHesap)((url, s) => net.fetch(url, s), sifreliDepo(path.join(veri, 'deneme.bin'))) }),
    getir: (url, s) => net.fetch(url, s), kitaplik: new Kitaplik(path.join(veri, 'kitaplar'), (url, s) => net.fetch(url, s)),
    depo: sifreliDepo(path.join(veri, 'kayit.bin')), makine: makineKimligi(), bilgisayarAdi: os.hostname(),
    isletim: process.platform === 'win32' ? 'windows' : 'pardus', kurulumKlasoru: path.join(veri, 'kurulum'), haber: () => { gonder('ozet'); if (u) { kilitUygula(); indirmeYay(); } }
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
  Menu.setApplicationMenu(null);
  try {
    tepsi = new Tray(nativeImage.createFromPath(SIMGE).resize({ width: 22, height: 22 }));
    tepsi.setToolTip('Kidef Arapça');
    tepsi.setContextMenu(Menu.buildFromTemplate([{ label: 'Kidef Arapça’yı aç', click: ac }, { label: 'Kapat', click: () => app.quit() }]));
    tepsi.on('click', ac);
  } catch (e) { tepsi = null; }
  if (!GIZLI || !tepsi) ac();
  acilistaBasla();
  arkaPlan(); siteYenile(); kendiniGuncelle();
  setInterval(siteYenile, A.SITE_YOKLAMA);
  setInterval(() => { u.saatIsle(); siteYedekle(); if (!u.girisli() && siteKullanici) { siteKapat(); anaPencere(); } }, 15 * 60e3);
  setInterval(indirmeYay, 700);
  setInterval(() => { if (u.kilit.bostaMi()) u.kilit.kilitle(); }, 15e3);
  setInterval(() => { if (BrowserWindow.getAllWindows().some((w) => w.isVisible())) u.kilitYokla().catch((e) => console.warn('Kilit:', e.message)); }, A.KILIT_YOKLAMA);
  setInterval(() => { arkaPlan(); kendiniGuncelle(); }, A.ESITLEME_ARASI + crypto.randomInt(600e3));   // tahtalar aynı anda sormasın
});
