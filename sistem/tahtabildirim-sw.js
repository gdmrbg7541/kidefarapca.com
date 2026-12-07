/* =====================================================================
   KIDEF · KUMANDA BAĞLANTI İSTEĞİ BİLDİRİMİ          sistem/tahtabildirim-sw.js
   ---------------------------------------------------------------------
                                                            07.12.2026
   Öğretmen: "istek giden cihazda direkt bildirim çıkmalı o cihazdan kumanda
   kısmına girmeden otomatik gelmeli bu istek" · "tüm izinler alınsın".

   Yalnız BİLDİRİM işi gören servis çalışanı. sistem/tahtagir.js bildirim izni
   verilmiş cihazda kaydeder; kapsamı sistem/tahtabildirim/ — orada sayfa yok:
   hiçbir sayfayı denetlemez, ağ isteklerine karışmaz, önbellek tutmaz.
   Bağlantı isteği geldiğinde site o cihazda arka plandaysa tahtagir.js bu
   kaydın showNotification'ıyla «… bağlanmak istiyor» bildirimini gösterir
   (Android'de sayfadan bildirim ancak böyle gösterilebilir).
   Bildirime dokununca seçilen düğme (onay | red | boş = bildirimin kendisi)
   sitenin sekmelerine iletilir: BroadcastChannel('kidef-kumanda') ve
   bildirimi gösteren sekmeye postMessage — { tur:'bildirim', n, sekme, d }.
   O sekme öne getirilir (Reddet'te getirilmez); sekme kapanmışsa site açılır.
   ===================================================================== */
'use strict';
var KANAL = 'kidef-kumanda';
self.addEventListener('install', function () { self.skipWaiting(); });

function anaSayfaMi(adres) {
  try { return /\/(index\.html)?$/.test(new URL(adres).pathname); } catch (e) { return false; }
}

self.addEventListener('notificationclick', function (e) {
  var b = e.notification, v = (b && b.data) || {};
  var d = e.action === 'onay' ? 'onay' : (e.action === 'red' ? 'red' : '');
  try { b.close(); } catch (x) { }
  var m = { tur: 'bildirim', n: String(v.n || ''), sekme: String(v.sekme || ''), d: d };
  try { new BroadcastChannel(KANAL).postMessage(m); } catch (x) { }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    var h = null;
    l.forEach(function (c) { if (!h && v.adres && c.url === v.adres) h = c; });
    l.forEach(function (c) { if (!h && anaSayfaMi(c.url)) h = c; });
    if (h) { try { h.postMessage(m); } catch (x) { } }
    if (d === 'red') return null;
    if (h && h.focus) return h.focus().catch(function () { return null; });
    if (self.clients.openWindow) return self.clients.openWindow(new URL('../index.html', self.location.href).href).catch(function () { return null; });
    return null;
  }));
});
