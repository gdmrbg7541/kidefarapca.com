'use strict';
const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, nativeImage, net, protocol, safeStorage, session, shell } = require('electron');
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const QR = require('qrcode');
const { Uygulama } = require('./uygulama');
const { Kitaplik } = require('./kitaplik');
const { kitapSun } = require('./kitapsun');
const A = require('./ayar');

protocol.registerSchemesAsPrivileged([{ scheme: 'kidef', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.exit(0);

const SIMGE = path.join(__dirname, '..', 'arayuz', 'simge.png');
const GIZLI = process.argv.includes('--gizli');            // bilgisayar açılışında arka planda başlar
let u, pencere, tepsi, kapaniyor = false, qr = null;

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
function icerikPenceresi(url, bolme, iceride) {
  const w = new BrowserWindow({ width: 1280, height: 800, icon: SIMGE, show: false, webPreferences: { partition: bolme, sandbox: true, spellcheck: false } });
  const kur = (c) => {
    c.setWindowOpenHandler(({ url: y }) => {
      if (iceride(y)) return { action: 'allow', overrideBrowserWindowOptions: { icon: SIMGE, webPreferences: { partition: bolme, sandbox: true, spellcheck: false } } };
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

/* --- arayüzün çağırdığı işler --- */
const ISLER = {
  ozet: () => ({ ...u.ozet(), surum: app.getVersion() }),
  gir: (eposta, sifre) => u.sifreyleGir(String(eposta), String(sifre)),
  async karekod() {
    const q = await u.hesap.karekodBaslat();
    qr = q;
    return { resim: await QR.toDataURL(`${A.SITE}index.html?qr=${encodeURIComponent(q.oturumId)}`, { width: 260, margin: 1 }), dogrulama: q.dogrulama, omurSn: q.omurSn };
  },
  karekodSor: () => (qr ? u.karekodSor(qr) : 'yok'),
  cikis: () => u.cikis(),
  anaYap: () => u.anaYap(),
  kitapIndir: (no) => u.kitapIndir(Number(no), (p) => gonder('ilerleme', { no: Number(no), p })),
  kitapAc(no) {
    if (!u.acikMi()) throw new Error('Önce giriş yap.');
    icerikPenceresi(`kidef://kitap/${Number(no)}/index.html`, 'persist:kitap', kitapIci);
  },
  siteAc() { icerikPenceresi(A.SITE, 'persist:site', siteIci); },
  siniflar: () => u.siniflar(),
  async sinifPaketi(s) {
    const c = await dialog.showOpenDialog(pencere, { title: 'Paketin yazılacağı flaş belleği seç', properties: ['openDirectory', 'createDirectory'] });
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

/* --- arka plan --- */
let suren = null;
function arkaPlan() {
  if (!suren) suren = (async () => {
    try {
      u.saatIsle();
      await u.tazele();
      const L = await u.guncelle((no, p) => gonder('ilerleme', { no, p }));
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
function kendiniGuncelle() {
  if (!app.isPackaged || (process.platform === 'linux' && !process.env.APPIMAGE)) return;   // .deb yönetici şifresi ister
  const { autoUpdater } = require('electron-updater');
  autoUpdater.checkForUpdatesAndNotify().catch((e) => console.warn('Uygulama güncellemesi:', e.message));
}

app.on('second-instance', anaPencere);
app.on('window-all-closed', () => { if (!tepsi) app.quit(); });
app.on('before-quit', () => { kapaniyor = true; });
app.whenReady().then(() => {
  const veri = app.getPath('userData');
  u = new Uygulama({
    getir: (url, s) => net.fetch(url, s), kitaplik: new Kitaplik(path.join(veri, 'kitaplar'), (url, s) => net.fetch(url, s)),
    depo: sifreliDepo(path.join(veri, 'kayit.bin')), makine: makineKimligi(), bilgisayarAdi: os.hostname(),
    isletim: process.platform === 'win32' ? 'windows' : 'pardus', kurulumKlasoru: path.join(veri, 'kurulum'), haber: () => gonder('ozet')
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
  Menu.setApplicationMenu(null);
  try {
    tepsi = new Tray(nativeImage.createFromPath(SIMGE).resize({ width: 22, height: 22 }));
    tepsi.setToolTip('Kidef Arapça');
    tepsi.setContextMenu(Menu.buildFromTemplate([{ label: 'Kidef Arapça’yı aç', click: anaPencere }, { label: 'Kapat', click: () => app.quit() }]));
    tepsi.on('click', anaPencere);
  } catch (e) { tepsi = null; }
  if (!GIZLI || !tepsi) anaPencere();
  acilistaBasla();
  arkaPlan(); kendiniGuncelle();
  setInterval(() => u.saatIsle(), 3600e3);
  setInterval(() => { arkaPlan(); kendiniGuncelle(); }, A.ESITLEME_ARASI + crypto.randomInt(600e3));   // tahtalar aynı anda sormasın
});
