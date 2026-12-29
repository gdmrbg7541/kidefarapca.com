'use strict';
/* Giriş → çıkış → yeniden giriş, üç kez. Windows'ta gerçek fare ve klavyeyle basar: odak sorunları da görünür.
   npm i --no-save playwright-core firebase@8.10.1 && node deneme/giris.js [resim klasörü] */
const { _electron } = require('playwright-core');
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const VERI = fs.mkdtempSync(path.join(os.tmpdir(), 'kidef-')), RESIM = process.argv[2] || VERI, win = process.platform === 'win32';
const dur = (ms) => new Promise((r) => setTimeout(r, ms));
const ps = (k) => execFileSync('powershell', ['-NoProfile', '-Command', k], { encoding: 'utf8' });
fs.mkdirSync(RESIM, { recursive: true });
let no = 0;
function cek(ad) {
  if (process.platform === 'darwin') try { execFileSync('screencapture', ['-x', path.resolve(RESIM, `${String(++no).padStart(2, '0')}-${ad}.png`)]); } catch (e) { }
  if (win) ps(`Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $m=New-Object System.Drawing.Bitmap $b.Width,$b.Height; [System.Drawing.Graphics]::FromImage($m).CopyFromScreen(0,0,0,0,$m.Size); $m.Save('${path.resolve(RESIM, `${String(++no).padStart(2, '0')}-${ad}.png`)}')`);
}
/* ekran resminin küçüğü günlüğe yazılır (base64) */
function goster(ad) {
  if (win) console.log(ps(`Add-Type -AssemblyName System.Drawing; $f=Get-ChildItem '${path.resolve(RESIM)}\\*-${ad}.png' | Select-Object -Last 1; $i=[System.Drawing.Image]::FromFile($f.FullName); $k=New-Object System.Drawing.Bitmap $i,([int]($i.Width/2)),([int]($i.Height/2)); $m=New-Object IO.MemoryStream; $k.Save($m,[System.Drawing.Imaging.ImageFormat]::Jpeg); 'RESIM:'+[Convert]::ToBase64String($m.ToArray())`));
}
(async () => {
  const a = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', '--lang=tr', path.join(__dirname, 'sahte.js')], env: { ...process.env, VERI } });
  const pencere = async (on) => { for (let i = 0; i < 150; i++) { const p = a.windows().find((x) => !x.isClosed() && x.url().startsWith(on)); if (p) return p; await dur(200); } throw new Error('pencere yok: ' + on); };
  /* öğe görünür ve üstü açık olana kadar bekler */
  const hazir = (p, s) => p.waitForFunction((q) => { const e = document.querySelector(q); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }, s, { timeout: 40000 });
  async function bas(p, s) {
    await p.waitForSelector(s, { state: 'visible', timeout: 40000 }); await p.evaluate((q) => document.querySelector(q).scrollIntoView({ block: 'center' }), s); await dur(400); await hazir(p, s);
    if (!win) return p.click(s);
    const r = await p.evaluate((q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, s);
    const w = await a.browserWindow(p);
    const n = await w.evaluate((b, k) => { const c = b.getContentBounds(); return process.mainModule.require('electron').screen.dipToScreenPoint({ x: Math.round(c.x + k.x), y: Math.round(c.y + k.y) }); }, r);
    ps(`Add-Type -AssemblyName System.Windows.Forms; Add-Type -Name F -Namespace K -MemberDefinition '[DllImport("user32.dll")] public static extern void mouse_event(int a,int b,int c,int d,int e);'; [System.Windows.Forms.Cursor]::Position=New-Object System.Drawing.Point ${n.x},${n.y}; Start-Sleep -Milliseconds 150; [K.F]::mouse_event(2,0,0,0,0); [K.F]::mouse_event(4,0,0,0,0)`);
  }
  async function yaz(p, s, m) {
    await bas(p, s); await p.evaluate((q) => { document.querySelector(q).value = ''; }, s);
    if (win) ps(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${m}')`); else await p.keyboard.type(m);
    await dur(300);
    const d = await p.evaluate((q) => document.querySelector(q).value, s);
    if (d !== m) throw new Error(`${s} kutusuna yazılamadı: "${d}"`);
  }
  /* dar ekranda başlıktaki düğmeler yan menüdedir */
  async function menu(p, s) {
    if (await p.evaluate((q) => { const c = document.getElementById('kdCekmece'); return !!c && c.contains(document.querySelector(q)); }, s)) { await bas(p, '#kdMenuTus'); await dur(900); }
  }
  const panoda = (kod) => a.evaluate(({ BrowserWindow }, k) => {
    for (const w of BrowserWindow.getAllWindows()) { const v = w.contentView.children.find((x) => x.webContents && x.webContents.getURL().startsWith('file')); if (v) return v.webContents.executeJavaScript(k); }
    return null;
  }, kod);
  try {
    for (let tur = 1; tur <= 4; tur++) {
      const ana = await pencere('file:');
      await bas(ana, '.kisi'); const t = Date.now();
      const giris = await pencere('https:');
      await hazir(giris, '#email'); console.log(`${tur}. giriş kutusu ${Date.now() - t} ms`); cek('giris');
      await yaz(giris, '#email', 'ali@ornek.com'); await yaz(giris, '#password', 'dogru'); await bas(giris, '#auth-action-btn');
      await giris.waitForFunction(() => window.KIDEF_UYGULAMA && window.KIDEF_UYGULAMA.girisli && window.firebase && firebase.auth && firebase.apps.length && firebase.auth().currentUser && !document.getElementById('acilis'), null, { timeout: 60000 });
      console.log(`${tur}. giriş tamam`); await dur(3000); cek('site');
      /* başlıktaki indirme simgesi seçenekleri göstermeli */
      if (tur < 3) {
        await menu(giris, '#tab-uygulama'); await bas(giris, '#tab-uygulama'); await dur(2500); cek('indirme'); if (tur === 1) goster('indirme');
        const n = await panoda(`[...document.querySelectorAll('button')].filter((x) => /[0-9] [MG]B/.test(x.textContent) && x.getClientRects().length).length`);
        console.log(`${tur}. giriş: indirme ekranında ${n} seçenek`);
        if (!(n > 5)) throw new Error('indirme seçenekleri çıkmadı');
        await panoda(`document.getElementById('kapat') ? document.getElementById('kapat').click() : document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`).catch(() => {});   // kapanan sayfanın cevabı gelmeyebilir
        await dur(800); cek('kapandi');
      }
      if (tur === 4) {
        /* sınıfa basınca açılma süresi: ilk ikisi hazır bekleyen sayfayla, sonuncusu beklemeden */
        for (const [c, bekle] of [['a', 12000], ['b', 12000], ['c', 0]]) {
          await dur(bekle); const s = Date.now();
          await giris.evaluate((k) => { window.KidefSekme.sinifAc('L1', k); }, c);
          for (;;) {
            const f = giris.frames().find((x) => x.url().includes('sinif=L1') && x.url().includes('sube=' + c));
            if (f && await f.evaluate(() => { const r = document.getElementById('ll-root'); return !!r && r.classList.contains('logged-in') && !document.getElementById('acilis') && r.getClientRects().length > 0; }).catch(() => false)) break;
            if (Date.now() - s > 40000) throw new Error('sınıf açılmadı: ' + c);
            await dur(30);
          }
          const ms = Date.now() - s; console.log(`giriş sonrası 5-${c.toUpperCase()} sınıfı ${ms} ms${bekle ? ' (hazır sayfa)' : ' (peş peşe)'}`);
          if (c === 'b' && ms > 4000) throw new Error('hazır sınıf geç açıldı');
        }
        cek('sinif'); goster('sinif');
        break;
      }
      await menu(giris, '#logout-btn');
      await bas(giris, '#logout-btn'); await dur(800); cek('cikis');
      const dugme = tur === 2 ? '.cih-tus.cih-hepsi' : '.cih-tus:not(.cih-hepsi)';
      await bas(giris, dugme);
    }
    console.log('SONUÇ: tamam'); process.exit(0);
  } catch (e) {
    cek('hata'); goster('hata'); console.log('SONUÇ: HATA', e.message.slice(0, 400));
    for (const p of a.windows()) if (!p.isClosed()) console.log(p.url(), JSON.stringify(await p.evaluate(() => document.body.innerText.slice(0, 300)).catch(() => '')));
    process.exit(1);
  }
})();
