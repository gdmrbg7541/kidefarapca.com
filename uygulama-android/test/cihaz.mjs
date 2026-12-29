/* Sanal cihazda uçtan uca deneme: APK kurulur, uygulama gerçek siteyle açılır, sayfaların içine tarayıcı hata ayıklama kapısından bakılır.
   Kullanım: node cihaz.mjs <apk> <android sürümü> */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createHash } from 'node:crypto';
const [apk, api] = process.argv.slice(2), PAKET = 'com.kidefarapca.uygulama.deneme', ETKINLIK = `${PAKET}/com.kidefarapca.uygulama.AnaEkran`;
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 64e6, timeout: 120000 });
const kabuk = (s) => adb('shell', s);
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync('ekranlar', { recursive: true });
/* Ekran görüntüsü yalnız bakmak içindir: alınamazsa deneme sürer. */
const ekran = (ad) => { try { fs.writeFileSync(`ekranlar/${api}-${ad}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64e6, timeout: 20000 })); } catch (e) { console.log('ekran görüntüsü alınamadı: ' + ad); } };
let hata = 0;
const ozet = [];            // GitHub adım başına en çok 10 bildirim gösterir; hepsi sonda tek bildirimde de yazılır
function bitir() { if (ozet.length && /^DENENEMEDİ/.test(ozet.at(-1)) && !ozet.at(-1).includes('Yan çevirince')) hata++; console.log(`::notice title=Android ${api} özeti::${ozet.join('%0A')}`); process.exit(hata ? 1 : 0); }
process.on('uncaughtException', (e) => { sonuc('Deneme yarıda kesildi', false, e.message); bitir(); });
process.on('unhandledRejection', (e) => { sonuc('Deneme yarıda kesildi', false, e?.message); bitir(); });
function sonuc(ad, tamam, ek = '') { if (!tamam) hata++; ozet.push(`${tamam ? '+' : 'OLMADI'} ${ad}`); console.log(`::${tamam ? 'notice' : 'error'} title=Android ${api}::${tamam ? 'TAMAM' : 'OLMADI'}: ${ad} ${String(ek).slice(0, 400).replace(/\n/g, ' | ')}`); }

/* --- sayfanın içinde betik çalıştır --- */
let soket = null, no = 0;
const cevaplar = new Map();
async function baglan(uygun = (u) => u.includes('kidefarapca.com')) {
  let acik = '';
  for (let i = 0; i < 60; i++) {
    try {
      const pid = kabuk(`pidof ${PAKET}`).trim();
      adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
      const L = await (await fetch('http://127.0.0.1:9222/json')).json(), h = L.find((x) => x.type === 'page' && uygun(x.url));
      acik = L.map((x) => x.type + ' ' + x.url).join(', ');
      if (h) {
        if (soket) soket.close();
        soket = new WebSocket(h.webSocketDebuggerUrl.replace(/ws:\/\/[^/]*/, 'ws://127.0.0.1:9222'));
        await new Promise((r, x) => { soket.onopen = r; soket.onerror = () => x(new Error('soket')); });
        soket.onmessage = (e) => { const m = JSON.parse(e.data), f = cevaplar.get(m.id); if (f) { cevaplar.delete(m.id); f(m); } };
        return h.url;
      }
    } catch (e) { /* uygulama açılıyor */ }
    await bekle(1000);
  }
  throw new Error('Sayfaya bağlanılamadı, açık olan: ' + acik);
}
async function js(kod, sure = 60000) {
  const id = ++no;
  const m = await Promise.race([new Promise((r) => { cevaplar.set(id, r); soket.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: kod, awaitPromise: true, returnByValue: true, userGesture: true } })); }),
    bekle(sure).then(() => { throw new Error('Betik yanıt vermedi: ' + kod.slice(0, 80)); })]);
  if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || 'betik hatası');
  return m.result?.result?.value;
}
async function olana(kod, sn) { for (let i = 0; i < sn; i++) { try { const v = await js(kod, 10000); if (v) return v; } catch (e) { /* sayfa değişiyor */ } await bekle(1000); } return null; }
const cihazVar = () => { try { return adb('get-state').trim() === 'device'; } catch (e) { return false; } };
async function adim(ad, is) { try { const [t, ek] = await is(); sonuc(ad, t, ek); } catch (e) { if (!cihazVar()) { console.log(`::warning title=Android ${api}::DENENEMEDİ: ${ad} (sanal cihaz kendisi kapandı)`); ozet.push('DENENEMEDİ ' + ad); return bitir(); } sonuc(ad, false, e.message); try { ekran('hata-' + ad.replace(/[^a-z]+/gi, '-').slice(0, 30)); } catch (x) { } } }
const DURUM = `new Promise(r => KidefAndroid.dinle(o => o.t === 'durum' && r(o)))`;
const ac = (...ek) => kabuk(`am start -W -n ${ETKINLIK} ${ek.join(' ')}`);
const kapat = () => kabuk(`am force-stop ${PAKET}`);
const internet = async (v) => { kabuk(`svc wifi ${v ? 'enable' : 'disable'}; svc data ${v ? 'enable' : 'disable'}`); await bekle(v ? 8000 : 3000); };

adb('install', '-r', '-g', apk);
kabuk('settings put global window_animation_scale 0; settings put global hide_error_dialogs 1');      // sanal cihazın ana ekranı donunca açılan «yanıt vermiyor» penceresi tuşları yutuyordu
if (+api > 31) await internet(false);          // ilk açılış internetsiz: bağlantı gelince kendiliğinden açılmalı
ac('--es deneme_rol admin');
if (+api > 31) { await bekle(4000); await internet(true); }
if (+api <= 31) {            // fabrika çıkışı WebView 83 ve 91: köprü yok, yalnız site açılır
  await adim('Eski WebView: site yine açılır', async () => { await baglan(); const v = await olana(`document.body && document.body.innerText.length > 500 && location.pathname`, 60); await bekle(3000); ekran('1-eski'); return [!!v && !v.includes('uygulama'), v || await js(`document.readyState + ' ' + location.href + ' ' + (document.body ? document.body.innerText.length : -1)`)]; });
  await adim('Çökme yok', async () => { const v = adb('logcat', '-d', '-b', 'crash'); return [!v.includes(PAKET), v.slice(-1500)]; });
  bitir();
}
await adim('İlk açılışta öğretmen mi öğrenci mi sorulur', async () => { const u = await baglan(); await bekle(1500); ekran('1-secim'); return [u.endsWith('/__uygulama/secim.html') && await js(`document.querySelectorAll('button').length === 3`), u]; });
await adim('Öğretmen seçilince sitenin giriş penceresi açılır', async () => {
  await js(`document.querySelector('[data-rol=ogretmen]').click()`); await bekle(3000); await baglan();
  const v = await olana(`(() => { const p = document.getElementById('login-modal'); return p && getComputedStyle(p).display !== 'none' && (document.querySelector('.active-role') || {}).id; })()`, 60);
  await bekle(1500); ekran('2-giris'); return [v === 'btn-teacher', v];
});
await adim('Site uygulamada olduğunu bilir, tam ekran düğmesi yok, indirme düğmesi var', async () => {
  const v = await olana(`document.getElementById('kidef-indirme') && JSON.stringify({ u: window.KIDEF_UYGULAMA, dug: getComputedStyle(document.querySelector('.ks-dug[data-ks=tam]')).display })`, 60);
  const o = JSON.parse(v); return [o.u.android && o.u.girisli === true && o.dug === 'none', v];
});
await adim('Site internet gelince kendiliğinden iner', async () => {
  let d; const t = Date.now();
  for (let i = 0; i < 300; i++) { d = await js(DURUM); if (d.paketler[0].hazir || d.hata) break; if (i === 6) ekran('3-site-iniyor'); await bekle(1000); }
  return [d.paketler[0].hazir, `${Math.round((Date.now() - t) / 1000)} sn, ${Math.round(d.paketler[0].boyut / 1e6)} MB ${d.hata}`];
});
await adim('İndirme düğmesi sekme açmaz, menü yerinde açılır; geri tuşu kapatır', async () => {
  const oncekiSekme = await js(`document.querySelectorAll('.ks-sekme').length`);
  await js(`(document.getElementById('login-modal') || { style: {} }).style.display = 'none', document.documentElement.classList.add('kd-destekci'), document.getElementById('kidef-indirme').click()`); await bekle(4000); ekran('4-indirilenler');      // sitede giriş yok: düğmeler yalnız destekçide görünür
  const v = await js(`(() => { const f = [...document.querySelectorAll('iframe')].find(x => x.src.includes('indirilenler')); return f ? f.contentDocument.querySelectorAll('.satir[data-paket]').length : 0; })()`); const sekme = await js(`document.querySelectorAll('.ks-sekme').length`);
  kabuk('input keyevent 4'); const kapandi = !!await olana(`!document.getElementById('kidef-indirme-pano')`, 10);      // yavaş sanal cihazda tuş geç işlenir
  await js(`document.getElementById('kidef-indirme').click()`); await bekle(3000);
  return [v === 22 && kapandi && sekme === oncekiSekme, `${v} satır, geri tuşu ${kapandi}, sekme ${oncekiSekme} -> ${sekme}`];
});
await adim('7. sınıfın kitabı tek başına iner, düğmede boyut, inerken yüzde ve hız görünür', async () => {
  await js(`(() => { const f = [...document.querySelectorAll('iframe')].find(x => x.src.includes('indirilenler')); f.contentDocument.querySelector('[data-grup="7"]').open = true; })()`); await bekle(500); ekran('4b-bolumler');
  const dugme = await js(`(() => { const f = [...document.querySelectorAll('iframe')].find(x => x.src.includes('indirilenler')), b = f.contentDocument.querySelector('[data-paket="k7"] button'), y = b.textContent.trim(); b.click(); return y; })()`);
  let d, gorulen = ''; const t = Date.now();
  for (let i = 0; i < 800; i++) {
    d = await js(DURUM);
    if (d.suren === 'k7' && d.toplam && d.hiz && !/saniyede/.test(gorulen)) {   /* sayfa durumu yarım saniye geriden izler */ gorulen = await js(`(() => { const f = [...document.querySelectorAll('iframe')].find(x => x.src.includes('indirilenler')); return f.contentDocument.querySelector('[data-paket="k7"] small').textContent; })()`); if (/saniyede/.test(gorulen)) ekran('5-iniyor'); }
    if (d.paketler.find((p) => p.id === 'k7').hazir || d.hata) break; await bekle(500);
  }
  return [d.paketler.find((p) => p.id === 'k7').hazir && !d.paketler.some((p) => p.id !== 'k7' && p.no && p.hazir) && /saniyede/.test(gorulen) && dugme === '379 MB', `${dugme}; ${Math.round((Date.now() - t) / 1000)} sn; ${gorulen} ${d.hata}`];
});
await adim('Ses dosyasında aralık isteği doğru yeri verir', async () => {
  const v = await js(`(async () => {
    const t = await (await fetch('/kitap/7-sinif-devlet-2026-2027/veri.js')).text();
    const u = '/hastane.mp3', H = new Uint8Array(await (await fetch(u)).arrayBuffer());
    const y = await fetch(u, { headers: { Range: 'bytes=5000-5999' } }), P = new Uint8Array(await y.arrayBuffer());
    let ayni = P.length > 0; for (let i = 0; i < Math.min(P.length, 1000); i++) if (P[i] !== H[5000 + i]) ayni = false;
    const s = new Audio(u); await new Promise((r, x) => { s.onloadedmetadata = r; s.onerror = () => x(new Error('ses açılmadı')); });
    s.currentTime = s.duration * 0.7; await new Promise((r) => { s.onseeked = r; });
    return JSON.stringify({ kod: y.status, uzun: P.length, ayni, sure: s.duration, yer: s.currentTime / s.duration, veri: t.length > 1000 });
  })()`); const o = JSON.parse(v); return [o.ayni && o.kod === 206 && o.uzun === 1000 && Math.abs(o.yer - 0.7) < 0.02 && o.veri, v];
});
await adim('Sayfanın ürettiği dosya İndirilenler klasörüne iner', async () => {
  await js(`(() => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([new Uint8Array(900000).fill(65)])); a.href = u; a.download = 'deneme çıktı.pdf'; document.body.append(a); a.click(); URL.revokeObjectURL(u); a.remove(); })()`);
  await bekle(4000); const v = kabuk('ls -l /sdcard/Download/'); return [/ 900000 .*deneme/.test(v), v];
});
await adim('Yazdırma penceresi açılır', async () => {
  await js(`window.print()`); await bekle(6000); ekran('6-yazdir'); const v = kabuk('dumpsys activity activities | grep -i "ResumedActivity"'); kabuk('input keyevent 4'); await bekle(1500); return [/print/i.test(v), v];
});
await adim('Sesli okuma işlevi siteye verilir', async () => [await js(`typeof speechSynthesis.speak === 'function' && speechSynthesis.getVoices().length > 0`)]);

await adim('Menüdeki «İndirmeler ve uygulama» düğmesi görünür ve çalışır', async () => {
  const v = await js(`(() => { const d = document.getElementById('tab-uygulama'); return d.style.display + ' ' + typeof window.KIDEF_UYGULAMA.uygulamaAc + ' ' + navigator.onLine; })()`); return [v === 'inline-flex function true', v];
});
await adim('Açıkken depolar aralıklı denetlenir, arkadayken durur', async () => {
  const say = () => (adb('logcat', '-d', '-s', 'Kidef').match(/Denetlendi/g) || []).length;
  kapat(); ac('--es deneme_rol admin --el deneme_ara 3000'); await baglan(); await bekle(6000); const a = say(); await bekle(20000); const b = say();
  kabuk('input keyevent 3'); await bekle(8000); const c = say(); await bekle(10000); const d = say();
  return [b - a >= 2 && d === c, `açık ${a} -> ${b}, arkada ${c} -> ${d}; ${(await (async () => { ac(); await baglan(); return js(DURUM); })()).hata}`];
});
await internet(false); kapat(); ac();
await adim('İnternetsiz: site açılır', async () => {
  await baglan(); const v = await olana(`document.querySelector('.ks-cubuk:not([hidden])') && document.body.innerText.length > 500 && !document.querySelector('#acilis:not([hidden])') && document.title`, 60) || await js(`document.title + ' ' + document.body.innerText.length`);
  await bekle(4000); ekran('7-internetsiz-site'); return [!!v && !/uygulama/.test(await js('location.pathname')), v];
});
await adim('İnternetsiz: site «İnternet yok» göstergesini çıkarır', async () => { const v = await olana(`(document.getElementById('kcdDurum') || {}).textContent`, 15); return [v === 'İnternet yok' && await js('navigator.onLine') === false, v]; });
await adim('İnternetsiz: kitap açılır', async () => {
  await js(`location.href = '/kitap/7-sinif-devlet-2026-2027/index.html'`); await bekle(3000); await baglan();
  const v = await olana(`(() => { const R = [...document.images].filter(x => /materyal|sayfa/.test(x.currentSrc || x.src)), T = R.filter(x => x.complete && x.naturalWidth > 100); return T.length ? T.length + '/' + R.length + ' sayfa resmi, yazı tipi ' + document.fonts.size : ''; })()`, 40);
  await bekle(2500); ekran('8-internetsiz-kitap'); return [!!v, v || await js('document.title + document.body.innerText.slice(0,200)')];
});

kapat(); await internet(true);
const TERCIH = `/data/data/${PAKET}/shared_prefs/kayit.xml`;
await adim('Bir ay dolunca giriş silinir, kitap kapanır', async () => {
  ac(); await baglan(); await olana(`document.readyState === 'complete'`, 60);
  await js(`localStorage.setItem('firebase:authUser:deneme:[DEFAULT]', '{}')`); await bekle(2000); kapat();
  const x = kabuk(`run-as ${PAKET} cat ${TERCIH}`), eski = Date.now() - 31 * 864e5;
  if (!/name="giris"/.test(x)) throw new Error('giriş kaydı yok: ' + x);
  fs.writeFileSync('kayit.xml', x.replace(/(name="giris" value=")\d+/, `$1${eski}`)); adb('push', 'kayit.xml', '/data/local/tmp/kayit.xml'); kabuk(`chmod 644 /data/local/tmp/kayit.xml; run-as ${PAKET} cp /data/local/tmp/kayit.xml ${TERCIH}`);
  ac(); await baglan(); await bekle(6000);
  const v = await js(`(async () => { const d = await ${DURUM}; return JSON.stringify({ kalan: localStorage.getItem('firebase:authUser:deneme:[DEFAULT]'), girisli: d.girisli, izin: d.paketler[2].izin }); })()`), o = JSON.parse(v);
  return [o.kalan === null && !o.girisli && !o.izin, v];
});
await adim('Öğretmen hesabında kitap indirme kapalı, site açık', async () => {
  kapat(); ac('--es deneme_rol teacher'); await baglan(); await olana(`document.readyState === 'complete'`, 60);
  const d = await js(`(async () => { KidefAndroid.yolla({ t: 'indir', ids: ['k5'] }); await new Promise(r => setTimeout(r, 1500)); return ${DURUM}; })()`); return [!d.paketler[1].istendi && !d.paketler[1].izin && d.paketler[0].izin, JSON.stringify(d.paketler[1])];
});
await adim('Seçilen simge ana ekrana geçer, uygulama yine açılır', async () => {
  const acilis = () => kabuk(`cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER ${PAKET}`).trim().split('\n').pop();
  const once = acilis(); await js(`KIDEF_UYGULAMA.simgeSec('dad')`); await bekle(1000);
  kabuk('input keyevent 3'); await bekle(4000); const sonra = acilis();
  ekran('10-simge'); kabuk(`am start -W -n ${sonra}`); await bekle(3000); await baglan();
  return [/Simge_kapi$/.test(once) && /Simge_dad$/.test(sonra) && !!kabuk(`pidof ${PAKET}`).trim(), `${once} > ${sonra}`];
});
await adim('Bildirim ekran kapalıyken sesli gelir, dokununca uygulama açılır', async () => {
  if (+api >= 33) kabuk(`pm grant ${PAKET} android.permission.POST_NOTIFICATIONS`);
  kapat(); ac('--es deneme_rol admin --es deneme_bildirim kayit'); await baglan(); await olana(`document.readyState === 'complete'`, 15); kabuk('input keyevent 223'); await bekle(22000);
  const uyku = /mWakefulness=(\w+)/.exec(kabuk('dumpsys power'))[1];
  const v = kabuk('dumpsys notification --noredact').split('NotificationRecord(').find((x) => x.includes(`pkg=${PAKET}`)) || '';
  const onem = /importance=(\d)/.exec(v)?.[1], ses = /mSound=(\S+)/.exec(v)?.[1];
  kabuk('input keyevent 224; wm dismiss-keyguard'); await bekle(2000); kabuk('input keyevent 3; cmd statusbar expand-notifications'); await bekle(3000); ekran('9-bildirim');
  let m = null;                                                 // yavaş sanal cihazda bildirim paneli geç açılır
  for (let i = 0; i < 8 && !m; i++) { if (i) { kabuk('cmd statusbar expand-notifications'); await bekle(2000); } try { m = /text="Yeni öğretmen kaydı"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(kabuk('rm -f /sdcard/e.xml; uiautomator dump /sdcard/e.xml >/dev/null; cat /sdcard/e.xml')); } catch (e) { /* ekran değişiyor */ } }
  if (m) kabuk(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`);
  await bekle(4000); await baglan(); await olana(`!!(window.KIDEF_UYGULAMA && KIDEF_UYGULAMA.bildirim)`, 60);
  const d = await js(`new Promise((r) => KIDEF_UYGULAMA.bildirim.dinle((o) => r(JSON.stringify({ ac: o.ac, etiket: o.etiket, izin: o.izin, no: !!o.no }))))`);
  const on = kabuk('dumpsys activity activities | grep -i "ResumedActivity"');
  return [uyku !== 'Awake' && onem === '4' && !!ses && ses !== 'null' && !!m && on.includes(PAKET) && d === '{"ac":"kayit","etiket":"kayit:deneme1","izin":true,"no":true}', `${uyku} | önem ${onem} | ses ${ses} | ${m ? 'dokunuldu' : 'bildirim ekranda yok'} | ${d} | ${on}`];
});
const bildirimle = (tur, etiket) => kabuk(`am start -W -n ${ETKINLIK} --es bildirim ${tur} --es etiket ${etiket}`);
/* Sayfa içinden location.href verilirse site sayfayı kendi sekmesinde açar (sistem/sekme.js), adres değişmez; burada pencerenin kendisi gezdirilir.
   hesapsil.html girişsiz de açılır; kitabı site ana sayfaya çevirirdi (sistem/kapi.js). */
