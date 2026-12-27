'use strict';
/* Uygulamayı gerçek hesap ve internet olmadan açar: site bu depodan, Firebase npm paketinden, hesap cevapları buradan gelir.
   Yalnız deneme içindir, kuruluma girmez. Kullanım: electron deneme/sahte.js (VERI = geçici veri klasörü). */
const path = require('path'), fs = require('fs');
const { app, net, session, safeStorage } = require('electron');
app.setPath('userData', process.env.VERI);
const KOK = path.join(__dirname, '..', '..'), FB = path.dirname(require.resolve('firebase/package.json'));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const JETON = [b64({ alg: 'none' }), b64({ sub: 'ali', user_id: 'ali', aud: 'kidefarapca-98f9c', iss: 'https://securetoken.google.com/kidefarapca-98f9c', auth_time: 1, iat: 1, exp: 4e9, firebase: { sign_in_provider: 'password' } }), 'x'].join('.');
const VERI = JSON.stringify({ kurumlar: { K1: { name: 'Deneme Okulu' } }, levelOrder: ['L1'], levels: { L1: { name: '5. Sınıflar', kurumId: 'K1', classes: { a: { name: '5-A', students: [] }, b: { name: '5-B', students: [] }, c: { name: '5-C', students: [] } } } } });
/* OGRENCI verilmişse hesap, 7. sınıfa onaylı bir öğrencidir (deneme/ogrenci.js) */
const OGR = !!process.env.OGRENCI, BAG = { uid: 'ali', ogretmenUid: 'hoca', ogretmenAd: 'Deneme Hoca', durum: 'onayli', seviyeAd: '7. Sınıflar', sinifAd: '7-A', lId: 'L1', cId: 'a' };
const BELGE = OGR ? { role: 'student', name: 'Deneme Öğrenci', email: 'ali@ornek.com' } : { role: 'admin', name: 'Deneme Hoca', email: 'ali@ornek.com', userData: VERI };
const cevap = (g, durum = 200) => new Response(JSON.stringify(g), { status: durum, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });
const kisi = () => cevap({ users: [{ localId: 'ali', email: BELGE.email, lastLoginAt: String(Date.now()), createdAt: '1', providerUserInfo: [] }] });
const izinYok = () => cevap({ error: { status: 'PERMISSION_DENIED' } }, 403);

/* ORTAK (dosya yolu) verilmişse iki uygulama aynı «bulutu» kullanır ve GitHub da taklit edilir: yöneticinin global belgeleri ve karekod oturumları (deneme/tahta.js).
   Kurallar yayınlanmamış gibi davranır, uygulama* koleksiyonlarına izin yoktur. */
