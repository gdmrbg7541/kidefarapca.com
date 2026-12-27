'use strict';
/* Site hesabıyla giriş ve cihaz kayıtları (Firebase REST; SDK yok). */
const { FIREBASE, SINIFLAR } = require('./ayar');
const { seviyeNo } = require('./siniflar');
const KOK = `projects/${FIREBASE.proje}/databases/(default)/documents`;
const FS = 'https://firestore.googleapis.com/v1/';

class HesapHatasi extends Error {
  constructor(mesaj, kod) { super(mesaj); this.kod = kod; }
}
/* Oturumun gerçekten geçersiz olduğunu gösteren kodlar; ağ hatası bunlardan değildir. */
const GECERSIZ = ['TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND', 'INVALID_REFRESH_TOKEN'];

/* --- Firestore değer dönüşümü --- */
function coz(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('mapValue' in v) return belgeCoz(v.mapValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(coz);
  return null;
}
function belgeCoz(d) {
  const o = {};
  for (const [k, v] of Object.entries((d && d.fields) || {})) o[k] = coz(v);
  return o;
}
function sar(o) {
  const f = {};
  for (const [k, v] of Object.entries(o)) f[k] = typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) };
  return f;
}

class Hesap {
  constructor(getir) { this.getir = getir; this.jeton = null; this.kol = { cihaz: ['uygulamaCihaz', ''], ayar: ['uygulamaAyar', ''] }; }   // koleksiyon ve kimlik öneki (deneme.js değiştirir)
  _yol(tur, id) { const [k, on] = this.kol[tur]; return `${k}/${on}${id}`; }