await adim('Başka sayfa açıkken bildirime dokununca ana sayfaya dönülür, kaydın kimliği korunur', async () => {
  await js(`KIDEF_UYGULAMA.bildirim.acildi()`); soket.send(JSON.stringify({ id: ++no, method: 'Page.navigate', params: { url: 'https://kidefarapca.com/hesapsil.html' } })); await bekle(4000); await baglan((u) => u.includes('/hesapsil'));
  bildirimle('gorev', 'gorev:deneme2'); await baglan((u) => /kidefarapca\.com\/(index\.html)?([?#]|$)/.test(u)); await olana(`!!(window.KIDEF_UYGULAMA && KIDEF_UYGULAMA.bildirim)`, 60);
  const d = await js(`new Promise((r) => KIDEF_UYGULAMA.bildirim.dinle((o) => r(o.ac + ' ' + o.etiket)))`); return [d === 'gorev gorev:deneme2', d];
});
await adim('İndirme bildirimine dokununca indirmeler açılır', async () => {
  await olana(`document.getElementById('kidef-indirme')`, 60); await js(`KIDEF_UYGULAMA.bildirim.acildi()`); bildirimle('indirme', '-');
  const v = await olana(`!!document.getElementById('kidef-indirme-pano')`, 15); if (v) await js(`document.getElementById('kidef-indirme').click()`); return [!!v];
});
await adim('Geri tuşu uygulamayı kapatmaz', async () => { kabuk('input keyevent 4; input keyevent 4; input keyevent 4'); await bekle(1500); return [!!kabuk(`pidof ${PAKET}`).trim()]; });
await adim('Uygulama donmadı', async () => { const v = adb('logcat', '-d', '-b', 'events', '-s', 'am_anr'), donuk = v.includes(PAKET);
  if (donuk) console.log('ANR ana iş parçacığı:\n' + (kabuk('dumpsys dropbox --print data_app_anr | grep -A45 \'^"main"\' | head -120') || '-')); return [!donuk, v.slice(-600)]; });
await adim('Çökme yok', async () => { const v = adb('logcat', '-d', '-b', 'crash'); return [!v.includes(PAKET), v.slice(-1500)]; });
/* İnmiş kitabın bir resmi eski sürümdeymiş gibi yapılır. */
const eskit = () => {
  const yer = `/data/data/${PAKET}/files/depo/liste/k7.json`, o = JSON.parse(kabuk(`run-as ${PAKET} cat ${yer}`)), D = o.dosyalar, y = Object.keys(D).find((k) => /\.webp$/.test(k));
  for (const k of Object.keys(o.surumler)) if (k !== 'tanim') o.surumler[k] = '0'.repeat(40);
  const [ozet, boyut] = D[y].split(' '); D[y] = `${'e'.repeat(40)} 5`;
  fs.writeFileSync('k7.json', JSON.stringify(o)); adb('push', 'k7.json', '/data/local/tmp/k7.json');
  kabuk(`chmod 644 /data/local/tmp/k7.json; run-as ${PAKET} cp /data/local/tmp/k7.json ${yer}; run-as ${PAKET} rm files/depo/dosya/${ozet.slice(0, 2)}/${ozet.slice(2)}`);
  return { y, ozet, boyut: +boyut };
};
await adim('İnmiş kitabın değişen resmi basmadan, arkada iner', async () => {
  kapat(); const e = eskit(); ac('--es deneme_rol admin'); await baglan();
  let var_ = false; for (let i = 0; i < 60 && !var_; i++) { await bekle(1000); var_ = kabuk(`run-as ${PAKET} cat files/depo/liste/k7.json | grep -c '${e.ozet} ${e.boyut}' || true`).trim() === '1'; }
  const v = await js(`(async () => { const d = await ${DURUM}, p = d.paketler.find(x => x.id === 'k7'); return JSON.stringify({ yeni: p.yeni, istendi: p.istendi, dugme: !!document.querySelector('#kidef-guncelleme'), arkada: d.arkada }); })()`);
  return [var_ && v === '{"yeni":0,"istendi":false,"dugme":false,"arkada":true}', `${e.y} ${v}`];
});
await adim('Mobil veride 50 MB sınırı: küçük sorulmaz, büyük sorulur', async () => {
  kabuk('svc wifi disable; svc data enable'); await bekle(8000);
  const yer = `/data/data/${PAKET}/files/depo/liste/k7.json`;
  const dene = async (mb) => { kapat(); const o = JSON.parse(kabuk(`run-as ${PAKET} cat ${yer}`)); o.bekleyen = mb * 1e6; fs.writeFileSync('k7.json', JSON.stringify(o)); adb('push', 'k7.json', '/data/local/tmp/k7.json'); kabuk(`run-as ${PAKET} cp /data/local/tmp/k7.json ${yer}`);
    ac('--es deneme_rol admin'); await baglan(); await olana(`document.getElementById('kidef-indirme')`, 60); await bekle(12000);
    return js(`(async () => { const d = await ${DURUM}, v = document.querySelector('#kidef-guncelleme'); return d.arkada + ' ' + d.paketler.find(x => x.id === 'k7').yeni + ' ' + (v ? v.shadowRoot.querySelector('button').innerText.trim().replace(/\s+/g, ' ') : '-'); })()`); };
  const kucuk = await dene(40), buyuk = await dene(60); ekran('10-mobil'); kabuk('svc wifi enable'); await bekle(8000);
  return [kucuk === 'true 0 -' && /^false 60000000 Güncelleme/.test(buyuk), `${kucuk} | ${buyuk}`];
});
await adim('Uygulamanın yeni sürümü sormadan iner, ekrandan çıkınca kendiliğinden kurulur', async () => {
  const D = fs.readFileSync(apk), sha256 = createHash('sha256').update(D).digest('hex'); let inen = 0;
  const sunucu = http.createServer((i, y) => { if (i.url === '/surum.json') y.end(JSON.stringify({ kod: 999, ad: '9.9', sha256, boyut: D.length, notlar: ['Deneme notu'] })); else { inen++; y.end(D); } }).listen(8123);
  adb('reverse', 'tcp:8123', 'tcp:8123');
  const zaman = () => /lastUpdateTime=(.*)/.exec(kabuk(`dumpsys package ${PAKET}`))[1], once = zaman();
  const yeniAc = async () => { kapat(); ac('--es deneme_rol admin --es deneme_surum http://127.0.0.1:8123/ --el deneme_bekle 3000'); };
  /* «bilinmeyen uygulama yükleme» izni yokken sessiz kurulamaz: düğmesi görünür. İzin ilk güncellemede bir kez verilir. */
  await yeniAc(); await baglan(); const izinsiz = await olana(`(() => { const v = document.querySelector('#kidef-guncelleme'); if (!v) return ''; if (!document.querySelector('#kidef-yenilik')) v.shadowRoot.querySelector('button').click(); return document.querySelector('#kidef-yenilik').shadowRoot.querySelector('section').innerText; })()`, 60) || ''; ekran('10-yeni-surum');
  kabuk(`appops set ${PAKET} REQUEST_INSTALL_PACKAGES allow`);
  await yeniAc(); await baglan(); await olana(`document.getElementById('kidef-indirme')`, 60);
  for (let i = 0; i < 30 && !inen; i++) await bekle(1000);
  await bekle(6000); const acikken = zaman(), dugme = await js(`!!document.querySelector('#kidef-guncelleme')`), hazir = (await js(DURUM)).yeniHazir;
  kabuk('input keyevent 3'); let sonra = once; for (let i = 0; i < 40 && sonra === once; i++) { await bekle(1000); sonra = zaman(); }
  await bekle(2000); const on = kabuk('dumpsys activity activities | grep -i "ResumedActivity"'), gunluk = (adb('logcat', '-d', '-s', 'Kidef').match(/Kurulum sonucu.*/g) || []).join(' ');
  ekran('11-kuruldu'); sunucu.close(); sunucu.closeAllConnections(); ac(); await baglan(); const girisli = await olana(`(async () => (await ${DURUM}).girisli)()`, 30);
  return [/Deneme notu[^]*Yeni sürümü kur/.test(izinsiz) && inen === 1 && hazir && !dugme && acikken === once && sonra !== once && !/packageinstaller/i.test(on) && girisli, `izinsiz: ${izinsiz} | inen ${inen}, hazır ${hazir}, düğme ${dugme}, ${once} -> ${acikken} -> ${sonra} | ${gunluk} | ${on} | girişli ${girisli}`];
});
/* Seçim ekranı sitededir (sistem/kitabim.js); burada uygulamanın köprüsü denenir. Hesap denemesi olmadığı için sınıf dışarıdan verilir. */
await adim('Öğrenci: seçtiği kitap ve sınıfın her bölümü iner, değiştirince eskisi kalkar, mobil veride bekler', async () => {
  const KD = 'new Promise(r => KIDEF_UYGULAMA.kitabim.dinle(r))', D7 = '7-sinif-devlet-2026-2027', M7 = '7-sinif-2026-2027';
  const sec = (k, mobil = false) => js(`KIDEF_UYGULAMA.kitabim.sec('${k}', ${mobil})`);
  const inene = async (k) => { let d; for (let i = 0; i < 300; i++) { d = await js(KD); if (d.kitap === k && d.hal === 'hazir' || d.hal === 'durdu' && d.hata) break; await bekle(1000); } return d; };
  const varMi = (k) => kabuk(`run-as ${PAKET} cat files/depo/liste/k7.json`).replaceAll('\\/', '/').includes(`/kitap/${k}/index.html`);
  kapat(); ac('--es deneme_rol student --es deneme_siniflar 7'); await baglan(); await olana(`!!(window.KIDEF_UYGULAMA && KIDEF_UYGULAMA.kitabim) && document.readyState === 'complete'`, 60);
  const ilk = await js(KD), yabanci = await sec('5-sinif-2026-2027'), hata1 = await sec(D7), l0 = (await inene(D7)).hal + [varMi(D7), varMi(M7)];      // k7'yi yönetici indirmişti: öğrencinin seçimi onu daraltmaz
  await js(`KidefAndroid.yolla({ t: 'sil', ids: ['k7', 'm7', 'e7', 'b7'] })`); await bekle(3000); await sec(D7); const d1 = await inene(D7), l1 = [varMi(D7), varMi(M7)];
  const bolum = (await js(DURUM)).paketler.filter((p) => p.no === 7).map((p) => p.hazir && p.izin);
  kabuk('svc wifi disable; svc data enable'); await bekle(8000); await sec(M7); await bekle(6000); const mobil = await js(KD), l2 = [varMi(D7), varMi(M7)];
  kabuk('svc wifi enable'); await bekle(8000); const d2 = await inene(M7), l3 = [varMi(D7), varMi(M7)];
  return [ilk.acik && ilk.kitap === '' && /senin sınıfının değil/.test(yabanci) && !hata1 && l0 === 'hazirtrue,true' && d1.hal === 'hazir' && l1.join() === 'true,false' && bolum.length === 4 && bolum.every(Boolean) && mobil.hal === 'bekliyor' && mobil.mobil && l2.join() === 'true,false' && d2.hal === 'hazir' && l3.join() === 'false,true',
    JSON.stringify({ ilk: ilk.acik + ilk.kitap, yabanci, hata1, l0, d1: d1.hal + d1.hata, l1, bolum, mobil: mobil.hal + mobil.mobil, l2, d2: d2.hal + d2.hata, l3 })];
});
/* Kitap girişsiz açılınca ana sayfaya dönebildiği için kitabın kendisine değil, kitabın istediği ölçüm betiğine bakılır. */
await adim('Deneme ziyareti Google Analytics\'te sayılmaz', async () => {
  kapat(); ac('--es deneme_rol admin'); await baglan(); await olana(`document.readyState === 'complete'`, 60);
  const v = await js(`new Promise((r) => { const s = document.createElement('script'), u = 'https://www.googletagmanager.com/gtag/js?id=G-FV9JD15KLW';
    s.onload = async () => r(JSON.stringify({ uzun: (await (await fetch(u)).text()).length, calisti: !!window.google_tag_manager })); s.onerror = () => r('{"uzun":-1}'); s.src = u; document.head.append(s); })`);
  const o = JSON.parse(v); return [o.uzun === 0 && o.calisti === false, v];
});
/* En sonda: yazılımla çizen sanal cihaz kitabı yan çevirirken bazen kendisi kapanıyor. */
await adim('Yan çevirince kitap ekranı doldurur', async () => {
  kapat(); ac('--es deneme_rol admin'); await baglan(); await olana(`document.readyState === 'complete'`, 60);
  await js(`location.href = '/kitap/7-sinif-devlet-2026-2027/index.html'`); await bekle(8000);
  kabuk('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); await bekle(5000); await baglan(); ekran('9-yan');
  return [await js('innerWidth > innerHeight'), await js('innerWidth + "x" + innerHeight')];
});
bitir();