const ORTAK = process.env.ORTAK || path.join(process.env.VERI, 'ortak.json'), ortak = () => { try { return JSON.parse(fs.readFileSync(ORTAK, 'utf8')); } catch (e) { return { belge: {}, qr: {} }; } };
const degistir = (f) => { const o = ortak(), s = f(o); fs.writeFileSync(ORTAK, JSON.stringify(o)); return s; };
function bulut(u, govde) {
  if (u.hostname.endsWith('cloudfunctions.net')) {
    if (!govde) return new Response(null, { status: 204, headers: { 'access-control-allow-origin': 'https://kidefarapca.com', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'POST' } });
    const is = u.pathname.slice(1), v = JSON.parse(govde).data || {};
    return cevap({ result: degistir((o) => {
      if (is === 'qrOturumBaslat') { o.qr.ABCDEFGHJK = 'bekliyor'; return { oturumId: 'ABCDEFGHJK', gizli: 'g', dogrulama: 'K7M2', omurSn: 120 }; }
      if (is === 'qrOturumBilgi') return { durum: o.qr[v.oturumId] || 'yok', cihaz: 'Deneme', dogrulama: 'K7M2', kalanSn: 100 };
      if (is === 'qrOturumOnayla') { o.qr[v.oturumId] = 'onayli'; return { durum: 'onayli' }; }
      return { durum: o.qr[v.oturumId] || 'yok', jeton: o.qr[v.oturumId] === 'onayli' ? 'ozel' : undefined };
    }) });
  }
  if (OGR && u.pathname.endsWith(':runQuery') && String(govde).includes('ogrenciBaglari') && String(govde).includes('structuredQuery')) return cevap([{ document: { name: 'x/ali__hoca', fields: Object.fromEntries(Object.entries(BAG).map(([k, v]) => [k, { stringValue: v }])) } }]);
  if (u.hostname !== 'firestore.googleapis.com' || !/documents(:|\/(global|uygulama))/.test(u.pathname)) return null;
  const belge = (ad, f) => ({ name: 'projects/p/databases/(default)/documents/global/' + ad, fields: f });
  if (/documents\/uygulama/.test(u.pathname)) return izinYok();
  if (u.pathname.endsWith(':runQuery')) {
    return govde.includes('"uygulama') ? izinYok() : cevap(Object.entries(ortak().belge).filter(([ad]) => ad.startsWith('uygulamaCihaz~')).map(([ad, f]) => ({ document: belge(ad, f) })));
  }
  if (u.pathname.endsWith(':commit')) {
    const y = JSON.parse(govde).writes[0], ad = y.update.name.split('/').pop();
    if (!y.update.name.includes('/global/')) return izinYok();
    degistir((o) => { o.belge[ad] = { ...o.belge[ad], ...y.update.fields }; }); return cevap({});
  }
  const ad = decodeURIComponent(u.pathname.split('/').pop()), f = ortak().belge[ad];
  return f ? cevap(belge(ad, f)) : cevap({ error: { status: 'NOT_FOUND' } }, 404);
}
/* GitHub: site deposu buradaki dosyalar, öbürleri tek sayfa */
const SURUM = 'a'.repeat(40);
const yuru = (k, on = '') => fs.readdirSync(k, { withFileTypes: true }).flatMap((d) => (d.isFile() ? [on + d.name] : d.isDirectory() && (on || ['hesap', 'sistem'].includes(d.name) || (OGR && d.name === 'kitap')) ? yuru(path.join(k, d.name), on + d.name + '/') : [])).filter((y) => !OGR || !y.startsWith('kitap/') || /^kitap\/7-sinif[^/]+\/(index\.html|kapak\.webp)$/.test(y));
const dosya = (depo, yol) => (depo === 'kidefarapca.com' ? fs.readFileSync(path.join(KOK, yol)) : Buffer.from('<!doctype html><title>Deneme</title>'));
async function github(u) {
  const m = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (u.pathname.endsWith('/info/refs')) return new Response(`003f${SURUM} refs/heads/main\n`);
  if (u.hostname === 'raw.githubusercontent.com') return new Response(dosya(m[1], m.slice(3).join('/')));
  if (u.hostname === 'codeload.github.com') {
    const z = new (require('yazl').ZipFile)(), L = [];
    for (const yol of yuru(KOK)) z.addBuffer(dosya(m[1], yol), 'depo-1/' + yol, { compress: false });
    z.end(); for await (const p of z.outputStream) L.push(p);
    return new Response(Buffer.concat(L));
  }
  if (u.hostname !== 'api.github.com') return null;
  return cevap({ tree: (m[2] === 'kidefarapca.com' ? yuru(KOK) : ['index.html']).map((yol) => {
    const g = dosya(m[2], yol); return { type: 'blob', path: yol, size: g.length, sha: require('crypto').createHash('sha1').update(`blob ${g.length}\0`).update(g).digest('hex') };
  }) });
}
const jeton = () => cevap({ id_token: JETON, access_token: JETON, refresh_token: 'y', user_id: 'ali', expires_in: '3600' });

