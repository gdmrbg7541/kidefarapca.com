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
const BELGE = { role: 'admin', name: 'Deneme Hoca', email: 'ali@ornek.com', userData: VERI };
const cevap = (g, durum = 200) => new Response(JSON.stringify(g), { status: durum, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' } });
const kisi = () => cevap({ users: [{ localId: 'ali', email: BELGE.email, lastLoginAt: String(Date.now()), createdAt: '1', providerUserInfo: [] }] });
const jeton = () => cevap({ id_token: JETON, access_token: JETON, refresh_token: 'y', user_id: 'ali', expires_in: '3600' });

function hesap(url, govde) {
  const u = new URL(url);
  if (u.hostname === 'securetoken.googleapis.com') return jeton();
  if (/accounts:lookup|getAccountInfo/.test(u.pathname)) return kisi();
  if (/signInWithPassword|verifyPassword/.test(u.pathname)) {
    return JSON.parse(govde).password === 'dogru' ? cevap({ idToken: JETON, refreshToken: 'y', expiresIn: '3600', localId: 'ali', email: BELGE.email, registered: true }) : cevap({ error: { code: 400, message: 'INVALID_PASSWORD' } }, 400);
  }
  if (u.pathname.endsWith('/kullanicilar/ali')) return cevap({ name: 'x/ali', fields: Object.fromEntries(Object.entries(BELGE).map(([k, v]) => [k, { stringValue: v }])) });
  return null;
}
net.fetch = async (url, s = {}) => { const c = typeof url === 'string' && hesap(url, s.body); if (c) return c; throw new TypeError('deneme: internet yok'); };

/* sitedeki Firestore: yalnız öğretmenin kendi belgesi okunur */
const BULUT = `;(() => { const P = firebase.firestore.DocumentReference.prototype, V = ${JSON.stringify(BELGE)}, S = { exists: true, id: 'ali', data: () => V, get: (k) => V[k], metadata: {} };
  const g = P.get, o = P.onSnapshot;
  P.get = function (...a) { return this.path === 'kullanicilar/ali' ? Promise.resolve(S) : g.apply(this, a); };
  P.onSnapshot = function (...a) { if (this.path !== 'kullanicilar/ali') return o.apply(this, a); const f = a.find((x) => typeof x === 'function') || a[0].next; setTimeout(() => f(S), 50); return () => {}; };
  P.set = P.update = () => Promise.resolve(); })();`;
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
  if (fs.existsSync(yer)) return;
  if (process.platform === 'linux') safeStorage.setUsePlainTextEncryption(true);
  fs.writeFileSync(yer, safeStorage.encryptString(JSON.stringify({ rol: { tur: 'ana', id: 'ali__ana' }, sahip: 'ali', rastgele: 'x', siteIstek: { tam: false, siniflar: [] }, siteBiten: { tam: false, siniflar: [] } })));
});
require('../src/ana.js');