  async _iste(url, secenek) {
    let y;
    try { y = await this.getir(url, { signal: AbortSignal.timeout(20000), ...secenek }); }
    catch (e) { throw new HesapHatasi('İnternete ulaşılamadı. Bağlantını denetleyip yeniden dene.', 'ag'); }
    const g = await y.json().catch(() => null);
    if (y.ok) return g;
    const h = (Array.isArray(g) ? g[0] : g) || {}, ham = String((h.error && (h.error.message || h.error.status)) || y.status);
    const kod = ham.split(' ')[0];
    throw new HesapHatasi(y.status === 403 ? 'Bu işlem için izin yok.' : 'Sunucu isteği kabul etmedi (' + ham.slice(0, 80) + ').',
      GECERSIZ.includes(kod) ? 'gecersiz' : y.status === 404 ? 'yok' : y.status === 403 ? 'izin' : kod);
  }
  _json(url, govde, baslik) {
    return this._iste(url, { method: 'POST', headers: { 'content-type': 'application/json', ...baslik }, body: JSON.stringify(govde) });
  }
  /* → { uid, yenileme } */
  async yenile(yenileme) {
    const g = await this._iste(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.anahtar}`, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: yenileme }).toString()
    });
    this.jeton = { deger: g.id_token, bit: Date.now() + (Number(g.expires_in) - 60) * 1000, uid: g.user_id, yenileme: g.refresh_token };
    return { uid: g.user_id, yenileme: g.refresh_token };
  }
  /* Site penceresine verilecek oturum: sitedeki Firebase 8'in sakladığı kullanıcı kaydı biçiminde. */
  async siteOturumu() {
    await this._yetki();
    const g = await this._json(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE.anahtar}`, { idToken: this.jeton.deger });
    const k = g.users[0];
    return {
      uid: k.localId, email: k.email || null, emailVerified: !!k.emailVerified, displayName: k.displayName || null, photoURL: k.photoUrl || null,
      phoneNumber: k.phoneNumber || null, isAnonymous: false, tenantId: null, providerData: (k.providerUserInfo || []).map((p) => ({
        uid: p.rawId || p.federatedId || k.localId, displayName: p.displayName || null, photoURL: p.photoUrl || null, email: p.email || null, phoneNumber: null, providerId: p.providerId })),
      apiKey: FIREBASE.anahtar, appName: '[DEFAULT]', authDomain: FIREBASE.proje + '.firebaseapp.com',
      stsTokenManager: { apiKey: FIREBASE.anahtar, refreshToken: this.jeton.yenileme, accessToken: this.jeton.deger, expirationTime: this.jeton.bit },
      redirectEventId: null, lastLoginAt: k.lastLoginAt || null, createdAt: k.createdAt || null, multiFactor: { enrolledFactors: [] }
    };
  }
  unut() { this.jeton = null; }

  async _yetki() {
    if (!this.jeton) throw new HesapHatasi('Önce giriş yap.', 'gecersiz');
    if (Date.now() >= this.jeton.bit) await this.yenile(this.jeton.yenileme);
    return { authorization: 'Bearer ' + this.jeton.deger };
  }
  async oku(yol) {
    try { return belgeCoz(await this._iste(FS + KOK + '/' + yol, { headers: await this._yetki() })); }
    catch (e) { if (e.kod === 'yok') return null; throw e; }
  }

  /* Sitedeki kaydı. ogretmen: onaylı öğretmen ya da yönetici; öbürleri uygulamada yalnız siteyi kullanır. Kayıt yoksa null. */
  async kisi(uid) {
    const b = await this.oku('kullanicilar/' + uid);
    if (!b) return null;
    const ogretmen = b.role === 'admin' || (b.role === 'teacher' && (!b.ogretmenOnay || b.ogretmenOnay === 'onayli'));
    return { ad: String(b.name || b.ad || ''), yonetici: b.role === 'admin', ogretmen, ogrenci: !['admin', 'teacher'].includes(b.role), userData: b.userData || '' };
  }
  /* Öğrencinin öğretmenince onaylanmış bağları (ogrenciBaglari) → [{ no }]; no: sınıfın düzeyi, adından anlaşılmıyorsa 0 */
  async baglar(uid) {
    const L = await this._json(FS + KOK + ':runQuery', { structuredQuery: {
      from: [{ collectionId: 'ogrenciBaglari' }],
      where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 50
    } }, await this._yetki());
    return L.filter((x) => x.document).map((x) => belgeCoz(x.document)).filter((b) => b.durum === 'onayli' && !b.ky)
      .map((b) => ({ no: [seviyeNo(b.seviyeAd), seviyeNo(b.sinifAd)].find((n) => SINIFLAR[n]) || 0 }));
  }
  /* Uygulama hakkının bittiği an (ms); hak yoksa 0. */
  async hakBit(uid) {
    const h = await this.oku('uygulamaHak/' + uid);
    return (h && Number(h.bit)) || 0;
  }

  /* --- cihaz kayıtları: uygulamaCihaz/{uid}__ana ve {uid}__{lId}__{cId} --- */
  cihaz(id) { return this.oku(this._yol('cihaz', encodeURIComponent(id))); }
  async cihazlar(uid) {
    const L = await this._json(FS + KOK + ':runQuery', { structuredQuery: {
      from: [{ collectionId: this.kol.cihaz[0] }],
      where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 200
    } }, await this._yetki());
    return L.filter((x) => x.document).map((x) => ({ id: decodeURIComponent(x.document.name.split('/').pop()).slice(this.kol.cihaz[1].length), ...belgeCoz(x.document) }));
  }
  async _yaz(id, alanlar, yeni, maske) {
    const yazma = {
      update: { name: `${KOK}/${this._yol('cihaz', id)}`, fields: sar(alanlar) },
      currentDocument: { exists: !yeni },
      updateTransforms: [{ fieldPath: 'son', setToServerValue: 'REQUEST_TIME' }]
    };
    if (yeni) yazma.updateTransforms.push({ fieldPath: 't', setToServerValue: 'REQUEST_TIME' });
    if (maske) yazma.updateMask = { fieldPaths: maske };
    await this._json(FS + KOK + ':commit', { writes: [yazma] }, await this._yetki());
  }
  /* Sınıf şifresi (özeti): uygulamaAyar/{uid} — site de aynı belgeyi yazar. */
  sifreOku(uid) { return this.oku(this._yol('ayar', uid)); }
  async sifreYaz(uid, o) {
    await this._json(FS + KOK + ':commit', { writes: [{ update: { name: `${KOK}/${this._yol('ayar', uid)}`, fields: sar(o) }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] }] }, await this._yetki());
  }
  cihazAc(id, alanlar) { return this._yaz(id, alanlar, true); }
  /* cihaz '' = sınıf boşa çıkar: oradaki uygulama internete bağlanınca kapanır, paket yeniden kurulabilir */
  cihazBagla(id, cihaz, cihazAd, isletim) { return this._yaz(id, { cihaz, cihazAd, isletim }, false, ['cihaz', 'cihazAd', 'isletim']); }
}

module.exports = { Hesap, HesapHatasi, belgeCoz };