function hesap(url, govde) {
  const u = new URL(url);
  if (u.hostname === 'securetoken.googleapis.com') return jeton();
  if (/accounts:lookup|getAccountInfo/.test(u.pathname)) return kisi();
  if (/signInWithCustomToken|verifyCustomToken/.test(u.pathname)) return cevap({ idToken: JETON, refreshToken: 'y', expiresIn: '3600' });
  if (/signInWithPassword|verifyPassword/.test(u.pathname)) {
    return JSON.parse(govde).password === 'dogru' ? cevap({ idToken: JETON, refreshToken: 'y', expiresIn: '3600', localId: 'ali', email: BELGE.email, registered: true }) : cevap({ error: { code: 400, message: 'INVALID_PASSWORD' } }, 400);
  }
  if (u.pathname.endsWith('/kullanicilar/ali')) return cevap({ name: 'x/ali', fields: Object.fromEntries(Object.entries(BELGE).map(([k, v]) => [k, { stringValue: v }])) });
  return bulut(u, govde);
}
net.fetch = async (url, s = {}) => { const c = typeof url === 'string' && (hesap(url, s.body) || (process.env.ORTAK && await github(new URL(url)))); if (c) return c; throw new TypeError('deneme: internet yok ' + String(url.url || url).slice(0, 90)); };

/* sitedeki Firestore: yalnız öğretmenin kendi belgesi okunur */
const BULUT = `;(() => { const P = firebase.firestore.DocumentReference.prototype, V = ${JSON.stringify(BELGE)}, S = { exists: true, id: 'ali', data: () => V, get: (k) => V[k], metadata: {} };
  const g = P.get, o = P.onSnapshot;
  P.get = function (...a) { return this.path === 'kullanicilar/ali' ? Promise.resolve(S) : g.apply(this, a); };
  P.onSnapshot = function (...a) { if (this.path !== 'kullanicilar/ali') return o.apply(this, a); const f = a.find((x) => typeof x === 'function') || a[0].next; setTimeout(() => f(S), 50); return () => {}; };
  P.set = P.update = () => Promise.resolve();
  if (${OGR}) { const F = firebase.firestore.Firestore.prototype, c = F.collection, D = { id: 'ali__hoca', exists: true, data: () => (${JSON.stringify(BAG)}) }, L = { metadata: {}, docs: [D], size: 1, empty: false, forEach: (f) => f(D) };
    F.collection = function (ad) { const k = c.call(this, ad); if (ad === 'ogrenciBaglari') k.where = () => ({ get: () => Promise.resolve(L), onSnapshot: (...a) => { const f = a.find((x) => typeof x === 'function'); setTimeout(() => f(L), 100); return () => {}; } }); return k; }; } })();`;
const TUR = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', ttf: 'font/ttf', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
const asil = session.fromPartition.bind(session);
session.fromPartition = (ad) => {
  const s = asil(ad);
  if (ad === 'persist:site' && !s.sahte) {
    s.sahte = true;
    s.fetch = async (istek) => {
      const u = new URL(istek.url), c = hesap(istek.url, istek.method === 'POST' ? await istek.text() : '');
      if (c) return c;
      const fb = u.hostname === 'www.gstatic.com' && u.pathname.includes('firebasejs');
      const d = fb ? path.join(FB, path.basename(u.pathname)) : u.hostname === 'kidefarapca.com' ? path.join(KOK, decodeURIComponent(u.pathname.replace(/\/$/, '/index.html'))) : '';
      if (!d) throw new TypeError('deneme: internet yok');
      if (!fs.existsSync(d)) return new Response('', { status: 404 });
      const ek = d.endsWith('firebase-firestore.js') ? Buffer.from(BULUT) : Buffer.alloc(0);
      return new Response(Buffer.concat([fs.readFileSync(d), ek]), { headers: { 'content-type': TUR[path.extname(d).slice(1)] || 'application/octet-stream' } });
    };
  }
  return s;
};
/* Bilgisayarda ilk sürümlerden kalan, hesabı kapalı bir ana bilgisayar kaydı varmış gibi açılır (26.12.2026'da ekran bununla boş kalmıştı) */
app.whenReady().then(() => {
  const yer = path.join(process.env.VERI, 'kayit.bin');
  if (OGR || fs.existsSync(yer)) return;
  if (process.platform === 'linux') safeStorage.setUsePlainTextEncryption(true);
  fs.writeFileSync(yer, safeStorage.encryptString(JSON.stringify({ rol: { tur: 'ana', id: 'ali__ana' }, sahip: 'ali', rastgele: 'x', siteIstek: { tam: false, siniflar: [] }, siteBiten: { tam: false, siniflar: [] } })));
});
require('../src/ana.js');
