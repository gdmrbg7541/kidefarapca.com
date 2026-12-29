/* =====================================================================
   KİDEF · İPHONE VE İPAD UYGULAMASI                (sistem/iosuygulama.js)
   ---------------------------------------------------------------------
   29.12.2026 — Geylani: "apple store a yüklemeden apple cihazların açacağı,
   androiddeki apk gibi kullanamaz mıyız". Apple mağaza dışı uygulama
   kurdurmadığı için site «Ana Ekrana Ekle» ile uygulama gibi kullanılır.
   index.html'in başındaki kısa betik bu dosyayı yalnız ana ekrandan açılan
   iPhone/iPad'de yükler; tarayıcıda hiç inmez.
     · window.KIDEF_UYGULAMA'yı kurar: site uygulamada olduğunu bilir (ayda
       bir giriş, internetsiz listelerin eşitlenmesi, indirme menüsü).
     · kidef-sw.js'yi kaydeder: gezilen ve indirilen sayfalar internetsiz açılır.
     · Seçilen bölümleri indirir, 10 dakikada bir yenisine bakar. Bölüm ve hak
       kuralları Android ve bilgisayarla aynıdır (sistem/iosparca.js).
     · iPhone bağlantının mobil veri olup olmadığını söylemez: ilk indirme hep
       düğmeyle, boyutu yazılı başlar; yenilikler 50 MB'a kadar kendiliğinden iner.
     · iPhone arka plandaki sayfayı durdurur: indirme uygulama açıkken sürer,
       kapanırsa sonraki açılışta kaldığı yerden devam eder.
   Bildirim yok: sunucu tarafı ve gerçek cihaz denemesi ister.
   ===================================================================== */
