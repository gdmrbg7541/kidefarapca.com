'use strict';
/* Uygulama simgesi seçilebilir (Geylani, 25.12.2026: «profil ayarlarından seçebilelim … uygulamada uygulama görseli»).
   Seçme penceresi sitededir (sistem/profilgorsel.js). Seçilen simge pencerede, görev çubuğunda ve tepside hemen değişir;
   masaüstü ve Başlat kısayolları da değiştirilir. Güncelleme kısayolları eski hâline döndürebilir: her açılışta denetlenir. */
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { app, shell } = require('electron');

const SIMGELER = ['kapi', 'usturlap', 'dad', 'sehir', 'fanus', 'deve', 'hudhud', 'hokka'];
const VARSAYILAN = SIMGELER[0];
const KAYNAK = path.join(__dirname, '..', 'arayuz', 'simge');
const gecerli = (ad) => SIMGELER.includes(ad);
const veri = (...p) => path.join(app.getPath('userData'), ...p);
const resim = (ad) => path.join(KAYNAK, ad + '.png');

function secili() {
  try { const ad = JSON.parse(fs.readFileSync(veri('simge.json'), 'utf8')).ad; return gecerli(ad) ? ad : VARSAYILAN; } catch (e) { return VARSAYILAN; }
}
/* Kısayollar uygulama paketinin içindeki dosyayı okuyamaz: simge veri klasörüne çıkarılır */
function cikar(ad, uzanti) {
  const yer = veri('simge', ad + uzanti), yeni = fs.readFileSync(path.join(KAYNAK, ad + uzanti));
  try { if (fs.readFileSync(yer).equals(yeni)) return yer; } catch (e) { /* ilk kez */ }
  fs.mkdirSync(path.dirname(yer), { recursive: true });
  fs.writeFileSync(yer, yeni);
  return yer;
}

const ayni = (a, b) => path.normalize(a || '').toLowerCase() === path.normalize(b || '').toLowerCase();
function windows(ad) {
  const menu = path.join(app.getPath('appData'), 'Microsoft');
  const klasorler = [app.getPath('desktop'), path.join(menu, 'Windows', 'Start Menu', 'Programs'),
    path.join(menu, 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar')];
  const icon = ad === VARSAYILAN ? process.execPath : cikar(ad, '.ico');
  let degisen = 0;
  for (const k of klasorler) {
    let dosyalar = [];
    try { dosyalar = fs.readdirSync(k).filter((d) => /\.lnk$/i.test(d)); } catch (e) { continue; }
    for (const d of dosyalar) {
      try {
        const yer = path.join(k, d), o = shell.readShortcutLink(yer);
        if (!ayni(o.target, process.execPath) || ayni(o.icon || process.execPath, icon)) continue;
        if (shell.writeShortcutLink(yer, 'update', { ...o, icon, iconIndex: 0 })) degisen++;
      } catch (e) { console.warn('Kısayol:', d, e.message); }
    }
  }
  if (degisen) execFile('ie4uinit.exe', ['-show'], { windowsHide: true }, () => {});      // Windows'un simge önbelleği tazelenir
  return degisen;
}

/* Pardus: menü kaydının kullanıcıya özel kopyası; yalnız Icon satırı farklıdır */
const masaustuKaydi = (asil, simge) => asil.replace(/^Icon=.*$/m, () => 'Icon=' + simge);
function pardus(ad) {
  const ASIL = '/usr/share/applications/kidef-arapca.desktop';
  const benim = path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'applications', 'kidef-arapca.desktop');
  if (ad === VARSAYILAN || !fs.existsSync(ASIL)) { fs.rmSync(benim, { force: true }); return 0; }
  const yeni = masaustuKaydi(fs.readFileSync(ASIL, 'utf8'), cikar(ad, '.png'));
  if (fs.existsSync(benim) && fs.readFileSync(benim, 'utf8') === yeni) return 0;
  fs.mkdirSync(path.dirname(benim), { recursive: true });
  fs.writeFileSync(benim, yeni);
  return 1;
}
function kisayollar(ad = secili()) {
  if (!app.isPackaged) return 0;
  try { return process.platform === 'win32' ? windows(ad) : process.platform === 'linux' ? pardus(ad) : 0; }
  catch (e) { console.warn('Simge kısayolu:', e.message); return 0; }
}
function sec(ad) {
  if (!gecerli(ad)) throw new Error('simge');
  fs.writeFileSync(veri('simge.json'), JSON.stringify({ ad }));
  kisayollar(ad);
}
module.exports = { SIMGELER, VARSAYILAN, secili, sec, resim, kisayollar, masaustuKaydi };
