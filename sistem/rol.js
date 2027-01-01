/* =====================================================================
   KIDEF · ORTAK ROL ÇÖZÜCÜ            (sistem/rol.js)
   ---------------------------------------------------------------------
   SORUN
   Site "öğretmen mi?" sorusunu her sayfada BAŞKA türlü soruyordu:
     · index (auth.js)              : rol = veri.role || 'student'
     · bilgi yarışması              : rol = veri.role, teacher/admin şart
     · listelerim / öğrenci hesabı  : appState.userRole
   kullanicilar/{uid} belgesinde "role" alanı HİÇ yoksa (eski hesaplar,
   yönetici eliyle açılan hesaplar, kayıt akışının yarıda kalması) öğretmen
   birden "öğrenci" sayılıyor ve bilgi yarışması girişe yönlendiriyordu.

   ÇÖZÜM
   Tek bir çözücü: KidefRol. Rolü sırasıyla şuradan çıkarır:
     1) role alanı  ('admin' / 'teacher' / 'student')
     2) role YOKSA öğretmen izleri:
          · teacherStaticCode  → yalnızca öğretmen hesabında oluşur
                                 (ogrencihesap.js ogretmenKoduSagla,
                                  ogretmenMi() kapısından geçer)
          · userData           → listelerim.js'in sınıf listesi (öğretmen)
     3) bulut okunamazsa (kural/çevrimdışı) bu tarayıcıdaki son çözüm
        (localStorage önbelleği) ve yerel öğretmen izleri
   Ayrıca ONARIR: role alanı eksik ama öğretmen izi varsa, kullanıcının
   KENDİ belgesine {role:'teacher'} merge yazılır; böylece sorun bir daha
   hiçbir sayfada çıkmaz.

   KULLANIM
     KidefRol.rolCoz(veri)              -> 'admin'|'teacher'|'student'
     KidefRol.ogretmenMi(rol|veri)      -> bool
     KidefRol.coz(user, db).then(o)     -> {rol, ogretmen, isim, kaynak, ...}
     KidefRol.onbellekOku(uid)          -> {rol, ogretmen, onay, isim} | null
     KidefRol.yetkiliMi(rol, onay)      -> bool (öğretmen onaylı mı / yönetici)
   ogretmen = öğretmen YETKİSİ: onay bekleyen öğretmende false (18.10.2026).
   ===================================================================== */