(function () {
  'use strict';
  if (window !== window.top || window.KIDEF_UYGULAMA || !window.KidefIosParca) return;
  const P = window.KidefIosParca, KOK = new URL('./', location.href).href, SAHIP = 'gdmrbg7541', AY = 30 * 864e5, SORMA = 50 * 1048576;
  const INEN = 'kd-inen', bekle = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------------------------------------------------- kayıt
     ist: öğretmenin istediği bölümler · kitap: {öğrenci: klasör} · biten: tamamı inmiş bölümler · haric: inerken atlanan baskılar
     hak: {uid, rol, bit, siniflar} son bilinen hak · giris/son: ayda bir giriş */
  let S = {};
  try { S = JSON.parse(localStorage.getItem('kidefIos') || '{}') || {}; } catch (e) { }
  S = Object.assign({ ist: [], kitap: {}, biten: [], haric: '', hak: null, giris: 0, son: 0 }, S);
  const yaz = () => { try { localStorage.setItem('kidefIos', JSON.stringify(S)); } catch (e) { } };
  const simdi = () => (S.son = Math.max(Date.now(), S.son || 0));                    /* saat geri alınsa da süre işler */

  try { sessionStorage.setItem('kidefVitrin', '1'); } catch (e) { }                    /* tanıtım sayfası atlanır */
  if (S.giris && simdi() - S.giris >= AY) {                                            /* bir ay doldu: saklanan giriş silinir */
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('firebase:authUser:')).forEach((k) => localStorage.removeItem(k));
      indexedDB.deleteDatabase('firebaseLocalStorageDb');
    } catch (e) { }
    S.giris = 0; yaz();
  }

  /* ---------------------------------------------------------- köprü */
  const dinleyen = [];
  const kitabim = Object.freeze({
    boyut: P.BOYUT,
    dinle(f) { dinleyen.push(f); if (belli) f(kitabimDurumu()); },
    sec: (k) => kitapSec(k), durdur: () => kitapDurdur(), tazele: () => hakOku()
  });
  Object.defineProperty(window, 'KIDEF_UYGULAMA', { value: Object.freeze({ tur: 'ana', girisli: true, ios: true, kitabim, uygulamaAc: () => pano() }) });
  /* tam ekran düğmesi gereksiz, uygulama zaten bütün ekrandadır */
  const st = document.createElement('style');
  st.textContent = '.ks-dug[data-ks="tam"],.ks-satir[data-km="tam"],#fullscreen-btn,#fullscreen-btn-home{display:none!important}';
  document.head.appendChild(st);

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('kidef-sw.js', { scope: './', updateViaCache: 'none' }).catch((e) => console.warn('Çevrimdışı katman:', e.message));

  /* ---------------------------------------------------------- hesap ve hak */
  let uid = '', belli = false, hakDeneme = 0;
  const ogrenciMi = () => !!S.hak && S.hak.uid === uid && !!uid && S.hak.rol !== 'admin' && S.hak.rol !== 'teacher';
  const ogretmenAcik = () => !!uid && !!S.hak && S.hak.uid === uid && (S.hak.rol === 'admin' || (S.hak.rol === 'teacher' && S.hak.bit > simdi()));
  const siniflarim = () => (ogrenciMi() && S.hak.siniflar) || [];
  const kitabi = () => { const k = ogrenciMi() ? S.kitap[uid] : ''; return k && siniflarim().includes(P.kitapNo(k)) ? k : ''; };
  async function hakOku() {
    const u = window.firebase && firebase.auth().currentUser;
    if (!u || u.isAnonymous) return;
    const ben = u.uid;
    try {
      const db = firebase.firestore();
      const d = await db.collection('kullanicilar').doc(ben).get(), rol = (d.exists && d.data().role) || 'student', h = { uid: ben, rol, bit: 0, siniflar: null };
      if (rol === 'teacher') { const b = await db.collection('uygulamaHak').doc(ben).get().catch(() => null), t = b && b.exists && b.data().bit; h.bit = t && t.toMillis ? t.toMillis() : 0; }
      else if (rol !== 'admin') { const b = await db.collection('ogrenciBaglari').where('uid', '==', ben).get(); h.siniflar = P.ogrenciSiniflari(b.docs.map((x) => x.data())); }
      if (uid !== ben) return;
      S.hak = h; yaz();
    } catch (e) {                                                                       /* internet yok: son bilinen hak geçerli */
      console.warn('İndirme hakkı okunamadı:', e.code || e.message);
      if (navigator.onLine && hakDeneme++ < 5) setTimeout(hakOku, 4000 * hakDeneme);
    }
    belli = true; yay(); esitle();
  }
  function oturumIzle(kalan) {
    let a = null;
    try { a = window.firebase && firebase.apps.length && firebase.firestore && firebase.auth(); } catch (e) { }
    if (!a) { if (kalan) setTimeout(() => oturumIzle(kalan - 1), 500); return; }
    const oturum = (u) => {
      const yeni = u && !u.isAnonymous ? u.uid : '';
      if (yeni && (!S.giris || (S.hak && S.hak.uid !== yeni))) S.giris = simdi();
      if (!yeni) { S.giris = 0; if (suren) dur(); }
      uid = yeni; hakDeneme = 0; yaz();
      if (uid) hakOku(); else { belli = true; yay(); }
    };
    a.onAuthStateChanged(oturum);
    /* açılırken hemen girilirse firebase haber vermeyebiliyor: 3 saniyede bir bakılır */
    setInterval(() => { const u = a.currentUser; if (((u && !u.isAnonymous && u.uid) || '') !== uid) oturum(u); }, 3000);
  }
  oturumIzle(240);

  /* ---------------------------------------------------------- ne inecek */
  const kitapIds = (k) => P.HEPSI.filter((p) => p.no === P.kitapNo(k)).map((p) => p.id);
  const kitaplar = () => Object.values(S.kitap).filter((k) => P.kitapNo(k));
  const istenen = () => { const K = new Set(S.ist); kitaplar().forEach((k) => kitapIds(k).forEach((p) => K.add(p))); return P.HEPSI.map((p) => p.id).filter((p) => K.has(p)); };
  /* öğretmenin istediği sınıf, öğrencinin kitap seçimiyle daralmaz */
  const haric = () => P.haric(kitaplar().filter((k) => !S.ist.includes('k' + P.kitapNo(k))));
  const izinli = () => ogretmenAcik() || !!kitabi();

  /* ---------------------------------------------------------- indirme */
  const TUR = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
    mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', pdf: 'application/pdf', ttf: 'font/ttf', woff: 'font/woff', woff2: 'font/woff2', xml: 'text/xml' };
  const arayuz = (yol) => /\.(html?|js|css|json|svg|ttf|woff2?)$/i.test(yol);
  const kayitYolu = (depo) => KOK + '__kidef/' + depo + '.json';
  let suren = null, kesici = null, tekrar = false, D = { inen: 0, toplam: 0, hata: '', bolum: '' }, yeni = {}, izinVer = false;

  async function kayitOku(c, depo) { try { const r = await c.match(kayitYolu(depo)); return r ? await r.json() : { dosyalar: {} }; } catch (e) { return { dosyalar: {} }; } }
  const kayitYaz = (c, depo, k) => c.put(kayitYolu(depo), new Response(JSON.stringify(k), { headers: { 'Content-Type': 'application/json' } }));
  async function liste(depo, sinyal) {                                               /* .github/workflows/dosya-listesi.yml yazar */
    const y = await fetch(`https://raw.githubusercontent.com/${SAHIP}/${depo}/refs/kidef/liste/son/agac.json`, { signal: sinyal });
    if (!y.ok) throw new Error('Dosya listesi alınamadı (' + y.status + ')');
    return y.json();
  }
  async function ozet(b) {
    const on = new TextEncoder().encode('blob ' + b.byteLength + '\0'), t = new Uint8Array(on.length + b.byteLength);
    t.set(on); t.set(new Uint8Array(b), on.length);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-1', t))].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  /* Önce site; yayın henüz yenilenmediyse GitHub'daki asıl. Büyük dosyada (30 MB üstü) bellek için yalnız boyuta bakılır. */
  async function getir(depo, commit, d, sinyal) {
    const kodlu = d.path.split('/').map(encodeURIComponent).join('/');
    for (const url of [KOK + P.siteYolu(depo, d.path) + '?kdindir=1', `https://raw.githubusercontent.com/${SAHIP}/${depo}/${commit}/${kodlu}`]) {
      try {
        const y = await fetch(url, { signal: sinyal, cache: 'no-store' });
        if (!y.ok) continue;
        const b = await y.arrayBuffer();
        if (b.byteLength === d.size && (d.size > 30e6 || (await ozet(b)) === d.sha)) return b;
      } catch (e) { if (sinyal.aborted) throw e; }
    }
    throw new Error(navigator.onLine ? 'Bir dosya inmedi: ' + d.path.split('/').pop() : 'İnternet kesildi');
  }
  function esitle() {
    if (suren) { tekrar = true; return suren; }
    if (!navigator.onLine || !izinli() || !istenen().length) { yay(); return Promise.resolve(); }
    kesici = new AbortController();
    const sinyal = kesici.signal, is = () => indir(sinyal);
    suren = (navigator.locks ? navigator.locks.request('kidef-indir', { ifAvailable: true }, (k) => (k ? is() : null)) : is())
      .then(() => { D.hata = ''; }, (e) => { if (!sinyal.aborted) { D.hata = e.name === 'QuotaExceededError' ? 'Cihazda yer yetmiyor. Yer açıp yeniden dene.' : e.message + '. Kaldığı yerden sürecek.'; } })
      .then(() => { suren = null; D.inen = D.toplam = 0; D.bolum = ''; yay(); if (tekrar) { tekrar = false; return esitle(); } });
    yay();
    return suren;
  }
  const dur = () => { if (kesici) kesici.abort(); };
  async function indir(sinyal) {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    const ids = istenen(), K = new Set(['site', ...ids]), H = haric(), var_ = new Set(S.biten), c = await caches.open(INEN), isler = [], silinecek = [], kayitlar = [];
    for (const depo of P.depolar(ids)) {
      const g = await liste(depo, sinyal), k = await kayitOku(c, depo), kalan = new Set();
      kayitlar.push([depo, k, g.commit]);
      for (const d of g.tree) {
        const p = P.bolumu(depo, d.path);
        if (!K.has(p) || P.haricMi(d.path, H)) continue;
        kalan.add(d.path);
        if (k.dosyalar[d.path] !== d.sha) isler.push({ depo, commit: g.commit, d, p, k, eski: var_.has(p) && Object.hasOwn(k.dosyalar, d.path) });
      }
      for (const yol of Object.keys(k.dosyalar)) if (!kalan.has(yol)) silinecek.push([depo, k, yol]);
    }
    sinyal.throwIfAborted();
    /* inmiş bölümlerin ağır yenilikleri: 50 MB'a kadar sessizce, çoğu düğmeyle */
    const agirYeni = isler.filter((x) => x.eski && !arayuz(x.d.path)), agirBoyut = agirYeni.reduce((a, x) => a + x.d.size, 0);
    yeni = {};
    let L = isler;
    if (agirBoyut > SORMA && !izinVer) {
      agirYeni.forEach((x) => { yeni[x.p] = (yeni[x.p] || 0) + x.d.size; });
      const A = new Set(agirYeni); L = isler.filter((x) => !A.has(x));
    }
    /* yarıda kalmış indirme: dosya saklanmış ama kayda geçmemiş olabilir */
    for (const x of L) if (!Object.hasOwn(x.k.dosyalar, x.d.path)) { const r = await c.match(KOK + P.siteYolu(x.depo, x.d.path)); if (r && r.headers.get('x-kidef-ozet') === x.d.sha) { x.k.dosyalar[x.d.path] = x.d.sha; x.tamam = true; } }
    L = L.filter((x) => !x.tamam).sort((a, b) => (b.p === 'site') - (a.p === 'site'));
    D.toplam = L.reduce((a, x) => a + x.d.size, 0); D.inen = 0;
    if (navigator.storage && navigator.storage.estimate) { const y = await navigator.storage.estimate(); if (y.quota && y.quota - y.usage < D.toplam * 1.05) throw new DOMException('yer', 'QuotaExceededError'); }
    const sessiz = !L.some((x) => !x.eski);
    let ekran = null, sonKayit = Date.now();
    if (!sessiz && navigator.wakeLock) navigator.wakeLock.request('screen').then((x) => { ekran = x; }, () => { });      /* ekran kapanırsa iPhone indirmeyi durdurur */
    const kaydet = async () => { for (const [depo, k] of kayitlar) await kayitYaz(c, depo, k); };
    const tek = async (x) => {
      if (!sessiz) { D.bolum = x.p; yay(); }
      const b = await getir(x.depo, x.commit, x.d, sinyal), uz = (x.d.path.split('.').pop() || '').toLowerCase();
      sinyal.throwIfAborted();
      await c.put(KOK + P.siteYolu(x.depo, x.d.path), new Response(b, { headers: { 'Content-Type': TUR[uz] || 'application/octet-stream', 'Content-Length': String(b.byteLength), 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', 'x-kidef-ozet': x.d.sha } }));
      x.k.dosyalar[x.d.path] = x.d.sha; D.inen += x.d.size;
      if (Date.now() - sonKayit > 8000) { sonKayit = Date.now(); await kaydet(); }
    };
    try {
      const kucuk = L.filter((x) => x.d.size <= 15e6), buyuk = L.filter((x) => x.d.size > 15e6);
      let hata = null;
      await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { try { while (kucuk.length && !hata) await tek(kucuk.shift()); } catch (e) { hata = hata || e; } }));
      if (hata) throw hata;
      for (const x of buyuk) await tek(x);                                             /* büyükler tek tek: bellek taşmasın */
      const ornek = L[L.length - 1];                                                   /* yazılan gerçekten duruyor mu; durmuyorsa «indi» denmez */
      if (ornek && !(await c.match(KOK + P.siteYolu(ornek.depo, ornek.d.path)))) throw new Error('Bu cihaz dosyaları saklamadı');
      /* yenisi tamam: artık istenmeyenler silinir */
      for (const [depo, k, yol] of silinecek) { await c.delete(KOK + P.siteYolu(depo, yol)); delete k.dosyalar[yol]; }
      const D2 = P.depolar(ids);
      for (const no of ['7', '8', '9', '10', 'kidef']) { const depo = 'kidefarapca-materyal-' + no; if (!D2.includes(depo)) await depoSil(c, depo); }
      for (const x of kayitlar) x[1].commit = x[2];
      S.biten = ids; S.haric = H.join(','); delete S.once; izinVer = false; yaz();
    } finally { await kaydet().catch(() => { }); if (ekran) ekran.release().catch(() => { }); }
  }
  async function depoSil(c, depo) {
    const k = await kayitOku(c, depo);
    for (const yol of Object.keys(k.dosyalar)) await c.delete(KOK + P.siteYolu(depo, yol));
    await c.delete(kayitYolu(depo));
  }
  /* bölüm silme: süren iş biter, sonra kayıttan düşülür */
  async function sil(id) {
    S.ist = S.ist.filter((p) => p !== id); S.biten = S.biten.filter((p) => p !== id || istenen().includes(p)); yaz(); yay();
    if (suren) { dur(); tekrar = false; await suren; }
    const c = await caches.open(INEN), K = new Set(istenen());
    for (const depo of P.depolar([id])) {
      const k = await kayitOku(c, depo);
      for (const yol of Object.keys(k.dosyalar)) { const p = P.bolumu(depo, yol); if (p === id && !K.has(p)) { await c.delete(KOK + P.siteYolu(depo, yol)); delete k.dosyalar[yol]; } }
      await kayitYaz(c, depo, k);
    }
    esitle();
  }

  /* ---------------------------------------------------------- öğrencinin kitabı (sistem/kitabim.js) */
  const inmis = (k) => !!k && kitapIds(k).every((p) => S.biten.includes(p)) && !P.haricMi(k, S.haric ? S.haric.split(',') : []);
  function kitabimDurumu() {
    const k = kitabi(), acik = ogrenciMi() && !!S.hak.siniflar, hal = !k ? '' : suren && D.bolum ? 'iner' : inmis(k) ? 'hazir' : suren ? 'iner' : 'durdu';
    return { ogrenci: ogrenciMi(), acik, siniflar: siniflarim(), kitap: k, mobil: false, sor: true, hal, oran: D.toplam ? D.inen / D.toplam : 0, inen: Math.round(D.inen / 1e6), toplam: Math.round(D.toplam / 1e6), hata: D.hata };
  }
  async function kitapSec(k) {
    if (!ogrenciMi() || !S.hak.siniflar) return 'Kitabın öğretmenin seni sınıfına alınca açılır.';
    if (!siniflarim().includes(P.kitapNo(k))) return 'Bu kitap senin sınıfının değil.';
    if (!navigator.onLine && !inmis(k)) return 'İndirmek için internet gerekiyor.';
    const once = kitabi();
    if (once && once !== k && inmis(once)) S.once = once;
    S.kitap[uid] = k; yaz();
    if (suren) { dur(); tekrar = true; }
    await esitle();
    return D.hata;
  }
  function kitapDurdur() {
    if (S.once) { S.kitap[uid] = S.once; delete S.once; yaz(); }                       /* önceki kitap cihazda tam duruyor */
    tekrar = false; dur();
  }

  /* ---------------------------------------------------------- indirme penceresi: Android'dekiyle aynı düzen */
  const mb = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.max(1, Math.round(b / 1e6)) + ' MB');
  const RENK = { 5: '#16a085', 6: '#c87f0a', 7: '#2980b9', 8: '#6d4c41', 9: '#8e44ad', 10: '#c0392b' };
  const STIL = `:host{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(18,32,64,.5);font:18px/1.4 Arakom,-apple-system,system-ui,sans-serif;color:#122040}
    *{box-sizing:border-box}[hidden]{display:none!important}
    .k{display:flex;flex-direction:column;width:min(560px,100%);max-height:92%;border-radius:20px 20px 0 0;background:#f6f8fb;overflow:hidden}@media (min-width:600px){:host{align-items:center}.k{border-radius:20px}}
    header{flex:none;display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 20px;background:linear-gradient(135deg,#ffc107,#f39c12 45%,#ef5350)}
    h1{margin:0;font-size:22px;font-weight:400}h2{margin:20px 0 8px;color:#0f7f69;font-size:20px;font-weight:400}
    main{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px 16px calc(24px + env(safe-area-inset-bottom))}
    button{min-height:44px;border:0;font:inherit;cursor:pointer}button:focus-visible,summary:focus-visible{outline:3px solid #e3a02a;outline-offset:2px}
    .x{width:44px;border-radius:50%;background:rgba(255,255,255,.88);color:#122040;font-size:26px;line-height:1}
    p{margin:0 0 12px}small{display:block;color:#54627a;font-size:15px}.hata{padding:12px 16px;border-radius:12px;background:#fff2d6;color:#5c3d00}
    details,.s{margin-bottom:10px;border:1px solid #dfe6ee;border-radius:14px;background:#fff}
    summary,.s{display:flex;align-items:center;gap:12px;padding:10px 12px}summary{list-style:none;cursor:pointer}summary::-webkit-details-marker{display:none}
    details .s{margin:0;border-width:1px 0 0;border-radius:0}
    .no{flex:0 0 44px;height:44px;display:grid;place-items:center;border-radius:12px;color:#fff;font-size:22px}
    .y{flex:1;min-width:0}.t{flex:none;min-width:92px;padding:6px 14px;border-radius:22px;background:#0f7f69;color:#fff;white-space:nowrap}.t.sade{background:#e6ecf2;color:#122040}
    progress{width:100%;height:10px;margin-top:8px;accent-color:#16707a}`;
  let pen = null, onay = '', imza = '';
  const el = (ad, oz, ...ic) => { const e = Object.assign(document.createElement(ad), oz || {}); e.append(...ic.filter((x) => x != null)); return e; };
  function pano() {
    if (pen) { kapat(); return; }
    const geri = document.activeElement;
    pen = el('div', { id: 'kidef-indirme-pano' }); pen._geri = geri; imza = '';
    const g = pen.attachShadow({ mode: 'open' }), x = el('button', { className: 'x', type: 'button', textContent: '×', onclick: kapat });
    x.setAttribute('aria-label', 'Kapat');
    const k = el('div', { className: 'k' }, el('header', {}, el('h1', { textContent: 'İndirmeler' }), x), el('main'));
    k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'İndirmeler');
    g.append(el('style', { textContent: STIL }), k);
    pen.addEventListener('click', (e) => { if (e.composedPath()[0] === pen) kapat(); });
    document.addEventListener('keydown', kac, true);
    document.body.append(pen); ciz(); x.focus();
  }
  const kac = (e) => { if (e.key === 'Escape') { e.stopPropagation(); kapat(); } };
  function kapat() { if (!pen) return; document.removeEventListener('keydown', kac, true); const g = pen._geri; pen.remove(); pen = null; onay = ''; if (g && g.focus) g.focus(); }
  const ekle = (L) => { S.ist = [...new Set([...S.ist, ...L])]; D.hata = ''; yaz(); yay(); esitle(); };
  function ciz() {
    if (!pen) return;
    const ist = new Set(istenen()), acik = ogretmenAcik(), im = JSON.stringify([[...ist], S.biten, yeni, acik, !!suren, D.hata, onay, uid, !!D.toplam, navigator.onLine]);
    const m = pen.shadowRoot.querySelector('main'), ilerleme = D.toplam ? `%${Math.floor(100 * D.inen / D.toplam)}, ${mb(D.inen)} / ${mb(D.toplam)}` : 'Hazırlanıyor';
    if (im === imza) { const y = m.querySelector('.il'), c = m.querySelector('progress'); if (y) y.textContent = ilerleme; if (c && D.toplam) { c.max = D.toplam; c.value = D.inen; } return; }
    imza = im;
    const acikGrup = new Set([...m.querySelectorAll('details[open]')].map((x) => x.dataset.no)), ust = m.scrollTop, tus = (yazi, is, ad, sade) => { const t = el('button', { type: 'button', className: 't' + (sade ? ' sade' : ''), textContent: yazi, onclick: (e) => { e.preventDefault(); is(); } }); t.setAttribute('aria-label', ad + ': ' + yazi); return t; };
    const satir = (p) => {
      const ad = (p.no ? p.no + '. sınıf ' : '') + p.ad, bitti = S.biten.includes(p.id) && ist.has(p.id);
      let not, t = null;
      if (bitti && yeni[p.id]) { not = 'Yenisi var'; t = tus(mb(yeni[p.id]), () => { izinVer = true; esitle(); }, ad + ' yenisini indir'); }
      else if (bitti && onay === p.id) { not = 'Cihazdan silinsin mi?'; t = tus('Evet, sil', () => { onay = ''; sil(p.id); }, ad, true); }
      else if (bitti) { not = 'Yüklü, internetsiz açılır'; if (S.ist.includes(p.id)) t = tus('Sil', () => { onay = p.id; ciz(); setTimeout(() => { if (onay === p.id) { onay = ''; ciz(); } }, 5000); }, ad, true); }
      else if (ist.has(p.id)) { not = suren ? 'İniyor' : 'Yarım kaldı'; t = suren ? tus('Vazgeç', () => sil(p.id), ad, true) : tus('Sürdür', () => ekle([p.id]), ad); }
      else if (acik) { not = 'İndirilmedi'; t = tus(mb(p.mb * 1e6), () => ekle([p.id]), ad + ' indir'); }
      else not = uid ? 'Bu dönem destek veren öğretmenlere açık' : 'İndirmek için önce giriş yap';
      return el('div', { className: 's' }, el('div', { className: 'y' }, p.ad, el('small', { textContent: not })), t);
    };
    const parcalar = [el('p', {}, el('small', { textContent: 'Seçtiklerin bu cihaza iner, internetsiz de açılır. İndirme bitene kadar uygulamayı açık tut; kapanırsa sonra kaldığı yerden sürer. Mobil veri kullanıyorsan boyuta dikkat et.' }))];
    if (D.hata) parcalar.push(el('p', { className: 'hata', textContent: D.hata }));
    if (!navigator.onLine) parcalar.push(el('p', { className: 'hata', textContent: 'İnternet yok. İndirmek için bağlan.' }));
    if (suren && D.toplam) { const c = el('progress', { max: D.toplam, value: D.inen }); c.setAttribute('aria-label', 'İndirme'); parcalar.push(el('div', { className: 's' }, el('div', { className: 'y' }, 'İndiriliyor', el('small', { className: 'il', textContent: ilerleme }), c))); }
    parcalar.push(el('h2', { textContent: 'Sınıflarım' }));
    for (const no of P.DUZEYLER) {
      const L = P.HEPSI.filter((p) => p.no === no), E = L.filter((p) => !ist.has(p.id)), n = L.filter((p) => S.biten.includes(p.id) && ist.has(p.id)).length;
      const nk = el('span', { className: 'no', textContent: no }); nk.style.background = RENK[no]; nk.setAttribute('aria-hidden', 'true');
      const d = el('details', { open: acikGrup.has(String(no)) }, el('summary', {}, nk, el('div', { className: 'y' }, no + '. sınıf', el('small', { textContent: n === L.length ? 'Hepsi yüklü' : n ? `${n} / ${L.length} bölüm yüklü` : L.map((p) => p.ad).join(', ') })),
        acik && E.length ? tus(mb(E.reduce((a, p) => a + p.mb, 0) * 1e6), () => ekle(E.map((p) => p.id)), no + '. sınıfın hepsini indir') : null), ...L.map(satir));
      d.dataset.no = no; parcalar.push(d);
    }
    parcalar.push(el('h2', { textContent: 'Öbür kategoriler' }), ...P.HEPSI.filter((p) => !p.no).map(satir));
    m.replaceChildren(...parcalar); m.scrollTop = ust;
  }

  /* sekme çubuğundaki düğme: indirirken yüzde */
  let dug = null;
  function gosterge() {
    const m = document.querySelector('.ks-dug[data-ks="menu"]');
    if (!m || ogrenciMi()) return;
    if (!dug || !dug.isConnected) {
      dug = el('button', { type: 'button', className: 'ks-dug', id: 'kidef-indirme', onclick: (e) => { e.stopPropagation(); pano(); } });
      m.parentNode.insertBefore(dug, m);
    }
    const y = suren && D.toplam && D.bolum ? '%' + Math.floor(100 * D.inen / D.toplam) : '';
    if (dug._y === y) return;
    dug._y = y;
    if (y) dug.innerHTML = '<b style="font:inherit;font-size:15px">' + y + '</b>';
    else dug.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>';
    dug.title = y ? 'İndiriliyor ' + y : 'İndirmeler'; dug.setAttribute('aria-label', dug.title);
  }
  let sonYay = 0, yayZ = null;
  function yay() {                                                                      /* saniyede en çok 4 kez */
    if (yayZ) return;
    yayZ = setTimeout(() => {
      yayZ = null; sonYay = Date.now();
      ciz(); gosterge();
      if (belli) { const d = kitabimDurumu(); dinleyen.forEach((f) => { try { f(d); } catch (e) { console.warn(e); } }); }
    }, Math.max(0, 250 - (Date.now() - sonYay)));
  }

  /* ---------------------------------------------------------- yenilik yoklama */
  let sonBakis = Date.now();
  const yokla = () => { sonBakis = Date.now(); simdi(); yaz(); if (uid) hakOku(); };
  setInterval(() => { gosterge(); if (document.visibilityState === 'visible' && Date.now() - sonBakis > 6e5) yokla(); }, 3000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (Date.now() - sonBakis > 12e4 || (suren === null && D.hata))) yokla(); });
  window.addEventListener('online', () => { if (uid) bekle(1500).then(yokla); });
  window.addEventListener('offline', yay);
  window.KidefIos = { durum: () => ({ S, D, uid, suren: !!suren, yeni }), esitle, pano };
})();
