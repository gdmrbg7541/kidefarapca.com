/* =====================================================================
   KİDEF · İPHONE VE İPAD UYGULAMASI: İNTERNETSİZ AÇILMA          (kidef-sw.js)
   ---------------------------------------------------------------------
   29.12.2026 — Geylani: "apple store a yüklemeden apple cihazların açacağı,
   androiddeki apk gibi kullanamaz mıyız".
   Yalnız ana ekrana eklenen sitede kurulur (sistem/iosuygulama.js); o
   uygulamanın deposu Safari'den ayrıdır, tarayıcıdaki siteye karışmaz.
     · Sayfa, betik, biçim: önce internet (yavaşsa 4 sn), yoksa saklanan.
       Böylece internet varken hep sitenin son sürümü görünür.
     · Resim, ses, video, belge: inmişse cihazdan, yoksa internetten.
     · Ses ve videonun parça istekleri (Range) saklanan dosyadan kesilir;
       Safari 206 cevabı almazsa çalmaz.
   Depolar: kd-inen (indirilen bölümler), kd-gezi (gezerken saklanan sayfalar),
   kd-dis (yazı tipi ve kitaplıklar). Kök dizinde durmalı: kapsamı bütün site.
   ===================================================================== */
'use strict';
var INEN = 'kd-inen', GEZI = 'kd-gezi', DIS = 'kd-dis', KOK = new URL('./', self.location.href).href;
var DIS_ALAN = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'cdn.tailwindcss.com'];
var MATERYAL = /^\/(kidefarapca-materyal-[\w]+\/.*)$/;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

/* istek → saklama anahtarı (sorgusuz, tek biçimde kodlanmış adres); bizim dosyamız değilse '' */
function anahtar(u) {
  var y = '';
  if (u.href.indexOf(KOK) === 0) y = u.pathname.slice(new URL(KOK).pathname.length);
  else if (u.hostname === 'gdmrbg7541.github.io' && MATERYAL.test(u.pathname)) y = u.pathname.slice(1);
  else return '';
  if (!y || y.slice(-1) === '/') y += 'index.html';
  try { return KOK + y.split('/').map(function (p) { return encodeURIComponent(decodeURIComponent(p)); }).join('/'); } catch (x) { return ''; }
}
function bul(k) {
  return caches.open(INEN).then(function (c) { return c.match(k); }).then(function (r) { return r || caches.open(GEZI).then(function (c) { return c.match(k); }); });
}
function parcala(r, aralik) {
  var m = /^bytes=(\d*)-(\d*)$/.exec(aralik || '');
  if (!m || (!m[1] && !m[2])) return r;
  return r.blob().then(function (b) {
    var son = b.size - 1, bas = m[1] ? +m[1] : Math.max(0, b.size - m[2]), bit = m[1] && m[2] ? Math.min(+m[2], son) : son;
    var h = { 'Content-Type': r.headers.get('Content-Type') || b.type, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' };
    if (bas > bit) { h['Content-Range'] = 'bytes */' + b.size; return new Response(null, { status: 416, headers: h }); }
    h['Content-Range'] = 'bytes ' + bas + '-' + bit + '/' + b.size; h['Content-Length'] = String(bit - bas + 1);
    return new Response(b.slice(bas, bit + 1, h['Content-Type']), { status: 206, headers: h });
  });
}
/* yönlendirilmiş cevap sayfa açılışında verilemez, düz kopyası saklanır */
function duz(r) { return r.redirected ? r.blob().then(function (b) { return new Response(b, { status: r.status, headers: r.headers }); }) : Promise.resolve(r); }
/* gezerken gelen dosya saklanır; inmiş bölümdeki kopyaya dokunulmaz, onu özetiyle denetleyerek indirici yeniler */
function sakla(k, r) {
  return caches.open(INEN).then(function (c) { return c.match(k); }).then(function (e) {
    return e ? null : caches.open(GEZI).then(function (g) {
      return g.match(k).then(function (x) {
        var a = r.headers.get('etag');
        if (x && a && x.headers.get('etag') === a) return null;
        return duz(r).then(function (d) { return g.put(k, d); });
      });
    });
  }).catch(function () { });
}
function yok(istek) {
  if (istek.mode !== 'navigate') return Response.error();
  return new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>İnternet yok</title>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f8fb;color:#122040;font:20px/1.5 -apple-system,system-ui,sans-serif;text-align:center"><div style="padding:24px"><p>Bu sayfa cihazına inmemiş.<br>İnternete bağlanınca açılır.</p>' +
    '<button onclick="location.reload()" style="min-height:48px;padding:8px 22px;border:0;border-radius:24px;background:#0f7f69;color:#fff;font:inherit">Yeniden dene</button></div>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
function sayfa(e, k) {                                     /* önce internet */
  return bul(k).then(function (eski) {
    var ag = fetch(e.request).then(function (r) {
      if (r.ok && r.status === 200) e.waitUntil(sakla(k, r.clone()));
      return r;
    });
    if (!eski) return ag.catch(function () { return yok(e.request); });
    e.waitUntil(ag.catch(function () { }));
    return Promise.race([ag, new Promise(function (r) { setTimeout(function () { r(null); }, 4000); })]).then(function (r) { return r && r.status < 500 ? r : eski; }, function () { return eski; });
  });
}
function agir(e, k) {                                      /* önce cihaz */
  var a = e.request.headers.get('range');
  return bul(k).then(function (r) {
    if (r) return a ? parcala(r, a) : r;
    return fetch(e.request).then(function (y) {
      if (y.status === 200 && !a && /\.(png|jpe?g|webp|gif|ico)$/i.test(k)) e.waitUntil(sakla(k, y.clone()));
      return y;
    });
  });
}
function disari(e) {
  return caches.open(DIS).then(function (c) {
    return c.match(e.request.url).then(function (r) {
      return r || fetch(e.request).then(function (y) { if (y.ok || y.type === 'opaque') e.waitUntil(c.put(e.request.url, y.clone()).catch(function () { })); return y; });
    });
  });
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (u.searchParams.has('kdindir')) return;               /* indirici: asıl dosya internetten gelsin */
  if (DIS_ALAN.indexOf(u.hostname) >= 0) { e.respondWith(disari(e)); return; }
  var k = anahtar(u);
  if (!k || /\/kidef-sw\.js$/.test(k)) return;
  e.respondWith(e.request.mode === 'navigate' || /\.(html?|js|css|json|svg|ttf|woff2?)$/i.test(k) ? sayfa(e, k) : agir(e, k));
});
