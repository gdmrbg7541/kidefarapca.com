'use strict';
/* Sınıf bilgisayarında site yalnız o sınıfı açar (Geylani: «sitede açıldığı gibi açılacak ama sadece o sınıfa özel»).
   Öbür sınıfların kapıları gizlenir, adresle ya da seçiciyle geçilirse kendi sınıfına döner. Veriye dokunulmaz. */
const { webFrame } = require('electron');
const b = process.argv.find((a) => a.startsWith('--kidef-sinif='));

if (b && location.origin === 'https://kidefarapca.com') {
  const [l, c] = JSON.parse(decodeURIComponent(b.slice(14))), q = (x) => CSS.escape(x);
  webFrame.insertCSS(`.okul-kat[data-lid]:not([data-lid="${q(l)}"]), .okul-kapi-yuva.tabelali:not(:has([data-kapi="${q(l + '/' + c)}"])),
    .okul-bina[data-kurum]:not(:has([data-kapi="${q(l + '/' + c)}"])), .okul-kapi-yuva.ekle, .okul-kat-ekle { display: none !important; }`, { cssOrigin: 'user' });
  const bak = () => {
    const p = new URLSearchParams(location.search);
    if (p.get('sinif') && p.get('sube') && (p.get('sinif') !== l || p.get('sube') !== c)) {
      location.replace(`/index.html?sinif=${encodeURIComponent(l)}&sube=${encodeURIComponent(c)}`);
    }
  };
  bak(); setInterval(bak, 700);
}
