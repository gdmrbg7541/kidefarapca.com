'use strict';
/* iPhone denemesi: siteyi yerelden sunar, sahte hesapla bir bölümü indirtir, sonra «interneti keser» ve sayfanın ölçtüklerini bekler.
   node deneme/iphone/sunucu.js [port] → çıkış kodu 0: hepsi tamam. Sayfayı simülatördeki Safari açar (.github/workflows/iphone-dene.yml). */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const KOK = path.join(__dirname, '..', '..', '..'), P = require(path.join(KOK, 'sistem', 'iosparca.js')), PORT = +process.argv[2] || 8300;
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', ttf: 'font/ttf', mp3: 'audio/mpeg', webmanifest: 'application/manifest+json' };
let ses = 0, kapali = false;
const agac = execFileSync('git', ['ls-tree', '-r', '-z', 'HEAD'], { cwd: KOK, encoding: 'utf8', maxBuffer: 1e9 }).split('\0').filter(Boolean)
  .map((x) => { const [a, b] = x.split('\t'), q = a.split(/\s+/); return { path: b, type: 'blob', sha: q[2] }; })
  .filter((x) => { try { x.size = fs.statSync(path.join(KOK, x.path)).size; return true; } catch (e) { return false; } })   // boy git'ten sorulmaz: seyrek kopyada her dosyayı indirmeye kalkar
  .filter((x) => { const b = P.bolumu(P.SITE, x.path); return b === 'site' ? /^(sistem\/|[^/]+$)/.test(x.path) || (/\.mp3$/.test(x.path) && ses++ < 1) : b === 'metin'; });
http.createServer((q, y) => {
  const yol = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (yol === '/__rapor') { let g = ''; q.on('data', (x) => { g += x; }).on('end', () => { console.log(g); y.end(); const o = JSON.parse(g); if (o.son) setTimeout(() => process.exit(o.tamam ? 0 : 1), 4000); }); return; }
  if (yol === '/__kes') { kapali = true; y.end(); return; }
  if (kapali) { q.socket.destroy(); return; }
  if (yol === '/__liste') { y.setHeader('content-type', 'application/json'); y.end(JSON.stringify({ commit: 'c1', tree: agac })); return; }
  const d = yol === '/deneme.html' ? path.join(__dirname, 'deneme.html') : path.join(KOK, yol);
  fs.readFile(d, (e, g) => { if (e) { y.writeHead(404); y.end(); return; } y.writeHead(200, { 'content-type': TUR[path.extname(d).slice(1)] || 'application/octet-stream' }); y.end(g); });
}).listen(PORT, () => console.log('hazır', PORT, agac.length));
setTimeout(() => { console.log('süre doldu'); process.exit(1); }, 420e3);
