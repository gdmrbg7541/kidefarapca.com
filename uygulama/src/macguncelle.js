'use strict';
/* Mac'te uygulamanın yeni sürümü. electron-updater Mac'te ücretli Apple imzası ister; bu yüzden aynı arayüzü (denetle, indir, kur) kendimiz
   veriyoruz: mac.json okunur, bu işlemcinin zip'i iner, özeti ve imza bütünlüğü denetlenir, uygulama kapanınca .app klasörü yer değiştirir.
   Uygulamanın indirdiği dosya karantinaya girmediği için «Yine de Aç» adımı yalnız ilk kurulumda gerekir. */
const { EventEmitter } = require('events');
const { execFile, spawn } = require('child_process');
const { promisify } = require('util');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const calis = promisify(execFile);

const sayilar = (s) => String(s).split(/\D+/).filter(Boolean).map(Number);
function yeniMi(a, b) {                                       // a, b'den yeni mi: «0.2.0-deneme.97»
  const A = sayilar(a), B = sayilar(b);
  for (let i = 0; i < Math.max(A.length, B.length); i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0);
  return false;
}
/* Eski uygulama kapanınca yenisi yerine konur; konamazsa eskisi geri gelir. $1 süreç, $2 uygulama, $3 yenisi, $4 arkada açılsın mı */
const YERLESTIR = `n=0; while kill -0 "$1" 2>/dev/null; do n=$((n+1)); [ $n -gt 300 ] && exit 1; sleep 0.2; done
rm -rf "$2.eski"
if mv "$2" "$2.eski"; then
  if mv "$3" "$2"; then rm -rf "$2.eski"; else rm -rf "$2"; mv "$2.eski" "$2"; fi
fi
if [ "$4" = 1 ]; then open -g "$2"; else open "$2"; fi`;

class MacGuncelle extends EventEmitter {
  /* getir: fetch; adres: sürüm dosyalarının klasörü; surum: çalışan sürüm; uygulama: .app klasörü; klasor: indirme yeri */
  constructor({ getir, adres, surum, uygulama, klasor, mimari = process.arch }) {
    super();
    Object.assign(this, { getir, adres, surum, uygulama, klasor, mimari, bilgi: null, yeni: '', arkada: false });
  }
  async checkForUpdates() {
    const y = await this.getir(this.adres + 'mac.json', { cache: 'no-store' });
    if (!y.ok) throw new Error('mac.json ' + y.status);
    const b = await y.json(), d = b.dosyalar && b.dosyalar[this.mimari];
    if (!d || !/^[\w.-]+\.zip$/.test(d.ad) || !yeniMi(b.surum, this.surum)) { this.bilgi = null; return null; }
    this.bilgi = { surum: b.surum, ...d };
    this.emit('update-available', { version: b.surum, releaseNotes: b.notlar || '', files: [{ url: d.ad, size: d.boyut }] });
    return this.bilgi;
  }
  async downloadUpdate() {
    const b = this.bilgi;
    if (!b) throw new Error('yeni sürüm yok');
    fs.rmSync(this.klasor, { recursive: true, force: true });
    fs.mkdirSync(this.klasor, { recursive: true });
    const zip = path.join(this.klasor, 'yeni.zip'), y = await this.getir(this.adres + b.ad, { cache: 'no-store' }), ozet = crypto.createHash('sha512');
    if (!y.ok) throw new Error('indirilemedi ' + y.status);
    const f = await fs.promises.open(zip, 'w');
    let n = 0;
    try { for await (const p of y.body) { await f.write(p); ozet.update(p); n += p.length; this.emit('download-progress', { percent: Math.min(100, 100 * n / b.boyut) }); } } finally { await f.close(); }
    if (ozet.digest('base64') !== b.sha512) throw new Error('inen dosyanın özeti tutmuyor');
    const ac = path.join(this.klasor, 'ac');
    await calis('/usr/bin/ditto', ['-x', '-k', zip, ac]);
    fs.rmSync(zip);
    const ad = fs.readdirSync(ac).find((x) => x.endsWith('.app'));
    if (!ad) throw new Error('paket boş');
    await calis('/usr/bin/codesign', ['--verify', '--deep', '--strict', path.join(ac, ad)]);
    this.yeni = path.join(ac, ad);
    this.emit('update-downloaded');
  }
  /* Uygulamanın kendisi kapanır, gerisini ayrı süreç yapar */
  yerlestir(pid = process.pid) {
    return spawn('/bin/sh', ['-c', YERLESTIR, 'kidef', String(pid), this.uygulama, this.yeni, this.arkada ? '1' : '0'], { detached: true, stdio: 'ignore' });
  }
  quitAndInstall() { this.yerlestir().unref(); require('electron').app.quit(); }
}
/* .app klasörü; yazılamıyorsa (standart kullanıcı, disk kalıbından açılmış) '' */
function uygulamaYeri(exe = process.execPath) {
  const y = path.resolve(exe, '..', '..', '..');
  if (!y.endsWith('.app') || y.includes('/AppTranslocation/')) return '';
  try { fs.accessSync(y, fs.constants.W_OK); fs.accessSync(path.dirname(y), fs.constants.W_OK); return y; } catch (e) { return ''; }
}
module.exports = { MacGuncelle, yeniMi, uygulamaYeri };
