'use strict';
/* Mac'in üst menüsü. Kopyala, yapıştır, çıkış gibi kısayollar Mac'te yalnız menüde yer alırsa çalışır. */
const m = (role, label, ek) => ({ role, label, ...ek }), cizgi = { type: 'separator' };
module.exports = (ac) => [
  { label: 'Kidef Arapça', submenu: [m('about', 'Kidef Arapça Hakkında'), cizgi, m('hide', 'Kidef Arapça’yı Gizle'), m('hideOthers', 'Diğerlerini Gizle'), m('unhide', 'Tümünü Göster'), cizgi, m('quit', 'Kidef Arapça’dan Çık')] },
  { label: 'Düzen', submenu: [m('undo', 'Geri Al'), m('redo', 'Yinele'), cizgi, m('cut', 'Kes'), m('copy', 'Kopyala'), m('paste', 'Yapıştır'), m('selectAll', 'Tümünü Seç')] },
  { label: 'Pencere', submenu: [{ label: 'Kidef Arapça’yı Göster', click: ac }, cizgi, m('minimize', 'Simge Durumuna Küçült'), m('zoom', 'Büyüt'), m('togglefullscreen', 'Tam Ekran'), m('close', 'Pencereyi Kapat')] }
];
