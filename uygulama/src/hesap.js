'use strict';
/* Site hesabıyla giriş ve cihaz kayıtları (Firebase REST; SDK yok). */
const { FIREBASE } = require('./ayar');
const KOK = `projects/${FIREBASE.proje}/databases/(default)/documents`;
const FS = 'https://firestore.googleapis.com/v1/';

class HesapHatasi extends Error {
  constructor(mesaj, kod) { super(mesaj); this.kod = kod; }
}
const YAZI = {
  INVALID_LOGIN_CREDENTIALS: 'E-posta ya da şifre yanlış.',
  INVALID_PASSWORD: 'E-posta ya da şifre yanlış.',
  EMAIL_NOT_FOUND: 'E-posta ya da şifre yanlış.',
  INVALID_EMAIL: 'E-posta adresi geçersiz.',
  MISSING_PASSWORD: 'Şifreni yaz.',
  USER_DISABLED: 'Bu hesap kapatılmış.',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'Çok fazla deneme oldu. Biraz sonra yeniden dene.'
};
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
  constructor(getir) { this.getir = getir; this.jeton = null; }

  async _iste(url, secenek) {
    let y;
    try { y = await this.getir(url, { signal: AbortSignal.timeout(20000), ...secenek }); }
    catch (e) { throw new HesapHatasi('İnternete ulaşılamadı. Bağlantını denetleyip yeniden dene.', 'ag'); }
    const g = await y.json().catch(() => null);
    if (y.ok) return g;
    const h = (Array.isArray(g) ? g[0] : g) || {}, ham = String((h.error && (h.error.message || h.error.status)) || y.status);
    const kod = ham.split(' ')[0];
    throw new HesapHatasi(YAZI[kod] || (y.status === 403 ? 'Bu işlem için izin yok.' : 'Sunucu isteği kabul etmedi (' + ham.slice(0, 80) + ').'),
      GECERSIZ.includes(kod) ? 'gecersiz' : y.status === 404 ? 'yok' : y.status === 403 ? 'izin' : kod);
  }
  _json(url, govde, baslik) {
    return this._iste(url, { method: 'POST', headers: { 'content-type': 'application/json', ...baslik }, body: JSON.stringify(govde) });
  }
  _kimlik(uc, govde) {
    return this._json(`https://identitytoolkit.googleapis.com/v1/accounts:${uc}?key=${FIREBASE.anahtar}`, { ...govde, returnSecureToken: true });
  }

  async sifreyle(eposta, sifre) {
    const g = await this._kimlik('signInWithPassword', { email: eposta, password: sifre });
    return this.yenile(g.refreshToken);
  }
  async jetonla(ozel) {
    const g = await this._kimlik('signInWithCustomToken', { token: ozel });
    return this.yenile(g.refreshToken);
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

  /* --- karekodla giriş (sitedeki «Karekodla Giriş» ile aynı sunucu işlevleri) --- */
  async _islev(ad, veri) { return (await this._json(FIREBASE.islev + ad, { data: veri || {} })).result; }
  karekodBaslat() { return this._islev('qrOturumBaslat'); }
  karekodSor(oturumId, gizli) { return this._islev('qrOturumSor', { oturumId, gizli }); }

  /* --- öğretmen --- */
  async ogretmen(uid) {
    const b = await this.oku('kullanicilar/' + uid);
    if (!b || !['teacher', 'admin'].includes(b.role)) throw new HesapHatasi('Uygulama öğretmen hesapları içindir.', 'rol');
    if (b.role !== 'admin' && b.ogretmenOnay && b.ogretmenOnay !== 'onayli') throw new HesapHatasi('Öğretmen hesabın henüz onaylanmamış.', 'rol');
    return { ad: String(b.name || b.ad || ''), yonetici: b.role === 'admin', userData: b.userData || '' };
  }
  /* Uygulama hakkının bittiği an (ms); hak yoksa 0. */
  async hakBit(uid) {
    const h = await this.oku('uygulamaHak/' + uid);
    return (h && Number(h.bit)) || 0;
  }

  /* --- cihaz kayıtları: uygulamaCihaz/{uid}__ana ve {uid}__{lId}__{cId} --- */
  cihaz(id) { return this.oku('uygulamaCihaz/' + encodeURIComponent(id)); }
  async cihazlar(uid) {
    const L = await this._json(FS + KOK + ':runQuery', { structuredQuery: {
      from: [{ collectionId: 'uygulamaCihaz' }],
      where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: uid } } }, limit: 200
    } }, await this._yetki());
    return L.filter((x) => x.document).map((x) => ({ id: decodeURIComponent(x.document.name.split('/').pop()), ...belgeCoz(x.document) }));
  }
  async _yaz(id, alanlar, yeni, maske) {
    const yazma = {
      update: { name: KOK + '/uygulamaCihaz/' + id, fields: sar(alanlar) },
      currentDocument: { exists: !yeni },
      updateTransforms: [{ fieldPath: 'son', setToServerValue: 'REQUEST_TIME' }]
    };
    if (yeni) yazma.updateTransforms.push({ fieldPath: 't', setToServerValue: 'REQUEST_TIME' });
    if (maske) yazma.updateMask = { fieldPaths: maske };
    await this._json(FS + KOK + ':commit', { writes: [yazma] }, await this._yetki());
  }
  /* Sınıf şifresi (özeti): uygulamaAyar/{uid} — site de aynı belgeyi yazar. */
  sifreOku(uid) { return this.oku('uygulamaAyar/' + uid); }
  async sifreYaz(uid, o) {
    await this._json(FS + KOK + ':commit', { writes: [{ update: { name: KOK + '/uygulamaAyar/' + uid, fields: sar(o) }, updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] }] }, await this._yetki());
  }
  cihazAc(id, alanlar) { return this._yaz(id, alanlar, true); }
  cihazBagla(id, cihaz, cihazAd, isletim) { return this._yaz(id, { cihaz, cihazAd, isletim }, false, ['cihaz', 'cihazAd', 'isletim']); }
}

module.exports = { Hesap, HesapHatasi, belgeCoz };