(function () {
  'use strict';
  if (window.KidefRol) return;

  var ANAHTAR = 'kidefRolBilgi';
  /* HESAP BAŞINA (01.01.2027): ANAHTAR yalnız son giren hesabı tutar; ortak cihazda araya başka hesap girince
     öğretmenin rolü unutuluyordu. Burada son 12 hesabın yalnız rolü ve onayı durur (ad yazılmaz). */
  var HESAPLAR = 'kidefRolHesaplar';
  var OMUR = 90 * 24 * 60 * 60 * 1000;   /* önbellek 90 gün geçerli */

  function yerelAl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yerelYaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

  /* ---------------------------------------------------------------
     1) Belgedeki öğretmen izleri
     --------------------------------------------------------------- */
  function ogretmenIzi(v) {
    if (!v) return '';
    if (v.teacherStaticCode) return 'ogretmenKodu';
    if (v.userData) return 'sinifListesi';
    return '';
  }

  /* Bu tarayıcıda öğretmen olarak çalışıldığına dair iz (bulut okunamazsa) */
  function yerelOgretmenIzi() {
    if (yerelAl('teacher_static_code')) return 'yerelOgretmenKodu';
    try {
      var d = JSON.parse(yerelAl('schoolData') || 'null');
      if (d && d.levels && Object.keys(d.levels).length) return 'yerelSinifListesi';
    } catch (e) { }
    return '';
  }

  /* ---------------------------------------------------------------
     2) Rolü çöz  (yalnız belge verisinden — senkron)
     --------------------------------------------------------------- */
  function rolCoz(v) {
    v = v || {};
    var r = v.role;
    if (r === 'admin') return 'admin';
    if (r === 'teacher') return 'teacher';
    if (r === 'student') return 'student';
    /* role alanı yok / boş / tanınmayan: izlere bak */
    if (!r) return ogretmenIzi(v) ? 'teacher' : 'student';
    return String(r);
  }

  function ogretmenMi(x) {
    var r = (x && typeof x === 'object') ? rolCoz(x) : String(x || '');
    return r === 'teacher' || r === 'admin';
  }

  /* ---------------------------------------------------------------
     2b) Öğretmen ONAYI (18.10.2026) — öğretmen: "öğretmen kayıt
         olduğunda ben onaylamadan da öğretmen olarak sisteme
         bakabiliyor". Rol çözülürken onay hiç sorulmuyordu: kayıt olur
         olmaz belgede role:'teacher' durduğu için bilgi yarışması gibi
         sayfalar hesabı öğretmen sayıyordu. Artık öğretmen YETKİSİ
         (coz → ogretmen) onaya bağlı:
            ogretmenOnay alanı yok   -> eski hesap, onaylı sayılır
            'onayli'                 -> öğretmen
            'bekliyor'/'reddedildi'  -> öğretmen DEĞİL (rol yine 'teacher':
                                        ana sayfadaki onay perdesi buna bakar)
         Önbellek de onay durumunu taşır (sistem/erisim.js okur).
     --------------------------------------------------------------- */
  function onayDurumu(v) {
    var o = v && v.ogretmenOnay;
    if (o === 'bekliyor' || o === 'reddedildi' || o === 'onayli') return o;
    return '';
  }
  function yetkiliMi(rol, onay) {
    if (rol === 'admin') return true;
    return rol === 'teacher' && onay !== 'bekliyor' && onay !== 'reddedildi';
  }

  function isimCoz(v, user) {
    v = v || {};
    if (v.name && v.name !== 'Belirtilmedi') return v.name;
    if (user && user.displayName) return user.displayName;
    if (v.email) return v.email;
    if (user && user.email) return user.email;
    return '';
  }

  /* ---------------------------------------------------------------
     3) Önbellek — sayfalar arası ortak hafıza
     --------------------------------------------------------------- */
  function hesaplar() {
    try { var L = JSON.parse(yerelAl(HESAPLAR) || '{}'); return (L && typeof L === 'object') ? L : {}; } catch (e) { return {}; }
  }
  function onbellekYaz(uid, o) {
    if (!uid || !o) return;
    var onay = o.onay || '';
    yerelYaz(ANAHTAR, JSON.stringify({
      uid: uid, rol: o.rol, ogretmen: !!o.ogretmen && yetkiliMi(o.rol, onay), onay: onay,
      isim: o.isim || '', iz: o.iz || '', t: +new Date()
    }));
    var L = hesaplar();
    L[uid] = { rol: o.rol, onay: onay, t: +new Date() };
    Object.keys(L).sort(function (a, b) { return L[b].t - L[a].t; }).slice(12).forEach(function (k) { delete L[k]; });
    yerelYaz(HESAPLAR, JSON.stringify(L));
  }
  function onbellekOku(uid) {
    var h = null;
    try { h = JSON.parse(yerelAl(ANAHTAR) || 'null'); } catch (e) { }
    if (uid && (!h || !h.rol || (h.uid && h.uid !== uid))) {  /* son giren başka hesap: bu hesabın kendi kaydı */
      var k = hesaplar()[uid];
      h = (k && k.rol) ? { uid: uid, rol: k.rol, ogretmen: yetkiliMi(k.rol, k.onay || ''), onay: k.onay || '', isim: '', iz: '', t: k.t } : null;
    }
    if (!h || !h.rol) return null;
    if (h.t && (+new Date() - h.t) > OMUR) return null;     /* bayat */
    return h;
  }
  function onbellekSil() { try { localStorage.removeItem(ANAHTAR); localStorage.removeItem(HESAPLAR); } catch (e) { } }

  /* ---------------------------------------------------------------
     4) Onarım — role alanı eksik ama öğretmen izi varsa yaz
        (kullanıcı KENDİ belgesine yazar; kurallar buna izin verir)
     --------------------------------------------------------------- */
  function onar(user, db, v) {
    if (!user || !db || !v) return Promise.resolve(false);
    if (v.role) return Promise.resolve(false);          /* alan zaten var */
    if (!ogretmenIzi(v)) return Promise.resolve(false); /* öğretmen izi yok */
    try {
      return db.collection('kullanicilar').doc(user.uid)
        .set({ role: 'teacher' }, { merge: true })
        .then(function () {
          try { console.info('[KidefRol] role alanı eksikti, "teacher" olarak onarıldı.'); } catch (e) { }
          return true;
        })
        .catch(function (e) {
          try { console.warn('[KidefRol] role onarılamadı:', e && (e.code || e.message)); } catch (e2) { }
          return false;
        });
    } catch (e) { return Promise.resolve(false); }
  }

  /* ---------------------------------------------------------------
     5) Tam çözüm — buluttan oku, olmazsa önbellek/yerel iz
        Dönen nesne:
          { rol, ogretmen, isim, uid, kaynak, iz, veri, misafir, anonim, hata }
        kaynak: 'bulut' | 'onbellek' | 'yerel' | 'anonim' | 'yok'
     --------------------------------------------------------------- */
  function coz(user, db, sec) {
    sec = sec || {};
    return new Promise(function (bitir) {
      if (!user) {
        bitir({ rol: null, ogretmen: false, isim: '', uid: '', kaynak: 'yok', misafir: true });
        return;
      }
      if (user.isAnonymous) {
        bitir({ rol: null, ogretmen: false, isim: '', uid: user.uid, kaynak: 'anonim', misafir: true, anonim: true });
        return;
      }
      var uid = user.uid;

      function yedek(neden) {
        var h = onbellekOku(uid);
        if (h) {
          bitir({ rol: h.rol, ogretmen: !!h.ogretmen && yetkiliMi(h.rol, h.onay || ''), onay: h.onay || '',
                  isim: h.isim || '', uid: uid, kaynak: 'onbellek', iz: h.iz || '', hata: neden });
          return;
        }
        var yi = yerelOgretmenIzi();
        if (yi) {
          bitir({ rol: 'teacher', ogretmen: true, isim: isimCoz(null, user), uid: uid,
                  kaynak: 'yerel', iz: yi, hata: neden });
          return;
        }
        bitir({ rol: null, ogretmen: false, isim: isimCoz(null, user), uid: uid,
                kaynak: 'yok', hata: neden });
      }

      if (!db) { yedek('db-yok'); return; }
      var tamam = false;
      try {
        db.collection('kullanicilar').doc(uid).get().then(function (doc) {
          if (tamam) return; tamam = true;
          if (!doc || !doc.exists) { yedek('belge-yok'); return; }
          var v = doc.data() || {};
          /* bağlantı yokken sayfanın kendi yazdığı yarım kayıt belge sayılmaz (01.01.2027) */
          if (!v.role && doc.metadata && doc.metadata.fromCache) { yedek('yarim-belge'); return; }
          var rol = rolCoz(v), onay = onayDurumu(v);
          var o = {
            rol: rol, ogretmen: yetkiliMi(rol, onay), onay: onay,
            isim: isimCoz(v, user), uid: uid, kaynak: 'bulut',
            iz: v.role ? '' : ogretmenIzi(v), veri: v, rolAlani: v.role || null
          };
          onbellekYaz(uid, o);
          if (o.ogretmen && sec.onar !== false) { try { onar(user, db, v); } catch (e) { } }
          bitir(o);
        }).catch(function (e) {
          if (tamam) return; tamam = true;
          yedek((e && (e.code || e.message)) || 'okuma-hatasi');
        });
      } catch (e) { if (!tamam) { tamam = true; yedek('istisna'); } }
    });
  }

  /* Kısa, kullanıcıya gösterilebilir açıklama (giriş kapısı notları için) */
  function aciklama(o) {
    if (!o) return '';
    if (o.kaynak === 'yok' && o.misafir) return 'Bu tarayıcıda giriş yapılmamış.';
    if (o.anonim) return 'Misafir olarak giriş yapılmış; yönetim için öğretmen/yönetici hesabı gerekli.';
    if (o.ogretmen) return '';
    if (o.rol === 'teacher' && o.onay === 'bekliyor')
      return 'Öğretmen hesabın yönetici onayı bekliyor. Onaylanınca yarışmayı yönetebilirsin.';
    if (o.rol === 'teacher' && o.onay === 'reddedildi')
      return 'Öğretmen başvurun onaylanmadı. Bir yanlışlık olduğunu düşünüyorsan iletişim sayfasından yazabilirsin.';
    if (o.kaynak === 'bulut' && o.rolAlani === 'student')
      return 'Bu hesabın rolü “öğrenci”. Yarışmayı yalnızca öğretmen/yönetici yönetebilir.';
    if (o.kaynak === 'bulut' && !o.rolAlani)
      return 'Hesapta rol bilgisi bulunamadı. Ana sayfada bir kez giriş yapman rolü onarır.';
    if (o.hata) return 'Hesap bilgisi okunamadı (' + o.hata + '). İnternet bağlantını kontrol edip tekrar dene.';
    return 'Yarışmayı yalnızca öğretmen/yönetici yönetebilir.';
  }

  window.KidefRol = {
    SURUM: 1,
    ANAHTAR: ANAHTAR,
    rolCoz: rolCoz,
    ogretmenMi: ogretmenMi,
    onayDurumu: onayDurumu,
    yetkiliMi: yetkiliMi,
    ogretmenIzi: ogretmenIzi,
    yerelOgretmenIzi: yerelOgretmenIzi,
    isimCoz: isimCoz,
    onbellekYaz: onbellekYaz,
    onbellekOku: onbellekOku,
    onbellekSil: onbellekSil,
    onar: onar,
    coz: coz,
    aciklama: aciklama
  };
})();
